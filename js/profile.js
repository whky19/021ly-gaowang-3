/*
 * 文件名：profile.js
 * 功能：我的淘宝：订单概览、收藏 / 足迹 / 购物车卡片、常买常逛、猜你喜欢、设置
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-07
 */
(function () {
  'use strict';

  const FAV_KEY = 'ly_favorites';
  const HISTORY_KEY = 'ly_history';
  const PHONE_RE = /^1[3-9]\d{9}$/;
  const EMAIL_RE = /^[\w.-]+@[\w-]+(\.[\w-]+)+$/;
  const ORDER_STATUS = ['待付款', '待发货', '待收货', '已完成', '已取消'];

  let orders = [];
  let currentStatus = '';

  function getList(key) {
    try {
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function getFavs() {
    return getList(FAV_KEY);
  }

  function getHistory() {
    return getList(HISTORY_KEY);
  }

  function statusClass(status) {
    if (status === '已完成') return 'ly-tag--green';
    if (status === '待付款') return '';
    if (status === '已取消') return 'ly-tag--gray';
    return 'ly-tag--blue';
  }

  function orderCard(order) {
    return `
      <div class="ly-order-card">
        <div class="ly-order-card__head">
          <span>订单号 LY${String(order.id).padStart(6, '0')} · ${window.lyFormatDate(order.created_at)}</span>
          <span class="ly-tag ${statusClass(order.status)}">${window.lyEscape(order.status)}</span>
        </div>
        <div class="ly-order-card__body">
          <a href="/detail.html?id=${order.goods_id}"><img class="ly-order-card__img" src="${window.lyEscape(order.goods_cover)}" alt="${window.lyEscape(order.goods_title)}"></a>
          <div class="ly-order-card__title">
            <a href="/detail.html?id=${order.goods_id}">${window.lyEscape(order.goods_title)}</a>
            <p style="color:#bbb;font-size:11px;margin-top:4px">数量 × ${order.quantity}</p>
          </div>
          <div style="text-align:right">
            <p class="ly-order-card__total">¥${window.lyMoney(order.total)}</p>
            ${order.status === '待付款' ? `<button class="ly-btn ly-btn--primary ly-btn--sm" type="button" data-pay="${order.id}" style="margin-top:6px">去支付</button>` : ''}
          </div>
        </div>
      </div>`;
  }

  function renderOrders() {
    const box = document.getElementById('ly-order-list');
    const summary = document.getElementById('ly-order-summary');
    const list = currentStatus ? orders.filter((item) => item.status === currentStatus) : orders;

    if (summary) summary.textContent = '共 ' + list.length + ' 笔';
    if (box) {
      box.innerHTML = list.length
        ? list.map(orderCard).join('')
        : window.lyEmpty('暂无相关订单', '去挑选喜欢的商品吧');
    }
  }

  function thumbsHtml(list) {
    return list
      .slice(0, 2)
      .map(
        (item) => `
        <a class="mytb-thumb" href="/detail.html?id=${item.id}" title="${window.lyEscape(item.title || '')}">
          <img src="${window.lyEscape(item.cover)}" alt="${window.lyEscape(item.title || '商品')}">
          <b>¥${window.lyMoney(item.price)}</b>
        </a>`
      )
      .join('');
  }

  function renderOverview() {
    // 订单状态数量
    document.querySelectorAll('[data-order-count]').forEach((el) => {
      const status = el.dataset.orderCount;
      el.textContent = orders.filter((order) => order.status === status).length;
    });

    // 收藏卡片
    const favs = getFavs();
    const favBox = document.getElementById('mytb-fav-thumbs');
    const favCount = document.getElementById('mytb-fav-count');
    if (favBox) {
      favBox.innerHTML = favs.length ? thumbsHtml(favs) : '<span class="mytb-mini-empty">暂无收藏</span>';
    }
    if (favCount) favCount.textContent = favs.length;

    // 足迹卡片
    const history = getHistory();
    const historyBox = document.getElementById('mytb-history-thumbs');
    if (historyBox) {
      historyBox.innerHTML = history.length ? thumbsHtml(history) : '<span class="mytb-mini-empty">暂无浏览</span>';
    }

    // 购物车卡片
    const cart = window.lyGetCart();
    const cartBox = document.getElementById('mytb-cart-body');
    if (cartBox && cart.length) {
      const count = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
      cartBox.innerHTML = `
        <div class="mytb-cart-thumbs">${thumbsHtml(cart)}</div>
        <p>已加入 ${count} 件商品</p>
        <a class="ly-btn ly-btn--ghost ly-btn--sm" href="/cart.html">去购物车</a>`;
    }
  }

  function renderFavorites() {
    const grid = document.getElementById('ly-fav-grid');
    if (!grid) return;
    const list = getFavs();
    grid.innerHTML = list.length
      ? list
          .map((item, index) =>
            window.lyRenderGoodsCard(
              {
                id: item.id,
                title: item.title,
                price: item.price,
                cover: item.cover,
                stock: 99,
                sales: item.sales || 0,
                subtitle: item.category_name || '',
                original_price: item.original_price || null,
              },
              index
            )
          )
          .join('')
      : window.lyEmpty('还没有收藏商品', '在商品详情页点击“收藏”即可加入收藏夹');
    const stat = document.getElementById('ly-stat-favs');
    if (stat) stat.innerHTML = list.length + ' <small>件</small>';
  }

  function showPanel(name) {
    const target = ['overview', 'orders', 'favorites', 'settings'].includes(name) ? name : 'overview';
    const overview = document.getElementById('ly-overview');
    if (overview) overview.hidden = target !== 'overview';
    document.querySelectorAll('[data-panel-block]').forEach((block) => {
      block.hidden = block.dataset.panelBlock !== target;
    });
    document.querySelectorAll('#ly-profile-menu [data-panel]').forEach((link) => {
      link.classList.remove('is-active');
    });
    document.querySelectorAll('.mytb-menu__parent').forEach((parent) => {
      parent.classList.remove('is-active');
    });
    if (target === 'orders') {
      const orderParent = document.querySelector('.mytb-menu__group .mytb-menu__parent');
      if (orderParent) orderParent.classList.add('is-active');
    } else {
      const direct = document.querySelector('#ly-profile-menu > a[data-panel="' + target + '"]');
      if (direct) direct.classList.add('is-active');
    }
    if (target === 'favorites') renderFavorites();
    if (target === 'orders') renderOrders();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function bindSettings(user) {
    const form = document.getElementById('ly-settings-form');
    if (!form) return;
    form.querySelector('[name="nickname"]').value = user.nickname || '';
    form.querySelector('[name="phone"]').value = user.phone || '';
    form.querySelector('[name="email"]').value = user.email || '';

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const nickname = form.querySelector('[name="nickname"]').value.trim();
      const phone = form.querySelector('[name="phone"]').value.trim();
      const email = form.querySelector('[name="email"]').value.trim();
      const errors = { nickname: '', phone: '', email: '' };
      if (!nickname) errors.nickname = '昵称不能为空';
      if (phone && !PHONE_RE.test(phone)) errors.phone = '请输入正确的手机号';
      if (email && !EMAIL_RE.test(email)) errors.email = '请输入正确的邮箱';

      form.querySelectorAll('[data-error]').forEach((el) => {
        el.textContent = errors[el.dataset.error] || '';
        const input = form.querySelector(`[name="${el.dataset.error}"]`);
        if (input) input.closest('.ly-field').classList.toggle('is-error', Boolean(errors[el.dataset.error]));
      });
      if (Object.values(errors).some(Boolean)) return;

      const btn = document.getElementById('ly-save-settings');
      btn.disabled = true;
      btn.textContent = '保存中...';
      try {
        const updated = await window.lyPut('/api/user/info', { nickname, phone, email });
        window.lySetAuth(null, updated);
        window.lyUpdateAuthUI();
        const nameEl = document.getElementById('ly-profile-name');
        if (nameEl) nameEl.textContent = updated.nickname;
        window.lyToast('资料已更新', 'success');
      } catch (err) {
        window.lyToast(err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = '保存修改';
      }
    });
  }

  async function loadRecommend() {
    const strip = document.getElementById('mytb-strip');
    const guess = document.getElementById('ly-guess-grid');
    if (guess) guess.innerHTML = window.lySkeleton(8);
    try {
      const [guessList, recommend] = await Promise.all([
        window.lyGet('/api/goods/list?page=1&size=8&sort=sales'),
        window.lyGet('/api/goods/recommend?limit=8'),
      ]);

      if (guess) {
        guess.innerHTML = guessList.list.length
          ? guessList.list.map((item, index) => window.lyRenderGoodsCard(item, index)).join('')
          : window.lyEmpty('暂无推荐商品');
      }

      const stripList = (recommend && recommend.length ? recommend : guessList.list).slice(0, 8);
      if (strip) {
        strip.innerHTML = stripList
          .map(
            (item) => `
            <a class="mytb-strip__card" href="/detail.html?id=${item.id}">
              <img src="${window.lyEscape(item.cover)}" alt="${window.lyEscape(item.title)}" loading="lazy">
              <p class="mytb-strip__price"><small>¥</small>${window.lyMoney(item.price)}</p>
              <span class="mytb-strip__label">直接下单享优惠</span>
            </a>`
          )
          .join('');
      }
    } catch (err) {
      if (guess) guess.innerHTML = window.lyEmpty('推荐加载失败', err.message);
      window.lyToast(err.message, 'error');
    }
  }

  async function init() {
    const cached = window.lyRequireLogin();
    if (!cached) return;

    const nameEl = document.getElementById('ly-profile-name');
    if (nameEl) nameEl.textContent = cached.nickname || cached.username;
    const usernameEl = document.getElementById('ly-profile-username');
    if (usernameEl) usernameEl.textContent = '@' + cached.username;

    try {
      const [info, orderList] = await Promise.all([
        window.lyGet('/api/user/info'),
        window.lyGet('/api/order/list'),
      ]);
      const user = info.user;
      orders = orderList;

      if (nameEl) nameEl.textContent = user.nickname || user.username;
      if (usernameEl) usernameEl.textContent = '@' + user.username;
      const avatar = document.getElementById('ly-profile-avatar');
      if (avatar && user.avatar) avatar.src = user.avatar;

      window.lySetAuth(window.lyGetToken(), user);
      renderOrders();
      renderFavorites();
      renderOverview();
      bindSettings(user);
    } catch (err) {
      window.lyToast(err.message, 'error');
    }

    loadRecommend();

    // 左侧菜单 / 顶部入口
    document.querySelectorAll('#ly-profile-menu [data-panel], .mytb-topbar [data-panel]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const name = link.dataset.panel;
        if (!name) return;
        event.preventDefault();
        location.hash = name;
        showPanel(name);
      });
    });

    window.addEventListener('hashchange', () => showPanel(location.hash.replace('#', '')));
    showPanel((location.hash || '#overview').replace('#', ''));

    // 可展开菜单
    document.querySelectorAll('.mytb-menu__parent').forEach((parent) => {
      parent.addEventListener('click', () => {
        const group = parent.closest('.mytb-menu__group');
        if (group) group.classList.toggle('is-open');
      });
    });

    // 未开放功能提示
    document.querySelectorAll('[data-soon]').forEach((el) => {
      el.addEventListener('click', (event) => {
        event.preventDefault();
        window.lyToast((el.dataset.soon || '该功能') + '暂未开放，演示站点仅展示布局');
      });
    });

    // 订单状态入口
    document.querySelectorAll('[data-status-jump]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const status = link.dataset.statusJump;
        if (!ORDER_STATUS.includes(status)) return;
        event.preventDefault();
        currentStatus = status;
        const tabs = document.getElementById('ly-order-tabs');
        if (tabs) {
          tabs.querySelectorAll('button').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.status === status);
          });
        }
        renderOrders();
        location.hash = 'orders';
        showPanel('orders');
      });
    });

    // 订单筛选
    const tabs = document.getElementById('ly-order-tabs');
    if (tabs) {
      tabs.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-status]');
        if (!btn) return;
        currentStatus = btn.dataset.status;
        tabs.querySelectorAll('button').forEach((item) => item.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderOrders();
      });
    }

    // 模拟支付
    document.addEventListener('click', async (event) => {
      const btn = event.target.closest('[data-pay]');
      if (!btn) return;
      btn.disabled = true;
      btn.textContent = '支付中...';
      try {
        await window.lyPost('/api/order/' + btn.dataset.pay + '/pay', {});
        window.lyToast('支付成功（模拟）', 'success');
        orders = await window.lyGet('/api/order/list');
        renderOrders();
        renderOverview();
      } catch (err) {
        window.lyToast(err.message, 'error');
        btn.disabled = false;
        btn.textContent = '去支付';
      }
    });

    // 清空收藏
    const clearFavs = document.getElementById('ly-clear-favs');
    if (clearFavs) {
      clearFavs.addEventListener('click', () => {
        if (!getFavs().length) return;
        if (!confirm('确定清空收藏夹吗？')) return;
        localStorage.removeItem(FAV_KEY);
        renderFavorites();
        renderOverview();
        window.lyToast('收藏夹已清空');
      });
    }

    // 常买常逛右箭头
    const stripNext = document.querySelector('[data-strip-next]');
    const stripBox = document.getElementById('mytb-strip');
    if (stripNext && stripBox) {
      stripNext.addEventListener('click', () => {
        stripBox.scrollBy({ left: 340, behavior: 'smooth' });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

