import type { Metadata } from "next";
import "@shopify/polaris/build/esm/styles.css";

export const metadata: Metadata = {
  title: "Shopify 学习 App",
  description: "第四章实战 — Shopify App 开发",
};

/** 根布局：包裹所有页面，导入 Polaris 样式 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
