/*
 * 文件名：response.js
 * 功能：统一 { code, message, data } 响应封装
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
function lyOk(res, data = null, message = 'ok') {
  return res.json({ code: 0, message, data });
}

function lyFail(res, message = '操作失败', code = 1, status = 200) {
  return res.status(status).json({ code, message, data: null });
}

function lyPage(query, defaultSize = 12, maxSize = 50) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const size = Math.min(maxSize, Math.max(1, parseInt(query.size, 10) || defaultSize));
  return { page, size, offset: (page - 1) * size };
}

function lyParseJson(text, fallback = []) {
  try {
    const value = JSON.parse(text);
    return Array.isArray(value) ? value : fallback;
  } catch (err) {
    return fallback;
  }
}

function lyGoodsRow(row) {
  if (!row) return null;
  return {
    ...row,
    images: lyParseJson(row.images),
    price: Number(row.price),
    original_price: row.original_price == null ? null : Number(row.original_price),
  };
}

module.exports = { lyOk, lyFail, lyPage, lyParseJson, lyGoodsRow };
