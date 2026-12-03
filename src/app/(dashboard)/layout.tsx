import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import GlobalPreferences from "@/components/global-preferences";

const navLinkClass =
  "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2 text-xs font-medium text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-sky-400 sm:px-3 sm:text-sm";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
        <div className="relative min-h-screen bg-background text-foreground">
          <div className="sticky top-4 z-40 mx-auto flex w-fit max-w-[calc(100%-1.5rem)] items-center gap-2">
            <nav
              aria-label="Dashboard"
              className="flex min-w-0 flex-wrap items-center justify-center gap-1 rounded-full border border-gray-300 bg-white/90 p-1 text-foreground shadow-lg shadow-black/30 backdrop-blur-md dark:border-white/10 dark:bg-gray-900/90"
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
                Connect
              </Link>
              <Link href="/pricing" className={navLinkClass}>
                Pricing
              </Link>
            </nav>
            <GlobalPreferences />
          </div>

          <main className="flex-1 p-8">
            <Suspense fallback={null}>{children}</Suspense>
          </main>
        </div>
    </Suspense>
  );
}
