import Alpine from "alpinejs";
import type { CartItem, CartStore } from "./main";

/** 类型安全的 cart store 访问 */
function cartStore(): CartStore {
  return Alpine.store("cart") as CartStore;
}

interface CartResponse {
  item_count: number;
  items: {
    id: number;
    title: string;
    image: string;
    variant_title: string;
    quantity: number;
    price: number;
    line: number;
  }[];
  total_price: number;
}

/** 购物车抽屉组件 */
export function cartData() {
  return {
    open: false,
    items: [] as CartItem[],
    count: 0,
    total: 0,

    /** 初始化 — 获取当前购物车状态 */
    async init() {
      await this.refresh();
    },

    openDrawer() {
      // 先 display:block，然后强制重排触发 transition
      const drawer = document.getElementById("cart-drawer")!;
      const overlay = document.getElementById("cart-overlay")!;
      drawer.hidden = false;
      overlay.hidden = false;
      drawer.offsetHeight;
      this.open = true;
      document.body.style.overflow = "hidden";
    },

    closeDrawer() {
      this.open = false;
      document.body.style.overflow = "";
    },

    toggle() {
      this.open ? this.closeDrawer() : this.openDrawer();
    },

    /** 加购 */
    async addItem(variantId: number, quantity = 1) {
      const res = await fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: variantId, quantity }),
      });
      const cart: CartResponse = await res.json();
      this.updateFromResponse(cart);
      this.openDrawer();
    },

    /** 移出商品 */
    async removeItem(line: number) {
      const res = await fetch("/cart/change.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line, quantity: 0 }),
      });
      const cart: CartResponse = await res.json();
      this.updateFromResponse(cart);
    },

    /** 更新数量 */
    async updateQty(line: number, quantity: number) {
      const res = await fetch("/cart/change.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line, quantity }),
      });
      const cart: CartResponse = await res.json();
      this.updateFromResponse(cart);
    },

    /** 全量刷新 */
    async refresh() {
      const res = await fetch("/cart.js");
      const cart: CartResponse = await res.json();
      this.updateFromResponse(cart);
    },

    /** 从 API 响应更新状态 */
    updateFromResponse(cart: CartResponse) {
      this.items = cart.items;
      this.count = cart.item_count;
      this.total = cart.total_price;
      cartStore().count = cart.item_count;
    },

    /** 立即购买 */
    async buyNow(variantId: number) {
      await this.addItem(variantId, 1);
      window.location.href = "/checkout";
    },
  };
}
