# Shopify Admin Explorer

第一章实战项目：通过 Shopify Admin REST API，用命令行工具探索店铺核心数据模型（Product、Variant、Collection、Order、Customer）。

## 前置准备

### 第一步：注册 Shopify Partner 账号

1. 打开 [Shopify Partners](https://partners.shopify.com/) 页面
2. 点击「Join now」注册新账号，填写邮箱、姓名、公司名称等信息
3. 注册完成后登录 Partner Dashboard

> Partner 账号是免费的，作为开发者不需要付费即可创建开发商店和测试 App。

### 第二步：创建开发商店（Development Store）

1. 登录 Partner Dashboard 后，左侧菜单点击「Stores」
2. 点击右上角「Add store」按钮
3. 在弹出的对话框中：
   - 选择 **「Create a development store」**（不是 Managed store）
   - 填写 Store name（如 `my-shopify-learn`，这会生成域名 `my-shopify-learn.myshopify.com`）
   - 选择 **「Build a new store for a client」**（测试用，不会真的收客户钱）
4. 点击「Create store」完成创建

> 开发商店功能与正式店铺完全一致，但**无法绑定真实支付网关**，只能使用 Bogus Gateway 模拟支付。

### 第三步：添加测试数据

创建完开发商店后，需要手动添加一些测试数据供 API 查询：

1. **添加产品**：在商店后台 → Products → Add product
   - 建议创建 3-5 个产品，包含不同的产品类型、变体（如不同颜色/尺寸）、标签
2. **设置集合**：Products → Collections → Create collection
   - 分别创建一个手动集合和一个智能集合（按标签筛选）
3. **生成测试订单**：在商店后台 → Settings → Payments
   - 启用「Bogus Gateway」（测试支付网关）
   - 打开你的商店前台 URL，走完一个完整的购物流程（加购 → 结账 → 支付）
   - 在 Bogus Gateway 支付页面，选择任意一种模拟支付方式即可
4. **客户端勾选**：Settings → Checkout → Customer accounts → Accounts are optional

> 可以通过 Shopify Admin 的「产品导入/导出」功能批量导入示例产品，节省手动创建时间。

### 第四步：创建 Custom App 获取 API Token

1. 在商店后台，进入 **Settings → Apps and sales channels**
2. 点击「Develop apps」
3. 若提示需要开启开发者模式，点击「Allow custom app development」
4. 点击「Create an app」
5. 填写 App name（如 `admin-explorer`），点击「Create app」
6. 在 App 详情页，进入 **Configuration** 标签：
   - 在「Admin API integration」下点击「Configure」
   - 勾选需要的 API Scopes（权限）：
     - `read_products` — 读取产品
     - `read_orders` — 读取订单
     - `read_customers` — 读取客户
     - `read_inventory` — 读取库存
     - `read_collections` — 读取集合（选 `read_product_listings` 范围也会包含）
     - `read_publications` / `read_content` — 如有需要
   - 点击「Save」
7. 切换到 **API credentials** 标签：
   - 点击「Install app」完成安装
   - 安装后会显示 **Admin API access token**，格式为 `shpat_xxxxxxxxxxxxx`
   - 点击复制，**Token 只显示一次，请妥善保存**

### 第五步：配置环境变量

将获取到的凭据填入 `.env` 文件：

```bash
# 你的开发商店域名
SHOPIFY_STORE_DOMAIN=my-shopify-learn.myshopify.com

# Admin API access token
SHOPIFY_ADMIN_ACCESS_TOKEN=shpat_xxxxxxxxxxxxx
```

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
