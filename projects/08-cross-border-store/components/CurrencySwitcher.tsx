"use client";

import { supportedCurrencies } from "@/lib/market";

export function CurrencySwitcher({ current }: { current: string }) {
  function switchTo(code: string) {
    document.cookie = `currency=${code}; path=/; max-age=31536000`;
    window.location.reload();
  }

  return (
    <select
      value={current}
      onChange={(e) => switchTo(e.target.value)}
      className="text-xs border border-neutral-300 rounded px-2 py-1 bg-white"
    >
      {supportedCurrencies.map((c) => (
        <option key={c.code} value={c.code}>{c.code}</option>
      ))}
    </select>
  );
}
