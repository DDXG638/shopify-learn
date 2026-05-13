interface SearchProduct {
  title: string;
  url: string;
  image: { src: string };
  price: string;
}

interface SuggestResponse {
  resources: {
    results: {
      products: SearchProduct[];
    };
  };
}

/** 搜索建议组件 */
export function searchData() {
  return {
    query: "",
    results: [] as SearchProduct[],
    loading: false,
    visible: false,

    /** 防抖搜索 */
    async fetch() {
      if (this.query.length < 2) {
        this.results = [];
        this.visible = false;
        return;
      }

      this.loading = true;
      try {
        const res = await fetch(
          `/search/suggest?q=${encodeURIComponent(this.query)}&resources[type]=product&resources[limit]=5`
        );
        const data: SuggestResponse = await res.json();
        this.results = data.resources.results.products;
        this.visible = this.results.length > 0;
      } catch {
        this.results = [];
      } finally {
        this.loading = false;
      }
    },

    /** 选中结果后关闭 */
    select() {
      this.visible = false;
      this.query = "";
      this.results = [];
    },

    /** 按下 Escape 关闭 */
    close() {
      this.visible = false;
    },
  };
}
