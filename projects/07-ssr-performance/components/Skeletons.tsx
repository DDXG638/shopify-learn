/** 产品卡片骨架 */
export function ProductCardSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="aspect-[3/4] bg-neutral-200 rounded-lg" />
          <div className="h-4 w-3/4 bg-neutral-200 rounded" />
          <div className="h-4 w-1/2 bg-neutral-200 rounded" />
        </div>
      ))}
    </div>
  );
}

/** 产品详情页骨架 */
export function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="aspect-square bg-neutral-200 rounded-lg" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 bg-neutral-200 rounded" />
          <div className="h-6 w-1/3 bg-neutral-200 rounded" />
          <div className="h-32 w-full bg-neutral-200 rounded" />
        </div>
      </div>
    </div>
  );
}
