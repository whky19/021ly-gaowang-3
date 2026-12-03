/*
 * 文件名：cart.js
 * 功能：购物车：localStorage 读写、数量增减、选中与合计、去结算
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  function render() {
    const list = window.lyGetCart();
    const box = document.getElementById('ly-cart-list');
    const summary = document.getElementById('ly-cart-summary');
    if (!box) return;

    if (!list.length) {
      box.innerHTML = `
        <div class="ly-empty" style="padding:80px 0">
          <span class="ly-empty__icon">🛒</span>
          <p>购物车还是空的</p>
          <small>去挑几件喜欢的宝贝吧</small>
          <p style="margin-top:20px"><a class="ly-btn ly-btn--primary" href="/list.html">去逛逛</a></p>
        </div>`;
      if (summary) summary.hidden = true;
      return;
    }

    if (summary) summary.hidden = false;
    box.innerHTML = list
      .map((item) => {
        const subtotal = (Number(item.price) * Number(item.quantity)).toFixed(2);
        return `
          <div class="ly-cart-row ${item.selected === false ? 'is-unselected' : ''}" data-id="${item.id}">
            <input class="ly-cart-row__check" type="checkbox" data-check ${item.selected === false ? '' : 'checked'} aria-label="选择商品">
            <a href="/detail.html?id=${item.id}"><img class="ly-cart-row__img" src="${window.lyEscape(item.cover)}" alt="${window.lyEscape(item.title)}"></a>
            <div>
              <a class="ly-cart-row__title" href="/detail.html?id=${item.id}">${window.lyEscape(item.title)}</a>
              <p class="ly-cart-row__sub">库存 ${item.stock} 件 · 七天无理由 · 满 99 包邮</p>
            </div>
            <span class="ly-cart-row__price">¥${window.lyMoney(item.price)}</span>
            <div class="ly-qty ly-qty--sm">
              <button type="button" data-minus aria-label="减少数量">−</button>
              <input type="text" value="${item.quantity}" data-qty inputmode="numeric" aria-label="数量">
              <button type="button" data-plus aria-label="增加数量">+</button>
            </div>
            <div>
              <p class="ly-cart-row__total">¥${window.lyMoney(subtotal)}</p>
              <button type="button" class="ly-cart-row__remove" data-remove>删除</button>
            </div>
          </div>`;
      })
      .join('');

    updateTotals(list);
  }

  function updateTotals(list) {
    const selected = list.filter((item) => item.selected !== false);
    const count = selected.reduce((sum, item) => sum + Number(item.quantity), 0);
    const total = selected.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

    const totalEl = document.getElementById('ly-cart-total');
    if (totalEl) totalEl.textContent = '¥' + window.lyMoney(total.toFixed(2));
    const countEl = document.getElementById('ly-selected-count');
    if (countEl) countEl.textContent = count;

    const allChecked = list.length > 0 && selected.length === list.length;
    ['ly-check-all', 'ly-check-all-bottom'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.checked = allChecked;
    });
    const tip = document.getElementById('ly-cart-tip');
    if (tip) tip.textContent = '已选 ' + count + ' 件 · 合计 ¥' + window.lyMoney(total.toFixed(2));
  }

  function mutate(id, updater) {
    const list = window.lyGetCart();
    const item = list.find((row) => Number(row.id) === Number(id));
    if (!item) return;
    updater(item, list);
    window.lySaveCart(list);
    render();
  }

  function setQuantity(id, value) {
    mutate(id, (item) => {
      const max = Math.max(1, Number(item.stock) || 20);
      const next = Math.max(1, Math.min(max, Number(value) || 1));
      if (next === Number(value) && Number(value) > max) window.lyToast('已达到库存上限');
      item.quantity = next;
    });
  }

  function setAll(checked) {
    const list = window.lyGetCart();
    list.forEach((item) => { item.selected = checked; });
    window.lySaveCart(list);
    render();
  }

  async function loadRecommend() {
    const grid = document.getElementById('ly-cart-recommend');
    if (!grid) return;
    try {
      const list = await window.lyGet('/api/goods/recommend?limit=5');
      grid.innerHTML = list.map((item, index) => window.lyRenderGoodsCard(item, index)).join('');
    } catch (err) {
      grid.innerHTML = window.lyEmpty('推荐加载失败');
    }
  }

  function init() {
    render();
    loadRecommend();

    const box = document.getElementById('ly-cart-list');
    if (box) {
      box.addEventListener('click', (event) => {
        const row = event.target.closest('[data-id]');
        if (!row) return;
        const id = Number(row.dataset.id);

        if (event.target.closest('[data-minus]')) {
          mutate(id, (item) => { item.quantity = Math.max(1, Number(item.quantity) - 1); });
          return;
        }
        if (event.target.closest('[data-plus]')) {
          mutate(id, (item) => {
            const max = Math.max(1, Number(item.stock) || 20);
            if (Number(item.quantity) >= max) {
              window.lyToast('已达到库存上限');
              return;
            }
            item.quantity = Number(item.quantity) + 1;
          });
          return;
        }
        if (event.target.closest('[data-remove]')) {
          const list = window.lyGetCart().filter((item) => Number(item.id) !== id);
          window.lySaveCart(list);
          window.lyToast('已从购物车移除');
          render();
        }
      });

      box.addEventListener('change', (event) => {
        const row = event.target.closest('[data-id]');
        if (!row) return;
        if (event.target.matches('[data-check]')) {
          mutate(Number(row.dataset.id), (item) => { item.selected = event.target.checked; });
        }
        if (event.target.matches('[data-qty]')) {
          setQuantity(Number(row.dataset.id), event.target.value);
        }
      });
    }

    ['ly-check-all', 'ly-check-all-bottom'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', () => setAll(el.checked));
    });

    const clear = document.getElementById('ly-cart-clear');
    if (clear) {
      clear.addEventListener('click', () => {
        if (!window.lyGetCart().length) return;
        if (!confirm('确定清空购物车吗？')) return;
        window.lySaveCart([]);
        render();
      });
    }

    const checkout = document.getElementById('ly-checkout');
    if (checkout) {
      checkout.addEventListener('click', () => {
        const list = window.lyGetCart();
        const selected = list.filter((item) => item.selected !== false);
        if (!selected.length) {
          window.lyToast('请先选择要结算的商品');
          return;
        }
        if (!window.lyGetToken()) {
          location.href = '/login.html?redirect=' + encodeURIComponent('/order.html');
          return;
        }
        location.href = '/order.html';
      });
    }

    window.addEventListener('storage', (event) => {
      if (event.key === 'ly_cart') render();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
