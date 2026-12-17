import Link from "next/link";

export default function LoginPrompt({ to }: { to: string }) {
  return (
    <div className="flex flex-col items-start gap-3 py-10">
      <h1 className="page-title">Log in to {to}</h1>
      <Link href="/login" className="btn">Log in</Link>
    </div>
  );
}
