"use client";

import Link from "next/link";
import LoginPrompt from "@/components/LoginPrompt";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, logout } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { inr } from "@/lib/format";
import { useGet } from "@/lib/use-get";

type Profile = { firstName: string | null; lastName: string | null; phone: string; email: string | null; emailVerified: boolean };
type Wallet = { referralWalletBalance: number; refundWalletBalance: number };
type Referrals = { referralCode: string; creditedReferrals: number; totalEarned: number; bonusAmount: number };


export default function Account() {
  const router = useRouter();
  const { loggedIn, clear } = useApp();
  const { data: profile, error, reload } = useGet<Profile>(loggedIn ? "/customer/profile" : undefined);
  const { data: wallet } = useGet<Wallet>(loggedIn ? "/customer/wallet" : undefined);
  const { data: referrals } = useGet<Referrals>(loggedIn ? "/customer/referrals" : undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  if (!loggedIn) return <LoginPrompt to="see your account" />;

  async function saveName(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      await api("/customer/profile", {
        method: "PATCH",
        // null, not "", clears the last name
        body: JSON.stringify({ firstName: String(data.get("firstName")).trim(), lastName: String(data.get("lastName")).trim() || null }),
      });
      setMessage("Saved.");
      reload();
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await logout();
    clear();
    router.push("/login");
  }

  return (
    <>
      <h1 className="page-title">Account</h1>
      {error && <p role="alert" className="notice">{error}</p>}
      {profile && (
        <form className="card flex flex-col gap-2" onSubmit={saveName}>
          <h2 className="label">Profile</h2>
          {!profile.firstName && <p role="status" className="notice">Welcome! Tell us your name.</p>}
          <p className="text-sm text-muted">+91 {profile.phone}{profile.email && ` · ${profile.email}${profile.emailVerified ? "" : " (not verified)"}`}</p>
          <label className="flex flex-col gap-1 text-sm">First name
            <input name="firstName" className="field" required maxLength={80} defaultValue={profile.firstName ?? ""} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Last name (optional)
            <input name="lastName" className="field" maxLength={80} defaultValue={profile.lastName ?? ""} />
          </label>
          {message && <p role="status" className="notice">{message}</p>}
          <button className="btn-ghost" disabled={busy}>Save</button>
        </form>
      )}
      {wallet && (
        <div className="grid grid-cols-2 gap-3">
          {([["LB Wallet", wallet.referralWalletBalance], ["Refund balance", wallet.refundWalletBalance]] as const).map(([label, amount]) => (
            <div key={label} className="rounded-xl bg-wood px-5 py-4 text-cream">
              <p className="text-sm text-cream/70">{label}</p>
              <p className="text-2xl font-extrabold tabular-nums">{inr(amount)}</p>
            </div>
          ))}
        </div>
      )}
      {referrals && (
        <div className="card">
          <h2 className="label">Refer a friend</h2>
          <p className="text-sm text-muted">
            Your code <b className="text-ink">{referrals.referralCode}</b> · bonus per referral {inr(referrals.bonusAmount)}.
            {" "}{referrals.creditedReferrals} credited so far · {inr(referrals.totalEarned)} earned.
          </p>
          <button className="mt-2 text-sm font-semibold text-brand hover:underline" onClick={() => navigator.clipboard?.writeText(referrals.referralCode).then(() => setMessage("Code copied."))}>Copy code</button>
        </div>
      )}
      <nav aria-label="Account links" className="panel">
        {([["/location", "Addresses"], ["/orders", "Your orders"], ["/support", "Support"]] as const).map(([href, label]) => (
          <Link key={href} href={href} className="flex items-center justify-between px-5 py-4 font-semibold transition-colors hover:bg-chip">{label}<span aria-hidden className="text-muted">›</span></Link>
        ))}
      </nav>
      <button className="btn-ghost text-brand!" onClick={signOut}>Log out</button>
    </>
  );
}
