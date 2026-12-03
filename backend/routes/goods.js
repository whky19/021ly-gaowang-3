/*
 * 文件名：goods.js
 * 功能：商品列表、详情、搜索、推荐接口
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const express = require('express');
const db = require('../db');
const { lyOk, lyFail, lyPage, lyGoodsRow } = require('../services/response');

const router = express.Router();

const SORTS = {
  default: 'g.is_recommend DESC, g.sales DESC, g.id DESC',
  sales: 'g.sales DESC, g.id DESC',
  price_asc: 'g.price ASC, g.id DESC',
  price_desc: 'g.price DESC, g.id DESC',
  newest: 'g.created_at DESC, g.id DESC',
};

function lyQueryGoods({ page, size, offset, categoryId, kw, sort, recommend }) {
  const where = ['g.status = 1'];
  const params = [];

  if (categoryId) {
    where.push('g.category_id = ?');
    params.push(categoryId);
  }
  if (kw) {
    where.push('(g.title LIKE ? OR g.subtitle LIKE ? OR g.tag LIKE ?)');
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  if (recommend) where.push('g.is_recommend = 1');

  const whereSql = `WHERE ${where.join(' AND ')}`;
  const orderBy = SORTS[sort] || SORTS.default;
  const total = db.prepare(`SELECT COUNT(*) AS n FROM ly_goods g ${whereSql}`).get(...params).n;
  const rows = db
    .prepare(
      `SELECT g.*, c.name AS category_name
       FROM ly_goods g JOIN ly_category c ON c.id = g.category_id
       ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset);

  return { total, page, size, list: rows.map(lyGoodsRow) };
}

// GET /api/goods/list?page=1&size=12&categoryId=1&sort=sales&kw=
router.get('/list', (req, res) => {
  const { page, size, offset } = lyPage(req.query, 12);
  const data = lyQueryGoods({
    page,
    size,
    offset,
    categoryId: Number(req.query.categoryId) || null,
    kw: (req.query.kw || '').trim(),
    sort: req.query.sort || 'default',
  });
  return lyOk(res, data);
});

// GET /api/goods/search?kw=手机&page=1&size=12
router.get('/search', (req, res) => {
  const kw = (req.query.kw || '').trim();
  if (!kw) return lyOk(res, { total: 0, page: 1, size: 12, list: [], kw: '' });
  const { page, size, offset } = lyPage(req.query, 12);
  const data = lyQueryGoods({
    page,
    size,
    offset,
    categoryId: Number(req.query.categoryId) || null,
    kw,
    sort: req.query.sort || 'default',
  });
  return lyOk(res, { ...data, kw });
});

// GET /api/goods/recommend?limit=10&categoryId=
router.get('/recommend', (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));
  const categoryId = Number(req.query.categoryId) || null;
  const params = [];
  let sql = `SELECT g.*, c.name AS category_name
             FROM ly_goods g JOIN ly_category c ON c.id = g.category_id
             WHERE g.status = 1 AND g.is_recommend = 1`;
  if (categoryId) {
    sql += ' AND g.category_id = ?';
    params.push(categoryId);
  }
  sql += ' ORDER BY g.sales DESC, g.id DESC LIMIT ?';
  params.push(limit);
  let list = db.prepare(sql).all(...params).map(lyGoodsRow);

  if (list.length < limit) {
    const exclude = list.map((item) => item.id);
    const placeholders = exclude.map(() => '?').join(',') || '0';
    const extra = db
      .prepare(
        `SELECT g.*, c.name AS category_name
         FROM ly_goods g JOIN ly_category c ON c.id = g.category_id
         WHERE g.status = 1 AND g.id NOT IN (${placeholders})
         ORDER BY g.sales DESC LIMIT ?`
      )
      .all(...exclude, limit - list.length)
      .map(lyGoodsRow);
    list = list.concat(extra);
  }
  return lyOk(res, list);
});

// GET /api/goods/detail?id=1
router.get('/detail', (req, res) => {
  const id = Number(req.query.id);
  if (!id) return lyFail(res, '缺少商品 id', 1001);

  const row = db
    .prepare(
      `SELECT g.*, c.name AS category_name
       FROM ly_goods g JOIN ly_category c ON c.id = g.category_id
       WHERE g.id = ? AND g.status = 1`
    )
    .get(id);
  if (!row) return lyFail(res, '商品不存在或已下架', 1004, 404);

  const goods = lyGoodsRow(row);
  const comments = db
    .prepare(
      `SELECT cm.id, cm.content, cm.rating, cm.created_at, u.nickname, u.avatar
       FROM ly_comment cm JOIN ly_user u ON u.id = cm.user_id
       WHERE cm.goods_id = ? ORDER BY cm.created_at DESC LIMIT 20`
    )
    .all(id);

  const ratingAvg = comments.length
    ? (comments.reduce((sum, item) => sum + item.rating, 0) / comments.length).toFixed(1)
    : '5.0';

  const related = db
    .prepare(
      `SELECT g.*, c.name AS category_name
       FROM ly_goods g JOIN ly_category c ON c.id = g.category_id
       WHERE g.status = 1 AND g.category_id = ? AND g.id <> ?
       ORDER BY g.sales DESC LIMIT 5`
    )
    .all(goods.category_id, id)
    .map(lyGoodsRow);

  return lyOk(res, { goods, comments, related, ratingAvg, commentCount: comments.length });
});

module.exports = router;
