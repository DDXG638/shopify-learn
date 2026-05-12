# 第二章：Shopify 主题开发（Liquid 基础）

## 1. Shopify 主题体系

### 1.1 主题是什么

Shopify 主题控制在线商店的外观和交互，本质是一组模板文件（Liquid + HTML + CSS + JS + JSON）的集合。

**主题在 Shopify 架构中的位置**：

```
买家请求 URL
    │
    ▼
Shopify 路由系统 ──► 匹配 JSON Template（如 product.json）
    │
    ▼
Template 加载对应的 Section + Snippet
    │
    ▼
Liquid 引擎渲染（注入产品数据、集合数据等）
    │
    ▼
输出 HTML ──► 发送给买家浏览器
```

### 1.2 主题目录结构

```
my-theme/
├── layout/                    # 页面框架
│   ├── theme.liquid           # 主布局（所有页面共用）
│   ├── password.liquid        # 密码保护页布局
│   └── gift_card.liquid       # 礼品卡页布局
├── templates/                 # 页面模板
│   ├── index.json             # 首页
│   ├── product.json           # 产品详情页
│   ├── collection.json        # 集合/分类页
│   ├── cart.json              # 购物车页
│   ├── page.json              # 自定义页面
│   ├── blog.json              # 博客列表
│   ├── article.json           # 博客文章
│   ├── search.json            # 搜索结果
│   ├── ...404.json            # 404 页面
│   └── customers/             # 客户账户相关
│       ├── account.json
│       ├── login.json
│       ├── register.json
│       └── ...
├── sections/                  # 可复用区块（核心）
│   ├── header.liquid          # 头部导航
│   ├── footer.liquid          # 页脚
│   ├── main-product.liquid    # 产品详情主体
│   ├── main-collection.liquid # 集合主体
│   ├── image-banner.liquid    # 图片横幅
│   ├── featured-products.liquid
│   ├── rich-text.liquid
│   └── ...
├── snippets/                  # 小组件片段
│   ├── product-card.liquid    # 产品卡片
│   ├── price.liquid           # 价格展示
│   ├── pagination.liquid      # 分页
│   └── ...
├── assets/                    # 静态资源
│   ├── base.css
│   ├── theme.js
│   ├── *.png, *.svg
│   └── fonts/
├── config/                    # 主题配置
│   ├── settings_schema.json   # 主题后台可配置项定义
│   └── settings_data.json     # 当前保存的配置值
└── locales/                   # 多语言翻译文件
    ├── en.default.json
    ├── zh-CN.json
    └── ...
```

### 1.3 Online Store 2.0 新特性

Shopify 在 2021 年推出的 Online Store 2.0 对主题开发带来了根本性变化：

**JSON Templates**（核心变化）：
- 旧版：模板是 `.liquid` 文件，section 顺序硬编码
- 新版：模板是 `.json` 文件，声明式定义 section 顺序和配置

```json
// product.json — 新版 JSON 模板
{
  "sections": {
    "main": { "type": "main-product", "settings": {} },
    "recommendations": { "type": "product-recommendations", "settings": {} }
  },
  "order": ["main", "recommendations"]
}
```

**Sections Everywhere**：
- 不再局限于首页，任何页面都可以使用 section
- 商家可以在 Theme Editor 中拖拽添加/排序 section

**App Blocks**：
- 第三方 App 可以通过 App Block 向主题注入功能
- 商家在 Theme Editor 直接拖拽使用，无需编辑代码
- section 中用 `{% content_for 'blocks' %}` 预留位置

### 1.4 主题 vs Headless 的选型

| 维度 | 主题（Liquid） | 无头（Headless） |
|------|--------------|-----------------|
| 开发体验 | Liquid 模板语言，有学习成本 | 标准前端框架（React/Vue），更熟悉 |
| 灵活性 | 受限于 Shopify 渲染管线 | 完全自由的前端实现 |
| App 生态 | 直接可用 Theme App Extension | 需要自行对接 API |
| Checkout | 内置，无需额外开发 | 需要自行对接 Storefront API |
| 性能 | Shopify CDN 优化，开箱即用 | 需要自己优化 |
| 后台集成 | Theme Editor 可视化编辑 | 需要自建 CMS 或 Headless CMS |
| 适用场景 | 中小型品牌、快速上线 | 复杂交互、多平台统一、极致定制 |

---

## 2. Liquid 模板语言

Liquid 是 Shopify 的模板引擎，最初由 Shopify 创始人 Tobi Lütke 开发，是一个 Ruby gem，后来被 Shopify 深度定制。它是一个受限的模板语言，**故意不支持完整编程能力**，以保证主题安全性和可移植性。

### 2.1 三种基本语法

```
{{ object.property }}       # 输出对象属性值
{% tag %}...{% endtag %}    # 控制流/逻辑标签
{% assign var = value %}    # 变量赋值
```

**输出（Output）**：双花括号 `{{ }}` 用于输出变量值
```liquid
{{ product.title }}
{{ customer.first_name }}
{{ "hello" | upcase }}       <!-- 输出: HELLO -->
{{ product.price | money }}   <!-- 输出: $19.99 -->
```

**标签（Tag）**：花括号百分号 `{% %}` 用于控制逻辑
```liquid
{% if product.available %}
  <span>有货</span>
{% else %}
  <span>售罄</span>
{% endif %}

{% for variant in product.variants %}
  <option value="{{ variant.id }}">{{ variant.title }}</option>
{% endfor %}
```

**赋值（Assign）**：创建变量
```liquid
{% assign discount_price = product.price | times: 0.8 %}
{% capture page_title %}{{ product.title }} — {{ shop.name }}{% endcapture %}
```

### 2.2 数据类型

Liquid 支持 6 种基本数据类型：

| 类型 | 示例 | 说明 |
|------|------|------|
| String | `"Hello"`, `'World'` | 字符串 |
| Number | `42`, `3.14` | 数字（整数和浮点数） |
| Boolean | `true`, `false` | 布尔值 |
| Nil | `nil` | 空值，相当于 null |
| Array | `[1, 2, 3]` | 数组（只读，不能直接 `[]` 创建） |
| Object/Drop | `product.title` | 对象，属性通过点访问 |

**Nil 的特殊处理**：
- Liquid 中 `nil` 和 `false` 在条件判断中都是「假」
- 输出 `nil` 不会报错，会输出空字符串
- 空字符串 `""` 是「真」值（与 JavaScript 不同）

```liquid
{% if product.metafields.custom.badge %}
  <!-- 如果 metafield 有值，显示 -->
{% endif %}

<!-- 安全地输出可能为空的值 -->
{{ product.description | default: "暂无描述" }}
```

### 2.3 过滤器（Filters）

过滤器通过管道 `|` 对输出值进行转换处理。

**字符串处理**：

| 过滤器 | 作用 | 示例 |
|--------|------|------|
| `append` | 追加字符串 | `"hello" \| append: " world"` → "hello world" |
| `capitalize` | 首字母大写 | `"hello" \| capitalize` → "Hello" |
| `downcase` | 全小写 | `"HELLO" \| downcase` → "hello" |
| `upcase` | 全大写 | `"hello" \| upcase` → "HELLO" |
| `replace` | 替换 | `"hello" \| replace: "h", "H"` → "Hello" |
| `remove` | 移除 | `"hello" \| remove: "l"` → "heo" |
| `slice` | 切片 | `"hello" \| slice: 0, 2` → "he" |
| `strip` | 去除首尾空格 | |
| `truncate` | 截断 | `"hello world" \| truncate: 5` → "hello..." |
| `prepend` | 前置追加 | `"world" \| prepend: "hello "` → "hello world" |

**数学运算**：

| 过滤器 | 示例 |
|--------|------|
| `plus` | `{{ 5 \| plus: 3 }}` → 8 |
| `minus` | `{{ 5 \| minus: 3 }}` → 2 |
| `times` | `{{ 5 \| times: 3 }}` → 15 |
| `divided_by` | `{{ 10 \| divided_by: 2 }}` → 5 |
| `modulo` | `{{ 10 \| modulo: 3 }}` → 1 |
| `round` | `{{ 3.14159 \| round: 2 }}` → 3.14 |
| `ceil` | `{{ 3.1 \| ceil }}` → 4 |
| `floor` | `{{ 3.9 \| floor }}` → 3 |

**货币与价格**：

| 过滤器 | 作用 |
|--------|------|
| `money` | 按店铺货币格式显示 |
| `money_with_currency` | 带货币代码显示 |
| `money_without_trailing_zeros` | 去掉末尾的 0（$19.00 → $19） |

```liquid
{{ product.price | money }}
<!-- 输出: $19.99 -->

{{ product.compare_at_price | money_with_currency }}
<!-- 输出: $29.99 USD -->
```

**日期格式化**：

```liquid
{{ article.published_at | date: "%Y-%m-%d" }}
<!-- 2024-03-15 -->

{{ article.published_at | date: "%B %d, %Y" }}
<!-- March 15, 2024 -->

{{ "now" | date: "%Y" }}
<!-- 2024 -->
```

**数组操作**：

| 过滤器 | 作用 |
|--------|------|
| `first` | 取第一个元素 |
| `last` | 取最后一个元素 |
| `size` | 数组长度 |
| `join` | 连接数组元素 |
| `sort` | 排序 |
| `uniq` | 去重 |
| `where` | 条件筛选 |
| `map` | 提取属性 |

```liquid
{% assign cheap_products = collection.products | where: "price", "under_50" %}
{% assign tags = product.tags | join: ", " %}
```

### 2.4 控制流标签

**条件判断**：

```liquid
{% if product.available %}
  <button>加入购物车</button>
{% elsif product.tags contains "preorder" %}
  <button>预购</button>
{% else %}
  <span>已售罄</span>
{% endif %}

<!-- unless 是 if 的反义 -->
{% unless product.available %}
  <span>已售罄</span>
{% endunless %}

<!-- case/when -->
{% case product.type %}
  {% when "T-Shirt" %}
    短袖
  {% when "Hoodie" %}
    连帽衫
  {% else %}
    {{ product.type }}
{% endcase %}
```

**比较运算符**：`==`, `!=`, `>`, `<`, `>=`, `<=`, `contains`, `or`, `and`

```liquid
{% if product.price > 100 and product.available %}
{% if collection.products.size > 0 %}
{% if product.tags contains "new" %}
```

**循环**：

```liquid
<!-- for 循环 -->
{% for product in collection.products %}
  <div class="product-card">
    <h3>{{ product.title }}</h3>
    <span>{{ product.price | money }}</span>
  </div>
{% else %}
  <p>暂无产品</p>
{% endfor %}

<!-- 循环辅助变量 -->
{% for product in collection.products %}
  {{ forloop.index }}       <!-- 当前索引（从 1 开始） -->
  {{ forloop.index0 }}      <!-- 当前索引（从 0 开始） -->
  {{ forloop.first }}       <!-- 是否是第一个 -->
  {{ forloop.last }}        <!-- 是否是最后一个 -->
  {{ forloop.length }}      <!-- 总长度 -->
  {{ forloop.rindex }}      <!-- 倒序索引（从 length 到 1） -->
  {{ forloop.rindex0 }}     <!-- 倒序索引（从 length-1 到 0） -->
{% endfor %}

<!-- 限制循环次数 -->
{% for product in collection.products limit: 8 %}
{% endfor %}

<!-- 跳过前 N 个 -->
{% for product in collection.products offset: 2 %}
{% endfor %}

<!-- 倒序循环 -->
{% for product in collection.products reversed %}
{% endfor %}
```

**cycle**：在循环中轮流切换值
```liquid
{% for product in collection.products %}
  <div class="product-card {% cycle 'odd', 'even' %}">
{% endfor %}
<!-- 输出: class="product-card odd", class="product-card even", ... -->
```

**tablerow**：生成 HTML 表格行
```liquid
{% tablerow product in collection.products cols: 3 %}
  {{ product.title }}
{% endtablerow %}
```

### 2.5 变量作用域

```liquid
{% assign name = "全局变量" %}

{% for product in collection.products %}
  <!-- 在 for 循环内，product 是局部变量 -->
  {% assign inner = "循环内变量" %}
  {{ name }}           <!-- 可以访问外部变量 -->
{% endfor %}

{{ inner }}            <!-- 可以访问！Liquid 变量是全局的 -->
```

> 注意：Liquid 中 `assign` 创建的变量在循环内外都是可见的，与 JavaScript 的 `var` 类似。

**capture**：捕获一段输出到变量
```liquid
{% capture product_badge %}
  {% if product.compare_at_price > product.price %}
    <span class="badge">特价</span>
  {% endif %}
  {% if product.tags contains "new" %}
    <span class="badge">新品</span>
  {% endif %}
{% endcapture %}

{{ product_badge }}
```

**变量类型注意**：
```liquid
{% assign count = 0 %}
{{ count }}                    <!-- "0"（字符串） -->

{% assign count = 0 | plus: 0 %}
{{ count }}                    <!-- 0（数字） -->
```

### 2.6 Theme Settings

主题的可配置项通过 `config/settings_schema.json` 定义，商家在 Theme Editor 中可视化修改。

```json
[
  {
    "name": "主题颜色",
    "settings": [
      {
        "type": "color",
        "id": "primary_color",
        "label": "主色调",
        "default": "#000000"
      },
      {
        "type": "color",
        "id": "background_color",
        "label": "背景色",
        "default": "#ffffff"
      },
      {
        "type": "range",
        "id": "font_size_base",
        "label": "基础字号",
        "min": 12,
        "max": 24,
        "step": 1,
        "default": 16
      }
    ]
  },
  {
    "name": "首页设置",
    "settings": [
      {
        "type": "image_picker",
        "id": "logo",
        "label": "Logo"
      },
      {
        "type": "text",
        "id": "announcement_text",
        "label": "公告栏文字",
        "default": "满 $50 包邮"
      },
      {
        "type": "checkbox",
        "id": "show_newsletter",
        "label": "显示 Newsletter 订阅",
        "default": true
      },
      {
        "type": "select",
        "id": "hero_layout",
        "label": "首屏布局",
        "options": [
          { "value": "full", "label": "全宽" },
          { "value": "split", "label": "左右分屏" }
        ],
        "default": "full"
      }
    ]
  }
]
```

**常用 Setting 类型**：

| 类型 | 说明 |
|------|------|
| `text` | 单行文本 |
| `textarea` | 多行文本 |
| `richtext` | 富文本 |
| `checkbox` | 勾选框 |
| `select` | 下拉选择 |
| `radio` | 单选 |
| `range` | 滑块 |
| `color` | 颜色选择器 |
| `image_picker` | 图片选择 |
| `font_picker` | 字体选择 |
| `url` | 链接 |
| `product` | 产品选择器 |
| `collection` | 集合选择器 |
| `page` | 页面选择器 |
| `article` | 文章选择器 |
| `video_url` | 视频链接 |

在 Liquid 中使用：
```liquid
{{ settings.primary_color }}
{{ settings.logo | image_url: width: 200 }}
```

---

## 3. 核心 Liquid 对象

### 3.1 全局对象

| 对象 | 用途 | 常用属性 |
|------|------|---------|
| `shop` | 店铺信息 | `name`, `description`, `email`, `url`, `currency`, `locale` |
| `cart` | 当前购物车 | `item_count`, `total_price`, `items` |
| `customer` | 当前登录客户 | `name`, `email`, `orders`, `addresses` |
| `template` | 当前模板名 | `name`（如 `product`, `index`） |
| `canonical_url` | 当前页规范 URL | |
| `content_for_header` | 注入 Shopify 脚本 | 必须放在 `<head>` 中 |
| `content_for_layout` | 模板内容占位 | 必须放在 `theme.liquid` 的 `<body>` 中 |

### 3.2 产品对象（product）

```liquid
{{ product.id }}                       # 产品 ID
{{ product.title }}                    # 产品名称
{{ product.description }}              # 产品描述（HTML）
{{ product.handle }}                   # URL handle
{{ product.type }}                     # 产品类型
{{ product.vendor }}                   # 供应商
{{ product.tags }}                     # 标签（逗号分隔字符串）
{{ product.url }}                      # 产品页 URL
{{ product.featured_image }}           # 主图
{{ product.images }}                   # 所有图片数组
{{ product.variants }}                 # 所有变体数组
{{ product.options }}                  # 选项数组
{{ product.price }}                    # 最低变体价格（数字，美分）
{{ product.price_min }}               # 最低价格
{{ product.price_max }}               # 最高价格
{{ product.compare_at_price }}        # 原价
{{ product.available }}               # 是否有货（布尔）
{{ product.selected_or_first_available_variant }} # 当前选中的变体
{{ product.metafields }}              # 自定义字段
{{ product.collections }}             # 所属集合
```

```liquid
<!-- 产品图片轮播 -->   each
{% for image in product.images %}
  <img src="{{ image | image_url: width: 800 }}"
       alt="{{ image.alt | escape }}"
       loading="lazy">
{% endfor %}

<!-- 变体选择器 -->
{% for variant in product.variants %}
  <option value="{{ variant.id }}"
    {% unless variant.available %}disabled{% endunless %}>
    {{ variant.title }} — {{ variant.price | money }}
  </option>
{% endfor %}
```

### 3.3 集合对象（collection）

```liquid
{{ collection.title }}              # 集合名称
{{ collection.description }}        # 描述
{{ collection.handle }}             # URL handle
{{ collection.url }}                # URL
{{ collection.products }}           # 产品列表（分页后）
{{ collection.products_count }}     # 产品总数
{{ collection.all_products_count }} # 全部产品数
{{ collection.image }}              # 集合图片
{{ collection.tags }}               # 标签筛选
{{ collection.all_tags }}           # 所有标签
{{ collection.sort_by }}            # 当前排序方式
```

集合页的分页是自动的：
```liquid
{% paginate collection.products by 24 %}
  {% for product in collection.products %}
    {% render 'product-card', product: product %}
  {% endfor %}
  {% render 'pagination', paginate: paginate %}
{% endpaginate %}
```

### 3.4 购物车对象（cart）

```liquid
{{ cart.item_count }}               # 商品总数
{{ cart.total_price }}              # 总金额
{{ cart.original_total_price }}     # 原价总额
{{ cart.total_discount }}           # 折扣总额
{{ cart.currency }}                 # 货币

<!-- 遍历购物车商品 -->
{% for item in cart.items %}
  {{ item.title }}           # 商品名
  {{ item.quantity }}        # 数量
  {{ item.price }}           # 单价
  {{ item.line_price }}      # 行总价
  {{ item.image }}           # 图片
  {{ item.url }}             # 链接
  {{ item.variant }}         # 变体对象
  {{ item.properties }}      # 自定义属性
{% endfor %}
```

### 3.5 客户对象（customer）

```liquid
{% if customer %}
  <span>{{ customer.first_name }}，你好</span>
  <a href="/account">我的账户</a>
  <a href="/account/logout">退出</a>
{% else %}
  <a href="/account/login">登录</a>
  <a href="/account/register">注册</a>
{% endif %}
```

### 3.6 链接对象（linklists）

Navigation 在 Shopify 中是动态的，通过 `linklists` 访问：
```liquid
{% for link in linklists.main-menu.links %}
  <a href="{{ link.url }}">{{ link.title }}</a>
  {% if link.links.size > 0 %}
    <ul>
      {% for child in link.links %}
        <li><a href="{{ child.url }}">{{ child.title }}</a></li>
      {% endfor %}
    </ul>
  {% endif %}
{% endfor %}
```

---

## 4. Section 与 Snippet

### 4.1 Section（区块）

Section 是 Online Store 2.0 的核心概念。每个 section 是一个独立的 `.liquid` 文件，可以：
- 在 Theme Editor 中拖拽添加/移除/排序
- 有自己的配置项（`{% schema %}`）
- 被多个模板复用

**Section 文件结构**：

```liquid
{% comment %}sections/image-banner.liquid{% endcomment %}

{%- style -%}
  .banner-{{ section.id }} {
    background-color: {{ section.settings.bg_color }};
  }
{%- endstyle -%}

<div class="banner banner-{{ section.id }}">
  <img src="{{ section.settings.image | image_url: width: 1200 }}"
       alt="{{ section.settings.image.alt }}">
  <div class="banner__content">
    <h2>{{ section.settings.heading }}</h2>
    <p>{{ section.settings.subheading }}</p>
  </div>
</div>

{% schema %}
{
  "name": "图片横幅",
  "tag": "section",
  "class": "section-image-banner",
  "settings": [
    {
      "type": "image_picker",
      "id": "image",
      "label": "图片"
    },
    {
      "type": "text",
      "id": "heading",
      "label": "标题",
      "default": "欢迎光临"
    },
    {
      "type": "text",
      "id": "subheading",
      "label": "副标题"
    },
    {
      "type": "color",
      "id": "bg_color",
      "label": "背景色",
      "default": "#ffffff"
    }
  ],
  "presets": [
    {
      "name": "图片横幅",
      "category": "横幅"
    }
  ]
}
{% endschema %}
```

**关键属性**：
- `section.id`：全局唯一的 section 实例 ID（可用于 CSS scope）
- `section.settings`：当前 section 的配置值
- `section.blocks`：section 内的子区块
- `section.index`：section 在页面中的位置（从 1 开始）

### 4.2 Snippet（片段）

Snippet 是可复用的 Liquid 代码片段，通过 `{% render %}` 调用，传递参数。

```liquid
{% comment %}snippets/product-card.liquid{% endcomment %}
<div class="product-card">
  <a href="{{ product.url }}">
    <img src="{{ product.featured_image | image_url: width: 400 }}"
         alt="{{ product.featured_image.alt | escape }}"
         loading="lazy">
    <h3>{{ product.title }}</h3>
    <span class="price">{{ product.price | money }}</span>
  </a>
</div>
```

调用 snippet 并传递变量：
```liquid
{% render 'product-card', product: product %}

<!-- 传递多个参数 -->
{% render 'icon', name: 'cart', size: 24, color: '#333' %}
```

在 snippet 中接收参数：
```liquid
{% comment %}snippets/icon.liquid{% endcomment %}
<svg width="{{ size | default: 20 }}" height="{{ size | default: 20 }}"
     style="color: {{ color | default: '#000' }}">
  {% case name %}
    {% when 'cart' %}
      <!-- 购物车 SVG -->
    {% when 'search' %}
      <!-- 搜索 SVG -->
  {% endcase %}
</svg>
```

**`render` vs `include`**：
- `{% render %}`（推荐）：变量作用域隔离，必须显式传递参数
- `{% include %}`（已废弃）：会继承父作用域的变量，性能差且不可预测
- **永远使用 `{% render %}`**

### 4.3 Section 中的 Block

Section 可以定义可嵌套的 Block，让商家在 Theme Editor 中灵活组合内容：

```liquid
{% comment %}sections/multi-column.liquid{% endcomment %}
<div class="multi-column columns-{{ section.settings.columns }}">
  {% for block in section.blocks %}
    <div class="column" {{ block.shopify_attributes }}>
      <img src="{{ block.settings.icon | image_url: width: 80 }}">
      <h3>{{ block.settings.title }}</h3>
      <p>{{ block.settings.text }}</p>
    </div>
  {% endfor %}
</div>

{% schema %}
{
  "name": "多栏内容",
  "settings": [
    {
      "type": "range",
      "id": "columns",
      "label": "列数",
      "min": 2,
      "max": 4,
      "default": 3
    }
  ],
  "blocks": [
    {
      "type": "column",
      "name": "栏",
      "settings": [
        { "type": "image_picker", "id": "icon", "label": "图标" },
        { "type": "text", "id": "title", "label": "标题", "default": "功能名称" },
        { "type": "textarea", "id": "text", "label": "描述" }
      ]
    }
  ],
  "presets": [{ "name": "多栏内容" }]
}
{% endschema %}
```

---

## 5. Shopify AJAX API

Shopify 主题内置 AJAX API 端点，用于前端动态交互（如购物车操作）。

### 5.1 Cart API

| 端点 | 用途 |
|------|------|
| `POST /cart/add.js` | 添加商品到购物车 |
| `POST /cart/change.js` | 修改商品数量/属性 |
| `POST /cart/update.js` | 批量更新购物车 |
| `GET /cart.js` | 获取当前购物车内容 |
| `POST /cart/clear.js` | 清空购物车 |
| `GET /cart.js?view=summary` | 获取购物车摘要 |

**示例 — 添加商品到购物车**：

```javascript
async function addToCart(variantId, quantity = 1) {
  const response = await fetch('/cart/add.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: variantId,
      quantity: quantity,
    }),
  });
  const cart = await response.json();
  return cart;
}
```

**示例 — 更新商品数量**：

```javascript
async function updateItem(line, quantity) {
  const response = await fetch('/cart/change.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: line,
      quantity: quantity,
    }),
  });
  return response.json();
}
```

### 5.2 Product API

```javascript
// 获取产品 JSON 数据（用于变体切换）
const response = await fetch(`/products/${productHandle}.js`);
const product = await response.json();

// 根据选项找到对应变体
const variant = product.variants.find(v =>
  v.options[0] === 'Blue' && v.options[1] === 'M'
);
```

### 5.3 Section Rendering API

动态加载 section HTML（实现懒加载/无限滚动）：

```javascript
// 加载首页 featured-products section
const response = await fetch('/?section_id=featured-products');
const html = await response.text();
document.getElementById('dynamic-section').innerHTML = html;
```

### 5.4 Predictive Search API

```javascript
const response = await fetch(
  `/search/suggest?q=${encodeURIComponent(query)}&resources[type]=product&resources[limit]=5`
);
const data = await response.json();
// data.resources.results.products[...]
```

### 5.5 自定义 Cart Drawer 实现（购物车抽屉）

```javascript
class CartDrawer {
  constructor() {
    this.drawer = document.getElementById('cart-drawer');
    this.overlay = document.getElementById('cart-overlay');
    document.querySelectorAll('[data-action="open-cart"]')
      .forEach(el => el.addEventListener('click', () => this.open()));
    document.querySelectorAll('[data-action="toggle-cart"]')
      .forEach(el => el.addEventListener('click', () => this.toggle()));
  }

  async open() {
    const response = await fetch('/cart.js');
    const cart = await response.json();
    this.render(cart);
    this.drawer.classList.add('is-open');
    this.overlay.classList.add('is-open');
  }

  close() {
    this.drawer.classList.remove('is-open');
    this.overlay.classList.remove('is-open');
  }

  toggle() {
    this.drawer.classList.contains('is-open') ? this.close() : this.open();
  }

  async addItem(variantId, quantity = 1) {
    const response = await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: variantId, quantity }),
    });
    const cart = await response.json();
    this.render(cart);
    this.open();
  }

  render(cart) {
    const itemsEl = this.drawer.querySelector('.cart-drawer__items');
    itemsEl.innerHTML = cart.items.map(item => `
      <div class="cart-item">
        <img src="${item.image}" width="80" alt="${item.title}">
        <div>
          <div>${item.title}</div>
          <div>${item.quantity} × ${Shopify.formatMoney(item.price)}</div>
        </div>
      </div>
    `).join('');
    this.drawer.querySelector('.cart-drawer__count').textContent = cart.item_count;
  }
}
```

---

## 6. 主题最佳实践

### 6.1 性能优化

**图片优化**：
```liquid
<!-- 使用 image_url filter 进行 CDN 处理 -->
{{ image | image_url: width: 800 }}

<!-- 响应式图片 -->
<img src="{{ image | image_url: width: 600 }}"
     srcset="{{ image | image_url: width: 400 }} 400w,
             {{ image | image_url: width: 800 }} 800w"
     sizes="(max-width: 600px) 400px, 800px"
     loading="lazy"
     width="{{ image.width }}"
     height="{{ image.height }}"
     alt="{{ image.alt | escape }}">

<!-- CSS 背景图用 preload -->
{{ section.settings.image | image_url: width: 1200 | preload: true }}
```

**JS/CSS 处理**：
```liquid
<!-- 使用 asset_url filter -->
{{ 'theme.js' | asset_url | script_tag }}

<!-- defer 异步加载 -->
{{ 'theme.js' | asset_url | script_tag: defer: true }}

<!-- 内联关键 CSS -->
{% style %}
  .header { /* critical styles */ }
{% endstyle %}

<!-- 异步加载非关键 CSS -->
{{ 'non-critical.css' | asset_url | stylesheet_tag: preload: true }}
```

### 6.2 可访问性（Accessibility）

```liquid
<!-- 语义化 HTML -->
<header role="banner">...</header>
<main role="main">...</main>
<nav aria-label="主导航">...</nav>

<!-- 图片必须有 alt -->
<img src="..." alt="{{ image.alt | escape }}" loading="lazy">

<!-- 按钮文本 -->
<button aria-label="加入购物车">🛒</button>

<!-- 跳过导航链接 -->
<a href="#main-content" class="skip-link">跳过导航</a>

<!-- 表单标签关联 -->
<label for="email">邮箱</label>
<input id="email" type="email" name="customer[email]">
```

### 6.3 响应式设计

```liquid
<!-- 移动端与桌面端分开的图片 -->
{% if section.settings.mobile_image %}
  <img class="hide-desktop"
       src="{{ section.settings.mobile_image | image_url: width: 750 }}">
{% endif %}
<img class="hide-mobile"
     src="{{ section.settings.image | image_url: width: 1920 }}">
```

### 6.4 主题国际化

```liquid
<!-- 使用 t filter 进行翻译 -->
{{ "products.product.add_to_cart" | t }}

<!-- locales/zh-CN.json -->
{
  "products": {
    "product": {
      "add_to_cart": "加入购物车"
    }
  }
}
```

### 6.5 主题开发工作流

```bash
# 登录店铺
shopify theme dev --store=your-store.myshopify.com

# 拉取当前主题
shopify theme pull --store=your-store.myshopify.com

# 推送主题
shopify theme push --store=your-store.myshopify.com

# 在线同步开发（实时预览）
shopify theme dev --store=your-store.myshopify.com
```

---

## 7. 本章小结

本章覆盖了 Shopify 主题开发的核心知识：

1. **主题架构**：Layout → Template → Section → Snippet → Asset 的五层结构
2. **Liquid 语法**：输出/标签/赋值三种语法，6 种数据类型，丰富的过滤器和控制流
3. **核心对象**：product、collection、cart、customer 等全局对象的使用
4. **Section 开发**：Online Store 2.0 的 Section + Block + JSON Template 模式
5. **AJAX API**：Cart API、Product API、Section Rendering API 用于前端交互
6. **最佳实践**：性能、可访问性、响应式、国际化

下一章将学习如何用 Vite + Tailwind + AlpineJS 等现代工具链提升主题开发效率。
