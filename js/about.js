/*
 * 文件名：about.js
 * 功能：关于页：FAQ 手风琴、数字滚动动画
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  function initFaq() {
    const faq = document.getElementById('ly-faq');
    if (!faq) return;
    faq.addEventListener('click', (event) => {
      const btn = event.target.closest('.ly-faq__q');
      if (!btn) return;
      const item = btn.parentElement;
      const open = item.classList.contains('is-open');
      faq.querySelectorAll('.ly-faq__item').forEach((row) => row.classList.remove('is-open'));
      if (!open) item.classList.add('is-open');
    });
  }

  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    function run(el) {
      const target = Number(el.dataset.count) || 0;
      const duration = 1100;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(run);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach((el) => observer.observe(el));
  }

  document.addEventListener('DOMContentLoaded', function () {
    initFaq();
    initCounters();
  });
})();
