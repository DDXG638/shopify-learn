import "./global.css";
import Alpine from "alpinejs";
import { cartData } from "./cart";
import { variantData } from "./variant";
import { searchData } from "./search";

// 初始化全局 Store
document.addEventListener("alpine:init", () => {
  Alpine.store("cart", {
    open: false,
    count: 0,
    items: [] as CartItem[],
    total: 0,
  });
});

// 注册组件
Alpine.data("cart", cartData);
Alpine.data("variantSelector", variantData);
Alpine.data("searchSuggest", searchData);
Alpine.data("mobileMenu", () => ({
  open: false,
  toggle() {
    this.open = !this.open;
  },
}));

// 挂载到 window，Liquid 模板中的内联 Alpine 代码需要
(window as any).Alpine = Alpine;

// 启动 Alpine
Alpine.start();

// 类型
export interface CartItem {
  id: number;
  title: string;
  image: string;
  variant_title: string;
  quantity: number;
  price: number;
  line: number;
}

export interface CartStore {
  open: boolean;
  count: number;
  items: CartItem[];
  total: number;
  addItem: (variantId: number, quantity?: number) => Promise<void>;
  buyNow: (variantId: number) => Promise<void>;
}
