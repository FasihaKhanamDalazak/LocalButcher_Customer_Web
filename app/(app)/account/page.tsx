"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, logout } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { inr } from "@/lib/format";
import { useGet } from "@/lib/use-get";

type Profile = { firstName: string | null; lastName: string | null; phone: string; email: string | null; emailVerified: boolean };
type Wallet = { referralWalletBalance: number; refundWalletBalance: number };
type Referrals = { referralCode: string; creditedReferrals: number; totalEarned: number; bonusAmount: number };

const box = "rounded border border-line bg-white p-3";
const field = "rounded border border-line p-2 text-base";

export default function Account() {
  const router = useRouter();
  const { loggedIn, clear } = useApp();
  const { data: profile, error, reload } = useGet<Profile>(loggedIn ? "/customer/profile" : undefined);
  const { data: wallet } = useGet<Wallet>(loggedIn ? "/customer/wallet" : undefined);
  const { data: referrals } = useGet<Referrals>(loggedIn ? "/customer/referrals" : undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  if (!loggedIn) return <p><Link href="/login" className="underline">Log in</Link> to see your account.</p>;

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
      <h1 className="text-xl font-bold">Account</h1>
      {error && <p role="alert" className="text-brand">{error}</p>}
      {profile && (
        <form className={`${box} flex flex-col gap-2`} onSubmit={saveName}>
          <b>Profile</b>
          {!profile.firstName && <p role="status" className="text-sm text-brand">Welcome! Tell us your name.</p>}
          <p className="text-sm text-muted">+91 {profile.phone}{profile.email && ` · ${profile.email}${profile.emailVerified ? "" : " (not verified)"}`}</p>
          <label className="flex flex-col gap-1 text-sm">First name
            <input name="firstName" className={field} required maxLength={80} defaultValue={profile.firstName ?? ""} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Last name (optional)
            <input name="lastName" className={field} maxLength={80} defaultValue={profile.lastName ?? ""} />
          </label>
          {message && <p role="status" className="text-sm">{message}</p>}
          <button className="rounded border border-line p-2 disabled:opacity-40" disabled={busy}>Save</button>
        </form>
      )}
      {wallet && (
        <div className={box}>
          <b>Wallet</b>
          <p className="text-sm text-muted">LB Wallet {inr(wallet.referralWalletBalance)} · Refund balance {inr(wallet.refundWalletBalance)}</p>
        </div>
      )}
      {referrals && (
        <div className={box}>
          <b>Refer a friend</b>
          <p className="text-sm text-muted">
            Your code <b className="text-ink">{referrals.referralCode}</b> · bonus per referral {inr(referrals.bonusAmount)}.
            {" "}{referrals.creditedReferrals} credited so far · {inr(referrals.totalEarned)} earned.
          </p>
          <button className="text-sm underline" onClick={() => navigator.clipboard?.writeText(referrals.referralCode).then(() => setMessage("Code copied."))}>Copy code</button>
        </div>
      )}
      <Link href="/location" className={box}>Addresses</Link>
      <Link href="/orders" className={box}>Your orders</Link>
      <Link href="/support" className={box}>Support</Link>
      <button className="rounded border border-line p-2 text-brand" onClick={signOut}>Log out</button>
    </>
  );
}
