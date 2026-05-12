/** Shopify REST Admin API 返回的核心类型 */

export interface ShopifyProduct {
  id: number;
  title: string;
  body_html: string | null;
  handle: string;
  product_type: string;
  vendor: string;
  tags: string;
  status: "active" | "archived" | "draft";
  published_at: string | null;
  created_at: string;
  updated_at: string;
  images: ShopifyImage[];
  variants: ShopifyVariant[];
  options: ShopifyOption[];
}

export interface ShopifyVariant {
  id: number;
  product_id: number;
  title: string;
  price: string;
  sku: string | null;
  position: number;
  inventory_item_id: number;
  inventory_quantity: number;
  compare_at_price: string | null;
  barcode: string | null;
  option1: string | null;
  option2: string | null;
  option3: string | null;
}

export interface ShopifyOption {
  name: string;
  position: number;
  values: string[];
}

export interface ShopifyImage {
  id: number;
  src: string;
  alt: string | null;
  width: number;
  height: number;
}

export interface ShopifyCollection {
  id: number;
  title: string;
  handle: string;
  body_html: string | null;
  published_at: string | null;
  collection_type: "smart" | "custom";
  rules?: CollectionRule[];
  products_count: number;
}

export interface CollectionRule {
  column: string;
  relation: string;
  condition: string;
}

export interface ShopifyOrder {
  id: number;
  name: string;
  email: string;
  created_at: string;
  financial_status: string;
  fulfillment_status: string | null;
  total_price: string;
  currency: string;
  line_items: ShopifyLineItem[];
}

export interface ShopifyLineItem {
  id: number;
  name: string;
  title: string;
  quantity: number;
  price: string;
  sku: string | null;
  product_id: number | null;
  variant_id: number | null;
}

export interface ShopifyCustomer {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  orders_count: number;
  total_spent: string;
  state: "enabled" | "disabled" | "invited" | "declined";
  created_at: string;
}

export interface ShopifyInventoryLevel {
  inventory_item_id: number;
  location_id: number;
  available: number;
}

// 命令行命令类型
export type CommandName =
  | "products"
  | "product"
  | "collections"
  | "orders"
  | "order"
  | "customers"
  | "inventory";

export interface CliCommand {
  name: CommandName;
  args: string[];
}
