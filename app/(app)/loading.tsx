// Shown while the next page is loading. The shutter rolls like a shop opening.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="skeleton h-40 rounded-t-3xl rounded-b-lg" />
      <div className="skeleton h-16 rounded-xl" />
      <div className="skeleton h-16 rounded-xl" />
      <div className="skeleton h-16 rounded-xl" />
    </div>
  );
}
