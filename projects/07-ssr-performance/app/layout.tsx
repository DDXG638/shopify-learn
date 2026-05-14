import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SSR Storefront",
  description: "第七章实战 — ISR + Streaming + Middleware 优化",
};

/** 根布局 — 预连接优化 + 安全头由 middleware 处理 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        {/* 预连接：提前建立 Shopify CDN 连接 */}
        <link rel="preconnect" href="https://cdn.shopify.com" />
        <link rel="dns-prefetch" href="https://cdn.shopify.com" />
      </head>
      <body className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
