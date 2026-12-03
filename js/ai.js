/*
 * 文件名：ai.js
 * 功能：AI 商品导购前端：对话、推荐卡片、输入状态、模式提示
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
(function () {
  'use strict';

  let history = [];
  let sending = false;

  function scrollBottom() {
    const body = document.getElementById('ly-chat-body');
    if (body) body.scrollTop = body.scrollHeight;
  }

  function goodsHtml(goods) {
    if (!goods || !goods.length) return '';
    return `<div class="ly-msg__goods">${goods
      .map(
        (item) => `
        <a class="ly-msg__good" href="/detail.html?id=${item.id}">
          <img src="${window.lyEscape(item.cover)}" alt="${window.lyEscape(item.title)}">
          <p>${window.lyEscape(item.title)}</p>
          <b>¥${window.lyMoney(item.price)}</b>
        </a>`
      )
      .join('')}</div>`;
  }

  function appendMessage(role, text, extra) {
    const body = document.getElementById('ly-chat-body');
    if (!body) return null;
    const wrap = document.createElement('div');
    wrap.className = 'ly-msg ' + (role === 'user' ? 'ly-msg--user' : 'ly-msg--ai');
    const avatarText = role === 'user' ? '我' : 'AI';
    wrap.innerHTML = `
      <span class="ly-msg__avatar">${avatarText}</span>
      <div class="ly-msg__bubble">
        <div class="ly-msg__text">${window.lyEscape(text).replace(/\n/g, '<br>')}</div>
        ${extra || ''}
      </div>`;
    body.appendChild(wrap);
    scrollBottom();
    return wrap;
  }

  function appendTyping() {
    const body = document.getElementById('ly-chat-body');
    if (!body) return null;
    const wrap = document.createElement('div');
    wrap.className = 'ly-msg ly-msg--ai';
    wrap.dataset.typing = '1';
    wrap.innerHTML = `
      <span class="ly-msg__avatar">AI</span>
      <div class="ly-msg__bubble"><span class="ly-typing"><i></i><i></i><i></i></span></div>`;
    body.appendChild(wrap);
    scrollBottom();
    return wrap;
  }

  function setMode(data) {
    const mode = document.getElementById('ly-ai-mode');
    const badge = document.getElementById('ly-ai-hero-badge');
    if (mode) mode.textContent = data.mode === 'llm' ? '大模型在线' : '本地智能推荐';
    if (badge) badge.textContent = data.mode === 'llm' ? '大模型实时生成' : '本地规则推荐 · 可接入大模型';
  }

  async function send(message) {
    if (sending) return;
    const input = document.getElementById('ly-chat-input');
    const text = String(message == null ? input.value : message).trim();
    if (!text) {
      window.lyToast('说说你想买什么吧');
      return;
    }
    if (text.length > 500) {
      window.lyToast('需求描述请控制在 500 字以内');
      return;
    }

    sending = true;
    if (input) input.value = '';
    appendMessage('user', text);
    const typing = appendTyping();

    try {
      const data = await window.lyPost('/api/ai/chat', { message: text, history: history.slice(-6) });
      if (typing) typing.remove();
      appendMessage('ai', data.reply, goodsHtml(data.goods) + (data.notice ? `<div class="ly-ai-notice">${window.lyEscape(data.notice)}</div>` : ''));
      setMode(data);
      history.push({ role: 'user', content: text });
      history.push({ role: 'assistant', content: data.reply });
      history = history.slice(-8);
    } catch (err) {
      if (typing) typing.remove();
      appendMessage('ai', '抱歉，导购服务暂时不可用：' + err.message + '。你可以先浏览商品列表，稍后再试。');
      window.lyToast(err.message, 'error');
    } finally {
      sending = false;
    }
  }

  async function init() {
    appendMessage(
      'ai',
      '你好，我是淘宝 AI 导购助手 👋\n告诉我你的预算和需求，例如“想买一款 3000 元以内的拍照手机”，我会从站内商品中挑出合适的选项，并说明推荐理由。'
    );

    try {
      const status = await window.lyGet('/api/ai/status');
      const mode = document.getElementById('ly-ai-mode');
      const badge = document.getElementById('ly-ai-hero-badge');
      if (status.configured) {
        if (mode) mode.textContent = '大模型在线';
        if (badge) badge.textContent = '大模型实时生成 · ' + status.model;
      } else {
        if (mode) mode.textContent = '本地智能推荐';
        if (badge) badge.textContent = '本地规则推荐 · 可接入大模型';
      }
    } catch (err) {
      const badge = document.getElementById('ly-ai-hero-badge');
      if (badge) badge.textContent = '后端未连接';
    }

    const sendBtn = document.getElementById('ly-chat-send');
    const input = document.getElementById('ly-chat-input');
    if (sendBtn) sendBtn.addEventListener('click', () => send());
    if (input) {
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          send();
        }
      });
    }

    const quick = document.getElementById('ly-chat-quick');
    if (quick) {
      quick.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-prompt]');
        if (!btn) return;
        send(btn.dataset.prompt);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
