# 淘宝商城 PC 端（高级网页设计 I · 三级项目）

> 姓名：卢阳　学号：24001010221　班级：____________　指导教师：____________
>
> 课程：高级网页设计 I（52001CC0DM）　实验：网站设计与实现（三级项目）
>
> 选题：淘宝网 PC 端　后端路径：A（Node.js + Express + SQLite）

## 一、项目概况

本项目以淘宝网 PC 端为模仿对象，独立完成一个可直接运行、可演示、可答辩的完整电商网站。项目包含 11 个前台页面与 6 个后台页面，覆盖首页、列表、详情、搜索、登录、注册、购物车、订单、个人中心、关于帮助与 AI 商品导购；后台包含仪表盘、商品、分类、用户与订单管理。

前端使用 HTML5、CSS3 与原生 JavaScript（ES6+），不使用 Vue、React、jQuery、Bootstrap 或任何 UI / CSS 框架，不使用任何 CDN；图片、iconfont 字体与 ECharts 全部本地化。后端使用 Node.js + Express + SQLite，提供统一 `{ code, message, data }` 响应的接口，使用 JWT 鉴权与 bcrypt 密码哈希，并使用 Canvas + 服务端校验的图形验证码。

首页以淘宝首页为参照做高精度还原，参考截图保存在 `images/reference/`；商品图片来自公开演示商品图库 DummyJSON，已全部下载到本地，仅作为课程演示素材。

![首页](images/screenshots/03-index.png)

## 二、技术架构

| 层次 | 选型 | 说明 |
| --- | --- | --- |
| 页面结构 | HTML5 语义化标签 | header / nav / main / section / article / footer，逐页设置 viewport |
| 样式 | 原生 CSS3（单文件 `css/luyang.css`） | Flex / Grid 布局，CSS 变量，transition / animation / keyframes |
| 脚本 | 原生 JavaScript（ES6+） | fetch、async/await、事件委托、localStorage、Canvas、IntersectionObserver |
| 后端 | Node.js 20+ + Express 4 | 统一响应、CORS、静态资源托管、RESTful 路由 |
| 数据库 | SQLite 3（better-sqlite3） | 真实数据库文件 `backend/taobao.db`，由 `init.sql` 一键重建 |
| 鉴权 | jsonwebtoken + bcryptjs | JWT 2 小时有效；密码 bcrypt 哈希；后台接口统一校验 role |
| 验证码 | Canvas + SVG + 内存校验 | 服务端生成、5 分钟有效、忽略大小写 |
| 图表 | ECharts 5.5.1（本地 `js/lib/echarts.min.js`） | 分类商品柱状图、近 7 天新增折线图，数据来自统计接口 |
| 图标 | iconfont 本地字体（两套） | 购物车、客服、我的、消息、水果 / 植物系列，页面使用 ≥ 3 处 |
| AI | 大模型 OpenAI 兼容接口 + 本地规则降级 | Key 只放后端 `.env`，前端请求 `/api/ai/chat` |

## 三、目录结构

```text
0221ly-gaowang-3/
├── index.html                  # 首页（一级）
├── list.html                   # 商品列表（二级）
├── detail.html                 # 商品详情（三级，URL 传参）
├── search.html                 # 搜索结果
├── login.html                  # 登录
├── register.html               # 注册
├── profile.html                # 个人中心
├── cart.html                   # 购物车
├── order.html                  # 订单确认
├── about.html                  # 关于 / 帮助
├── ai.html                     # AI 商品导购
├── admin/                      # 后台管理（单独计算）
│   ├── login.html              # 后台登录 / 管理员注册
│   ├── index.html              # 仪表盘
│   ├── goods.html              # 商品管理
│   ├── category.html           # 分类管理
│   ├── user.html               # 用户管理
│   └── order.html              # 订单管理
├── css/luyang.css              # 全站唯一样式（文件名 = 姓名全拼）
├── js/
│   ├── common.js               # 页头交互、fetch 封装、token、购物车、Toast
│   ├── index.js                # 轮播图、Canvas 粒子、推荐商品
│   ├── list.js                 # 分类筛选、排序、分页
│   ├── detail.js               # 图集、选项卡、数量、收藏、相关推荐
│   ├── search.js               # 搜索历史、结果排序、分页
│   ├── auth.js                 # 登录 / 注册校验与验证码 Canvas
│   ├── cart.js                 # 购物车 localStorage 与合计
│   ├── order.js                # 地址校验与下单
│   ├── profile.js              # 资料、订单、收藏、设置
│   ├── about.js                # FAQ 手风琴与数字滚动
│   ├── ai.js                   # AI 导购对话
│   ├── admin-common.js         # 后台鉴权、弹窗、分页
│   ├── admin-login.js          # 后台登录 / 注册
│   ├── admin-dashboard.js      # ECharts 仪表盘
│   ├── admin-goods.js          # 商品 CRUD
│   ├── admin-category.js       # 分类 CRUD
│   ├── admin-user.js           # 用户 CRUD
│   ├── admin-order.js          # 订单状态管理
│   └── lib/echarts.min.js      # 本地 ECharts
├── images/
│   ├── goods/                  # 28 件商品、66 张本地图片
│   ├── banner/                 # 轮播图、登录品牌图、头像装饰
│   ├── avatar/                 # 本地头像
│   ├── reference/              # 淘宝参考截图（3 张）
│   └── screenshots/            # 各页面运行截图
├── fonts/                      # iconfont 字体（两套）
├── data/seed.json              # 种子数据（与 SQLite 一致的 JSON 视图）
├── backend/                    # 前后端分离的后端目录
│   ├── app.js                  # Express 入口
│   ├── db.js                   # SQLite 连接与自动初始化
│   ├── init-db.js              # 删除旧库并重建
│   ├── init.sql                # 建表 + 测试数据（按依赖顺序）
│   ├── middleware/auth.js      # JWT 签发与鉴权
│   ├── services/               # 统一响应、验证码、LLM
│   └── routes/                 # goods / category / user / order / comment / admin / ai
├── agents.md                   # 项目规则（命名、目录、代码风格）
├── 24001010221-luyang-prompt.md
├── 24001010221-luyang-interface.md
├── 24001010221-luyang-database.md
├── 24001010221-luyang.sql
├── 24001010221-luyang-report.docx
├── 24001010221-luyang-report.pdf
└── README.md
```

## 四、页面与功能清单

### 前台（11 页）

| 页面 | 文件 | 主要功能与接口 |
| --- | --- | --- |
| 首页 | `index.html` | 顶部导航、分类、轮播图、Canvas 粒子、快捷入口、推荐商品、AI 入口；`GET /api/goods/recommend` |
| 商品列表 | `list.html` | 分类筛选、销量 / 价格 / 新品排序、关键词、分页；`GET /api/goods/list` |
| 商品详情 | `detail.html?id=1` | URL 取 id、图集切换、规格、数量、Tab、评价、相关推荐；`GET /api/goods/detail` |
| 搜索结果 | `search.html?q=手机` | 关键词搜索、搜索历史、热门搜索、排序、分页；`GET /api/goods/search` |
| 登录 | `login.html` | 正则校验、图形验证码、记住用户名、JWT 保存；`POST /api/user/login` |
| 注册 | `register.html` | 用户名唯一性、手机号 / 邮箱校验、验证码、bcrypt；`POST /api/user/register` |
| 个人中心 | `profile.html` | 用户资料、订单、收藏、账号设置、模拟支付；`GET /api/user/info`、`/api/order/list` |
| 购物车 | `cart.html` | localStorage、全选、数量增减、小计、去结算 |
| 订单确认 | `order.html` | 收货信息校验、订单汇总、提交、模拟支付；`POST /api/order` |
| 关于 / 帮助 | `about.html` | 品牌故事、服务承诺、FAQ 手风琴 |
| AI 导购 | `ai.html` | 对话式推荐、商品卡片、模式提示；`POST /api/ai/chat` |

### 后台（6 页）

| 页面 | 文件 | 功能 |
| --- | --- | --- |
| 后台登录 / 注册 | `admin/login.html` | 管理员登录、邀请码注册、验证码、角色校验 |
| 仪表盘 | `admin/index.html` | 4 个统计卡片、2 个 ECharts 图表、最近订单、热销 TOP5 |
| 商品管理 | `admin/goods.html` | 列表、搜索、分类 / 状态筛选、分页、新增、编辑、删除 |
| 分类管理 | `admin/category.html` | 列表、搜索、分页、新增、编辑、删除（有商品时禁止删除） |
| 用户管理 | `admin/user.html` | 列表、搜索、角色筛选、分页、新增、编辑、禁用、删除 |
| 订单管理 | `admin/order.html` | 列表、搜索、状态筛选、分页、状态更新 |

## 五、本地运行

### 1. 环境要求

- Node.js 20 LTS 及以上（推荐 20 / 22；本项目在 Node 26 下验证通过）
- npm 9+
- Chrome / Edge（建议使用最新版）
- 可选：VS Code + Live Server

### 2. 安装与初始化数据库

```bash
cd backend
npm install
npm run init-db
```

`npm run init-db` 会删除旧库并按 `backend/init.sql` 重建，输出 `28 goods, 12 users`。

### 3. 启动

```bash
# 在 backend 目录
npm start
```

浏览器访问 <http://localhost:3000>。后台入口：<http://localhost:3000/admin/login.html>。

> 也可以用 Live Server 打开根目录的 `index.html`（默认 5500 端口）。`js/common.js` 会自动把 API 指向 `http://localhost:3000`；此时仍需先启动后端。

### 4. 演示账号

| 角色 | 用户名 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | `admin` | `admin123` | 可进入后台，管理商品 / 分类 / 用户 / 订单 |
| 普通用户 | `luyang` | `ly123456` | 已有订单与评价，适合演示「我的淘宝」 |
| 其他测试用户 | `xiaoyu` 等 | `ly123456` | 共 10 个普通用户 |

管理员注册邀请码默认 `LY2026`（见 `backend/.env.example`）。

## 六、接口与数据

- 后端共实现 36 个接口（要求 ≥ 5），包含列表、详情、搜索、登录、注册、订单、评价、AI 导购、后台 CRUD 与统计。
- 全部接口统一返回：

```json
{ "code": 0, "message": "ok", "data": {} }
{ "code": 401, "message": "未登录或登录已过期", "data": null }
```

- 管理接口统一以 `/api/admin/` 开头，使用 `Authorization: Bearer <token>`，未登录返回 HTTP 401 + `code: 401`。
- 详细请求参数与响应示例见 [24001010221-luyang-interface.md](24001010221-luyang-interface.md)。
- 数据库表结构、测试数据与重建步骤见 [24001010221-luyang-database.md](24001010221-luyang-database.md)。
- 可直接执行的建库脚本见 [24001010221-luyang.sql](24001010221-luyang.sql)。

### 实体关系

```text
ly_user 1 ─── n ly_order n ─── 1 ly_goods n ─── 1 ly_category
ly_user 1 ─── n ly_comment n ─── 1 ly_goods
```

共 5 张表：`ly_user`（12 条）、`ly_category`（8 条）、`ly_goods`（28 条）、`ly_order`（22 条）、`ly_comment`（24 条）。

## 七、JavaScript 效果与动画

| 编号 | 类型 | 效果 | 触发方式 | 位置 |
| --- | --- | --- | --- | --- |
| 1 | JS | 轮播图自动 / 手动切换、指示点 | 自动 4.5s + 点击箭头 / 圆点 | `js/index.js` |
| 2 | JS | Tab 选项卡 | 点击「商品详情 / 规格参数 / 用户评价」 | `js/detail.js` |
| 3 | JS | 滚动监听与返回顶部 | scroll 事件 + 点击 | `js/common.js` |
| 4 | JS | 本地存储（购物车 / 收藏 / 搜索历史 / token） | 加购、收藏、搜索、登录 | 多文件 |
| 5 | JS | 表单校验 | 登录、注册、下单、后台表单 submit | `js/auth.js` 等 |
| 6 | JS | 搜索过滤 + 防抖 | 输入关键词 / 回车 / 排序 | `js/search.js`、`js/list.js` |
| 7 | JS | 分页 | 点击页码 / 上一页 / 下一页 | 列表、搜索、后台 |
| 8 | JS | 后台弹窗 CRUD | 新增 / 编辑按钮 + 表单提交 | `admin-*.js` |
| 9 | JS | ECharts 图表 | 仪表盘加载与窗口 resize | `js/admin-dashboard.js` |
| 10 | JS | AI 对话与打字状态 | 发送 / 快捷问题 / 回车 | `js/ai.js` |
| 11 | 动画 | Canvas 首页粒子与连线 | 页面加载 + requestAnimationFrame | `js/index.js` |
| 12 | 动画 | 卡片悬停上浮 / 主图淡入 | hover / 点击缩略图，0.3—0.4s ease | `css/luyang.css`、`js/detail.js` |
| 13 | 动画 | 轮播指示点呼吸、卡片入场、数字滚动 | 自动 / 页面加载 / 滚动进入 | CSS keyframes、`js/about.js` |

## 八、AI 导购（LLM 调用）

- 前端入口：`ai.html` 与首页 / 导航栏的「AI 导购」。
- 调用链路：前端 → `POST /api/ai/chat` → Express 读取 `backend/.env` 中的 `LLM_API_KEY` → 大模型（OpenAI 兼容协议）→ 返回结构化推荐 → 前端渲染商品卡片与推荐理由。
- 默认配置为阿里云百炼兼容地址与 `qwen-plus`，可替换为火山引擎、七牛或其他兼容服务。
- **密钥安全**：`backend/.env` 已加入 `.gitignore`，前端代码、截图与仓库中均不包含真实 Key。
- **降级方案**：未配置 Key 或调用超时（20s）时，自动使用本地规则推荐（分类关键词 + 预算识别 + 销量排序），页面提示「本地智能推荐」。当前仓库提交版本未配置真实 Key，因此答辩演示默认走本地降级；配置 Key 后无需改代码即可切换为大模型。
- 建议在报告中如实说明：调用代码已实现，演示环境因免费额度限制使用本地降级。

## 九、页面相似度与参考

- 还原路径：高精度还原淘宝首页。
- 参考截图：`images/reference/taobao-home.png`、`images/reference/taobao-home-feed.png`、`images/reference/taobao-home-full.png`。
- 还原点：顶部工具栏、Logo + 搜索框、分类导航、左侧 8 类目、轮播主视觉、右侧登录 / 公告 / 促销卡、快捷入口、商品瀑布流、页脚服务承诺。
- 差异说明：商品与品牌为本地演示数据；主视觉与商品图重新制作，未使用淘宝带文字截图；页面宽度固定 1190px，按 PC 端设计，不做响应式。

## 十、测试记录

| 测试项 | 方法 | 结果 |
| --- | --- | --- |
| 后端启动 | `npm start`，访问 `/api/health` | 通过，返回 `code: 0` |
| 数据库重建 | `npm run init-db`，检查 5 张表 | 通过，28 商品 / 12 用户 / 22 订单 / 24 评价 |
| 登录 / 注册 | 图形验证码 + bcrypt + JWT | 通过，刷新后登录态保持 |
| 未登录拦截 | 清除 token 访问后台 / 管理接口 | 通过，页面跳转登录，接口 401 |
| 详情 URL 传参 | 直接打开 `detail.html?id=1` | 通过，按 id 加载并显示评价 / 相关推荐 |
| 搜索与分页 | `search.html?q=手机`、列表翻页 | 通过 |
| 购物车 / 下单 | 加购、改数量、结算、提交、模拟支付 | 通过，库存与订单同步 |
| 后台 CRUD | 商品 / 分类 / 用户新增、编辑、删除 | 通过 |
| 仪表盘 | 新增商品后刷新，卡片与图表变化 | 通过，数据来自 `/api/admin/stat/overview` |
| 控制台报错 | Playwright 遍历 20 个页面 | 0 个 console error / pageerror |
| 本地资源 | 全局检索 `http://` / `https://` | 运行资源无 CDN；仅 `common.js` 含本地 API 地址 |

运行截图见 `images/screenshots/`（首页、列表、详情、登录、注册、购物车、个人中心、AI、关于、后台等 23 张）。

## 十一、已知限制与说明

1. 演示环境的商品图片来自 DummyJSON 公开演示数据，仅用于课程展示；未使用任何带文字截图充当页面图片。
2. 未配置真实大模型 Key 时，AI 导购使用本地规则推荐；配置方法见 `.env.example`。
3. 支付为模拟流程，不接入真实支付渠道。
4. 演示视频需要本人出镜 / 本人语音录制，属于个人提交物，不在代码仓库中生成。
5. 项目按 PC 端设计，最小宽度 1220px；不要求响应式。

## 十二、成果物索引

| 成果物 | 文件 | 说明 |
| --- | --- | --- |
| 源码 | 根目录 + admin/ + backend/ | 前台 11 页、后台 6 页、Express + SQLite |
| 项目说明 | README.md、agents.md | 概况、架构、运行步骤、项目规则 |
| 提示词记录 | 24001010221-luyang-prompt.md | 14 条，含时间、模型、提示词、产出与修改 |
| 接口文档 | 24001010221-luyang-interface.md | 36 个接口的路径、参数与响应示例 |
| 数据库文档 | 24001010221-luyang-database.md | 5 张表、字段、关系、测试数据、重建步骤 |
| 数据库导出 | 24001010221-luyang.sql | 建表 + 测试数据，可直接重建 |
| 项目报告 | 24001010221-luyang-report.docx / .pdf | 17 页，按学校报告模板撰写，含页面截图、测试、发布链接与总结 |
| 运行截图 | images/screenshots/ | 23 张，含各页面、我的淘宝子面板与提示词截图 |
| 参考截图 | images/reference/ | 3 张淘宝首页参考 |
| 演示视频 | 待本人录制 | MP4，1—3 分钟，本人出镜或语音 |

## 十三、Git 与发布

- Gitee（已推送）：<https://gitee.com/luyange/021ly-gaowang-3.git>
- GitHub（已推送）：<https://github.com/whky19/021ly-gaowang-3.git>
- 提交规范：Conventional Commits（`feat:` / `fix:` / `docs:` / `chore:`），按功能分多次提交。

## 十四、参考与致谢

- 课程教材：《Web 前端技术教程（第 2 版）》，东软电子出版社，2024。
- 淘宝网首页（仅用于页面结构与视觉参考）：<https://www.taobao.com>
- DummyJSON 演示商品数据：<https://dummyjson.com>
- ECharts：<https://echarts.apache.org>
- iconfont：<https://www.iconfont.cn>

> 本站为《高级网页设计 I》课程作业演示站点，与淘宝官方无关。








