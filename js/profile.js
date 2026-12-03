/*
 * 文件名：profile.js
 * 功能：个人中心：资料、订单、收藏、设置、模拟支付
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const FAV_KEY = 'ly_favorites';
  const PHONE_RE = /^1[3-9]\d{9}$/;
  const EMAIL_RE = /^[\w.-]+@[\w-]+(\.[\w-]+)+$/;

  let orders = [];
  let currentStatus = '';

  function getFavs() {
    try {
      const list = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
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
    const recent = document.getElementById('ly-recent-orders');
    const summary = document.getElementById('ly-order-summary');
    const list = currentStatus ? orders.filter((item) => item.status === currentStatus) : orders;

    if (summary) summary.textContent = '共 ' + list.length + ' 笔';
    if (box) {
      box.innerHTML = list.length
        ? list.map(orderCard).join('')
        : window.lyEmpty('暂无相关订单', '去挑选喜欢的商品吧');
    }
    if (recent) {
      recent.innerHTML = orders.length
        ? orders.slice(0, 3).map(orderCard).join('')
        : window.lyEmpty('还没有订单', '去首页逛逛，发现更多好物');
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
    document.querySelectorAll('[data-panel-block]').forEach((block) => {
      block.hidden = block.dataset.panelBlock !== target;
    });
    document.querySelectorAll('#ly-profile-menu [data-panel]').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.panel === target);
    });
    if (target === 'favorites') renderFavorites();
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
        document.getElementById('ly-profile-name').textContent = updated.nickname;
        document.getElementById('ly-banner-name').textContent = updated.nickname;
        window.lyToast('资料已更新', 'success');
      } catch (err) {
        window.lyToast(err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = '保存修改';
      }
    });
  }

  async function init() {
    const cached = window.lyRequireLogin();
    if (!cached) return;

    const nameEl = document.getElementById('ly-profile-name');
    if (nameEl) nameEl.textContent = cached.nickname || cached.username;
    const bannerName = document.getElementById('ly-banner-name');
    if (bannerName) bannerName.textContent = cached.nickname || cached.username;
    const usernameEl = document.getElementById('ly-profile-username');
    if (usernameEl) usernameEl.textContent = '@' + cached.username;

    try {
      const [info, orderList] = await Promise.all([
        window.lyGet('/api/user/info'),
        window.lyGet('/api/order/list'),
      ]);
      const user = info.user;
      orders = orderList;

      document.getElementById('ly-profile-name').textContent = user.nickname || user.username;
      document.getElementById('ly-banner-name').textContent = user.nickname || user.username;
      document.getElementById('ly-profile-username').textContent = '@' + user.username;
      const avatar = document.getElementById('ly-profile-avatar');
      if (avatar && user.avatar) avatar.src = user.avatar;

      document.getElementById('ly-stat-orders').innerHTML = info.stats.orderCount + ' <small>笔</small>';
      document.getElementById('ly-stat-comments').innerHTML = info.stats.commentCount + ' <small>条</small>';
      document.getElementById('ly-stat-points').innerHTML = (860 + info.stats.orderCount * 20) + ' <small>分</small>';

      window.lySetAuth(window.lyGetToken(), user);
      renderOrders();
      renderFavorites();
      bindSettings(user);
    } catch (err) {
      window.lyToast(err.message, 'error');
    }

    document.querySelectorAll('#ly-profile-menu [data-panel], [data-jump]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const name = link.dataset.panel || link.dataset.jump;
        if (!name) return;
        event.preventDefault();
        location.hash = name;
        showPanel(name);
      });
    });

    window.addEventListener('hashchange', () => showPanel(location.hash.replace('#', '')));
    showPanel((location.hash || '#overview').replace('#', ''));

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
      } catch (err) {
        window.lyToast(err.message, 'error');
        btn.disabled = false;
        btn.textContent = '去支付';
      }
    });

    const clearFavs = document.getElementById('ly-clear-favs');
    if (clearFavs) {
      clearFavs.addEventListener('click', () => {
        if (!getFavs().length) return;
        if (!confirm('确定清空收藏夹吗？')) return;
        localStorage.removeItem(FAV_KEY);
        renderFavorites();
        window.lyToast('收藏夹已清空');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
