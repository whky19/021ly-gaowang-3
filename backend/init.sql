-- 淘宝 PC 端三级项目数据库初始化脚本
-- 姓名：卢阳  学号：24001010221  时间：2026-12-03
-- 执行顺序：用户 → 分类 → 商品 → 订单 → 评论
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS ly_comment;
DROP TABLE IF EXISTS ly_order;
DROP TABLE IF EXISTS ly_goods;
DROP TABLE IF EXISTS ly_category;
DROP TABLE IF EXISTS ly_user;

CREATE TABLE ly_user (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  nickname TEXT,
  phone TEXT,
  email TEXT,
  avatar TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  status INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE ly_category (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  badge TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE ly_goods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL REFERENCES ly_category(id),
  title TEXT NOT NULL,
  subtitle TEXT,
  price REAL NOT NULL,
  original_price REAL,
  stock INTEGER NOT NULL DEFAULT 0,
  sales INTEGER NOT NULL DEFAULT 0,
  cover TEXT,
  images TEXT,
  detail TEXT,
  status INTEGER NOT NULL DEFAULT 1,
  is_recommend INTEGER NOT NULL DEFAULT 0,
  tag TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE ly_order (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES ly_user(id),
  goods_id INTEGER NOT NULL REFERENCES ly_goods(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT '待付款',
  address TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE ly_comment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  goods_id INTEGER NOT NULL REFERENCES ly_goods(id),
  user_id INTEGER NOT NULL REFERENCES ly_user(id),
  content TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

-- 用户测试数据（admin 密码 admin123，其余用户密码 ly123456）
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (1,'admin','$2a$10$WH8PgXeEwQMBsiy6OZixse2K1YTv/5IaynEuXpuZ1eT6Zp9HiD/4C','卢阳','13800000001','admin@lyshop.com','/images/avatar/avatar-1.jpg','admin',1,'2026-11-20 09:00:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (2,'luyang','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','卢阳','13800000002','luyang@example.com','/images/avatar/avatar-1.jpg','user',1,'2026-11-21 10:12:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (3,'xiaoyu','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','小雨','13800000003','xiaoyu@example.com','/images/avatar/avatar-2.jpg','user',1,'2026-11-22 11:20:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (4,'azhe','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','阿哲','13800000004','azhe@example.com','/images/avatar/avatar-2.jpg','user',1,'2026-11-22 15:40:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (5,'taozi','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','桃子','13800000005','taozi@example.com','/images/avatar/avatar-1.jpg','user',1,'2026-11-23 09:35:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (6,'mumu','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','木木','13800000006','mumu@example.com','/images/avatar/avatar-2.jpg','user',1,'2026-11-24 14:05:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (7,'dapeng','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','大鹏','13800000007','dapeng@example.com','/images/avatar/avatar-1.jpg','user',1,'2026-11-25 16:30:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (8,'yiyi','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','一一','13800000008','yiyi@example.com','/images/avatar/avatar-2.jpg','user',1,'2026-11-26 08:50:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (9,'ali','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','阿离','13800000009','ali@example.com','/images/avatar/avatar-1.jpg','user',1,'2026-11-27 19:10:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (10,'xiaobei','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','小北','13800000010','xiaobei@example.com','/images/avatar/avatar-2.jpg','user',1,'2026-11-28 12:45:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (11,'tangtang','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','糖糖','13800000011','tangtang@example.com','/images/avatar/avatar-1.jpg','user',1,'2026-11-29 21:15:00');
INSERT INTO ly_user (id,username,password,nickname,phone,email,avatar,role,status,created_at) VALUES (12,'laozhou','$2a$10$hmTHsdHm.bGmAJwXydTADuO8GREuXr947qAnUzIoLtR.lpCRCEUvq','老周','13800000012','laozhou@example.com','/images/avatar/avatar-2.jpg','user',1,'2026-11-30 10:00:00');

-- 分类测试数据
INSERT INTO ly_category (id,name,badge,sort) VALUES (1,'手机数码','手',1);
INSERT INTO ly_category (id,name,badge,sort) VALUES (2,'电脑办公','电',2);
INSERT INTO ly_category (id,name,badge,sort) VALUES (3,'家用电器','家',3);
INSERT INTO ly_category (id,name,badge,sort) VALUES (4,'服饰鞋包','服',4);
INSERT INTO ly_category (id,name,badge,sort) VALUES (5,'美妆个护','美',5);
INSERT INTO ly_category (id,name,badge,sort) VALUES (6,'食品生鲜','食',6);
INSERT INTO ly_category (id,name,badge,sort) VALUES (7,'家居生活','居',7);
INSERT INTO ly_category (id,name,badge,sort) VALUES (8,'运动户外','动',8);

-- 商品测试数据（28 条）
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (1,1,'Apple iPhone 13 Pro 远峰蓝 256GB 5G手机','A15仿生芯片 · 超视网膜XDR屏 · 三摄系统',5999,6799,120,3286,'/images/goods/g01-1.jpg','["/images/goods/g01-1.jpg", "/images/goods/g01-2.jpg", "/images/goods/g01-3.jpg"]','<p>6.1 英寸超视网膜 XDR 显示屏，支持 ProMotion 自适应刷新率。</p><p>A15 仿生芯片，性能强劲，日常使用与大型游戏都流畅稳定。</p><p>Pro 级三摄系统，支持夜景模式与电影效果视频。</p><ul><li>屏幕：6.1 英寸 OLED</li><li>存储：256GB</li><li>颜色：远峰蓝</li><li>网络：5G 全网通</li><li>保修：全国联保 1 年</li></ul>',1,1,'官方立减','2026-11-27 09:10:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (2,1,'三星 Galaxy S10 8GB+128GB 曲面屏手机','2K 动态 AMOLED · 超声波指纹 · 无线充电',2299,2999,88,1520,'/images/goods/g02-1.jpg','["/images/goods/g02-1.jpg", "/images/goods/g02-2.jpg", "/images/goods/g02-3.jpg"]','<p>6.1 英寸双曲面动态 AMOLED 屏幕，色彩细腻。</p><p>骁龙旗舰平台搭配 8GB 运存，多任务切换顺畅。</p><p>支持无线充电与 IP68 级防尘防水。</p><ul><li>屏幕：6.1 英寸 2K</li><li>存储：8GB+128GB</li><li>解锁：超声波屏下指纹</li><li>电池：3400mAh</li></ul>',1,0,'限时秒杀','2026-11-27 10:20:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (3,1,'vivo X21 全面屏智能手机 6GB+128GB','90.3% 屏占比 · 屏幕指纹 · Hi-Fi 音质',1399,1799,200,980,'/images/goods/g03-1.jpg','["/images/goods/g03-1.jpg", "/images/goods/g03-2.jpg", "/images/goods/g03-3.jpg"]','<p>6.28 英寸全面屏，90.3% 高屏占比，握持轻盈。</p><p>屏幕指纹解锁，配合 Face Wake 面部识别。</p><p>内置独立 Hi-Fi 音频芯片，听感更细腻。</p><ul><li>屏幕：6.28 英寸</li><li>存储：6GB+128GB</li><li>后置：2×1200 万像素</li><li>电池：3200mAh</li></ul>',1,0,'以旧换新','2026-11-27 14:30:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (4,2,'Apple MacBook Pro 14 英寸 深空灰 笔记本电脑','M 系列芯片 · Liquid 视网膜屏 · 全天候续航',14999,15999,36,412,'/images/goods/g04-1.jpg','["/images/goods/g04-1.jpg", "/images/goods/g04-2.jpg", "/images/goods/g04-3.jpg"]','<p>14 英寸 Liquid 视网膜 XDR 显示屏，峰值亮度出色。</p><p>M 系列芯片带来强劲性能与能效，剪辑与开发都从容。</p><p>丰富的雷雳接口，支持外接多台显示器。</p><ul><li>屏幕：14.2 英寸</li><li>内存：16GB</li><li>存储：512GB SSD</li><li>接口：3×雷雳 4、HDMI、SDXC</li></ul>',1,1,'教育优惠','2026-11-28 09:00:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (5,2,'华为 MateBook X Pro 轻薄商务笔记本','3.1K 触控全面屏 · 金属机身 · 多屏协同',10999,11999,52,638,'/images/goods/g05-1.jpg','["/images/goods/g05-1.jpg", "/images/goods/g05-2.jpg", "/images/goods/g05-3.jpg"]','<p>3.1K 原色触控全面屏，屏占比高，办公观感舒适。</p><p>轻至 1.38kg 的金属机身，出差携带方便。</p><p>支持多屏协同，与手机文件互传更高效。</p><ul><li>屏幕：14.2 英寸 3.1K</li><li>内存：16GB</li><li>存储：1TB SSD</li><li>重量：约 1.38kg</li></ul>',1,0,'企业采购','2026-11-28 11:15:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (6,2,'Apple iPad mini 2021 星光色 8.3英寸平板','A15 芯片 · 全面屏 · 支持 Apple Pencil',3999,4299,76,2103,'/images/goods/g06-1.jpg','["/images/goods/g06-1.jpg", "/images/goods/g06-2.jpg", "/images/goods/g06-3.jpg"]','<p>8.3 英寸全面屏，单手即可握持，阅读与笔记都方便。</p><p>A15 仿生芯片，运行主流应用与游戏流畅。</p><p>支持 Apple Pencil（第二代），随手记录灵感。</p><ul><li>屏幕：8.3 英寸</li><li>存储：256GB</li><li>网络：Wi-Fi 6</li><li>颜色：星光色</li></ul>',1,1,'分期免息','2026-11-28 15:45:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (7,2,'三星 Galaxy Tab S8+ 12.4英寸平板电脑','Super AMOLED · S Pen · 多任务分屏',4599,4999,40,320,'/images/goods/g07-1.jpg','["/images/goods/g07-1.jpg", "/images/goods/g07-2.jpg", "/images/goods/g07-3.jpg"]','<p>12.4 英寸 Super AMOLED 屏幕，追剧与绘画都出色。</p><p>随机附赠 S Pen，低延迟书写体验。</p><p>支持多任务分屏，可同时处理文档与会议。</p><ul><li>屏幕：12.4 英寸</li><li>存储：8GB+256GB</li><li>网络：Wi-Fi</li><li>附件：S Pen</li></ul>',1,0,'赠原装笔','2026-11-28 18:20:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (8,3,'家用智能微波炉 23L 光波微烤一体机','23L 大容量 · 智能菜单 · 一键解冻',399,599,150,4210,'/images/goods/g08-1.jpg','["/images/goods/g08-1.jpg", "/images/goods/g08-2.jpg", "/images/goods/g08-3.jpg"]','<p>23L 家用容量，整鸡、汤碗都能轻松放入。</p><p>光波微烤一体，支持烧烤、解冻、智能菜单。</p><p>平板加热设计，受热均匀，清洁方便。</p><ul><li>容量：23L</li><li>功率：800W</li><li>控制：触控面板</li><li>功能：微波/光波/烧烤</li></ul>',1,1,'满减 100','2026-11-29 08:40:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (9,3,'破壁料理机 多功能榨汁搅拌机','大功率破壁 · 冷热双打 · 一键清洗',199,299,180,3620,'/images/goods/g09-1.jpg','["/images/goods/g09-1.jpg", "/images/goods/g09-2.jpg", "/images/goods/g09-3.jpg"]','<p>高转速破壁电机，豆浆、果汁、米糊细腻少渣。</p><p>冷热双打，支持预约与保温。</p><p>一键清洗程序，日常打理省心。</p><ul><li>容量：1.75L</li><li>功率：1200W</li><li>功能：豆浆/果汁/米糊</li><li>附件：量杯、清洁刷</li></ul>',1,0,'第二件半价','2026-11-29 10:05:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (10,3,'家用电磁炉 2200W 触控大火力','2200W 大火力 · 定时预约 · 防水面板',299,399,90,1880,'/images/goods/g10-1.jpg','["/images/goods/g10-1.jpg", "/images/goods/g10-2.jpg", "/images/goods/g10-3.jpg"]','<p>2200W 大火力，爆炒、火锅、烧水都快速。</p><p>触控面板支持定时与多档火力调节。</p><p>黑晶防水面板，汤汁洒落一擦即净。</p><ul><li>功率：2200W</li><li>面板：黑晶防水</li><li>控制：触控</li><li>安全：过热保护</li></ul>',1,0,'以旧换新','2026-11-29 13:50:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (11,3,'手持料理棒 婴儿辅食机 多功能搅拌','一机多用 · 婴儿辅食 · 低噪电机',159,229,130,960,'/images/goods/g11-1.jpg','["/images/goods/g11-1.jpg"]','<p>手持设计，搅拌、绞肉、打蛋一机多用。</p><p>适合制作婴儿辅食，清洗拆装方便。</p><p>低噪电机，清晨使用不扰家人。</p><ul><li>功率：800W</li><li>档位：无级调速</li><li>附件：搅拌杯、绞肉杯</li><li>材质：食品级不锈钢</li></ul>',1,0,'宝妈推荐','2026-11-29 17:25:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (12,4,'男士格纹长袖衬衫 商务休闲修身款','精梳棉 · 免烫抗皱 · 多色可选',129,199,260,1520,'/images/goods/g12-1.jpg','["/images/goods/g12-1.jpg", "/images/goods/g12-2.jpg", "/images/goods/g12-3.jpg"]','<p>精梳棉面料，亲肤透气，四季可穿。</p><p>免烫抗皱工艺，通勤出差易打理。</p><p>修身剪裁，商务与休闲场合都合适。</p><ul><li>面料：精梳棉</li><li>版型：修身</li><li>尺码：M-3XL</li><li>颜色：蓝黑格/灰格</li></ul>',1,0,'两件 8 折','2026-11-30 09:30:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (13,4,'黑色女士晚礼服 气质修身长裙','法式优雅 · 收腰显瘦 · 年会礼服',499,699,45,260,'/images/goods/g13-1.jpg','["/images/goods/g13-1.jpg", "/images/goods/g13-2.jpg", "/images/goods/g13-3.jpg"]','<p>经典黑色长裙，收腰剪裁修饰身形。</p><p>垂坠面料，走动时自然有光泽。</p><p>适合年会、晚宴、约会等多种场合。</p><ul><li>面料：聚酯纤维混纺</li><li>版型：修身</li><li>尺码：S-XL</li><li>颜色：经典黑</li></ul>',1,1,'新品首发','2026-11-30 11:40:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (14,4,'Prada 女士手提包 牛皮单肩斜挎包','进口牛皮 · 经典廓形 · 通勤百搭',1299,1599,22,88,'/images/goods/g14-1.jpg','["/images/goods/g14-1.jpg", "/images/goods/g14-2.jpg", "/images/goods/g14-3.jpg"]','<p>精选牛皮材质，纹理细腻，耐用易打理。</p><p>经典廓形设计，手提、单肩、斜挎多种背法。</p><p>内部多隔层，手机、钱包、化妆品分区收纳。</p><ul><li>材质：头层牛皮</li><li>尺寸：26×18×10cm</li><li>背法：手提/单肩/斜挎</li><li>颜色：黑色</li></ul>',1,0,'专柜同款','2026-11-30 15:10:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (15,4,'Nike Air Jordan 1 红黑高帮篮球鞋','经典配色 · 头层牛皮 · 减震大底',899,1099,68,2100,'/images/goods/g15-1.jpg','["/images/goods/g15-1.jpg", "/images/goods/g15-2.jpg", "/images/goods/g15-3.jpg"]','<p>Air Jordan 1 经典红黑配色，街头辨识度高。</p><p>头层牛皮鞋面，包裹性与支撑性出色。</p><p>橡胶大底搭配 Air 气垫，日常穿着舒适。</p><ul><li>鞋面：头层牛皮</li><li>鞋底：橡胶+Air 气垫</li><li>尺码：40-45</li><li>配色：红黑</li></ul>',1,1,'限量补货','2026-11-30 19:05:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (16,5,'丝绒哑光口红 正红色 持久不脱色','丝绒质地 · 高显色 · 滋润不拔干',219,269,300,5600,'/images/goods/g16-1.jpg','["/images/goods/g16-1.jpg"]','<p>丝绒哑光质地，一抹显色，正红色气场全开。</p><p>添加滋润成分，上唇不拔干、不显唇纹。</p><p>持妆配方，日常通勤与约会都适合。</p><ul><li>质地：丝绒哑光</li><li>色号：正红 #01</li><li>净含量：3.5g</li><li>保质期：3 年</li></ul>',1,1,'买一送一','2026-12-01 09:15:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (17,5,'Chanel Coco Noir 可可小姐黑香水 100ml','东方花香调 · 神秘优雅 · 持久留香',1080,1280,35,760,'/images/goods/g17-1.jpg','["/images/goods/g17-1.jpg", "/images/goods/g17-2.jpg", "/images/goods/g17-3.jpg"]','<p>东方花香调，前调清新，后调温暖木质。</p><p>黑色瓶身设计，神秘而优雅。</p><p>留香持久，适合晚宴与约会。</p><ul><li>香调：东方花香调</li><li>容量：100ml</li><li>包装：礼盒装</li><li>产地：法国</li></ul>',1,0,'专柜礼盒','2026-12-01 12:25:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (18,5,'Olay 乳木果身体沐浴露 600ml','乳木果滋润 · 温和清洁 · 全家可用',69,99,210,3300,'/images/goods/g18-1.jpg','["/images/goods/g18-1.jpg", "/images/goods/g18-2.jpg", "/images/goods/g18-3.jpg"]','<p>乳木果精华配方，清洁同时滋润肌肤。</p><p>泡沫细腻易冲洗，洗后不紧绷。</p><p>600ml 家庭装，性价比高。</p><ul><li>规格：600ml</li><li>肤质：通用</li><li>香型：乳木果</li><li>保质期：3 年</li></ul>',1,0,'家庭装','2026-12-01 16:40:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (19,6,'天然洋槐蜂蜜 500g 农家自产','自然成熟 · 无添加 · 冲饮烘焙',59.9,89,400,6800,'/images/goods/g19-1.jpg','["/images/goods/g19-1.jpg"]','<p>洋槐花蜜源，色泽清亮，口感清甜。</p><p>自然成熟蜜，不添加蔗糖与香精。</p><p>适合冲水、拌酸奶、烘焙等多种吃法。</p><ul><li>净含量：500g</li><li>蜜源：洋槐</li><li>产地：秦岭</li><li>保质期：24 个月</li></ul>',1,1,'产地直发','2026-12-02 08:30:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (20,6,'雀巢速溶咖啡 1+2 原味 30条','经典原味 · 三合一 · 办公提神',89,109,500,9200,'/images/goods/g20-1.jpg','["/images/goods/g20-1.jpg"]','<p>经典 1+2 原味，奶香与咖啡香平衡。</p><p>独立条装，办公室与出差随时冲泡。</p><p>30 条家庭装，满足日常饮用。</p><ul><li>规格：13g×30 条</li><li>口味：原味</li><li>冲泡：热水即溶</li><li>保质期：18 个月</li></ul>',1,0,'囤货装','2026-12-02 10:50:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (21,6,'丹东99草莓 新鲜现摘 2斤装','当日采摘 · 顺丰冷链 · 坏果包赔',39.9,59.9,120,2400,'/images/goods/g21-1.jpg','["/images/goods/g21-1.jpg"]','<p>丹东 99 草莓，果形饱满，香甜多汁。</p><p>当日采摘、冷链发货，锁住新鲜。</p><p>坏果包赔，售后无忧。</p><ul><li>规格：2 斤装</li><li>产地：辽宁丹东</li><li>物流：冷链</li><li>售后：坏果包赔</li></ul>',1,0,'坏果包赔','2026-12-02 14:15:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (22,6,'新西兰进口全脂牛奶 250ml×24','优质奶源 · 3.6g 乳蛋白 · 整箱装',59.9,79.9,320,4300,'/images/goods/g22-1.jpg','["/images/goods/g22-1.jpg"]','<p>新西兰进口奶源，奶香浓郁。</p><p>每 100ml 含 3.6g 乳蛋白，营养充足。</p><p>250ml×24 整箱装，家庭早餐常备。</p><ul><li>规格：250ml×24</li><li>类型：全脂</li><li>产地：新西兰</li><li>保质期：9 个月</li></ul>',1,0,'整箱特惠','2026-12-02 18:35:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (23,7,'意式极简布艺沙发 三人位 客厅家具','高回弹海绵 · 可拆洗 · 原木框架',3999,4999,12,76,'/images/goods/g23-1.jpg','["/images/goods/g23-1.jpg", "/images/goods/g23-2.jpg", "/images/goods/g23-3.jpg"]','<p>意式极简设计，低饱和配色适配多种家装风格。</p><p>高回弹海绵坐垫，久坐不易塌陷。</p><p>布艺外套可拆洗，原木框架稳固耐用。</p><ul><li>尺寸：220×95×82cm</li><li>材质：棉麻布艺+实木框架</li><li>座位：三人位</li><li>服务：送货入户</li></ul>',1,1,'送货入户','2026-12-03 09:05:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (24,7,'北欧原木台灯 温馨卧室床头灯','原木灯座 · 三档调光 · 护眼光源',299,399,88,520,'/images/goods/g24-1.jpg','["/images/goods/g24-1.jpg"]','<p>北欧原木设计，温润自然，适合卧室与书房。</p><p>三档触控调光，满足阅读与氛围需求。</p><p>附赠暖光 LED 灯泡，开箱即用。</p><ul><li>材质：橡胶木+布艺灯罩</li><li>光源：E27 LED</li><li>控制：三档触控</li><li>线长：1.8m</li></ul>',1,0,'赠灯泡','2026-12-03 10:30:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (25,7,'非洲樱桃木床头柜 实木储物柜','全实木 · 双抽屉 · 环保清漆',899,1099,40,210,'/images/goods/g25-1.jpg','["/images/goods/g25-1.jpg", "/images/goods/g25-2.jpg", "/images/goods/g25-3.jpg"]','<p>非洲樱桃木材质，纹理自然，结构稳固。</p><p>双抽屉设计，睡前物品随手收纳。</p><p>环保清漆处理，无异味，家用更安心。</p><ul><li>材质：非洲樱桃木</li><li>尺寸：45×40×55cm</li><li>抽屉：2 个</li><li>工艺：环保清漆</li></ul>',1,0,'实木家具','2026-12-03 11:55:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (26,8,'专业碳素网球拍 初学者训练套装','碳素拍框 · 附球与手胶 · 轻量易上手',399,499,60,380,'/images/goods/g26-1.jpg','["/images/goods/g26-1.jpg"]','<p>碳素拍框，轻量且坚韧，挥拍省力。</p><p>适合初学者的甜区设计，容错率更高。</p><p>套装含网球、手胶与拍套，开箱即练。</p><ul><li>拍面：100 平方英寸</li><li>重量：约 285g</li><li>材质：碳素纤维</li><li>附件：球/手胶/拍套</li></ul>',1,0,'套装优惠','2026-12-03 13:20:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (27,8,'标准7号篮球 室内外耐磨','PU 材质 · 吸湿防滑 · 标准 7 号',129,169,150,1600,'/images/goods/g27-1.jpg','["/images/goods/g27-1.jpg"]','<p>标准 7 号篮球，成人比赛与日常训练适用。</p><p>PU 材质吸湿防滑，室内外场地都耐磨。</p><p>深沟纹路设计，控球手感清晰。</p><ul><li>规格：7 号</li><li>材质：PU</li><li>适用：室内外</li><li>附件：球针</li></ul>',1,0,'打气筒赠品','2026-12-03 15:45:00');
INSERT INTO ly_goods (id,category_id,title,subtitle,price,original_price,stock,sales,cover,images,detail,status,is_recommend,tag,created_at) VALUES (28,8,'川崎 Z800 运动摩托车 四缸街车','直列四缸 · 798cc · 街车操控',28999,30999,5,12,'/images/goods/g28-1.jpg','["/images/goods/g28-1.jpg", "/images/goods/g28-2.jpg", "/images/goods/g28-3.jpg"]','<p>798cc 直列四缸发动机，动力输出线性。</p><p>街车坐姿与悬挂调校，城市通勤灵活。</p><p>前后碟刹与 ABS，制动更安心。</p><ul><li>排量：798cc</li><li>发动机：直列四缸</li><li>制动：前后碟刹+ABS</li><li>整备质量：229kg</li></ul>',1,0,'到店自提','2026-12-03 17:10:00');

-- 订单测试数据（22 条）
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (1,2,1,1,5999,'已完成','辽宁省大连市软件园路8号 卢阳 13800000002','2026-11-26 10:12:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (2,3,16,2,438,'已完成','辽宁省大连市高新园区 小雨 13800000003','2026-11-26 15:40:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (3,4,8,1,399,'待收货','辽宁省大连市沙河口区 阿哲 13800000004','2026-11-27 09:20:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (4,5,19,2,119.8,'已完成','辽宁省大连市甘井子区 桃子 13800000005','2026-11-27 13:05:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (5,6,23,1,3999,'待发货','辽宁省大连市中山区 木木 13800000006','2026-11-27 18:30:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (6,2,20,3,267,'已完成','辽宁省大连市软件园路8号 卢阳 13800000002','2026-11-28 08:45:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (7,7,6,1,3999,'已取消','辽宁省大连市金州区 大鹏 13800000007','2026-11-28 12:10:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (8,8,15,1,899,'待付款','辽宁省大连市旅顺口区 一一 13800000008','2026-11-28 20:00:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (9,9,9,1,199,'已完成','辽宁省大连市西岗区 阿离 13800000009','2026-11-29 09:30:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (10,10,21,2,79.8,'待收货','辽宁省大连市普兰店区 小北 13800000010','2026-11-29 14:20:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (11,11,17,1,1080,'已完成','辽宁省大连市瓦房店市 糖糖 13800000011','2026-11-29 19:50:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (12,12,12,2,258,'待发货','辽宁省大连市庄河市 老周 13800000012','2026-11-30 10:15:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (13,2,10,1,299,'已完成','辽宁省大连市软件园路8号 卢阳 13800000002','2026-11-30 16:35:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (14,3,4,1,14999,'待付款','辽宁省大连市高新园区 小雨 13800000003','2026-12-01 09:05:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (15,4,24,1,299,'待发货','辽宁省大连市沙河口区 阿哲 13800000004','2026-12-01 13:40:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (16,5,26,1,399,'已完成','辽宁省大连市甘井子区 桃子 13800000005','2026-12-01 18:25:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (17,6,22,2,119.8,'待收货','辽宁省大连市中山区 木木 13800000006','2026-12-02 08:50:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (18,7,2,1,2299,'已完成','辽宁省大连市金州区 大鹏 13800000007','2026-12-02 11:30:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (19,8,18,2,138,'待付款','辽宁省大连市旅顺口区 一一 13800000008','2026-12-02 19:15:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (20,2,13,1,499,'待发货','辽宁省大连市软件园路8号 卢阳 13800000002','2026-12-03 09:40:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (21,9,27,1,129,'已完成','辽宁省大连市西岗区 阿离 13800000009','2026-12-03 12:05:00');
INSERT INTO ly_order (id,user_id,goods_id,quantity,total,status,address,created_at) VALUES (22,10,28,1,28999,'待付款','辽宁省大连市普兰店区 小北 13800000010','2026-12-03 15:30:00');

-- 评论测试数据（24 条）
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (1,1,2,'手机成色很好，系统流畅，拍照效果超出预期。',5,'2026-11-28 10:20:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (2,1,3,'包装很严实，续航一天没问题，值得入手。',5,'2026-11-29 14:10:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (3,1,4,'远峰蓝很好看，就是价格有点小贵。',4,'2026-11-30 09:35:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (4,4,5,'屏幕素质很棒，剪辑视频非常流畅。',5,'2026-11-29 16:40:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (5,4,6,'轻薄便携，键盘手感舒服，办公首选。',5,'2026-11-30 11:25:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (6,4,7,'接口丰富，外接显示器很方便。',4,'2026-12-01 10:15:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (7,6,8,'尺寸刚好，看电子书和做笔记都很方便。',5,'2026-11-30 20:05:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (8,8,9,'加热很均匀，智能菜单好用，厨房小白也能上手。',5,'2026-11-30 08:45:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (9,8,10,'容量够大，热饭热菜很快，声音也不大。',5,'2026-12-01 12:30:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (10,12,11,'面料舒服，版型修身，洗了也不容易皱。',4,'2026-12-01 15:50:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (11,12,2,'第二次回购了，通勤穿很合适。',5,'2026-12-02 09:10:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (12,15,3,'鞋子很轻，配色百搭，尺码建议正常拍。',5,'2026-11-30 18:20:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (13,15,4,'包裹性不错，打球穿很稳。',4,'2026-12-01 19:35:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (14,16,5,'颜色很正，薄涂厚涂都好看，不拔干。',5,'2026-12-01 10:40:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (15,16,6,'持妆效果不错，喝水不太掉色。',5,'2026-12-02 14:15:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (16,16,7,'包装精致，送人也很合适。',5,'2026-12-02 16:55:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (17,19,8,'蜂蜜很浓稠，冲水喝有淡淡花香。',5,'2026-12-01 09:20:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (18,19,9,'包装完好，日期新鲜，会回购。',5,'2026-12-02 11:05:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (19,20,10,'办公室常备，冲泡方便，味道经典。',5,'2026-12-02 13:40:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (20,20,11,'一条一杯刚好，提神效果不错。',4,'2026-12-03 08:30:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (21,23,12,'沙发坐感很好，颜色和家里风格很搭。',5,'2026-12-02 17:10:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (22,23,2,'送货入户很省心，安装师傅态度好。',5,'2026-12-03 10:05:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (23,26,3,'球拍很轻，初学者用刚好，套装很划算。',4,'2026-12-02 15:25:00');
INSERT INTO ly_comment (id,goods_id,user_id,content,rating,created_at) VALUES (24,27,4,'手感不错，室外打了几次没有明显磨损。',5,'2026-12-03 13:50:00');
