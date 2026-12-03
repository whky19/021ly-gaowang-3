/*
 * 文件名：init-db.js
 * 功能：删除旧库并按 init.sql 重建 SQLite 数据库
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbFile = path.join(__dirname, 'taobao.db');
const sqlFile = path.join(__dirname, 'init.sql');

for (const suffix of ['', '-wal', '-shm']) {
  const file = dbFile + suffix;
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

const db = new Database(dbFile);
db.pragma('foreign_keys = ON');
db.exec(fs.readFileSync(sqlFile, 'utf8'));

const goods = db.prepare('SELECT COUNT(*) AS n FROM ly_goods').get().n;
const users = db.prepare('SELECT COUNT(*) AS n FROM ly_user').get().n;
console.log(`[init-db] done: ${goods} goods, ${users} users`);
db.close();
