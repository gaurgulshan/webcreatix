import styles from "./mainBanner.module.scss";
import React from "react";
import { motion, Variants } from "framer-motion";

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const wordVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

type MainBannerProps = {
  compData?: {
    eyebrow?: string;
    heading?: string;
    subHeading?: string;
    proofPoint?: string;
    primaryLabel?: string;
    primaryUrl?: string;
    secondaryLabel?: string;
    secondaryUrl?: string;
  };
};

const MainBanner = ({ compData }: MainBannerProps) => {
  const headingWords = compData?.heading?.split(" ") || [];

  return (
    <div id="promo-block" className={styles.sliderWrapper}>
      <div className={styles.bannerContainer}>
        <div className={styles.imageWrapper}></div>
        <div className={styles.textContainer}>
          {compData?.eyebrow && (
            <p className={styles.eyebrow}>{compData.eyebrow}</p>
          )}
          {compData?.heading && (
            <motion.h1
              className={styles.heading}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {headingWords.map((word, i) => (
                <React.Fragment key={`${word}-${i}`}>
                  <motion.span
                    variants={wordVariants}
                    style={{ display: "inline-block" }}
                  >
                    {word}
                  </motion.span>
                  {i < headingWords.length - 1 ? " " : null}
                </React.Fragment>
              ))}
            </motion.h1>
          )}

          {compData?.subHeading && (
            <p className={styles.subHeading}>{compData.subHeading}</p>
          )}

          <div className={styles.buttonWrapper}>
            {compData?.primaryLabel && compData.primaryUrl && (
              <a className={styles.primaryButton} href={compData.primaryUrl}>
                {compData.primaryLabel}
              </a>
            )}
            {compData?.secondaryLabel && compData.secondaryUrl && (
              <a className={styles.secondaryButton} href={compData.secondaryUrl}>
                {compData.secondaryLabel}
              </a>
            )}
          </div>

          {compData?.proofPoint && (
            <p className={styles.proofPoint}>{compData.proofPoint}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MainBanner;
