# Headless Storefront

第六章实战项目：基于 Next.js App Router + Storefront API 的无头电商前端。

## 项目结构

```
06-headless-storefront/
├── app/
│   ├── layout.tsx                      # 根布局
│   ├── globals.css                     # 全局样式
│   ├── page.tsx                        # 首页（精选产品，ISR 600s）
│   ├── products/[handle]/page.tsx      # 产品详情（ISR 300s + 静态生成）
│   ├── collections/[handle]/page.tsx   # 集合页（ISR 600s）
│   ├── search/page.tsx                 # 搜索页（SSR 无缓存）
│   ├── cart/page.tsx                   # 购物车页
│   └── api/cart/
│       ├── create/route.ts             # Cart API — 创建购物车
│       └── add/route.ts                # Cart API — 添加商品
├── lib/
│   ├── storefront.ts                   # Storefront API 客户端（fetch 封装）
│   ├── types.ts                        # GraphQL 响应 TypeScript 类型
│   ├── queries.ts                      # 查询/变更函数（产品/集合/购物车）
│   └── cart-utils.ts                   # 购物车 Cookie 持久化 + 价格格式化
├── components/
│   ├── ProductCard.tsx                 # 产品卡片（Server Component）
│   └── AddToCartButton.tsx             # 变体选择 + 加购（Client Component）
├── .env.example
├── package.json
└── README.md
```

## 核心知识点覆盖

| 知识点 | 文件 | 说明 |
|--------|------|------|
| Storefront API | lib/storefront.ts | GraphQL fetch 封装 + Next.js 缓存 |
| Product Query | lib/queries.ts | getProduct/getFeaturedProducts/search |
| Cart API Mutation | lib/queries.ts | createCart/addToCart/updateCart/removeCart |
| ISR 缓存策略 | app/products/[handle]/page.tsx | `revalidate = 300` + `generateStaticParams` |
| 购物车持久化 | lib/cart-utils.ts | Cookie 存储 cartId（httpOnly） |
| GraphQL 类型安全 | lib/types.ts | Product/Variant/Collection/Cart 完整类型 |
| 服务端/客户端分离 | components/ | ProductCard=Server, AddToCart=Client |
| SEO Meta | app/products/[handle]/page.tsx | `generateMetadata` 动态 SEO |

## 数据获取策略

| 页面 | 策略 | `revalidate` | 原因 |
|------|------|-------------|------|
| 首页 | ISR | 600s | 精选产品不频繁变更 |
| 产品详情 | ISR + 静态生成 | 300s | 产品页是 SEO 核心 |
| 集合页 | ISR | 600s | 与首页类似 |
| 搜索 | SSR | 无缓存 | 结果完全依赖用户输入 |
| 购物车 | CSR + Cookie | 无缓存 | 用户私有数据 |

## 使用方式

```bash
# 安装依赖
pnpm install

# 配置 Storefront API 凭据
cp .env.example .env
# 填入 NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN 和 NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN
# Storefront API token 在 Shopify Admin → Settings → Apps → Develop apps → Storefront API 获取

# 开发运行
pnpm dev
```

## 与第二章/第三章（主题）的对比

| 维度 | Liquid 主题（第2/3章） | Headless Storefront（本章） |
|------|----------------------|---------------------------|
| 数据获取 | Liquid 全局对象（product/collection） | Storefront API (GraphQL) + fetch |
| 渲染 | Shopify 服务端渲染 | Next.js SSR/ISR/CSR |
| 类型安全 | 无 | TypeScript full types |
| 购物车 | /cart/add.js REST API | GraphQL cartCreate/cartLinesAdd |
| Checkout | 直接跳转 /checkout | Cart 对象返回 checkoutUrl |
| 部署 | Shopify 平台 | Vercel / AWS / Cloudflare |
| 灵活性 | 受限 | 完全自由 |
