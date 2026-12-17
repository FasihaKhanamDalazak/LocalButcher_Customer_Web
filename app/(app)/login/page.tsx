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
      <div className="rounded-t-3xl rounded-b-lg bg-brand p-6 pt-14 text-cream">
        <h1 className="text-3xl font-extrabold tracking-tight">{sent ? "Enter the OTP" : "Fresh meat, never frozen"}</h1>
        <p className="mt-1 text-cream/85">{sent ? `We sent a 4 digit code to +91 ${phone}.` : "Log in with your mobile number to order from butchers near you."}</p>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        Phone number
        <input className="field py-3" type="tel" autoComplete="tel-national" inputMode="numeric"
          required pattern="[6-9][0-9]{9}" title="10 digit Indian mobile number" maxLength={10} readOnly={sent}
          value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
      </label>
      {sent && (
        <label className="flex flex-col gap-1 text-sm">
          4 digit OTP
          <input className="field py-3 text-2xl tracking-[0.5em]" autoComplete="one-time-code" inputMode="numeric" autoFocus
            required pattern="[0-9]{4}" maxLength={4} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
        </label>
      )}
      {err && <p role="alert" className="notice">{err}</p>}
      <button className="btn py-3.5 text-lg" disabled={busy}>
        {busy ? "Please wait…" : sent ? "Verify" : "Send OTP"}
      </button>
      {sent && (
        <button type="button" className="self-start text-sm font-semibold text-brand hover:underline" onClick={() => { setSent(false); setOtp(""); setErr(""); }}>
          Change number
        </button>
      )}
    </form>
  );
}
