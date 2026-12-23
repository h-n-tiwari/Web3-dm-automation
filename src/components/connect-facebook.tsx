"use client";

import axios from "axios";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

type PageOption = { id: string; name: string };
type PageList = { pages: PageOption[] } | { error: string };

const connectUrl = "/api/connect/facebook";
const pagesUrl = `${connectUrl}/pages`;

function getError(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    const message = error.response?.data?.error;
    if (typeof message === "string" && message) return message;
  }

  return fallback;
}

export default function ConnectFacebook({
  facebookPage,
}: {
  facebookPage: { name: string } | null;
}) {
  const searchParams = useSearchParams();
  const choosing =
    !facebookPage && searchParams.get("facebook") === "select-page";

  const [pageList, setPageList] = useState<PageList | null>(null);
  const [pageId, setPageId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!choosing) return;

    const controller = new AbortController();

    async function loadPages() {
      try {
        const { data } = await axios.get<{ pages: PageOption[] }>(pagesUrl, {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setPageList({ pages: data.pages });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setPageList({
            error: getError(error, "Could not load Facebook Pages"),
          });
        }
      }
    }

    void loadPages();
    return () => controller.abort();
  }, [choosing]);

  async function savePage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pageId || saving) return;

    setSaving(true);
    setSaveError("");

    try {
      await axios.post(pagesUrl, { pageId });
      window.location.replace("/connect");
    } catch (error) {
      setSaveError(getError(error, "Could not save your Facebook Page"));
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6">
      <p className="font-medium">Facebook Messenger</p>

      {facebookPage ? (
        <p className="text-sm text-muted">Connected · {facebookPage.name}</p>
      ) : (
        <div className="mt-3 space-y-3">
          {choosing && !pageList && <p role="status">Loading Pages…</p>}

          {choosing && pageList && "error" in pageList && (
            <p role="alert" className="text-sm text-red-500">
              {pageList.error}
            </p>
          )}

          {choosing &&
            pageList &&
            "pages" in pageList &&
            (pageList.pages.length === 0 ? (
              <p>
                No Pages are available. Check which Pages you granted access to.
              </p>
            ) : (
              <form onSubmit={savePage} className="space-y-3">
                <label className="block text-sm">
                  Facebook Page
                  <select
                    value={pageId}
                    onChange={(event) => setPageId(event.target.value)}
                    disabled={saving}
                    required
                    className="mt-1 block w-full rounded-lg border border-card-border bg-card-bg p-2"
                  >
                    <option value="">Choose a Page</option>
                    {pageList.pages.map((page) => (
                      <option key={page.id} value={page.id}>
                        {page.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="submit"
                  disabled={!pageId || saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save Page"}
                </button>
                {saveError && (
                  <p role="alert" className="text-sm text-red-500">
                    {saveError}
                  </p>
                )}
              </form>
            ))}

          <button
            type="button"
            disabled={saving}
            onClick={() => window.location.assign(connectUrl)}
            className="rounded-lg border border-card-border px-4 py-2 text-sm disabled:opacity-50"
          >
            {choosing ? "Restart Facebook authorization" : "Connect Facebook"}
          </button>
        </div>
      )}
    </div>
  );
}
