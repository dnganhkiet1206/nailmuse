"use client";

import { useMemo, useState } from "react";
import CopyButton from "@/components/CopyButton";

export interface RebookClient {
  id: number;
  name: string;
  phone: string;
  service: string;
  lastVisit: string;
  cycleDays: number;
  lastContactedAt: string;
}

function dueInfo(client: RebookClient) {
  const due = new Date(`${client.lastVisit}T12:00:00`);
  due.setDate(due.getDate() + client.cycleDays);
  const days = Math.round((due.getTime() - Date.now()) / 86400000);
  return { due, days };
}

export default function RebookStudio({
  initialClients,
}: {
  initialClients: RebookClient[];
}) {
  const [clients, setClients] = useState(initialClients);
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [lastVisit, setLastVisit] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [cycleDays, setCycleDays] = useState(21);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Record<number, string>>({});
  const [msgBusy, setMsgBusy] = useState<number>(0);
  const [importText, setImportText] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importResult, setImportResult] = useState("");

  async function importClients() {
    if (importBusy || !importText.trim()) return;
    setImportBusy(true);
    setImportResult("");
    try {
      const res = await fetch("/api/clients/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: importText, cycleDays }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setImportResult(data?.message || "Import failed. Try again.");
        return;
      }
      setClients(data.clients as RebookClient[]);
      setImportText("");
      setImportResult(
        `Imported ${data.imported} client${data.imported === 1 ? "" : "s"}` +
          (data.duplicates ? `, skipped ${data.duplicates} already on your list` : "") +
          ".",
      );
    } catch {
      setImportResult("Network error. Try again.");
    } finally {
      setImportBusy(false);
    }
  }

  const sorted = useMemo(
    () =>
      [...clients].sort(
        (a, b) => dueInfo(a).due.getTime() - dueInfo(b).due.getTime(),
      ),
    [clients],
  );
  const dueCount = sorted.filter((c) => dueInfo(c).days <= 3).length;

  async function addClient() {
    if (busy || !name.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, service, lastVisit, cycleDays }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.client) {
        setError(data?.message || "Could not add that client.");
        return;
      }
      setClients((prev) => [...prev, data.client as RebookClient]);
      setName("");
      setService("");
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function writeMessage(client: RebookClient) {
    if (msgBusy) return;
    setMsgBusy(client.id);
    try {
      const res = await fetch(`/api/clients/${client.id}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.message) {
        setMessages((prev) => ({ ...prev, [client.id]: String(data.message) }));
      }
    } finally {
      setMsgBusy(0);
    }
  }

  async function act(client: RebookClient, action: "contacted" | "booked") {
    const res = await fetch(`/api/clients/${client.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.client) {
      setClients((prev) =>
        prev.map((c) => (c.id === client.id ? (data.client as RebookClient) : c)),
      );
      if (action === "booked") {
        setMessages((prev) => {
          const next = { ...prev };
          delete next[client.id];
          return next;
        });
      }
    }
  }

  async function remove(client: RebookClient) {
    const res = await fetch(`/api/clients/${client.id}`, { method: "DELETE" });
    if (res.ok) setClients((prev) => prev.filter((c) => c.id !== client.id));
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Rebook reminders</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Bring clients back before they drift
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Gel and acrylic clients are due every 2–3 weeks. Add a client once;
          Polisha AI tells you who is due and writes the reminder text.
          {dueCount > 0 && (
            <span className="font-semibold text-ink">
              {" "}
              {dueCount} client{dueCount === 1 ? " is" : "s are"} due now.
            </span>
          )}
        </p>
      </header>

      <section className="card p-5 sm:p-6" aria-label="Add a client">
        <h2 className="text-lg font-semibold">Add a client</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="label" htmlFor="client-name">Name</label>
            <input id="client-name" className="input" value={name} maxLength={80}
              onChange={(e) => setName(e.target.value)} placeholder="Jessica M." />
          </div>
          <div>
            <label className="label" htmlFor="client-service">Service</label>
            <input id="client-service" className="input" value={service} maxLength={80}
              onChange={(e) => setService(e.target.value)} placeholder="Gel-X fill" />
          </div>
          <div>
            <label className="label" htmlFor="client-visit">Last visit</label>
            <input id="client-visit" type="date" className="input" value={lastVisit}
              onChange={(e) => setLastVisit(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="client-cycle">Remind after</label>
            <select id="client-cycle" className="input" value={cycleDays}
              onChange={(e) => setCycleDays(Number(e.target.value))}>
              <option value={14}>2 weeks</option>
              <option value={21}>3 weeks</option>
              <option value={28}>4 weeks</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="button" onClick={() => void addClient()}
              disabled={busy || !name.trim()}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50">
              {busy ? "Adding…" : "Add client"}
            </button>
          </div>
        </div>
        {error && <p className="mt-2 text-sm text-rose-dark" role="alert">{error}</p>}
      </section>

      <section className="card p-5 sm:p-6" aria-label="Import clients">
        <h2 className="text-lg font-semibold">Already have a client list?</h2>
        <p className="mt-1 text-sm text-muted">
          Paste it here — one client per line, like{" "}
          <span className="font-medium text-ink">
            Jessica M., Gel-X fill, 2026-11-26
          </span>
          . Dates are optional; names alone work too. Or choose a CSV file
          exported from your booking app.
        </p>
        <textarea
          className="input mt-3 min-h-28"
          value={importText}
          maxLength={200000}
          onChange={(e) => setImportText(e.target.value)}
          placeholder={"Jessica M., Gel-X fill, 2026-11-26\nAnna, acrylic, 12/01/2026\nMaria"}
          aria-label="Paste your client list"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => void importClients()}
            disabled={importBusy || !importText.trim()}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">
            {importBusy ? "Importing…" : "Import clients"}
          </button>
          <label className="btn-secondary cursor-pointer">
            Choose CSV file
            <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void file.text().then(setImportText);
              }} />
          </label>
          {importResult && (
            <p className="text-sm text-ink" role="status">{importResult}</p>
          )}
        </div>
      </section>

      {sorted.length === 0 ? (
        <p className="card p-6 text-sm text-muted">
          No clients yet. Add today&apos;s clients while they are in the chair —
          in 3 weeks Polisha AI will remind you to bring them back.
        </p>
      ) : (
        <ul className="space-y-3">
          {sorted.map((client) => {
            const { due, days } = dueInfo(client);
            const dueNow = days <= 3;
            return (
              <li key={client.id}
                className={`card p-4 sm:p-5 ${dueNow ? "border-gold/50" : ""}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{client.name}</p>
                  <span className={dueNow ? "pill-rose" : "meta-line"}>
                    {days < 0
                      ? `${Math.abs(days)}d overdue`
                      : days === 0
                        ? "Due today"
                        : `Due in ${days}d`}
                  </span>
                  <p className="meta-line">
                    {[client.service, `last visit ${client.lastVisit}`,
                      `due ${due.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`]
                      .filter(Boolean).join(" · ")}
                  </p>
                  {client.lastContactedAt && (
                    <p className="meta-line">· reminded</p>
                  )}
                </div>
                {messages[client.id] && (
                  <p className="mt-3 rounded-2xl border border-line bg-white p-3 text-sm" aria-live="polite">
                    {messages[client.id]}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-1">
                  <button type="button" onClick={() => void writeMessage(client)}
                    disabled={msgBusy === client.id} className="btn-primary btn-sm">
                    {msgBusy === client.id ? "Writing…" : "Write reminder"}
                  </button>
                  {messages[client.id] && (
                    <CopyButton text={messages[client.id]} label="Copy text" className="btn-secondary btn-sm" />
                  )}
                  <button type="button" onClick={() => void act(client, "contacted")} className="btn-ghost btn-sm">
                    Mark reminded
                  </button>
                  <button type="button" onClick={() => void act(client, "booked")} className="btn-ghost btn-sm">
                    She booked ✓
                  </button>
                  <button type="button" onClick={() => void remove(client)}
                    className="btn-ghost btn-sm ml-auto text-rose-dark">
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs text-muted">
        Only text clients who agreed to hear from your salon. Client details
        stay in your account and are included in your data export.
      </p>
    </div>
  );
}
