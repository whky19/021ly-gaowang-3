# 数据库文档（Database Document）

> 姓名：卢阳　学号：24001010221
> 项目：淘宝商城 PC 端 · 高级网页设计 I 三级项目
> 数据库：SQLite 3（`backend/taobao.db`）　驱动：better-sqlite3
> 建库脚本：`backend/init.sql`　导出文件：`24001010221-luyang.sql`
> 更新时间：2026-12-03

## 一、数据库概况

| 项目 | 内容 |
| --- | --- |
| 数据库类型 | SQLite 3，单文件数据库 |
| 文件位置 | `backend/taobao.db`（运行时生成，已加入 .gitignore） |
| 字符集 | UTF-8 |
| 外键 | 开启 `PRAGMA foreign_keys = ON` |
| 表数量 | 5 张：用户、分类、商品、订单、评论 |
| 测试数据 | 12 用户、8 分类、28 商品、22 订单、24 评价 |
| 重建方式 | `cd backend && npm run init-db` |
| 导出脚本 | `24001010221-luyang.sql`（建表 + 全部测试数据） |

### 1.1 实体关系

```text
┌────────────┐        ┌────────────┐        ┌────────────┐
│  ly_user   │ 1    n │  ly_order  │ n    1 │  ly_goods  │ n    1 ┌─────────────┐
│  用户       │────────│  订单       │────────│  商品       │────────│ ly_category │
└────────────┘        └────────────┘        └────────────┘        │  分类        │
      │ 1                                            │ 1          └─────────────┘
      │                                              │
      │ n                                            │ n
      └──────────────► ly_comment ◄──────────────────┘
                        评价
```

关系说明：

- 一个用户可以有多个订单；一个订单只属于一个用户。
- 一个分类可以有多件商品；一件商品只属于一个分类。
- 一个订单对应一件商品（演示项目采用「一行一商品」的订单明细模型）。
- 一个用户可以对多件商品发表评价；一件商品可以有多条评价。
- 删除商品 / 用户时，后端在事务中清理其关联订单与评价，避免外键冲突。

## 二、表结构

### 2.1 ly_user（用户表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | INTEGER | PK AUTOINCREMENT | 用户 ID |
| username | TEXT | NOT NULL UNIQUE | 登录用户名，4—16 位字母 / 数字 / 下划线 |
| password | TEXT | NOT NULL | bcrypt 哈希后的密码，禁止明文 |
| nickname | TEXT |  | 昵称 |
| phone | TEXT |  | 手机号 |
| email | TEXT |  | 邮箱 |
| avatar | TEXT |  | 本地头像路径 |
| role | TEXT | NOT NULL DEFAULT 'user' | `user` / `admin` |
| status | INTEGER | NOT NULL DEFAULT 1 | 1 正常 / 0 禁用 |
| created_at | TEXT | NOT NULL DEFAULT (datetime('now','localtime')) | 注册时间 |

### 2.2 ly_category（分类表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | INTEGER | PK AUTOINCREMENT | 分类 ID |
| name | TEXT | NOT NULL | 分类名称 |
| badge | TEXT |  | 导航左侧圆形徽标文字（如「手」） |
| sort | INTEGER | NOT NULL DEFAULT 0 | 排序值，越小越靠前 |
| created_at | TEXT | NOT NULL DEFAULT (datetime('now','localtime')) | 创建时间 |

### 2.3 ly_goods（商品表，主数据）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | INTEGER | PK AUTOINCREMENT | 商品 ID |
| category_id | INTEGER | NOT NULL REFERENCES ly_category(id) | 所属分类 |
| title | TEXT | NOT NULL | 商品标题 |
| subtitle | TEXT |  | 卖点 / 规格简述 |
| price | REAL | NOT NULL | 现价 |
| original_price | REAL |  | 原价 |
| stock | INTEGER | NOT NULL DEFAULT 0 | 库存 |
| sales | INTEGER | NOT NULL DEFAULT 0 | 销量 |
| cover | TEXT |  | 封面图本地路径 |
| images | TEXT |  | 多图 JSON 字符串数组 |
| detail | TEXT |  | 图文详情 HTML |
| status | INTEGER | NOT NULL DEFAULT 1 | 1 上架 / 0 下架 |
| is_recommend | INTEGER | NOT NULL DEFAULT 0 | 1 首页推荐 |
| tag | TEXT |  | 营销标签（如「官方立减」） |
| created_at | TEXT | NOT NULL DEFAULT (datetime('now','localtime')) | 上架时间 |

### 2.4 ly_order（订单表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | INTEGER | PK AUTOINCREMENT | 订单 ID |
| user_id | INTEGER | NOT NULL REFERENCES ly_user(id) | 下单用户 |
| goods_id | INTEGER | NOT NULL REFERENCES ly_goods(id) | 商品 |
| quantity | INTEGER | NOT NULL DEFAULT 1 | 数量 |
| total | REAL | NOT NULL | 订单金额 |
| status | TEXT | NOT NULL DEFAULT '待付款' | 待付款 / 待发货 / 待收货 / 已完成 / 已取消 |
| address | TEXT |  | 收货信息（地址 + 收货人 + 手机号） |
| created_at | TEXT | NOT NULL DEFAULT (datetime('now','localtime')) | 下单时间 |

### 2.5 ly_comment（评价表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | INTEGER | PK AUTOINCREMENT | 评价 ID |
| goods_id | INTEGER | NOT NULL REFERENCES ly_goods(id) | 商品 |
| user_id | INTEGER | NOT NULL REFERENCES ly_user(id) | 评价用户 |
| content | TEXT | NOT NULL | 评价内容（≤ 300 字） |
| rating | INTEGER | NOT NULL DEFAULT 5 | 评分 1—5 |
| created_at | TEXT | NOT NULL DEFAULT (datetime('now','localtime')) | 评价时间 |

## 三、建表顺序

`init.sql` 严格按外键依赖顺序执行：

1. `PRAGMA foreign_keys = ON;`
2. 逆序删除旧表：`ly_comment` → `ly_order` → `ly_goods` → `ly_category` → `ly_user`
3. 创建 `ly_user`
4. 创建 `ly_category`
5. 创建 `ly_goods`
6. 创建 `ly_order`
7. 创建 `ly_comment`
8. 按同样顺序插入测试数据

完整 SQL 见：

- `backend/init.sql`（运行脚本）
- `24001010221-luyang.sql`（提交用导出文件，内容与 init.sql 一致）

## 四、测试数据

### 4.1 用户（12 条）

| id | username | 昵称 | 角色 | 密码 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | admin | 卢阳 | admin | admin123 | 管理员，后台演示 |
| 2 | luyang | 卢阳 | user | ly123456 | 普通用户，5 笔订单、3 条评价 |
| 3 | xiaoyu | 小雨 | user | ly123456 | 测试用户 |
| 4 | azhe | 阿哲 | user | ly123456 | 测试用户 |
| 5 | taozi | 桃子 | user | ly123456 | 测试用户 |
| 6 | mumu | 木木 | user | ly123456 | 测试用户 |
| 7 | dapeng | 大鹏 | user | ly123456 | 测试用户 |
| 8 | yiyi | 一一 | user | ly123456 | 测试用户 |
| 9 | ali | 阿离 | user | ly123456 | 测试用户 |
| 10 | xiaobei | 小北 | user | ly123456 | 测试用户 |
| 11 | tangtang | 糖糖 | user | ly123456 | 测试用户 |
| 12 | laozhou | 老周 | user | ly123456 | 测试用户 |

> 数据库中的 password 字段均为 bcrypt 哈希，例如 admin123 对应 `$2a$10$WH8PgXeEwQMBsiy6OZixse2K1YTv/5IaynEuXpuZ1eT6Zp9HiD/4C`。

### 4.2 分类（8 条）

| id | name | badge | sort | 商品数 |
| --- | --- | --- | --- | --- |
| 1 | 手机数码 | 手 | 1 | 3 |
| 2 | 电脑办公 | 电 | 2 | 4 |
| 3 | 家用电器 | 家 | 3 | 4 |
| 4 | 服饰鞋包 | 服 | 4 | 4 |
| 5 | 美妆个护 | 美 | 5 | 3 |
| 6 | 食品生鲜 | 食 | 6 | 4 |
| 7 | 家居生活 | 居 | 7 | 3 |
| 8 | 运动户外 | 动 | 8 | 3 |

### 4.3 商品（28 条，覆盖 8 个分类）

| 分类 | 商品 |
| --- | --- |
| 手机数码 | iPhone 13 Pro、三星 Galaxy S10、vivo X21 |
| 电脑办公 | MacBook Pro 14、华为 MateBook X Pro、iPad mini 2021、三星 Galaxy Tab S8+ |
| 家用电器 | 智能微波炉、破壁料理机、电磁炉、手持料理棒 |
| 服饰鞋包 | 男士格纹衬衫、黑色晚礼服、Prada 手提包、Nike Air Jordan 1 |
| 美妆个护 | 丝绒哑光口红、Chanel Coco Noir、Olay 沐浴露 |
| 食品生鲜 | 洋槐蜂蜜、雀巢咖啡、丹东草莓、新西兰牛奶 |
| 家居生活 | 意式布艺沙发、北欧台灯、樱桃木床头柜 |
| 运动户外 | 碳素网球拍、7 号篮球、川崎 Z800 摩托车 |

每件商品的 `images` 字段保存 1—3 张本地图片路径，例如：

```json
["/images/goods/g01-1.jpg", "/images/goods/g01-2.jpg", "/images/goods/g01-3.jpg"]
```

商品 `created_at` 分布在 2026-11-27 至 2026-12-03，用于仪表盘「近 7 天新增商品」折线图。

### 4.4 订单（22 条）

- 覆盖 5 种状态：待付款、待发货、待收货、已完成、已取消。
- 覆盖 9 个用户、20 件商品。
- 时间分布在 2026-11-26 至 2026-12-03。
- 金额为商品现价 × 数量，由后端下单接口按数据库价格重新计算，前端不能篡改。

### 4.5 评价（24 条）

- 覆盖 10 件商品，评分 4—5 分。
- 评价内容为中文真实使用感受，用于详情页「用户评价」Tab 与商品评分。
- 关联用户昵称与本地头像路径。

## 五、数据库重建与验证

### 5.1 一键重建

```bash
cd backend
npm install          # 首次运行安装 better-sqlite3 等依赖
npm run init-db      # 删除旧库并按 init.sql 重建
```

期望输出：

```text
[init-db] done: 28 goods, 12 users
```

### 5.2 验证表与数量

```bash
node -e "const db=require('better-sqlite3')('taobao.db'); console.log(db.prepare('select name from sqlite_master where type=\'table\'').all()); console.log(db.prepare('select count(*) n from ly_goods').get());"
```

或在 VS Code 安装 SQLite Viewer 插件，打开 `backend/taobao.db` 查看 5 张表。

### 5.3 从导出 SQL 重建

```bash
# 方式一：使用 sqlite3 命令行
sqlite3 backend/taobao.db < 24001010221-luyang.sql

# 方式二：在 backend 目录执行 Node 脚本
node -e "const fs=require('fs');const D=require('better-sqlite3');const db=new D('taobao.db');db.pragma('foreign_keys = ON');db.exec(fs.readFileSync('../24001010221-luyang.sql','utf8'));console.log('rebuilt')"
```

### 5.4 常用查询

```sql
-- 商品列表（带分类）
SELECT g.id, g.title, g.price, g.stock, c.name AS category
FROM ly_goods g JOIN ly_category c ON c.id = g.category_id
ORDER BY g.sales DESC;

-- 各分类商品数量（仪表盘柱状图）
SELECT c.name, COUNT(g.id) AS value
FROM ly_category c LEFT JOIN ly_goods g ON g.category_id = c.id
GROUP BY c.id ORDER BY c.sort;

-- 近 7 天新增商品（仪表盘折线图）
SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS count
FROM ly_goods GROUP BY day ORDER BY day;

-- 用户订单
SELECT o.id, o.total, o.status, g.title
FROM ly_order o JOIN ly_goods g ON g.id = o.goods_id
WHERE o.user_id = 2 ORDER BY o.created_at DESC;
```

## 六、seed.json 结构（辅助说明）

`data/seed.json` 是与数据库一致的 JSON 视图，便于快速查看数据，不参与运行时读写。结构如下：

```json
{
  "meta": { "name": "卢阳", "studentId": "24001010221", "project": "淘宝网 PC 端", "path": "A" },
  "categories": [{ "id": 1, "name": "手机数码", "badge": "手", "sort": 1 }],
  "goods": [{ "id": 1, "category_id": 1, "title": "...", "price": 5999, "images": ["..."], "detail": "<p>...</p>" }],
  "users": [{ "id": 1, "username": "admin", "nickname": "卢阳", "role": "admin", "status": 1 }],
  "orders": [{ "id": 1, "user_id": 2, "goods_id": 1, "quantity": 1, "total": 5999, "status": "已完成" }],
  "comments": [{ "id": 1, "goods_id": 1, "user_id": 2, "content": "...", "rating": 5 }]
}
```

> 运行时真实数据以 SQLite 为准；seed.json 仅作为结构说明与数据备份参考。

## 七、安全与规范

- 密码使用 bcrypt（cost 10）哈希，数据库不保存明文。
- 所有 SQL 使用 better-sqlite3 参数化查询，避免 SQL 注入。
- 管理接口统一校验 JWT 与 `role`，未登录返回 401。
- `.gitignore` 忽略 `backend/taobao.db`、`*.db-wal`、`*.db-shm` 与 `.env`，避免敏感数据与运行产物入库。
- 提交的 `24001010221-luyang.sql` 只包含表结构与演示测试数据，不包含真实密钥。
