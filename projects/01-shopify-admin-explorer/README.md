# Shopify Admin Explorer

第一章实战项目：通过 Shopify Admin REST API，用命令行工具探索店铺核心数据模型（Product、Variant、Collection、Order、Customer）。

## 前置准备

1. 注册 [Shopify Partner](https://partners.shopify.com/) 账号
2. 创建一个「开发商店」（Development Store）
3. 在开发商店中手动创建一些测试产品、添加测试订单和客户
4. 在 Partner Dashboard → 开发商店 → Settings → Apps and sales channels → Develop apps 中创建一个 App
5. 在 App 设置中拿到 Admin API access token

## 快速开始

```bash
# 安装依赖
pnpm install

# 配置凭据
cp .env.example .env
# 编辑 .env 填入 SHOPIFY_STORE_DOMAIN 和 SHOPIFY_ADMIN_ACCESS_TOKEN

# 使用
pnpm dev products          # 查看产品列表
pnpm dev product <id>      # 查看产品详情
pnpm dev collections       # 查看集合列表
pnpm dev orders            # 查看订单列表
pnpm dev order <id>        # 查看订单详情
pnpm dev customers         # 查看客户列表
pnpm dev inventory <pid>   # 查看产品库存
```

## 学习要点

- 理解 Shopify Admin REST API 的基本认证和请求方式
- 掌握 Product / Variant / Collection / Order / Customer 的核心数据字段
- 体验 REST API 的分页、字段筛选等常用操作
- 为后续章节的 GraphQL API 和无头开发打基础
