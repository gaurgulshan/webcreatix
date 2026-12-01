import dynamic from "next/dynamic";
import Head from "next/head";
import commonData from "../assets/data/common.json";
import Footer from "@component/components/footer/footer";
import PaymentDetails from "@component/components/payment/PaymentDetails";

const Header = dynamic(() => import("@component/components/header/header"), {
  ssr: false,
});

export default function PaymentPage() {
  return (
    <>
      <Head>
        <title>Payment Details | WebCreatix</title>
        <meta
          name="description"
          content="Pay WebCreatix securely using UPI or Razorpay checkout."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href="https://www.webcreatix.com/payment" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main>
        <Header compData={commonData.header} />
        <PaymentDetails />
        <Footer compData={commonData.footer} showContactSection={false} />
      </main>
    </>
  );
}
