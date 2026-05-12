# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个 **Shopify 跨境电商开发学习项目**，目标是帮助一名有多年经验的前端开发工程师快速补齐 Shopify 生态和跨境电商业务的技术知识，具备独立承担 Shopify 项目的开发能力。

学习路线覆盖两家跨境电商公司的核心岗位要求，从 Shopify 基础到无头架构、从主题开发到 App 扩展、从前端性能优化到跨境合规，层层递进。

## 目录结构

```text
shopify-learn/
├── CLAUDE.md                  # 项目学习计划（本文件）
├── docs/                      # 理论知识文档
│   └── job-description.md     # 职位需求分析
├── theory/                    # 各章节理论笔记
│   ├── 01-shopify-fundamentals/
│   ├── 02-theme-development/
│   ├── 03-modern-theme-tooling/
│   ├── 04-app-development/
│   ├── 05-app-extensions/
│   ├── 06-headless-commerce/
│   ├── 07-ssr-architecture/
│   ├── 08-cross-border/
│   ├── 09-integration/
│   ├── 10-serverless-devops/
│   └── 11-performance-compliance/
└── projects/                  # 实战项目代码
```

---

## 学习章节

### 第一章：Shopify 平台基础

**学习目标**：理解 Shopify 平台架构、核心概念、后台操作，建立对跨境电商业务的基本认知。

**理论知识**：

- **Shopify 平台概览**
  - Shopify 是什么：SaaS 电商平台 vs 自建商城 vs 无头电商
  - Shopify 产品矩阵：Shopify Plus、Shopify POS、Shopify Markets、Shopify Payments
  - 定价体系：Basic / Shopify / Advanced / Plus 各版本差异
  - Shopify 在全球电商市场的地位和份额

- **核心概念**
  - Product（产品）与 Variant（变体）的数据模型
  - Collection（集合）：手动集合 vs 智能集合
  - Order（订单）生命周期：创建 → 支付 → 履约 → 退款
  - Customer（客户）数据模型与 Customer Segment
  - Inventory（库存）与 Location（位置）管理
  - 多店铺（Multi-store）概念与 Shopify Organization

- **Shopify Admin 后台**
  - Admin Dashboard 功能模块概览
  - 产品管理：创建产品、编辑变体、设置价格、SKU 管理
  - 订单处理流程：查看、编辑、退款、归档
  - 折扣（Discount）类型：折扣码 vs 自动折扣
  - Analytics 分析报表：销售报告、客户报告、行为报告
  - Settings 设置：店铺基础设置、支付、发货、税费、语言

- **跨境电商基础**
  - D2C（Direct-to-Consumer）与 B2B 电商模式区别
  - 跨境 vs 本土电商的业务差异
  - 多语言、多货币、多市场的概念
  - 跨境物流模式：直邮、海外仓、FBA 对比
  - 跨境支付：支付网关、汇率、结算周期
  - 国际税务基础：关税、增值税（VAT）、销售税（Sales Tax）

---

### 第二章：Shopify 主题开发（Liquid 基础）

**学习目标**：掌握 Shopify 主题开发的核心技术——Liquid 模板语言，能独立开发自定义 Shopify 主题。

**理论知识**：

- **Shopify 主题体系**
  - 主题架构：Layout / Template / Section / Snippet / Asset 目录结构
  - 主题渲染流程：URL → JSON Template → Liquid → HTML 的完整渲染链
  - Online Store 2.0 新特性：JSON Templates、Sections Everywhere、App Blocks
  - 主题 vs 无头模式的选择依据
  - Theme Kit vs Shopify CLI 开发工具对比

- **Liquid 模板语言**
  - 基本语法：对象 `{{ }}`、标签 `{% %}`、过滤器 `|`
  - 数据类型：String、Number、Boolean、Array、Object、nil
  - 流程控制：if/else、case/when、for/else、cycle、tablerow
  - 变量：assign、capture、increment/decrement
  - 过滤器（Filters）：字符串处理、数学运算、日期格式化、数组操作、URL 处理
  - 常用对象：product、collection、cart、customer、page、blog、article
  - Theme Settings（settings_schema.json）：定义主题可配置项

- **主题结构详解**
  - Layout 层：theme.liquid、password.liquid、gift_card.liquid
  - Template 层：product.json、collection.json、index.json、cart.json、page.json
  - Section 层：可复用区块、预设（presets）、静态 vs 动态 section
  - Snippet 层：可复用组件片段
  - Asset 层：CSS、JS、图片、字体等静态资源
  - Config 层：settings_schema.json、settings_data.json

- **Shopify AJAX API**
  - Cart API：/cart/add.js、/cart/update.js、/cart/change.js、/cart/clear.js
  - Product API：/products/{handle}.js
  - Section Rendering API：动态加载 section HTML
  - Predictive Search API：搜索建议

- **主题最佳实践**
  - 可访问性（Accessibility）要求
  - 性能：图片懒加载、CSS/JS 最小化、关键渲染路径优化
  - 响应式设计：移动优先策略
  - 主题国际化：多语言支持方案
  - 主题发布流程与版本管理

---

### 第三章：现代主题开发工具链

**学习目标**：掌握现代化 Shopify 主题开发工具栈，能用 Vite + Tailwind + AlpineJS 高效开发主题。

**理论知识**：

- **Vite 构建工具**
  - Vite 核心原理：ESBuild 预构建 + ES Module 开发 + Rollup 生产打包
  - Vite vs Webpack 在 Shopify 主题中的选型
  - 配置 Shopify 主题的 Vite 开发环境：代理、HMR、打包策略
  - 资源处理：CSS、图片、字体、SVG 的导入和优化
  - 环境变量与多环境构建

- **Tailwind CSS**
  - 工具类优先（Utility-First）的设计哲学
  - 核心概念：Responsive、State Variants、Dark Mode
  - 主题定制：tailwind.config.js 配置、自定义 design tokens
  - 与 Shopify 主题集成：避免与店铺后台样式冲突
  - 性能：PurgeCSS / JIT 模式减小 CSS 体积
  - 常用组件模式：商品卡片、导航栏、footer、表单

- **AlpineJS**
  - 声明式响应框架：x-data、x-bind、x-on、x-model、x-show、x-if、x-for
  - 与 Shopify Liquid 的配合：何时用 Liquid 处理数据、何时用 Alpine 处理交互
  - 组件模式：Dropdown、Modal、Tabs、Accordion、Cart Drawer
  - 与 Shopify AJAX API 集成：购物车交互、变体切换

- **现代主题开发工作流**
  - Shopify CLI Theme 命令：dev、pull、push、list、delete
  - GitHub Integration：主题版本管理与团队协作
  - 从 Dawn 主题开始定制 vs 从零开发的选择
  - 前端性能监控：Core Web Vitals 在电商场景中的优化
  - 开发到部署的完整 CI/CD 流程

---

### 第四章：Shopify App 开发

**学习目标**：掌握 Shopify App 开发全流程，能开发 Custom App 和 Public App，理解 OAuth 认证与 API 权限体系。

**理论知识**：

- **Shopify App 生态**
  - App 类型：Public App、Custom App、Sales Channel App
  - App 在 Shopify 后台的安装、配置与权限流程
  - Shopify App Store 审核标准与发布要求
  - App 收费模式：免费、一次性付费、订阅制、用量计费

- **OAuth 认证与授权**
  - Shopify OAuth 2.0 流程：授权码模式（Authorization Code Grant）
  - Session Token 机制：Shopify App Bridge 中的身份验证
  - API 访问模式：REST Admin API 认证方式 vs GraphQL Admin API 认证方式
  - 权限范围（Scopes）：Read/Write 权限的细粒度控制
  - Webhook 验证：HMAC 签名校验保证回调安全

- **Shopify Admin API**
  - REST Admin API vs GraphQL Admin API 的选型与对比
  - REST Admin API：资源端点、分页、限流（Leaky Bucket）、版本管理
  - GraphQL Admin API：Query/Mutation 语法、字段选择、批量操作、成本计算
  - 核心资源 CRUD：Product、Variant、Collection、Order、Customer、Inventory、Fulfillment
  - Shopify API Versioning：季度版本更新策略与迁移

- **App 架构设计**
  - 嵌入式 App（Embedded App） vs 独立 App
  - Shopify App Bridge：在 Admin 中嵌入 App UI
  - Polaris 设计系统：React 组件库的使用
  - Session 管理：存储与刷新 access token
  - Webhook 设计与事件驱动架构
  - 数据同步策略：增量同步、全量同步、实时同步

- **后端技术选型**
  - Node.js (Express/Koa) + PostgreSQL/MongoDB
  - Next.js App Router 全栈方案
  - Serverless（AWS Lambda / Cloudflare Workers）方案
  - 消息队列与后台任务处理

---

### 第五章：Shopify App 扩展

**学习目标**：掌握 Shopify 最新的 App 扩展能力，包括 Checkout UI Extension 和 Customer Account Extension 的开发。

**理论知识**：

- **Shopify Extensions 体系**
  - App Extensions 概念：将 App 功能注入 Shopify 核心界面
  - 扩展类型总览：Theme App Extensions、Checkout UI Extensions、Customer Account UI Extensions、Admin UI Extensions、Flow Extensions
  - UI Extensions 的技术基础：Web Worker 沙箱环境
  - 扩展配置与管理：shopify.app.toml、TOML 配置规范

- **Checkout UI Extensions**
  - Checkout 自定义能力：在结账流程中插入自定义 UI
  - 可扩展位置（Extension Points）：商品信息前后、支付方式前后、发货方式前后、感谢页面
  - UI 组件库：React 组件在 Checkout 中的限制与可用组件
  - API 能力：读取订单信息、操作购物车、应用折扣
  - 结账品牌定制：Checkout Branding API 与 checkout.liquid 的废弃
  - 发布与版本管理：草稿 → 发布 → 更新流程

- **Customer Account UI Extensions**
  - Customer Account（新客户账户）功能概览
  - 扩展位置：订单详情页、账户首页、侧边导航
  - 客户数据访问与编辑能力
  - 与前端的交互：App Bridge 中的 Customer Account API

- **Theme App Extensions**
  - 与普通 App 的区别：通过 App Block/App Embed 注入主题
  - App Block：可在 Theme Editor 中拖拽的区块
  - App Embed：全局注入到 head/body 的脚本
  - 资产（Assets）：JS、CSS、图片等静态资源
  - 最佳实践：最小化性能影响、避免 DOM 污染

- **其他扩展**
  - Shopify Flow：自动化工作流引擎概念
  - Shopify Functions：后端逻辑自定义（替代 Shopify Scripts）
  - Admin UI Extensions：扩展 Admin 后台界面
  - POS UI Extensions：线下零售场景

---

### 第六章：Shopify 无头电商（Headless Commerce）

**学习目标**：掌握 Shopify Headless 架构，能用 Storefront API + 现代前端框架构建自定义商城前端。

**理论知识**：

- **Headless 架构概念**
  - 什么是 Headless Commerce：前后端分离的电商架构
  - Headless vs 传统 Shopify 主题的对比：优势与劣势
  - Shopify Headless 技术栈全景：Storefront API、Hydrogen、Oxygen
  - Headless 适用场景：复杂交互、多平台统一、性能极致要求
  - 谁适合/不适合用 Headless

- **Storefront API**
  - Storefront API vs Admin API 的区别
  - GraphQL Storefront API 核心能力：产品查询、集合查询、购物车、Checkout
  - Cart API（Storefront 侧）：创建购物车、添加商品、更新数量、应用折扣
  - 客户认证：Customer Access Token 登录/注册流程
  - 多语言多货币的 Storefront 支持
  - API 限流与缓存策略
  - Headless 环境下的 SEO 方案

- **Shopify Hydrogen**
  - Hydrogen 框架定位：基于 Remix 的 Shopify 无头框架
  - Hydrogen 项目结构：routes、components、hooks、lib
  - 内置组件与 Hooks：useShop、useCart、useProduct、useCollection
  - Storefront Client 配置与使用
  - Oxygen 部署平台：边缘渲染与全球 CDN
  - Hydrogen 与 Next.js App Router 的整合

- **自定义前端方案**
  - Next.js App Router + Storefront API 架构设计
  - 数据获取策略：Server Components 中的 SSR 数据流
  - 购物车系统设计：客户端购物车 vs 服务端购物车
  - 国际域名与路由策略（/en-us、/zh-tw）
  - 静态生成（ISR）与动态渲染的平衡
  - Headless CMS 集成（如 Sanity、Contentful）与 Shopify 的协同

---

### 第七章：SSR 服务端渲染架构

**学习目标**：深入理解 SSR 原理并在电商场景中实践，掌握 Next.js/Nuxt.js 在跨境电商中的架构设计。

**理论知识**：

- **SSR 核心原理**
  - 渲染模式演进：CSR → SSR → SSG → ISR → Streaming SSR → PPR
  - Next.js App Router 的渲染策略：Server Components、Client Components、Server Actions
  - React Server Components（RSC）原理与限制
  - Nuxt.js 的渲染模式：Universal Rendering、Hybrid Rendering
  - SSR 性能指标：TTFB、FCP、LCP、TTI 在 SSR 中的优化

- **SSR 电商架构设计**
  - 电商 SSR 项目的前端架构分层
  - 数据流设计：从 Shopify API → SSR → Hydration → 客户端交互
  - 缓存策略：CDN 缓存、API 响应缓存、组件级缓存
  - SEO 优化：动态 Meta Tags、结构化数据（JSON-LD）、Sitemap 生成
  - 错误边界与降级策略：API 失败时的页面渲染

- **SSR 与 Shopify Headless 的融合**
  - Next.js + Storefront API 的生产级架构
  - 增量静态再生成（ISR）在商品详情页的应用
  - Streaming SSR 对商品列表页的优化
  - React Query / SWR 在客户端的水合与缓存管理

- **Node.js 服务端能力**
  - Express 中间件设计：路由、鉴权、日志、错误处理
  - API 聚合层（BFF）：为前端定制的数据接口
  - GraphQL Gateway：多后端服务的统一 GraphQL 层
  - 请求限流、并发控制与超时处理
  - 日志与监控：结构化日志、APM 集成、Sentry 错误追踪

- **Nuxt.js 方案（可选）**
  - Nuxt 3 核心特性：Auto Imports、File-based Routing、Nitro Server
  - 与 Shopify 集成的方式
  - Vue 生态中的电商组件方案（Storefront UI）

---

### 第八章：跨境电商全链路

**学习目标**：理解跨境电商完整业务流程，掌握多语言、多货币、跨境支付、物流适配的前端技术方案。

**理论知识**：

- **多语言（i18n）**
  - 前端国际化方案：next-intl、react-i18next、vue-i18n
  - Shopify 的多语言机制：Shopify Markets 语言设置 vs 自定义方案
  - 翻译管理：翻译文件组织、翻译平台（Lokalise/Crowdin）集成
  - RTL（阿拉伯语等）布局适配
  - 语言检测与切换：URL 策略（/en-us/...）vs Cookie 策略 vs Accept-Language
  - 日期、时间、数字、货币、单位的本地化

- **多货币（Multi-Currency）**
  - Shopify Payments 多货币能力：Shopify Markets 自动转换
  - 前端货币切换：格式、精度、符号、汇率展示
  - 价格四舍五入规则与展示策略
  - 加密货币或本地支付方式价格适配

- **跨境支付**
  - 国际支付网关对比：Stripe、PayPal、Adyen、Klarna、Afterpay
  - 各地区主流支付方式：信用卡、iDEAL、Sofort、支付宝、微信支付
  - 支付流程前端集成：PCI DSS 合规下的前端实现
  - Shopify Payments 的地域限制与替代方案
  - 结账页面的本地化体验设计

- **物流与配送**
  - 国际物流模式：直邮（DDP/DDU）、海外仓、虚拟仓
  - Shopify Shipping 的能力边界
  - 前端物流展示：运费计算、物流追踪、时效预估
  - 地址格式国际化：各国地址字段差异与表单设计
  - 关税与税费的透明化展示（Duties & Taxes at Checkout）

- **跨境电商用户体验**
  - 地域识别与自动适配：IP 检测、浏览器语言
  - 跨境场景的 UX 设计：信任信号、价格透明、时效可见
  - A/B 测试在跨市场的实践
  - 海外用户行为差异与适配

---

### 第九章：企业系统集成

**学习目标**：掌握 Shopify 与 ERP、CRM、POS 等企业系统的集成方案，理解中间件架构设计。

**理论知识**：

- **集成架构概述**
  - 电商中台架构：订单、商品、库存、客户数据的流转
  - 集成模式：API 直连、中间件/ESB、事件驱动（Webhook）
  - 数据同步策略：实时同步 vs 近实时同步 vs 批量同步
  - 数据一致性：分布式事务、补偿机制、幂等性设计

- **ERP 集成**
  - 常见跨境电商 ERP：Netsuite / SAP / Microsoft Dynamics / 聚水潭 / 领星
  - 核心同步数据：订单、库存、商品、履约状态
  - 订单流转：Shopify 订单 → ERP 处理 → 物流回传
  - 库存同步：实时库存更新、多仓库存分配
  - 财务对账：金额精度、币种换算、退款处理

- **CRM 与营销工具**
  - 主流 CRM：Klaviyo、Omnisend、Mailchimp
  - 客户数据平台（CDP）：Segment、RudderStack
  - 邮件营销：自动化流程、触发器、模板
  - 客户分群与个性化推荐

- **POS 系统集成**
  - Shopify POS 的线上线下一体化
  - 第三方 POS 集成场景
  - 库存统一管理

- **中间件开发**
  - Node.js 作为集成中间件的角色
  - 消息队列选型：Bull/BullMQ (Redis)、RabbitMQ、AWS SQS
  - 定时任务与数据同步（Cron / Bull Repeatable Jobs）
  - 错误重试与死信队列
  - 数据转换与映射（Field Mapping）

---

### 第十章：Serverless 与 DevOps

**学习目标**：掌握 Serverless 架构在 Shopify 生态中的应用，熟悉 AWS/Cloudflare/Vercel 等运维平台。

**理论知识**：

- **Serverless 基础**
  - Serverless 概念：FaaS（Function as a Service） vs BaaS
  - 主要平台对比：AWS Lambda、Cloudflare Workers、Vercel Edge Functions
  - 冷启动问题：原因、影响与优化策略
  - Serverless 适用场景 vs 不适用场景

- **AWS 服务**
  - Lambda：函数开发、部署、环境变量、IAM 角色
  - API Gateway：REST API 与 HTTP API 的区别
  - DynamoDB：NoSQL 表设计、GSI/LSI 索引
  - S3 + CloudFront：静态资源托管与 CDN
  - SQS / SNS：消息队列与通知服务
  - EventBridge：事件总线与规则引擎
  - 基础监控：CloudWatch Logs、Metrics、Alarms

- **Cloudflare 生态**
  - Workers：边缘计算与 Shopify App 后端
  - KV / D1 / R2：边缘存储方案
  - Pages：前端项目部署
  - Zaraz：第三方脚本管理（电商性能优化利器）

- **Vercel**
  - Vercel 部署模型：Serverless Functions、Edge Functions、Edge Middleware
  - 与 Next.js 的深度集成
  - 环境变量管理和多环境部署
  - Analytics 与 Speed Insights

- **CI/CD 实践**
  - GitHub Actions：自动化构建、测试、部署流程
  - Shopify CLI 在 CI/CD 中的使用（Theme CI）
  - 蓝绿部署与灰度发布
  - 基础设施即代码（Terraform / Pulumi / SST）

---

### 第十一章：性能优化与跨境合规

**学习目标**：系统掌握电商前端性能优化体系与跨境电商合规要求。

**理论知识**：

- **性能优化体系**
  - Core Web Vitals 深度解析：LCP、FID/INP、CLS
  - 电商场景性能优化地图
  - 图片优化：WebP/AVIF、响应式图片、CDN 图片处理
  - 资源加载优化：代码分割、Tree Shaking、Preload/Prefetch
  - 网络优化：HTTP/2、Early Hints、CDN 策略
  - 渲染优化：关键渲染路径、避免布局抖动、虚拟滚动
  - 字体优化：font-display、子集化、本地托管 vs Google Fonts
  - 第三方脚本治理（电商性能杀手）

- **GDPR 合规**
  - GDPR 核心要求：数据收集同意、被遗忘权、数据可携带权
  - Cookie Consent Banner 实现：OneTrust、Cookiebot 对比
  - 用户数据传输限制：欧盟数据不出境的合规方案
  - 隐私政策与数据处理的透明化

- **PCI DSS 合规**
  - PCI DSS 4.0 核心要求概述
  - Shopify 对 PCI DSS 的覆盖范围：Shopify Payments 自动合规
  - 使用第三方支付网关时的 PCI 责任
  - SAQ A / SAQ A-EP 的区别与选择
  - 前端安全：避免在自己服务器处理卡号

- **其他跨境合规**
  - CCPA/CPRA（加州消费者隐私法）
  - 电子隐私指令（ePrivacy Directive / Cookie Law）
  - ADA / WCAG 无障碍合规
  - 价格显示法规（单价展示、含税价格）
  - 退货政策法规要求

---

## 学习路线图

```text
第一章（基础） ──► 第二章（主题+后端） ──► 第三章（现代工具链）
                                            │
                                            ▼
第四章（App开发） ──► 第五章（App扩展） ──► 第六章（无头电商）
                                            │
                                            ▼
第七章（SSR架构） ──► 第八章（跨境全链路） ──► 第九章（系统集成）
                                            │
                                            ▼
第十章（Serverless/DevOps） ◄── 第十一章（性能+合规）
```

前六章对应 **公司二** 的核心技术要求（主题+App），第六到八章覆盖 **公司一** 的核心要求（无头+SSR+跨境），第九到十一章为两家公司的加分项和进阶内容。

## 技术栈总览

| 层级       | 技术                                                   |
| ---------- | ------------------------------------------------------ |
| 前端框架   | React (Next.js)、Vue (Nuxt.js)、AlpineJS               |
| Shopify 模板 | Liquid、JSON Templates                               |
| CSS        | Tailwind CSS、Polaris                                  |
| 构建工具   | Vite、Webpack、Shopify CLI                             |
| 后端       | Node.js、Express、Next.js App Router                   |
| API        | REST Admin API、GraphQL Admin API、Storefront API     |
| 认证       | OAuth 2.0、Session Token、Shopify App Bridge           |
| 部署       | Vercel、AWS Lambda、Cloudflare Workers、Oxygen        |
| 数据库     | PostgreSQL、DynamoDB、Redis                            |
| 企业集成   | ERP (Netsuite/SAP)、CRM (Klaviyo)、消息队列           |

---

## 实战项目开发规范

所有实战项目（`projects/` 目录下）遵循以下规范：

### 语言

优先使用 **TypeScript**。所有 `.js`/`.jsx` 文件应使用 `.ts`/`.tsx`，并开启严格模式（`strict: true`）。

### 框架选型

涉及前端框架选型时（React vs Vue），**优先使用 React**：
- React 项目使用 Next.js App Router 作为全栈方案
- 状态管理优先使用 React Query（TanStack Query）处理服务端状态，Zustand 处理客户端状态
- UI 组件库使用 Shopify Polaris（App 场景）或 Tailwind CSS + shadcn/ui（Headless 场景）

### 包管理

使用 **pnpm** 作为包管理器。

### 代码规范

- ESLint + Prettier 统一代码风格
- 组件文件使用 PascalCase（如 `ProductCard.tsx`）
- 工具函数使用 camelCase（如 `formatPrice.ts`）
- 每个文件只导出一个主要组件/函数

### Git 提交规范

每个改动都需要 git 提交，提交信息遵循**语义化提交规范（Conventional Commits）**：

| 类型     | 说明                         |
| -------- | ---------------------------- |
| feat     | 新功能                       |
| fix      | 修复 bug                     |
| docs     | 文档变更                     |
| style    | 代码格式（不影响功能）       |
| refactor | 重构（既非新功能也非 bug 修复）|
| perf     | 性能优化                     |
| test     | 测试相关                     |
| chore    | 构建过程或辅助工具变更       |
| ci       | CI 配置变更                  |

提交信息格式：

```text
<type>(<scope>): <subject>

[body]

[footer]
```

示例：

```text
feat(theme): 添加首页新品推荐 section

- 支持从 collection 筛选新品
- 支持配置展示商品数量
```

```text
fix(cart): 修复购物车多货币下金额计算错误
```

```text
docs: 补充第五章 App Extensions 理论笔记
```
