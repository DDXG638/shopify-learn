import enUS from "@/locales/en-us.json";
import zhCN from "@/locales/zh-cn.json";

export type Locale = "en-us" | "zh-cn";

const translations: Record<Locale, typeof enUS> = { "en-us": enUS, "zh-cn": zhCN };

export function t(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  const keys = key.split(".");
  let value: unknown = translations[locale] ?? translations["en-us"];
  for (const k of keys) {
    if (typeof value === "object" && value !== null) {
      value = (value as Record<string, unknown>)[k];
    } else {
      return key;
    }
  }
  let result = String(value ?? key);
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      result = result.replace(`{${k}}`, String(v));
    }
  }
  return result;
}

export const supportedLocales: Locale[] = ["en-us", "zh-cn"];
export const defaultLocale: Locale = "en-us";
