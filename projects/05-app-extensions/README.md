# Shopify App 扩展

第五章实战项目：三种 Shopify App Extension 的完整开发示例。

## 项目结构

```
05-app-extensions/
├── shopify.app.toml                           # App 扩展声明（4 个扩展）
├── extensions/
│   ├── theme-app-extension/                   # Theme App Extension
│   │   ├── shopify.extension.toml            # 扩展能力声明
│   │   ├── blocks/
│   │   │   ├── product-badge.liquid          # App Block — 产品徽章
│   │   │   ├── star-rating.liquid            # App Block — 产品评分
│   │   │   └── global-script.liquid          # App Embed — 全局追踪脚本
│   │   ├── snippets/
│   │   │   └── star-rating.liquid            # 评分星星 UI 片段
│   │   ├── assets/
│   │   │   ├── star-rating.js                # 评分 JS（API 调用）
│   │   │   └── star-rating.css               # 评分 CSS
│   │   └── locales/
│   │       └── zh-CN.json                    # 中文国际化
│   ├── checkout-ui-extension/                # Checkout UI Extension
│   │   ├── shopify.extension.toml            # 位置声明
│   │   └── src/
│   │       └── index.tsx                     # 购物车商品一览组件
│   └── admin-ui-extension/                   # Admin UI Extension
│       ├── shopify.extension.toml
│       └── src/
│           └── index.tsx                     # 产品管理面板组件
├── package.json
└── README.md
```

## 三种扩展对比

| 维度 | Theme App Extension | Checkout UI Extension | Admin UI Extension |
|------|-------------------|----------------------|-------------------|
| 运行位置 | 店铺前台（Theme） | 结账流程 | Admin 后台 |
| 开发语言 | Liquid + JS + CSS | React (沙箱) | React (沙箱) |
| 配置方式 | Schema JSON | TOML targeting | TOML targeting |
| 数据获取 | Liquid 全局对象 | Extension API Hooks | Extension API + App Proxy |
| 商家可控性 | 拖拽/禁用 Block | 不可移除 | 不可移除 |

## Theme App Extension 详解

### App Block（product-badge）
- 商家在 Theme Editor 中拖拽到产品页
- 自动检测产品标签（new/sale/bestseller）显示对应徽章
- 13 个可配置项：颜色、字号、间距、文字等

### App Block（star-rating）
- 支持产品页和集合页
- 静态 Liquid 渲染初始评分 + JS 动态获取真实数据
- 渐进增强：无 JS 也能看到默认评分

### App Embed（global-script）
- App 安装后自动注入到所有页面 `<head>`
- 用途：追踪脚本、全局通知栏、聊天插件
- 商家可在 Theme Editor → App Embeds 中禁用

## Checkout UI Extension 详解

- 使用 `@shopify/ui-extensions-react/checkout` 的 React 组件
- 通过 `useCartLines()` / `useCurrency()` / `useShippingAddress()` 读取结账数据
- 运行在 Web Worker 沙箱，不能直接 DOM 操作
- Extension Point `purchase.checkout.block.render` 在结账页显示

## Admin UI Extension 详解

- 使用 `@shopify/ui-extensions-react/admin` 的 React 组件
- 在产品详情页显示 ERP 同步状态
- 提供手动触发同步的按钮（调用 App 后端 API）

## 学习要点

- 理解 App Block vs App Embed 的使用场景和开发差异
- 掌握 Theme App Extension 的 Schema 配置和 Liquid 渲染
- 理解 UI Extensions 的沙箱限制和 Extension API 的使用
- 了解 Checkout UI Extension 的 Hook 和组件体系
- 理解三种扩展如何与第四章的 App 后端配合工作
