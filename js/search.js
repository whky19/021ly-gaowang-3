/*
 * 文件名：search.js
 * 功能：搜索结果页：关键词搜索、搜索历史、排序、分页
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const params = new URLSearchParams(location.search);
  const state = {
    q: (params.get('q') || '').trim(),
    sort: params.get('sort') || 'default',
    page: Math.max(1, Number(params.get('page')) || 1),
    size: 12,
    total: 0,
  };

  function syncUrl() {
    const query = new URLSearchParams();
    if (state.q) query.set('q', state.q);
    if (state.sort !== 'default') query.set('sort', state.sort);
    if (state.page > 1) query.set('page', state.page);
    history.replaceState(null, '', '/search.html' + (query.toString() ? '?' + query.toString() : ''));
  }

  function renderHistory() {
    const box = document.getElementById('ly-history-list');
    if (!box) return;
    const list = window.lySearchHistory();
    box.innerHTML = list.length
      ? list.map((word) => `<a href="/search.html?q=${encodeURIComponent(word)}" data-history="${window.lyEscape(word)}">${window.lyEscape(word)} <small>›</small></a>`).join('')
      : '<p style="color:#bbb;font-size:12px">暂无搜索历史</p>';
  }

  function renderPagination(pages) {
    const box = document.getElementById('ly-search-pagination');
    if (!box) return;
    if (!state.total) {
      box.innerHTML = '';
      return;
    }
    const nums = [];
    const start = Math.max(1, state.page - 2);
    const end = Math.min(pages, start + 4);
    for (let i = start; i <= end; i += 1) nums.push(i);

    box.innerHTML =
      `<button type="button" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>上一页</button>` +
      nums.map((n) => `<button type="button" data-page="${n}" class="${n === state.page ? 'is-active' : ''}">${n}</button>`).join('') +
      `<button type="button" data-page="${state.page + 1}" ${state.page >= pages ? 'disabled' : ''}>下一页</button>` +
      `<span class="ly-pagination__info">共 ${pages} 页</span>`;
  }

  async function loadResults() {
    const grid = document.getElementById('ly-search-grid');
    if (!grid) return;

    const summary = document.getElementById('ly-search-summary');
    const count = document.getElementById('ly-search-count');
    const totalText = document.getElementById('ly-search-total');

    if (!state.q) {
      if (summary) summary.textContent = '输入关键词，发现更多好物';
      if (count) count.textContent = '0';
      if (totalText) totalText.textContent = '';
      grid.innerHTML = window.lyEmpty('开始你的搜索', '试试上方热门搜索，或输入商品名称');
      renderPagination(0);
      return;
    }

    if (summary) summary.textContent = '“' + state.q + '” 的搜索结果';
    document.title = state.q + ' - 搜索结果 - 淘宝商城';
    grid.innerHTML = window.lySkeleton(8);

    try {
      const query = new URLSearchParams({
        kw: state.q,
        page: state.page,
        size: state.size,
        sort: state.sort,
      });
      const data = await window.lyGet('/api/goods/search?' + query.toString());
      state.total = data.total;
      if (count) count.textContent = data.total;
      if (totalText) totalText.textContent = '第 ' + data.page + ' / ' + Math.max(1, Math.ceil(data.total / state.size)) + ' 页';

      grid.innerHTML = data.list.length
        ? data.list.map((item, index) => window.lyRenderGoodsCard(item, index)).join('')
        : window.lyEmpty('没有找到“' + state.q + '”相关商品', '换个关键词，或去 AI 导购描述你的需求');
      renderPagination(Math.max(1, Math.ceil(data.total / state.size)));
    } catch (err) {
      grid.innerHTML = window.lyEmpty('搜索失败', err.message);
      window.lyToast(err.message, 'error');
    }
  }

  function submitSearch(keyword, resetPage) {
    state.q = String(keyword || '').trim();
    if (resetPage) state.page = 1;
    syncUrl();
    if (state.q) window.lyPushSearchHistory(state.q);
    renderHistory();
    const input = document.querySelector('[data-search-form] input[name="q"]');
    if (input) input.value = state.q;
    loadResults();
  }

  function init() {
    if (state.q) window.lyPushSearchHistory(state.q);
    renderHistory();

    document.querySelectorAll('[data-hot], [data-history]').forEach((item) => {
      item.addEventListener('click', (event) => {
        event.preventDefault();
        submitSearch(item.dataset.hot || item.dataset.history, true);
      });
    });

    const clear = document.getElementById('ly-clear-history');
    if (clear) {
      clear.addEventListener('click', () => {
        localStorage.removeItem('ly_search_history');
        renderHistory();
        window.lyToast('搜索历史已清空');
      });
    }

    const sorts = document.getElementById('ly-search-sorts');
    if (sorts) {
      sorts.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-sort]');
        if (!btn) return;
        state.sort = btn.dataset.sort;
        state.page = 1;
        sorts.querySelectorAll('button').forEach((item) => item.classList.remove('is-active'));
        btn.classList.add('is-active');
        syncUrl();
        loadResults();
      });
    }

    const pagination = document.getElementById('ly-search-pagination');
    if (pagination) {
      pagination.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        state.page = Number(btn.dataset.page);
        syncUrl();
        loadResults();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // 顶部搜索框在本页提交时走无刷新逻辑
    const headerForm = document.querySelector('[data-search-form]');
    if (headerForm) {
      headerForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = headerForm.querySelector('input[name="q"]');
        submitSearch(input ? input.value : '', true);
      });
    }

    loadResults();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

