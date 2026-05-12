# 第一章：Shopify 平台基础

## 1. Shopify 平台概览

### 1.1 Shopify 是什么

Shopify 是全球最大的 SaaS（Software as a Service）电商平台之一。商家无需管理服务器、数据库、运维等基础设施，只需按月付费即可拥有一个功能完整的在线商店。

理解 Shopify 需要先区分三种电商建站模式：

| 模式 | 说明 | 代表 |
|------|------|------|
| SaaS 平台 | 开箱即用，后台配置即可开店，技术门槛最低 | Shopify, BigCommerce |
| 自建商城 | 自己搭建后端+前端，完全掌控，技术门槛最高 | 自研系统, Magento, WooCommerce |
| 无头电商 | 后端用 SaaS 平台（如 Shopify），前端自建，兼顾灵活性和稳定性 | Shopify Headless + Next.js |

**Shopify 的核心价值主张**：让商家专注于产品和销售，技术问题由平台解决。

### 1.2 Shopify 产品矩阵

- **Shopify Basic / Shopify / Advanced**：面向不同规模商家的标准套餐，核心差异在手续费率、报表功能和员工账号数。
- **Shopify Plus**：企业级方案，面向年 GMV 超百万美元的大型商家。提供更多 API 权限、自定义 Checkout、专属支持、Wholesale Channel 等。
- **Shopify POS**：线下零售系统，与线上店铺共享库存、客户、订单数据，实现线上线下一体化。
- **Shopify Markets**：跨境销售解决方案，统一管理多语言、多货币、多市场定价、关税计算。
- **Shopify Payments**：Shopify 自建支付网关，内置于平台，无需额外集成第三方支付。

### 1.3 定价体系

| 版本 | 月费 (USD) | 核心差异 |
|------|-----------|---------|
| Basic | $39 | 基础报表、2.9%+30¢ 费率 |
| Shopify | $105 | 专业报表、2.6%+30¢ 费率、5 个员工账号 |
| Advanced | $399 | 自定义报表、2.4%+30¢ 费率、15 个员工账号 |
| Plus | $2,300+ | 企业级功能、自定义 Checkout、专属 API 额度 |

> 使用 Shopify Payments 时交易费率更低，第三方支付网关需要额外支付 0.6%~2% 的交易费。

### 1.4 Shopify 市场地位

- 全球超过 400 万在线商店使用 Shopify
- 覆盖 175+ 国家，支持 20+ 语言
- 在北美电商市场 SaaS 份额超过 30%
- 跨境电商首选平台之一，尤其适合 D2C 品牌出海

---

## 2. 核心概念

理解 Shopify 的核心数据模型是后续开发的基础。

### 2.1 Product（产品）与 Variant（变体）

```
Product
├── title            # 产品名称
├── description      # 产品描述（HTML）
├── handle           # URL 友好标识（如 "blue-t-shirt"）
├── product_type     # 产品类型（自定义分类）
├── vendor           # 供应商/品牌
├── tags             # 标签（逗号分隔）
├── images           # 产品图片数组
├── options          # 选项定义（如 Size, Color）
│   └── values[]     # 选项值（如 Small, Medium, Large）
├── variants[]       # 变体数组
│   ├── title        # 变体名称（如 "Blue / Small"）
│   ├── sku          # 库存单位编码
│   ├── price        # 价格
│   ├── compare_at_price  # 原价（用于展示折扣）
│   ├── inventory_quantity  # 库存数量
│   ├── barcode      # 条形码
│   └── option1/2/3  # 对应 options 的具体值
└── metafields       # 自定义字段（扩展数据）
```

**关键理解**：
- Product 是「壳」，Variant 是「实」。价格、库存、SKU 都在 Variant 层面。
- 一个没有变体的产品，Shopify 会自动创建一个默认变体。
- 变体数量 = option1.values × option2.values × option3.values（最多 3 个选项，最多 100 个变体）。

### 2.2 Collection（集合/分类）

Collection 是产品的分组方式，分两种类型：

**手动集合（Manual Collection）**：
- 手动选择哪些产品归属此集合
- 适合精选推荐、专题活动等需要人工筛选的场景

**智能集合（Smart Collection）**：
- 基于条件规则自动匹配产品
- 条件可以是：产品类型、标签、价格、供应商、库存等
- 新产品满足条件时自动加入

```json
// 智能集合条件示例
{
  "rules": [
    { "column": "tag", "relation": "equals", "condition": "new-arrival" },
    { "column": "price", "relation": "greater_than", "condition": "50" }
  ],
  "disjunctive": false  // false=AND, true=OR
}
```

### 2.3 Order（订单）生命周期

```
创建(Created) → 支付确认(Confirmed) → 履约(Fulfilled) → 退款(Refunded/Partially Refunded)
                      ↓
                  取消(Cancelled)
```

订单流转要点：
1. **Created**：客户提交订单，订单创建
2. **Payment Pending** → **Paid**：支付确认，资金到账
3. **Unfulfilled** → **Partially Fulfilled** → **Fulfilled**：商品发货
4. **Refund**：退款，可以是全额退款或部分退款

订单包含的核心数据：
- `line_items`：订单商品行，每个包含 product_id、variant_id、quantity、price
- `customer`：客户信息
- `shipping_address` / `billing_address`
- `fulfillments`：履约记录（哪批货已发）
- `transactions`：支付交易记录
- `total_price` / `subtotal_price` / `total_tax` / `total_shipping`
- `currency`：订单货币
- `financial_status` / `fulfillment_status`：订单状态

### 2.4 Customer（客户）

客户数据模型：
- `email`、`phone`：联系方式
- `first_name`、`last_name`：姓名
- `addresses[]`：地址簿（可以有多个地址）
- `orders_count`、`total_spent`：消费统计
- `tags`：客户标签，用于分组
- `note`：备注
- `state`：是否启用（enabled/disabled/invited/declined）

Customer Segment（客户分群，Shopify Plus 功能）：
- 基于消费金额、购买次数、地区、标签等条件自动分组
- 用于精准营销（如：过去 30 天消费 > $500 的 VIP 客户）

### 2.5 Inventory（库存）与 Location（位置）

- 每个变体在不同 Location 中可以有独立的库存数量
- Location 可以是仓库、门店、第三方物流仓
- 库存变更通过 InventoryItem 和 InventoryLevel API 管理
- 支持库存追踪开关（track inventory）、缺货时是否继续销售等设置

### 2.6 多店铺概念

**Shopify Organization**（Shopify Plus）：
- 一个组织下管理多个店铺
- 统一用户管理、统一账单
- 跨店铺数据共享和分析

---

## 3. Shopify Admin 后台

### 3.1 Admin Dashboard

登录后看到的首页面板，展示：
- 今日/本月销售数据概览
- 订单动态（最新订单列表）
- 流量来源（在线商店访问量）
- 关键指标卡片：总销售额、订单数、平均订单价值、转化率

### 3.2 产品管理

后台路径：Products → 产品列表 → 点击产品进入详情

主要操作：
- 创建产品：填写标题、描述、上传图片、设置价格和库存
- 管理变体：添加选项（Size/Color/Material），每个变体独立设置价格/SKU/库存
- SEO 设置：自定义页面标题、Meta 描述、URL handle
- 销售渠道管理：控制产品在哪些渠道发布（在线商店、POS、Facebook 等）
- 产品状态：Active（上架）/ Draft（草稿）/ Archived（归档）

### 3.3 订单处理

后台路径：Orders → 订单列表 → 点击订单进入详情

处理流程：
1. 查看订单详情（商品、地址、支付状态）
2. 履约（Fulfillment）：录入物流单号和承运商
3. 退款：可部分退款或全额退款
4. 订单编辑（Shopify Plus）：修改未履约订单的商品和价格
5. 订单标签和备注：团队协作标记

### 3.4 折扣（Discount）

折扣类型：
- **折扣码（Discount Code）**：客户结账时输入，如 `SUMMER20`
  - 百分比折扣：如满 $100 减 20%
  - 固定金额折扣：如减 $10
  - 免运费：满额免运费
- **自动折扣（Automatic Discount）**：结账时自动应用
  - 适合全站促销，无需客户操作

折扣可以配置：
- 适用范围：全部商品 / 特定集合 / 特定产品
- 最低消费要求：满 $X 可用
- 使用次数限制：每人一次 / 总次数限制
- 叠加规则：能否与其他折扣叠加

### 3.5 Analytics 分析

报表类型（版本越高报表越丰富）：
- **销售报表**：按时间、产品、渠道分析销售额
- **客户报表**：新客 vs 老客、客户来源、客户终身价值
- **行为报表**：页面浏览量、转化漏斗、购物车弃单率
- **库存报表**：库存周转、低库存预警

### 3.6 Settings 设置

| 设置模块 | 核心内容 |
|---------|---------|
| Store details | 店铺名称、地址、时区、货币 |
| Payments | 支付方式配置、Shopify Payments、第三方支付 |
| Checkout | 结账流程设置（客户账户、表单字段、营销勾选框） |
| Shipping | 运费规则、配送区域、物流承运商 |
| Taxes | 税率计算、税号设置 |
| Markets | 多市场管理（语言、货币、域名） |
| Languages | 前台多语言翻译 |
| Domains | 域名管理 |

---

## 4. 跨境电商基础

### 4.1 D2C 与 B2B 电商模式

**D2C（Direct-to-Consumer）——直达消费者**：
- 品牌绕过中间商，通过自有网站直接销售给终端用户
- 特点：品牌控制力强、利润率更高、能直接获取客户数据
- 典型代表：Allbirds、Warby Parker、Gymshark
- 技术需求：精致的在线商店、个性化推荐、邮件营销整合

**B2B（Business-to-Business）——企业对企业**：
- 品牌/制造商向批发商、零售商销售
- 特点：阶梯定价、批量订购、采购审批流程、Net 付款条款
- Shopify Plus 提供 Wholesale Channel / B2B on Shopify
- 技术需求：客户专属定价、最低起订量、采购申请、信用额度管理

**两者在 Shopify 上的差异**：

| 维度 | D2C | B2B |
|------|-----|-----|
| 客户注册 | 开放注册 | 审核制、邀请制 |
| 价格展示 | 公开统一价格 | 登录后显示客户专属价格 |
| 订购方式 | 单件起购 | 批量订购、阶梯定价 |
| 支付方式 | 即时支付 | Net 30/60 账期、采购订单 |
| 结账流程 | 标准 Checkout | 需采购审批功能 |

### 4.2 跨境 vs 本土电商

**本质差异**：

| 维度 | 本土电商 | 跨境电商 |
|------|---------|---------|
| 目标市场 | 单一国家/地区 | 多国家/地区 |
| 语言 | 单一语言 | 多语言 |
| 货币 | 单一货币 | 多货币、汇率浮动 |
| 支付方式 | 本地主流方式 | 各市场差异大 |
| 物流 | 国内快递 | 国际物流+海外仓+清关 |
| 税务 | 单一税制 | 各国关税/VAT/销售税 |
| 合规 | 本国法律 | GDPR、CCPA、各国法规 |
| 客服 | 单一语言 | 多语言、跨时区 |

### 4.3 多语言、多货币、多市场

**多语言**：
- 不仅仅是翻译文字，还需要适配：日期格式、数字格式、阅读方向（RTL）、图片本地化
- Shopify Markets：免费翻译 + 可接入第三方翻译 App

**多货币**：
- 商家设置基础货币（如 USD），开启多货币后自动按汇率转换
- 汇率来源：Shopify 自动汇率（每日更新）或手动设置
- 价格展示：根据客户 IP 自动切换 / 手动选择
- 注意：不同支付网关对货币的支持不同

**多市场**：
- Market = 一组国家/地区，可以独立配置语言、货币、定价策略、域名
- 例如：欧洲市场（EUR+EN/DE/FR），北美市场（USD+EN），亚太市场（JPY+JP）

### 4.4 跨境物流

**主要物流模式**：

| 模式 | 说明 | 优点 | 缺点 |
|------|------|------|------|
| 直邮 | 国内发货到国外消费者 | 无海外库存压力 | 时效慢（7-20 天）、清关风险 |
| 海外仓 | 提前备货到海外仓库 | 时效快（1-3 天）、退换货方便 | 库存压力大、仓储成本高 |
| FBA | 使用 Amazon 仓储和配送 | 极速配送、Prime 用户覆盖 | 非 Shopify 原生能力 |
| 虚拟仓 | 系统对接物流商，无实体仓 | 轻资产 | 需强物流整合能力 |

**关税与清关**：
- DDP（Delivered Duty Paid）：卖家承担关税，客户体验好
- DDU（Delivered Duty Unpaid）：客户自己清关付税，可能产生摩擦
- IOSS（Import One-Stop Shop）：欧盟的一站式进口增值税方案

### 4.5 跨境支付

**主流国际支付网关**：

| 支付网关 | 覆盖区域 | 特点 |
|---------|---------|------|
| Shopify Payments | 20+ 国家 | 原生集成，费率最优 |
| Stripe | 全球 40+ 国家 | 开发者友好，API 灵活 |
| PayPal | 全球 200+ 国家 | 用户基数大，买家保护 |
| Adyen | 全球 | 企业级，支持本地支付方式 |
| Klarna / Afterpay | 欧美 | 先买后付（BNPL） |
| 微信支付 / 支付宝 | 中国 | 中国消费者常用 |

**跨境支付核心概念**：
- 收单（Acquiring）：接收和处理客户的支付
- 结算货币 vs 展示货币：客户看到的货币 vs 商家收到的货币
- 汇率损失：货币转换时可能产生 1-3% 的汇率加点
- Chargeback（拒付）：客户发起争议导致强制退款，Shopify Protect 可覆盖部分情况

### 4.6 国际税务基础

**主要税种**：

| 税种 | 适用地区 | 税率 | 征收方式 |
|------|---------|------|---------|
| VAT（增值税） | 欧盟、英国 | 15-27%（各国不同） | 卖家代收代缴 |
| GST（商品服务税） | 澳大利亚、加拿大、新加坡 | 5-10% | 卖家代收代缴 |
| Sales Tax（销售税） | 美国 | 0-10%（各州不同） | 州内交易征收 |
| 关税（Duty） | 全球 | 各国不同 | 进口清关时征收 |

Shopify 税务处理：
- 自动计算税费（基于商家设置的税率规则）
- Shopify Tax（美国）：自动计算各州销售税率
- 欧盟 IOSS 支持：150 欧元以下的订单按目的地国家税率
- 税费显示策略：是否在价格中显示含税（DDP 模式 vs 结账时加税）

---

## 5. 本章小结

本章建立了对 Shopify 平台的整体认知框架：

1. **平台定位**：SaaS 电商，适合 D2C 品牌出海和中小企业电商化
2. **核心数据模型**：Product → Variant → Order → Customer → Inventory，这是后续所有开发的基础
3. **后台操作**：熟悉 Admin 后台是理解业务需求的前提
4. **跨境电商全景**：多语言、多货币、跨境支付、国际物流、税务合规这五大支柱

下一章将进入 Shopify 主题开发，学习 Liquid 模板语言，理解在线商店的渲染机制。
