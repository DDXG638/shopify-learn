import type { Metadata } from "next";
import "../globals.css";
import { supportedLocales } from "@/lib/i18n";

export const metadata: Metadata = { title: "Cross-Border Store" };

export async function generateStaticParams() {
  return supportedLocales.map((locale) => ({ locale }));
}

export default function LocaleLayout({ children, params }: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return (
    <html lang={params.locale}>
      <head>
        <link rel="preconnect" href="https://cdn.shopify.com" />
      </head>
      <body className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
