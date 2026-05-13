# 第三章：现代主题开发工具链

## 1. 为什么需要现代工具链

第二章用传统方式开发了一个 Shopify 主题（手写 CSS + 原生 JS）。在实际生产环境中，这种方式有几个痛点：

| 痛点 | 传统方式 | 现代工具链 |
|------|---------|-----------|
| CSS 体积 | 手写大量 CSS，容易膨胀 | Tailwind 按需生成，无冗余 |
| 开发效率 | 手动刷新浏览器 | Vite HMR 热更新 |
| JS 组织 | 单文件裸写，难以维护 | Alpine 组件化 + 模块拆分 |
| 性能 | 全量加载 | Tree-shaking + 代码分割 |
| 构建产物 | 无处理，直接引用 | Vite 打包压缩 + hash 版本控制 |

**本章目标**：用 Vite + Tailwind CSS + AlpineJS 三件套现代化一个 Shopify 主题的开发体验。

---

## 2. Vite 在 Shopify 主题中的应用

### 2.1 核心原理

Vite 由两部分组成：

```
开发时：ESBuild（预构建依赖）+ 原生 ES Module（按需编译，极速 HMR）
构建时：Rollup（生产打包，Tree-shaking + 代码分割）
```

**为什么 Vite 快**：

- **ESBuild 预构建**：将 node_modules 中的 CommonJS/UMD 包转为 ES Module，速度是传统打包器的 10-100 倍
- **原生 ES Module 开发**：浏览器直接通过 `import` 加载源码，不需要打包，启动几乎瞬间
- **按需编译**：只编译浏览器当前请求的模块，不是全量编译
- **HMR**：修改代码后只失效对应模块的 HMR 边界，毫秒级热更新

### 2.2 与 Webpack 对比

| 维度 | Vite | Webpack |
|------|------|---------|
| 启动速度 | <1s（不打包） | 3-10s+（全量打包） |
| HMR 速度 | <50ms（按需失效） | 1-3s（模块图重建） |
| 生产构建 | Rollup | 自研 |
| 配置复杂度 | 简洁，开箱即用 | 复杂，需较多配置 |
| 生态插件 | 快速追赶中 | 最丰富 |
| CSS 处理 | 内置支持 PostCSS | 需要配置 loader |
| TS 支持 | 内置，无需配置 | 需要 ts-loader/babel |

### 2.3 在 Shopify 主题中配置 Vite

Shopify 主题的 Vite 配置核心挑战在于：

1. **代理开发服务器**：Vite dev server 需要通过 Shopify Local Development 代理访问
2. **多入口**：主题通常有多个 JS 入口（主 JS、购物车 JS 等）
3. **产物映射**：Vite 输出需要与 Shopify 的 asset 结构对齐
4. **`.liquid` 兼容**：Vite 不处理 `.liquid` 文件，只处理 CSS/JS 资源

**基础配置**：

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    // 输出到 Shopify 主题的 assets 目录
    outDir: "../assets",
    // 禁用 hash 文件名（或开启利于缓存）
    rollupOptions: {
      input: {
        main: "./src/main.ts",
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "[name].[hash].js",
        assetFileNames: "[name].[ext]",
      },
    },
  },
});
```

### 2.4 开发工作流

```
┌─────────────────────────────────────────────────────────┐
│  shopify theme dev  ──►  Shopify 主题预览（代理）       │
│       │                                                  │
│       └──► Vite dev server (localhost:5173)             │
│              │                                           │
│              ├── 处理 JS/TS 文件（ESBuild + HMR）       │
│              ├── 处理 CSS（Tailwind JIT + PostCSS）     │
│              └── Liquid 由 Shopify 渲染，不经过 Vite    │
└─────────────────────────────────────────────────────────┘
```

开发时在 `theme.liquid` 中引用 Vite dev server 的 JS：

```liquid
{% if settings.debug_mode %}
  <script type="module" src="http://localhost:5173/src/main.ts"></script>
{% else %}
  {{ 'main.js' | asset_url | script_tag }}
{% endif %}
```

或者更优雅的方式：通过 Shopify CLI Theme 的 `--theme-editor-sync` 让 Vite 产物自动同步到 assets 目录。

### 2.5 资源处理

**CSS**：Vite 原生支持 CSS Modules、PostCSS、Sass/Less
```typescript
// 直接 import CSS
import "./styles/base.css";

// CSS Modules（局部作用域）
import styles from "./ProductCard.module.css";

// PostCSS 配置（vite.config.ts 自动读取 postcss.config.js）
```

**图片**：
```typescript
// 通过 Vite 处理后获得优化版本和 URL
import logoUrl from "./images/logo.png";
const img = document.createElement("img");
img.src = logoUrl; // 生产构建后是带 hash 的优化版本
```

**字体/SVG**：
```typescript
import "./fonts/custom.woff2";  // Vite 处理后放入 assets
import Icon from "./icons/cart.svg?raw";  // 内联 SVG 字符串
```

---

## 3. Tailwind CSS

### 3.1 工具类优先（Utility-First）哲学

传统 CSS 用「语义化类名」组织样式：

```css
/* 传统方式 */
.product-card {
  display: flex;
  padding: 1rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,.1);
}
.product-card__title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333;
}
```

Tailwind 用「工具类」直接在 HTML 中组合：

```html
<div class="flex p-4 bg-white rounded-lg shadow">
  <h3 class="text-lg font-semibold text-gray-800">产品名</h3>
</div>
```

**优势**：
- 不需要起类名
- CSS 永远不会膨胀（每个工具类只生成一次）
- 改样式直接改 HTML，不需要切文件
- 设计系统内建（间距、颜色、字号都有约束）

**常见质疑与回应**：

| 质疑 | 回应 |
|------|------|
| 「HTML 看起来很乱」 | 抽取 Component / Liquid snippet 封装复杂度 |
| 「不就是内联样式吗」 | 不是。内联样式不能响应式、不能伪类、不能媒体查询。Tailwind 可以 `md:hover:bg-blue-500` |
| 「没用过的记不住」 | VS Code 插件提供自动补全，2 天熟练 |

### 3.2 核心机制

**响应式**：
```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
```
- `grid-cols-1`：默认 1 列
- `md:grid-cols-2`：≥768px 时 2 列
- `lg:grid-cols-4`：≥1024px 时 4 列

**状态变体**：
```html
<button class="bg-blue-600 hover:bg-blue-700 focus:ring-2 disabled:opacity-50">
  加入购物车
</button>
```

**暗色模式**：
```html
<div class="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
```

### 3.3 v4 关键变化

Tailwind v4（2025 年初发布）相比 v3 有重大变化：

| v3 | v4 | 说明 |
|----|----|------|
| `tailwind.config.js` | CSS 配置 | 所有配置通过 `@theme` 在 CSS 中完成 |
| `@tailwind base` 等指令 | `@import "tailwindcss"` | 简化入口 |
| 手动 content 配置 | 自动检测 | v4 自动扫描项目中用到的 class |
| `text-gray-800` | `text-neutral-800` | 灰度色板名从 `gray` 改为 `neutral` |

**v4 CSS 配置示例**：

```css
/* src/global.css */
@import "tailwindcss";

@theme {
  --color-primary: #1a1a2e;
  --color-accent: #e94560;
  --font-heading: "Helvetica Neue", sans-serif;
}
```

### 3.4 与 Shopify 主题集成要点

**1. 避免与店铺样式冲突**：Shopify 的 Theme Editor 注入的 CSS 可能和 Tailwind 冲突。
```css
/* 使用 !important 或更具体的选择器隔离 */
.shopify-section [data-theme] {
  /* 你的 Tailwind 样式 */
}
```

**2. Content 安全策略**：按需扫描哪些文件中使用了 Tailwind class：
```typescript
// v3 方式（tailwind.config.js）
export default {
  content: [
    "./layout/*.liquid",
    "./templates/**/*.json",
    "./sections/*.liquid",
    "./snippets/*.liquid",
  ],
};

// v4 无需手动配置，自动检测
```

**3. 与 Liquid 的动态样式共存**：

```liquid
<!-- 静态 Tailwind class -->
<div class="flex gap-4 p-6">

<!-- 动态的 Liquid 内联样式（不受 Tailwind 管理） -->
<div class="flex gap-4" style="background: {{ section.settings.bg_color }}">

<!-- 用 Tailwind 的任意值语法混合动态值 -->
<div class="flex gap-4 bg-[{{ section.settings.bg_color }}]">
```

### 3.5 电商场景常用模式

```html
<!-- 产品卡片 -->
<div class="group relative">
  <div class="aspect-[3/4] overflow-hidden bg-gray-100">
    <img class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
    <span class="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1
    ">-20%</span>
  </div>
  <h3 class="mt-2 text-sm font-medium">产品名</h3>
  <p class="text-sm text-gray-500">$29.99</p>
</div>

<!-- 导航栏 -->
<header class="sticky top-0 z-50 bg-white border-b border-gray-200">
  <nav class="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
    <a class="text-xl font-bold">Logo</a>
    <ul class="hidden md:flex gap-8">
      <li><a class="hover:text-red-500 transition">首页</a></li>
    </ul>
    <button class="md:hidden">
      <svg><!-- 汉堡菜单 --></svg>
    </button>
  </nav>
</header>

<!-- 表单元素 -->
<input type="email"
       class="w-full px-4 py-3 border border-gray-300 rounded-lg
              focus:ring-2 focus:ring-blue-500 focus:border-blue-500
              placeholder:text-gray-400"
       placeholder="输入邮箱">
```

---

## 4. AlpineJS

### 4.1 声明式响应框架

AlpineJS 是一个轻量级的 JavaScript 框架（约 15KB gzip），设计思路源于 Vue 的 reactivity 系统，但使用 HTML 属性声明行为，不需要构建步骤也能用。

**核心理念**：90% 的交互不需要 React/Vue，用 Alpine 在 HTML 中声明即可。

### 4.2 核心指令

| 指令 | 用途 | 示例 |
|------|------|------|
| `x-data` | 定义组件状态 | `x-data="{ open: false }"` |
| `x-bind` / `:` | 绑定 HTML 属性 | `x-bind:class="..."` 或 `:class="..."` |
| `x-on` / `@` | 绑定事件 | `@click="open = !open"` |
| `x-model` | 双向数据绑定 | `x-model="search"` |
| `x-show` | 显示/隐藏（display） | `x-show="open"` |
| `x-if` | 条件渲染（移除 DOM） | `x-if="open"` |
| `x-for` | 列表渲染 | `x-for="item in items"` |
| `x-text` | 设置文本 | `x-text="title"` |
| `x-html` | 设置 HTML | `x-html="description"` |
| `x-effect` | 监听变化执行副作用 | `x-effect="fetchData(search)"` |

### 4.3 AlpineJS 在电商中的典型场景

**1. 购物车抽屉**：

```html
<div x-data="cartDrawer()" x-show="$store.cart.open" @toggle-cart.window="toggle()">
  <!-- 购物车内容 -->
</div>

<script>
  function cartDrawer() {
    return {
      open: false,
      toggle() { this.open = !this.open; },
      get items() { return Alpine.store('cart').items; },
    };
  }
</script>
```

**2. 变体选择器**：

```html
<div x-data="variantSelector({{ product | json }})">
  <fieldset x-for="option in options">
    <label x-for="value in option.values"
           :class="selected[option.name] === value ? 'ring-2 ring-black' : ''">
      <input type="radio" :value="value" x-model="selected[option.name]">
      <span x-text="value"></span>
    </label>
  </fieldset>

  <p x-text="currentVariant.price"></p>
  <button @click="addToCart(currentVariant.id)">
    加入购物车
  </button>
</div>
```

**3. 搜索建议**：

```html
<div x-data="searchSuggest()">
  <input x-model="query" @input.debounce.300ms="fetch">
  <ul x-show="results.length" x-transition>
    <li x-for="item in results" x-text="item.title"></li>
  </ul>
</div>

<script>
  function searchSuggest() {
    return {
      query: '',
      results: [],
      async fetch() {
        if (this.query.length < 3) return;
        const res = await fetch(`/search/suggest?q=${this.query}&resources[type]=product`);
        const data = await res.json();
        this.results = data.resources.results.products;
      },
    };
  }
</script>
```

**4. 移动端菜单**：

```html
<button @click="mobileMenu = !mobileMenu">菜单</button>

<nav x-show="mobileMenu" x-transition>
  {% for link in linklists.main-menu.links %}
    <a href="{{ link.url }}" @click="mobileMenu = false">{{ link.title }}</a>
  {% endfor %}
</nav>
```

### 4.4 与 Shopify Liquid 的职责划分

**核心原则**：Liquid 负责服务端数据，Alpine 负责客户端交互。

| 场景 | 谁负责 | 原因 |
|------|--------|------|
| 渲染产品列表 | Liquid `{% for %}` | 数据在服务端就有，不需要客户端再请求 |
| 变体切换 | Alpine | 交互密集，需要即时反馈 |
| 购物车操作 | Alpine + AJAX | 动态交互，需要跟踪客户端状态 |
| 导航菜单 | Liquid 渲染 HTML + Alpine 控制显示 | Liquid 渲染结构，Alpine 切换 `x-show` |
| 价格计算 | Liquid 初始值 + Alpine 动态更新 | 首屏 SSR 渲染 + 客户端交互 |
| 筛选/排序 | Alpine | 可选：服务端为首屏，Alpine 做即时筛选 |

**数据传递方式**：

```liquid
<!-- 将服务端数据注入 Alpine 组件 -->
<div x-data='productData({{ product | json }})'>
  <h1 x-text="product.title"></h1>
</div>

<script>
  function productData(initialProduct) {
    return {
      product: initialProduct,
      selectedVariant: initialProduct.variants[0],
      // ...
    };
  }
</script>
```

### 4.5 Alpine Store 与事件系统

**全局 Store（跨组件共享购物车状态）**：

```javascript
// alpine:init 事件中注册全局 store
document.addEventListener("alpine:init", () => {
  Alpine.store("cart", {
    open: false,
    count: 0,
    items: [],
  });
});
```

**组件中使用**：
```html
<div x-data>
  {{ $store.cart.count }} 件商品
  <button @click="$store.cart.open = !$store.cart.open">🛒</button>
</div>
```

**$dispatch 发送事件**：
```html
<button @click="$dispatch('cart-updated', { count: 3 })">更新</button>
```

**$watch 监听**：
```html
<div x-data="{ count: 0 }" x-init="$watch('count', v => console.log(v))">
```

### 4.6 Alpine vs React vs Vue 选择

| 维度 | Alpine | React/Vue |
|------|--------|-----------|
| 体积 | ~15KB | 40-100KB+ |
| 上手难度 | 1 天 | 1-2 周 |
| 适用场景 | 页面增强（e.g. 抽屉、弹窗、表单） | 复杂 SPA 应用 |
| 构建要求 | 不需要构建（CDN 引入） | 需要构建 |
| SSR | 不依赖（Liquid 已 SSR） | 需要 Next.js/Nuxt 等框架 |
| Shopify 主题 | **最佳适配** | 过重，应在 Headless 场景使用 |

---

## 5. 现代主题开发工作流

### 5.1 Shopify CLI Theme 命令

```bash
# 初始化主题项目（基于 Dawn 主题）
shopify theme init

# 开发模式（自动代理 + 实时预览）
shopify theme dev --store=your-store.myshopify.com

# 拉取远程主题到本地
shopify theme pull --store=your-store.myshopify.com

# 推送主题
shopify theme push --store=your-store.myshopify.com

# 列出店铺中所有主题
shopify theme list --store=your-store.myshopify.com

# 删除主题
shopify theme delete --theme=theme-id
```

### 5.2 开发环境搭建

```
                      ┌── 本地浏览器（localhost:9292）
                      │       │
┌──────────────┐      │       ▼
│  Vite Dev    │      │  ┌─────────────┐
│  localhost:  │◄─────┼──│ Shopify CLI  │
│     5173     │      │  │   代理       │
│              │      │  │ (9292端口)   │
│  Tailwind CSS│      │  └──────┬──────┘
│  HMR         │      │         │
│  lint        │      │         ▼
└──────┬───────┘      │  ┌─────────────┐
       │              │  │ Shopify      │
       │ 编译产物     │  │ Cloud        │
       ▼              │  │ (在线主题)   │
  assets/             │  └─────────────┘
```

### 5.3 从 Dawn 开始 vs 从零开发

**从 Dawn 开始**（推荐新手）：
- 优点：所有 Shopify 必需功能已实现、经过可访问性认证、持续维护
- 缺点：代码量较大，定制需要理解其架构

**从零开发**（有经验后）：
- 优点：完全掌控，产物极致精简，无历史包袱
- 缺点：需要自己实现所有 Shopify 必需功能（购物车、变体选择、客户登录等）

### 5.4 CI/CD 流程

```yaml
# .github/workflows/theme-deploy.yml
name: Deploy Theme

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm

      - run: pnpm install
      - run: pnpm build

      - uses: shopify/theme-check-action@v2

      - name: Push theme
        run: shopify theme push --store=${{ secrets.SHOPIFY_STORE }}
        env:
          SHOPIFY_CLI_PARTNERS_TOKEN: ${{ secrets.SHOPIFY_CLI_PARTNERS_TOKEN }}
```

---

## 6. 本章小结

本章覆盖了用现代前端工具链提升 Shopify 主题开发效率的核心内容：

1. **Vite**：作为构建工具，负责 JS/TS/CSS 编译、HMR 热更新、生产打包优化。在 Shopify 主题中的核心价值是开发体验（HMR）和产物优化（Tree-shaking + 代码分割）
2. **Tailwind CSS**：工具类优先的 CSS 框架，解决了传统 CSS 在主题开发中的痛点（样式膨胀、命名困难、响应式样板代码）。与 Liquid 配合时需注意动态样式的边界
3. **AlpineJS**：轻量级声明式 JS 框架，适合主题中的交互增强场景（抽屉、弹窗、变体选择、搜索建议）。与 Liquid 各司其职：Liquid 管 SSR 数据，Alpine 管客户端交互
4. **工作流**：Shopify CLI Theme 命令为核心，配合 Vite dev server 实现本地开发 + HMR，通过 GitHub Actions 实现 CI/CD

下一章将进入 Shopify App 开发，学习 App 生态、OAuth 认证和 Admin API 的使用。
