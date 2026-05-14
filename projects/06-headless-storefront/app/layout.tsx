import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Headless Storefront",
  description: "基于 Next.js + Storefront API 的无头电商",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
