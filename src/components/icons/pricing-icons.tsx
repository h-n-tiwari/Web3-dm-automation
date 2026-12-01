import { styles } from "@/components/styles/pricing-cards.styles";

export function CheckIcon() {
  return (
    <span aria-hidden="true" className={styles.checkWrap}>
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className={styles.checkSvg}
      >
        <path
          fillRule="evenodd"
          d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
          clipRule="evenodd"
        />
      </svg>
    </span>
  );
}

export function CrossIcon() {
  return (
    <span aria-hidden="true" className={styles.crossWrap}>
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className={styles.crossSvg}
      >
        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
      </svg>
    </span>
  );
}

// Flash (lightning bolt) logo for the Free plan
export function FlashLogo() {
  return (
    <span aria-hidden="true" className={styles.free.logoTile}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={styles.free.logoSvg}
      >
        <path d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>

      <span aria-hidden="true" className={styles.shine} />
    </span>
  );
}

// Ethereum logo for the Pro plan
export function EthereumLogo() {
  return (
    <span aria-hidden="true" className={styles.pro.logoTile}>
      <svg viewBox="0 0 256 417" className={styles.pro.logoSvg}>
        <path
          className={styles.pro.ethTopRight}
          d="m127.961 0-2.795 9.5v275.668l2.795 2.79 127.962-75.638z"
        />
        <path
          className={styles.pro.ethTopLeft}
          d="M127.962 0 0 212.32l127.962 75.639V154.158z"
        />
        <path
          className={styles.pro.ethLowRight}
          d="m127.961 312.187-1.575 1.92v98.199l1.575 4.6L256 236.587z"
        />
        <path
          className={styles.pro.ethLowLeft}
          d="M127.962 416.905v-104.72L0 236.585z"
        />
        <path
          className={styles.pro.ethMidRight}
          d="m127.961 287.958 127.96-75.637-127.96-58.162z"
        />
        <path
          className={styles.pro.ethMidLeft}
          d="m0 212.32 127.96 75.638v-133.8z"
        />
      </svg>

      <span aria-hidden="true" className={styles.shine} />
    </span>
  );
}

// Wallet icon shown in front of the checkout button text
export function WalletIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={styles.walletSvg}
      aria-hidden="true"
    >
      <path d="M6.5 6.5v-1A1.5 1.5 0 018 4h8.5a1.5 1.5 0 011.5 1.5v1" />
      <path d="M5.5 6.5h13A2.5 2.5 0 0121 9v9a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 18V9a2.5 2.5 0 012.5-2.5z" />
      <path d="M21 11.5h-4a2 2 0 000 4h4" />

      <circle
        cx="17.25"
        cy="13.5"
        r="0.75"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function Spinner() {
  return (
    <svg
      className={styles.spinnerSvg}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className={styles.spinnerTrack}
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />

      <path
        className={styles.spinnerHead}
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export function CurrentPlanBadge() {
  return (
    <span className={styles.badge}>
      <span aria-hidden="true" className={styles.badgeDotWrap}>
        <span className={styles.badgePing} />
        <span className={styles.badgeDot} />
      </span>

      Current Plan
    </span>
  );
}