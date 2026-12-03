"use client";

import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  useTransition,
} from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { saveLocale } from "@/i18n/save-locale";

const themeOptions = [
  { value: "system", label: "auto", icon: null },
  { value: "light", label: "light", icon: "☀︎" },
  { value: "dark", label: "dark", icon: "☾" },
] as const;

function subscribe() {
  return () => {};
}

export default function GlobalPreferences() {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { theme, setTheme } = useTheme();
  const themeGroupId = useId();
  const selectedTheme = mounted ? (theme ?? "system") : "system";
  const locale = useLocale();
  const t = useTranslations("Preferences");
  const [isPending, startTransition] = useTransition();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const details = detailsRef.current;

      if (details?.open && !event?.composedPath().includes(details)) {
        details.open = false;
      }
    }

    document.addEventListener("click", handleOutsideClick, true);

    return () => {
      document.removeEventListener("click", handleOutsideClick, true);
    };
  }, []);

  return (
    <details ref={detailsRef} className="shrink-0" lang={locale}>
      <summary className="flex size-13.5 cursor-pointer list-none items-center justify-center rounded-full border border-gray-300 bg-background text-xl text-foreground shadow-lg shadow-black/30 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-white/10 [&::-webkit-details-marker]:hidden">
        <span className="sr-only">{t("title")}</span>
        <span aria-hidden="true">⋯</span>
      </summary>

      <div className="absolute right-0 top-full mt-2 w-72 max-w-full rounded-xl border border-gray-300 bg-background p-4 text-foreground shadow-lg dark:border-white/10 dark:bg-[#131313]">
        <h2 className="font-semibold">{t("title")}</h2>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span id={themeGroupId}>{t("theme")}</span>
          <div
            role="radiogroup"
            aria-labelledby={themeGroupId}
            className="inline-flex items-center gap-1 rounded-full border border-card-border bg-card-bg p-0.5 dark:bg-[#131313]"
          >
            {themeOptions.map(({ value, label, icon }) => (
              <label key={value} className="relative">
                <input
                  type="radio"
                  name={themeGroupId}
                  value={value}
                  aria-label={t(label)}
                  checked={selectedTheme === value}
                  onChange={() => setTheme(value)}
                  disabled={!mounted}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="flex h-8 min-w-10 cursor-pointer items-center justify-center rounded-full px-2 text-xs font-medium text-muted peer-checked:bg-foreground/15 peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-sky-500 peer-disabled:cursor-default peer-disabled:opacity-50"
                >
                  {icon ? (
                    <span className="text-base leading-none">{icon}</span>
                  ) : (
                    t(label)
                  )}
                </span>
              </label>
            ))}
          </div>
        </div>

        <label className="mt-3 flex items-center justify-between gap-2 text-sm">
          <span>{t("language")}</span>
          <select
            className="rounded-md border border-gray-300 bg-background px-2 py-1 text-foreground dark:border-gray-700"
            value={locale}
            disabled={isPending}
            onChange={(event) => {
              const selectedLocale = event.currentTarget.value;
              startTransition(() => saveLocale(selectedLocale));
            }}
          >
            <option value="en" lang="en">
              English
            </option>
            <option value="ja" lang="ja">
              日本語
            </option>
          </select>
        </label>
      </div>
    </details>
  );
}
