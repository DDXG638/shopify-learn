interface VariantOption {
  name: string;
  position: number;
  values: string[];
  selected_value: string;
}

interface ProductData {
  id: number;
  title: string;
  url: string;
  variants: VariantInfo[];
  options: VariantOption[];
  available: boolean;
  featured_image: string;
  price: number;
  compare_at_price: number | null;
}

interface VariantInfo {
  id: number;
  title: string;
  option1: string;
  option2: string | null;
  option3: string | null;
  price: number;
  available: boolean;
  compare_at_price: number | null;
  featured_image: { src: string } | null;
}

/** 变体选择器组件 — 从 DOM 中的 <script data-product-json> 读取数据 */
export function variantData() {
  const el = document.querySelector<HTMLScriptElement>("[data-product-json]");
  if (!el?.textContent) {
    console.warn("未找到产品 JSON 数据，变体选择器不启动");
    return { product: null, selected: {}, currentVariantId: 0 };
  }
  const product: ProductData = JSON.parse(el.textContent);

  if (!product.variants?.length) {
    console.warn("产品无变体数据，变体选择器不启动");
    return { product, selected: {}, currentVariantId: 0 };
  }

  const selected: Record<string, string> = {};
  (product.options || []).forEach((opt) => {
    if (opt.values?.length) {
      selected[opt.name] = opt.selected_value || opt.values[0];
    }
  });

  return {
    product,
    selected,
    currentVariantId: product.variants[0]?.id ?? 0,

    init() {
      this.updateVariant();
    },

    get currentVariant(): VariantInfo | undefined {
      if (!product?.variants || !product?.options) return undefined;
      return product.variants.find((v) =>
        product.options.every((opt) => {
          if (!opt?.position) return false;
          const key = `option${opt.position}` as
            | "option1"
            | "option2"
            | "option3";
          return v[key] === this.selected[opt.name];
        })
      );
    },

    get priceFormatted(): string {
      const v = this.currentVariant;
      if (!v) return "";
      return `¥${(v.price / 100).toFixed(2)}`;
    },

    get hasComparePrice(): boolean {
      const v = this.currentVariant;
      return !!(v?.compare_at_price && v.compare_at_price > v.price);
    },

    get comparePriceFormatted(): string {
      const v = this.currentVariant;
      if (!v?.compare_at_price) return "";
      return `¥${(v.compare_at_price / 100).toFixed(2)}`;
    },

    get discountPercent(): number {
      const v = this.currentVariant;
      if (!v?.compare_at_price) return 0;
      return Math.round((1 - v.price / v.compare_at_price) * 100);
    },

    selectOption(optionName: string, value: string) {
      this.selected[optionName] = value;
      this.updateVariant();
    },

    updateVariant() {
      const v = this.currentVariant;
      if (v) {
        this.currentVariantId = v.id;
      }
    },

    get isAvailable(): boolean {
      return this.currentVariant?.available ?? false;
    },
  };
}
