/**
 * Admin UI Extension — 产品管理操作
 * 运行位置：Admin 后台产品详情页（admin.product-details.block.render）
 * 功能：展示产品的 ERP 同步状态，提供手动同步按钮
 */
import {
  reactExtension,
  BlockStack,
  Banner,
  Button,
  Text,
} from "@shopify/ui-extensions-react/admin";

export default reactExtension(
  "admin.product-details.block.render",
  () => <ProductSyncPanel />
);

function ProductSyncPanel() {
  // 模拟 ERP 同步状态（实际应从 App 后端获取）
  const syncStatus = {
    synced: true,
    lastSync: "2024-03-15 10:30:00",
    erpSku: "ERP-2024-001",
  };

  const handleSync = async () => {
    // 调用 App 后端 API 触发 ERP 同步
    try {
      const res = await fetch("/api/products/sync-to-erp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: window.location.pathname.split("/").pop() }),
      });
      if (res.ok) {
        // 成功后可刷新页面显示最新状态
        window.location.reload();
      }
    } catch (err) {
      console.error("同步失败:", err);
    }
  };

  return (
    <BlockStack spacing="loose">
      <Text size="large" emphasis="bold">
        ERP 同步状态
      </Text>

      <Banner
        tone={syncStatus.synced ? "success" : "critical"}
      >
        {syncStatus.synced
          ? `已同步 — ERP SKU: ${syncStatus.erpSku}`
          : "未同步，请手动触发同步"}
      </Banner>

      <BlockStack spacing="none">
        <Text size="small" appearance="subdued">
          上次同步时间：
        </Text>
        <Text size="small">{syncStatus.lastSync}</Text>
      </BlockStack>

      <Button kind="primary" onPress={handleSync}>
        手动同步到 ERP
      </Button>
    </BlockStack>
  );
}
