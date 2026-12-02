"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

function subscribe() {
  return () => {};
}

export default function GlobalPreferences() {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const { theme, setTheme } = useTheme();

  return (
    <details className="shrink-0">
      <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-gray-300 bg-background text-xl text-foreground focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-white/10 [&::-webkit-details-marker]:hidden">
        <span className="sr-only">Global preferences</span>
        <span aria-hidden="true">⋯</span>
      </summary>

      <div className="absolute right-0 top-full mt-2 w-72 max-w-full rounded-xl border border-gray-300 bg-background p-4 text-foreground shadow-lg dark:border-white/10">
        <h2 className="font-semibold">Global preferences</h2>

        <label className="mt-3 flex items-center justify-between gap-2 text-sm">
          <span>Theme</span>
          <select
            className="rounded-md border border-gray-300 bg-background px-2 py-1 text-foreground dark:border-gray-700"
            disabled={!mounted}
            value={mounted ? (theme ?? "system") : "system"}
            onChange={(event) => setTheme(event.currentTarget.value)}
          >
            <option value="system">Auto</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </div>
    </details>
  );
}