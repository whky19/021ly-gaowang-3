/*
 * 文件名：list.js
 * 功能：商品列表页：分类筛选、排序、关键词、分页
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const params = new URLSearchParams(location.search);
  const state = {
    categoryId: Number(params.get('categoryId')) || 0,
    sort: params.get('sort') || 'default',
    kw: params.get('kw') || '',
    page: Math.max(1, Number(params.get('page')) || 1),
    size: 12,
    total: 0,
  };

  let categories = [];
  let requestSeq = 0;

  function categoryName(id) {
    const found = categories.find((item) => Number(item.id) === Number(id));
    return found ? found.name : '';
  }

  function syncUrl() {
    const query = new URLSearchParams();
    if (state.categoryId) query.set('categoryId', state.categoryId);
    if (state.sort && state.sort !== 'default') query.set('sort', state.sort);
    if (state.kw) query.set('kw', state.kw);
    if (state.page > 1) query.set('page', state.page);
    const url = '/list.html' + (query.toString() ? '?' + query.toString() : '');
    history.replaceState(null, '', url);
  }

  function renderFilters() {
    const allCount = categories.reduce((sum, item) => sum + (Number(item.goods_count) || 0), 0);
    const aside = document.getElementById('ly-cat-nav');
    if (aside) {
      aside.innerHTML =
        `<a href="/list.html" data-cat="0" class="${state.categoryId === 0 ? 'is-active' : ''}">全部商品 <small>${allCount}</small></a>` +
        categories
          .map(
            (item) =>
              `<a href="/list.html?categoryId=${item.id}" data-cat="${item.id}" class="${Number(item.id) === state.categoryId ? 'is-active' : ''}">${window.lyEscape(item.name)} <small>${item.goods_count}</small></a>`
          )
          .join('');
    }

    const chips = document.getElementById('ly-filter-cats');
    if (chips) {
      chips.innerHTML =
        `<button type="button" class="ly-chip ${state.categoryId === 0 ? 'is-active' : ''}" data-cat="0">全部</button>` +
        categories
          .map(
            (item) =>
              `<button type="button" class="ly-chip ${Number(item.id) === state.categoryId ? 'is-active' : ''}" data-cat="${item.id}">${window.lyEscape(item.name)}</button>`
          )
          .join('');
    }

    const name = categoryName(state.categoryId);
    const crumb = document.getElementById('ly-crumb-current');
    if (crumb) crumb.textContent = name || '全部商品';
    document.title = (name || '全部商品') + ' - 淘宝商城';

    document.querySelectorAll('.ly-nav__links a').forEach((link) => link.classList.remove('is-active'));
    if (state.categoryId) {
      const nav = document.querySelector(`.ly-nav__links a[href="/list.html?categoryId=${state.categoryId}"]`);
      if (nav) nav.classList.add('is-active');
    }

    document.querySelectorAll('#ly-sort-tabs button').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.sort === state.sort);
    });

    const searchInput = document.querySelector('#ly-list-search input[name="kw"]');
    if (searchInput) searchInput.value = state.kw;
  }

  function renderPagination() {
    const box = document.getElementById('ly-pagination');
    if (!box) return;
    const pages = Math.max(1, Math.ceil(state.total / state.size));
    if (state.total === 0) {
      box.innerHTML = '';
      return;
    }

    const nums = [];
    const start = Math.max(1, state.page - 2);
    const end = Math.min(pages, start + 4);
    for (let i = start; i <= end; i += 1) nums.push(i);

    box.innerHTML =
      `<button type="button" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>上一页</button>` +
      (start > 1 ? `<button type="button" data-page="1">1</button>` + (start > 2 ? '<span class="ly-pagination__info">…</span>' : '') : '') +
      nums.map((n) => `<button type="button" data-page="${n}" class="${n === state.page ? 'is-active' : ''}">${n}</button>`).join('') +
      (end < pages ? (end < pages - 1 ? '<span class="ly-pagination__info">…</span>' : '') + `<button type="button" data-page="${pages}">${pages}</button>` : '') +
      `<button type="button" data-page="${state.page + 1}" ${state.page >= pages ? 'disabled' : ''}>下一页</button>` +
      `<span class="ly-pagination__info">共 ${pages} 页</span>`;
  }

  async function loadGoods() {
    const grid = document.getElementById('ly-list-grid');
    const totalEl = document.getElementById('ly-total');
    if (!grid) return;
    const seq = ++requestSeq;
    grid.innerHTML = window.lySkeleton(8);
    try {
      const query = new URLSearchParams({
        page: state.page,
        size: state.size,
        sort: state.sort,
      });
      if (state.categoryId) query.set('categoryId', state.categoryId);
      if (state.kw) query.set('kw', state.kw);
      const data = await window.lyGet('/api/goods/list?' + query.toString());
      if (seq !== requestSeq) return;

      state.total = data.total;
      if (totalEl) totalEl.textContent = data.total;
      grid.innerHTML = data.list.length
        ? data.list.map((item, index) => window.lyRenderGoodsCard(item, index)).join('')
        : window.lyEmpty('没有找到符合条件的商品', '换个分类或关键词试试');
      renderPagination();
    } catch (err) {
      if (seq !== requestSeq) return;
      grid.innerHTML = window.lyEmpty('商品加载失败', err.message);
      window.lyToast(err.message, 'error');
    }
  }

  function applyFilter(patch, resetPage) {
    Object.assign(state, patch);
    if (resetPage) state.page = 1;
    syncUrl();
    renderFilters();
    loadGoods();
  }

  async function init() {
    try {
      categories = await window.lyGet('/api/category/list');
    } catch (err) {
      categories = [];
    }
    renderFilters();
    loadGoods();

    const aside = document.getElementById('ly-cat-nav');
    if (aside) {
      aside.addEventListener('click', (event) => {
        const link = event.target.closest('[data-cat]');
        if (!link) return;
        event.preventDefault();
        applyFilter({ categoryId: Number(link.dataset.cat) }, true);
      });
    }

    const chips = document.getElementById('ly-filter-cats');
    if (chips) {
      chips.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-cat]');
        if (!btn) return;
        applyFilter({ categoryId: Number(btn.dataset.cat) }, true);
      });
    }

    const sorts = document.getElementById('ly-sort-tabs');
    if (sorts) {
      sorts.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-sort]');
        if (!btn) return;
        applyFilter({ sort: btn.dataset.sort }, true);
      });
    }

    const search = document.getElementById('ly-list-search');
    if (search) {
      search.addEventListener('submit', (event) => {
        event.preventDefault();
        const kw = new FormData(search).get('kw') || '';
        applyFilter({ kw: String(kw).trim() }, true);
      });
    }

    const pagination = document.getElementById('ly-pagination');
    if (pagination) {
      pagination.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        const page = Number(btn.dataset.page);
        if (!page || page === state.page) return;
        applyFilter({ page }, false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
