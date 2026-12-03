/*
 * 文件名：order.js
 * 功能：订单确认：清单汇总、地址校验、提交订单、模拟支付
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const PHONE_RE = /^1[3-9]\d{9}$/;
  let items = [];
  let createdOrders = [];

  function setError(form, name, message) {
    const el = form.querySelector(`[data-error="${name}"]`);
    if (el) el.textContent = message || '';
    const input = form.querySelector(`[name="${name}"]`);
    if (input) {
      const field = input.closest('.ly-field');
      if (field) field.classList.toggle('is-error', Boolean(message));
    }
  }

  function renderSummary() {
    const box = document.getElementById('ly-order-items');
    if (!box) return;
    if (!items.length) {
      box.innerHTML = '<div class="ly-empty" style="padding:40px 0"><p>没有待结算商品</p><small>请先去购物车选择商品</small></div>';
    } else {
      box.innerHTML = items
        .map(
          (item) => `
          <div class="ly-order-summary__item">
            <img src="${window.lyEscape(item.cover)}" alt="${window.lyEscape(item.title)}">
            <p>${window.lyEscape(item.title)}<br><span style="color:#bbb">× ${item.quantity}</span></p>
            <b>¥${window.lyMoney(item.price * item.quantity)}</b>
          </div>`
        )
        .join('');
    }
    const count = items.reduce((sum, item) => sum + Number(item.quantity), 0);
    const total = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const countEl = document.getElementById('ly-order-count');
    const goodsTotal = document.getElementById('ly-order-goods-total');
    const totalEl = document.getElementById('ly-order-total');
    if (countEl) countEl.textContent = count + ' 件';
    if (goodsTotal) goodsTotal.textContent = '¥' + window.lyMoney(total.toFixed(2));
    if (totalEl) totalEl.textContent = '¥' + window.lyMoney(total.toFixed(2));
  }

  function renderSuccess() {
    const root = document.getElementById('ly-order-root');
    if (!root) return;
    const total = createdOrders.reduce((sum, item) => sum + Number(item.total), 0);
    root.innerHTML = `
      <section class="ly-order-panel">
        <div class="ly-order-success">
          <span class="ly-order-success__icon">✓</span>
          <h2>订单提交成功</h2>
          <p>订单号：${createdOrders.map((item) => 'LY' + String(item.id).padStart(6, '0')).join(' / ')}</p>
          <p>应付金额：<b class="ly-text-primary" style="font-size:22px">¥${window.lyMoney(total.toFixed(2))}</b></p>
          <p style="margin-top:10px">请在 30 分钟内完成支付，超时订单将自动取消（演示环境可点击下方按钮模拟支付）。</p>
          <div class="ly-order-success__actions">
            <button class="ly-btn ly-btn--primary" type="button" id="ly-pay-orders">立即支付（模拟）</button>
            <a class="ly-btn ly-btn--ghost" href="/profile.html">查看我的订单</a>
            <a class="ly-btn ly-btn--ghost" href="/list.html">继续购物</a>
          </div>
        </div>
      </section>`;

    const pay = document.getElementById('ly-pay-orders');
    if (pay) {
      pay.addEventListener('click', async () => {
        pay.disabled = true;
        pay.textContent = '支付中...';
        try {
          for (const order of createdOrders) {
            await window.lyPost('/api/order/' + order.id + '/pay', {});
          }
          window.lyToast('支付成功（模拟）', 'success');
          pay.textContent = '已支付';
        } catch (err) {
          window.lyToast(err.message, 'error');
          pay.disabled = false;
          pay.textContent = '重新支付';
        }
      });
    }
  }

  async function submitOrder() {
    const form = document.getElementById('ly-order-form');
    if (!form) return;
    const receiver = form.querySelector('[name="receiver"]').value.trim();
    const phone = form.querySelector('[name="phone"]').value.trim();
    const address = form.querySelector('[name="address"]').value.trim();

    setError(form, 'receiver', '');
    setError(form, 'phone', '');
    setError(form, 'address', '');

    if (!receiver) setError(form, 'receiver', '请填写收货人姓名');
    if (!PHONE_RE.test(phone)) setError(form, 'phone', '请输入正确的 11 位手机号');
    if (address.length < 5) setError(form, 'address', '请填写详细的收货地址（不少于 5 个字）');
    if (form.querySelector('.ly-field.is-error')) {
      const first = form.querySelector('.ly-field.is-error input, .ly-field.is-error textarea');
      if (first) first.focus();
      return;
    }
    if (!items.length) {
      window.lyToast('没有待结算商品');
      return;
    }

    const btn = document.getElementById('ly-submit-order');
    if (!btn) return;
    btn.disabled = true;
    btn.textContent = '提交中...';
    try {
      const data = await window.lyPost('/api/order', {
        items: items.map((item) => ({ goodsId: item.id, quantity: item.quantity })),
        receiver,
        phone,
        address,
      });
      createdOrders = data.orders;

      // 从购物车移除已下单商品
      const ids = new Set(items.map((item) => Number(item.id)));
      const cart = window.lyGetCart().filter((item) => !ids.has(Number(item.id)));
      window.lySaveCart(cart);
      renderSuccess();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      window.lyToast(err.message, 'error');
      btn.disabled = false;
      btn.textContent = '提交订单';
    }
  }

  function init() {
    const user = window.lyRequireLogin();
    if (!user) return;

    items = window.lyGetCart().filter((item) => item.selected !== false);
    renderSummary();

    const receiver = document.getElementById('ly-receiver');
    const phone = document.getElementById('ly-phone');
    if (receiver && user) receiver.value = user.nickname || user.username || '';
    if (phone && user && user.phone) phone.value = user.phone;

    // 配送 / 支付方式切换
    document.querySelectorAll('.ly-order-panel .ly-sku').forEach((group) => {
      group.addEventListener('click', (event) => {
        const btn = event.target.closest('.ly-sku__item');
        if (!btn) return;
        group.querySelectorAll('.ly-sku__item').forEach((item) => item.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });

    const submit = document.getElementById('ly-submit-order');
    if (submit) submit.addEventListener('click', submitOrder);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
