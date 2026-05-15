# 第八章：跨境电商全链路

## 1. 多语言（i18n）

### 1.1 国际化方案对比

| 方案 | 原理 | 优点 | 缺点 |
|------|------|------|------|
| **URL 路径** | `/en-us/products/xxx` | SEO 友好，可独立缓存 | URL 结构变化 |
| **子域名** | `en.mystore.com` | 清晰分离 | DNS 配置，SEO 权重分散 |
| **Cookie** | 存在 Cookie 中 | URL 不变 | 无独立 SEO |
| **Accept-Language** | 浏览器头自动检测 | 无需用户操作 | 不精确，用户无法切换 |
| **顶级域名** | `mystore.com/co.uk/de` | 最强本地化信号 | 成本高 |

**推荐**：URL 路径方案（`/en-us/products/xxx`），兼顾 SEO 和用户体验。

### 1.2 Next.js i18n 路由实现

```typescript
// middleware.ts
import { NextRequest, NextResponse } from "next/server";

const locales = ["en-us", "zh-tw", "ja-jp", "de-de"];
const defaultLocale = "en-us";

function getLocale(request: NextRequest): string {
  // 1. Cookie 中已选择的语言
  const cookie = request.cookies.get("locale")?.value;
  if (cookie && locales.includes(cookie)) return cookie;

  // 2. Accept-Language 头
  const acceptLang = request.headers.get("accept-language") ?? "";
  for (const lang of acceptLang.split(",")) {
    const code = lang.split(";")[0].trim().toLowerCase();
    const matched = locales.find((l) => l.startsWith(code.slice(0, 2)));
    if (matched) return matched;
  }

  return defaultLocale;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const locale = getLocale(req);

  // 检测是否已有 locale 前缀
  const hasLocale = locales.some((l) =>
    pathname.startsWith(`/${l}/`) || pathname === `/${l}`
  );

  if (!hasLocale) {
    // 重定向到带 locale 的 URL
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  response.headers.set("x-locale", locale);
  return response;
}
```

### 1.3 翻译文件管理

```json
// locales/en-us.json
{
  "product": {
    "add_to_cart": "Add to Cart",
    "sold_out": "Sold Out",
    "quantity": "Quantity"
  },
  "cart": {
    "title": "Shopping Cart",
    "empty": "Your cart is empty",
    "checkout": "Checkout"
  }
}
```

```json
// locales/zh-tw.json
{
  "product": {
    "add_to_cart": "加入購物車",
    "sold_out": "已售罄",
    "quantity": "數量"
  },
  "cart": {
    "title": "購物車",
    "empty": "購物車是空的",
    "checkout": "結帳"
  }
}
```

**翻译平台集成**：
- **Lokalise** / **Crowdin**：在线协作翻译 + API 同步
- **Git 工作流**：翻译文件在 Git 中管理，CI 自动拉取最新翻译
- **Shopify Translate & Adapt**：Shopify 原生翻译方案（仅主题可用）

### 1.4 数字/日期/金额本地化

```typescript
const locale = "zh-CN";

// 日期
new Date().toLocaleDateString(locale);      // 2024/3/15 (斜杠)
new Date("en-US").toLocaleDateString(locale); // 3/15/2024 (横杠)

// 数字
(1234567).toLocaleString(locale);            // 1,234,567
(1234567).toLocaleString("de-DE");           // 1.234.567

// 价格格式
new Intl.NumberFormat(locale, {
  style: "currency",
  currency: "JPY",
}).format(1000);                              // ¥1,000

// 相对时间
new Intl.RelativeTimeFormat(locale).format(-3, "day"); // 3天前
```

### 1.5 RTL 布局适配

阿拉伯语、希伯来语等从右向左阅读的语言需要 RTL 适配：

```css
/* 自动跟随 dir 属性 */
html[dir="rtl"] .header { text-align: right; }
html[dir="rtl"] .flex-row { flex-direction: row-reverse; }

/* Tailwind 3+ 内置 RTL 支持 */
<div class="ml-4 rtl:ml-0 rtl:mr-4">
```

```tsx
// 布局中设置 dir
export default function Layout({ locale, children }) {
  const isRTL = locale === "ar"; // 阿拉伯语
  return <html dir={isRTL ? "rtl" : "ltr"}>{children}</html>;
}
```

**i18n 前后对比示例**：

```
英文 (LTR)：     [Logo]  Home  Shop  About    🔍  🛒
阿拉伯语 (RTL)：  🔍  🛒    About  Shop  Home    [Logo]
```

---

## 2. 多货币（Multi-Currency）

### 2.1 货币相关概念

| 概念 | 说明 | 示例 |
|------|------|------|
| **展示货币** | 客户看到的价格货币 | USD、EUR、JPY |
| **结算货币** | 商家最终收到的货币 | 商店默认货币 |
| **汇率** | 两者之间的转换比率 | 1 USD = 0.92 EUR |
| **汇率加点** | 商家在汇率上加的利润 | 基准汇率 + 1.5% |

### 2.2 Storefront API 多货币支持

```graphql
query getProduct($handle: String!) {
  productByHandle(handle: $handle) {
    title
    priceRange {
      minVariantPrice { amount currencyCode }
    }
  }
}
```

请求头 `X-Shopify-Currency` 指定返回的货币：

```typescript
// 切换货币时传入 country 和 currency
const endpoint = `https://${domain}/api/2024-04/graphql.json`;

const res = await fetch(endpoint, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Shopify-Storefront-Access-Token": token,
    // 目前 Storefront API 使用 @inContext 指令
  },
  body: JSON.stringify({
    query: `
      query getProduct($handle: String!) @inContext(country: JP) {
        productByHandle(handle: $handle) { ... }
      }
    `,
    variables: { handle },
  }),
});
```

**`@inContext` 指令**：指定市场上下文（country 和 language），返回对应市场的价格和翻译。

### 2.3 前端货币切换

```tsx
"use client";
const currencies = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "JPY", symbol: "¥", label: "Japanese Yen" },
  { code: "CNY", symbol: "¥", label: "人民币" },
];

export function CurrencySwitcher() {
  const [current, setCurrent] = useState(currencies[0]);

  function switchCurrency(currency: typeof currencies[0]) {
    setCurrent(currency);
    document.cookie = `currency=${currency.code}; path=/; max-age=2592000`;
    window.location.reload(); // 或使用 router.refresh()
  }

  return (
    <select value={current.code} onChange={...}>
      {currencies.map((c) => (
        <option key={c.code} value={c.code}>{c.symbol} {c.label}</option>
      ))}
    </select>
  );
}
```

### 2.4 价格展示策略

| 策略 | 示例 | 适用场景 |
|------|------|---------|
| **市场统一价** | 所有区域 $29.99 | 单市场 |
| **固定转换** | US $29.99 / EU €27.99 | Shopify Markets 自动 |
| **动态汇率** | 按实时汇率计算 | 自动汇率 |
| **心理定价** | 以 .99 / .95 结尾 | 各市场独立定价 |

```typescript
function formatPrice(amount: string, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "symbol",
  }).format(parseFloat(amount));
}

// USD:  $19.99
// EUR:  19,99 €
// JPY:  ¥2,000
```

---

## 3. 跨境支付

### 3.1 国际支付网关对比

| 支付网关 | 覆盖市场 | 支付方式 | 费率 | 特点 |
|---------|---------|---------|------|------|
| **Shopify Payments** | 20+ 国家 | 信用卡 + 本地支付 | 2.4-2.9% | 原生集成，无需第三方 |
| **Stripe** | 40+ 国家 | 信用卡 + 135+ 本地方式 | 2.9% + $0.30 | 开发者友好，API 灵活 |
| **PayPal** | 200+ 国家 | PayPal 余额 + 信用卡 | ~3.5% | 用户基数大，买家保护 |
| **Adyen** | 全球 | 信用卡 + 250+ 本地方式 | 按量协商 | 企业级，多支付方式聚合 |
| **Klarna** | 欧美为主 | 先买后付 (BNPL) | 按协商 | 年轻用户偏好 |
| **支付宝/微信支付** | 中国 | 扫码支付 | 1-2% | 中国消费者出海首选 |

### 3.2 各地区主流支付方式

```
北美：   信用卡 (Visa/MC/Amex) + PayPal + BNPL (Klarna/Afterpay)
欧洲：   信用卡 + iDEAL (荷兰) + Sofort (德国) + Bancontact (比利时)
亚太：   信用卡 + 支付宝/微信 (中国) + PayPay (日本) + KakaoPay (韩国)
拉美：   Boleto (巴西) + OXXO (墨西哥) + Mercado Pago
```

### 3.3 PCI DSS 合规

在 Headless 架构中，支付页面是 Shopify 托管的 Checkout，**不涉及 PCI 合规**——

```
用户点击 Checkout
    │
    ▼
跳转到 Shopify Checkout (checkout.shopify.com)
    │ ← Shopify 处理支付，PCI 合规由 Shopify 负责
    ▼
支付完成 → 跳回商城
```

**前端只需做的事**：
- 将 cart 的 `checkoutUrl` 作为链接
- 不收集、不传输、不存储任何支付卡信息在自有服务器上

---

## 4. 物流与配送

### 4.1 国际物流模式

```
直邮（Cross-Border Direct）：
  仓库（中国）→ 国际快递 → 消费者（美国）
  时效：7-20天  |  成本：较低  |  退换货：困难

海外仓（Overseas Warehouse）：
  工厂 → 批量海运 → 海外仓（美国）→ 本地快递 → 消费者
  时效：1-3天  |  成本：较高  |  退换货：方便

虚拟仓（Virtual Warehouse）：
  系统对接多个物流商，无实体仓
  时效：3-7天  |  成本：中等  |  轻资产模式
```

| 物流模式 | 履约时间 | 退换货 | 库存成本 | 适用阶段 |
|---------|---------|--------|---------|---------|
| 直邮 | 7-20 天 | 困难 | 零 | 起步 |
| 海外仓 | 1-3 天 | 方便 | 高 | 规模运营 |
| 虚拟仓 | 3-7 天 | 中等 | 低 | 快速扩张 |

### 4.2 前端物流展示

```tsx
// 物流时效预估
const deliveryEstimates: Record<string, { range: string; cost: string }> = {
  US: { range: "3-7 business days", cost: "$5.99" },
  EU: { range: "5-10 business days", cost: "€9.99" },
  JP: { range: "2-5 business days", cost: "¥800" },
};

function ShippingInfo({ country }: { country: string }) {
  const info = deliveryEstimates[country] ?? { range: "10-20 business days", cost: "Calculated at checkout" };
  return <p>Ships in {info.range} · {info.cost}</p>;
}
```

### 4.3 地址格式国际化

```
美国格式：          日本格式（国际邮寄）：
First Name          Postal Code  Prefecture
Last Name           Prefecture  Municipality
Address Line 1      Municipality  District
Address Line 2      District  Block
City, State ZIP     Block  Building
Country             Building  Room
                    Country
                    Last Name  First Name
```

### 4.4 关税展示策略

| 模式 | 说明 | 客户体验 |
|------|------|---------|
| **DDU**（未完税交付） | 结账时不收关税，包裹到海关时客户自己付 | 有"惊喜费用"体验差 |
| **DDP**（完税交付） | 结账时展示关税+税费，预付清关 | 透明，信任感高 |
| **IOSS**（欧盟进口一站式） | 150 欧元以下订单，卖家代收 VAT | 欧盟合规，快速清关 |

**前端展示**（DDP 模式）：

```tsx
function OrderSummary() {
  return (
    <div>
      <div>Subtotal: $89.00</div>
      <div>Shipping: $5.99</div>
      <div>Taxes & Duties: $11.68</div>   {/* ← 预付关税 */}
      <div className="font-bold">Total: $106.67</div>
      <p className="text-xs text-gray-500">
        No additional fees at delivery
      </p>
    </div>
  );
}
```

---

## 5. 跨境电商用户体验

### 5.1 地域自动识别

```typescript
// 通过请求 IP 识别用户所在国家
// Vercel/Cloudflare 自动在请求头中注入
export function detectMarket(request: NextRequest): Market {
  // Vercel: x-vercel-ip-country
  // Cloudflare: cf-ipcountry
  const country = request.headers.get("x-vercel-ip-country") ?? "US";

  const marketMap: Record<string, Market> = {
    US: { locale: "en-us", currency: "USD", market: "US" },
    GB: { locale: "en-gb", currency: "GBP", market: "GB" },
    DE: { locale: "de-de", currency: "EUR", market: "DE" },
    JP: { locale: "ja-jp", currency: "JPY", market: "JP" },
    CN: { locale: "zh-cn", currency: "CNY", market: "CN" },
  };

  return marketMap[country] ?? { locale: "en-us", currency: "USD", market: "US" };
}
```

### 5.2 跨市场定价

Shopify Markets 支持按市场设置价格调整：

```graphql
# 使用 @inContext 获取对应市场价格
query getProduct($handle: String!) @inContext(country: DE) {
  productByHandle(handle: $handle) {
    priceRange {
      minVariantPrice { amount currencyCode }
    }
  }
}
```

**定价策略**：

| 策略 | 说明 | 示例 |
|------|------|------|
| **价格四舍五入** | 按市场调整价格尾数 | $29.99 → €27.99 |
| **含税/不含税** | 欧盟通常显示含税价 | $100 + VAT = €119 |
| **四舍五入规则** | 日本：个位数四舍五入到 0 或 5 | ¥2003 → ¥2000 |

### 5.3 信任信号设计

跨境电商中信任信号影响转化率：

```
✅ 显示货币符号和语言选择器（让用户知道网站在服务他们）
✅ 结账时显示含税总价（DDP，无隐藏费用）
✅ 显示物流时效和追踪信息
✅ 多语言客服入口（Live Chat / WhatsApp / Email）
✅ 社会证明：评论来自全球买家
✅ 显示支持的支付方式图标
✅ 突出退货政策（如 "30天免费退货"）
```

### 5.4 跨市场 A/B 测试

```typescript
// 简单的市场级别 feature flag
const marketFeatures: Record<string, { showNewsletter: boolean; showChat: boolean }> = {
  US: { showNewsletter: true, showChat: true },
  DE: { showNewsletter: false, showChat: true }, // GDPR 限制
  CN: { showNewsletter: false, showChat: false },
};

function FeatureGate({ feature, children }: { feature: string; children: React.ReactNode }) {
  const market = getCurrentMarket();
  const features = marketFeatures[market.market];
  if (!features?.[feature as keyof typeof features]) return null;
  return <>{children}</>;
}
```

---

## 6. 本章小结

1. **多语言**：URL 路径方案最佳（`/en-us/...`），Next.js middleware 自动检测+重定向，React `Intl` API 做数字/日期本地化
2. **多货币**：Storefront API `@inContext` 指令获取市场价格，前端 `Intl.NumberFormat` 格式化，Cookie 持久化货币选择
3. **跨境支付**：Shopify Payments 覆盖 20+ 国家，Stripe/Adyen 补充，Shopify 托管 Checkout 自动 PCI 合规
4. **物流**：直邮/海外仓/虚拟仓三模式，DDP 关税预付提升体验，地址格式国际化
5. **UX**：IP 地域识别 + 信任信号 + 市场 feature flag + 跨市场 A/B 测试

下一章将学习企业系统集成（ERP/CRM/POS），掌握电商中台架构和中间件设计。
