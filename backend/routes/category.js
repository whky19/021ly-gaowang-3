/*
 * 文件名：category.js
 * 功能：前台分类列表接口
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const express = require('express');
const db = require('../db');
const { lyOk } = require('../services/response');

const router = express.Router();

// GET /api/category/list
router.get('/list', (req, res) => {
  const list = db
    .prepare(
      `SELECT c.*, COUNT(g.id) AS goods_count
       FROM ly_category c LEFT JOIN ly_goods g ON g.category_id = c.id AND g.status = 1
       GROUP BY c.id ORDER BY c.sort ASC, c.id ASC`
    )
    .all();
  return lyOk(res, list);
});

module.exports = router;
