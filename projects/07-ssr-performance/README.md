# SSR Performance

第七章实战项目：基于 Next.js 的 SSR 深度优化方案。

## SSR 优化对照表

| 优化点 | 文件 | 效果 |
|--------|------|------|
| **ISR 定时再生** | `app/products/[handle]/page.tsx` | `revalidate=300` 5 分钟再生，减少 SSR 负载 |
| **静态预生成** | `generateStaticParams` | 常用产品页面构建时预生成 |
| **Streaming SSR** | `app/page.tsx` + `Suspense` | 先输出壳 HTML（TTFB↓），产品数据流式追加 |
| **On-Demand 刷新** | `app/api/revalidate/route.ts` | Webhook 触发精准刷新，无需等 ISR 超时 |
| **Tag-based 缓存** | `storefront({ tags: [...] })` | 按标签批量 revalidate |
| **Middleware** | `middleware.ts` | 地区检测、认证保护、安全头、计时日志 |
| **骨架屏** | `loading.tsx` + `components/Skeletons.tsx` | 减少 CLS，提升感知速度 |
| **错误边界** | `error.tsx` | 局部降级，不白屏 |
| **BFF API** | `app/api/products/route.ts` + `Cache-Control` | 聚合 API + CDN 缓存 |
| **预连接** | `app/layout.tsx` preconnect | DNS + TCP 提前建立 |
| **结构化日志** | `lib/logger.ts` | SSR 耗时追踪 |

## 渲染流程（以首页为例）

```
浏览器请求 / → Middleware（地区检测+安全头）→ ISR 检查
  ├── 缓存命中 → 直接返回 HTML（~100ms）
  └── 缓存过期 →
       ├── 即刻渲染：Header + 标题 + Suspense fallback（Skeleton）→ TTFB ~500ms
       └── 流式追加：FeaturedProducts 数据 → Suspense resolve → 产品卡片 HTML
```

## On-Demand Revalidation 使用

```bash
# 产品更新后立即刷新（模拟 Shopify Webhook）
curl -X POST http://localhost:3000/api/revalidate \
  -H "Content-Type: application/json" \
  -H "x-revalidate-secret: your_webhook_secret" \
  -d '{"type":"product","handle":"blue-tshirt"}'
```

## 项目结构

```
07-ssr-performance/
├── middleware.ts                        # 地区检测 + 认证保护 + 安全头
├── app/
│   ├── layout.tsx                       # preconnect 优化
│   ├── loading.tsx                      # 页面级 Skeleton
│   ├── error.tsx                        # 错误边界
│   ├── page.tsx                         # ISR 600s + Suspense Streaming
│   ├── products/[handle]/page.tsx       # ISR 300s + generateStaticParams
│   └── api/
│       ├── products/route.ts            # BFF API + Cache-Control
│       └── revalidate/route.ts          # On-Demand Revalidation
├── lib/
│   ├── storefront.ts                    # fetch 封装（revalidate + tags）
│   ├── types.ts                         # TypeScript 类型 + formatPrice
│   └── logger.ts                        # 结构化日志
├── components/
│   ├── ProductCard.tsx
│   └── Skeletons.tsx                    # ProductCard + ProductDetail 骨架
└── tailwind.config.ts
```
