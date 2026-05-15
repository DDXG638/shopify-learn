# Cross-Border Store

第八章实战项目：跨境电商全链路 — i18n + 多货币 + 地区检测。

## 国际化架构

```
浏览器请求 /
    │
    ▼
Middleware ──► 没有 locale 前缀 → 检测语言 → 重定向到 /en-us/
    │
    ▼
/[locale]/page.tsx ──► 读取 x-country header → 获取市场配置
    │                    ├── 语言 (locale)
    │                    ├── 货币 (currency)
    │                    └── 物流 (shipping range)
    │
    ▼
渲染页面 ──► t(locale, key) 翻译文本
           ──► formatCurrency(amount, currency, locale) 格式化价格
           ──► 物流信息按市场显示
```

## 核心模块

| 文件 | 功能 |
|------|------|
| `middleware.ts` | 自动检测语言（Cookie > Accept-Language）→ 重定向到 `/[locale]/` |
| `lib/i18n.ts` | 翻译引擎 `t(locale, key, vars)` + 嵌套 key 解析 |
| `lib/market.ts` | 5 个国家/地区的市场配置（语言+货币+物流） |
| `locales/en-us.json` | 英文翻译文件 |
| `locales/zh-cn.json` | 中文翻译文件 |
| `components/LocaleSwitcher.tsx` | 语言切换器（Cookie 持久化） |
| `components/CurrencySwitcher.tsx` | 货币切换器（Cookie 持久化） |
| `lib/types.ts` | `formatCurrency()` — 按 locale 格式化的货币显示 |
| `components/ProductCard.tsx` | 产品卡片（接受 locale prop） |

## 价格格式化效果

```typescript
formatCurrency("19.99", "USD", "en-us")  →  "$19.99"
formatCurrency("19.99", "USD", "zh-cn")  →  "US$19.99"
formatCurrency("1000", "JPY", "zh-cn")   →  "JP¥1,000"
formatCurrency("19.99", "EUR", "zh-cn")  →  "€19.99"
```

## 项目结构

```
08-cross-border-store/
├── app/[locale]                        # locale 动态路由
│   ├── layout.tsx                       # 多语言布局
│   ├── page.tsx                         # 首页（翻译 + 市场提示）
│   └── products/[handle]/page.tsx       # 产品详情（物流信息）
├── lib/
│   ├── i18n.ts                          # 翻译引擎
│   ├── market.ts                        # 市场配置
│   ├── storefront.ts                    # Storefront API
│   └── types.ts                         # 类型 + formatCurrency
├── components/
│   ├── LocaleSwitcher.tsx               # 语言切换器
│   ├── CurrencySwitcher.tsx             # 货币切换器
│   └── ProductCard.tsx                  # 产品卡片
├── locales/
│   ├── en-us.json
│   └── zh-cn.json
├── middleware.ts                        # locale 自动重定向
└── package.json
```
