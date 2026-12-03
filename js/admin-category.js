/*
 * 文件名：admin-category.js
 * 功能：后台分类管理：列表、搜索、分页、新增、编辑、删除
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const state = { page: 1, size: 8, kw: '', total: 0 };
  let currentList = [];

  function renderRows(list) {
    const tbody = document.getElementById('ly-category-tbody');
    if (!tbody) return;
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="color:#aaa;text-align:center;padding:40px">没有找到分类</td></tr>';
      return;
    }
    tbody.innerHTML = list
      .map(
        (item) => `
        <tr>
          <td>${item.id}</td>
          <td><b style="color:#333">${window.lyEscape(item.name)}</b></td>
          <td><span class="ly-cats__badge" style="display:inline-flex">${window.lyEscape(item.badge || item.name.slice(0, 1))}</span></td>
          <td>${item.goods_count} 件</td>
          <td>${item.sort}</td>
          <td style="color:#98a0ad">${window.lyFormatDate(item.created_at)}</td>
          <td>
            <div class="ly-admin-table__actions">
              <button type="button" class="ly-admin-link" data-edit="${item.id}">编辑</button>
              <button type="button" class="ly-admin-link ly-admin-link--danger" data-delete="${item.id}" data-count="${item.goods_count}">删除</button>
            </div>
          </td>
        </tr>`
      )
      .join('');
  }

  async function load() {
    const tbody = document.getElementById('ly-category-tbody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="color:#aaa;text-align:center;padding:40px">加载中...</td></tr>';
    try {
      const query = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) query.set('kw', state.kw);
      const data = await window.lyGet('/api/admin/category/list?' + query.toString());
      state.total = data.total;
      currentList = data.list;
      document.getElementById('ly-category-total').textContent = data.total;
      renderRows(data.list);
      window.lyAdminPagination(document.getElementById('ly-category-pagination'), data, (page) => {
        state.page = page;
        load();
      });
    } catch (err) {
      window.lyToast(err.message, 'error');
    }
  }

  function openForm(item) {
    const form = document.getElementById('ly-category-form');
    const title = document.getElementById('ly-category-modal-title');
    if (!form) return;
    form.reset();
    form.elements.id.value = item ? item.id : '';
    if (item) {
      form.elements.name.value = item.name;
      form.elements.badge.value = item.badge || '';
      form.elements.sort.value = item.sort;
      if (title) title.textContent = '编辑分类';
    } else {
      form.elements.sort.value = 0;
      if (title) title.textContent = '新增分类';
    }
    window.lyOpenModal('ly-category-modal');
  }

  async function save() {
    const form = document.getElementById('ly-category-form');
    if (!form) return;
    const name = form.elements.name.value.trim();
    if (!name) return window.lyToast('请填写分类名称');

    const payload = {
      name,
      badge: form.elements.badge.value.trim() || name.slice(0, 1),
      sort: Number(form.elements.sort.value) || 0,
    };
    const btn = document.getElementById('ly-save-category');
    btn.disabled = true;
    btn.textContent = '保存中...';
    try {
      if (form.elements.id.value) {
        await window.lyPut('/api/admin/category/' + form.elements.id.value, payload);
        window.lyToast('分类修改成功', 'success');
      } else {
        await window.lyPost('/api/admin/category', payload);
        window.lyToast('分类新增成功', 'success');
      }
      window.lyCloseModal('ly-category-modal');
      load();
    } catch (err) {
      window.lyToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '保存分类';
    }
  }

  async function remove(btn) {
    const id = btn.dataset.delete;
    const count = Number(btn.dataset.count) || 0;
    if (count > 0) {
      window.lyToast('该分类下还有 ' + count + ' 件商品，请先转移或删除商品');
      return;
    }
    if (!confirm('确定删除该分类吗？')) return;
    try {
      await window.lyDelete('/api/admin/category/' + id);
      window.lyToast('分类已删除', 'success');
      load();
    } catch (err) {
      window.lyToast(err.message, 'error');
    }
  }

  function init() {
    if (!window.lyRequireAdmin()) return;
    load();
    document.getElementById('ly-add-category').addEventListener('click', () => openForm(null));
    document.getElementById('ly-save-category').addEventListener('click', save);

    const kw = document.getElementById('ly-category-kw');
    kw.addEventListener('input', window.lyDebounce(() => {
      state.kw = kw.value.trim();
      state.page = 1;
      load();
    }, 320));

    document.getElementById('ly-category-tbody').addEventListener('click', (event) => {
      const edit = event.target.closest('[data-edit]');
      if (edit) {
        const item = currentList.find((row) => Number(row.id) === Number(edit.dataset.edit));
        if (item) openForm(item);
        return;
      }
      const del = event.target.closest('[data-delete]');
      if (del) remove(del);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
