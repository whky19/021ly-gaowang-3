/*
 * 文件名：admin.js
 * 功能：后台管理接口：商品/分类/用户/订单/评价 CRUD、搜索、分页、统计
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { lyOk, lyFail, lyPage, lyGoodsRow, lyParseJson } = require('../services/response');
const { lyAdminRequired } = require('../middleware/auth');

const router = express.Router();
router.use(lyAdminRequired);

function lyImagesJson(input, cover) {
  let list = [];
  if (Array.isArray(input)) list = input;
  else if (typeof input === 'string' && input.trim()) {
    if (input.trim().startsWith('[')) list = lyParseJson(input, []);
    else list = input.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
  }
  list = list.filter((item) => typeof item === 'string' && item.trim());
  if (cover && !list.includes(cover)) list.unshift(cover);
  return JSON.stringify(list);
}

/* ------------------------------ 商品管理 ------------------------------ */

// GET /api/admin/goods/list
router.get('/goods/list', (req, res) => {
  const { page, size, offset } = lyPage(req.query, 10);
  const where = ['1 = 1'];
  const params = [];
  const kw = (req.query.kw || '').trim();
  if (kw) {
    where.push('(g.title LIKE ? OR g.subtitle LIKE ? OR g.tag LIKE ?)');
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  if (req.query.categoryId) {
    where.push('g.category_id = ?');
    params.push(Number(req.query.categoryId));
  }
  if (req.query.status === '0' || req.query.status === '1') {
    where.push('g.status = ?');
    params.push(Number(req.query.status));
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const total = db.prepare(`SELECT COUNT(*) AS n FROM ly_goods g ${whereSql}`).get(...params).n;
  const list = db
    .prepare(
      `SELECT g.*, c.name AS category_name
       FROM ly_goods g JOIN ly_category c ON c.id = g.category_id
       ${whereSql} ORDER BY g.id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset)
    .map(lyGoodsRow);
  return lyOk(res, { total, page, size, list });
});

// POST /api/admin/goods
router.post('/goods', (req, res) => {
  const b = req.body || {};
  if (!b.title || !String(b.title).trim()) return lyFail(res, '商品标题不能为空', 1001);
  if (!Number(b.categoryId)) return lyFail(res, '请选择商品分类', 1001);
  if (!(Number(b.price) > 0)) return lyFail(res, '商品价格必须大于 0', 1001);

  const cover = b.cover || '/images/goods/g01-1.jpg';
  const info = db
    .prepare(
      `INSERT INTO ly_goods
       (category_id, title, subtitle, price, original_price, stock, sales, cover, images, detail, status, is_recommend, tag)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      Number(b.categoryId),
      String(b.title).trim(),
      b.subtitle || '',
      Number(b.price),
      b.originalPrice ? Number(b.originalPrice) : null,
      Number(b.stock) || 0,
      Number(b.sales) || 0,
      cover,
      lyImagesJson(b.images, cover),
      b.detail || '',
      b.status === 0 || b.status === '0' ? 0 : 1,
      b.isRecommend ? 1 : 0,
      b.tag || ''
    );
  return lyOk(res, { id: info.lastInsertRowid }, '商品新增成功');
});

// PUT /api/admin/goods/:id
router.put('/goods/:id', (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const exists = db.prepare('SELECT id FROM ly_goods WHERE id = ?').get(id);
  if (!exists) return lyFail(res, '商品不存在', 1004, 404);
  if (!b.title || !String(b.title).trim()) return lyFail(res, '商品标题不能为空', 1001);
  if (!Number(b.categoryId)) return lyFail(res, '请选择商品分类', 1001);
  if (!(Number(b.price) > 0)) return lyFail(res, '商品价格必须大于 0', 1001);

  const cover = b.cover || '/images/goods/g01-1.jpg';
  db.prepare(
    `UPDATE ly_goods SET category_id = ?, title = ?, subtitle = ?, price = ?, original_price = ?,
     stock = ?, sales = ?, cover = ?, images = ?, detail = ?, status = ?, is_recommend = ?, tag = ?
     WHERE id = ?`
  ).run(
    Number(b.categoryId),
    String(b.title).trim(),
    b.subtitle || '',
    Number(b.price),
    b.originalPrice ? Number(b.originalPrice) : null,
    Number(b.stock) || 0,
    Number(b.sales) || 0,
    cover,
    lyImagesJson(b.images, cover),
    b.detail || '',
    b.status === 0 || b.status === '0' ? 0 : 1,
    b.isRecommend ? 1 : 0,
    b.tag || '',
    id
  );
  return lyOk(res, { id }, '商品修改成功');
});

// DELETE /api/admin/goods/:id
router.delete('/goods/:id', (req, res) => {
  const id = Number(req.params.id);
  const exists = db.prepare('SELECT id FROM ly_goods WHERE id = ?').get(id);
  if (!exists) return lyFail(res, '商品不存在', 1004, 404);

  const remove = db.transaction(() => {
    db.prepare('DELETE FROM ly_comment WHERE goods_id = ?').run(id);
    db.prepare('DELETE FROM ly_order WHERE goods_id = ?').run(id);
    db.prepare('DELETE FROM ly_goods WHERE id = ?').run(id);
  });
  remove();
  return lyOk(res, { id }, '商品已删除（关联订单与评价一并清理）');
});

/* ------------------------------ 分类管理 ------------------------------ */

router.get('/category/list', (req, res) => {
  const { page, size, offset } = lyPage(req.query, 10);
  const kw = (req.query.kw || '').trim();
  const params = [];
  let whereSql = '';
  if (kw) {
    whereSql = 'WHERE c.name LIKE ?';
    params.push(`%${kw}%`);
  }
  const total = db.prepare(`SELECT COUNT(*) AS n FROM ly_category c ${whereSql}`).get(...params).n;
  const list = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM ly_goods g WHERE g.category_id = c.id) AS goods_count
       FROM ly_category c ${whereSql} ORDER BY c.sort ASC, c.id ASC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset);
  return lyOk(res, { total, page, size, list });
});

router.post('/category', (req, res) => {
  const { name, badge, sort } = req.body || {};
  if (!name || !String(name).trim()) return lyFail(res, '分类名称不能为空', 1001);
  const info = db
    .prepare('INSERT INTO ly_category (name, badge, sort) VALUES (?, ?, ?)')
    .run(String(name).trim(), badge || String(name).slice(0, 1), Number(sort) || 0);
  return lyOk(res, { id: info.lastInsertRowid }, '分类新增成功');
});

router.put('/category/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, badge, sort } = req.body || {};
  if (!db.prepare('SELECT id FROM ly_category WHERE id = ?').get(id)) {
    return lyFail(res, '分类不存在', 1004, 404);
  }
  if (!name || !String(name).trim()) return lyFail(res, '分类名称不能为空', 1001);
  db.prepare('UPDATE ly_category SET name = ?, badge = ?, sort = ? WHERE id = ?').run(
    String(name).trim(),
    badge || String(name).slice(0, 1),
    Number(sort) || 0,
    id
  );
  return lyOk(res, { id }, '分类修改成功');
});

router.delete('/category/:id', (req, res) => {
  const id = Number(req.params.id);
  const count = db.prepare('SELECT COUNT(*) AS n FROM ly_goods WHERE category_id = ?').get(id).n;
  if (count > 0) return lyFail(res, `该分类下还有 ${count} 件商品，请先转移或删除商品`, 1009);
  const info = db.prepare('DELETE FROM ly_category WHERE id = ?').run(id);
  if (!info.changes) return lyFail(res, '分类不存在', 1004, 404);
  return lyOk(res, { id }, '分类已删除');
});

/* ------------------------------ 用户管理 ------------------------------ */

router.get('/user/list', (req, res) => {
  const { page, size, offset } = lyPage(req.query, 10);
  const kw = (req.query.kw || '').trim();
  const where = ['1 = 1'];
  const params = [];
  if (kw) {
    where.push('(username LIKE ? OR nickname LIKE ? OR phone LIKE ?)');
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  if (req.query.role) {
    where.push('role = ?');
    params.push(req.query.role);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const total = db.prepare(`SELECT COUNT(*) AS n FROM ly_user ${whereSql}`).get(...params).n;
  const list = db
    .prepare(
      `SELECT id, username, nickname, phone, email, avatar, role, status, created_at,
       (SELECT COUNT(*) FROM ly_order o WHERE o.user_id = ly_user.id) AS order_count
       FROM ly_user ${whereSql} ORDER BY id ASC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset);
  return lyOk(res, { total, page, size, list });
});

// POST /api/admin/user （后台新增用户）
router.post('/user', (req, res) => {
  const { username, password, nickname, phone, email, role, status } = req.body || {};
  if (!/^[a-zA-Z0-9_]{4,16}$/.test(String(username || ''))) {
    return lyFail(res, '用户名须为 4—16 位字母、数字或下划线', 1001);
  }
  if (db.prepare('SELECT id FROM ly_user WHERE username = ?').get(username)) {
    return lyFail(res, '用户名已存在', 1001);
  }
  const rawPassword = password || 'ly123456';
  if (!/^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/.test(String(rawPassword))) {
    return lyFail(res, '密码须为 6—20 位且同时包含字母与数字', 1001);
  }
  if (phone && !/^1[3-9]\d{9}$/.test(String(phone))) return lyFail(res, '手机号格式不正确', 1001);

  const info = db
    .prepare(
      `INSERT INTO ly_user (username, password, nickname, phone, email, avatar, role, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      username,
      bcrypt.hashSync(String(rawPassword), 10),
      nickname || username,
      phone || '',
      email || '',
      role === 'admin' ? '/images/avatar/avatar-1.jpg' : '/images/avatar/avatar-2.jpg',
      role === 'admin' ? 'admin' : 'user',
      status === 0 || status === '0' ? 0 : 1
    );
  return lyOk(res, { id: info.lastInsertRowid }, '用户新增成功');
});

router.put('/user/:id', (req, res) => {
  const id = Number(req.params.id);
  const { nickname, phone, email, role, status } = req.body || {};
  const user = db.prepare('SELECT * FROM ly_user WHERE id = ?').get(id);
  if (!user) return lyFail(res, '用户不存在', 1004, 404);
  if (id === req.user.id && role && role !== 'admin') {
    return lyFail(res, '不能取消自己的管理员权限', 1010);
  }
  db.prepare(
    `UPDATE ly_user SET nickname = COALESCE(?, nickname), phone = COALESCE(?, phone),
     email = COALESCE(?, email), role = COALESCE(?, role), status = COALESCE(?, status) WHERE id = ?`
  ).run(
    nickname == null ? null : nickname,
    phone == null ? null : phone,
    email == null ? null : email,
    role || null,
    status === 0 || status === '0' ? 0 : status ? 1 : null,
    id
  );
  return lyOk(res, { id }, '用户信息已更新');
});

router.delete('/user/:id', (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return lyFail(res, '不能删除当前登录账号', 1011);
  const user = db.prepare('SELECT id FROM ly_user WHERE id = ?').get(id);
  if (!user) return lyFail(res, '用户不存在', 1004, 404);

  const remove = db.transaction(() => {
    db.prepare('DELETE FROM ly_comment WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM ly_order WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM ly_user WHERE id = ?').run(id);
  });
  remove();
  return lyOk(res, { id }, '用户已删除（关联订单与评价一并清理）');
});

/* ------------------------------ 订单管理 ------------------------------ */

const ORDER_STATUS = ['待付款', '待发货', '待收货', '已完成', '已取消'];

router.get('/order/list', (req, res) => {
  const { page, size, offset } = lyPage(req.query, 10);
  const where = ['1 = 1'];
  const params = [];
  const kw = (req.query.kw || '').trim();
  if (kw) {
    where.push('(o.address LIKE ? OR g.title LIKE ? OR u.username LIKE ?)');
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  if (req.query.status) {
    where.push('o.status = ?');
    params.push(req.query.status);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const total = db.prepare(`SELECT COUNT(*) AS n FROM ly_order o JOIN ly_goods g ON g.id = o.goods_id JOIN ly_user u ON u.id = o.user_id ${whereSql}`).get(...params).n;
  const list = db
    .prepare(
      `SELECT o.*, g.title AS goods_title, g.cover AS goods_cover,
       u.username, u.nickname
       FROM ly_order o JOIN ly_goods g ON g.id = o.goods_id JOIN ly_user u ON u.id = o.user_id
       ${whereSql} ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset);
  return lyOk(res, { total, page, size, list });
});

router.put('/order/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!ORDER_STATUS.includes(status)) return lyFail(res, '订单状态不合法', 1001);
  const info = db.prepare('UPDATE ly_order SET status = ? WHERE id = ?').run(status, id);
  if (!info.changes) return lyFail(res, '订单不存在', 1004, 404);
  return lyOk(res, { id, status }, '订单状态已更新');
});

/* ------------------------------ 评价管理 ------------------------------ */

router.get('/comment/list', (req, res) => {
  const { page, size, offset } = lyPage(req.query, 10);
  const kw = (req.query.kw || '').trim();
  const params = [];
  let whereSql = '';
  if (kw) {
    whereSql = 'WHERE cm.content LIKE ? OR g.title LIKE ?';
    params.push(`%${kw}%`, `%${kw}%`);
  }
  const total = db
    .prepare(`SELECT COUNT(*) AS n FROM ly_comment cm JOIN ly_goods g ON g.id = cm.goods_id ${whereSql}`)
    .get(...params).n;
  const list = db
    .prepare(
      `SELECT cm.*, g.title AS goods_title, u.nickname
       FROM ly_comment cm JOIN ly_goods g ON g.id = cm.goods_id JOIN ly_user u ON u.id = cm.user_id
       ${whereSql} ORDER BY cm.created_at DESC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset);
  return lyOk(res, { total, page, size, list });
});

router.delete('/comment/:id', (req, res) => {
  const info = db.prepare('DELETE FROM ly_comment WHERE id = ?').run(Number(req.params.id));
  if (!info.changes) return lyFail(res, '评价不存在', 1004, 404);
  return lyOk(res, { id: Number(req.params.id) }, '评价已删除');
});

/* ------------------------------ 仪表盘统计 ------------------------------ */

router.get('/stat/overview', (req, res) => {
  const totalGoods = db.prepare('SELECT COUNT(*) AS n FROM ly_goods').get().n;
  const totalUsers = db.prepare('SELECT COUNT(*) AS n FROM ly_user').get().n;
  const totalOrders = db.prepare('SELECT COUNT(*) AS n FROM ly_order').get().n;
  const totalComments = db.prepare('SELECT COUNT(*) AS n FROM ly_comment').get().n;
  const gmv = db.prepare("SELECT COALESCE(SUM(total),0) AS n FROM ly_order WHERE status <> '已取消'").get().n;

  const categoryCounts = db
    .prepare(
      `SELECT c.name, COUNT(g.id) AS value
       FROM ly_category c LEFT JOIN ly_goods g ON g.category_id = c.id
       GROUP BY c.id ORDER BY c.sort ASC`
    )
    .all();

  const orderStatus = db
    .prepare("SELECT status AS name, COUNT(*) AS value FROM ly_order GROUP BY status")
    .all();

  const days = [];
  const date = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    days.push({ date: key, count: 0 });
  }
  const goodsDates = db
    .prepare(
      `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS n
       FROM ly_goods GROUP BY day`
    )
    .all();
  for (const item of goodsDates) {
    const target = days.find((day) => day.date === item.day);
    if (target) target.count = item.n;
  }

  const recentOrders = db
    .prepare(
      `SELECT o.id, o.total, o.status, o.created_at, g.title AS goods_title, u.nickname
       FROM ly_order o JOIN ly_goods g ON g.id = o.goods_id JOIN ly_user u ON u.id = o.user_id
       ORDER BY o.created_at DESC, o.id DESC LIMIT 6`
    )
    .all();

  const topGoods = db
    .prepare('SELECT id, title, sales, price, cover FROM ly_goods ORDER BY sales DESC LIMIT 5')
    .all();

  return lyOk(res, {
    totals: { totalGoods, totalUsers, totalOrders, totalComments, gmv: Number(gmv.toFixed(2)) },
    categoryCounts,
    orderStatus,
    recent7Days: days,
    recentOrders,
    topGoods,
  });
});

module.exports = router;
