/**
 * 产品评分组件 — 从 App 后端动态获取评分数据
 * 依赖：Theme App Extension network_access 和 api_access 能力
 */
(async function () {
  document.querySelectorAll("[data-product-id]").forEach(async (el) => {
    const productId = el.dataset.productId;
    if (!productId) return;

    try {
      // 调用 App 后端 API 获取评分数据
      const res = await fetch(
        `https://your-app.com/api/reviews?product_id=${productId}`
      );
      const data = await res.json();

      // 更新评分展示
      const ratingEl = el.querySelector(".star-rating");
      if (ratingEl && data.rating) {
        ratingEl.setAttribute("aria-label", `${data.rating} 星，共 ${data.count} 条评价`);
        updateStars(ratingEl, data.rating);
      }
    } catch (err) {
      console.warn(`获取产品 ${productId} 评分失败:`, err);
    }
  });

  function updateStars(wrapper: Element, rating: number) {
    const stars = wrapper.querySelectorAll(".star");
    stars.forEach((star, i) => {
      const starValue = i + 1;
      star.className = "star";
      if (rating >= starValue) {
        star.classList.add("star--full");
        star.textContent = "★";
      } else if (rating > starValue - 1) {
        star.classList.add("star--half");
        star.textContent = "★";
      } else {
        star.classList.add("star--empty");
        star.textContent = "☆";
      }
    });
  }
})();
