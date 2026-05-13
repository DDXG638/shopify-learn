import type { Metadata } from "next";
import "@shopify/polaris/build/esm/styles.css";
import { AppProvider } from "@/components/AppProvider";

export const metadata: Metadata = {
  title: "Shopify 学习 App",
  description: "第四章实战 — Shopify App 开发",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
