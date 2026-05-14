# 第七章：SSR 服务端渲染架构

## 1. 渲染模式演进

### 1.1 从 CSR 到 PPR

```
CSR → SSR → SSG → ISR → Streaming SSR → PPR
      (2015)  (2018)  (2020)  (2022)      (2024)
```

| 模式 | 原理 | 首屏速度 | SEO | 数据新鲜度 | 服务器负载 |
|------|------|---------|-----|-----------|-----------|
| **CSR** | 空 HTML + JS 渲染 | 慢 | 差 | 实时 | 零 |
| **SSR** | 每次请求服务端渲染 | 快 | 好 | 实时 | 高 |
| **SSG** | 构建时生成 HTML | 最快 | 最好 | 需重新构建 | 零 |
| **ISR** | 按 revalidate 周期再生 | 快 | 好 | 中等 | 低 |
| **Streaming** | 边渲染边输出 | 极快(渐进) | 好 | 实时 | 中 |
| **PPR** | 静态壳 + 动态内容流式 | 最快 | 最好 | 实时 | 中 |

### 1.2 各模式的电商适用场景

| 页面类型 | 推荐模式 | 原因 |
|---------|---------|------|
| 首页（精选产品） | ISR（600s） | 产品变更不频繁，静态化收益大 |
| 产品详情页 | ISR（300s）+ on-demand revalidation | 核心 SEO 页面，变更频率低 |
| 集合/分类页 | ISR（600s） | 与首页类似 |
| 搜索页 | SSR（不缓存） | 用户输入完全动态 |
| 购物车 | CSR | 用户私有数据，变化频繁 |
| Checkout | Shopify 托管 | 不在自建前端中 |
| 静态页面（关于等） | SSG | 几乎不变 |

### 1.3 关键性能指标

| 指标 | 含义 | 电商目标值 |
|------|------|-----------|
| **TTFB** | 首个字节到达时间 | < 800ms |
| **FCP** | 首次内容绘制 | < 1.8s |
| **LCP** | 最大内容绘制 | < 2.5s |
| **INP** | 交互到下次绘制 | < 200ms |
| **CLS** | 累积布局偏移 | < 0.1 |

---

## 2. Next.js App Router 渲染策略

### 2.1 Server Components vs Client Components

```
Server Components（默认）                  Client Components（"use client"）
├── 在服务端渲染，不可交互               ├── 在服务端 + 客户端都渲染（水合）
├── 可直接使用 async/await               ├── 不能直接 async
├── 可使用 next/headers cookies           ├── 不能使用 next/headers
├── 不需要 JS 发送到客户端                ├── JS 必须发送到客户端
├── 适合：数据获取、SEO 内容              ├── 适合：交互、状态、事件处理
├── 示例：ProductList、CollectionPage     ├── 示例：AddToCartButton、SearchInput
└── 零 JS 体积                            └── 含 JS 体积
```

### 2.2 ISR (Incremental Static Regeneration)

```typescript
// app/products/[handle]/page.tsx

// 1. 声明 revalidate 间隔
export const revalidate = 300; // 5 分钟

// 2. 预生成常用页面
export async function generateStaticParams() {
  const products = await getAllProductHandles();
  return products.map((handle) => ({ handle }));
}

// 3. 按需重新验证（on-demand revalidation）
// 在 Webhook 中调用
import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(req: Request) {
  const { productId } = await req.json();
  revalidatePath(`/products/${productId}`); // 重新生成特定页面
  revalidateTag("products");                 // 重新生成带 tag 的所有页面
  return Response.json({ revalidated: true });
}
```

**revalidatePath vs revalidateTag**：

| 方法 | 粒度 | 示例 |
|------|------|------|
| `revalidatePath(path)` | 单个路径 | `/products/blue-tshirt` |
| `revalidateTag(tag)` | 一组页面 | 所有带 `"products"` tag 的页面 |

```typescript
// 在数据获取时打 tag
const data = await fetch(endpoint, {
  next: { tags: ["products"] },
});
```

### 2.3 Streaming SSR

```tsx
import { Suspense } from "react";

// 页面分成静态壳 + 动态内容
export default function ProductPage() {
  return (
    <div>
      {/* 静态壳：导航、布局 — 即刻渲染 */}
      <Header />
      <Sidebar />

      {/* 动态内容：产品信息 — 流式加载，不阻塞 TTFB */}
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetail />
        <ProductReviews />
      </Suspense>

      <Footer />
    </div>
  );
}
```

**对比**：

```
普通 SSR：
  服务端渲染                                首字节     完整渲染
  ├── 等全部完成 ──────────────────────►     2000ms  →  2000ms

Streaming SSR：
  服务端渲染                  流式输出
  ├── Header ─► ├── Product ─► ├── Reviews ─►
     首字节                              最终渲染
     500ms                               2500ms
```

**流式渲染的收益**：浏览器在 500ms 就开始收到 HTML，用户可以立刻看到导航栏和布局，产品内容和评论随后渐进出现。用户的感知速度快得多。

### 2.4 缓存架构

```
浏览器请求
    │
    ▼
┌─────────────────┐
│  CDN 边缘缓存    │  ← 命中 → 直接返回（最快）
│  (Vercel/CF)    │
└────────┬────────┘
         │ 未命中
         ▼
┌─────────────────┐
│  Next.js 缓存    │  ← ISR 页面缓存
│  (全页面缓存)    │
└────────┬────────┘
         │ 过期
         ▼
┌─────────────────┐
│  fetch 缓存      │  ← `next.revalidate` / `tags`
│  (数据层缓存)    │
└────────┬────────┘
         │ 未命中
         ▼
┌─────────────────┐
│  Storefront API  │
└─────────────────┘
```

**四层缓存配置示例**：

```typescript
// 1. CDN 缓存（通过 Vercel headers config）
// vercel.json
{ "headers": [{ "source": "/products/(.*)", "headers": [
    { "key": "Cache-Control", "value": "public, max-age=300, s-maxage=600" }
]}]}

// 2. Next.js 页面缓存（ISR）
export const revalidate = 300;

// 3. fetch 数据缓存
const data = await fetch(endpoint, {
  next: { revalidate: 60, tags: ["products"] },
});

// 4. 内存缓存（可选，Redis 等）
// 用于高频请求的数据
```

---

## 3. 电商 SSR 性能优化

### 3.1 图片优化

```tsx
// Next.js Image 组件（内置 CDN 处理 + 响应式 srcset）
import Image from "next/image";

<Image
  src={product.featuredImage.url}
  alt={product.title}
  width={800}
  height={800}
  priority={isHero}      // 首屏图片预加载
  loading={isHero ? "eager" : "lazy"}
  sizes="(max-width: 768px) 100vw, 50vw"
/>
```

### 3.2 数据预取和复用

```typescript
// 1. fetch 请求去重（Next.js 自动）
// 同一请求周期内，相同 URL + 参数的 fetch 自动合并

// 2. 预加载数据
import { preload } from "react";
function ProductCard({ id }: { id: string }) {
  preload(() => getProduct(id)); // 组件渲染前预加载
  return <div>...</div>;
}

// 3. 缓存共享
// 多个页面需要相同数据时，统一抽到 layout 中
export default async function ProductLayout() {
  const navigation = await getNavigation(); // 所有产品页共享
  return <div>{navigation}{children}</div>;
}
```

### 3.3 首屏优化

```typescript
// 1. 关键 CSS 内联
// 首屏需要的 CSS 直接内联在 <head> 中

// 2. 预连接（preconnect）
// layout.tsx
export default function Layout({ children }) {
  return (
    <html>
      <head>
        <link rel="preconnect" href="https://cdn.shopify.com" />
        <link rel="dns-prefetch" href="https://cdn.shopify.com" />
      </head>
      <body>{children}</body>
    </html>
  );
}

// 3. 预加载关键资源
<Image priority />           // LCP 图片预加载
<link rel="preload" as="font" href="/fonts/main.woff2" />
```

### 3.4 Loading 状态（Skeleton）

```tsx
// loading.tsx — 页面级别的 Loading 状态，自动使用 Suspense 包裹
export default function Loading() {
  return (
    <div className="animate-pulse space-y-4 p-8">
      <div className="h-8 bg-neutral-200 rounded w-1/3" />
      <div className="grid grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="space-y-2">
            <div className="aspect-[3/4] bg-neutral-200 rounded-lg" />
            <div className="h-4 bg-neutral-200 rounded w-3/4" />
            <div className="h-4 bg-neutral-200 rounded w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

// error.tsx — 错误边界
"use client";
export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="text-center py-20">
      <h2>加载失败</h2>
      <button onClick={reset}>重试</button>
    </div>
  );
}
```

---

## 4. Node.js 服务端能力

### 4.1 BFF 模式（Backend For Frontend）

Next.js 不仅做 SSR，还可以作为一个 API 网关层（BFF）：

```
浏览器
   │
   ▼
Next.js (BFF + SSR)
   │
   ├── GET /api/products  →  Storefront API
   ├── POST /api/cart     →  Storefront API
   ├── GET /api/account   →  Storefront API + 自己的 DB
   └── POST /api/reviews  →  自己的 DB
```

**优势**：
- 聚合多个后端接口，减少客户端请求
- 对客户端隐藏后台 API 复杂度
- 统一错误处理和日志
- 可以做数据转换（Shopify GraphQL → 前端友好 JSON）

### 4.2 API Route 设计

```typescript
// app/api/products/route.ts
import { NextRequest, NextResponse } from "next/server";

// 条件性缓存：只对 GET 请求缓存
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const handle = searchParams.get("handle");

  if (!handle) {
    return NextResponse.json({ error: "缺少 handle" }, { status: 400 });
  }

  try {
    const product = await getProduct(handle);
    return NextResponse.json(product, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "获取产品失败" },
      { status: 500 }
    );
  }
}

// POST 不缓存
export async function POST(req: NextRequest) {
  // ...
  return NextResponse.json({ success: true });
}
```

### 4.3 Middleware 中间件

```typescript
// middleware.ts
import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. 地区重定向
  const country = req.geo?.country ?? "US";
  if (!pathname.startsWith(`/${country.toLowerCase()}`)) {
    return NextResponse.redirect(
      new URL(`/${country.toLowerCase()}${pathname}`, req.url)
    );
  }

  // 2. 认证保护
  if (pathname.startsWith("/account") || pathname.startsWith("/admin")) {
    const token = req.cookies.get("storefront_token");
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }
  }

  // 3. 设置通用头
  const response = NextResponse.next();
  response.headers.set("x-locale", getLocale(req));
  response.headers.set("x-market", getMarket(req));
  return response;
}

// 匹配规则
export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

### 4.4 请求限流与防御

```typescript
// middleware.ts
const rateLimit = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string, limit = 100, windowMs = 60000): boolean {
  const now = Date.now();
  const record = rateLimit.get(ip);

  if (!record || now > record.resetTime) {
    rateLimit.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count >= limit) return false;
  record.count++;
  return true;
}

export function middleware(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: "请稍后重试" }, { status: 429 });
  }
  return NextResponse.next();
}
```

---

## 5. 监控与日志

### 5.1 结构化日志

```typescript
// lib/logger.ts
export function log(label: string, data: Record<string, unknown>) {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: "info",
      label,
      ...data,
    })
  );
}

// 使用
log("product-page-load", {
  handle: params.handle,
  duration: Date.now() - start,
  ssr: true,
});
```

### 5.2 错误追踪集成

```typescript
// app/error.tsx
"use client";
import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({ error }: { error: Error }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html>
      <body>
        <h1>出错了</h1>
        <button onClick={() => window.location.reload()}>刷新</button>
      </body>
    </html>
  );
}
```

---

## 6. Nuxt.js 方案（Vue 生态）

### 6.1 与 Next.js 架构对比

| 维度 | Next.js (App Router) | Nuxt.js 3 |
|------|---------------------|-----------|
| 框架 | React | Vue 3 |
| 路由 | 文件系统（文件夹） | 文件系统（文件名） |
| 渲染模式 | SSR/SSG/ISR/Streaming/PPR | 通用渲染（SSR/SSG/Hybrid） |
| 数据获取 | async Server Components | `useAsyncData` / `useFetch` |
| 服务端引擎 | Node.js | Nitro (跨平台) |
| 部署 | Vercel 优先 | 通用（Node/AWS Lambda/CF Workers） |
| 缓存 | fetch 级 + ISR | SWR + ISR + 路由级缓存 |
| 移动端 | — | 内置 Capacitor 支持 |

### 6.2 Vue 生态的电商方案

```vue
<!-- pages/products/[handle].vue -->
<script setup lang="ts">
const route = useRoute();
const { data: product } = await useAsyncData(
  `product-${route.params.handle}`,
  () => getStorefrontProduct(route.params.handle as string),
  { server: true }  // SSR 模式
);
</script>

<template>
  <div>
    <h1>{{ product.title }}</h1>
    <img :src="product.featuredImage.url" :alt="product.title" />
  </div>
</template>
```

**Vue 电商组件库**：
- **Storefront UI** — 电商专用 Vue 组件库
- **Vue Storefront** — 完整的无头电商框架（支持 Shopify 后端）

---

## 7. 本章小结

1. **渲染模式**：从 CSR → SSR → SSG → ISR → Streaming → PPR 的演进，每种模式在电商场景有对应位置
2. **Next.js 策略**：Server Component（数据获取）+ Client Component（交互），ISR 是电商页面的推荐选择
3. **缓存层级**：CDN → 页面 ISR → fetch 数据 → 内存，四层递减
4. **Node.js 后端**：BFF 模式聚合 API、Middleware 中间件、限流防护
5. **监控**：结构化日志 + Sentry 错误追踪
6. **Nuxt.js**：Vue 生态的 SSR 方案，Nitro 引擎跨平台部署

下一章将学习跨境电商全链路（多语言、多货币、支付、物流），在前端层面实现完整的国际化体验。
