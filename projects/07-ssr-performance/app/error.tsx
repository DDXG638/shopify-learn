"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <h2 className="text-xl font-bold mb-4">页面加载失败</h2>
      <p className="text-neutral-500 mb-6">{error.message}</p>
      <button
        onClick={reset}
        className="px-6 py-3 bg-black text-white font-semibold rounded-lg hover:bg-neutral-800"
      >
        重试
      </button>
    </div>
  );
}
