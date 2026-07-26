/** Global loading skeleton shown while route segments load. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-6 p-6">
      <div className="h-8 w-48 rounded-lg bg-white/10" />
      <div className="h-4 w-96 max-w-full rounded bg-white/5" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-48 rounded-xl border border-white/10 bg-white/5"
          />
        ))}
      </div>
    </div>
  );
}
