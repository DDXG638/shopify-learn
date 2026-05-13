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

/** 变体选择器组件 */
export function variantData(productJson: string) {
  const product: ProductData = JSON.parse(productJson);

  // 初始化选中状态：用当前选项值填充
  const selected: Record<string, string> = {};
  product.options.forEach((opt) => {
    selected[opt.name] = opt.selected_value || opt.values[0];
  });

  return {
    product,
    selected,
    currentVariantId: product.variants[0]?.id ?? 0,

    init() {
      this.updateVariant();
    },

    /** 获取当前选中的变体 */
    get currentVariant(): VariantInfo | undefined {
      return product.variants.find((v) =>
        product.options.every((opt) => {
          const key = `option${opt.position}` as "option1" | "option2" | "option3";
          return v[key] === this.selected[opt.name];
        })
      );
    },

    /** 获取当前变体价格（格式化） */
    get priceFormatted(): string {
      const v = this.currentVariant;
      if (!v) return "";
      return `¥${(v.price / 100).toFixed(2)}`;
    },

    /** 是否有原价 */
    get hasComparePrice(): boolean {
      const v = this.currentVariant;
      return !!(v?.compare_at_price && v.compare_at_price > v.price);
    },

    /** 原价格式化 */
    get comparePriceFormatted(): string {
      const v = this.currentVariant;
      if (!v?.compare_at_price) return "";
      return `¥${(v.compare_at_price / 100).toFixed(2)}`;
    },

    /** 折扣百分比 */
    get discountPercent(): number {
      const v = this.currentVariant;
      if (!v?.compare_at_price) return 0;
      return Math.round(
        (1 - v.price / v.compare_at_price) * 100
      );
    },

    /** 选择选项 */
    selectOption(optionName: string, value: string) {
      this.selected[optionName] = value;
      this.updateVariant();
    },

    /** 选项值变更时更新当前变体 */
    updateVariant() {
      const v = this.currentVariant;
      if (v) {
        this.currentVariantId = v.id;
      }
    },

    /** 当前变体是否可购买 */
    get isAvailable(): boolean {
      return this.currentVariant?.available ?? false;
    },
  };
}
