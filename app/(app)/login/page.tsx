"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/lib/app-state";

export default function Login() {
  const router = useRouter();
  const { setLoggedIn } = useApp();
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");

  function verify() {
    // fake rule: any 6 digits pass. Real check comes from /auth/customer/otp/verify.
    if (!/^\d{6}$/.test(otp)) return setErr("Enter the 6 digit OTP");
    setLoggedIn(true);
    router.push("/location");
  }

  return (
    <>
      <h1 className="text-xl font-bold">Login</h1>
      <input className="rounded border border-line p-2" placeholder="Phone number" inputMode="numeric"
        maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
      {!sent ? (
        <button className="rounded bg-brand p-2 text-white disabled:opacity-40" disabled={phone.length !== 10}
          onClick={() => setSent(true)}>Send OTP</button>
      ) : (
        <>
          <input className="rounded border border-line p-2" placeholder="6 digit OTP" inputMode="numeric"
            maxLength={6} value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setErr(""); }} />
          {err && <p className="text-sm text-brand">{err}</p>}
          <button className="rounded bg-brand p-2 text-white" onClick={verify}>Verify</button>
        </>
      )}
    </>
  );
}
