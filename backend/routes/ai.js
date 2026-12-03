/*
 * 文件名：ai.js
 * 功能：AI 商品导购接口（服务端转发大模型，密钥不出现在前端）
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const express = require('express');
const { lyOk, lyFail } = require('../services/response');
const { lyChat } = require('../services/llm');

const router = express.Router();

// POST /api/ai/chat  { message, history: [{role, content}] }
router.post('/chat', async (req, res) => {
  const message = String((req.body || {}).message || '').trim();
  if (!message) return lyFail(res, '请输入你的购物需求', 1001);
  if (message.length > 500) return lyFail(res, '需求描述请控制在 500 字以内', 1001);

  try {
    const data = await lyChat(message, (req.body || {}).history);
    return lyOk(res, data);
  } catch (err) {
    console.error('[ai]', err);
    return lyFail(res, 'AI 导购暂时不可用，请稍后重试', 1012);
  }
});

// GET /api/ai/status
router.get('/status', (req, res) => {
  return lyOk(res, {
    configured: Boolean(process.env.LLM_API_KEY),
    model: process.env.LLM_MODEL || 'qwen-plus',
    fallback: '本地规则推荐',
  });
});

module.exports = router;
