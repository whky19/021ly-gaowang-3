/*
 * 文件名：comment.js
 * 功能：商品评价列表与新增接口
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const express = require('express');
const db = require('../db');
const { lyOk, lyFail } = require('../services/response');
const { lyAuthRequired } = require('../middleware/auth');

const router = express.Router();

// GET /api/comment/list?goodsId=1
router.get('/list', (req, res) => {
  const goodsId = Number(req.query.goodsId);
  if (!goodsId) return lyFail(res, '缺少商品 id', 1001);
  const list = db
    .prepare(
      `SELECT cm.*, u.nickname, u.avatar
       FROM ly_comment cm JOIN ly_user u ON u.id = cm.user_id
       WHERE cm.goods_id = ? ORDER BY cm.created_at DESC`
    )
    .all(goodsId);
  return lyOk(res, list);
});

// POST /api/comment
router.post('/', lyAuthRequired, (req, res) => {
  const { goodsId, content, rating } = req.body || {};
  if (!goodsId || !content || !String(content).trim()) return lyFail(res, '评价内容不能为空', 1001);
  if (String(content).length > 300) return lyFail(res, '评价内容不能超过 300 字', 1001);

  const goods = db.prepare('SELECT id FROM ly_goods WHERE id = ?').get(Number(goodsId));
  if (!goods) return lyFail(res, '商品不存在', 1004, 404);

  const score = Math.min(5, Math.max(1, Number(rating) || 5));
  const info = db
    .prepare('INSERT INTO ly_comment (goods_id, user_id, content, rating) VALUES (?, ?, ?, ?)')
    .run(Number(goodsId), req.user.id, String(content).trim(), score);
  return lyOk(res, { id: info.lastInsertRowid }, '评价成功');
});

module.exports = router;
