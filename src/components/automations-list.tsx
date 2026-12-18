"use client";

import { useState } from "react";
import axios from "axios";
import { FaXTwitter, FaTelegram } from "react-icons/fa6";
import { FaYoutube } from "react-icons/fa";

interface Automation {
  id: string;
  name: string;
  platform: string;
  trigger: string;
  dmMessage: string;
  isActive: boolean;
  createdAt: Date;
}

// Handling Axios Errors
function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error || fallback;
  }
  return fallback;
}

const platformIcon: Record<string, React.ReactNode> = {
  twitter: <FaXTwitter className="text-sky-400" />,
  telegram: <FaTelegram className="text-sky-400" />,
  youtube: <FaYoutube className="text-red-500" />,
};

export default function AutomationsList({
  initialAutomations,
}: {
  initialAutomations: Automation[];
}) {
  const [automations, setAutomations] =
    useState<Automation[]>(initialAutomations);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>("");

  // Form State
  const [name, setName] = useState<string>("");
  const [trigger, setTrigger] = useState<string>("");
  const [dmMessage, setDmMessage] = useState<string>("");
  const [platform, setPlatform] = useState<string>("twitter");

  // CREATE - POST
  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data } = await axios.post<Automation>("/api/automations", {
        name,
        platform,
        trigger,
        dmMessage,
      });

      setAutomations((prev) => [data, ...prev]);

      setName("");
      setTrigger("");
      setDmMessage("");
      setShowForm(false);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to create automation"));
    } finally {
      setLoading(false);
    }
  }

  // TOGGLE - PATCH
  async function handleToggle(id: string) {
    setError("");

    try {
      const { data } = await axios.patch<Automation>("/api/automations", null, {
        params: { id },
      });

      setAutomations((prev) => prev.map((a) => (a.id === id ? data : a)));
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to update automation"));
    }
  }

  // DELETE - DELETE
  async function handleDelete(id: string) {
    setError("");

    try {
      await axios.delete<Automation>("/api/automations", {
        params: { id },
      });

      setAutomations((prev) => prev.filter((a) => a.id !== id));
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to delete automation"));
    }
  }

  return (
    <div>
      {/* New Automation Button */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition"
      >
        {showForm ? "Cancel" : "New Automation"}
      </button>

      {/* Display Errors */}
      {error && (
        <p role="alert" className="mb-4 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Create Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-8 rounded-xl border border-card-border bg-card-bg p-6 flex flex-col gap-4"
        >
          <h2 className="text-lg font-semibold">New Automation</h2>

          <input
            type="text"
            placeholder="Name (e.g. Hello)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="rounded-lg border border-gray-500 bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
          />

          <input
            type="text"
            placeholder="Trigger Keyword (e.g. #giveaway)"
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            required
            className="rounded-lg border border-gray-500 bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
          />

          <div className="flex flex-col gap-1">
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="rounded-lg border border-gray-500 bg-background px-4 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
            >
              <option value="twitter">Twitter / X</option>
              <option value="telegram">Telegram</option>
              <option value="youtube">YouTube</option>
            </select>
            <span className="flex items-center gap-1 text-sm text-muted pl-1">
              {platformIcon[platform]}{" "}
              {platform === "twitter"
                ? "Twitter / X"
                : platform.charAt(0).toUpperCase() + platform.slice(1)}
            </span>
          </div>

          <textarea
            placeholder="DM to send..."
            value={dmMessage}
            onChange={(e) => setDmMessage(e.target.value)}
            rows={3}
            required
            className="rounded-lg border border-gray-500 bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
          />

          <button
            type="submit"
            disabled={loading}
            className="self-start rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Automation"}
          </button>
        </form>
      )}

      {/* Automations List */}
      {automations.length === 0 ? (
        <div className="rounded-xl border border-card-border bg-card-bg p-10 text-center text-muted">
          No automations yet. Create your first one above.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {automations.map((automation) => (
            <div
              key={automation.id}
              className="flex items-center justify-between rounded-xl border border-card-border bg-card-bg p-5"
            >
              <div>
                <p className="font-medium flex items-center gap-1">
                  {platformIcon[automation.platform]}
                  {automation.name}
                </p>
                <p className="mt-1 text-sm text-muted">
                  Trigger:{" "}
                  <span className="text-foreground">{automation.trigger}</span>
                </p>
                <p className="text-sm text-muted">
                  Message:{" "}
                  <span className="text-foreground">
                    {automation.dmMessage}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Toggle */}
                <button
                  onClick={() => handleToggle(automation.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    automation.isActive
                      ? "bg-green-500/10 text-green-800 hover:bg-green-500/20 dark:text-green-400"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
                  }`}
                >
                  {automation.isActive ? "Active" : "Inactive"}
                </button>

                {/* Delete */}
                <button
                  onClick={() => handleDelete(automation.id)}
                  className="rounded-lg border border-card-border px-3 py-1 text-xs text-red-700 dark:text-red-400 hover:border-red-500 hover:bg-red-500/10 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
