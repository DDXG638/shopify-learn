export default function Loading() {
  return (
    <div className="animate-pulse max-w-7xl mx-auto px-4 py-12">
      <div className="h-8 w-48 bg-neutral-200 rounded mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="space-y-2">
            <div className="aspect-[3/4] bg-neutral-200 rounded-lg" />
            <div className="h-4 w-3/4 bg-neutral-200 rounded" />
            <div className="h-4 w-1/2 bg-neutral-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
