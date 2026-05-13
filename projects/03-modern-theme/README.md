# 现代 Shopify 主题

第三章实战项目：基于 **Vite + Tailwind CSS + AlpineJS** 的现代 Shopify 主题，相比第二章传统方式，核心改进：

| 维度 | 第二章（传统） | 第三章（现代） |
|------|--------------|--------------|
| CSS | 手写 500+ 行 base.css | Tailwind CSS v4 工具类，CSS 零膨胀 |
| JS | 单文件 theme.js 裸写 | TypeScript 模块化（cart/variant/search 独立） |
| 交互 | DOM 操作 + fetch | AlpineJS 声明式（x-data/x-show/x-model） |
| 构建 | 无构建 | Vite（ESBuild + HMR + Tree-shaking） |
| 开发体验 | 手动刷新 | Vite dev server 热更新 |
| 性能 | 全量 CSS/JS | PurgeCSS 按需 + 代码分割 |

## 项目结构

```
03-modern-theme/
├── src/                         # Vite 处理源文件
│   ├── main.ts                  # 入口（Alpine 注册 + 全局 Store）
│   ├── global.css               # Tailwind CSS v4（@theme 配置）
│   ├── cart.ts                  # 购物车组件（Alpine data）
│   ├── variant.ts               # 变体选择器组件
│   └── search.ts                # 搜索建议组件
├── layout/theme.liquid          # 主布局（HMR 开发/生产模式切换）
├── templates/                   # 7 个 JSON 模板
├── sections/                    # 10 个 Section（Liquid + Alpine + Tailwind）
├── snippets/                    # 5 个 Snippet
├── config/settings_schema.json  # 主题配置
├── locales/zh-CN.json          # 国际化
├── vite.config.ts               # Vite 配置（Tailwind 插件 + 多入口）
├── tsconfig.json
└── package.json
```

## Tailwind CSS v4 要点

- **零配置启动**：通过 `@tailwindcss/vite` 插件自动集成
- **CSS 内配置**：`@theme` 块定义颜色/字体/断点，无需 `tailwind.config.js`
- **自动扫描**：v4 自动检测使用的 class，无需配置 `content`
- **类名变更**：`gray` → `neutral` 色板重命名

## AlpineJS 组件一览

| 组件 | 指令 | 功能 |
|------|------|------|
| 购物车抽屉 | `x-data="cart"` | 侧边栏开关、加购、移除、刷新 |
| 变体选择器 | `x-data="variantSelector(...)"` | 选项切换、价格更新、库存检测 |
| 移动端菜单 | `x-data="mobileMenu"` | 菜单开关、transition |
| 搜索建议 | `x-data="searchSuggest"` | 防抖查询、Predictive Search API |
| 全局 Store | `Alpine.store("cart")` | 跨组件购物车状态共享 |

## 快速开始

```bash
# 安装依赖
pnpm install

# 开发模式（Vite dev server）
pnpm dev

# 主题同步（另一个终端）
shopify theme dev --store=你的店铺.myshopify.com

# 生产构建
pnpm build

# 构建后推送主题
shopify theme push --store=你的店铺.myshopify.com
```

**开发时** `layout/theme.liquid` 通过检测 `localhost` 自动切换：
- 开发模式 → 从 Vite dev server (`localhost:5173`) 加载，支持 HMR
- 生产模式 → 从构建产物 (`assets/main.js`) 加载

## 学习要点

- 理解 Vite + Tailwind CSS v4 + AlpineJS 三件套如何协同工作
- 掌握 AlpineJS 的核心指令（x-data/x-show/x-model/x-for/x-bind）
- 理解 Alpine Store 和 $dispatch 事件系统实现跨组件通信
- 区分 Liquid（SSR 数据渲染）和 Alpine（客户端交互）的职责边界
- 掌握 Vite 的 HMR 机制和多入口构建策略
