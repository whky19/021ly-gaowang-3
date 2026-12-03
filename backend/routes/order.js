/*
 * 文件名：order.js
 * 功能：订单创建、我的订单、模拟支付接口
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const express = require('express');
const db = require('../db');
const { lyOk, lyFail } = require('../services/response');
const { lyAuthRequired } = require('../middleware/auth');

const router = express.Router();

const PHONE_RE = /^1[3-9]\d{9}$/;

// POST /api/order
router.post('/', lyAuthRequired, (req, res) => {
  const { items, receiver, phone, address } = req.body || {};
  if (!Array.isArray(items) || !items.length) return lyFail(res, '订单商品不能为空', 1001);
  if (!receiver || !String(receiver).trim()) return lyFail(res, '请填写收货人', 1001);
  if (!PHONE_RE.test(String(phone || ''))) return lyFail(res, '请填写正确的手机号', 1001);
  if (!address || !String(address).trim()) return lyFail(res, '请填写收货地址', 1001);

  const fullAddress = `${address} ${receiver} ${phone}`;
  const insertOrder = db.prepare(
    `INSERT INTO ly_order (user_id, goods_id, quantity, total, status, address)
     VALUES (?, ?, ?, ?, '待付款', ?)`
  );
  const findGoods = db.prepare('SELECT * FROM ly_goods WHERE id = ? AND status = 1');
  const updateStock = db.prepare('UPDATE ly_goods SET stock = stock - ?, sales = sales + ? WHERE id = ?');

  const create = db.transaction(() => {
    const created = [];
    for (const item of items) {
      const goodsId = Number(item.goodsId);
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const goods = findGoods.get(goodsId);
      if (!goods) throw new Error(`商品 ${goodsId} 不存在或已下架`);
      if (goods.stock < quantity) throw new Error(`「${goods.title}」库存不足`);

      const total = Number((goods.price * quantity).toFixed(2));
      const info = insertOrder.run(req.user.id, goodsId, quantity, total, fullAddress);
      updateStock.run(quantity, quantity, goodsId);
      created.push({ id: info.lastInsertRowid, goodsId, quantity, total });
    }
    return created;
  });

  try {
    const created = create();
    return lyOk(res, { orders: created, address: fullAddress }, '下单成功');
  } catch (err) {
    return lyFail(res, err.message || '下单失败', 1007);
  }
});

// GET /api/order/list
router.get('/list', lyAuthRequired, (req, res) => {
  const list = db
    .prepare(
      `SELECT o.*, g.title AS goods_title, g.cover AS goods_cover, g.price AS goods_price
       FROM ly_order o JOIN ly_goods g ON g.id = o.goods_id
       WHERE o.user_id = ? ORDER BY o.created_at DESC, o.id DESC`
    )
    .all(req.user.id);
  return lyOk(res, list);
});

// POST /api/order/:id/pay
router.post('/:id/pay', lyAuthRequired, (req, res) => {
  const order = db
    .prepare('SELECT * FROM ly_order WHERE id = ? AND user_id = ?')
    .get(Number(req.params.id), req.user.id);
  if (!order) return lyFail(res, '订单不存在', 1004, 404);
  if (order.status !== '待付款') return lyFail(res, '当前订单状态不可支付', 1008);
  db.prepare("UPDATE ly_order SET status = '待发货' WHERE id = ?").run(order.id);
  return lyOk(res, { id: order.id, status: '待发货' }, '支付成功（模拟）');
});

module.exports = router;
