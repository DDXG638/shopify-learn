# 第四章：Shopify App 开发

## 1. Shopify App 生态

### 1.1 App 类型

| 类型 | 说明 | 安装范围 | 典型场景 |
|------|------|---------|---------|
| **Public App** | 发布到 App Store 供所有商家安装 | 多店铺 | 公开 SaaS 产品 |
| **Custom App** | 只为特定店铺开发，不发布 | 单店铺 | 企业内部定制 |
| **Sales Channel App** | 将产品同步到外部销售渠道 | 多店铺 | 如 Facebook Shop connector |

**Public App vs Custom App 的技术差异**：

| 维度 | Public App | Custom App |
|------|-----------|------------|
| 认证方式 | OAuth 2.0 授权码流程 | Admin API access token（永久） |
| Token 管理 | 需要存储/刷新 token | 只需配置一次 |
| 发布流程 | 需通过 App Store 审核 | 无需审核 |
| 计费 | 支持内置计费 | 无 |

### 1.2 App 安装流程

```
商家在 App Store 点击「安装」
    │
    ▼
跳转到 App 的 OAuth 回调 URL
    │
    ▼
App 服务器发起 access token 请求
    │
    ▼
Shopify 返回 access token + shop 信息
    │
    ▼
App 存储 token，注册 Webhook
    │
    ▼
商家被重定向到 App 的嵌入式管理界面
```

### 1.3 App Store 审核要点

- App 必须使用 Polaris 设计系统
- 必须支持 Shopify App Bridge（嵌入式体验）
- 必须实现正确的 OAuth 流程
- Webhook 注册/清理必须正确
- 隐私政策 + 数据使用说明
- 不能有性能问题（加载时间 < 1s）
- 支持多语言优先

### 1.4 App 计费模式

| 模式 | 说明 | API |
|------|------|-----|
| 一次性付费 | 一次买断 | `appUsageRecord` |
| 订阅制 | 月/年付 | `appSubscription` |
| 用量计费 | 按使用量 | `appUsageRecord` |
| 免费 | 无收费 | — |

---

## 2. OAuth 认证与授权

### 2.1 OAuth 2.0 流程（授权码模式）

```
┌──────────┐                    ┌──────────┐
│  商家    │                    │  Shopify │
│  浏览器  │                    │  OAuth   │
└────┬─────┘                    └────┬─────┘
     │                               │
     │ 1. 点击「安装 App」           │
     ├──────────────────────────────►│
     │                               │
     │ 2. 授权确认页面               │
     │◄──────────────────────────────┤
     │                               │
     │ 3. 确认授权                   │
     ├──────────────────────────────►│
     │                               │
     │ 4. 重定向到 App callback URL  │
     │   /auth/callback?code=xxx     │
     │   &shop=store.myshopify.com   │
     │   &host=base64_encoded_host   │
     │   &timestamp=...              │
     └───────────────┬───────────────┘
                     │
         ┌───────────▼───────────┐
         │   App 服务器          │
         │                       │
         │ 5. 用 code 换 token   │
         │ POST /admin/oauth/    │
         │   access_token        │
         │ { client_id,          │
         │   client_secret,      │
         │   code }              │
         │                       │
         │ 6. Shopify 返回       │
         │ { access_token,       │
         │   scope }             │
         │                       │
         │ 7. 存储 token +       │
         │    注册 Webhooks      │
         └───────────────────────┘
```

**关键参数**：

| 参数 | 来源 | 说明 |
|------|------|------|
| `code` | 回调 URL query | 授权码，一次性使用，5 分钟过期 |
| `shop` | 回调 URL query | 店铺 myshopify.com 域名 |
| `host` | 回调 URL query | Base64 编码的店铺标识（用于 App Bridge） |
| `hmac` | 回调 URL query | HMAC 签名，用于验证请求来自 Shopify |
| `client_id` | App 配置 | Partner Dashboard 中的 API key |
| `client_secret` | App 配置 | API secret key（服务端使用，不泄露） |

### 2.2 HMAC 验证

每次 OAuth 回调都需要验证 `hmac` 签名，确保请求确实来自 Shopify：

```typescript
import crypto from "crypto";

function verifyHmac(query: Record<string, string>, apiSecret: string): boolean {
  const { hmac, ...params } = query;
  const message = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  const generatedHmac = crypto
    .createHmac("sha256", apiSecret)
    .update(message)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(generatedHmac),
    Buffer.from(hmac)
  );
}
```

### 2.3 Session Token（App Bridge 认证）

Public App 的嵌入式界面使用 Session Token，不再依赖 cookie：

```
App 加载时：
  1. App Bridge 通过 postMessage 获取 session token
  2. App 前端将 token 发送给后端
  3. 后端用 app secret 验证 JWT token
  4. 验证通过后，后端从 token payload 获取 shop 域名
```

**Session Token JWT 结构**：

```json
{
  "iss": "https://store.myshopify.com/admin",
  "dest": "https://store.myshopify.com",
  "aud": "your_api_key",
  "sub": "user_id",
  "exp": 1234567890,
  "nbf": 1234567890,
  "iat": 1234567890,
  "jti": "unique_id",
  "sid": "session_id"
}
```

### 2.4 权限范围（Scopes）

访问 Shopify API 需要声明权限范围（Scopes），分为 Read 和 Write 两种：

```
read_products          — 读取产品
write_products         — 读写产品
read_orders            — 读取订单
write_orders           — 读写订单
read_customers         — 读取客户
write_customers        — 读写客户
read_inventory         — 读取库存
write_inventory        — 读写库存
read_content           — 读取页面/博客
write_content          — 读写页面/博客
read_themes            — 读取主题
write_themes           — 读写主题
read_script_tags       — 读取脚本标签
write_script_tags      — 读写脚本标签
read_shipping          — 读取物流设置
write_shipping         — 读写物流设置
```

**最佳实践**：只申请 App 实际需要的权限。权限范围变更后，已安装的商家需要重新授权。

### 2.5 Webhook 验证

App 注册 Webhook 后，每次 Webhook 回调也需要验证 HMAC：

```typescript
function verifyWebhook(
  rawBody: string,
  hmacHeader: string,
  apiSecret: string
): boolean {
  const computedHmac = crypto
    .createHmac("sha256", apiSecret)
    .update(rawBody, "utf8")
    .digest("base64");
  return crypto.timingSafeEqual(
    Buffer.from(computedHmac),
    Buffer.from(hmacHeader)
  );
}
```

---

## 3. Shopify Admin API

### 3.1 REST Admin API vs GraphQL Admin API

| 维度 | REST Admin API | GraphQL Admin API |
|------|---------------|-------------------|
| 请求方式 | HTTP 方法 + 端点路径 | POST 到 `/admin/api/{version}/graphql.json` |
| 数据获取 | 固定字段（可能过多或不足） | 精确指定字段 |
| 关联数据 | 多次请求或 `fields` 参数 | 一次查询内嵌关联 |
| 分页 | Link header 游标分页 | `pageInfo` + `edges` 游标 |
| 限流 | Leaky Bucket 算法 | 基于查询成本的计点系统 |
| 学习曲线 | 更直观 | 需要学习 GraphQL 语法 |
| 适用场景 | 简单 CRUD | 复杂查询、批量操作 |

**最佳实践**：能用 GraphQL 的地方用 GraphQL，减少请求次数和数据量。

### 3.2 REST Admin API 核心端点

```
GET    /admin/api/{version}/products.json        # 产品列表
GET    /admin/api/{version}/products/{id}.json    # 产品详情
POST   /admin/api/{version}/products.json          # 创建产品
PUT    /admin/api/{version}/products/{id}.json    # 更新产品
DELETE /admin/api/{version}/products/{id}.json    # 删除产品

GET    /admin/api/{version}/orders.json
GET    /admin/api/{version}/orders/{id}.json
POST   /admin/api/{version}/orders/{id}/fulfillments.json  # 履约

GET    /admin/api/{version}/customers.json
GET    /admin/api/{version}/customers/{id}.json

GET    /admin/api/{version}/webhooks.json
POST   /admin/api/{version}/webhooks.json
DELETE /admin/api/{version}/webhooks/{id}.json
```

**REST API 限流 — Leaky Bucket**：

请求头返回当前限流状态：
```
X-Shopify-Shop-Api-Call-Limit: 32/40
```
- 分子 = 已用请求数
- 分母 = 总配额（通常 40/秒 for REST）

达到限制后返回 `429 Too Many Requests`，需要在 `Retry-After` 头指定的秒数后重试。

### 3.3 GraphQL Admin API

**查询示例**：

```graphql
query {
  products(first: 10, query: "tag:new") {
    edges {
      node {
        id
        title
        variants(first: 5) {
          edges {
            node { id title price inventoryQuantity }
          }
        }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

**GraphQL 成本计算**：

每个 GraphQL 请求根据查询复杂度计算成本分数：
- $1 = 1 个基本查询
- 关联字段额外计费
- 标准 App 配额：50 分/秒

**批量操作（Bulk Operation）**：

大规模数据操作（>1000 条）使用 GraphQL Bulk Operation：

```graphql
mutation {
  bulkOperationRunQuery(
    query: """
    {
      products {
        edges {
          node { id title variants { edges { node { price } } } }
        }
      }
    }
    """
  ) {
    bulkOperation { id status }
    userErrors { field message }
  }
}
```

Shopify 异步处理完成后，将结果写入 JSONL 文件，App 通过 URL 下载。

### 3.4 API Versioning

Shopify API 按**季度**发布新版本：

```
2024-01, 2024-04, 2024-07, 2024-10
2025-01, 2025-04, 2025-07, 2025-10
```

- 每个版本有 12 个月的支持期
- 请求头 `X-Shopify-API-Version` 指定版本
- 未指定则使用店铺创建时的最老支持版本
- REST API 的 URL 中包含版本：`/admin/api/2025-04/...`

---

## 4. App 架构设计

### 4.1 嵌入式 App vs 独立 App

| 维度 | 嵌入式 App（Embedded） | 独立 App |
|------|----------------------|---------|
| 显示位置 | Shopify Admin 后台 iframe 内 | 独立页面 |
| 导航 | Shopify Admin 左侧菜单 | 自建导航 |
| App Bridge | 必须使用 | 不需要 |
| 设计系统 | Polaris（强制） | 自由选择 |
| 体验 | 商家无需离开后台 | 独立体验 |
| 适用场景 | 后台管理工具 | 面向客户的 storefront 插件 |

**嵌入式 App 的 iframe 限制**：
- 受同源策略限制
- 无法设置第三方 cookie（ITP）
- 跳转使用 App Bridge 的 `redirect` 而不是 `window.location`
- CSS 在 iframe 内独立作用域

### 4.2 App Bridge

App Bridge 是 Shopify 提供的 JS 库，在 iframe 中的 App 与 Shopify Admin 通信：

```typescript
import { appBridge } from "@shopify/app-bridge";
import { Redirect } from "@shopify/app-bridge/actions";

const app = appBridge({ apiKey: "xxx", host: "base64host" });
const redirect = Redirect.create(app);

// App Bridge 管理的跳转（跳出 iframe）
redirect.dispatch(Redirect.Action.APP, "/my-page");

// 添加 Toast 通知
import { Toast } from "@shopify/app-bridge/actions";
const toast = Toast.create(app);
toast.dispatch(Toast.Action.SHOW, { message: "已保存", duration: 3000 });
```

**App Bridge 核心能力**：

| 能力 | 说明 |
|------|------|
| Redirect | 跳出 iframe 导航 |
| Toast | 消息提示 |
| Title Bar | 自定义顶部标题栏 |
| Loading | 全局加载状态 |
| Modal | 模态框 |
| Resource Picker | 产品/集合选择器 |
| Navigation Menu | 自定义导航菜单 |
| Print | 打印功能 |

### 4.3 Polaris 设计系统

Polaris 是 Shopify 的 React 组件库，确保 App 与 Shopify Admin 视觉一致：

```tsx
import {
  Page,
  Layout,
  Card,
  Button,
  TextField,
  DataTable,
  Banner,
  Toast,
} from "@shopify/polaris";

function MyApp() {
  return (
    <Page title="产品管理">
      <Layout>
        <Layout.Section>
          <Card>
            <DataTable
              columnContentTypes={["text", "numeric"]}
              headings={["产品", "销量"]}
              rows={[["T-Shirt", 120], ["Hoodie", 45]]}
            />
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
```

### 4.4 Session 管理

App 需要为每个店铺存储 OAuth token：

**存储模型**：

```typescript
interface Session {
  id: string;           // 唯一标识
  shop: string;         // 店铺域名
  state: string;        // OAuth state（防 CSRF）
  accessToken: string;  // API access token
  scope: string;        // 权限范围
  expires?: Date;       // token 过期时间
  isOnline: boolean;    // online/offline token
  onlineAccessInfo?: {  // online token 关联的用户信息
    expires_in: number;
    associated_user: {
      id: number;
      first_name: string;
      email: string;
    };
  };
}
```

**在线 vs 离线 Token**：

| 类型 | `isOnline` | 过期 | 用途 |
|------|-----------|------|------|
| Online | `true` | 24 小时 | 代表特定用户操作 |
| Offline | `false` | 永久（除非被撤销） | 后台任务、Webhook 处理 |

通常同时申请两者：online 用于前端请求（用户已登录），offline 用于后台任务。

### 4.5 Webhook 设计

**App 启动/安装时注册**：

```typescript
const webhook = await shopify.webhooks.register({
  topic: "PRODUCTS_CREATE",
  path: "/api/webhooks/product-create",
  filter: "title:Test", // 可选过滤
});
```

**常用 Webhook 主题**：

| 主题 | 触发时机 |
|------|---------|
| `PRODUCTS_CREATE` | 创建产品 |
| `PRODUCTS_UPDATE` | 更新产品 |
| `PRODUCTS_DELETE` | 删除产品 |
| `ORDERS_CREATE` | 创建订单 |
| `ORDERS_UPDATED` | 订单状态变更 |
| `ORDERS_FULFILLED` | 订单已履约 |
| `CUSTOMERS_CREATE` | 注册客户 |
| `APP_UNINSTALLED` | App 被卸载（⚠️ 必须处理） |
| `THEMES_PUBLISH` | 主题发布 |

**`APP_UNINSTALLED` 的重要性**：商家卸载 App 时，必须清理该店铺的所有数据（token、webhook 注册等）。

### 4.6 数据同步策略

| 策略 | 说明 | 适用场景 |
|------|------|---------|
| **Webhook 实时** | 变更时即时通知 | 库存、订单状态 |
| **定时全量** | 定时拉取全部数据 | 报表、对账 |
| **增量同步** | 按 `updated_at` 拉取变更 | 产品、客户 |
| **Bulk 异步** | GraphQL Bulk Operation | 大量数据初始化 |

---

## 5. 后端技术选型

### 5.1 方案对比

| 方案 | 优点 | 缺点 | 适用 |
|------|------|------|------|
| **Next.js App Router** | 全栈一体，SSR，Shopify 官方推荐 | 相对重 | 首选 |
| **Express + React** | 灵活，独立前后端 | 需要自己处理 SSR/CSR | 已有后端 |
| **Remix (Hydrogen)** | Shopify 生态原生 | 强绑定 Shopify | 无头电商 |
| **Cloudflare Workers** | 边缘运行，低延迟 | 无数据库 | 轻量 App |
| **AWS Lambda** | 按量付费，弹性扩容 | 冷启动 | Serverless |

### 5.2 Next.js App Router 架构（推荐）

```
shopify-app/
├── app/
│   ├── layout.tsx               # 根布局（PolarisProvider + AppBridgeProvider）
│   ├── page.tsx                 # 首页 Dashboard
│   ├── products/
│   │   └── page.tsx             # 产品管理页
│   ├── auth/
│   │   ├── login/
│   │   │   └── route.ts         # OAuth 登录入口
│   │   └── callback/
│   │       └── route.ts         # OAuth 回调处理
│   └── api/
│       ├── products/
│       │   └── route.ts         # 产品 API
│       └── webhooks/
│           └── route.ts         # Webhook 处理
├── lib/
│   ├── shopify.ts               # Shopify API 客户端初始化
│   ├── session.ts               # Session 存储
│   └── auth.ts                  # OAuth 流程封装
├── components/
│   └── AppProvider.tsx           # Polaris + App Bridge 集成
├── middleware.ts                 # 认证中间件
├── .env
└── package.json
```

---

## 6. 本章小结

本章覆盖了从零构建 Shopify App 的完整知识体系：

1. **App 生态**：Public/Custom App 的类型差异、安装流程、审核要求、计费模式
2. **OAuth 认证**：完整的授权码流程、HMAC 签名验证、Session Token 机制、权限范围管理
3. **Shopify Admin API**：REST vs GraphQL 的选型、限流机制、API 版本管理、批量操作
4. **App 架构**：嵌入式 vs 独立、App Bridge 通信、Polaris 设计系统、Session 存储、Webhook 事件驱动
5. **技术选型**：Next.js App Router 为 Shopify 官方推荐方案

下一章将学习 Shopify App 扩展体系，包括 Checkout UI Extension 和 Customer Account Extension。
