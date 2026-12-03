/*
 * 文件名：llm.js
 * 功能：AI 商品导购：大模型调用 + 本地规则降级
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const db = require('../db');
const { lyGoodsRow } = require('./response');

const CATEGORY_KEYWORDS = {
  1: ['手机', 'iphone', '拍照', '数码', '5g', '苹果', '三星', 'vivo'],
  2: ['电脑', '笔记本', '平板', '办公', '学习', 'ipad', 'macbook', '华为'],
  3: ['家电', '微波炉', '厨房', '料理', '电磁炉', '破壁', '做饭'],
  4: ['衣服', '衬衫', '裙子', '礼服', '包', '鞋', '穿搭', 'nike', 'prada'],
  5: ['美妆', '口红', '香水', '护肤', '沐浴', '彩妆', '送女友'],
  6: ['食品', '咖啡', '蜂蜜', '牛奶', '草莓', '生鲜', '早餐', '零食'],
  7: ['家居', '沙发', '台灯', '床头柜', '家具', '客厅', '卧室'],
  8: ['运动', '篮球', '网球', '摩托', '户外', '健身', '骑行'],
};

function lyAllGoods() {
  return db
    .prepare(
      `SELECT g.*, c.name AS category_name
       FROM ly_goods g JOIN ly_category c ON c.id = g.category_id
       WHERE g.status = 1 ORDER BY g.sales DESC`
    )
    .all()
    .map(lyGoodsRow);
}

function lyDetectCategory(message) {
  const text = String(message || '').toLowerCase();
  let best = null;
  let bestHits = 0;
  for (const [id, words] of Object.entries(CATEGORY_KEYWORDS)) {
    const hits = words.filter((word) => text.includes(word)).length;
    if (hits > bestHits) {
      best = Number(id);
      bestHits = hits;
    }
  }
  return best;
}

function lyDetectBudget(message) {
  const text = String(message || '');
  const patterns = [
    /(\d{2,6})\s*(?:元|块)?\s*(?:以内|以下|左右|预算|封顶)/,
    /预算\s*(?:为|是|大概|约)?\s*(\d{2,6})/,
    /(\d{2,6})\s*(?:元|块)/,
  ];
  for (const re of patterns) {
    const match = text.match(re);
    if (match) return Number(match[1]);
  }
  return null;
}

function lyLocalRecommend(message) {
  const categoryId = lyDetectCategory(message);
  const budget = lyDetectBudget(message);
  let list = lyAllGoods();

  if (categoryId) list = list.filter((item) => item.category_id === categoryId);
  if (budget) list = list.filter((item) => item.price <= budget);
  if (!list.length) list = lyAllGoods();

  const picked = list
    .slice()
    .sort((a, b) => b.sales - a.sales || a.price - b.price)
    .slice(0, 3);

  const parts = [];
  if (categoryId) {
    parts.push(`我看你在找「${picked[0] ? picked[0].category_name : '相关'}」类商品`);
  } else {
    parts.push('我根据站内热销数据帮你挑了几件');
  }
  if (budget) parts.push(`并把预算控制在 ${budget} 元以内`);
  const reply =
    `${parts.join('，')}。` +
    picked
      .map((item, index) => `${index + 1}. ${item.title}，到手价 ¥${item.price}，已售 ${item.sales} 件。`)
      .join(' ') +
    ' 你可以点击下方卡片查看详情，也可以告诉我更具体的偏好（如品牌、颜色、用途）。';

  return {
    mode: 'local',
    reply,
    goods: picked,
    notice: '当前使用本地智能推荐（未配置或未连通大模型 API Key），推荐结果由站内销量、分类与预算规则生成。',
  };
}

async function lyCallLLM(message, history) {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.LLM_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/$/, '');
  const model = process.env.LLM_MODEL || 'qwen-plus';
  const catalog = lyAllGoods().map((item) => ({
    id: item.id,
    title: item.title,
    price: item.price,
    category: item.category_name,
    tag: item.tag,
  }));

  const system = [
    '你是淘宝商城的 AI 购物导购，服务对象是 PC 端消费者。',
    '请根据用户需求，从给定商品目录中挑选 2-3 件最合适的商品，并用中文给出简洁、自然的推荐理由。',
    '只能推荐目录中存在的商品，不要编造商品或价格。',
    '必须输出 JSON 对象，格式：{"reply":"给用户的推荐说明","goodsIds":[1,2]}。',
    `商品目录：${JSON.stringify(catalog)}`,
  ].join('\n');

  const messages = [{ role: 'system', content: system }];
  if (Array.isArray(history)) {
    for (const item of history.slice(-6)) {
      if (!item || !item.role || !item.content) continue;
      if (!['user', 'assistant'].includes(item.role)) continue;
      messages.push({ role: item.role, content: String(item.content).slice(0, 1000) });
    }
  }
  messages.push({ role: 'user', content: String(message).slice(0, 1000) });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.6,
        max_tokens: 800,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`LLM HTTP ${response.status}`);
    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content || '';
    const cleaned = content.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    const ids = Array.isArray(parsed.goodsIds) ? parsed.goodsIds.map(Number) : [];
    const all = lyAllGoods();
    const goods = ids.map((id) => all.find((item) => item.id === id)).filter(Boolean).slice(0, 3);
    if (!goods.length || !parsed.reply) throw new Error('LLM returned no usable goods');
    return {
      mode: 'llm',
      reply: String(parsed.reply).slice(0, 1200),
      goods,
      notice: `由大模型 ${model} 实时生成推荐。`,
    };
  } catch (err) {
    console.warn('[ai] fallback to local rules:', err.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function lyChat(message, history) {
  const remote = await lyCallLLM(message, history);
  return remote || lyLocalRecommend(message);
}

module.exports = { lyChat, lyLocalRecommend, lyDetectBudget, lyDetectCategory };
