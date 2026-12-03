/*
 * 文件名：auth.js
 * 功能：登录 / 注册页脚本：验证码 Canvas、正则校验、接口提交、登录态保存
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  const USERNAME_RE = /^[a-zA-Z0-9_]{4,16}$/;
  const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/;
  const PHONE_RE = /^1[3-9]\d{9}$/;
  const EMAIL_RE = /^[\w.-]+@[\w-]+(\.[\w-]+)+$/;

  function setError(form, name, message) {
    const el = form.querySelector(`[data-error="${name}"]`);
    if (el) el.textContent = message || '';
    const input = form.querySelector(`[name="${name}"]`);
    if (input) {
      const field = input.closest('.ly-field');
      if (field) field.classList.toggle('is-error', Boolean(message));
    }
  }

  function clearErrors(form) {
    form.querySelectorAll('[data-error]').forEach((el) => { el.textContent = ''; });
    form.querySelectorAll('.ly-field').forEach((field) => field.classList.remove('is-error'));
  }

  function focusFirstError(form) {
    const field = form.querySelector('.ly-field.is-error input');
    if (field) field.focus();
  }

  function setLoading(btn, loading, text) {
    if (!btn) return;
    btn.disabled = loading;
    if (loading) {
      btn.dataset.text = btn.textContent;
      btn.innerHTML = '<span class="ly-loading"></span>' + text;
    } else {
      btn.textContent = btn.dataset.text || text;
    }
  }

  async function loadCaptcha(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    try {
      const data = await window.lyGet('/api/user/captcha');
      canvas.dataset.captchaId = data.captchaId;
      const image = new Image();
      image.onload = function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      };
      image.onerror = function () {
        ctx.fillStyle = '#fff3ee';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ff4400';
        ctx.font = '12px sans-serif';
        ctx.fillText('点击刷新', 40, 27);
      };
      image.src = data.image;
    } catch (err) {
      ctx.fillStyle = '#fff3ee';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ff4400';
      ctx.font = '12px sans-serif';
      ctx.fillText('后端未连接', 34, 27);
      window.lyToast(err.message, 'error');
    }
  }

  function bindCaptcha() {
    const canvas = document.getElementById('ly-captcha-canvas') || document.getElementById('ly-reg-captcha-canvas');
    if (!canvas) return;
    canvas.addEventListener('click', () => loadCaptcha(canvas));
    loadCaptcha(canvas);
  }

  function safeRedirect() {
    const target = window.lyQuery('redirect');
    if (target && target.startsWith('/') && !target.startsWith('//')) return target;
    return '/profile.html';
  }

  function initLogin() {
    const form = document.getElementById('ly-login-form');
    if (!form) return;
    const canvas = document.getElementById('ly-captcha-canvas');
    const username = form.querySelector('[name="username"]');
    const password = form.querySelector('[name="password"]');
    const captcha = form.querySelector('[name="captcha"]');
    const remember = document.getElementById('ly-remember');

    const saved = localStorage.getItem('ly_last_username') || window.lyQuery('username');
    if (saved && username) {
      username.value = saved;
      if (password) password.focus();
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearErrors(form);

      if (!USERNAME_RE.test(username.value.trim())) {
        setError(form, 'username', '用户名须为 4—16 位字母、数字或下划线');
      }
      if (!PASSWORD_RE.test(password.value)) {
        setError(form, 'password', '密码须为 6—20 位且同时包含字母与数字');
      }
      if (!captcha.value.trim()) {
        setError(form, 'captcha', '请输入图形验证码');
      }
      if (form.querySelector('.ly-field.is-error')) {
        focusFirstError(form);
        return;
      }

      const btn = document.getElementById('ly-login-submit');
      setLoading(btn, true, '登录中...');
      try {
        const data = await window.lyPost('/api/user/login', {
          username: username.value.trim(),
          password: password.value,
          captchaId: canvas ? canvas.dataset.captchaId : '',
          captchaCode: captcha.value.trim(),
        });
        window.lySetAuth(data.token, data.user);
        if (remember && remember.checked) localStorage.setItem('ly_last_username', username.value.trim());
        else localStorage.removeItem('ly_last_username');

        window.lyToast('登录成功，欢迎回来', 'success');
        setTimeout(() => {
          location.href = data.user.role === 'admin' ? '/admin/index.html' : safeRedirect();
        }, 450);
      } catch (err) {
        window.lyToast(err.message, 'error');
        setError(form, err.message.indexOf('验证码') >= 0 ? 'captcha' : 'password', err.message);
        if (canvas) loadCaptcha(canvas);
        setLoading(btn, false, '登 录');
      }
    });
  }

  function initRegister() {
    const form = document.getElementById('ly-register-form');
    if (!form) return;
    const canvas = document.getElementById('ly-reg-captcha-canvas');
    const get = (name) => form.querySelector(`[name="${name}"]`);
    const passwordInput = get('password');
    const strength = document.createElement('div');
    strength.className = 'ly-strength';
    strength.innerHTML = '<i></i><i></i><i></i>';
    if (passwordInput) passwordInput.parentElement.appendChild(strength);

    if (passwordInput) {
      passwordInput.addEventListener('input', () => {
        const value = passwordInput.value;
        let score = 0;
        if (value.length >= 6) score += 1;
        if (/[A-Za-z]/.test(value) && /\d/.test(value)) score += 1;
        if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score += 1;
        strength.dataset.score = score;
        strength.querySelectorAll('i').forEach((bar, i) => bar.classList.toggle('is-on', i < score));
      });
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearErrors(form);

      const username = get('username').value.trim();
      const nickname = get('nickname').value.trim();
      const phone = get('phone').value.trim();
      const email = get('email').value.trim();
      const password = passwordInput.value;
      const confirm = get('confirm').value;
      const captcha = get('captcha');
      const agree = document.getElementById('ly-agree');

      if (!USERNAME_RE.test(username)) setError(form, 'username', '用户名须为 4—16 位字母、数字或下划线');
      if (!PHONE_RE.test(phone)) setError(form, 'phone', '请输入正确的 11 位手机号');
      if (email && !EMAIL_RE.test(email)) setError(form, 'email', '请输入正确的邮箱地址');
      if (!PASSWORD_RE.test(password)) setError(form, 'password', '密码须为 6—20 位且同时包含字母与数字');
      if (confirm !== password) setError(form, 'confirm', '两次输入的密码不一致');
      if (!captcha.value.trim()) setError(form, 'captcha', '请输入图形验证码');
      if (agree && !agree.checked) setError(form, 'agree', '请先阅读并同意服务协议');

      if (form.querySelector('.ly-field.is-error')) {
        focusFirstError(form);
        return;
      }

      const btn = document.getElementById('ly-register-submit');
      setLoading(btn, true, '注册中...');
      try {
        await window.lyPost('/api/user/register', {
          username,
          password,
          nickname,
          phone,
          email,
          captchaId: canvas ? canvas.dataset.captchaId : '',
          captchaCode: captcha.value.trim(),
        });
        window.lyToast('注册成功，请登录', 'success');
        setTimeout(() => {
          location.href = '/login.html?username=' + encodeURIComponent(username);
        }, 650);
      } catch (err) {
        window.lyToast(err.message, 'error');
        if (err.message.indexOf('验证码') >= 0) setError(form, 'captcha', err.message);
        else if (err.message.indexOf('用户名') >= 0) setError(form, 'username', err.message);
        if (canvas) loadCaptcha(canvas);
        setLoading(btn, false, '注 册');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindCaptcha();
    initLogin();
    initRegister();
  });
})();
