"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import type { Message } from "@/lib/support";
import { useGet } from "@/lib/use-get";

export default function SupportChat({ id }: { id: string }) {
  const { loggedIn } = useApp();
  const { data: messages, error, reload } = useGet<Message[]>(loggedIn ? `/customer/support/threads/${id}/messages` : undefined, 10_000);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState("");
  const lastId = messages?.at(-1)?.id;

  // Clears the unread dot in the app. Best effort.
  useEffect(() => {
    if (lastId) api(`/customer/support/threads/${id}/read`, { method: "PATCH" }).catch(() => {});
  }, [id, lastId]);

  if (!loggedIn) return <p><Link href="/login" className="underline">Log in</Link> to contact support.</p>;
  if (error) return <p role="alert" className="text-brand">{error}</p>;
  if (!messages) return <p>Loading…</p>;

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setSendError("");
    try {
      await api(`/customer/support/threads/${id}/messages`, { method: "POST", body: JSON.stringify({ body: text.trim() }) });
      setText("");
      reload();
    } catch (err) {
      setSendError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Link href="/support" className="text-sm underline">All requests</Link>
      <h1 className="text-xl font-bold">Support chat</h1>
      <div role="log" aria-live="polite" className="flex flex-col gap-2">
        {messages.map((m) => (
          <div key={m.id} className={`max-w-[75%] rounded p-2 text-sm ${m.senderType === "customer" ? "self-end bg-brand text-white" : "bg-chip"}`}>
            {m.body}
            {m.imageUrl && <a href={m.imageUrl} target="_blank" rel="noreferrer" className="block underline">Photo</a>}
          </div>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={send}>
        <input className="flex-1 rounded border border-line p-2" aria-label="Message" placeholder="Type a message" maxLength={2000}
          value={text} onChange={(e) => setText(e.target.value)} />
        <button className="rounded bg-brand px-3 text-white disabled:opacity-40" disabled={busy}>Send</button>
      </form>
      {sendError && <p role="alert" className="text-sm text-brand">{sendError}</p>}
    </>
  );
}
