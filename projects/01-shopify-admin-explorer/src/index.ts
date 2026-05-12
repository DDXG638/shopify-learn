import "dotenv/config";

import {
  getProducts,
  getProduct,
  getCollections,
  getSmartCollections,
  getOrders,
  getOrder,
  getCustomers,
  getInventoryLevels,
} from "./client.js";
import { parseArgs, printHelp } from "./args.js";
import { formatProductList, formatOrderList, formatCustomerList, formatCollectionList, formatOrderDetail } from "./display.js";

async function main() {
  const cmd = parseArgs();

  if (!cmd) {
    printHelp();
    return;
  }

  switch (cmd.name) {
    case "products": {
      const products = await getProducts();
      console.log(formatProductList(products));
      break;
    }
    case "product": {
      const id = parseInt(cmd.args[0]);
      if (!id) {
        console.error("用法: pnpm dev product <id>");
        process.exit(1);
      }
      const product = await getProduct(id);
      console.log(formatProductDetail(product));
      break;
    }
    case "collections": {
      const custom = await getCollections();
      const smart = await getSmartCollections();
      console.log(formatCollectionList(custom, "手动集合"));
      console.log(formatCollectionList(smart, "智能集合"));
      break;
    }
    case "orders": {
      const orders = await getOrders();
      console.log(formatOrderList(orders));
      break;
    }
    case "order": {
      const id = parseInt(cmd.args[0]);
      if (!id) {
        console.error("用法: pnpm dev order <id>");
        process.exit(1);
      }
      const order = await getOrder(id);
      console.log(formatOrderDetail(order));
      break;
    }
    case "customers": {
      const customers = await getCustomers();
      console.log(formatCustomerList(customers));
      break;
    }
    case "inventory": {
      const productId = parseInt(cmd.args[0]);
      if (!productId) {
        console.error("用法: pnpm dev inventory <product_id>");
        process.exit(1);
      }
      const product = await getProduct(productId);
      const itemIds = product.variants.map((v) => v.inventory_item_id ?? 0).filter(Boolean);
      const levels = await getInventoryLevels(itemIds);
      console.log(`\n📦 ${product.title} — 库存信息\n`);
      product.variants.forEach((v) => {
        const level = levels.find((l) => l.inventory_item_id === v.inventory_item_id);
        console.log(`  ${v.title}: ${level?.available ?? "N/A"} 件 (SKU: ${v.sku ?? "-"})`);
      });
      break;
    }
  }
}

function formatProductDetail(p: Awaited<ReturnType<typeof getProduct>>): string {
  let out = `\n📦 ${p.title}\n`;
  out += `${"─".repeat(50)}\n`;
  out += `ID: ${p.id}  |  Handle: ${p.handle}  |  状态: ${p.status}\n`;
  out += `类型: ${p.product_type || "未分类"}  |  供应商: ${p.vendor || "未指定"}\n`;
  out += `标签: ${p.tags || "无"}\n\n`;
  out += `变体 (${p.variants.length}):\n`;
  p.variants.forEach((v) => {
    out += `  - ${v.title}  |  ¥${v.price}  |  SKU: ${v.sku ?? "-"}  |  库存: ${v.inventory_quantity}\n`;
  });
  if (p.options?.length) {
    out += `\n选项:\n`;
    p.options.forEach((o) => {
      out += `  ${o.name}: ${o.values.join(", ")}\n`;
    });
  }
  return out;
}

main().catch(console.error);
