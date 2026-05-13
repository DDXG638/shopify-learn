# 第五章：Shopify App 扩展

## 1. Shopify Extensions 体系概述

### 1.1 什么是 App Extension

App Extension 是 Shopify 提供的一种机制，让 App 的功能可以**注入到 Shopify 核心界面**中，而不需要商家离开 Shopify 后台。与独立 App 页面的最大区别：Extension 直接嵌入 Shopify Admin / Checkout / Theme Editor 等原生界面。

```
传统 App 交互：
  商家 → 点击 App → 跳转到独立页面 → 操作

App Extension 交互：
  商家 → 在 Shopify 界面中直接看到 App 功能 → 操作
  示例：商品编辑页里出现 App 的自定义字段
```

### 1.2 扩展类型全景

| 扩展类型 | 出现位置 | 技术基础 | 典型用途 |
|---------|---------|---------|---------|
| **Theme App Extension** | Theme Editor / 店铺前台 | Liquid + JS + CSS | 在产品页添加评论、徽章、倒计时 |
| **Checkout UI Extension** | 结账流程 | React (UI Extensions API) | 自定义结账字段、物流选项、折扣码 |
| **Customer Account UI Extension** | 新客户账户页 | React (UI Extensions API) | 订单查询、退换货、会员信息 |
| **Admin UI Extension** | Shopify Admin 后台 | React | 自定义 Admin 页面/卡片/操作 |
| **Flow Extension** | Shopify Flow 工作流 | JSON Schema + 后端 | 自动化任务触发器/动作 |
| **POS UI Extension** | Shopify POS 收银界面 | React | 线下零售定制功能 |
| **Marketing Activity Extension** | 营销活动界面 | JSON | 追踪 App 产生的营销效果 |
| **Functions Extension** | 后端逻辑 | JavaScript / Rust (WebAssembly) | 定制折扣规则、物流费率、支付方式 |

### 1.3 技术基础：UI Extensions 沙箱

所有 UI Extensions 运行在 **Web Worker 沙箱** 中，与宿主页面隔离：

```
┌──────────────────────────────────┐
│ Shopify Admin / Checkout 页面    │  ← 宿主页面
│                                  │
│  ┌──────────────┐  ┌───────────┐ │
│  │ Extension A  │  │ Extension B│ │  ← iframe 或 Web Worker
│  │ (沙箱环境)   │  │ (沙箱环境) │ │
│  │              │  │            │ │
│  │ 受限的 API   │  │ 受限的 API │ │
│  │ 受限的组件   │  │ 受限的组件 │ │
│  └──────────────┘  └───────────┘ │
└──────────────────────────────────┘
```

**沙箱限制**：
- 不能直接访问 DOM（只能通过 UI Extensions API）
- 不能使用任意 React 组件（只能使用 Shopify 提供的组件集）
- 网络请求受限
- 不能访问 `window` 全局对象

### 1.4 扩展配置：shopify.app.toml

所有扩展在 App 根目录通过 `shopify.app.toml` 声明：

```toml
# shopify.app.toml
name = "我的 Shopify App"
client_id = "your_client_id"
application_url = "https://your-app.com"
embedded = true

[access_scopes]
scopes = "read_products, write_products"

[build]
automatically_update_urls_on_dev = true
dev_store_url = "your-dev-store.myshopify.com"

# 扩展声明
[[extensions]]
type = "checkout_ui_extension"
name = "自定义结账字段"
handle = "custom-checkout-field"

[[extensions]]
type = "theme_app_extension"
name = "产品页徽章"
handle = "product-badge"

[[extensions]]
type = "admin_ui_extension"
name = "产品管理面板"
handle = "product-admin-panel"
```

---

## 2. Theme App Extension

### 2.1 概念与架构

Theme App Extension 是**将 App 功能注入到商家主题**的机制，无需商家编辑任何代码。通过 App Block 和 App Embed 两种方式实现。

**App Block vs App Embed**：

| 维度 | App Block | App Embed |
|------|----------|-----------|
| 添加方式 | Theme Editor 中拖拽到页面 | App 安装时自动激活 |
| 位置 | 商家决定（可放在任意 section 区域） | 全局注入（head/body 末尾） |
| 适用场景 | 产品页评论、推荐商品列表、横幅 | 追踪脚本、全局通知栏、聊天插件 |
| 可配置性 | 完全可配置（schema 定义） | 有限的配置 |
| 商家可控性 | 可以移除/排序 | 可以在 Theme Editor 中禁用 |

### 2.2 目录结构

```
extensions/
└── theme-app-extension/
    ├── shopify.extension.toml   # 扩展配置
    ├── blocks/                  # App Block（拖拽式）
    │   ├── product-review.liquid
    │   └── countdown-timer.liquid
    ├── snippets/               # 可复用的 Liquid 片段
    │   └── star-rating.liquid
    ├── assets/                 # JS / CSS 资源
    │   ├── review-widget.js
    │   └── styles.css
    └── locales/                # 国际化
        └── zh-CN.json
```

### 2.3 扩展配置（shopify.extension.toml）

```toml
# shopify.extension.toml
type = "theme_app_extension"
name = "产品评论"
handle = "product-review"

[[extensions]]
type = "theme_app_extension"
name = "产品评论"
handle = "product-review"

# 不在块选择器中显示（仅通过 App Embed 工作）
# hide_from_customization = true

[capabilities]
# App Embed（注入 head/body）
block_backfill = true

# App Block 可使用的网络
network_access = true

# 允许 API 调用
api_access = true
```

### 2.4 App Block 开发实例

```liquid
{% comment %} blocks/product-review.liquid {% endcomment %}

{%- style -%}
  .review-widget-{{ block.id }} {
    padding: 1rem;
    border-top: 1px solid #e5e5e5;
  }
{%- endstyle -%}

<div class="review-widget-{{ block.id }}" {{ block.shopify_attributes }}>
  <h3>{{ block.settings.title }}</h3>
  <div class="review-list" data-product-id="{{ product.id }}"
       data-app-id="{{ app.metafields.reviews.app_id }}">
    加载中...
  </div>
</div>

<script src="{{ 'review-widget.js' | asset_url }}" defer></script>

{% schema %}
{
  "name": "产品评论",
  "target": "section",
  "settings": [
    {
      "type": "text",
      "id": "title",
      "label": "标题",
      "default": "用户评价"
    },
    {
      "type": "range",
      "id": "reviews_to_show",
      "label": "显示评价数",
      "min": 1,
      "max": 20,
      "default": 5
    },
    {
      "type": "checkbox",
      "id": "show_photos",
      "label": "显示买家秀图片",
      "default": true
    }
  ]
}
{% endschema %}
```

**关键属性**：
- `{{ block.shopify_attributes }}`：必须添加，用于 Theme Editor 中的元素关联
- `{% schema %}`：与主题 section 完全相同的 schema 语法
- `asset_url` filter：引用扩展的 assets 目录中的文件

### 2.5 App Embed 开发实例

App Embed 在 App 安装时自动注入到主题的 `<head>` 或 body 末尾：

```liquid
{% comment %} blocks/global-script.liquid {% endcomment %}
{% if block.settings.enabled %}
  <!-- 全局追踪脚本 -->
  <script async src="https://your-app.com/tracker.js"
          data-shop="{{ shop.domain }}"
          data-app-id="{{ app.id }}">
  </script>
{% endif %}

{% schema %}
{
  "name": "全局脚本",
  "target": "head",
  "settings": [
    {
      "type": "checkbox",
      "id": "enabled",
      "label": "启用",
      "default": true
    }
  ]
}
{% endschema %}
```

### 2.6 最佳实践

1. **性能优先**：JS 使用 `async/defer`，CSS 嵌套在 `<style>` 内避免额外 HTTP 请求
2. **命名空间隔离**：CSS 类名加上 `-{{ block.id }}` 后缀避免多个 Block 实例冲突
3. **渐进增强**：先渲染静态 Liquid 内容，再用 JS 增强交互
4. **最小 DOM 注入**：只注入必要的 HTML，避免影响店铺性能
5. **尊重主题样式**：使用继承的颜色/字体而非硬编码

---

## 3. Checkout UI Extension

### 3.1 概念

Checkout UI Extension 在支付流程中插入自定义 UI。可以出现在结账的特定位置（Extension Points）。

### 3.2 扩展位置（Extension Points）

| Extension Point | 位置 | 说明 |
|----------------|------|------|
| `Checkout::Dynamic::Render` | 商品列表区域 | 灵活位置，需 API 动态指定 |
| `purchase.checkout.block.render` | 结账页全局 | 可在任意位置渲染 |
| `purchase.checkout.delivery-address.render-before` | 配送地址之前 | 提示配送信息 |
| `purchase.checkout.shipping-option-list.render-after` | 配送方式列表之后 | 补充配送说明 |
| `purchase.checkout.payment-method-list.render-after` | 支付方式之后 | 支付说明 |
| `purchase.thank-you.block.render` | 感谢页面 | 订单完成后的自定义内容 |

### 3.3 技术架构

```
Checkout UI Extension = React 应用（运行在 Web Worker 中）
  ├── 使用 @shopify/ui-extensions-react 的组件
  ├── 通过 API 读取订单/购物车信息
  ├── 不能直接 fetch（需通过 App Proxy）
  └── 大小限制 < 10MB
```

### 3.4 开发实例

```tsx
// extensions/checkout-extension/src/index.tsx
import {
  reactExtension,
  BlockStack,
  Text,
  useCartLines,
  useCurrency,
  InlineLayout,
} from "@shopify/ui-extensions-react/checkout";

// 声明扩展的渲染入口
export default reactExtension(
  "purchase.checkout.block.render",
  () => <Extension />
);

function Extension() {
  const cartLines = useCartLines();
  const currency = useCurrency();

  return (
    <BlockStack spacing="loose">
      {cartLines.map((line) => (
        <InlineLayout key={line.id} spacing="base">
          <Text size="small">{line.merchandise.title}</Text>
          <Text size="small" appearance="subdued">
            {currency} {line.cost.totalAmount.amount} × {line.quantity}
          </Text>
        </InlineLayout>
      ))}
    </BlockStack>
  );
}
```

**可用的 API Hooks**：

| Hook | 返回数据 |
|------|---------|
| `useCartLines()` | 购物车商品列表 |
| `useCurrency()` | 当前货币 |
| `useShippingAddress()` | 配送地址 |
| `useCustomer()` | 客户信息（如果有） |
| `useDiscountAllocations()` | 已应用折扣 |
| `useOrder()` | 订单信息（感谢页） |

**可用的组件**：
`BlockStack`, `InlineLayout`, `Text`, `Button`, `TextField`, `Select`, `Image`, `Divider`, `Banner`, `Checkbox` 等（只是 Polaris 的一个子集）。

### 3.5 配置

```toml
# shopify.extension.toml
type = "checkout_ui_extension"
name = "购物车信息展示"
handle = "cart-info-display"

[extensions.targeting]
target = "purchase.checkout.block.render"

# 控制扩展出现的页面
[extensions.targeting.can_place]
on_pages = ["checkout", "thank_you"]
```

---

## 4. Customer Account UI Extension

### 4.1 新客户账户（New Customer Account）

Shopify 的新客户账户系统（替代旧的 `/account` 页面）支持 UI Extension：

| 扩展位置 | 说明 |
|---------|------|
| `customer-account.order-status.block.render` | 订单详情页 |
| `customer-account.profile.block.render` | 账户首页 |
| `customer-account.index.block.render` | 账户根页面 |
| `customer-account.menu-links.render` | 侧边导航菜单 |

### 4.2 开发实例

```tsx
// extensions/customer-account-extension/src/index.tsx
import {
  reactExtension,
  BlockStack,
  Text,
  useCustomer,
  useOrder,
} from "@shopify/ui-extensions-react/customer-account";

export default reactExtension(
  "customer-account.order-status.block.render",
  () => <OrderExtension />
);

function OrderExtension() {
  const order = useOrder();
  const customer = useCustomer();

  return (
    <BlockStack>
      <Text size="large">订单历史</Text>
      <Text>
        {customer.firstName} {customer.lastName}，您购买此系列产品的总次数：{orderCount} 次
      </Text>
    </BlockStack>
  );
}
```

---

## 5. Admin UI Extension

### 5.1 Admin Action Extension

在 Shopify Admin 的特定位置添加操作按钮：

```tsx
// Admin Action — 在订单详情页添加自定义操作
export default reactExtension("admin.order-details.action.render", () => (
  <AdminAction
    title="导出到 ERP"
    onAction={async () => {
      // 调用 App 后端 API
      await fetch("/api/export-order", { method: "POST", ... });
    }}
  />
));
```

### 5.2 Admin Block Extension

在 Admin 页面中插入自定义卡片/区块：

```tsx
// Admin Block — 在产品详情页添加自定义信息
export default reactExtension("admin.product-details.block.render", () => (
  <BlockStack>
    <Text>ERP 同步状态：已同步</Text>
    <Text>上次同步：2024-05-01 10:30</Text>
  </BlockStack>
));
```

---

## 6. 其他扩展

### 6.1 Shopify Flow Extension

Flow Extension 让 App 成为驱动自动化工作流的触发器或动作：

```graphql
# Flow Template App Extension：定义 Automation Template
# 描述一个自动化动作的输入参数和输出
{
  "type": "flow_template",
  "name": "发送 ERP 同步",
  "trigger": "order.created",
  "action": {
    "name": "erp_sync",
    "parameters": [
      { "name": "order_id", "type": "number" },
      { "name": "sync_type", "type": "string", "options": ["full", "partial"] }
    ]
  }
}
```

### 6.2 Shopify Functions

Functions 是新一代服务器端自定义逻辑（替代 Shopify Scripts）：

| Function 类型 | 用途 | 语言 |
|--------------|------|------|
| cartTransformFunction | 购物车合并/拆分 | JS / Rust |
| cartCheckoutValidationFunction | 结账校验 | JS / Rust |
| orderDiscountFunction | 自定义折扣 | JS / Rust |
| productDiscountFunction | 自定义产品折扣 | JS / Rust |
| shippingDiscountFunction | 自定义运费折扣 | JS / Rust |
| paymentCustomizationFunction | 自定义支付方式 | JS / Rust |
| deliveryCustomizationFunction | 自定义配送选项 | JS / Rust |

**与 Checkout UI Extension 的区别**：
- UI Extension：控制「显示什么」
- Functions：控制「怎么算」（价格、折扣、运费逻辑）

### 6.3 POS UI Extension

线下零售场景的收银界面扩展：

```tsx
// POS UI Extension — 在 POS 收银界面添加功能
export default reactExtension("pos.home.block.render", () => (
  <BlockStack>
    <Button onPress={() => {/* 处理线下自提 */}}>
      线下自提核销
    </Button>
  </BlockStack>
));
```

---

## 7. 扩展开发工作流

### 7.1 创建扩展

```bash
# 在 Shopify App 项目中创建扩展
shopify app extension add

# 选择扩展类型
# > Theme App Extension
# > Checkout UI Extension
# > Admin UI Extension

# 本地开发 — 启动扩展开发服务器
shopify app dev

# 扩展会通过 ngrok 暴露到 Shopify
# Theme Extension 会自动注入到开发商店主题中
```

### 7.2 部署流程

```
1. 本地开发 (shopify app dev)
    │
2. 在开发商店中测试
    │
3. 版本发布 (shopify app deploy)
    │
4. 提交审核（如果是 Public App）
    │
5. 商家安装后自动激活 Extension
```

### 7.3 Theme App Extension 版本管理

- 扩展与 App 绑定，随 App 版本一起发布
- 已安装的商家自动收到 Extension 更新
- 商家在 Theme Editor 中手动放置 App Block
- App Embed 自动注入（商家可禁用）

---

## 8. 本章小结

1. **Extensions 体系**：8 种扩展类型覆盖 Shopify 各个核心界面（Admin / Checkout / Customer Account / POS / Theme）
2. **Theme App Extension**：App Block（拖拽式）和 App Embed（全局注入），通过 Liquid + Schema 开发，零代码侵入主题
3. **Checkout UI Extension**：React 组件运行在 Web Worker 沙箱，通过 Extension Points 在结账页特定位置出现
4. **Customer Account Extension**：为客户提供更好的账户管理体验
5. **Functions Extension**：JS/Rust 编写的服务端自定义逻辑，替代 Shopify Scripts
6. **Admin Extension**：在 Admin 后台产品/订单详情页添加自定义操作和卡片

下一章将学习 Shopify 无头电商架构，结合 Storefront API + 现代前端框架构建自定义商城。
