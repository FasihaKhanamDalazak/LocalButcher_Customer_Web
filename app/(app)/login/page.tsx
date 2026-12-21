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
    <div className="wide mx-auto grid w-full max-w-4xl overflow-hidden rounded-3xl border border-line bg-white shadow-xl md:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate flex flex-col justify-between overflow-hidden bg-brand text-cream">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <span className="bob absolute -right-10 -top-10 size-44 rounded-full bg-cream/10" />
          <span className="bob absolute right-16 top-1/2 size-16 rounded-full bg-cream/10 [--d:1.5s]" />
          <span className="bob absolute -bottom-20 -left-10 size-40 rounded-full bg-black/10 [--d:3s]" />
          <span className="bob absolute left-1/3 top-8 size-5 rounded-full bg-gold/70 [--d:2s]" />
        </div>
        <div aria-hidden className="shutter roll absolute inset-0 z-20" />
        <div className="p-7 pt-12 md:p-10 md:pt-16">
          <p className="rise text-sm font-bold text-cream/80 [--d:0.6s]">LocalButcher</p>
          <h1 aria-label="Fresh Meat" className="mt-2 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            <span aria-hidden className="rise inline-block [--d:0.8s]">Fresh</span>{" "}
            <span aria-hidden className="rise inline-block [--d:0.95s]">Meat</span>
          </h1>
          <p className="rise mt-2 text-lg text-cream/90 [--d:1.15s]">From Butcher to Kitchen, Never Frozen</p>
          <ul className="mt-8 hidden flex-col gap-3 font-semibold md:flex">
            {["Local butchers near you", "Cut to order", "Pick your delivery slot", "Pay online and track your order"].map((t, i) => (
              <li key={t} style={{ "--d": `${1.3 + i * 0.12}s` } as React.CSSProperties} className="rise flex items-center gap-3"><span aria-hidden className="size-2 rounded-full bg-cream" />{t}</li>
            ))}
          </ul>
        </div>
        <div aria-hidden className="shutter h-3" />
      </aside>
      <form className="flex flex-col gap-4 p-7 md:p-10" onSubmit={submit}>
        <div key={String(sent)} className="rise">
          <h2 className="text-2xl font-extrabold tracking-tight">{sent ? "Enter the OTP" : "Log in"}</h2>
          <p className="mt-1 text-muted">{sent ? `We sent a 4 digit code to +91 ${phone}.` : "Use your mobile number to order from butchers near you."}</p>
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
    </div>
  );
}
