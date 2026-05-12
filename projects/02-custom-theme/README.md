# 自定义 Shopify 主题

第二章实战项目：基于 Liquid + Online Store 2.0 架构的自定义 Shopify 主题。

## 主题结构

```
02-custom-theme/
├── layout/theme.liquid          # 主布局（含 JSON-LD 结构化数据）
├── templates/                   # JSON 模板（Online Store 2.0）
│   ├── index.json               # 首页
│   ├── product.json             # 产品详情
│   ├── collection.json          # 集合/分类
│   ├── cart.json                # 购物车
│   ├── search.json              # 搜索
│   ├── page.json                # 自定义页面
│   └── 404.json                 # 404
├── sections/                    # 可复用区块
│   ├── header.liquid            # 页头（导航 + 搜索 + 购物车图标）
│   ├── footer.liquid            # 页脚（菜单 + Newsletter）
│   ├── hero-banner.liquid       # 首页横幅
│   ├── featured-products.liquid # 精选产品
│   ├── main-product.liquid      # 产品详情（变体选择 + 加购）
│   ├── main-collection.liquid   # 集合页（排序 + 分页）
│   ├── cart-template.liquid     # 购物车页面
│   ├── main-search.liquid       # 搜索结果
│   ├── main-page.liquid         # 自定义页面
│   └── main-404.liquid          # 404 页面
├── snippets/                    # 代码片段
│   ├── product-card.liquid      # 产品卡片（含降价标签）
│   ├── cart-drawer.liquid       # 购物车抽屉
│   ├── icon.liquid              # SVG 图标
│   ├── pagination.liquid        # 分页导航
│   └── structured-data.liquid   # JSON-LD SEO
├── assets/
│   ├── base.css                 # CSS（含响应式）
│   └── theme.js                 # JS（购物车 AJAX + 变体切换）
├── config/
│   └── settings_schema.json     # 主题后台配置
└── locales/
    └── zh-CN.json               # 中文翻译
```

## 核心 Liquid 知识点覆盖

| 知识点 | 文件 | 说明 |
|--------|------|------|
| 输出/标签/过滤器 | 全主题 | `{{ }}`、`{% %}`、`|` 语法 |
| 控制流 | main-product.liquid | `if/else`、`case/when`、`for` 循环 |
| 变量赋值 | featured-products.liquid | `assign`、`capture`、`liquid` tag |
| Schema 配置 | 所有 section | `{% schema %}` + 7 种 setting 类型 |
| 全局对象 | 全主题 | shop、product、collection、cart、customer |
| AJAX API | theme.js | Cart API、Product API、Section Rendering |
| 过滤器 | product-card.liquid | money、image_url、date、truncate 等 |
| 国际化 | 全主题 | `\| t` 翻译过滤器 + zh-CN.json |
| 图片优化 | main-product.liquid | image_url filter + 响应式 srcset |
| 分页 | main-collection.liquid | `{% paginate %}` + 分页组件 |
| 导航 | header.liquid | `linklists` 动态菜单 |
| 结构化数据 | structured-data.liquid | JSON-LD Product/Breadcrumb |

## 使用方式

```bash
# 在主题目录下运行，连接到你的开发商店
shopify theme dev --store=你的店铺.myshopify.com

# 推送主题到店铺
shopify theme push --store=你的店铺.myshopify.com
```

## 学习要点

- 理解 Online Store 2.0 的 JSON Template + Section + Block 架构
- 掌握 Liquid 语法：输出、标签、过滤器、控制流、变量
- 熟悉核心 Liquid 对象（product、collection、cart、customer）
- 学会使用 Section Schema 创建可配置区块
- 使用 Shopify AJAX API 实现前端交互（购物车、变体切换）
