/*
 * 文件名：admin-order.js
 * 功能：后台订单管理：列表、搜索、状态筛选、分页、状态更新
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const state = { page: 1, size: 9, kw: '', status: '', total: 0 };
  const STATUS = ['待付款', '待发货', '待收货', '已完成', '已取消'];

  function renderRows(list) {
    const tbody = document.getElementById('ly-order-tbody');
    if (!tbody) return;
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="8" style="color:#aaa;text-align:center;padding:40px">没有找到订单</td></tr>';
      return;
    }
    tbody.innerHTML = list
      .map(
        (item) => `
        <tr>
          <td><b>LY${String(item.id).padStart(6, '0')}</b></td>
          <td>
            <div class="ly-admin-table__goods">
              <img src="${window.lyEscape(item.goods_cover)}" alt="${window.lyEscape(item.goods_title)}">
              <p>${window.lyEscape(item.goods_title)}</p>
            </div>
          </td>
          <td>${window.lyEscape(item.nickname || item.username)}</td>
          <td>× ${item.quantity}</td>
          <td><b style="color:#ff4400">¥${window.lyMoney(item.total)}</b></td>
          <td>
            <select class="ly-admin-select" data-status-select="${item.id}" style="height:30px;font-size:11px">
              ${STATUS.map((status) => `<option value="${status}" ${status === item.status ? 'selected' : ''}>${status}</option>`).join('')}
            </select>
          </td>
          <td style="max-width:260px;color:#7d8592;font-size:11px">${window.lyEscape(item.address || '')}</td>
          <td style="color:#98a0ad;white-space:nowrap">${window.lyFormatDate(item.created_at)}</td>
        </tr>`
      )
      .join('');
  }

  async function load() {
    const tbody = document.getElementById('ly-order-tbody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="8" style="color:#aaa;text-align:center;padding:40px">加载中...</td></tr>';
    try {
      const query = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) query.set('kw', state.kw);
      if (state.status) query.set('status', state.status);
      const data = await window.lyGet('/api/admin/order/list?' + query.toString());
      state.total = data.total;
      document.getElementById('ly-order-total').textContent = data.total;
      renderRows(data.list);
      window.lyAdminPagination(document.getElementById('ly-order-pagination'), data, (page) => {
        state.page = page;
        load();
      });
    } catch (err) {
      window.lyToast(err.message, 'error');
    }
  }

  function init() {
    if (!window.lyRequireAdmin()) return;
    load();

    const kw = document.getElementById('ly-order-kw');
    kw.addEventListener('input', window.lyDebounce(() => {
      state.kw = kw.value.trim();
      state.page = 1;
      load();
    }, 320));

    document.getElementById('ly-order-status').addEventListener('change', (event) => {
      state.status = event.target.value;
      state.page = 1;
      load();
    });

    document.getElementById('ly-order-tbody').addEventListener('change', async (event) => {
      const select = event.target.closest('[data-status-select]');
      if (!select) return;
      select.disabled = true;
      try {
        await window.lyPut('/api/admin/order/' + select.dataset.statusSelect, { status: select.value });
        window.lyToast('订单状态已更新为「' + select.value + '」', 'success');
      } catch (err) {
        window.lyToast(err.message, 'error');
      } finally {
        select.disabled = false;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
