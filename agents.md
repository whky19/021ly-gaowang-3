# 项目规则（agents.md）

> 项目：淘宝商城 PC 端 · 高级网页设计 I 三级项目
> 作者：卢阳（24001010221）
> 更新时间：2026-12-03
>
> 本文件约束本项目的命名、目录、代码风格与交付方式。后续修改代码、补充页面或让 AI 协作时，均应遵守以下约定。

## 1. 命名约定

### 1.1 总体原则

- 使用有意义的英文单词，禁止无意义缩写（如 `a1`、`div2`、`tmp`）。
- 公共标识统一使用本人姓氏拼音前缀 `ly` / `ly_` / `.ly-`，便于识别作者与避免冲突。
- 文件名全部使用小写英文，多个单词用中划线连接，例如 `goods-detail.js`。
- 禁止中文文件名、中文目录名、空格文件名。

### 1.2 各层规则

| 对象 | 规则 | 示例 |
| --- | --- | --- |
| 数据库表 | `ly_` + 小写 + 下划线 | `ly_goods`、`ly_category` |
| 数据表字段 | 小写 + 下划线 | `category_id`、`created_at` |
| 接口路径 | `/api/` + 小写资源名 | `/api/goods/list` |
| 后台接口 | `/api/admin/` + 资源 | `/api/admin/goods/:id` |
| CSS 类名 | `.ly-` + 中划线，BEM 风格 | `.ly-card`、`.ly-card__title`、`.ly-topbar--dark` |
| CSS 变量 | `--ly-` 前缀 | `--ly-primary`、`--ly-bg` |
| JS 全局函数 | `ly` + 动词开头，小驼峰 | `lyGetGoodsList()`、`lyRenderGoodsCard()` |
| JS 局部变量 | 语义化小驼峰 | `currentList`、`requestSeq` |
| JS 常量 | 大写下划线 | `TOKEN_KEY`、`USERNAME_RE` |
| HTML id | `ly-` + 中划线 | `ly-goods-tbody` |
| Git 分支 | 类型/功能 | `feat/list-page`、`fix/login-401` |

## 2. 目录约定

```text
/                       前台 HTML（首页必须为 index.html）
/admin/                 后台页面（单独计算，不混入前台）
/css/                   全站唯一样式 luyang.css
/js/                    公共脚本与页面脚本；js/lib/ 放第三方本地库
/js/lib/                仅放本地第三方库（echarts.min.js）
/images/goods/          商品图片（本地，命名 g01-1.jpg）
/images/banner/         轮播图、登录品牌图、头像装饰
/images/avatar/         本地头像
/images/reference/      参考网站截图
/images/screenshots/    各页面运行截图
/fonts/                 iconfont 字体与 CSS（fruit/ 为第二套字体）
/data/                  种子 JSON（路径 A 的数据库说明辅助）
/backend/               Express + SQLite 后端
/backend/routes/        按资源拆分路由
/backend/middleware/    JWT 鉴权
/backend/services/      统一响应、验证码、LLM
```

规则：

- 前后端分离：前端只通过 `fetch` 调用 `/api/...`，不直接读写数据库。
- 资源分类存放，禁止把图片、CSS、JS 混在根目录。
- 不提交 `node_modules/`、`backend/taobao.db`、`.env` 等运行产物。
- 新增页面必须同时补充页头、主体、页脚与文件头注释。

## 3. 代码风格

### 3.1 HTML

- 使用 HTML5 语义化标签：`header`、`nav`、`main`、`section`、`article`、`footer`。
- 每个页面 `head` 中必须包含 `<meta charset="UTF-8">` 与 viewport。
- 图片必须有 `alt`，链接必须有可读文本或 `aria-label`。
- 页面结构顺序：页头 → 主体 → 页脚 → 悬浮导航 → 脚本。
- 文件顶部写注释：文件名、功能、姓名、学号、时间。

### 3.2 CSS

- 2 空格缩进，类名统一 `.ly-` 前缀。
- 优先使用 Flex / Grid；禁止 `float` 布局。
- 颜色、圆角、阴影统一使用 `:root` 变量。
- 过渡使用 `transition`，关键帧使用 `@keyframes`，时长 0.2—0.6s。
- 不允许引入任何在线 CSS、字体或 CDN。

### 3.3 JavaScript

- 使用 `const` / `let`，禁止 `var`。
- 异步统一使用 `async / await`；接口错误统一抛出 `{ code, message }`。
- 使用 `addEventListener` 绑定事件；动态列表使用事件委托。
- DOM 文本输出统一经过 `lyEscape()`，避免 XSS。
- 金额输出统一使用 `lyMoney()`；日期统一使用 `lyFormatDate()`。
- 公共逻辑放在 `js/common.js`，页面逻辑放对应页面脚本。
- 文件顶部写注释：文件名、功能、姓名、学号、时间。

### 3.4 后端

- 路由按资源拆分；统一返回 `{ code, message, data }`。
- 所有管理接口必须经过 `lyAdminRequired`；普通登录接口经过 `lyAuthRequired`。
- 密码使用 bcrypt 哈希，禁止明文存储。
- SQL 使用参数化查询，禁止拼接用户输入。
- 删除商品 / 用户时在事务中清理关联评价与订单。
- 新增接口必须同步更新 `24001010221-luyang-interface.md`。

## 4. 接口约定

成功：

```json
{ "code": 0, "message": "ok", "data": {} }
```

未登录 / token 失效：

```json
{ "code": 401, "message": "未登录或登录已过期", "data": null }
```

业务错误：

```json
{ "code": 1001, "message": "用户名已存在", "data": null }
```

前端在 `js/common.js` 的 `lyApi()` 中统一处理：

- `code === 0` 返回 `data`；
- HTTP 401 / `code === 401` 清除 token 并跳转登录页；
- 其他错误抛出，由页面 Toast 提示。

## 5. 资源与合规

- 图片、图标、字体、ECharts 全部本地存放。
- 禁止任何 CDN 链接、Vue / React / jQuery / Bootstrap / UI 组件库 / CSS 框架。
- 禁止使用带文字的截图充当页面图片；页面文字一律由 HTML + CSS 渲染。
- 第三方素材仅用于课程演示，来源写入 README。

## 6. Git 与提交

- 使用 Conventional Commits：`feat:`、`fix:`、`docs:`、`chore:`、`style:`、`refactor:`。
- 每完成一个功能提交一次，禁止最后一次性提交 / push。
- 提交信息示例：

```text
chore: init project structure
feat: add index page with carousel and canvas particles
feat: add list and detail pages driven by api
feat: add login and register with jwt and captcha
feat: add admin dashboard and crud pages
docs: add readme agents and project documents
```

## 7. 验收自查

- [x] 前台 11 页、后台 6 页，均可访问且无控制台报错
- [x] 每个页面含页头、主体、页脚，viewport 正确
- [x] 详情页 URL 传参，直接粘贴带 id 地址可打开
- [x] 接口 ≥ 5 个，含列表、详情、搜索，响应格式统一
- [x] 清除 token 后后台被拦截，管理接口 401
- [x] 仪表盘图表来自统计接口
- [x] 无 CDN、无框架、无 node_modules 入库
- [x] agents.md 三项齐全；文件头注释含姓名 / 学号 / 时间
