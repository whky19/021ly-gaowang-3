/*
 * 文件名：admin-user.js
 * 功能：后台用户管理：列表、搜索、角色筛选、分页、新增、编辑、删除
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const state = { page: 1, size: 8, kw: '', role: '', total: 0 };
  let currentList = [];

  function renderRows(list) {
    const tbody = document.getElementById('ly-user-tbody');
    if (!tbody) return;
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="8" style="color:#aaa;text-align:center;padding:40px">没有找到用户</td></tr>';
      return;
    }
    tbody.innerHTML = list
      .map(
        (item) => `
        <tr>
          <td>
            <div class="ly-admin-table__goods">
              <img src="${window.lyEscape(item.avatar || '/images/avatar/avatar-2.jpg')}" alt="${window.lyEscape(item.nickname || item.username)}" style="border-radius:50%">
              <div>
                <p>${window.lyEscape(item.nickname || item.username)}</p>
                <small style="color:#aab2bf">@${window.lyEscape(item.username)}</small>
              </div>
            </div>
          </td>
          <td>${window.lyEscape(item.phone || '—')}</td>
          <td>${window.lyEscape(item.email || '—')}</td>
          <td>${item.role === 'admin' ? '<span class="ly-tag">管理员</span>' : '<span class="ly-tag ly-tag--gray">普通用户</span>'}</td>
          <td>${item.status ? '<span class="ly-tag ly-tag--green">正常</span>' : '<span class="ly-tag ly-tag--gray">已禁用</span>'}</td>
          <td>${item.order_count}</td>
          <td style="color:#98a0ad">${window.lyFormatDate(item.created_at)}</td>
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
    const tbody = document.getElementById('ly-user-tbody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="8" style="color:#aaa;text-align:center;padding:40px">加载中...</td></tr>';
    try {
      const query = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) query.set('kw', state.kw);
      if (state.role) query.set('role', state.role);
      const data = await window.lyGet('/api/admin/user/list?' + query.toString());
      state.total = data.total;
      currentList = data.list;
      document.getElementById('ly-user-total').textContent = data.total;
      renderRows(data.list);
      window.lyAdminPagination(document.getElementById('ly-user-pagination'), data, (page) => {
        state.page = page;
        load();
      });
    } catch (err) {
      window.lyToast(err.message, 'error');
    }
  }

  function openForm(item) {
    const form = document.getElementById('ly-user-form');
    const title = document.getElementById('ly-user-modal-title');
    if (!form) return;
    form.reset();
    form.elements.id.value = item ? item.id : '';
    const isEdit = Boolean(item);
    form.elements.username.disabled = isEdit;
    form.elements.password.disabled = isEdit;
    if (title) title.textContent = isEdit ? '编辑用户' : '新增用户';

    if (item) {
      form.elements.username.value = item.username;
      form.elements.nickname.value = item.nickname || '';
      form.elements.phone.value = item.phone || '';
      form.elements.email.value = item.email || '';
      form.elements.role.value = item.role;
      form.elements.status.value = String(item.status);
    } else {
      form.elements.username.value = '';
      form.elements.password.value = 'ly123456';
      form.elements.role.value = 'user';
      form.elements.status.value = '1';
    }
    window.lyOpenModal('ly-user-modal');
  }

  async function save() {
    const form = document.getElementById('ly-user-form');
    if (!form) return;
    const el = form.elements;
    if (!el.id.value) {
      if (!/^[a-zA-Z0-9_]{4,16}$/.test(el.username.value.trim())) {
        return window.lyToast('用户名须为 4—16 位字母、数字或下划线');
      }
      if (!/^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/.test(el.password.value)) {
        return window.lyToast('密码须为 6—20 位且包含字母与数字');
      }
    }
    if (el.phone.value && !/^1[3-9]\d{9}$/.test(el.phone.value.trim())) {
      return window.lyToast('请输入正确的手机号');
    }

    const payload = {
      nickname: el.nickname.value.trim(),
      phone: el.phone.value.trim(),
      email: el.email.value.trim(),
      role: el.role.value,
      status: Number(el.status.value),
    };
    const btn = document.getElementById('ly-save-user');
    btn.disabled = true;
    btn.textContent = '保存中...';
    try {
      if (el.id.value) {
        await window.lyPut('/api/admin/user/' + el.id.value, payload);
        window.lyToast('用户信息已更新', 'success');
      } else {
        await window.lyPost('/api/admin/user', Object.assign(payload, {
          username: el.username.value.trim(),
          password: el.password.value,
        }));
        window.lyToast('用户新增成功', 'success');
      }
      window.lyCloseModal('ly-user-modal');
      load();
    } catch (err) {
      window.lyToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '保存用户';
    }
  }

  async function remove(id) {
    const item = currentList.find((row) => Number(row.id) === Number(id));
    if (!item) return;
    if (!confirm('确定删除用户「' + (item.nickname || item.username) + '」吗？关联订单与评价将一并清理。')) return;
    try {
      await window.lyDelete('/api/admin/user/' + id);
      window.lyToast('用户已删除', 'success');
      if (currentList.length === 1 && state.page > 1) state.page -= 1;
      load();
    } catch (err) {
      window.lyToast(err.message, 'error');
    }
  }

  function init() {
    if (!window.lyRequireAdmin()) return;
    load();
    document.getElementById('ly-add-user').addEventListener('click', () => openForm(null));
    document.getElementById('ly-save-user').addEventListener('click', save);

    const kw = document.getElementById('ly-user-kw');
    kw.addEventListener('input', window.lyDebounce(() => {
      state.kw = kw.value.trim();
      state.page = 1;
      load();
    }, 320));

    document.getElementById('ly-user-role').addEventListener('change', (event) => {
      state.role = event.target.value;
      state.page = 1;
      load();
    });

    document.getElementById('ly-user-tbody').addEventListener('click', (event) => {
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
