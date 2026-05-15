/** 市场配置：地区 → 语言 + 货币 + 物流信息 */

export interface Market {
  locale: string;
  currency: string;
  country: string;
  label: string;
  shipping: { range: string; cost: string };
}

export const markets: Record<string, Market> = {
  US: { locale: "en-us", currency: "USD", country: "US", label: "US Dollar ($)",
    shipping: { range: "3-7 business days", cost: "$5.99" } },
  CN: { locale: "zh-cn", currency: "CNY", country: "CN", label: "人民币 (¥)",
    shipping: { range: "1-3 business days", cost: "包邮" } },
  GB: { locale: "en-us", currency: "GBP", country: "GB", label: "British Pound (£)",
    shipping: { range: "5-10 business days", cost: "£4.99" } },
  DE: { locale: "zh-cn", currency: "EUR", country: "DE", label: "Euro (€)",
    shipping: { range: "5-10 business days", cost: "€5.99" } },
  JP: { locale: "zh-cn", currency: "JPY", country: "JP", label: "日本円 (¥)",
    shipping: { range: "2-5 business days", cost: "¥800" } },
};

export function getMarket(country: string): Market {
  return markets[country] ?? markets["US"];
}

/** 支持的货币列表（用于切换器） */
export const supportedCurrencies = [
  { code: "USD", locale: "en-us", country: "US" },
  { code: "CNY", locale: "zh-cn", country: "CN" },
  { code: "EUR", locale: "zh-cn", country: "DE" },
  { code: "GBP", locale: "en-us", country: "GB" },
  { code: "JPY", locale: "zh-cn", country: "JP" },
];
