"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError, saveTokens } from "@/lib/api";

export default function Login() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      if (!sent) {
        await api("/auth/customer/otp/send", { method: "POST", body: JSON.stringify({ phone }) });
        setSent(true);
      } else {
        const data = await api<{ accessToken: string; refreshToken: string; user: { firstName: string | null } }>("/auth/customer/otp/verify", {
          method: "POST",
          body: JSON.stringify({ phone, otp }),
        });
        saveTokens(data.accessToken, data.refreshToken);
        router.push(data.user.firstName ? "/location" : "/account"); // new customers add their name first
      }
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={submit}>
      <h1 className="text-xl font-bold">Login</h1>
      <label className="flex flex-col gap-1 text-sm">
        Phone number
        <input className="rounded border border-line p-2 text-base" type="tel" autoComplete="tel-national" inputMode="numeric"
          required pattern="[6-9][0-9]{9}" title="10 digit Indian mobile number" maxLength={10} readOnly={sent}
          value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
      </label>
      {sent && (
        <label className="flex flex-col gap-1 text-sm">
          4 digit OTP
          <input className="rounded border border-line p-2 text-base" autoComplete="one-time-code" inputMode="numeric" autoFocus
            required pattern="[0-9]{4}" maxLength={4} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
        </label>
      )}
      {err && <p role="alert" className="text-sm text-brand">{err}</p>}
      <button className="rounded bg-brand p-2 text-white disabled:opacity-40" disabled={busy}>
        {busy ? "Please wait…" : sent ? "Verify" : "Send OTP"}
      </button>
      {sent && (
        <button type="button" className="text-sm underline" onClick={() => { setSent(false); setOtp(""); setErr(""); }}>
          Change number
        </button>
      )}
    </form>
  );
}
