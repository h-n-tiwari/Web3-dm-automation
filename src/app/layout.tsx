import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Suspense, type ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={null}>
            <LocalizedApp>{children}</LocalizedApp>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}

async function LocalizedApp({ children }: { children: ReactNode }) {
  const locale = await getLocale();

  return (
    <NextIntlClientProvider>
      <div lang={locale}>{children}</div>
    </NextIntlClientProvider>
  );
}
