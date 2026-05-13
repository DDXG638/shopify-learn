"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Page,
  Layout,
  Card,
  DataTable,
  Spinner,
  Banner,
} from "@shopify/polaris";

interface Product {
  id: number;
  title: string;
  handle: string;
  status: string;
}

/**
 * 产品管理页 — 展示如何用 Admin API 获取数据
 * 使用 useSearchParams 读取 shop URL 参数
 */
export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    // 从 URL 获取 shop 参数
    const params = new URLSearchParams(window.location.search);
    const shop = params.get("shop");

    if (!shop) {
      setError("缺少 shop 参数，请从 Shopify Admin 中打开 App");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/products?shop=${encodeURIComponent(shop)}&limit=20`);
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "请求失败");
      }
      const data = await res.json();
      setProducts(data.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : "获取产品列表失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <Page title="产品管理" subtitle="查看店铺产品列表（Admin REST API）">
      <Layout>
        <Layout.Section>
          {error && (
            <Banner tone="critical" onDismiss={() => setError(null)}>
              {error}
            </Banner>
          )}

          <Card>
            {loading ? (
              <div style={{ padding: 40, textAlign: "center" }}>
                <Spinner size="large" />
              </div>
            ) : (
              <DataTable
                columnContentTypes={["text", "text", "text"]}
                headings={["ID", "产品名称", "状态"]}
                rows={products.map((p) => [
                  String(p.id),
                  p.title,
                  p.status === "active" ? "上架" : p.status,
                ])}
              />
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
