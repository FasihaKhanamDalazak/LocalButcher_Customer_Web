// A template remounts on every navigation, so each page fades up as it arrives.
// Pages are narrow by default; a page that wants the full width adds the "wide" class to its top element.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in mx-auto flex w-full flex-col gap-5 [&>*:not(.wide)]:mx-auto [&>*:not(.wide)]:w-full [&>*:not(.wide)]:max-w-2xl">{children}</div>;
}
