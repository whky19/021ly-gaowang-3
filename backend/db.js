/*
 * 文件名：db.js
 * 功能：SQLite 数据库连接与初始化（better-sqlite3）
 * 姓名：卢阳    学号：24001010221
 * 时间：2026-12-03
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_FILE = path.join(__dirname, 'taobao.db');
const INIT_SQL = path.join(__dirname, 'init.sql');

const db = new Database(DB_FILE);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// 首次启动或数据库被删除时，自动执行 init.sql 重建表与测试数据
const hasTable = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'ly_goods'")
  .get();

if (!hasTable) {
  const sql = fs.readFileSync(INIT_SQL, 'utf8');
  db.exec(sql);
  console.log('[db] database initialised from init.sql');
}

module.exports = db;
