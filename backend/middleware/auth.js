/*
 * 文件名：auth.js
 * 功能：JWT 签发与鉴权中间件（普通用户 / 管理员）
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'ly-taobao-24001010221-secret';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h';

function lySignToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    SECRET,
    { expiresIn: EXPIRES_IN }
  );
}

function lyReadToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(header.slice(7), SECRET);
  } catch (err) {
    return null;
  }
}

function lyAuthRequired(req, res, next) {
  const payload = lyReadToken(req);
  if (!payload) {
    return res.status(401).json({ code: 401, message: '未登录或登录已过期', data: null });
  }
  req.user = payload;
  next();
}

function lyAdminRequired(req, res, next) {
  const payload = lyReadToken(req);
  if (!payload) {
    return res.status(401).json({ code: 401, message: '未登录或登录已过期', data: null });
  }
  if (payload.role !== 'admin') {
    return res.status(403).json({ code: 403, message: '无管理员权限', data: null });
  }
  req.user = payload;
  next();
}

module.exports = { lySignToken, lyReadToken, lyAuthRequired, lyAdminRequired };
