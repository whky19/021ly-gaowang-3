/*
 * 文件名：common.js
 * 功能：全站公共脚本：接口封装、登录态、购物车、提示、页头交互
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const TOKEN_KEY = 'ly_token';
  const USER_KEY = 'ly_user';
  const CART_KEY = 'ly_cart';
  const HISTORY_KEY = 'ly_search_history';

  const isFile = location.protocol === 'file:';
  const isDevPort = location.port && location.port !== '3000';
  const devProtocol = location.protocol === 'file:' ? 'http:' : location.protocol;
  const devHost = location.hostname || 'localhost';
  const devApi = devProtocol + '//' + devHost + ':3000';
  const API_BASE = window.LY_API_BASE || (isFile || isDevPort ? devApi : '');
  const isAdminPage = location.pathname.indexOf('/admin/') !== -1;

  /* ------------------------------ 基础工具 ------------------------------ */

  function lyEscape(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function lyMoney(value) {
    const num = Number(value) || 0;
    return num.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  function lyQuery(name) {
    return new URLSearchParams(location.search).get(name) || '';
  }

  function lyDebounce(fn, wait) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait || 300);
    };
  }

  function lyFormatDate(text) {
    if (!text) return '';
    return String(text).replace('T', ' ').slice(0, 16);
  }

  function lyToast(message, type) {
    let wrap = document.querySelector('.ly-toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'ly-toast-wrap';
      document.body.appendChild(wrap);
    }
    const item = document.createElement('div');
    item.className = 'ly-toast' + (type ? ' ly-toast--' + type : '');
    item.textContent = message;
    wrap.appendChild(item);
    requestAnimationFrame(() => item.classList.add('is-show'));
    setTimeout(() => {
      item.classList.remove('is-show');
      setTimeout(() => item.remove(), 260);
    }, 2400);
  }

  /* ------------------------------ 登录态 ------------------------------ */

  function lyGetToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function lyGetUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch (err) {
      return null;
    }
  }

  function lySetAuth(token, user) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function lyClearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function lyLogout() {
    lyClearAuth();
    lyToast('已退出登录');
    setTimeout(() => {
      location.href = isAdminPage ? '/admin/login.html' : '/index.html';
    }, 350);
  }

  function lyLoginUrl() {
    return (isAdminPage ? '/admin/login.html' : '/login.html') +
      '?redirect=' + encodeURIComponent(location.pathname + location.search);
  }

  function lyRequireLogin() {
    const user = lyGetUser();
    if (!lyGetToken() || !user) {
      location.href = lyLoginUrl();
      return null;
    }
    return user;
  }

  function lyRequireAdmin() {
    const user = lyGetUser();
    if (!lyGetToken() || !user || user.role !== 'admin') {
      location.href = '/admin/login.html?redirect=' + encodeURIComponent(location.pathname);
      return null;
    }
    return user;
  }

  /* ------------------------------ 请求封装 ------------------------------ */

  async function lyApi(path, options) {
    const opts = Object.assign({ method: 'GET', headers: {} }, options || {});
    opts.headers = Object.assign({}, opts.headers);
    if (opts.body && !(opts.body instanceof FormData)) {
      opts.headers['Content-Type'] = 'application/json';
      if (typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);
    }
    const token = lyGetToken();
    if (token) opts.headers.Authorization = 'Bearer ' + token;

    let response;
    try {
      response = await fetch(API_BASE + path, opts);
    } catch (err) {
      throw { code: -1, message: '无法连接后端服务，请确认已在 backend 目录运行 npm start（3000 端口）' };
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch (err) {
      throw { code: response.status, message: '服务器返回了无法解析的数据' };
    }

    if (response.status === 401 || payload.code === 401) {
      lyClearAuth();
      if (!/login\.html$/.test(location.pathname)) {
        lyToast('登录已过期，请重新登录');
        setTimeout(() => {
          location.href = lyLoginUrl();
        }, 500);
      }
      throw { code: 401, message: payload.message || '未登录' };
    }
    if (!response.ok) throw { code: payload.code || response.status, message: payload.message || '请求失败' };
    if (payload.code !== 0) throw { code: payload.code, message: payload.message || '请求失败' };
    return payload.data;
  }

  function lyGet(path) {
    return lyApi(path);
  }
  function lyPost(path, body) {
    return lyApi(path, { method: 'POST', body });
  }
  function lyPut(path, body) {
    return lyApi(path, { method: 'PUT', body });
  }
  function lyDelete(path) {
    return lyApi(path, { method: 'DELETE' });
  }

  /* ------------------------------ 购物车 ------------------------------ */

  function lyGetCart() {
    try {
      const list = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function lySaveCart(list) {
    localStorage.setItem(CART_KEY, JSON.stringify(list));
    lyUpdateCartCount();
    document.dispatchEvent(new CustomEvent('ly:cart-change', { detail: list }));
  }

  function lyAddCart(goods, quantity) {
    const list = lyGetCart();
    const id = Number(goods.id);
    const qty = Math.max(1, Number(quantity) || 1);
    const found = list.find((item) => Number(item.id) === id);
    if (found) {
      found.quantity = Math.min(found.quantity + qty, Number(found.stock) || 99);
    } else {
      list.push({
        id,
        title: goods.title,
        price: Number(goods.price),
        cover: goods.cover,
        stock: Number(goods.stock) || 99,
        quantity: qty,
        selected: true,
      });
    }
    lySaveCart(list);
    lyToast('已加入购物车');
  }

  function lyUpdateCartCount() {
    const count = lyGetCart().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = count;
      el.classList.toggle('is-empty', count === 0);
    });
  }

  /* ------------------------------ 页头 / 页脚 ------------------------------ */

  function lyUpdateAuthUI() {
    const user = lyGetUser();
    const logged = Boolean(lyGetToken() && user);
    document.querySelectorAll('[data-auth="guest"]').forEach((el) => { el.hidden = logged; });
    document.querySelectorAll('[data-auth="user"]').forEach((el) => { el.hidden = !logged; });
    document.querySelectorAll('[data-user-name]').forEach((el) => {
      el.textContent = logged ? (user.nickname || user.username) : '';
    });
    document.querySelectorAll('[data-user-avatar]').forEach((el) => {
      if (logged && user.avatar) el.setAttribute('src', user.avatar);
    });
    lyUpdateCartCount();
  }

  function lyRenderGoodsCard(item, index) {
    const tag = item.tag
      ? `<span class="ly-card__tag">${lyEscape(item.tag)}</span>`
      : '';
    const original = Number(item.original_price) > Number(item.price)
      ? `<del class="ly-card__original">¥${lyMoney(item.original_price)}</del>`
      : '';
    return `
      <article class="ly-card" style="--i:${index || 0}">
        <a class="ly-card__media" href="/detail.html?id=${item.id}" aria-label="${lyEscape(item.title)}">
          <img src="${lyEscape(item.cover)}" alt="${lyEscape(item.title)}" loading="lazy">
          ${tag}
        </a>
        <div class="ly-card__body">
          <h3 class="ly-card__title"><a href="/detail.html?id=${item.id}">${lyEscape(item.title)}</a></h3>
          <p class="ly-card__sub">${lyEscape(item.subtitle || item.category_name || '')}</p>
          <div class="ly-card__meta">
            <span class="ly-price"><em>¥</em>${lyMoney(item.price)}</span>
            ${original}
            <span class="ly-card__sales">${Number(item.sales) || 0}人付款</span>
          </div>
          <button class="ly-card__cart" type="button" title="加入购物车"
            data-add-cart
            data-id="${item.id}"
            data-title="${lyEscape(item.title)}"
            data-price="${item.price}"
            data-cover="${lyEscape(item.cover)}"
            data-stock="${item.stock}">
            <i class="iconfont icon-gouwuche"></i>
          </button>
        </div>
      </article>`;
  }

  function lySkeleton(count) {
    let html = '';
    for (let i = 0; i < (count || 5); i += 1) {
      html += '<div class="ly-skeleton"><span class="ly-skeleton__img"></span><span class="ly-skeleton__line"></span><span class="ly-skeleton__line ly-skeleton__line--short"></span></div>';
    }
    return html;
  }

  function lyEmpty(text, sub) {
    return `<div class="ly-empty"><span class="ly-empty__icon">◌</span><p>${lyEscape(text || '暂无内容')}</p>${sub ? `<small>${lyEscape(sub)}</small>` : ''}</div>`;
  }

  function lySearchHistory() {
    try {
      const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function lyPushSearchHistory(keyword) {
    const word = String(keyword || '').trim();
    if (!word) return;
    const list = lySearchHistory().filter((item) => item !== word);
    list.unshift(word);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
  }

  function lyParseGoodsButton(btn) {
    return {
      id: Number(btn.dataset.id),
      title: btn.dataset.title,
      price: Number(btn.dataset.price),
      cover: btn.dataset.cover,
      stock: Number(btn.dataset.stock) || 99,
    };
  }

  /* ------------------------------ 初始化 ------------------------------ */

  document.addEventListener('DOMContentLoaded', function () {
    lyUpdateAuthUI();

    // 页头搜索框回填关键词
    const kwInput = document.querySelector('[data-search-form] input[name="q"]');
    if (kwInput && lyQuery('q')) kwInput.value = lyQuery('q');

    // 退出登录
    document.querySelectorAll('[data-logout]').forEach((el) => {
      el.addEventListener('click', function (event) {
        event.preventDefault();
        lyLogout();
      });
    });

    // 购物车加入（事件委托，兼容动态渲染）
    document.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-add-cart]');
      if (!btn) return;
      event.preventDefault();
      lyAddCart(lyParseGoodsButton(btn), 1);
    });

    // 返回顶部
    const backtop = document.querySelector('[data-backtop]');
    if (backtop) {
      backtop.addEventListener('click', function (event) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      window.addEventListener('scroll', function () {
        backtop.classList.toggle('is-show', window.scrollY > 420);
      }, { passive: true });
    }

    // 全站搜索表单：空关键词不跳转
    document.querySelectorAll('[data-search-form]').forEach((form) => {
      form.addEventListener('submit', function (event) {
        const input = form.querySelector('input[name="q"]');
        if (!input || !input.value.trim()) {
          event.preventDefault();
          lyToast('请输入搜索关键词');
          if (input) input.focus();
        }
      });
    });
  });

  window.lyApi = lyApi;
  window.lyGet = lyGet;
  window.lyPost = lyPost;
  window.lyPut = lyPut;
  window.lyDelete = lyDelete;
  window.lyToast = lyToast;
  window.lyEscape = lyEscape;
  window.lyMoney = lyMoney;
  window.lyQuery = lyQuery;
  window.lyDebounce = lyDebounce;
  window.lyFormatDate = lyFormatDate;
  window.lyGetToken = lyGetToken;
  window.lyGetUser = lyGetUser;
  window.lySetAuth = lySetAuth;
  window.lyClearAuth = lyClearAuth;
  window.lyLogout = lyLogout;
  window.lyRequireLogin = lyRequireLogin;
  window.lyRequireAdmin = lyRequireAdmin;
  window.lyUpdateAuthUI = lyUpdateAuthUI;
  window.lyGetCart = lyGetCart;
  window.lySaveCart = lySaveCart;
  window.lyAddCart = lyAddCart;
  window.lyUpdateCartCount = lyUpdateCartCount;
  window.lyRenderGoodsCard = lyRenderGoodsCard;
  window.lySkeleton = lySkeleton;
  window.lyEmpty = lyEmpty;
  window.lySearchHistory = lySearchHistory;
  window.lyPushSearchHistory = lyPushSearchHistory;
  window.lyIsAdminPage = isAdminPage;
})();
