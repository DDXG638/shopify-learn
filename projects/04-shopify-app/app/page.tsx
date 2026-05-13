"use client";

import { Page, Layout, Card, Text, BlockStack } from "@shopify/polaris";

/** Dashboard 首页 — 展示已安装店铺的基础信息 */
export default function HomePage() {
  return (
    <Page title="Dashboard">
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                欢迎使用 Shopify 学习 App 🚀
              </Text>
              <Text as="p" variant="bodyMd">
                这是一个用于学习 Shopify App 开发的示例项目。
              </Text>
              <Text as="p" variant="bodyMd">
                功能包括：OAuth 认证、Admin REST/GraphQL API、Webhook 事件处理。
              </Text>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
