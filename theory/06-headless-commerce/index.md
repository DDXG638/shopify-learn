# 第六章：Shopify 无头电商（Headless Commerce）

## 1. Headless 架构概念

### 1.1 什么是 Headless Commerce

Headless Commerce 是「前后端分离」的电商架构模式。Shopify 作为后端（商品管理、订单、支付、物流），前端完全由开发者自建。

```
传统 Shopify（Monolithic）：          Headless Shopify：

┌──────────────────────┐              ┌──────────────────────┐
│    前端（Liquid）      │              │  自定义前端            │
│    Shopify 渲染        │              │  Next.js / Remix /    │
│    主题系统            │              │  React / Vue / SPA    │
├──────────────────────┤              ├──────────────────────┤
│    后端（Shopify）     │      ←API→  │  Storefront API       │
│    产品/订单/客户       │              │  (GraphQL)            │
└──────────────────────┘              ├──────────────────────┤
                                      │  后端（Shopify）       │
                                      │  产品/订单/客户         │
                                      └──────────────────────┘

 一个系统，前端受限             ❌      前后端分离，前端自由   ✅
```

### 1.2 三大核心组件

| 组件 | 说明 | 角色 |
|------|------|------|
| **Storefront API** | 面向客户端的 GraphQL API | 数据层：读取产品/集合、创建购物车、下单 |
| **Hydrogen** | Shopify 官方的无头框架（基于 Remix） | 框架层：开箱即用的 Storefront 集成 |
| **Oxygen** | Shopify 的托管平台（边缘计算） | 部署层：全球 CDN 边缘渲染 |

### 1.3 Headless vs 传统主题对比

| 维度 | 传统主题（Liquid） | Headless |
|------|-------------------|----------|
| 前端技术 | Liquid 模板语言 | React / Vue / 任何框架 |
| 灵活性 | 受限于 Shopify 渲染管线 | 完全自由 |
| 开发体验 | 学习 Liquid，无 HMR | 现代工具链（TypeScript + HMR） |
| 性能控制 | Shopify CDN 自动优化 | 开发者完全掌控 |
| Checkout | 平台内置 | 需自行对接 Storefront Cart API |
| App 生态 | Theme App Extension 即可用 | 需要 App 有 Storefront API 支持 |
| SEO | 自动 SSR | 需要自己实现（Next.js SSR 已内置） |
| 内容管理 | Shopify Admin + Blog | 可集成 Headless CMS（Contentful/Sanity） |
| 主题编辑器 | Theme Editor 可视化编辑 | 无（需自建 CMS 或配置系统） |
| 适合场景 | 中小品牌、快速上线 | 复杂交互、多端统一、极致定制 |
| 开发成本 | 低 | 高（需要全栈能力） |

### 1.4 谁适合 Headless

**适合**：
- 需要极致性能的电商（<100ms LCP）
- 多平台统一体验（Web + App + 小程序，共享同一后端）
- 复杂交互需求（3D 产品展示、AR 试穿、高度定制的购物流程）
- 已有 React/Vue 技术团队的存量项目

**不适合**：
- 小品牌 / 初创（Headless 的开发和维护成本高）
- 需要频繁使用 Shopify App 生态的（很多 App 不支持 Headless）
- 需要商家自行通过 Theme Editor 修改页面的（Headless 无可视化编辑）

---

## 2. Storefront API

### 2.1 什么是 Storefront API

Storefront API 是 Shopify 面向**客户端**的 GraphQL API，用于从自建前端读取产品数据、管理购物车、创建订单。与 Admin API 的关键区别：

| 维度 | Storefront API | Admin API |
|------|---------------|-----------|
| 用途 | C 端购物体验 | B 端后台管理 |
| 认证 | 公开 access token（可暴露前端） | 私密 token（必须服务端） |
| 数据范围 | 已发布的产品/集合 | 全部数据（含草稿/归档） |
| 权限 | 只读 + 购物车/下单 | 完整 CRUD |
| 限流 | 按 IP（高配额） | 按店铺（标准配额） |

### 2.2 认证方式

Storefront API 使用 **public access token**，通过 HTTP 头 `X-Shopify-Storefront-Access-Token` 传递：

```typescript
const STOREFRONT_ACCESS_TOKEN = "public_token_xxx";
const SHOP_DOMAIN = "my-store.myshopify.com";

const response = await fetch(
  `https://${SHOP_DOMAIN}/api/2024-04/graphql.json`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": STOREFRONT_ACCESS_TOKEN,
    },
    body: JSON.stringify({ query }),
  }
);
```

> 注意：虽然是 "public" token，但仍然不应提交到 Git。放在 `.env` 中，构建时注入。因为 Storefront API 支持购物车和下单（不涉及支付信息），暴露 token 不会导致数据泄露。

### 2.3 核心能力

**产品查询**：

```graphql
query getProducts($first: Int!) {
  products(first: $first) {
    edges {
      node {
        id
        title
        handle
        description
        featuredImage { url altText }
        priceRange {
          minVariantPrice { amount currencyCode }
        }
        variants(first: 10) {
          edges {
            node {
              id
              title
              availableForSale
              selectedOptions { name value }
              price { amount currencyCode }
            }
          }
        }
      }
    }
  }
}
```

**集合查询**：

```graphql
query getCollection($handle: String!, $first: Int!) {
  collection(handle: $handle) {
    title
    description
    products(first: $first) {
      edges {
        node {
          id title handle
          featuredImage { url altText }
          priceRange {
            minVariantPrice { amount currencyCode }
          }
        }
      }
    }
  }
}
```

**购物车操作**：

```graphql
# 1. 创建购物车
mutation cartCreate($input: CartInput!) {
  cartCreate(input: $input) {
    cart {
      id
      checkoutUrl
      totalQuantity
      cost {
        totalAmount { amount currencyCode }
      }
      lines(first: 10) {
        edges {
          node {
            id
            quantity
            merchandise { ... on ProductVariant { id title price { amount } } }
          }
        }
      }
    }
  }
}

# 2. 添加商品
mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
  cartLinesAdd(cartId: $cartId, lines: $lines) {
    cart { id totalQuantity cost { totalAmount { amount } } }
  }
}

# 3. 更新数量
mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
  cartLinesUpdate(cartId: $cartId, lines: $lines) {
    cart { id totalQuantity }
  }
}
```

**推荐产品**：

```graphql
query productRecommendations($productId: ID!) {
  productRecommendations(productId: $productId) {
    id title handle
    featuredImage { url altText }
    priceRange { minVariantPrice { amount } }
  }
}
```

**搜索**：

```graphql
query search($query: String!, $first: Int!) {
  search(query: $query, first: $first, types: [PRODUCT]) {
    edges {
      node {
        ... on Product {
          id title handle
          featuredImage { url altText }
        }
      }
    }
  }
}
```

### 2.4 Cart API（Storefront Cart）

**Storefront Cart 与主题 Cart 的区别**：

| 维度 | 主题 Cart（/cart.js） | Storefront Cart（GraphQL） |
|------|----------------------|--------------------------|
| API 类型 | REST AJAX | GraphQL Mutation |
| Checkout | 直接跳转 `/checkout` | 通过 Cart 的 `checkoutUrl` |
| 购物车持久化 | 默认 Cookie | 需要手动存储 cartId |
| 折扣 | 自动应用 | 通过 `discountCodes` 参数 |
| 自定义属性 | `properties` | `attributes` |

**购物车持久化方案**：

```typescript
// 方案 1：localStorage（最简单）
const cartId = localStorage.getItem("cartId");
if (cartId) {
  // 恢复已有购物车
  const { cart } = await getCart(cartId);
}

// 方案 2：Cookie（支持 SSR）
// 首次请求时从 Cookie 读取 cartId，服务端渲染购物车数量
// 客户端更新购物车后同步更新 Cookie

// 方案 3：URL param（分享购物车）
// /cart?id=gid://shopify/Cart/xxx
```

### 2.5 SEO 在 Headless 中的处理

传统 Shopify 主题自动处理 SEO（Meta tags、结构化数据、Sitemap），Headless 需要手动实现：

```tsx
// Next.js 中动态生成 Meta Tags
export async function generateMetadata({ params }: Props) {
  const product = await getProduct(params.handle);
  return {
    title: `${product.title} — ${shopName}`,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.title,
      description: product.description,
      images: [product.featuredImage?.url],
    },
  };
}

// 结构化数据（JSON-LD）
// 与第二章主题相同的 Product / BreadcrumbList schema
// 只是数据来源从 Liquid 对象改为 API 查询结果
```

**Sitemap 方案**：
- Next.js 内置 `sitemap.ts` 文件约定
- 通过 Admin API（服务端）获取产品/集合列表生成 URL
- 或使用 Shopify 自动生成的 sitemap（`/sitemap.xml`）

---

## 3. Shopify Hydrogen

### 3.1 Hydrogen 框架定位

Hydrogen 是 Shopify 官方维护的无头框架，基于 Remix（React Router 7），提供开箱即用的 Storefront 集成。

**核心特性**：
- `hydrogen.config.ts` 集中配置（Storefront API token、域名等）
- 内置 Cart / Product / Collection 的 Hooks 和组件
- Oxygen 一键部署（边缘渲染 + 全球 CDN）
- 基于 Remix 的文件路由 + loader/action 数据流
- 内置缓存层 + 请求去重
- 支持 React Server Components（RSC）

### 3.2 Hydrogen 项目结构

```
hydrogen-storefront/
├── app/
│   ├── root.tsx                   # 根布局
│   ├── routes/
│   │   ├── _index.tsx             # 首页
│   │   ├── products.$handle.tsx   # 产品详情（$handle 动态路由）
│   │   ├── collections.$handle.tsx # 集合页
│   │   ├── cart.tsx               # 购物车
│   │   └── search.tsx             # 搜索
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── ProductCard.tsx
│   │   └── Cart.tsx
│   └── lib/
│       ├── context.ts             # 全局上下文
│       └── shopify.ts             # Storefront 客户端
├── hydrogen.config.ts             # Hydrogen 配置
├── package.json
└── tsconfig.json
```

### 3.3 Hydrogen 核心组件与 Hooks

```tsx
// 获取产品
import { useLoaderData } from "@remix-run/react";
import { json, type LoaderFunctionArgs } from "@shopify/remix-oxygen";

export async function loader({ params, context }: LoaderFunctionArgs) {
  const { product } = await context.storefront.query(PRODUCT_QUERY, {
    variables: { handle: params.handle },
  });
  return json({ product });
}

export default function Product() {
  const { product } = useLoaderData<typeof loader>();
  return (
    <div>
      <h1>{product.title}</h1>
      <img src={product.featuredImage?.url} alt={product.title} />
    </div>
  );
}
```

**常用 Storefront Hooks**（Hydrogen 内置封装）：

| Hook | 用途 |
|------|------|
| `useProduct(handle)` | 获取产品数据 |
| `useCollection(handle)` | 获取集合数据 |
| `useProducts(query)` | 搜索产品 |
| `useCart()` | 获取/操作购物车 |
| `useCustomer()` | 客户认证 |
| `useShop()` | 店铺信息 |
| `useMenu(handle)` | 导航菜单 |

### 3.4 Hydrogen vs 自建 Next.js

| 维度 | Hydrogen | 自建 Next.js |
|------|---------|-------------|
| 上手速度 | 快（开箱即用） | 慢（需从零搭建 Storefront 集成） |
| Storefront 集成 | 内置（Hooks + 缓存 + 去重） | 手动封装 |
| 部署 | Oxygen 一键 | Vercel / AWS / Cloudflare |
| 学习成本 | 需学 Remix（React Router） | Next.js 更流行 |
| 灵活度 | 框架约束 | 完全自由 |
| Oxygen 优势 | 边缘渲染 + CDN + 自动扩缩 | 依赖部署平台 |
| 适合 | 快速启动 Shopify 项目 | 已有 Next.js 经验 + 复杂定制 |

---

## 4. 自定义 Next.js Headless 方案

### 4.1 架构设计

```
Next.js App Router 项目
├── app/
│   ├── layout.tsx       — 全局布局（Header + Footer + Cart Provider）
│   ├── page.tsx         — 首页（Featured Products）
│   ├── products/
│   │   └── [handle]/
│   │       └── page.tsx — 产品详情（SSR + ISR）
│   ├── collections/
│   │   └── [handle]/
│   │       └── page.tsx — 集合页（SSR + 分页）
│   ├── search/
│   │   └── page.tsx     — 搜索结果
│   └── cart/
│       └── page.tsx     — 购物车页
├── lib/
│   ├── storefront.ts    — Shopify Storefront API 客户端
│   ├── cart.ts          — 购物车管理（create/add/update/remove）
│   └── types.ts         — GraphQL 响应类型
└── components/
    ├── ProductCard.tsx
    ├── ProductGrid.tsx
    ├── CartDrawer.tsx
    └── VariantSelector.tsx
```

### 4.2 数据获取策略

| 页面 | 策略 | 原因 |
|------|------|------|
| 首页（精选产品） | ISR（revalidate: 600s） | 产品更新不频繁，静态化收益大 |
| 集合页 | SSR + ISR 回退 | 第一页 ISR，后续页面 SSR（含筛选/排序参数） |
| 产品详情 | ISR（revalidate: 300s） | 产品信息变更频率低 |
| 搜索 | SSR（无缓存） | 结果完全依赖用户输入 |
| 购物车 | CSR | 购物车状态是用户私有数据 |

```typescript
// 产品页 — ISR 示例
export const revalidate = 300;

export default async function ProductPage({ params }: Props) {
  const product = await getStorefrontProduct(params.handle);
  return <ProductDetail product={product} />;
}
```

### 4.3 Storefront 客户端封装

```typescript
// lib/storefront.ts
const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN!;
const token = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN!;
const endpoint = `https://${domain}/api/2024-04/graphql.json`;

export async function storefront<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 }, // 可选：Next.js fetch 缓存
  });

  if (!res.ok) {
    throw new Error(`Storefront API Error: ${res.status}`);
  }

  const json = await res.json();
  if (json.errors) {
    throw new Error(json.errors[0].message);
  }
  return json.data;
}
```

### 4.4 购物车设计

```typescript
// lib/cart.ts
import { cookies } from "next/headers";

const CART_COOKIE = "cartId";

// 用 Cookie 持久化 cartId（SSR 可读）
export async function getCartId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(CART_COOKIE)?.value ?? null;
}

export async function setCartId(cartId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE, cartId, {
    path: "/",
    maxAge: 60 * 60 * 24 * 14, // 14 天
    httpOnly: true,
    sameSite: "lax",
  });
}

export async function createCart(): Promise<string> {
  const { cartCreate } = await storefront<{ cartCreate: { cart: { id: string } } }>(
    `mutation cartCreate { cartCreate { cart { id } } }`
  );
  await setCartId(cartCreate.cart.id);
  return cartCreate.cart.id;
}
```

### 4.5 国际化路由策略

```typescript
// 子路径方案：/en-us/products/xxx
// middleware.ts
import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const localeMatch = pathname.match(/^\/([a-z]{2}-[a-z]{2})\//);
  const locale = localeMatch?.[1] ?? "en-us";

  // 设置语言和货币信息到 headers
  const response = NextResponse.next();
  response.headers.set("x-locale", locale);

  // 根据 locale 映射到 Shopify Market
  // en-us → US market → USD
  // zh-tw → TW market → TWD
  return response;
}
```

---

## 5. 本章小结

1. **Headless 架构**：Shopify 做后端，自建前端（React/Vue/Next.js），前后端通过 Storefront API 通信
2. **Storefront API**：GraphQL 接口，覆盖产品查询、集合、购物车、下单全流程。public token 可暴露前端
3. **Hydrogen**：Shopify 官方无头框架（Remix），内置 Storefront Hooks + Oxygen 部署
4. **自建方案**：Next.js App Router + 自定义 Storefront 客户端，灵活但需要手动封装
5. **数据策略**：首页/产品页适合 ISR 静态化，搜索/购物车需要 SSR/CSR 动态处理

下一章将深入 SSR 服务端渲染架构，系统学习 Next.js/Nuxt.js 在跨境电商中的应用。
