/*
 * 文件名：detail.js
 * 功能：商品详情页：URL 传参加载、图集切换、选项卡、评价、相关推荐
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const goodsId = Number(window.lyQuery('id'));
  let goods = null;
  let quantity = 1;
  const FAV_KEY = 'ly_favorites';

  function getFavorites() {
    try {
      const list = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function updateFavoriteButton() {
    const btn = document.getElementById('ly-favorite');
    if (!btn || !goods) return;
    const active = getFavorites().some((item) => Number(item.id) === Number(goods.id));
    btn.textContent = active ? '已收藏' : '收藏';
    btn.style.color = active ? '#ff4400' : '#888';
    btn.style.borderColor = active ? '#ffb49c' : '#eee';
  }

  function toggleFavorite() {
    const list = getFavorites();
    const index = list.findIndex((item) => Number(item.id) === Number(goods.id));
    if (index >= 0) {
      list.splice(index, 1);
      window.lyToast('已取消收藏');
    } else {
      list.unshift({
        id: goods.id,
        title: goods.title,
        price: goods.price,
        cover: goods.cover,
        sales: goods.sales,
        category_name: goods.category_name,
      });
      window.lyToast('已加入收藏夹', 'success');
    }
    localStorage.setItem(FAV_KEY, JSON.stringify(list));
    updateFavoriteButton();
  }

  function renderGallery(images) {
    const main = document.getElementById('ly-main-image');
    const thumbs = document.getElementById('ly-thumbs');
    if (!main || !thumbs) return;
    const list = images && images.length ? images : [goods.cover];
    main.src = list[0];
    main.alt = goods.title;
    thumbs.innerHTML = list
      .map(
        (src, index) =>
          `<button type="button" class="ly-gallery__thumb ${index === 0 ? 'is-active' : ''}" data-src="${window.lyEscape(src)}"><img src="${window.lyEscape(src)}" alt="${window.lyEscape(goods.title)} 图 ${index + 1}"></button>`
      )
      .join('');

    thumbs.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-src]');
      if (!btn) return;
      thumbs.querySelectorAll('.ly-gallery__thumb').forEach((item) => item.classList.remove('is-active'));
      btn.classList.add('is-active');
      main.classList.add('is-fading');
      setTimeout(() => {
        main.src = btn.dataset.src;
        main.onload = () => main.classList.remove('is-fading');
        if (main.complete) main.classList.remove('is-fading');
      }, 180);
    });
  }

  function renderComments(comments, ratingAvg) {
    const box = document.getElementById('ly-comments');
    const count = document.getElementById('ly-comment-count');
    if (count) count.textContent = '(' + comments.length + ')';
    if (!box) return;
    if (!comments.length) {
      box.innerHTML = window.lyEmpty('暂无评价', '购买后即可发表你的使用感受');
      return;
    }
    const rating = document.getElementById('ly-detail-rating');
    if (rating) rating.textContent = ratingAvg;
    box.innerHTML = comments
      .map((item) => {
        const stars = '★★★★★'.slice(0, item.rating) + '☆☆☆☆☆'.slice(0, 5 - item.rating);
        return `
          <div class="ly-comment">
            <img class="ly-comment__avatar" src="${window.lyEscape(item.avatar || '/images/avatar/avatar-2.jpg')}" alt="${window.lyEscape(item.nickname)}">
            <div>
              <div class="ly-comment__head">
                <span class="ly-comment__name">${window.lyEscape(item.nickname || '匿名用户')}</span>
                <span class="ly-comment__time">${window.lyFormatDate(item.created_at)}</span>
              </div>
              <p class="ly-comment__stars">${stars}</p>
              <p class="ly-comment__text">${window.lyEscape(item.content)}</p>
            </div>
          </div>`;
      })
      .join('');
  }

  function renderSpecs() {
    const table = document.getElementById('ly-spec-table');
    if (!table) return;
    const rows = [
      ['商品编号', 'LY' + String(goods.id).padStart(5, '0')],
      ['商品分类', goods.category_name],
      ['商品售价', '¥' + window.lyMoney(goods.price)],
      ['库存数量', goods.stock + ' 件'],
      ['累计销量', goods.sales + ' 件'],
      ['上架时间', window.lyFormatDate(goods.created_at)],
      ['发货地区', '辽宁大连'],
      ['售后保障', '七天无理由退换 · 全国联保'],
    ];
    table.innerHTML = '<tbody>' + rows.map((row) => `<tr><th>${row[0]}</th><td>${window.lyEscape(row[1])}</td></tr>`).join('') + '</tbody>';
  }

  function bindActions() {
    const qtyInput = document.getElementById('ly-qty');
    const minus = document.querySelector('[data-qty-minus]');
    const plus = document.querySelector('[data-qty-plus]');

    function setQty(value) {
      const max = Math.min(Number(goods.stock) || 20, 20);
      quantity = Math.max(1, Math.min(max, Number(value) || 1));
      if (qtyInput) qtyInput.value = quantity;
    }

    if (minus) minus.addEventListener('click', () => setQty(quantity - 1));
    if (plus) plus.addEventListener('click', () => setQty(quantity + 1));
    if (qtyInput) {
      qtyInput.addEventListener('change', () => setQty(qtyInput.value));
      qtyInput.addEventListener('blur', () => setQty(qtyInput.value));
    }

    document.querySelectorAll('#ly-sku-box [data-sku-group]').forEach((group) => {
      group.addEventListener('click', (event) => {
        const btn = event.target.closest('.ly-sku__item');
        if (!btn) return;
        group.querySelectorAll('.ly-sku__item').forEach((item) => item.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });

    const addBtn = document.getElementById('ly-add-cart');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        window.lyAddCart(goods, quantity);
      });
    }

    const buyBtn = document.getElementById('ly-buy-now');
    if (buyBtn) {
      buyBtn.addEventListener('click', () => {
        window.lyAddCart(goods, quantity);
        location.href = '/order.html';
      });
    }

    const favBtn = document.getElementById('ly-favorite');
    if (favBtn) favBtn.addEventListener('click', toggleFavorite);

    const nav = document.getElementById('ly-tabs-nav');
    if (nav) {
      nav.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-tab]');
        if (!btn) return;
        nav.querySelectorAll('.ly-tabs__btn').forEach((item) => item.classList.remove('is-active'));
        btn.classList.add('is-active');
        document.querySelectorAll('.ly-tabs__panel').forEach((panel) => {
          panel.classList.toggle('is-active', panel.dataset.panel === btn.dataset.tab);
        });
      });
    }
  }

  function showError(message) {
    const title = document.getElementById('ly-detail-title');
    if (title) title.textContent = '商品没有找到';
    const sub = document.getElementById('ly-detail-sub');
    if (sub) sub.textContent = message || '该商品可能已下架，去看看其他好物吧';
    const content = document.getElementById('ly-detail-content');
    if (content) {
      content.innerHTML =
        '<div class="ly-empty"><span class="ly-empty__icon">◌</span><p>商品不存在或已下架</p><small>你可以返回列表页继续挑选</small><p style="margin-top:18px"><a class="ly-btn ly-btn--primary" href="/list.html">返回商品列表</a></p></div>';
    }
  }

  async function init() {
    if (!goodsId) {
      showError('地址中缺少商品 id，请从列表页进入');
      return;
    }
    try {
      const data = await window.lyGet('/api/goods/detail?id=' + goodsId);
      goods = data.goods;

      document.title = goods.title + ' - 淘宝商城';
      document.getElementById('ly-detail-title').textContent = goods.title;
      document.getElementById('ly-detail-sub').textContent = goods.subtitle || goods.category_name;
      document.getElementById('ly-detail-price').textContent = window.lyMoney(goods.price);
      document.getElementById('ly-detail-sales').textContent = goods.sales;
      document.getElementById('ly-detail-stock').textContent = goods.stock;
      document.getElementById('ly-detail-rating').textContent = data.ratingAvg;

      const original = document.getElementById('ly-detail-original');
      const save = document.getElementById('ly-detail-save');
      if (Number(goods.original_price) > Number(goods.price)) {
        original.textContent = '¥' + window.lyMoney(goods.original_price);
        const off = Math.round((1 - goods.price / goods.original_price) * 100);
        save.textContent = '省 ' + off + '%';
      } else {
        original.textContent = '';
        save.textContent = '';
      }

      const crumb = document.getElementById('ly-detail-crumb');
      if (crumb) crumb.textContent = goods.title;
      const catLink = document.getElementById('ly-detail-cat-link');
      if (catLink) {
        catLink.textContent = goods.category_name;
        catLink.href = '/list.html?categoryId=' + goods.category_id;
      }
      document.querySelectorAll('.ly-nav__links a').forEach((link) => link.classList.remove('is-active'));
      const navLink = document.querySelector(`.ly-nav__links a[href="/list.html?categoryId=${goods.category_id}"]`);
      if (navLink) navLink.classList.add('is-active');

      renderGallery(goods.images);
      renderSpecs();
      renderComments(data.comments, data.ratingAvg);

      // 记录浏览足迹，供「我的淘宝」的“我的足迹”卡片展示
      try {
        const historyKey = 'ly_history';
        const old = JSON.parse(localStorage.getItem(historyKey) || '[]');
        const history = (Array.isArray(old) ? old : []).filter((item) => Number(item.id) !== Number(goods.id));
        history.unshift({
          id: goods.id,
          title: goods.title,
          price: goods.price,
          cover: goods.cover,
          sales: goods.sales,
          category_name: goods.category_name,
        });
        localStorage.setItem(historyKey, JSON.stringify(history.slice(0, 8)));
      } catch (err) {
        // localStorage 不可用时忽略足迹记录，不影响详情页
      }
      updateFavoriteButton();
      bindActions();

      const content = document.getElementById('ly-detail-content');
      if (content) content.innerHTML = goods.detail || '<p>暂无详情</p>';

      const related = document.getElementById('ly-related-grid');
      if (related) {
        related.innerHTML = data.related.length
          ? data.related.map((item, index) => window.lyRenderGoodsCard(item, index)).join('')
          : window.lyEmpty('暂无相关推荐');
      }
    } catch (err) {
      showError(err.message);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

