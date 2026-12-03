/*
 * 文件名：app.js
 * 功能：Express 服务入口：静态站点托管、API 路由、统一错误处理
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

require('./db');

const app = express();
const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// 禁止直接访问后端源码、数据库与 Git 目录
app.use((req, res, next) => {
  if (/^\/(backend|node_modules|\.git)(\/|$)/.test(req.path) || req.path === '/.env') {
    return res.status(404).json({ code: 404, message: 'Not Found', data: null });
  }
  next();
});

app.get('/api/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { service: 'ly-taobao', time: new Date().toISOString() } });
});

app.use('/api/category', require('./routes/category'));
app.use('/api/goods', require('./routes/goods'));
app.use('/api/user', require('./routes/user'));
app.use('/api/order', require('./routes/order'));
app.use('/api/comment', require('./routes/comment'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/admin', require('./routes/admin'));

// 前端静态资源（css / js / images / fonts / admin / 各 html）
app.use(
  express.static(ROOT, {
    index: 'index.html',
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    },
  })
);

app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在', data: null });
});

app.use((err, req, res, next) => {
  console.error('[error]', err);
  if (res.headersSent) return next(err);
  res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

app.listen(PORT, () => {
  console.log(`[ly-taobao] http://localhost:${PORT}`);
  console.log(`[ly-taobao] admin http://localhost:${PORT}/admin/login.html`);
});

module.exports = app;
