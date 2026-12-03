/*
 * 文件名：admin-goods.js
 * 功能：后台商品管理：列表、搜索、筛选、分页、新增、编辑、删除
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const state = { page: 1, size: 8, kw: '', categoryId: '', status: '', total: 0 };
  let categories = [];
  let currentList = [];

  function fillCategories() {
    const filter = document.getElementById('ly-goods-category');
    const formSel = document.getElementById('ly-form-category');
    const options = categories.map((item) => `<option value="${item.id}">${window.lyEscape(item.name)}</option>`).join('');
    if (filter) filter.innerHTML = '<option value="">全部分类</option>' + options;
    if (formSel) formSel.innerHTML = options;
  }

  function renderRows(list) {
    const tbody = document.getElementById('ly-goods-tbody');
    if (!tbody) return;
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="8" style="color:#aaa;text-align:center;padding:40px">没有找到商品</td></tr>';
      return;
    }
    tbody.innerHTML = list
      .map(
        (item) => `
        <tr>
          <td>
            <div class="ly-admin-table__goods">
              <img src="${window.lyEscape(item.cover)}" alt="${window.lyEscape(item.title)}">
              <div>
                <p>${window.lyEscape(item.title)}</p>
                <small style="color:#aab2bf">ID ${item.id} · ${window.lyEscape(item.tag || '无标签')}</small>
              </div>
            </div>
          </td>
          <td>${window.lyEscape(item.category_name)}</td>
          <td><b style="color:#ff4400">¥${window.lyMoney(item.price)}</b></td>
          <td>${item.stock}</td>
          <td>${item.sales}</td>
          <td><span class="${window.lyAdminStatusTag(String(item.status))}">${item.status ? '上架中' : '已下架'}</span></td>
          <td>${item.is_recommend ? '<span class="ly-tag">推荐</span>' : '<span style="color:#ccd">—</span>'}</td>
          <td>
            <div class="ly-admin-table__actions">
              <button type="button" class="ly-admin-link" data-edit="${item.id}">编辑</button>
              <button type="button" class="ly-admin-link ly-admin-link--danger" data-delete="${item.id}">删除</button>
            </div>
          </td>
        </tr>`
      )
      .join('');
  }

  async function load() {
    const tbody = document.getElementById('ly-goods-tbody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="8" style="color:#aaa;text-align:center;padding:40px">加载中...</td></tr>';
    try {
      const query = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) query.set('kw', state.kw);
      if (state.categoryId) query.set('categoryId', state.categoryId);
      if (state.status !== '') query.set('status', state.status);
      const data = await window.lyGet('/api/admin/goods/list?' + query.toString());
      state.total = data.total;
      currentList = data.list;
      document.getElementById('ly-goods-total').textContent = data.total;
      renderRows(data.list);
      window.lyAdminPagination(document.getElementById('ly-goods-pagination'), data, (page) => {
        state.page = page;
        load();
      });
    } catch (err) {
      window.lyToast(err.message, 'error');
    }
  }

  function openForm(item) {
    const form = document.getElementById('ly-goods-form');
    const title = document.getElementById('ly-goods-modal-title');
    if (!form) return;
    form.reset();
    form.elements.id.value = item ? item.id : '';
    if (title) title.textContent = item ? '编辑商品' : '新增商品';

    if (item) {
      form.elements.title.value = item.title;
      form.elements.subtitle.value = item.subtitle || '';
      form.elements.categoryId.value = item.category_id;
      form.elements.tag.value = item.tag || '';
      form.elements.price.value = item.price;
      form.elements.originalPrice.value = item.original_price || '';
      form.elements.stock.value = item.stock;
      form.elements.sales.value = item.sales;
      form.elements.cover.value = item.cover || '';
      form.elements.images.value = (item.images || []).join('\n');
      form.elements.detail.value = item.detail || '';
      form.elements.status.value = String(item.status);
      form.elements.isRecommend.checked = Boolean(item.is_recommend);
    } else {
      form.elements.categoryId.value = categories.length ? categories[0].id : '';
      form.elements.cover.value = '/images/goods/g01-1.jpg';
      form.elements.images.value = '/images/goods/g01-1.jpg\n/images/goods/g01-2.jpg';
      form.elements.status.value = '1';
      form.elements.isRecommend.checked = false;
    }
    window.lyOpenModal('ly-goods-modal');
  }

  async function save() {
    const form = document.getElementById('ly-goods-form');
    if (!form) return;
    const el = form.elements;
    if (!el.title.value.trim()) return window.lyToast('请填写商品标题');
    if (!el.categoryId.value) return window.lyToast('请选择商品分类');
    if (!(Number(el.price.value) > 0)) return window.lyToast('商品价格必须大于 0');

    const payload = {
      title: el.title.value.trim(),
      subtitle: el.subtitle.value.trim(),
      categoryId: Number(el.categoryId.value),
      tag: el.tag.value.trim(),
      price: Number(el.price.value),
      originalPrice: el.originalPrice.value ? Number(el.originalPrice.value) : null,
      stock: Number(el.stock.value) || 0,
      sales: Number(el.sales.value) || 0,
      cover: el.cover.value.trim(),
      images: el.images.value,
      detail: el.detail.value,
      status: Number(el.status.value),
      isRecommend: el.isRecommend.checked ? 1 : 0,
    };

    const btn = document.getElementById('ly-save-goods');
    btn.disabled = true;
    btn.textContent = '保存中...';
    try {
      if (el.id.value) {
        await window.lyPut('/api/admin/goods/' + el.id.value, payload);
        window.lyToast('商品修改成功', 'success');
      } else {
        await window.lyPost('/api/admin/goods', payload);
        window.lyToast('商品新增成功', 'success');
      }
      window.lyCloseModal('ly-goods-modal');
      load();
    } catch (err) {
      window.lyToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '保存商品';
    }
  }

  async function remove(id) {
    const item = currentList.find((row) => Number(row.id) === Number(id));
    if (!item) return;
    if (!confirm('确定删除「' + item.title + '」吗？关联订单与评价将一并清理。')) return;
    try {
      await window.lyDelete('/api/admin/goods/' + id);
      window.lyToast('商品已删除', 'success');
      if (currentList.length === 1 && state.page > 1) state.page -= 1;
      load();
    } catch (err) {
      window.lyToast(err.message, 'error');
    }
  }

  async function init() {
    if (!window.lyRequireAdmin()) return;
    try {
      categories = await window.lyGet('/api/category/list');
      fillCategories();
    } catch (err) {
      window.lyToast(err.message, 'error');
    }

    load();

    document.getElementById('ly-add-goods').addEventListener('click', () => openForm(null));
    document.getElementById('ly-save-goods').addEventListener('click', save);

    const kw = document.getElementById('ly-goods-kw');
    kw.addEventListener('input', window.lyDebounce(() => {
      state.kw = kw.value.trim();
      state.page = 1;
      load();
    }, 320));

    document.getElementById('ly-goods-category').addEventListener('change', (event) => {
      state.categoryId = event.target.value;
      state.page = 1;
      load();
    });
    document.getElementById('ly-goods-status').addEventListener('change', (event) => {
      state.status = event.target.value;
      state.page = 1;
      load();
    });

    document.getElementById('ly-goods-tbody').addEventListener('click', (event) => {
      const edit = event.target.closest('[data-edit]');
      if (edit) {
        const item = currentList.find((row) => Number(row.id) === Number(edit.dataset.edit));
        if (item) openForm(item);
        return;
      }
      const del = event.target.closest('[data-delete]');
      if (del) remove(del.dataset.delete);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
