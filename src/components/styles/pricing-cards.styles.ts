// Tailwind class names for PricingCards.
// Every class is written out as a complete string so Tailwind can detect it.
// Keep this file inside a folder that Tailwind scans (see `content` in
// tailwind.config for v3; v4 detects it automatically).

type Plan = "free" | "pro";

const freeCardBase =
  "flex flex-1 flex-col gap-6 rounded-3xl border p-8 sm:p-10";
const proCardBase =
  "relative isolate flex flex-1 flex-col gap-6 overflow-hidden rounded-3xl border bg-gray-900 p-8 sm:p-10";

export const styles = {
  root: "mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 text-white md:grid-cols-2",

  // Shared
  planHeader: "flex items-center gap-4",
  planHeaderRow: "flex items-center justify-between gap-3",
  planName: "text-2xl font-bold",
  priceUnit: "text-base font-normal text-gray-400",
  divider:
    "h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent",
  featureList: "flex flex-col gap-4 text-base text-gray-300",
  feature: "flex items-center gap-3",
  featureOff: "flex items-center gap-3 text-gray-600",
  srOnly: "sr-only",

  // White shine that sweeps across a logo tile when its card is hovered.
  // Place inside a tile that is `relative overflow-hidden`; the tile's card
  // wrapper must have the `group` class.
  shine:
    "pointer-events-none absolute inset-y-0 left-0 w-full -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent group-hover:translate-x-full group-hover:transition-transform group-hover:duration-700 group-hover:ease-in-out motion-reduce:hidden",

  // Feature icons
  checkWrap:
    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400",
  checkSvg: "h-4 w-4",
  crossWrap:
    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-800 text-gray-600",
  crossSvg: "h-4 w-4",

  // Button icon (wallet / spinner)
  buttonIcon:
    "relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/20",
  walletSvg: "h-4 w-4",
  spinnerSvg: "h-4 w-4 animate-spin",
  spinnerTrack: "opacity-25",
  spinnerHead: "opacity-75",
  messageIcon: "mt-0.5 h-4 w-4 shrink-0",

  // "Current Plan" badge
  badge:
    "inline-flex items-center gap-2 self-start rounded-full bg-emerald-500/10 px-3.5 py-1.5 text-sm font-medium text-emerald-400 ring-1 ring-emerald-500/30",
  badgeDotWrap: "relative flex h-2 w-2",
  badgePing:
    "absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none",
  badgeDot: "relative inline-flex h-2 w-2 rounded-full bg-emerald-400",

  // Free plan
  free: {
    wrapper: "group relative flex transition duration-300 hover:-translate-y-1",
    card: (currentPlan: Plan) =>
      currentPlan === "free"
        ? `${freeCardBase} border-indigo-500 bg-indigo-500/5 shadow-lg shadow-indigo-500/10`
        : `${freeCardBase} border-gray-800 bg-gray-900 hover:border-gray-700`,
    logoTile:
      "relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-gray-700 to-gray-900 text-gray-200 shadow-md shadow-black/30",
    logoSvg: "h-6 w-6",
    price: "mt-5 text-5xl font-bold",
  },

  // Pro plan
  pro: {
    wrapper: "group relative flex transition duration-300 hover:-translate-y-1",
    glow: "absolute -inset-0.5 rounded-3xl bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400 opacity-60 blur transition duration-500 group-hover:opacity-100",
    card: (currentPlan: Plan) =>
      currentPlan === "pro"
        ? `${proCardBase} border-indigo-400/70`
        : `${proCardBase} border-white/10`,
    blobTop:
      "pointer-events-none absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl",
    blobBottom:
      "pointer-events-none absolute -bottom-20 -left-20 -z-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl",
    ribbon:
      "inline-flex shrink-0 items-center rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white shadow-md shadow-fuchsia-500/30",
    logoTile:
      "relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-violet-400/30 bg-gradient-to-br from-violet-500/25 to-gray-900 shadow-lg shadow-violet-500/20",
    logoSvg: "h-6 w-4",
    ethTopRight: "fill-violet-400",
    ethTopLeft: "fill-violet-300",
    ethLowRight: "fill-violet-400",
    ethLowLeft: "fill-violet-300",
    ethMidRight: "fill-violet-600",
    ethMidLeft: "fill-violet-500",
    name: "bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-2xl font-bold text-transparent",
    price: "mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 font-bold",
    priceAmount: "text-5xl",
    priceCurrency: "text-2xl",
  },

  // Checkout button + messages
  button:
    "mt-2 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/30 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:brightness-100",
  error:
    "flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400",
  success:
    "flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-green-400",
} as const;