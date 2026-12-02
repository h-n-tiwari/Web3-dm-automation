import { Suspense, type ReactNode } from "react";
import Link from "next/link";

const navLinkClass =
  "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400 sm:px-3 sm:text-sm";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-gray-950 text-white">
      {/* Sidebar */}
      <nav
        aria-label="Dashboard"
        className="sticky top-4 z-40 mx-auto flex w-fit max-w-[calc(100%-1.5rem)] flex-wrap items-center justify-center gap-1 rounded-full border border-white/10 bg-gray-900/90 p-1 shadow-lg shadow-black/30 backdrop-blur-md"
      >
        <span className="hidden px-3 text-sm font-bold sm:block">Web3-DM</span>

        <Link href="/dashboard" className={navLinkClass}>
          Dashboard
        </Link>
        <Link href="/automations" className={navLinkClass}>
          Automations
        </Link>
        <Link
          href="/connect"
          aria-label="Connect Accounts"
          className={navLinkClass}
        >
          Connect<span className="hidden sm:inline"> Accounts</span>
        </Link>
        <Link href="/pricing" className={navLinkClass}>
          Pricing
        </Link>
      </nav>

      {/* Main content */}
      {/* <main className="flex-1 p-8">{children}</main> */}
      <main className="flex-1 p-8">
        <Suspense fallback={null}>{children}</Suspense>
      </main>
    </div>
  );
}
