import { useState } from "react";
import Script from "next/script";
import Image from "next/image";
import styles from "./payment.module.scss";

type OrderResponse = {
  id: string;
  amount: number;
  currency: string;
  error?: string;
};

type PaymentResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type PaymentFailure = {
  error?: {
    description?: string;
  };
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: PaymentResponse) => Promise<void>;
  modal: {
    ondismiss: () => void;
  };
  theme: {
    color: string;
  };
};

type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", callback: (response: PaymentFailure) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function parseAmountInPaise(value: string) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) {
    return null;
  }

  const [rupees, paise = ""] = value.trim().split(".");
  const amount = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));

  return Number.isSafeInteger(amount) && amount >= 100 ? amount : null;
}

export default function PaymentDetails() {
  const [amount, setAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);

  const handlePayment = async () => {
    const amountInPaise = parseAmountInPaise(amount);
    if (amountInPaise === null) {
      setMessage("Enter a valid amount of at least ₹1 (up to 2 decimal places).");
      setMessageType("error");
      return;
    }

    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      setMessage("Online payments are not configured. Please contact our team.");
      setMessageType("error");
      return;
    }

    if (!window.Razorpay) {
      setMessage("Secure checkout could not load. Please try again.");
      setMessageType("error");
      return;
    }

    setIsProcessing(true);
    setMessage("");

    try {
      const orderResponse = await fetch("/api/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountInPaise }),
      });
      const order: OrderResponse = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(order.error || "Unable to start your payment.");
      }

      const checkout = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "WebCreatix",
        description: "Payment to WebCreatix",
        order_id: order.id,
        handler: async (payment) => {
          setMessage("Payment received. Verifying securely...");
          setMessageType("info");

          try {
            const verificationResponse = await fetch("/api/razorpay-verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: payment.razorpay_order_id,
                razorpay_payment_id: payment.razorpay_payment_id,
                razorpay_signature: payment.razorpay_signature,
              }),
            });
            const verification = await verificationResponse.json();

            if (!verificationResponse.ok || verification.verified !== true) {
              throw new Error(verification.error || "Payment verification failed.");
            }

            setMessage(`Payment verified successfully. Reference: ${payment.razorpay_payment_id}`);
            setMessageType("success");
          } catch (error) {
            setMessage(
              `${error instanceof Error ? error.message : "Payment verification failed."} Please contact us with payment ID ${payment.razorpay_payment_id}.`
            );
            setMessageType("error");
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            setMessage("Payment window closed. You can try again whenever you are ready.");
            setMessageType("info");
          },
        },
        theme: { color: "#218c25" },
      });

      checkout.on("payment.failed", (payment) => {
        setIsProcessing(false);
        setMessage(payment.error?.description || "Payment failed. Please try again.");
        setMessageType("error");
      });
      checkout.open();
    } catch (error) {
      setIsProcessing(false);
      setMessage(error instanceof Error ? error.message : "Unable to start your payment.");
      setMessageType("error");
    }
  };

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setScriptLoaded(true)}
        onError={() => {
          setScriptFailed(true);
          setMessage("Secure checkout could not load. Please try again later.");
          setMessageType("error");
        }}
      />
      <section className={styles.paymentSection}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>SECURE PAYMENT</p>
          <h1>Make a secure payment to WebCreatix.</h1>
          <p className={styles.subtitle}>
            Scan our QR code to pay with a UPI app, or enter an amount to pay
            securely online.
          </p>
        </div>

        <div className={styles.paymentCard}>
          <div className={styles.qrPanel}>
            <div className={styles.qrFrame}>
              <Image
                src="/images/paymentQR.png"
                alt="WebCreatix payment QR code"
                width={256}
                height={256}
                priority
              />
            </div>
            <h2>Scan to pay</h2>
            <p>Use any supported UPI or banking application.</p>
            <a href="mailto:info@webcreatix.com?subject=WebCreatix%20payment%20confirmation">
              Email payment confirmation <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className={styles.checkoutPanel}>
            <span className={styles.accountBadge}>OFFICIAL WEB CREATIX PAYMENT</span>
            <h2>Pay online with Razorpay</h2>
            <p className={styles.description}>
              Choose the amount you need to pay. Your payment is processed
              securely by Razorpay.
            </p>

            <label htmlFor="payment-amount">Payment amount (INR)</label>
            <div className={styles.amountInput}>
              <span aria-hidden="true">₹</span>
              <input
                id="payment-amount"
                type="number"
                min="1"
                step="0.01"
                inputMode="decimal"
                placeholder="Enter amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                aria-describedby="amount-help"
                disabled={isProcessing}
              />
            </div>
            <p id="amount-help" className={styles.helpText}>
              Minimum payment ₹1.00
            </p>

            <div className={styles.notice}>
              After payment, please share the transaction reference with our
              team so we can confirm it promptly.
            </div>
            <button
              type="button"
              className={styles.payButton}
              onClick={handlePayment}
              disabled={isProcessing || scriptFailed || !scriptLoaded}
            >
              {isProcessing
                ? "Processing payment..."
                : scriptFailed
                  ? "Checkout unavailable"
                  : !scriptLoaded
                    ? "Loading secure checkout..."
                    : "Pay securely with Razorpay"}
            </button>
            {message && (
              <p className={`${styles.message} ${styles[messageType]}`} role="status">
                {message}
              </p>
            )}
            <p className={styles.support}>
              Need help? <a href="tel:+919625791723">Call +91 9625791723</a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
