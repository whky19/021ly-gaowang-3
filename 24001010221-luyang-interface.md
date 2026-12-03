# 接口文档（Interface Document）

> 姓名：卢阳　学号：24001010221
> 项目：淘宝商城 PC 端 · 高级网页设计 I 三级项目
> 后端：Node.js + Express + SQLite（路径 A）
> 更新时间：2026-12-03

## 一、通用约定

- Base URL：`http://localhost:3000`
- 数据格式：`Content-Type: application/json`
- 鉴权方式：登录成功后获得 JWT，后续请求头携带：

```http
Authorization: Bearer <token>
```

- 统一响应结构：

```json
{ "code": 0, "message": "ok", "data": {} }
```

- 未登录 / token 过期：

```json
{ "code": 401, "message": "未登录或登录已过期", "data": null }
```

- 分页参数：`page` 从 1 开始，`size` 默认 12（后台 8—10），返回 `total`、`page`、`size`、`list`。

### 1.1 业务状态码

| code | 含义 | HTTP 状态 |
| --- | --- | --- |
| 0 | 成功 | 200 |
| 401 | 未登录 / token 失效 | 401 |
| 403 | 无管理员权限 | 403 |
| 1001 | 参数校验失败 | 200 |
| 1002 | 图形验证码错误 / 过期 | 200 |
| 1003 | 用户名或密码错误 | 200 |
| 1004 | 资源不存在 | 404 |
| 1005 | 账号被禁用 | 200 |
| 1006 | 管理员邀请码错误 | 200 |
| 1007 | 下单失败（库存等） | 200 |
| 1008 | 订单状态不可支付 | 200 |
| 1009 | 分类下存在商品，禁止删除 | 200 |
| 1010 | 不能取消自己的管理员权限 | 200 |
| 1011 | 不能删除当前登录账号 | 200 |
| 1012 | AI 服务暂时不可用 | 200 |

### 1.2 接口总览（36 个）

| 分组 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 公共 | GET | `/api/health` | 健康检查 |
| 分类 | GET | `/api/category/list` | 分类列表（含商品数） |
| 商品 | GET | `/api/goods/list` | 商品分页列表 / 筛选 / 排序 |
| 商品 | GET | `/api/goods/search` | 关键词搜索 + 分页 |
| 商品 | GET | `/api/goods/recommend` | 首页推荐商品 |
| 商品 | GET | `/api/goods/detail` | 商品详情 + 评价 + 相关推荐 |
| 评价 | GET | `/api/comment/list` | 按商品查询评价 |
| 用户 | GET | `/api/user/captcha` | 获取图形验证码 |
| 用户 | POST | `/api/user/register` | 注册 |
| 用户 | POST | `/api/user/login` | 登录 |
| 用户 | POST | `/api/user/admin-register` | 管理员注册（邀请码） |
| 用户 | GET | `/api/user/info` | 当前用户信息（需 token） |
| 用户 | PUT | `/api/user/info` | 修改当前用户资料（需 token） |
| 订单 | POST | `/api/order` | 创建订单（需 token） |
| 订单 | GET | `/api/order/list` | 我的订单（需 token） |
| 订单 | POST | `/api/order/:id/pay` | 模拟支付（需 token） |
| 评价 | POST | `/api/comment` | 发表评价（需 token） |
| AI | GET | `/api/ai/status` | AI 服务状态 |
| AI | POST | `/api/ai/chat` | AI 商品导购 |
| 后台 | GET | `/api/admin/goods/list` | 后台商品列表（搜索 / 分页） |
| 后台 | POST | `/api/admin/goods` | 新增商品 |
| 后台 | PUT | `/api/admin/goods/:id` | 修改商品 |
| 后台 | DELETE | `/api/admin/goods/:id` | 删除商品 |
| 后台 | GET | `/api/admin/category/list` | 后台分类列表 |
| 后台 | POST | `/api/admin/category` | 新增分类 |
| 后台 | PUT | `/api/admin/category/:id` | 修改分类 |
| 后台 | DELETE | `/api/admin/category/:id` | 删除分类 |
| 后台 | GET | `/api/admin/user/list` | 后台用户列表 |
| 后台 | POST | `/api/admin/user` | 新增用户 |
| 后台 | PUT | `/api/admin/user/:id` | 修改用户 |
| 后台 | DELETE | `/api/admin/user/:id` | 删除用户 |
| 后台 | GET | `/api/admin/order/list` | 后台订单列表 |
| 后台 | PUT | `/api/admin/order/:id` | 修改订单状态 |
| 后台 | GET | `/api/admin/comment/list` | 后台评价列表 |
| 后台 | DELETE | `/api/admin/comment/:id` | 删除评价 |
| 后台 | GET | `/api/admin/stat/overview` | 仪表盘统计 |

---

## 二、公共与分类

### 2.1 健康检查

`GET /api/health`

- 请求参数：无
- 响应示例：

```json
{ "code": 0, "message": "ok", "data": { "service": "ly-taobao", "time": "2026-12-03T06:05:11.323Z" } }
```

### 2.2 分类列表

`GET /api/category/list`

- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "id": 1, "name": "手机数码", "badge": "手", "sort": 1, "created_at": "2026-12-03 13:56:35", "goods_count": 3 },
    { "id": 2, "name": "电脑办公", "badge": "电", "sort": 2, "created_at": "2026-12-03 13:56:35", "goods_count": 4 }
  ]
}
```

---

## 三、商品与评价

### 3.1 商品列表

`GET /api/goods/list`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 12，最大 50 |
| categoryId | number | 否 | 分类 id |
| kw | string | 否 | 标题 / 副标题 / 标签关键词 |
| sort | string | 否 | `default` / `sales` / `price_asc` / `price_desc` / `newest` |

响应示例（截取）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 28,
    "page": 1,
    "size": 12,
    "list": [
      {
        "id": 1,
        "category_id": 1,
        "category_name": "手机数码",
        "title": "Apple iPhone 13 Pro 远峰蓝 256GB 5G手机",
        "subtitle": "A15仿生芯片 · 超视网膜XDR屏 · 三摄系统",
        "price": 5999,
        "original_price": 6799,
        "stock": 120,
        "sales": 3286,
        "cover": "/images/goods/g01-1.jpg",
        "images": ["/images/goods/g01-1.jpg", "/images/goods/g01-2.jpg", "/images/goods/g01-3.jpg"],
        "status": 1,
        "is_recommend": 1,
        "tag": "官方立减",
        "created_at": "2026-11-27 09:10:00"
      }
    ]
  }
}
```

### 3.2 商品搜索

`GET /api/goods/search?kw=手机&page=1&size=12&sort=default&categoryId=1`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| kw | string | 是 | 关键词；为空返回空列表 |
| page / size | number | 否 | 分页 |
| sort | string | 否 | 同上 |
| categoryId | number | 否 | 限定分类 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 3,
    "page": 1,
    "size": 12,
    "kw": "手机",
    "list": [
      { "id": 1, "title": "Apple iPhone 13 Pro 远峰蓝 256GB 5G手机", "price": 5999, "cover": "/images/goods/g01-1.jpg" }
    ]
  }
}
```

### 3.3 推荐商品

`GET /api/goods/recommend?limit=10&categoryId=1`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| limit | number | 否 | 默认 10，最大 20 |
| categoryId | number | 否 | 限定分类 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "id": 19, "title": "天然洋槐蜂蜜 500g 农家自产", "price": 59.9, "cover": "/images/goods/g19-1.jpg", "sales": 6800, "is_recommend": 1 }
  ]
}
```

### 3.4 商品详情

`GET /api/goods/detail?id=1`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | number | 是 | 商品 id |

响应示例（截取）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "goods": {
      "id": 1,
      "title": "Apple iPhone 13 Pro 远峰蓝 256GB 5G手机",
      "price": 5999,
      "original_price": 6799,
      "stock": 120,
      "sales": 3286,
      "images": ["/images/goods/g01-1.jpg", "/images/goods/g01-2.jpg", "/images/goods/g01-3.jpg"],
      "detail": "<p>6.1 英寸超视网膜 XDR 显示屏...</p><ul><li>屏幕：6.1 英寸 OLED</li></ul>",
      "category_name": "手机数码"
    },
    "comments": [
      { "id": 1, "content": "手机成色很好，系统流畅，拍照效果超出预期。", "rating": 5, "nickname": "卢阳", "avatar": "/images/avatar/avatar-1.jpg", "created_at": "2026-11-28 10:20:00" }
    ],
    "related": [
      { "id": 2, "title": "三星 Galaxy S10 8GB+128GB 曲面屏手机", "price": 2299, "cover": "/images/goods/g02-1.jpg" }
    ],
    "ratingAvg": "4.7",
    "commentCount": 3
  }
}
```

### 3.5 评价列表

`GET /api/comment/list?goodsId=1`

- 请求参数：`goodsId`（必填）
- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "id": 1, "goods_id": 1, "user_id": 2, "content": "手机成色很好，系统流畅，拍照效果超出预期。", "rating": 5, "nickname": "卢阳", "avatar": "/images/avatar/avatar-1.jpg", "created_at": "2026-11-28 10:20:00" }
  ]
}
```

### 3.6 发表评价（需登录）

`POST /api/comment`

请求体：

```json
{ "goodsId": 1, "content": "手机很好用，拍照清晰。", "rating": 5 }
```

响应示例：

```json
{ "code": 0, "message": "评价成功", "data": { "id": 25 } }
```

---

## 四、用户与登录

### 4.1 获取图形验证码

`GET /api/user/captcha`

- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "captchaId": "738c8deb-c7c4-4487-a816-57b7af33f442",
    "image": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0i...",
    "expiresIn": 300000
  }
}
```

> 前端将 `image` 绘制到 Canvas，提交时回传 `captchaId` 与用户输入的 `captchaCode`。

### 4.2 注册

`POST /api/user/register`

请求体：

```json
{
  "username": "luyang",
  "password": "ly123456",
  "nickname": "卢阳",
  "phone": "13800000002",
  "email": "luyang@example.com",
  "captchaId": "738c8deb-c7c4-4487-a816-57b7af33f442",
  "captchaCode": "9FLA"
}
```

响应示例：

```json
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "user": { "id": 13, "username": "luyang", "nickname": "卢阳", "phone": "13800000002", "email": "luyang@example.com", "role": "user", "status": 1 }
  }
}
```

错误示例：

```json
{ "code": 1001, "message": "用户名已存在", "data": null }
{ "code": 1002, "message": "图形验证码错误或已过期", "data": null }
```

### 4.3 登录

`POST /api/user/login`

请求体：

```json
{
  "username": "luyang",
  "password": "ly123456",
  "captchaId": "738c8deb-c7c4-4487-a816-57b7af33f442",
  "captchaCode": "9FLA"
}
```

响应示例：

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": 2, "username": "luyang", "nickname": "卢阳", "role": "user", "status": 1, "avatar": "/images/avatar/avatar-1.jpg" }
  }
}
```

错误示例：

```json
{ "code": 1003, "message": "用户名或密码错误", "data": null }
```

### 4.4 管理员注册

`POST /api/user/admin-register`

请求体：

```json
{
  "username": "admin2",
  "password": "admin123",
  "nickname": "管理员二号",
  "inviteCode": "LY2026",
  "captchaId": "xxx",
  "captchaCode": "AB12"
}
```

响应示例：

```json
{ "code": 0, "message": "管理员注册成功，请登录", "data": null }
```

### 4.5 当前用户信息（需 token）

`GET /api/user/info`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "user": { "id": 2, "username": "luyang", "nickname": "卢阳", "phone": "13800000002", "email": "luyang@example.com", "avatar": "/images/avatar/avatar-1.jpg", "role": "user", "status": 1, "created_at": "2026-11-21 10:12:00" },
    "stats": { "orderCount": 5, "commentCount": 3 }
  }
}
```

### 4.6 修改资料（需 token）

`PUT /api/user/info`

请求体：

```json
{ "nickname": "卢阳", "phone": "13800000002", "email": "luyang@example.com" }
```

响应示例：

```json
{ "code": 0, "message": "资料已更新", "data": { "id": 2, "nickname": "卢阳", "phone": "13800000002", "email": "luyang@example.com", "role": "user" } }
```

---

## 五、订单

### 5.1 创建订单（需 token）

`POST /api/order`

请求体：

```json
{
  "items": [
    { "goodsId": 19, "quantity": 1 },
    { "goodsId": 16, "quantity": 2 }
  ],
  "receiver": "卢阳",
  "phone": "13800000002",
  "address": "辽宁省大连市甘井子区软件园路 8 号"
}
```

响应示例：

```json
{
  "code": 0,
  "message": "下单成功",
  "data": {
    "orders": [
      { "id": 23, "goodsId": 19, "quantity": 1, "total": 59.9 },
      { "id": 24, "goodsId": 16, "quantity": 2, "total": 438 }
    ],
    "address": "辽宁省大连市甘井子区软件园路 8 号 卢阳 13800000002"
  }
}
```

错误示例：

```json
{ "code": 1007, "message": "「天然洋槐蜂蜜 500g 农家自产」库存不足", "data": null }
{ "code": 401, "message": "未登录或登录已过期", "data": null }
```

### 5.2 我的订单（需 token）

`GET /api/order/list`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 20,
      "user_id": 2,
      "goods_id": 13,
      "quantity": 1,
      "total": 499,
      "status": "待发货",
      "address": "辽宁省大连市软件园路8号 卢阳 13800000002",
      "created_at": "2026-12-03 09:40:00",
      "goods_title": "黑色女士晚礼服 气质修身长裙",
      "goods_cover": "/images/goods/g13-1.jpg",
      "goods_price": 499
    }
  ]
}
```

### 5.3 模拟支付（需 token）

`POST /api/order/:id/pay`

- 路径参数：`id` 订单 id
- 请求体：无
- 响应示例：

```json
{ "code": 0, "message": "支付成功（模拟）", "data": { "id": 20, "status": "待发货" } }
```

---

## 六、AI 导购

### 6.1 AI 状态

`GET /api/ai/status`

响应示例：

```json
{ "code": 0, "message": "ok", "data": { "configured": false, "model": "qwen-plus", "fallback": "本地规则推荐" } }
```

### 6.2 AI 导购对话

`POST /api/ai/chat`

请求体：

```json
{
  "message": "想买一款 3000 元以内的拍照手机",
  "history": [
    { "role": "user", "content": "你好" },
    { "role": "assistant", "content": "你好，我是淘宝 AI 导购助手。" }
  ]
}
```

响应示例（本地降级模式）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "mode": "local",
    "reply": "我看你在找「手机数码」类商品，并把预算控制在 3000 元以内。1. 三星 Galaxy S10...",
    "goods": [
      { "id": 2, "title": "三星 Galaxy S10 8GB+128GB 曲面屏手机", "price": 2299, "cover": "/images/goods/g02-1.jpg" },
      { "id": 3, "title": "vivo X21 全面屏智能手机 6GB+128GB", "price": 1399, "cover": "/images/goods/g03-1.jpg" }
    ],
    "notice": "当前使用本地智能推荐（未配置或未连通大模型 API Key）..."
  }
}
```

大模型模式返回 `mode: "llm"`，`notice` 为「由大模型 qwen-plus 实时生成推荐。」。

---

## 七、后台接口（全部需管理员 token）

> 以下接口均需请求头 `Authorization: Bearer <admin token>`；未登录返回 HTTP 401 + `code: 401`，非管理员返回 403。

### 7.1 商品列表

`GET /api/admin/goods/list?page=1&size=10&kw=&categoryId=&status=`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 28,
    "page": 1,
    "size": 10,
    "list": [
      { "id": 28, "title": "川崎 Z800 运动摩托车 四缸街车", "category_name": "运动户外", "price": 28999, "stock": 5, "sales": 12, "status": 1, "is_recommend": 0, "cover": "/images/goods/g28-1.jpg" }
    ]
  }
}
```

### 7.2 新增商品

`POST /api/admin/goods`

请求体：

```json
{
  "title": "测试商品",
  "subtitle": "接口测试",
  "categoryId": 1,
  "price": 99.9,
  "originalPrice": 129.9,
  "stock": 10,
  "sales": 0,
  "cover": "/images/goods/g01-1.jpg",
  "images": "/images/goods/g01-1.jpg\n/images/goods/g01-2.jpg",
  "detail": "<p>测试详情</p>",
  "status": 1,
  "isRecommend": 0,
  "tag": "测试"
}
```

响应示例：

```json
{ "code": 0, "message": "商品新增成功", "data": { "id": 29 } }
```

### 7.3 修改商品

`PUT /api/admin/goods/:id`

请求体同新增商品；响应：

```json
{ "code": 0, "message": "商品修改成功", "data": { "id": 29 } }
```

### 7.4 删除商品

`DELETE /api/admin/goods/:id`

响应示例：

```json
{ "code": 0, "message": "商品已删除（关联订单与评价一并清理）", "data": { "id": 29 } }
```

### 7.5 分类列表

`GET /api/admin/category/list?page=1&size=10&kw=`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "list": [{ "id": 1, "name": "手机数码", "badge": "手", "sort": 1, "goods_count": 3, "created_at": "2026-12-03 13:56:35" }]
  }
}
```

### 7.6 新增分类

`POST /api/admin/category`

请求体：

```json
{ "name": "测试分类", "badge": "测", "sort": 99 }
```

响应示例：

```json
{ "code": 0, "message": "分类新增成功", "data": { "id": 9 } }
```

### 7.7 修改分类

`PUT /api/admin/category/:id`

请求体同新增；响应：

```json
{ "code": 0, "message": "分类修改成功", "data": { "id": 9 } }
```

### 7.8 删除分类

`DELETE /api/admin/category/:id`

成功：

```json
{ "code": 0, "message": "分类已删除", "data": { "id": 9 } }
```

分类下有商品：

```json
{ "code": 1009, "message": "该分类下还有 3 件商品，请先转移或删除商品", "data": null }
```

### 7.9 用户列表

`GET /api/admin/user/list?page=1&size=10&kw=&role=`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 12,
    "page": 1,
    "size": 10,
    "list": [
      { "id": 1, "username": "admin", "nickname": "卢阳", "phone": "13800000001", "email": "admin@lyshop.com", "avatar": "/images/avatar/avatar-1.jpg", "role": "admin", "status": 1, "created_at": "2026-11-20 09:00:00", "order_count": 0 }
    ]
  }
}
```

### 7.10 新增用户

`POST /api/admin/user`

请求体：

```json
{
  "username": "testuser",
  "password": "ly123456",
  "nickname": "测试用户",
  "phone": "13900001111",
  "email": "test@example.com",
  "role": "user",
  "status": 1
}
```

响应示例：

```json
{ "code": 0, "message": "用户新增成功", "data": { "id": 13 } }
```

### 7.11 修改用户

`PUT /api/admin/user/:id`

请求体：

```json
{ "nickname": "测试用户", "phone": "13900001111", "email": "test@example.com", "role": "user", "status": 0 }
```

响应示例：

```json
{ "code": 0, "message": "用户信息已更新", "data": { "id": 13 } }
```

### 7.12 删除用户

`DELETE /api/admin/user/:id`

成功：

```json
{ "code": 0, "message": "用户已删除（关联订单与评价一并清理）", "data": { "id": 13 } }
```

不能删除自己：

```json
{ "code": 1011, "message": "不能删除当前登录账号", "data": null }
```

### 7.13 订单列表

`GET /api/admin/order/list?page=1&size=10&kw=&status=`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 22,
    "page": 1,
    "size": 10,
    "list": [
      { "id": 22, "user_id": 10, "goods_id": 28, "quantity": 1, "total": 28999, "status": "待付款", "address": "辽宁省大连市普兰店区 小北 13800000010", "created_at": "2026-12-03 15:30:00", "goods_title": "川崎 Z800 运动摩托车 四缸街车", "goods_cover": "/images/goods/g28-1.jpg", "username": "xiaobei", "nickname": "小北" }
    ]
  }
}
```

### 7.14 修改订单状态

`PUT /api/admin/order/:id`

请求体：

```json
{ "status": "已完成" }
```

响应示例：

```json
{ "code": 0, "message": "订单状态已更新", "data": { "id": 22, "status": "已完成" } }
```

### 7.15 评价列表

`GET /api/admin/comment/list?page=1&size=10&kw=`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 24,
    "page": 1,
    "size": 10,
    "list": [{ "id": 24, "goods_id": 27, "content": "手感不错，室外打了几次没有明显磨损。", "rating": 5, "goods_title": "标准7号篮球 室内外耐磨", "nickname": "阿哲", "created_at": "2026-12-03 13:50:00" }]
  }
}
```

### 7.16 删除评价

`DELETE /api/admin/comment/:id`

响应示例：

```json
{ "code": 0, "message": "评价已删除", "data": { "id": 24 } }
```

### 7.17 仪表盘统计

`GET /api/admin/stat/overview`

响应示例（截取）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "totals": { "totalGoods": 28, "totalUsers": 12, "totalOrders": 22, "totalComments": 24, "gmv": 61917.4 },
    "categoryCounts": [
      { "name": "手机数码", "value": 3 },
      { "name": "电脑办公", "value": 4 }
    ],
    "orderStatus": [
      { "name": "待付款", "value": 4 },
      { "name": "待发货", "value": 7 }
    ],
    "recent7Days": [
      { "date": "2026-11-27", "count": 3 },
      { "date": "2026-11-28", "count": 4 }
    ],
    "recentOrders": [
      { "id": 22, "total": 28999, "status": "待付款", "created_at": "2026-12-03 15:30:00", "goods_title": "川崎 Z800 运动摩托车 四缸街车", "nickname": "小北" }
    ],
    "topGoods": [
      { "id": 20, "title": "雀巢速溶咖啡 1+2 原味 30条", "sales": 9200, "price": 89, "cover": "/images/goods/g20-1.jpg" }
    ]
  }
}
```

---

## 八、 curl 测试示例

```bash
# 1. 获取验证码
curl http://localhost:3000/api/user/captcha

# 2. 登录（captchaId / captchaCode 用上一步返回值）
curl -X POST http://localhost:3000/api/user/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin123\",\"captchaId\":\"...\",\"captchaCode\":\"....\"}"

# 3. 携带 token 访问后台统计
curl http://localhost:3000/api/admin/stat/overview \
  -H "Authorization: Bearer <token>"

# 4. 未登录访问后台（应返回 401）
curl -i http://localhost:3000/api/admin/stat/overview
```

> 接口测试截图可在答辩时用浏览器 Network 面板或 Apifox / Postman 现场复测；本项目的 Playwright 测试记录见 README 第十节。
