/*
 * 文件名：admin-common.js
 * 功能：后台公共脚本：管理员校验、侧边栏、弹窗、分页
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  function initAdmin() {
    const user = window.lyRequireAdmin();
    if (!user) return;

    document.querySelectorAll('[data-admin-name]').forEach((el) => {
      el.textContent = user.nickname || user.username;
    });
    document.querySelectorAll('[data-admin-avatar]').forEach((el) => {
      if (user.avatar) el.src = user.avatar;
    });
    document.querySelectorAll('[data-logout]').forEach((el) => {
      el.addEventListener('click', (event) => {
        event.preventDefault();
        window.lyClearAuth();
        location.href = '/admin/login.html';
      });
    });

    const path = location.pathname.replace(/\/$/, '');
    document.querySelectorAll('[data-menu]').forEach((link) => {
      link.classList.toggle('is-active', path.endsWith(link.dataset.menu));
    });
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('is-show');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const modal = id ? document.getElementById(id) : document.querySelector('.ly-modal.is-show');
    if (!modal) return;
    modal.classList.remove('is-show');
    document.body.style.overflow = '';
  }

  function bindModals() {
    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-modal-close]')) {
        event.preventDefault();
        closeModal();
      }
      const modal = event.target.closest('.ly-modal');
      if (modal && event.target === modal) closeModal(modal.id);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeModal();
    });
  }

  function pagination(container, options, onPage) {
    if (!container) return;
    const page = Number(options.page) || 1;
    const total = Number(options.total) || 0;
    const size = Number(options.size) || 10;
    const pages = Math.max(1, Math.ceil(total / size));
    if (!total) {
      container.innerHTML = '<span>共 0 条</span>';
      return;
    }
    const nums = [];
    const start = Math.max(1, Math.min(page - 2, pages - 4));
    const end = Math.min(pages, start + 4);
    for (let i = start; i <= end; i += 1) nums.push(i);

    container.innerHTML =
      `<span>共 ${total} 条 / ${pages} 页</span>` +
      `<button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>上一页</button>` +
      nums.map((n) => `<button type="button" data-page="${n}" class="${n === page ? 'is-active' : ''}">${n}</button>`).join('') +
      `<button type="button" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>下一页</button>`;

    container.querySelectorAll('[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = Number(btn.dataset.page);
        if (!next || next === page || next < 1 || next > pages) return;
        onPage(next);
      });
    });
  }

  function statusTag(status) {
    if (status === '已完成' || status === '1') return 'ly-tag ly-tag--green';
    if (status === '待付款') return 'ly-tag';
    if (status === '已取消' || status === '0') return 'ly-tag ly-tag--gray';
    return 'ly-tag ly-tag--blue';
  }

  window.lyAdminInit = initAdmin;
  window.lyOpenModal = openModal;
  window.lyCloseModal = closeModal;
  window.lyAdminPagination = pagination;
  window.lyAdminStatusTag = statusTag;

  document.addEventListener('DOMContentLoaded', function () {
    initAdmin();
    bindModals();
  });
})();
