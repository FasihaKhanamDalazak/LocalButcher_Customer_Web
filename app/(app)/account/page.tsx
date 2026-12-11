"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/api";
import { useApp } from "@/lib/app-state";

const sections = [
  ["Profile", "Name, phone, email (edit later)"],
  ["Wallet", "Balance ₹50 · refunds: none"],
  ["Referrals", "Your code: LB-DEMO · 0 friends joined"],
  ["Notifications", "No new notifications"],
];

export default function Account() {
  const router = useRouter();
  const { loggedIn, clear } = useApp();

  async function signOut() {
    await logout();
    clear();
    router.push("/login");
  }

  return (
    <>
      <h1 className="text-xl font-bold">Account</h1>
      {sections.map(([t, d]) => (
        <div key={t} className="rounded border border-line bg-white p-3"><b>{t}</b><br /><span className="text-sm text-muted">{d}</span></div>
      ))}
      <Link href="/location" className="rounded border border-line bg-white p-3">Addresses</Link>
      <Link href="/support" className="rounded border border-line bg-white p-3">Support chat</Link>
      {loggedIn && <button className="rounded border border-line p-2 text-brand" onClick={signOut}>Log out</button>}
    </>
  );
}
