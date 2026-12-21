import Prompt from "./Prompt";

export default function LoginPrompt({ to }: { to: string }) {
  return (
    <Prompt
      title={`Log in to ${to}`}
      note="It takes a mobile number and a 4 digit OTP."
      points={["Track your orders", "Save your addresses", "Use your LB Wallet"]}
      href="/login"
      action="Log in"
    />
  );
}
