/*
 * 文件名：captcha.js
 * 功能：服务端图形验证码（SVG + 内存校验，5 分钟有效）
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const crypto = require('crypto');

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const store = new Map();
const TTL = 5 * 60 * 1000;

function lyRandomCode(length = 4) {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += CHARS[crypto.randomInt(0, CHARS.length)];
  }
  return code;
}

function lyRandomColor(min = 30, max = 150) {
  const n = () => crypto.randomInt(min, max).toString(16).padStart(2, '0');
  return `#${n()}${n()}${n()}`;
}

function lyBuildSvg(code) {
  const width = 132;
  const height = 44;
  const letters = code
    .split('')
    .map((ch, i) => {
      const x = 16 + i * 28;
      const y = 30 + crypto.randomInt(-3, 4);
      const rotate = crypto.randomInt(-22, 23);
      const color = lyRandomColor(30, 130);
      return `<text x="${x}" y="${y}" fill="${color}" font-size="26" font-family="Arial,Helvetica,sans-serif" font-weight="700" transform="rotate(${rotate} ${x} ${y})">${ch}</text>`;
    })
    .join('');

  let noise = '';
  for (let i = 0; i < 5; i += 1) {
    const x1 = crypto.randomInt(0, width);
    const y1 = crypto.randomInt(0, height);
    const x2 = crypto.randomInt(0, width);
    const y2 = crypto.randomInt(0, height);
    noise += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lyRandomColor(120, 200)}" stroke-width="1" opacity="0.55"/>`;
  }
  for (let i = 0; i < 28; i += 1) {
    const cx = crypto.randomInt(0, width);
    const cy = crypto.randomInt(0, height);
    noise += `<circle cx="${cx}" cy="${cy}" r="1" fill="${lyRandomColor(100, 190)}" opacity="0.6"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#fff7f2"/><rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" fill="none" stroke="#ffd9c7"/>${noise}${letters}</svg>`;
}

function lyCreateCaptcha() {
  const code = lyRandomCode();
  const id = crypto.randomUUID();
  const expiresAt = Date.now() + TTL;
  store.set(id, { code: code.toUpperCase(), expiresAt });

  // 清理过期验证码，避免内存持续增长
  for (const [key, item] of store) {
    if (item.expiresAt < Date.now()) store.delete(key);
  }

  const svg = lyBuildSvg(code);
  return {
    captchaId: id,
    image: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
    expiresIn: TTL,
  };
}

function lyVerifyCaptcha(id, code) {
  if (!id || !code) return false;
  const item = store.get(String(id));
  if (!item) return false;
  store.delete(String(id));
  if (item.expiresAt < Date.now()) return false;
  return item.code === String(code).trim().toUpperCase();
}

module.exports = { lyCreateCaptcha, lyVerifyCaptcha };
