# Shopify Admin App

第四章实战项目：基于 Next.js + Polaris 的 Shopify App，涵盖 OAuth 认证、Admin API、Webhook。

## 项目结构

```
04-shopify-app/
├── app/
│   ├── layout.tsx                   # 根布局（Polaris 样式）
│   ├── page.tsx                     # Dashboard 首页
│   ├── products/page.tsx            # 产品管理页（Admin API 演示）
│   ├── auth/
│   │   ├── login/route.ts           # OAuth 登录入口
│   │   └── callback/route.ts        # OAuth 回调处理
│   └── api/
│       ├── products/route.ts        # 产品列表 API（REST）
│       └── webhooks/route.ts        # Webhook 接收
├── lib/
│   ├── shopify.ts                   # Shopify 客户端初始化 + HMAC 验证
│   ├── auth.ts                      # OAuth 流程（HMAC 验证 + token 交换）
│   └── session.ts                   # Session 存储（内存版）
├── .env.example
├── tsconfig.json
├── package.json
└── README.md
```

## 核心知识点覆盖

| 知识点 | 文件 | 说明 |
|--------|------|------|
| OAuth 授权码流程 | auth/login + callback | 完整 HMAC 验证 + code 换 token |
| Session 管理 | lib/session.ts | 存储/读取/删除 Session |
| REST Admin API | api/products/route.ts | products 端点 GET 请求 |
| Webhook 处理 | api/webhooks/route.ts | HMAC 验证 + 事件分派 |
| App 卸载清理 | api/webhooks/route.ts | APP_UNINSTALLED 处理 |
| Polaris 组件 | app/page.tsx | Page/Layout/Card/DataTable |
| 多店铺支持 | lib/session.ts | Map 按 shop 域名存储 |

## OAuth 流程

```
商家点击安装
    │
    ▼
GET /auth/login?shop=store.myshopify.com
    │ → 构造 Shopify OAuth 授权 URL + state
    ▼
Shopify 授权页面（商家确认权限）
    │
    ▼
GET /auth/callback?code=xxx&shop=...&hmac=xxx
    │ → 验证 HMAC → 用 code 换 token → 存储 Session
    ▼
重定向到 App 首页（?shop=xxx&host=xxx）
```

## 使用方式

```bash
# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env
# 填入 SHOPIFY_API_KEY / SHOPIFY_API_SECRET / SHOPIFY_APP_URL

# 开发运行（需要 ngrok 等工具暴露本地服务）
pnpm dev

# 在 Shopify Partner Dashboard 中配置 App URL 为 ngrok URL
```

## 学习要点

- 理解 Shopify OAuth 2.0 授权码流程和 HMAC 签名验证
- 掌握 Session 管理（online vs offline token）
- 学会通过 Admin REST API 读取店铺数据
- 理解 Webhook 的注册、验证和事件处理
- 熟悉 Polaris 组件体系的基础用法
