/*
 * 文件名：admin-login.js
 * 功能：后台登录 / 管理员注册：验证码、表单校验、角色校验
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const USERNAME_RE = /^[a-zA-Z0-9_]{4,16}$/;
  const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/;

  function setError(form, name, message) {
    const el = form.querySelector(`[data-error="${name}"]`);
    if (el) el.textContent = message || '';
    const input = form.querySelector(`[name="${name}"]`);
    if (input && input.closest('.ly-field')) {
      input.closest('.ly-field').classList.toggle('is-error', Boolean(message));
    }
  }

  function clearErrors(form) {
    form.querySelectorAll('[data-error]').forEach((el) => { el.textContent = ''; });
    form.querySelectorAll('.ly-field').forEach((field) => field.classList.remove('is-error'));
  }

  async function drawCaptcha(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    try {
      const data = await window.lyGet('/api/user/captcha');
      canvas.dataset.captchaId = data.captchaId;
      const image = new Image();
      image.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      };
      image.src = data.image;
    } catch (err) {
      ctx.fillStyle = '#fff3ee';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ff4400';
      ctx.font = '12px sans-serif';
      ctx.fillText('后端未连接', 34, 27);
    }
  }

  function bindTabs() {
    const tabs = document.getElementById('ly-admin-tabs');
    const loginForm = document.getElementById('ly-admin-login-form');
    const registerForm = document.getElementById('ly-admin-register-form');
    const title = document.getElementById('ly-admin-title');
    if (!tabs) return;

    tabs.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-mode]');
      if (!btn) return;
      const mode = btn.dataset.mode;
      tabs.querySelectorAll('button').forEach((item) => item.classList.toggle('is-active', item === btn));
      if (loginForm) loginForm.hidden = mode !== 'login';
      if (registerForm) registerForm.hidden = mode !== 'register';
      if (title) title.textContent = mode === 'login' ? '商家登录' : '注册管理员';
    });
  }

  function initLogin() {
    const form = document.getElementById('ly-admin-login-form');
    if (!form) return;
    const canvas = document.getElementById('ly-admin-captcha-canvas');
    const get = (name) => form.querySelector(`[name="${name}"]`);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearErrors(form);
      if (!get('username').value.trim()) setError(form, 'username', '请输入管理员账号');
      if (!get('password').value) setError(form, 'password', '请输入密码');
      if (!get('captcha').value.trim()) setError(form, 'captcha', '请输入图形验证码');
      if (form.querySelector('.ly-field.is-error')) return;

      const btn = document.getElementById('ly-admin-submit');
      btn.disabled = true;
      btn.innerHTML = '<span class="ly-loading"></span>登录中...';
      try {
        const data = await window.lyPost('/api/user/login', {
          username: get('username').value.trim(),
          password: get('password').value,
          captchaId: canvas ? canvas.dataset.captchaId : '',
          captchaCode: get('captcha').value.trim(),
        });
        if (data.user.role !== 'admin') {
          window.lyClearAuth();
          throw { message: '该账号不是管理员，无法进入后台' };
        }
        window.lySetAuth(data.token, data.user);
        window.lyToast('登录成功，正在进入后台', 'success');
        const redirect = window.lyQuery('redirect');
        setTimeout(() => {
          location.href = redirect && redirect.startsWith('/') ? redirect : '/admin/index.html';
        }, 450);
      } catch (err) {
        window.lyToast(err.message, 'error');
        setError(form, err.message.indexOf('验证码') >= 0 ? 'captcha' : 'password', err.message);
        drawCaptcha(canvas);
        btn.disabled = false;
        btn.textContent = '登 录';
      }
    });
  }

  function initRegister() {
    const form = document.getElementById('ly-admin-register-form');
    if (!form) return;
    const canvas = document.getElementById('ly-admin-reg-captcha-canvas');
    const get = (name) => form.querySelector(`[name="${name}"]`);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearErrors(form);
      if (!USERNAME_RE.test(get('username').value.trim())) setError(form, 'username', '用户名须为 4—16 位字母、数字或下划线');
      if (!PASSWORD_RE.test(get('password').value)) setError(form, 'password', '密码须为 6—20 位且包含字母与数字');
      if (get('confirm').value !== get('password').value) setError(form, 'confirm', '两次输入的密码不一致');
      if (!get('inviteCode').value.trim()) setError(form, 'inviteCode', '请输入管理员邀请码');
      if (!get('captcha').value.trim()) setError(form, 'captcha', '请输入图形验证码');
      if (form.querySelector('.ly-field.is-error')) return;

      const btn = document.getElementById('ly-admin-register-submit');
      btn.disabled = true;
      btn.textContent = '注册中...';
      try {
        await window.lyPost('/api/user/admin-register', {
          username: get('username').value.trim(),
          password: get('password').value,
          nickname: get('nickname').value.trim(),
          inviteCode: get('inviteCode').value.trim(),
          captchaId: canvas ? canvas.dataset.captchaId : '',
          captchaCode: get('captcha').value.trim(),
        });
        window.lyToast('管理员注册成功，请登录', 'success');
        const loginForm = document.getElementById('ly-admin-login-form');
        if (loginForm) loginForm.querySelector('[name="username"]').value = get('username').value.trim();
        const loginTab = document.querySelector('#ly-admin-tabs [data-mode="login"]');
        if (loginTab) loginTab.click();
      } catch (err) {
        window.lyToast(err.message, 'error');
        drawCaptcha(canvas);
        btn.disabled = false;
        btn.textContent = '注册并登录';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindTabs();
    initLogin();
    initRegister();

    const loginCanvas = document.getElementById('ly-admin-captcha-canvas');
    const regCanvas = document.getElementById('ly-admin-reg-captcha-canvas');
    [loginCanvas, regCanvas].forEach((canvas) => {
      if (!canvas) return;
      canvas.addEventListener('click', () => drawCaptcha(canvas));
      drawCaptcha(canvas);
    });

    const user = window.lyGetUser();
    if (window.lyGetToken() && user && user.role === 'admin') {
      window.lyToast('已登录，正在进入后台');
      setTimeout(() => { location.href = '/admin/index.html'; }, 500);
    }
  });
})();
