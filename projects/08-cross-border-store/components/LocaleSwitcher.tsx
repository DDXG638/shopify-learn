"use client";

import { useRouter, usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

const localeLabels: Record<Locale, string> = { "en-us": "English", "zh-cn": "中文" };

export function LocaleSwitcher({ current }: { current: Locale }) {
  const router = useRouter();
  const pathname = usePathname();

  function switchTo(next: Locale) {
    document.cookie = `locale=${next}; path=/; max-age=31536000`;
    const newPath = pathname.replace(/^\/[a-z]{2}-[a-z]{2}/, `/${next}`);
    router.push(newPath);
  }

  return (
    <select
      value={current}
      onChange={(e) => switchTo(e.target.value as Locale)}
      className="text-xs border border-neutral-300 rounded px-2 py-1 bg-white"
    >
      {Object.entries(localeLabels).map(([code, label]) => (
        <option key={code} value={code}>{label}</option>
      ))}
    </select>
  );
}
