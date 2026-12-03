/*
 * 文件名：index.js
 * 功能：首页脚本：轮播图、Canvas 粒子、推荐商品与分类切换
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  /* ------------------------------ 轮播图 ------------------------------ */
  function lyInitCarousel() {
    const root = document.querySelector('[data-carousel]');
    if (!root) return;
    const track = root.querySelector('[data-carousel-track]');
    const dots = Array.from(root.querySelectorAll('[data-carousel-dot], [data-carousel-dots] .ly-carousel__dot'));
    const slides = track ? Array.from(track.children) : [];
    if (!track || slides.length < 2) return;

    let index = 0;
    let timer = null;

    function goTo(next) {
      index = (next + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    }

    function start() {
      stop();
      timer = setInterval(() => goTo(index + 1), 4500);
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    root.querySelectorAll('[data-carousel-prev]').forEach((btn) => {
      btn.addEventListener('click', () => { goTo(index - 1); start(); });
    });
    root.querySelectorAll('[data-carousel-next]').forEach((btn) => {
      btn.addEventListener('click', () => { goTo(index + 1); start(); });
    });
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goTo(i); start(); });
    });

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    start();
  }

  /* ------------------------------ Canvas 粒子 ------------------------------ */
  function lyInitParticles() {
    const canvas = document.querySelector('[data-particles]');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let points = [];
    let raf = null;

    function resize() {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(16, Math.round(width / 42));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.8,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.45 + 0.15,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      points.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + p.alpha + ')';
        ctx.fill();
      });

      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 105) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.12 * (1 - dist / 105)) + ')';
            ctx.lineWidth = 0.7;
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', lyDebounce(resize, 200));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
      } else {
        draw();
      }
    });
  }

  /* ------------------------------ 推荐商品 ------------------------------ */
  function lyRenderList(target, list) {
    if (!target) return;
    if (!list || !list.length) {
      target.innerHTML = window.lyEmpty('暂无推荐商品');
      return;
    }
    target.innerHTML = list.map((item, index) => window.lyRenderGoodsCard(item, index)).join('');
  }

  async function lyLoadRecommend(categoryId) {
    const grid = document.getElementById('ly-recommend-grid');
    if (!grid) return;
    grid.innerHTML = window.lySkeleton(5);
    try {
      let list;
      if (categoryId) {
        const data = await window.lyGet('/api/goods/list?page=1&size=10&sort=sales&categoryId=' + categoryId);
        list = data.list;
      } else {
        list = await window.lyGet('/api/goods/recommend?limit=10');
      }
      lyRenderList(grid, list);
    } catch (err) {
      grid.innerHTML = window.lyEmpty('推荐加载失败', err.message);
      window.lyToast(err.message, 'error');
    }
  }

  async function lyLoadFloor() {
    const grid = document.getElementById('ly-floor-grid');
    if (!grid) return;
    try {
      const data = await window.lyGet('/api/goods/list?page=1&size=8&sort=sales');
      const picks = [data.list[0], data.list[3], data.list[5], data.list[7]].filter(Boolean);
      grid.innerHTML = picks.map((item, index) => window.lyRenderGoodsCard(item, index)).join('');
    } catch (err) {
      grid.innerHTML = window.lyEmpty('精选加载失败', err.message);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    lyInitCarousel();
    lyInitParticles();
    lyLoadRecommend(0);
    lyLoadFloor();

    const tabs = document.querySelector('[data-home-tabs]');
    if (tabs) {
      tabs.addEventListener('click', function (event) {
        const btn = event.target.closest('button[data-category]');
        if (!btn) return;
        tabs.querySelectorAll('button').forEach((item) => item.classList.remove('is-active'));
        btn.classList.add('is-active');
        lyLoadRecommend(Number(btn.dataset.category) || 0);
      });
    }
  });
})();
