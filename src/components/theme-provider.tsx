"use client";

import { usePathname } from "next/navigation";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

export function ThemeProvider({
  children,
  defaultTheme,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  const pathname = usePathname();
  const isSignInRoute = pathname === "/" || pathname === "/login" || pathname === "/wallet";
  const routeDefault = isSignInRoute ? "dark" : defaultTheme;

  // next-themes reads the fallback when the provider mounts.
  return (
    <NextThemesProvider {...props} key={routeDefault} defaultTheme={routeDefault}>
      {children}
    </NextThemesProvider>
  );
}
