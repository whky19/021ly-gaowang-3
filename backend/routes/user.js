/*
 * 文件名：user.js
 * 功能：登录、注册、图形验证码、个人信息接口
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { lyOk, lyFail } = require('../services/response');
const { lySignToken, lyAuthRequired } = require('../middleware/auth');
const { lyCreateCaptcha, lyVerifyCaptcha } = require('../services/captcha');

const router = express.Router();

const USERNAME_RE = /^[a-zA-Z0-9_]{4,16}$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/;
const PHONE_RE = /^1[3-9]\d{9}$/;
const EMAIL_RE = /^[\w.-]+@[\w-]+(\.[\w-]+)+$/;

function lyPublicUser(row) {
  if (!row) return null;
  const { password, ...rest } = row;
  return rest;
}

// GET /api/user/captcha
router.get('/captcha', (req, res) => lyOk(res, lyCreateCaptcha()));

// POST /api/user/register
router.post('/register', (req, res) => {
  const { username, password, nickname, phone, email, captchaId, captchaCode } = req.body || {};

  if (!lyVerifyCaptcha(captchaId, captchaCode)) {
    return lyFail(res, '图形验证码错误或已过期', 1002);
  }
  if (!USERNAME_RE.test(String(username || ''))) {
    return lyFail(res, '用户名须为 4—16 位字母、数字或下划线', 1001);
  }
  if (!PASSWORD_RE.test(String(password || ''))) {
    return lyFail(res, '密码须为 6—20 位且同时包含字母与数字', 1001);
  }
  if (phone && !PHONE_RE.test(String(phone))) return lyFail(res, '请输入正确的手机号', 1001);
  if (email && !EMAIL_RE.test(String(email))) return lyFail(res, '请输入正确的邮箱', 1001);

  const exists = db.prepare('SELECT id FROM ly_user WHERE username = ?').get(username);
  if (exists) return lyFail(res, '用户名已存在', 1001);

  const hash = bcrypt.hashSync(String(password), 10);
  const info = db
    .prepare(
      `INSERT INTO ly_user (username, password, nickname, phone, email, avatar, role, status)
       VALUES (?, ?, ?, ?, ?, ?, 'user', 1)`
    )
    .run(username, hash, nickname || username, phone || '', email || '', '/images/avatar/avatar-2.jpg');

  const user = db.prepare('SELECT * FROM ly_user WHERE id = ?').get(info.lastInsertRowid);
  return lyOk(res, { user: lyPublicUser(user) }, '注册成功');
});

// POST /api/user/login
router.post('/login', (req, res) => {
  const { username, password, captchaId, captchaCode } = req.body || {};
  if (!lyVerifyCaptcha(captchaId, captchaCode)) {
    return lyFail(res, '图形验证码错误或已过期', 1002);
  }
  if (!username || !password) return lyFail(res, '请输入用户名与密码', 1001);

  const user = db.prepare('SELECT * FROM ly_user WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(String(password), user.password)) {
    return lyFail(res, '用户名或密码错误', 1003);
  }
  if (!user.status) return lyFail(res, '该账号已被禁用，请联系管理员', 1005);

  const token = lySignToken(user);
  return lyOk(res, { token, user: lyPublicUser(user) }, '登录成功');
});

// POST /api/admin/register （后台注册：需要邀请码，注册为管理员）
router.post('/admin-register', (req, res) => {
  const { username, password, nickname, phone, email, captchaId, captchaCode, inviteCode } = req.body || {};
  if (!lyVerifyCaptcha(captchaId, captchaCode)) {
    return lyFail(res, '图形验证码错误或已过期', 1002);
  }
  if (String(inviteCode || '') !== (process.env.ADMIN_INVITE_CODE || 'LY2026')) {
    return lyFail(res, '管理员邀请码错误', 1006);
  }
  if (!USERNAME_RE.test(String(username || ''))) {
    return lyFail(res, '用户名须为 4—16 位字母、数字或下划线', 1001);
  }
  if (!PASSWORD_RE.test(String(password || ''))) {
    return lyFail(res, '密码须为 6—20 位且同时包含字母与数字', 1001);
  }
  if (db.prepare('SELECT id FROM ly_user WHERE username = ?').get(username)) {
    return lyFail(res, '用户名已存在', 1001);
  }

  const hash = bcrypt.hashSync(String(password), 10);
  db.prepare(
    `INSERT INTO ly_user (username, password, nickname, phone, email, avatar, role, status)
     VALUES (?, ?, ?, ?, ?, ?, 'admin', 1)`
  ).run(username, hash, nickname || username, phone || '', email || '', '/images/avatar/avatar-1.jpg');

  return lyOk(res, null, '管理员注册成功，请登录');
});

// GET /api/user/info
router.get('/info', lyAuthRequired, (req, res) => {
  const user = db.prepare('SELECT * FROM ly_user WHERE id = ?').get(req.user.id);
  if (!user) return lyFail(res, '用户不存在', 1004, 404);

  const stats = {
    orderCount: db.prepare('SELECT COUNT(*) AS n FROM ly_order WHERE user_id = ?').get(user.id).n,
    commentCount: db.prepare('SELECT COUNT(*) AS n FROM ly_comment WHERE user_id = ?').get(user.id).n,
  };
  return lyOk(res, { user: lyPublicUser(user), stats });
});

// PUT /api/user/info
router.put('/info', lyAuthRequired, (req, res) => {
  const { nickname, phone, email, avatar } = req.body || {};
  if (phone && !PHONE_RE.test(String(phone))) return lyFail(res, '请输入正确的手机号', 1001);
  if (email && !EMAIL_RE.test(String(email))) return lyFail(res, '请输入正确的邮箱', 1001);

  db.prepare(
    `UPDATE ly_user SET nickname = COALESCE(?, nickname), phone = COALESCE(?, phone),
     email = COALESCE(?, email), avatar = COALESCE(?, avatar) WHERE id = ?`
  ).run(nickname || null, phone || null, email || null, avatar || null, req.user.id);

  const user = db.prepare('SELECT * FROM ly_user WHERE id = ?').get(req.user.id);
  return lyOk(res, lyPublicUser(user), '资料已更新');
});

module.exports = router;
