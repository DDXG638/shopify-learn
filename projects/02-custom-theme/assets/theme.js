/**
 * Shopify 学习主题 — 第二章实战
 * 核心交互：购物车抽屉、变体切换、AJAX 加购
 */
(function () {
  "use strict";

  // ===== 购物车抽屉 =====
  const cartDrawer = {
    el: document.getElementById("cart-drawer"),
    overlay: document.getElementById("cart-overlay"),

    open() {
      this.el.hidden = false;
      this.overlay.hidden = false;
      // 强制重排后添加 class 触发 CSS transition
      this.el.offsetHeight;
      this.el.classList.add("is-open");
      this.overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
    },

    close() {
      this.el.classList.remove("is-open");
      this.overlay.classList.remove("is-open");
      document.body.style.overflow = "";
    },

    toggle() {
      this.el.classList.contains("is-open") ? this.close() : this.open();
    },

    /** 获取购物车内容并刷新 HTML */
    async refresh() {
      const res = await fetch("/cart.js");
      const cart = await res.json();
      this.render(cart);
      this.updateCount(cart.item_count);
      return cart;
    },

    /** 渲染购物车商品列表 */
    render(cart) {
      const itemsEl = this.el.querySelector("[data-cart-items]");
      const footerEl = this.el.querySelector("[data-cart-footer]");

      if (cart.item_count === 0) {
        itemsEl.innerHTML = "";
        footerEl.innerHTML =
          '<p class="cart-drawer__empty">购物车是空的</p>';
        return;
      }

      itemsEl.innerHTML = cart.items
        .map(
          (item, i) => `
        <div class="cart-drawer-item" data-line="${i + 1}">
          <a href="${item.url}" class="cart-drawer-item__image">
            <img src="${item.image}" width="80" alt="${item.title}" loading="lazy">
          </a>
          <div class="cart-drawer-item__info">
            <a href="${item.url}" class="cart-drawer-item__title">${item.title}</a>
            <span class="cart-drawer-item__variant">${item.variant_title}</span>
            <div class="cart-drawer-item__bottom">
              <span>${item.quantity} &times; ${Shopify.formatMoney(item.price)}</span>
              <button class="cart-drawer-item__remove"
                      data-line="${i + 1}"
                      aria-label="移除">✕</button>
            </div>
          </div>
        </div>
      `
        )
        .join("");

      footerEl.innerHTML = `
        <div class="cart-drawer__total">
          <span>合计</span>
          <span>${Shopify.formatMoney(cart.total_price)}</span>
        </div>
        <a href="/cart" class="btn btn-outline btn-full">查看购物车</a>
        <form action="/cart" method="post" style="margin-top:0.5rem">
          <button type="submit" name="checkout" class="btn btn-primary btn-full">立即结账</button>
        </form>
      `;
    },

    updateCount(count) {
      document.querySelectorAll("[data-cart-count]").forEach((el) => {
        el.textContent = count;
      });
    },
  };

  // ===== 绑定事件 =====
  document.addEventListener("click", async (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;

    const action = target.dataset.action;

    switch (action) {
      case "toggle-cart":
        cartDrawer.toggle();
        break;

      case "close-cart":
        cartDrawer.close();
        break;

      case "add-to-cart": {
        const variantId = target.dataset.variantId;
        const qtyInput = document.querySelector(
          "[data-action='increase-qty']"
        )?.parentElement?.querySelector("input");
        const quantity = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
        await addToCart(variantId, quantity);
        cartDrawer.open();
        break;
      }

      case "buy-now": {
        const variantId = target.dataset.variantId;
        await addToCart(variantId, 1);
        window.location.href = "/checkout";
        break;
      }

      case "increase-qty": {
        const input = target.parentElement.querySelector("input");
        input.value = parseInt(input.value) + 1;
        break;
      }

      case "decrease-qty": {
        const input = target.parentElement.querySelector("input");
        const val = parseInt(input.value) - 1;
        if (val >= 1) input.value = val;
        break;
      }

      case "toggle-mobile-menu": {
        const menu = document.getElementById("mobile-menu");
        menu.hidden = !menu.hidden;
        break;
      }

      case "toggle-search": {
        const bar = document.getElementById("search-bar");
        bar.hidden = !bar.hidden;
        if (!bar.hidden) bar.querySelector("input").focus();
        break;
      }
    }
  });

  // 购物车抽屉中的移除按钮
  document.getElementById("cart-drawer").addEventListener("click", async (e) => {
    const removeBtn = e.target.closest(".cart-drawer-item__remove");
    if (!removeBtn) return;

    const line = parseInt(removeBtn.dataset.line);
    await fetch("/cart/change.js", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ line, quantity: 0 }),
    });
    await cartDrawer.refresh();
  });

  // ===== AJAX 加购 =====
  async function addToCart(variantId, quantity = 1) {
    const res = await fetch("/cart/add.js", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: variantId, quantity }),
    });
    const cart = await res.json();
    cartDrawer.render(cart);
    cartDrawer.updateCount(cart.item_count);
    return cart;
  }

  // ===== 变体选择器 =====
  document.querySelectorAll("variant-selector").forEach((selector) => {
    selector.addEventListener("change", (e) => {
      const input = e.target.closest("input[type='radio']");
      if (!input) return;
      updateVariant(selector);
    });
  });

  async function updateVariant(selector) {
    const formData = new FormData();
    selector.querySelectorAll("input:checked").forEach((input) => {
      formData.append(input.name, input.value);
    });
    const params = new URLSearchParams(formData);
    const url = `${selector.dataset.url}?${params.toString()}`;

    // 通过 Section Rendering API 获取匹配的变体信息
    try {
      const res = await fetch(`${url}.js`);
      const product = await res.json();
      const variant = product.variants.find((v) =>
        v.options.every((opt, i) => opt === [...formData.values()][i])
      );

      if (variant) {
        // 更新价格
        const priceEl = document.querySelector("[data-product-price]");
        if (priceEl) {
          priceEl.innerHTML = variant.compare_at_price
            ? `<span class="price--original">${Shopify.formatMoney(
                variant.compare_at_price
              )}</span>
               <span class="price--sale">${Shopify.formatMoney(variant.price)}</span>`
            : `<span class="price--current">${Shopify.formatMoney(variant.price)}</span>`;
        }

        // 更新加购按钮
        const buyBtn = document.querySelector("[data-action='add-to-cart']");
        if (buyBtn) {
          buyBtn.dataset.variantId = variant.id;
          buyBtn.disabled = !variant.available;
          buyBtn.textContent = variant.available ? "加入购物车" : "已售罄";
        }
      }
    } catch (err) {
      console.error("变体切换失败:", err);
    }
  }

  // ===== 集合页排序 =====
  const sortSelect = document.getElementById("sort-by");
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      const url = new URL(window.location);
      url.searchParams.set("sort_by", sortSelect.value);
      window.location = url.toString();
    });
  }

  // ===== 集合页标签筛选 =====
  const filterSelect = document.getElementById("filter-by-tag");
  if (filterSelect) {
    filterSelect.addEventListener("change", () => {
      const url = new URL(window.location);
      url.searchParams.set("filter_by", filterSelect.value);
      window.location = url.toString();
    });
  }
})();
