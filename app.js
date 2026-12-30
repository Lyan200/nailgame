/* 指尖小铺 · 美甲屋
   手是 hand.png（像素画风底图），指甲由玩家自己用画笔涂上去：
   底色、法式白边、渐变、细闪、装饰全部手绘，没有一键生成。 */

/* ================= 数据 ================= */

/* 指甲油色板：13 个色系 × 8 个深浅 + 5 个特殊色 = 109 种 */
const FAMILIES = [
  { key: "nude",     name: "裸色", h: 22,  s: 0.34 },
  { key: "peach",    name: "蜜桃", h: 16,  s: 0.52 },
  { key: "coral",    name: "珊瑚", h: 6,   s: 0.58 },
  { key: "red",      name: "正红", h: 352, s: 0.66 },
  { key: "rose",     name: "玫瑰", h: 338, s: 0.50 },
  { key: "berry",    name: "莓紫", h: 316, s: 0.44 },
  { key: "taro",     name: "香芋", h: 268, s: 0.40 },
  { key: "blue",     name: "雾蓝", h: 214, s: 0.42 },
  { key: "mint",     name: "薄荷", h: 168, s: 0.36 },
  { key: "matcha",   name: "抹茶", h: 100, s: 0.36 },
  { key: "caramel",  name: "焦糖", h: 32,  s: 0.46 },
  { key: "champagne",name: "香槟", h: 48,  s: 0.50 },
  { key: "graphite", name: "石墨", h: 250, s: 0.08 },
];
const SHADE_TAGS = ["雪", "雾", "柔", "中", "婉", "浓", "深", "夜"];
const SHADE_L = [0.86, 0.79, 0.71, 0.62, 0.53, 0.44, 0.34, 0.25];
const SHADE_S = [1.60, 1.40, 1.20, 1.05, 1.00, 1.00, 1.00, 0.92];

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.min(1, Math.max(0, s));
  l = Math.min(1, Math.max(0, l));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const to = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return "#" + to(r) + to(g) + to(b);
}

const COLORS = [];
FAMILIES.forEach((f) => {
  SHADE_TAGS.forEach((tag, i) => {
    COLORS.push({
      id: `${f.key}${i + 1}`,
      name: `${f.name}·${tag}`,
      hex: hslToHex(f.h, f.s * SHADE_S[i], SHADE_L[i]),
      fam: f.key,
      lv: Math.min(4, Math.floor(i * 0.75)),
    });
  });
});
const SPECIALS = [
  { id: "ivory",    name: "象牙白", hex: "#fdf7ef", fam: "special", lv: -1 }, // 法式白边用
  { id: "silver",   name: "亮银",   hex: "#cdd2da", fam: "special", lv: 3 },
  { id: "ink",      name: "墨黑",   hex: "#2b2830", fam: "special", lv: 3 },
  { id: "goldmetal",name: "金",     hex: "#d9b06a", fam: "special", lv: 3 },
  { id: "rosegold", name: "玫瑰金", hex: "#d9a68f", fam: "special", lv: 3 },
];
SPECIALS.forEach((c) => COLORS.push(c));

const COLOR_MAP = Object.fromEntries(COLORS.map((c) => [c.id, c]));

const FINISHES = [
  { id: "solid",   name: "纯色" },
  { id: "french",  name: "法式" },
  { id: "ombre",   name: "渐变" },
  { id: "glitter", name: "细闪" },
];

/* 装饰：21 种形状 × 11 种材质 = 231 种 */
const SHAPES = [
  { id: "crystal",  name: "水钻",   fam: "crystal" },
  { id: "diamond",  name: "菱形",   fam: "crystal" },
  { id: "square",   name: "方糖",   fam: "crystal" },
  { id: "triangle", name: "三角",   fam: "crystal" },
  { id: "ring",     name: "圆环",   fam: "crystal" },
  { id: "snow",     name: "雪花",   fam: "crystal" },
  { id: "pearl",    name: "珍珠",   fam: "pearl" },
  { id: "dot",      name: "圆点",   fam: "pearl" },
  { id: "moon",     name: "月牙",   fam: "pearl" },
  { id: "drop",     name: "水滴",   fam: "pearl" },
  { id: "shell",    name: "贝壳",   fam: "pearl" },
  { id: "flower",   name: "小花",   fam: "flower" },
  { id: "leaf",     name: "叶子",   fam: "flower" },
  { id: "clover",   name: "四叶草", fam: "flower" },
  { id: "heart",    name: "爱心",   fam: "flower" },
  { id: "bow",      name: "蝴蝶结", fam: "flower" },
  { id: "star",     name: "五角星", fam: "gold" },
  { id: "spark",    name: "闪光",   fam: "gold" },
  { id: "crown",    name: "皇冠",   fam: "gold" },
  { id: "note",     name: "音符",   fam: "gold" },
  { id: "cross",    name: "十字",   fam: "gold" },
];
const SHAPE_MAP = Object.fromEntries(SHAPES.map((s) => [s.id, s]));

const VARIANTS = [
  { id: "white",    name: "银白",   hex: "#f4f7fb", hex2: "#d7e0ec" },
  { id: "pearl",    name: "珍珠",   hex: "#fff8ec", hex2: "#e0cbb0" },
  { id: "pink",     name: "樱粉",   hex: "#f9c6d4", hex2: "#e294ac" },
  { id: "coral",    name: "珊瑚",   hex: "#f59b84", hex2: "#d96f58" },
  { id: "red",      name: "正红",   hex: "#d8394f", hex2: "#a01c30" },
  { id: "gold",     name: "金",     hex: "#e2b968", hex2: "#ab7f2e" },
  { id: "rosegold", name: "玫瑰金", hex: "#e0a88f", hex2: "#b87a62" },
  { id: "blue",     name: "湖蓝",   hex: "#7fb2e6", hex2: "#4378b1" },
  { id: "mint",     name: "薄荷",   hex: "#8ed3bf", hex2: "#4f9f89" },
  { id: "purple",   name: "紫",     hex: "#b296de", hex2: "#7b5bab" },
  { id: "black",    name: "黑",     hex: "#544e5c", hex2: "#221f27" },
];
const VARIANT_MAP = Object.fromEntries(VARIANTS.map((v) => [v.id, v]));
/* 形状选择键上的小预览用它，浅色形状在白底上也看得清 */
VARIANT_MAP.icon = { id: "icon", name: "预览", hex: "#efe7de", hex2: "#9d8b78" };

/* 客人点单用的四类装饰，以及参考图里画哪一款 */
const DECOR_FAMILY_NAMES = { crystal: "水钻", pearl: "珍珠", flower: "小花", gold: "金饰" };
const DECOR_NEED = { crystal: 1, pearl: 3, flower: 1, gold: 3 };
const REP_SHAPE = { crystal: "crystal", pearl: "pearl", flower: "flower", gold: "star" };
const REP_VARIANT = { crystal: "white", pearl: "pearl", flower: "pearl", gold: "gold" };

const BRUSHES = [
  { id: "line",    name: "拉线笔", size: 4 },   // L3 解锁（§2）
  { id: "thin",    name: "细笔", size: 8 },
  { id: "mid",     name: "中笔", size: 16 },
  { id: "thick",   name: "粗笔", size: 27 },
  { id: "soft",    name: "软边", size: 20 },
  { id: "glitter", name: "闪粉", size: 20 },
  { id: "eraser",  name: "橡皮", size: 18 },
];
const BRUSH_MAP = Object.fromEntries(BRUSHES.map((b) => [b.id, b]));

const FINGER_NAMES = ["拇指", "食指", "中指", "无名指", "小指"];
const CUSTOMERS = ["小雨", "阿棠", "圆圆", "南南", "小满", "露姐", "Lily", "阿紫"];
const CUSTOMER_LINES = {
  小雨: "我不太会挑……你看着帮我选一个，别太张扬就行。",
  阿棠: "老样子，我要能见人的那种，干净、耐看。",
  圆圆: "要那种看着想咬一口的颜色，甜甜的。",
  南南: "我上夜班，手上别太亮，但要显得有精神。",
  小满: "下个月当伴娘，想做得精致点，拍照要好看。",
  露姐: "我要去谈事，手上得有分寸——贵气，但不俗。",
  Lily: "要 clean、要高级，不要一眼就很网红的。",
  阿紫: "别太规矩，留一点意外给我。",
};

/* ================= 店铺成长线（策划案 §1–§3） ================= */

const SHOP_THRESHOLDS = [50, 150, 350]; // 累计单数达到即升到 2/3/4 级
const SHOP_NAMES = ["美甲摊位", "路边美甲店铺", "商场美甲商铺", "指尖工作室"];
const SHOP_SHORT = ["摊位", "店铺", "商铺", "工作室"];
const SHOP_KICKER = ["NAIL STAND", "NAIL SHOP", "NAIL STUDIO", "ATELIER"];
const SHOP_LEDE = [
  "巷子最里头的美甲摊。她说一句想要的样子，你一笔一笔涂出来。",
  "巷口有了自己的门面。熟客会绕路过来，说一句「老样子」。",
  "商场三层的转角。灯亮着，有人专程来找你。",
  "门口挂的是你自己的名字。",
];
/* 每级 0/1/2/3★ 收入 */
const TIER_MONEY = [
  [0, 40, 80, 120],
  [0, 60, 120, 180],
  [0, 100, 200, 300],
  [0, 160, 320, 480],
];
/* 累计单数推导店铺等级：唯一真相是 orders，不单独存 level */
function tierOf(n) {
  return 1 + (n >= SHOP_THRESHOLDS[0] ? 1 : 0) + (n >= SHOP_THRESHOLDS[1] ? 1 : 0) + (n >= SHOP_THRESHOLDS[2] ? 1 : 0);
}

/* 门槛单：第 50/150/350 单固定客人 + 台词 */
const LANDMARK = {
  50:  { name: "陈姐", line: "你这手艺，早该有个门面了。" },
  150: { name: "林太", line: "我女儿说，你该去商场里开一家。" },
  350: { name: "安安", line: "我从你摆摊那会儿就来了。今天，随便你发挥。" },
};

/* 客人池按级叠加；原 CUSTOMERS 数组不动（教学脚本要用它取人） */
const TIER_CUSTOMERS = [
  CUSTOMERS.slice(),
  CUSTOMERS.concat(["陈姐", "阿哲", "小鹿", "Momo"]),
  CUSTOMERS.concat(["陈姐", "阿哲", "小鹿", "Momo", "苏苏", "Kiki", "林太", "阿May"]),
  CUSTOMERS.concat(["陈姐", "阿哲", "小鹿", "Momo", "苏苏", "Kiki", "林太", "阿May", "顾小姐", "Yuki", "安安"]),
];
Object.assign(CUSTOMER_LINES, {
  陈姐: "上回你给我配的那个颜色，我妹也想要一双一样的。",
  阿哲: "下周面试，别太花，但我想让人记住。",
  小鹿: "同学说我手好看，我想再夸张一点点。",
  Momo: "店里今天出了新豆子，配个焦糖色吧。",
  苏苏: "等下要开会，我只有二十分钟。",
  Kiki: "要上镜的，灯打在手上不能显脏。",
  林太: "带我女儿来的，她要和我的配一对。",
  阿May: "同事都说我上次那双手好看，这次要更厉害一点。",
  顾小姐: "拍封面用的，我要一双能放在白背景里的手。",
  Yuki: "下周结婚。你看着做，我信你。",
  安安: "今天想看看你最近的手法。",
});
/* 每日限定的客人与台词池（§7.1） */
const DAILY_NAMES = ["立夏", "薄荷", "阿柔", "迟迟", "小乔", "晚晚", "星野", "南乔", "木木", "十七", "白露", "阿栗", "晶晶", "圆圆妈"];
const DAILY_LINES = [
  "今天路过，看见你灯还亮着。",
  "刷到别人发的图，顺路就来了。",
  "加完班走到这儿，就你这家还开着。",
  "朋友说这条巷子里有双巧手，我找到了。",
  "下雨天，想给自己换个心情。",
  "明天要见一个很久没见的人。",
  "路过三次了，今天终于走进来。",
  "我不赶时间，你可以慢一点。",
  "生日快到了，先给自己准备一份。",
  "刚搬来附近，以后会常来。",
  "听说了你的手艺，特意绕过来的。",
  "今天想换一个和平时不一样的。",
  "手有点粗糙，想请你帮我好好打理。",
  "没什么理由，就是想把手指变得好看。",
];

/* ================= 钱：进货与升级（2026-12-09） ================= */
/* 一开始只有一套起步货：5 个色系 + 象牙白、4 种装饰形状 + 3 种材质，
   其余色系 / 特殊色 / 装饰形状 / 材质都靠接单赚的钱一件件买回来；
   店面升级也要付钱——累计单数只决定「什么时候可以升」，不是免费送。 */
const ECON = {
  startColors: ["nude", "peach", "coral", "red", "rose"],
  startSpecials: ["ivory"],
  startShapes: ["crystal", "pearl", "flower", "star"],
  startVariants: ["white", "pearl", "gold"],
  famPrice: { berry: 400, taro: 500, blue: 500, mint: 600, matcha: 600, caramel: 700, champagne: 900, graphite: 1100 },
  specialPrice: { silver: 300, ink: 300, goldmetal: 400, rosegold: 400 },
  shapePrice: { crystal: 300, pearl: 300, flower: 350, gold: 400 },
  shapePriceHigh: { crown: 600, note: 600, cross: 600 },
  variantPrice: 200,
  shopCost: { 2: 1500, 3: 6000, 4: 15000 },
};
function ownsFamily(key) { return save.colors.indexOf(key) >= 0; }
function ownsColor(id) {
  const c = COLOR_MAP[id];
  if (!c) return false;
  return c.fam === "special" ? save.specials.indexOf(c.id) >= 0 : ownsFamily(c.fam);
}
function ownsShape(id) { return save.shapes.indexOf(id) >= 0; }
function ownsVariant(id) { return save.variants.indexOf(id) >= 0; }
function shopTierNow() { return Math.max(1, Math.min(4, save.shop | 0)); }
function familyPrice(key) { return ECON.famPrice[key] || 0; }
function specialPrice(id) { return ECON.specialPrice[id] || 0; }
function shapePrice(id) {
  if (ECON.shapePriceHigh[id]) return ECON.shapePriceHigh[id];
  return ECON.shapePrice[(SHAPE_MAP[id] || {}).fam] || 300;
}
function nextShopCost() { const t = shopTierNow(); return t >= 4 ? 0 : ECON.shopCost[t + 1]; }
function canUpgradeShop() { const t = shopTierNow(); return t < 4 && state.level >= SHOP_THRESHOLDS[t - 1]; }

/* 难度档位（§3.1）。from 是「从第几单开始」，含 */
const TIERS = [
  { from: 11,  colors: 2, finishes: 1, decorNails: 1, fams: 1, near: 0.0, cap: 2 },
  { from: 21,  colors: 2, finishes: 1, decorNails: 1, fams: 1, near: 0.0, cap: 2 },
  { from: 31,  colors: 2, finishes: 2, decorNails: 2, fams: 1, near: 0.0, cap: 3 },
  { from: 41,  colors: 2, finishes: 2, decorNails: 2, fams: 2, near: 0.1, cap: 3 },
  { from: 51,  colors: 2, finishes: 2, decorNails: 2, fams: 2, near: 0.1, cap: 3 },
  { from: 61,  colors: 2, finishes: 2, decorNails: 3, fams: 2, near: 0.1, cap: 3 },
  { from: 81,  colors: 3, finishes: 2, decorNails: 3, fams: 2, near: 0.2, cap: 4 },
  { from: 101, colors: 3, finishes: 2, decorNails: 3, fams: 2, near: 0.4, cap: 4 },
  { from: 121, colors: 3, finishes: 3, decorNails: 3, fams: 2, near: 0.4, cap: 4 },
  { from: 141, colors: 3, finishes: 3, decorNails: 3, fams: 3, near: 0.4, cap: 4 },
  { from: 151, colors: 3, finishes: 3, decorNails: 3, fams: 3, near: 0.4, cap: 4 },
  { from: 201, colors: 3, finishes: 3, decorNails: 4, fams: 3, near: 0.6, cap: 4 },
  { from: 251, colors: 3, finishes: 3, decorNails: 4, fams: 3, near: 0.6, cap: 4 },
  { from: 301, colors: 3, finishes: 3, decorNails: 4, fams: 3, near: 0.8, cap: 4 },
  { from: 351, colors: 3, finishes: 3, decorNails: 4, fams: 3, near: 0.8, cap: 4 },
];
function tierAt(orderNo) {
  let t = TIERS[0];
  for (let i = 0; i < TIERS.length; i++) if (orderNo >= TIERS[i].from) t = TIERS[i];
  return t;
}

/* ================= 画布常量 ================= */

const IMG_W = 638, IMG_H = 1051;

/* 底图 hand.png 里量出来的五片甲：甲心、宽高与倾角（弧度）。
   2026-12-07 按 nails_mask.png 的 alpha 在「甲本地坐标系」里重测：
   旧值比蒙版窄约 22%（宽）/10%（高），涂满会露米色边、提示虚线框比甲床小。
   现在的 w/h 是蒙版实测外沿（各减 1px 抗锯齿边），绘制与判定共用这一组数。 */
const NAILS = [
  { d: 0, name: "拇指",   cx:  41, cy: 417, w: 42, h: 87, rot: -0.502 },
  { d: 1, name: "食指",   cx: 210, cy:  99, w: 48, h: 81, rot: -0.092 },
  { d: 2, name: "中指",   cx: 357, cy:  57, w: 52, h: 88, rot:  0.000 },
  { d: 3, name: "无名指", cx: 484, cy: 126, w: 48, h: 82, rot:  0.096 },
  { d: 4, name: "小指",   cx: 605, cy: 271, w: 41, h: 72, rot:  0.297 },
];

/* ================= 单甲放大 ================= */
/* 轻点一只甲 → 这只甲放大到画面中央（约 4–6 倍），好涂、好摆装饰。
   涂色 / 判分 / 存档仍然全部在 IMG_W×IMG_H 的图像坐标里，
   放大只是给画布加一层视图变换；进出时把指针坐标反算回图像坐标，
   所以笔画、装饰、撤销重放、蒙版裁切、打分都不受影响。 */
const ZOOM_MIN = 3.6, ZOOM_MAX = 6.2;
const zoom = {
  d: -1,                                  // 正在放大的甲，-1 = 看全手
  k: 1, px: IMG_W / 2, py: IMG_H / 2,     // 当前视图：以 (px,py) 为中心放大 k 倍
  tk: 1, tpx: IMG_W / 2, tpy: IMG_H / 2,  // 目标（逐帧逼近，进出都是软动画）
  raf: 0,
};

function zoomTargetK(n) {
  return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, (IMG_W * 0.36) / n.w));
}
function zoomIsOn() { return zoom.d >= 0; }
/* 给已经 setTransform 到图像坐标的 ctx 叠上当前放大视图 */
function zoomApply(ctx) {
  if (zoom.k === 1) return;
  ctx.translate(IMG_W / 2, IMG_H / 2);
  ctx.scale(zoom.k, zoom.k);
  ctx.translate(-zoom.px, -zoom.py);
}
/* 图像坐标 → 放大后画面上对应的图像坐标（笔刷覆盖层用） */
function zoomScreenPoint(x, y) {
  if (zoom.k === 1) return [x, y];
  return [IMG_W / 2 + (x - zoom.px) * zoom.k, IMG_H / 2 + (y - zoom.py) * zoom.k];
}

function zoomGo(d) {
  if (d >= 0 && d < NAILS.length) {
    const n = NAILS[d];
    const k = zoomTargetK(n);
    // 甲居中；只做一点点让位（贴边时最多把中心挪 35%/55% 个半视野），指甲始终在中央
    const halfW = IMG_W / (2 * k), halfH = IMG_H / (2 * k);
    const mx = 0.35 * halfW, my = 0.55 * halfH;
    zoom.d = d;
    zoom.tk = k;
    zoom.tpx = mx * 2 >= IMG_W ? IMG_W / 2 : Math.min(Math.max(n.cx, mx), IMG_W - mx);
    zoom.tpy = my * 2 >= IMG_H ? IMG_H / 2 : Math.min(Math.max(n.cy, my), IMG_H - my);
    // 放大后把画布整体挪到工具条上方：矮屏（320×568）整只甲比工具条还靠下，
    // 甲尖那一截会点在「提示」键上。留出底部空间再滚一屏。
    document.body.classList.add("zooming");
    requestAnimationFrame(() => {
      const wrap = document.querySelector(".hand-wrap");
      if (!wrap) return;
      // 工具条挪到顶上了，底下没有挡板：把整只手滚进屏幕就行
      const over = wrap.getBoundingClientRect().bottom - (window.innerHeight - 10);
      if (over > 0) window.scrollBy({ top: over, behavior: "smooth" });
    });
  } else {
    zoom.d = -1;
    zoom.tk = 1;                 // k=1 时中心点不起作用，画面自然回到全手
    zoom.tpx = IMG_W / 2;
    zoom.tpy = IMG_H / 2;
    document.body.classList.remove("zooming");
  }
  zoomSyncBar();
  if (!zoom.raf) zoom.raf = requestAnimationFrame(zoomTick);
}

function zoomReset() {
  zoom.d = -1;
  zoom.k = zoom.tk = 1;
  zoom.px = zoom.tpx = IMG_W / 2;
  zoom.py = zoom.tpy = IMG_H / 2;
  document.body.classList.remove("zooming");
  if (zoom.raf) { cancelAnimationFrame(zoom.raf); zoom.raf = 0; }
  zoomSyncBar();
}

function zoomTick() {
  zoom.raf = 0;
  const p = 0.26;
  zoom.k += (zoom.tk - zoom.k) * p;
  zoom.px += (zoom.tpx - zoom.px) * p;
  zoom.py += (zoom.tpy - zoom.py) * p;
  const done = Math.abs(zoom.tk - zoom.k) < 0.005
    && Math.abs(zoom.tpx - zoom.px) < 0.6
    && Math.abs(zoom.tpy - zoom.py) < 0.6;
  if (done) { zoom.k = zoom.tk; zoom.px = zoom.tpx; zoom.py = zoom.tpy; }
  renderHand();
  if (!done && zoom.raf === 0) zoom.raf = requestAnimationFrame(zoomTick);
}

function zoomSyncBar() {
  const bar = typeof document !== "undefined" ? $("#zoombar") : null;
  if (!bar) return;
  const on = typeof state !== "undefined" && state.screen === "play" && zoomIsOn();
  bar.classList.toggle("hidden", !on);
  const lb = $("#zoom-label");
  if (lb) lb.textContent = on ? NAILS[zoom.d].name + " · 放大涂" : "";
}

/* 底图 */
const HAND_IMG = new Image();
let handReady = false;
HAND_IMG.onload = () => { handReady = true; buildHandPixels(); redrawAll(); };
HAND_IMG.onerror = () => { handReady = false; };
HAND_IMG.src = "hand.png";

/* 甲床蒙版：从底图里抠出来的五片指甲，涂色都按它裁切 */
const MASK_IMG = new Image();
let maskReady = false;
MASK_IMG.onload = () => { maskReady = true; buildSamples(); redrawAll(); };
MASK_IMG.src = "nails_mask.png";

/* ================= 颜色工具 ================= */

function hexToRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
/* 底色够不够深：深底上的档名用白字，浅底用深字（WCAG 相对亮度） */
function isDarkBg(hex) {
  const { r, g, b } = hexToRgb(hex);
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) < 0.42;
}
function shade(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const t = amt > 0 ? 255 : 0;
  const p = Math.abs(amt);
  const f = (c) => Math.round(c + (t - c) * p);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
/* 按 HSL 明度对称加减（色相不变，亮暗互为反方向，平均下来还是原色） */
function shadeL(id, dl) {
  const { r, g, b } = hexToRgb(hexOf(id));
  const c = rgb2hsl(r, g, b);
  return hslToHex(c.h, c.s, Math.min(1, Math.max(0, c.l + dl)));
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function lum(r, g, b) { return 0.299 * r + 0.587 * g + 0.114 * b; }

/* HSL：色板有 109 种，按色相 / 饱和度 / 明度判断涂的是不是那种颜色 */
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  let h = 0, s = 0;
  const d = mx - mn;
  if (d > 1e-6) {
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (mx === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h, s, l };
}
function hueGap(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}
/* 像素是不是客人要的那个颜色（允许软边晕开的偏差） */
function colorMatch(px, chroma, tgt) {
  if (tgt.s < 0.14) {
    return px.s < 0.34 && px.l - tgt.l >= -0.16 && px.l - tgt.l <= 0.16;
  }
  const dl = px.l - tgt.l;
  return hueGap(px.h, tgt.h) <= 22 && px.s >= tgt.s * 0.45 && dl >= -0.16 && dl <= 0.20;
}
/* 近白（法式白边）：亮且几乎不带色 */
function isWhite(px, chroma) {
  return px.l >= 0.90 && chroma <= 24;
}

/* ================= 指甲形状（订单条 / 封面用） ================= */

/* 指甲（方圆形）：甲根圆，甲尖略方，比老版窄一截、长一截 */
function nailPath(ctx, cx, cy, w, h) {
  const top = cy - h / 2, bot = cy + h / 2;
  const hw = w / 2;
  const rBot = hw * 0.96;   // 甲根圆润
  const rTop = hw * 0.30;   // 甲尖略方
  ctx.beginPath();
  ctx.moveTo(cx - hw, bot - rBot);
  ctx.bezierCurveTo(cx - hw, bot - rBot * 0.40, cx - hw * 0.56, bot, cx, bot);
  ctx.bezierCurveTo(cx + hw * 0.56, bot, cx + hw, bot - rBot * 0.40, cx + hw, bot - rBot);
  ctx.lineTo(cx + hw, top + rTop);
  ctx.quadraticCurveTo(cx + hw, top, cx + hw - rTop, top);
  ctx.lineTo(cx - hw + rTop, top);
  ctx.quadraticCurveTo(cx - hw, top, cx - hw, top + rTop);
  ctx.closePath();
}

/* ================= 手 + 玩家涂的甲 ================= */

const ART = document.createElement("canvas");
ART.width = IMG_W; ART.height = IMG_H;
const actx = ART.getContext("2d", { willReadFrequently: true });

/* 刷纹层：每一笔顺着笔触方向叠一层细刷痕（亮丝 / 暗丝 / 边缘压深 / 湿亮），
   只参与显示，不参与判分——判分只读 ART 的纯色，画得再花也不会影响颜色判定 */
const TEX = document.createElement("canvas");
TEX.width = IMG_W; TEX.height = IMG_H;
const tctx = TEX.getContext("2d");

const COMPOSE = document.createElement("canvas");
COMPOSE.width = IMG_W; COMPOSE.height = IMG_H;
const cctx = COMPOSE.getContext("2d");

/* 指甲油漆面膜：在「已涂到的漆面」上叠刷纹、圆柱明暗和湿亮，
   不管玩家怎么涂，干了都像一层真指甲油 */
const FILM = document.createElement("canvas");
FILM.width = IMG_W; FILM.height = IMG_H;
const fctx = FILM.getContext("2d");

/* 一片甲「干了的漆面」：圆柱明暗、左右甲缘、甲根阴影、7 条顺甲长的刷纹、
   主副高光、甲缘线。全部只叠中性色（黑 / 白 / 深棕），不依赖底色，
   所以玩家手涂的甲（ART 上是纯色）和「她要的」参考图（底色也是同一个纯色）
   叠完逐像素一致——结算两边不会再一个深一个浅。调用方已 translate/rotate 到甲心。 */
function nailSurface(ctx, w, h, seed) {
  const top = -h / 2, bot = h / 2;

  // 底色明暗：上亮下深，做出圆柱感
  const bg = ctx.createLinearGradient(0, top, 0, bot);
  bg.addColorStop(0, "rgba(255,255,255,.10)");
  bg.addColorStop(0.28, "rgba(255,255,255,0)");
  bg.addColorStop(0.86, "rgba(40,16,10,.05)");
  bg.addColorStop(1, "rgba(40,16,10,.16)");
  ctx.fillStyle = bg;
  ctx.fillRect(-w / 2, top, w, h);

  // 左右甲缘压深
  const vg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  vg.addColorStop(0, "rgba(46,20,14,.26)");
  vg.addColorStop(0.12, "rgba(46,20,14,0)");
  vg.addColorStop(0.88, "rgba(46,20,14,0)");
  vg.addColorStop(1, "rgba(46,20,14,.22)");
  ctx.fillStyle = vg;
  ctx.fillRect(-w / 2, top, w, h);

  // 甲根阴影：底部 22%
  const rg = ctx.createLinearGradient(0, h * 0.28, 0, bot);
  rg.addColorStop(0, "rgba(84,44,32,0)");
  rg.addColorStop(1, "rgba(84,44,32,.24)");
  ctx.fillStyle = rg;
  ctx.fillRect(-w / 2, top, w, h);

  // 刷纹 7 条，顺着甲长（不是顺手指移动），1.1px，明暗各半
  const rnd = mulberry32(9001 + (seed || 0) * 137);
  for (let k = 0; k < 7; k++) {
    const x = -w / 2 + (w * (k + 0.5)) / 7 + (rnd() - 0.5) * w * 0.05;
    ctx.strokeStyle = k % 2 ? "rgba(30,14,10,.06)" : "rgba(255,255,255,.065)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bot);
    ctx.stroke();
  }

  // 主高光
  const mg = ctx.createLinearGradient(-w * 0.30, -h * 0.42, w * 0.02, h * 0.10);
  mg.addColorStop(0, "rgba(255,255,255,.62)");
  mg.addColorStop(0.55, "rgba(255,255,255,.10)");
  mg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.ellipse(-w * 0.15, -h * 0.13, w * 0.26, h * 0.34, -0.30, 0, Math.PI * 2);
  ctx.fill();

  // 副高光
  const sg = ctx.createLinearGradient(w * 0.10, h * 0.10, w * 0.40, h * 0.45);
  sg.addColorStop(0, "rgba(255,255,255,.16)");
  sg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.ellipse(w * 0.30, h * 0.26, w * 0.10, h * 0.22, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // 甲缘线
  nailPath(ctx, 0, 0, w, h);
  ctx.strokeStyle = "rgba(70,38,30,.16)";
  ctx.lineWidth = 1;
  ctx.stroke();
}

function polishFilm() {
  fctx.setTransform(1, 0, 0, 1, 0, 0);
  fctx.globalCompositeOperation = "source-over";
  fctx.globalAlpha = 1;
  fctx.clearRect(0, 0, IMG_W, IMG_H);
  fctx.drawImage(ART, 0, 0);
  fctx.globalCompositeOperation = "source-atop"; // 只叠在漆面上，不碰甲床
  NAILS.forEach((n, i) => {
    fctx.save();
    fctx.translate(n.cx, n.cy);
    fctx.rotate(n.rot);
    nailSurface(fctx, n.w, n.h, i);
    fctx.restore();
  });
  fctx.globalCompositeOperation = "source-over";
  return FILM;
}

let ops = [];        // 所有画笔操作，用于撤销 / 重放
let decors = [];     // 已放下的装饰
let stats = [];      // 每只甲上的闪粉粒数
function resetStats() { stats = NAILS.map(() => ({ glitter: 0 })); }
resetStats();

const brush = { color: "nude4", size: BRUSH_MAP.mid.size, mode: "solid", id: "mid" };
let decorShape = null;
let decorVariant = "white";
let topcoat = false; // 封层：只叠在显示层，绝不进 actx 判定层（§2）

/* 把 ART + 装饰 + 光泽合成，再按甲床蒙版裁切 */
function composeArt() {
  cctx.setTransform(1, 0, 0, 1, 0, 0);
  cctx.globalCompositeOperation = "source-over";
  cctx.globalAlpha = 1;
  cctx.clearRect(0, 0, IMG_W, IMG_H);
  cctx.drawImage(polishFilm(), 0, 0);

  decors.forEach((dc) => {
    const n = NAILS[dc.d];
    cctx.save();
    cctx.translate(n.cx, n.cy);
    cctx.rotate(n.rot);
    paintDecorAt(cctx, n.w, dc.type, dc.variant, dc.lx, dc.ly);
    cctx.restore();
  });

  // 甲面光泽已由 nailSurface 统一叠在漆面上，这里不再额外加一层，
  // 否则「你涂的」会比「她要的」多一道亮，结算对照又对不上。

  if (maskReady) {
    cctx.globalCompositeOperation = "destination-in";
    cctx.drawImage(MASK_IMG, 0, 0);
    cctx.globalCompositeOperation = "source-over";
  }
}

function drawPaintedHand(canvas, width) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = width / IMG_W;
  canvas.style.width = width + "px";
  canvas.style.height = (IMG_H * scale).toFixed(1) + "px";
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(IMG_H * scale * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  ctx.clearRect(0, 0, IMG_W, IMG_H);
  // 放大时铺一层暖光纸面做背景：指甲周围露出来的是手指和空白，不要透出页面底色显得发虚
  if (zoom.k > 1.005) {
    const bg = ctx.createRadialGradient(IMG_W / 2, IMG_H / 2, 30, IMG_W / 2, IMG_H / 2, IMG_W * 0.92);
    bg.addColorStop(0, "#fbf3ea");
    bg.addColorStop(1, "#eee1d5");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, IMG_W, IMG_H);
  }
  zoomApply(ctx);
  if (handReady) {
    ctx.drawImage(HAND_IMG, 0, 0, IMG_W, IMG_H);
  } else {
    ctx.fillStyle = "#f8d8c4";
    ctx.fillRect(0, 0, IMG_W, IMG_H);
  }
  composeArt();
  ctx.drawImage(COMPOSE, 0, 0);
  if (topcoat) drawTopcoat(ctx);
}

/* 封层高光：画在可见画布的甲面形状里，actx / COMPOSE 都不碰 */
function drawTopcoat(ctx) {
  NAILS.forEach((n) => {
    ctx.save();
    ctx.translate(n.cx, n.cy);
    ctx.rotate(n.rot);
    nailPath(ctx, 0, 0, n.w, n.h);
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.08)";
    ctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
    const g = ctx.createLinearGradient(0, -n.h / 2, 0, -n.h / 2 + n.h * 0.3);
    g.addColorStop(0, "rgba(255,255,255,.20)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h * 0.3);
    ctx.restore();
  });
}

/* 参考图（封面 / 订单条 / 结算对照）用同一套画法 */
function drawHand(canvas, design, opts = {}) {
  const sel = opts.selected === undefined ? -1 : opts.selected;
  const wrap = opts.width || 340;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = wrap / IMG_W;
  canvas.style.width = wrap + "px";
  canvas.style.height = (IMG_H * scale).toFixed(1) + "px";
  canvas.width = Math.round(wrap * dpr);
  canvas.height = Math.round(IMG_H * scale * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  ctx.clearRect(0, 0, IMG_W, IMG_H);
  if (handReady) {
    ctx.drawImage(HAND_IMG, 0, 0, IMG_W, IMG_H);
  } else {
    ctx.fillStyle = "#f8d8c4";
    ctx.fillRect(0, 0, IMG_W, IMG_H);
  }
  NAILS.forEach((n) => paintReal(ctx, n, design[n.d], n.d === sel));
}

let scratch = null;
function scratchCtx() {
  if (!scratch) {
    scratch = document.createElement("canvas");
    scratch.width = IMG_W;
    scratch.height = IMG_H;
  }
  return scratch.getContext("2d");
}

/* 在真甲上涂（参考图）：先离屏画甲，再用蒙版裁成甲床形状，贴回手上 */
function paintReal(ctx, n, cfg, active) {
  const bare = cfg.color === "bare";

  if (!bare && maskReady) {
    const size = Math.ceil(Math.max(n.w, n.h) * 1.7);
    const ox = Math.round(n.cx - size / 2), oy = Math.round(n.cy - size / 2);
    const o = scratchCtx();
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalCompositeOperation = "source-over";
    o.clearRect(ox, oy, size, size);

    o.save();
    o.translate(n.cx, n.cy);
    o.rotate(n.rot);
    paintNailArt(o, n.w, n.h, cfg, n.d * 977 + 13);
    o.restore();

    o.globalCompositeOperation = "destination-in";
    o.drawImage(MASK_IMG, ox, oy, size, size, ox, oy, size, size);
    o.globalCompositeOperation = "source-over";
    ctx.drawImage(scratch, ox, oy, size, size, ox, oy, size, size);
  }

  if (active) {
    ctx.save();
    ctx.translate(n.cx, n.cy);
    ctx.rotate(n.rot);
    nailPath(ctx, 0, 0, n.w, n.h);
    ctx.strokeStyle = "rgba(176,86,106,.9)";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.restore();
  }
}

/* 一片甲的画法：底色、样式、装饰、高光（坐标在甲心）。
   底色 / 圆柱明暗 / 湿亮和玩家手涂的 polishFilm 用同一组数值，
   同一支色号在「你涂的」和「她要的」里必须看起来一样，不能一边深一边浅。 */
function paintNailArt(ctx, w, h, cfg, seed) {
  const col = (COLOR_MAP[cfg.color] || COLORS[0]).hex;

  ctx.fillStyle = col;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  // 干漆表面：和玩家手涂的甲共用 nailSurface，结算两侧同色必须逐像素一致
  nailSurface(ctx, w, h, ((seed || 0) % 997) * 7);

  paintFinish(ctx, 0, 0, w, h, cfg, seed);
  paintDecor(ctx, 0, 0, w, h, cfg);
}

/* 样式：纯色 / 法式 / 渐变 / 细闪（参考图用） */
function paintFinish(ctx, cx, cy, w, h, cfg, seed) {
  const top = cy - h / 2, bot = cy + h / 2;
  if (cfg.finish === "french") {
    ctx.beginPath();
    ctx.ellipse(cx, top + h * 0.01, w * 0.80, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#fdf7ef";
    ctx.fill();
  } else if (cfg.finish === "ombre") {
    const og = ctx.createLinearGradient(0, top, 0, bot);
    og.addColorStop(0, "rgba(255,255,255,.80)");
    og.addColorStop(0.48, "rgba(255,255,255,.22)");
    og.addColorStop(1, "rgba(52,24,16,.14)");
    ctx.fillStyle = og;
    ctx.fillRect(cx - w / 2, top, w, h);
  } else if (cfg.finish === "glitter") {
    const rnd = mulberry32(seed);
    for (let i = 0; i < 46; i++) {
      const x = cx + (rnd() - 0.5) * (w - 2);
      const y = top + rnd() * h;
      const rr = 0.6 + rnd() * 1.3;
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.88)" : "rgba(238,208,150,.94)";
      ctx.fill();
    }
  }
}

/* 装饰（参考图用，自动居中） */
function paintDecor(ctx, cx, cy, w, h, cfg) {
  if (cfg.color === "bare" || cfg.decor === "none") return;
  const fam = cfg.decor;
  const shape = REP_SHAPE[fam] || "crystal";
  const variant = REP_VARIANT[fam] || "white";
  if (fam === "pearl") {
    for (let k = -1; k <= 1; k++) paintDecorAt(ctx, w, shape, variant, cx + w * 0.21 * k, cy + h * 0.16);
  } else if (fam === "gold") {
    paintDecorAt(ctx, w, shape, variant, cx - w * 0.12, cy - h * 0.16);
    paintDecorAt(ctx, w, shape, variant, cx + w * 0.14, cy - h * 0.05);
    paintDecorAt(ctx, w, shape, variant, cx - w * 0.02, cy + h * 0.09);
  } else {
    paintDecorAt(ctx, w, shape, variant, cx, cy + h * 0.04);
  }
}

/* 圆角矩形 */
function rrPath(ctx, x, y, w2, h2, r) {
  r = Math.min(r, w2 / 2, h2 / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w2 - r, y);
  ctx.quadraticCurveTo(x + w2, y, x + w2, y + r);
  ctx.lineTo(x + w2, y + h2 - r);
  ctx.quadraticCurveTo(x + w2, y + h2, x + w2 - r, y + h2);
  ctx.lineTo(x + r, y + h2);
  ctx.quadraticCurveTo(x, y + h2, x, y + h2 - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
/* 多角星 */
function starPath(ctx, s, pts, inner) {
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / pts;
    const r = i % 2 ? s * inner : s;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
function heartPath(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.78);
  ctx.bezierCurveTo(-s * 1.34, -s * 0.12, -s * 0.64, -s * 1.08, 0, -s * 0.40);
  ctx.bezierCurveTo(s * 0.64, -s * 1.08, s * 1.34, -s * 0.12, 0, s * 0.78);
  ctx.closePath();
}

/* 单个装饰，画在甲的局部坐标 (lx, ly)，尺寸跟着甲宽。
   shape 是 21 种形状之一，variant 是 11 种材质之一。 */
function paintDecorAt(ctx, w, shape, variant, lx, ly) {
  const sh = SHAPE_MAP[shape] || SHAPE_MAP.crystal;
  const v = VARIANT_MAP[variant] || VARIANTS[0];
  const fill = v.hex, edge = v.hex2;
  const s = w * 0.26;
  ctx.save();
  ctx.translate(lx, ly);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const solid = (stroke) => {
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke !== false) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = Math.max(0.55, w * 0.020);
      ctx.stroke();
    }
  };
  const shine = (r, ox, oy) => {
    ctx.beginPath();
    ctx.arc(ox === undefined ? -r * 0.32 : ox, oy === undefined ? -r * 0.38 : oy, r * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.fill();
  };

  switch (sh.id) {
    case "crystal": {
      const c = w * 0.26;
      ctx.beginPath();
      ctx.moveTo(0, -c);
      ctx.lineTo(c * 0.74, 0);
      ctx.lineTo(0, c * 1.06);
      ctx.lineTo(-c * 0.74, 0);
      ctx.closePath();
      const dg = ctx.createLinearGradient(-c, -c, c, c);
      dg.addColorStop(0, "#ffffff");
      dg.addColorStop(0.5, fill);
      dg.addColorStop(1, edge);
      ctx.fillStyle = dg;
      ctx.fill();
      ctx.strokeStyle = "rgba(120,130,150,.30)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-c * 0.74, 0);
      ctx.lineTo(c * 0.74, 0);
      ctx.strokeStyle = "rgba(120,130,150,.22)";
      ctx.stroke();
      break;
    }
    case "diamond": {
      const c = w * 0.20;
      ctx.beginPath();
      ctx.moveTo(0, -c * 1.35);
      ctx.lineTo(c * 1.1, 0);
      ctx.lineTo(0, c * 1.35);
      ctx.lineTo(-c * 1.1, 0);
      ctx.closePath();
      const dg = ctx.createLinearGradient(0, -c, 0, c);
      dg.addColorStop(0, "#ffffff");
      dg.addColorStop(0.45, fill);
      dg.addColorStop(1, edge);
      ctx.fillStyle = dg;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
      break;
    }
    case "square": {
      const c = s * 0.66;
      rrPath(ctx, -c, -c, c * 2, c * 2, c * 0.32);
      solid();
      shine(c * 0.5);
      break;
    }
    case "triangle": {
      const c = s * 0.86;
      ctx.beginPath();
      ctx.moveTo(0, -c);
      ctx.lineTo(c * 1.02, c * 0.7);
      ctx.lineTo(-c * 1.02, c * 0.7);
      ctx.closePath();
      solid();
      break;
    }
    case "ring": {
      const r = s * 0.80;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = fill;
      ctx.lineWidth = Math.max(1.2, w * 0.085);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r + w * 0.045, 0, Math.PI * 2);
      ctx.strokeStyle = edge;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      break;
    }
    case "snow": {
      const r = s * 0.95;
      ctx.strokeStyle = fill;
      ctx.lineWidth = Math.max(0.9, w * 0.035);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(x, y);
        ctx.stroke();
        const bx = Math.cos(a) * r * 0.58, by = Math.sin(a) * r * 0.58;
        for (const da of [-0.62, 0.62]) {
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a + da) * r * 0.32, by + Math.sin(a + da) * r * 0.32);
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, w * 0.035), 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      break;
    }
    case "pearl": {
      const pr = w * 0.155;
      ctx.beginPath();
      ctx.arc(0, 0, pr, 0, Math.PI * 2);
      const pg = ctx.createRadialGradient(-pr * 0.32, -pr * 0.42, pr * 0.08, 0, 0, pr);
      pg.addColorStop(0, "#fffdf9");
      pg.addColorStop(0.55, fill);
      pg.addColorStop(1, edge);
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.strokeStyle = "rgba(160,130,110,.28)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
      break;
    }
    case "dot": {
      const pr = w * 0.11;
      ctx.beginPath();
      ctx.arc(0, 0, pr, 0, Math.PI * 2);
      solid(false);
      break;
    }
    case "moon": {
      const r = s * 0.80;
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI * 0.30, Math.PI * 1.70, false);
      ctx.arc(r * 0.42, 0, r * 0.92, Math.PI * 1.48, Math.PI * 0.52, true);
      ctx.closePath();
      solid();
      break;
    }
    case "drop": {
      const c = s * 0.85;
      ctx.beginPath();
      ctx.moveTo(0, -c);
      ctx.bezierCurveTo(c * 0.72, -c * 0.18, c * 0.72, c * 0.42, 0, c * 0.72);
      ctx.bezierCurveTo(-c * 0.72, c * 0.42, -c * 0.72, -c * 0.18, 0, -c);
      ctx.closePath();
      solid();
      shine(c * 0.32, -c * 0.14, c * 0.10);
      break;
    }
    case "shell": {
      const c = s * 0.95;
      const hy = c * 0.55; // 铰合处在下，扇形朝上
      ctx.beginPath();
      ctx.moveTo(-c, hy);
      ctx.arc(0, hy, c, Math.PI, Math.PI * 2, false);
      ctx.closePath();
      solid();
      ctx.strokeStyle = edge;
      ctx.lineWidth = 0.55;
      for (let k = 1; k <= 5; k++) {
        const a = Math.PI + (k * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(0, hy);
        ctx.lineTo(Math.cos(a) * c, hy + Math.sin(a) * c);
        ctx.stroke();
      }
      break;
    }
    case "flower": {
      const pr = w * 0.105, orb = w * 0.15;
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * orb, Math.sin(a) * orb, pr, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = edge;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, pr * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = edge;
      ctx.fill();
      break;
    }
    case "leaf": {
      const c = s * 0.9;
      ctx.beginPath();
      ctx.moveTo(0, c);
      ctx.bezierCurveTo(-c * 0.95, c * 0.20, -c * 0.62, -c * 0.86, 0, -c);
      ctx.bezierCurveTo(c * 0.62, -c * 0.86, c * 0.95, c * 0.20, 0, c);
      ctx.closePath();
      solid();
      ctx.beginPath();
      ctx.moveTo(0, c * 0.7);
      ctx.lineTo(0, -c * 0.7);
      ctx.strokeStyle = edge;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      break;
    }
    case "clover": {
      const r = s * 0.42, o = s * 0.38;
      for (const [dx, dy] of [[0, -o], [o, 0], [0, o], [-o, 0]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = edge;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      break;
    }
    case "heart": {
      heartPath(ctx, s * 0.92);
      solid();
      shine(s * 0.28, -s * 0.3, -s * 0.16);
      break;
    }
    case "bow": {
      const c = s * 0.86;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-c, -c * 0.58);
      ctx.quadraticCurveTo(-c * 1.1, 0, -c, c * 0.58);
      ctx.closePath();
      solid();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(c, -c * 0.58);
      ctx.quadraticCurveTo(c * 1.1, 0, c, c * 0.58);
      ctx.closePath();
      solid();
      ctx.beginPath();
      ctx.arc(0, 0, c * 0.20, 0, Math.PI * 2);
      ctx.fillStyle = edge;
      ctx.fill();
      break;
    }
    case "star": {
      starPath(ctx, s * 1.0, 5, 0.44);
      solid();
      break;
    }
    case "spark": {
      starPath(ctx, s * 1.05, 4, 0.24);
      solid();
      shine(s * 0.2, 0, 0);
      break;
    }
    case "crown": {
      const c = s * 0.95;
      ctx.beginPath();
      ctx.moveTo(-c, c * 0.55);
      ctx.lineTo(-c, -c * 0.55);
      ctx.lineTo(-c * 0.45, -c * 0.05);
      ctx.lineTo(0, -c * 0.75);
      ctx.lineTo(c * 0.45, -c * 0.05);
      ctx.lineTo(c, -c * 0.55);
      ctx.lineTo(c, c * 0.55);
      ctx.closePath();
      solid();
      break;
    }
    case "note": {
      const c = s * 0.82;
      ctx.beginPath();
      ctx.ellipse(-c * 0.28, c * 0.52, c * 0.36, c * 0.28, -0.32, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = edge;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(c * 0.02, c * 0.52);
      ctx.lineTo(c * 0.02, -c * 0.55);
      ctx.lineTo(c * 0.62, -c * 0.42);
      ctx.strokeStyle = fill;
      ctx.lineWidth = Math.max(0.9, w * 0.032);
      ctx.stroke();
      break;
    }
    case "cross": {
      const c = s * 0.80, t = c * 0.34;
      ctx.beginPath();
      ctx.moveTo(-t, -c);
      ctx.lineTo(t, -c);
      ctx.lineTo(t, -t);
      ctx.lineTo(c, -t);
      ctx.lineTo(c, t);
      ctx.lineTo(t, t);
      ctx.lineTo(t, c);
      ctx.lineTo(-t, c);
      ctx.lineTo(-t, t);
      ctx.lineTo(-c, t);
      ctx.lineTo(-c, -t);
      ctx.lineTo(-t, -t);
      ctx.closePath();
      solid();
      break;
    }
    default: {
      starPath(ctx, s, 5, 0.44);
      solid();
    }
  }
  ctx.restore();
}

/* 订单卡上的小甲图：和手上同一套涂法，只是不贴照片 */
function paintNail(ctx, cx, cy, w, h, cfg, seed) {
  const bare = cfg.color === "bare";
  const col = bare ? "#eecabb" : (COLOR_MAP[cfg.color] || COLORS[0]).hex;

  ctx.save();
  nailPath(ctx, cx, cy, w, h);
  ctx.clip();

  ctx.fillStyle = col;
  ctx.fillRect(cx - w / 2, cy - h / 2, w, h);

  // 和手上 / 结算共用同一套干漆表面
  ctx.save();
  ctx.translate(cx, cy);
  nailSurface(ctx, w, h, seed);
  ctx.restore();

  if (!bare) {
    paintFinish(ctx, cx, cy, w, h, cfg, seed);
    paintDecor(ctx, cx, cy, w, h, cfg);
  }
  ctx.restore();
}

/* ================= 画笔 ================= */

function localQ(n, x, y) {
  const dx = x - n.cx, dy = y - n.cy;
  const cr = Math.cos(n.rot), sr = Math.sin(n.rot);
  const lx = dx * cr + dy * sr;
  const ly = -dx * sr + dy * cr;
  return (lx / (n.w / 2)) ** 2 + (ly / (n.h / 2)) ** 2;
}
function nailAt(x, y) {
  let best = -1, bestQ = 1e9;
  NAILS.forEach((n) => {
    const q = localQ(n, x, y);
    if (q < 1 && q < bestQ) { bestQ = q; best = n.d; }
  });
  return best;
}

/* 落笔吸附：离甲稍微近一点（q < lim）就算落到这只甲上 */
function nearestNail(x, y, lim) {
  let best = -1, bq = lim;
  NAILS.forEach((n) => {
    const q = localQ(n, x, y);
    if (q < bq) { bq = q; best = n.d; }
  });
  return best;
}

function hexOf(id) { return (COLOR_MAP[id] || COLORS[0]).hex; }

function lineSeg(ctx, x0, y0, x1, y1) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

/* 同一段笔画每次画出来都一样（撤销重放不能变位置） */
function rndAt(a, b) {
  const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return t - Math.floor(t);
}

/* 起笔 / 收笔 4 个图像像素内，宽度从主段线性收到 0.6W */
function strokeTaper(d, total) {
  let f = 1;
  if (d < 4) f = Math.min(f, 0.6 + 0.4 * (d / 4));
  if (total) {
    const rem = total - d;
    if (rem < 4) f = Math.min(f, 0.6 + 0.4 * Math.max(0, rem) / 4);
  }
  return f;
}

/* 指甲油刷：一笔下去是一层有厚度的漆——横截面中间实、两边压深；
   刷痕顺着这一笔的方向画，跟着手指走，不像记号笔那样一片死平。
   起笔 / 收笔按里程收窄：本体分段画，宽度 × strokeTaper；
   干了以后的整体刷纹和湿亮由 composeArt 里的漆面膜再统一叠一层 */
function paintPolishStroke(o, x0, y0, x1, y1, d0, total) {
  const col = hexOf(o.color);
  // 落笔锁在整片甲上：笔宽 = 1.02 × 甲宽，一笔下去就是一整片漆；
  // 粗细笔不改笔宽，只改 nailSurface 里的刷纹密度（细 9 / 中 7 / 粗 5）。
  const n = o.nail >= 0 ? NAILS[o.nail] : null;
  const W = n ? n.w * solidWidthK(o) : o.size;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 0.0001;
  const base = d0 || 0, tot = total || 0;

  actx.save();
  actx.lineJoin = "round";
  actx.globalCompositeOperation = "source-over";
  actx.globalAlpha = 1;
  actx.strokeStyle = col;
  actx.fillStyle = col;
  actx.lineWidth = W;
  const f0 = strokeTaper(base, tot), f1 = strokeTaper(base + len, tot);
  const steps = (f0 >= 0.999 && f1 >= 0.999) ? 1 : Math.max(1, Math.ceil(len / 2));
  if (n) {
    // 笔身用平头，前沿不会像圆棍那样伸出刷头一半宽；起笔补一个圆头把甲尖的圆角盖住
    actx.lineCap = "butt";
    if (o.freshStart) {
      actx.beginPath();
      actx.arc(x0, y0, (W / 2) * f0, 0, Math.PI * 2);
      actx.fill();
    }
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps, t1 = (i + 1) / steps;
      const w = W * strokeTaper(base + len * (t0 + t1) / 2, tot);
      actx.lineWidth = Math.max(0.8, w);
      lineSeg(actx, x0 + dx * t0, y0 + dy * t0, x0 + dx * t1, y0 + dy * t1);
    }
    // 刷头前面一小段湿漆的圆弧（跟着笔走，约 0.22 甲宽），末端跟着收笔收窄
    const ang = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
    actx.beginPath();
    actx.ellipse(x1, y1, (W / 2) * f1, W * 0.22 * f1, ang, 0, Math.PI);
    actx.fill();
  } else {
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps, t1 = (i + 1) / steps;
      const w = W * strokeTaper(base + len * (t0 + t1) / 2, tot);
      actx.lineWidth = Math.max(0.8, w);
      actx.lineCap = i === 0 || i === steps - 1 ? "round" : "butt";
      lineSeg(actx, x0 + dx * t0, y0 + dy * t0, x0 + dx * t1, y0 + dy * t1);
    }
  }
  actx.restore();
}

/* 落笔/抬手后的湿漆：湿边 + 跟笔的一小段高光，纯粹是显示层，
   300ms 不落笔就收掉，不影响判分（判分只读 ART 的纯色）。 */
let wetUntil = 0;

/* 湿漆层：只在「还在涂」的 300ms 内出现——刷头前沿一道湿边、前沿下面 7 根短刷毛
   的小毛刺、笔尖后方一段跟笔高光和一个漆珠。纯显示层，判分只读 ART。 */
function drawWetOverlay(ctx) {
  if (!live || !live.op || live.op.nail < 0) return;
  if (performance.now() > wetUntil) return;
  const n = NAILS[live.op.nail];
  const [x, y] = live.last;
  const [dx0, dy0] = live.dir || [0, 1];
  const W = n.w * solidWidthK(live.op);
  const cr = Math.cos(n.rot), sr = Math.sin(n.rot);
  const cr2 = Math.cos(-n.rot), sr2 = Math.sin(-n.rot);

  // 手指位置和方向换到甲的本地坐标
  const ax = x - n.cx, ay = y - n.cy;
  const lx = ax * cr2 - ay * sr2;
  const ly = ax * sr2 + ay * cr2;
  const ldx = dx0 * cr2 - dy0 * sr2;
  const ldy = dx0 * sr2 + dy0 * cr2;
  const px = -ldy, py = ldx;           // 前沿的法线
  const fx = lx + ldx * W * 0.16, fy = ly + ldy * W * 0.16;  // 刷头前沿
  const half = W * 0.46;

  ctx.save();
  ctx.translate(n.cx, n.cy);
  ctx.rotate(n.rot);
  nailPath(ctx, 0, 0, n.w * 1.02, n.h);
  ctx.clip();
  ctx.lineCap = "round";

  // 湿边：横跨甲宽的一道深色细线，前面微微鼓一点
  ctx.strokeStyle = "rgba(90,30,45,.30)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx - px * half, fy - py * half);
  ctx.quadraticCurveTo(fx + ldx * 5, fy + ldy * 5, fx + px * half, fy + py * half);
  ctx.stroke();

  // 前沿的 7 根短刷毛毛刺
  ctx.strokeStyle = "rgba(90,30,45,.22)";
  ctx.lineWidth = 1.2;
  for (let k = 0; k < 7; k++) {
    const t = (k + 0.5) / 7 - 0.5;
    const bx = fx + px * half * 2 * t, by = fy + py * half * 2 * t;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + ldx * 4, by + ldy * 4);
    ctx.stroke();
  }

  // 跟笔高光：笔尖后方 20px 高、0.44 甲宽，白 34% 渐隐
  const bx = fx - ldx * 10, by = fy - ldy * 10;
  const hg = ctx.createLinearGradient(fx - ldx * 20, fy - ldy * 20, fx, fy);
  hg.addColorStop(0, "rgba(255,255,255,0)");
  hg.addColorStop(1, "rgba(255,255,255,.34)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(bx, by, W * 0.22, 10, Math.atan2(ldy, ldx) + Math.PI / 2, 0, Math.PI * 2);
  ctx.fill();

  // 漆珠：刷头前沿一点湿漆
  ctx.fillStyle = "rgba(255,255,255,.30)";
  ctx.beginPath();
  ctx.arc(fx + ldx * 2, fy + ldy * 2, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* 把一段笔画真正画到 ART 上（live 时）；撤销重放也走这里。
   d0 = 这一段起点在整笔里的里程，total = 整笔总长（松手时才知道，重放时补齐） */
function paintSegment(o, x0, y0, x1, y1, d0, total) {
  if (o.mode === "glitter") {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const count = Math.max(2, Math.round(len / 2.2));
    const sd = o.seed || 0;
    for (let i = 0; i < count; i++) {
      const t = rndAt(x0 * 0.37 + i * 1.7, y0 * 0.61 + sd + i * 2.3);
      const x = x0 + (x1 - x0) * t + (rndAt(x0 * 0.73 + i * 3.9, y0 * 0.19 + sd + i * 5.1) - 0.5) * o.size * 1.5;
      const y = y0 + (y1 - y0) * t + (rndAt(x0 * 0.11 + i * 5.3, y0 * 0.89 + sd + i * 7.7) - 0.5) * o.size * 1.5;
      const s = 0.6 + rndAt(x0 * 0.29 + i * 9.1, y0 * 0.47 + sd + i * 4.3) * 1.6;
      const rr = rndAt(x0 * 0.53 + i * 2.9, y0 * 0.83 + sd + i * 6.1);
      const col = rr > 0.42 ? "#ffffff" : (rr > 0.24 ? "#ffe9b0" : "#e6edf6");
      o.specks.push([x, y, s, col]);
      drawSpeck(x, y, s, col);
      const d = nailAt(x, y);
      if (d >= 0) stats[d].glitter++;
    }
    return;
  }

  if (o.mode === "soft") {
    actx.save();
    actx.lineCap = "round";
    actx.lineJoin = "round";
    actx.globalCompositeOperation = "source-over";
    actx.strokeStyle = hexOf(o.color);
    actx.globalAlpha = 0.14;
    actx.lineWidth = o.size * 2.1;
    lineSeg(actx, x0, y0, x1, y1);
    actx.globalAlpha = 0.40;
    actx.lineWidth = o.size * 1.25;
    lineSeg(actx, x0, y0, x1, y1);
    actx.globalAlpha = 0.85;
    actx.lineWidth = o.size * 0.55;
    lineSeg(actx, x0, y0, x1, y1);
    actx.restore();
    return;
  }

  if (o.mode === "eraser") {
    actx.save();
    actx.lineCap = "round";
    actx.lineJoin = "round";
    actx.globalCompositeOperation = "destination-out";
    actx.globalAlpha = 1;
    actx.strokeStyle = "rgba(0,0,0,1)";
    actx.lineWidth = o.size;
    lineSeg(actx, x0, y0, x1, y1);
    actx.restore();

    tctx.save();
    tctx.lineCap = "round";
    tctx.lineJoin = "round";
    tctx.globalCompositeOperation = "destination-out";
    tctx.strokeStyle = "rgba(0,0,0,1)";
    tctx.lineWidth = o.size;
    lineSeg(tctx, x0, y0, x1, y1);
    tctx.restore();
    return;
  }

  paintPolishStroke(o, x0, y0, x1, y1, d0 || 0, total || 0);
}
function drawSpeck(x, y, s, col) {
  actx.save();
  actx.globalCompositeOperation = "source-over";
  actx.globalAlpha = 0.9;
  actx.fillStyle = col;
  actx.beginPath();
  actx.arc(x, y, s, 0, Math.PI * 2);
  actx.fill();
  actx.restore();
}

/* 重放全部操作（撤销 / 清除后） */
function rebuildArt() {
  actx.setTransform(1, 0, 0, 1, 0, 0);
  actx.globalCompositeOperation = "source-over";
  actx.globalAlpha = 1;
  actx.clearRect(0, 0, IMG_W, IMG_H);
  tctx.setTransform(1, 0, 0, 1, 0, 0);
  tctx.globalCompositeOperation = "source-over";
  tctx.globalAlpha = 1;
  tctx.clearRect(0, 0, IMG_W, IMG_H);
  decors = [];
  resetStats();
  ops.forEach((op) => {
    if (op.type === "stroke") {
      op.freshStart = true;
      let d = 0;
      for (let i = 1; i < op.points.length; i++) {
        const a = op.points[i - 1], b = op.points[i];
        paintSegment(op, a[0], a[1], b[0], b[1], d, op.total || 0);
        op.freshStart = false;
        d += Math.hypot(b[0] - a[0], b[1] - a[1]);
      }
      if (op.points.length === 1) paintSegment(op, op.points[0][0], op.points[0][1], op.points[0][0] + 0.01, op.points[0][1], 0, op.total || 0);
      op.freshStart = false;
    } else if (op.type === "decor") {
      decors.push({ d: op.d, type: op.decor, variant: op.variant, lx: op.lx, ly: op.ly });
    } else if (op.type === "clear") {
      actx.clearRect(0, 0, IMG_W, IMG_H);
      tctx.clearRect(0, 0, IMG_W, IMG_H);
      decors = [];
      resetStats();
    }
  });
}

function clearArt() {
  ops = [];
  actx.clearRect(0, 0, IMG_W, IMG_H);
  tctx.clearRect(0, 0, IMG_W, IMG_H);
  decors = [];
  resetStats();
}

/* ================= 头像 ================= */

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function drawAvatar(canvas, name) {
  const size = 38, dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = size * dpr; canvas.height = size * dpr;
  canvas.style.width = size + "px"; canvas.style.height = size + "px";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const hues = ["#f2dfe0", "#e5e7dc", "#efe3cf", "#dfe5ea", "#ece0e9", "#e8e2d6"];
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fillStyle = hues[hashStr(name) % hues.length];
  ctx.fill();
  ctx.fillStyle = "#4a3f38";
  ctx.font = '600 16px "Songti SC","Noto Serif SC",Georgia,serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(name[0], size / 2, size / 2 + 1);
}

/* ================= 状态 ================= */

const state = {
  screen: "home",
  level: 0,
  total: 0,
  order: null,      // { design, text }
  free: false,
};

/* ================= 存档（§5） ================= */
/* orders 是唯一真相；店铺等级每次由 orders 推导，不单独存。 */
const SAVE_KEY = "nail_save_v1";
function freshSave() {
  return {
    v: 1,
    orders: 0,          // 累计完成单数
    wallet: 0,          // 累计营业额
    pendingUpgrade: 0,  // 0 或待播动画的目标等级（2/3/4）
    upgradeSeen: 1,     // 已看过的最高等级
    regular: {},        // 常客次数 { "小雨": 3 }
    lastDaily: "",      // "2026-12-07"
    lastOrders: [],     // 最近 5 单 [{name, base}]
    props: [],          // 已解锁小物 id（P1 数据位）
    perfect: 0,         // 完美单数（P2 数据位）
    decor: [],          // 已买布置（P2 数据位）
    /* 2026-12-09 起：钱能买东西了 */
    shop: 1,            // 已付钱升到的店面等级（1–4）
    colors: ECON.startColors.slice(),   // 已买的色系
    specials: ECON.startSpecials.slice(), // 已买的特殊色
    shapes: ECON.startShapes.slice(),   // 已买的装饰形状
    variants: ECON.startVariants.slice(), // 已买的装饰材质
    updated: 0,
  };
}
let save = freshSave();
let shopTier = 1;

function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}
function daySeed(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || todayStr());
  if (!m) return 0;
  return Number(m[1]) * 10000 + Number(m[2]) * 100 + Number(m[3]);
}

function loadSave() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
  let s = null;
  try { s = raw ? JSON.parse(raw) : null; } catch (e) {}
  save = freshSave();
  if (s && typeof s === "object") Object.keys(save).forEach((k) => { if (s[k] !== undefined) save[k] = s[k]; });
  save.orders = Math.max(0, save.orders | 0);
  save.wallet = Math.max(0, save.wallet | 0);
  save.upgradeSeen = Math.max(1, Math.min(4, save.upgradeSeen | 0));
  save.pendingUpgrade = Math.max(0, Math.min(4, save.pendingUpgrade | 0));
  if (!Array.isArray(save.lastOrders)) save.lastOrders = [];
  if (!Array.isArray(save.props)) save.props = [];
  if (!Array.isArray(save.decor)) save.decor = [];
  // 坏档兜底：regular 被写成 null / 数组时，交货处会读属性直接抛错，玩家卡死在交货
  if (!save.regular || typeof save.regular !== "object" || Array.isArray(save.regular)) save.regular = {};
  if (typeof save.lastDaily !== "string") save.lastDaily = "";
  save.perfect = Math.max(0, save.perfect | 0);
  // 老存档没有店面等级：之前是按单数免费升的，按单数补上，不降级
  if (save.shop === undefined) save.shop = tierOf(save.orders);
  save.shop = Math.max(1, Math.min(4, save.shop | 0));
  // 老存档（还没有进货这回事）：按已接单数补送一批色系，别让打了 200 单的人突然只剩 5 个颜色
  if (!Array.isArray(save.colors) || !save.colors.length) {
    const gift = Math.min(8, Math.floor(save.orders / 25));
    const rest = FAMILIES.map((f) => f.key).filter((k) => ECON.startColors.indexOf(k) < 0);
    save.colors = ECON.startColors.concat(rest.slice(0, gift));
  }
  if (!Array.isArray(save.specials) || !save.specials.length) save.specials = ECON.startSpecials.slice();
  if (!Array.isArray(save.shapes) || !save.shapes.length) save.shapes = ECON.startShapes.slice();
  if (!Array.isArray(save.variants) || !save.variants.length) save.variants = ECON.startVariants.slice();
  state.level = save.orders;
  state.total = save.wallet;
  shopTier = save.shop;
}
/* 交货即写盘；隐私模式下 localStorage 抛错也不阻断游戏 */
function writeSave() {
  if (!save) return;
  save.orders = state.level;
  save.wallet = state.total;
  // 多标签页：另一页可能已经往后打了，不能拿旧进度把它的存档盖回去
  let disk = null;
  try { disk = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); } catch (e) {}
  // 只在「另一页明显更靠后」时才让路：否则会把这一页刚花掉的钱又变回来
  if (disk && typeof disk === "object" && (disk.orders | 0) > (save.orders | 0)) {
    save.orders = disk.orders | 0;
    save.wallet = Math.max(save.wallet | 0, disk.wallet | 0);
    if (disk.shop | 0) save.shop = Math.max(save.shop | 0, disk.shop | 0);
    if (disk.regular && typeof disk.regular === "object") {
      Object.keys(disk.regular).forEach((k) => {
        save.regular[k] = Math.max(save.regular[k] | 0, disk.regular[k] | 0);
      });
    }
  }
  save.updated = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
}

// 另一个标签页交货后，这一页的封面 / 顶栏跟着更新，而不是继续显示旧进度
window.addEventListener("storage", (e) => {
  if (e.key !== SAVE_KEY) return;
  if (state.screen === "play") return; // 涂到一半不打断；交货写盘时会取两边较大的单数
  loadSave();
  if (state.screen === "home") { refreshHome(); drawHand($("#home-hand"), coverDesign(), { width: homeWidth() }); }
  else if (state.screen === "result") { paintTopBar(); }
});

/* 封面上那只手：先做好一套样板甲，比空白好看 */
function coverDesign() {
  return [
    { color: "rose3",  finish: "french",  decor: "none"   },
    { color: "rose3",  finish: "french",  decor: "none"   },
    { color: "rose3",  finish: "french",  decor: "none"   },
    { color: "rose3",  finish: "solid",   decor: "pearl"  },
    { color: "rose3",  finish: "french",  decor: "none"   },
  ];
}

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function show(id) {
  ["home", "play", "result"].forEach((s) => $("#" + s).classList.toggle("hidden", s !== id));
  state.screen = id;
  brushKill();
  const dock = $("#dock");
  if (dock) dock.classList.toggle("hidden", id !== "play");
  if (id === "result") hideToast();
  if (id !== "play") document.body.classList.remove("order-folded");
  zoomReset();          // 换一单 / 回小店：退回到看全手
  closeSheet();
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

/* ================= 底部工具条 + 工具面板 ================= */

let sheetTab = "color";
const sheetEl = $("#sheet"), sheetMask = $("#sheet-mask");

function setSheetTab(tab) {
  hideCoach();
  sheetTab = tab;
  $$(".stab").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  ["color", "brush", "decor", "hint"].forEach((t) => {
    const p = $("#panel-" + t);
    if (p) p.classList.toggle("hidden", t !== tab);
  });
}

function openSheet(tab) {
  if (state.screen !== "play") return;
  setSheetTab(tab);
  sheetEl.classList.remove("hidden");
  sheetMask.classList.remove("hidden");
  // 首单第②步：第一次打开颜色面板，直接把色系翻到客人要的那一支并圈出来
  if (tab === "color" && state.order && !state.free && state.level === 0 && guideStep() === 1) {
    const tc = state.order.design[0].color;
    const c = COLOR_MAP[tc];
    if (c && c.fam !== "special") { colorFam = c.fam; renderSwatches(); }
    const sw = document.querySelector(`#color-row .sw[data-id="${tc}"]`);
    if (sw) sw.classList.add("guide");
  }
  if (tab === "hint") renderHintPanel();
  paintMoney();
  fitHandToSheet();
}

// 面板高度按内容变：只有真的盖住甲面时才把手上移缩小（配色/笔等矮面板不动手）
// 位移和缩放按实测几何算，订单卡变高、换机型都不用改数字
function fitHandToSheet() {
  const cv = $("#hand"), wrap = $(".hand-wrap");
  if (!wrap) return;
  // 量的时候关掉过渡、清掉上一次的行内位移，免得读到动画中间的值
  const saved = wrap.style.transition;
  wrap.style.transition = "none";
  wrap.style.transform = "";
  document.body.classList.remove("sheet-open");
  let tf = "";
  if (cv && sheetEl && !sheetEl.classList.contains("hidden")) {
    // 用 offsetHeight 算面板顶边：避开入场动画的 translate
    const sheetTop = window.innerHeight - sheetEl.offsetHeight;
    const cr = cv.getBoundingClientRect();
    let minY = Infinity, maxY = 0;
    NAILS.forEach((n) => {
      const c = Math.cos(n.rot), s = Math.sin(n.rot), hw = n.w / 2, hh = n.h / 2;
      [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].forEach(([lx, ly]) => {
        const y = n.cy + lx * s + ly * c;
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      });
    });
    const top = cr.top + (minY / IMG_H) * cr.height;
    const bot = cr.top + (maxY / IMG_H) * cr.height;
    if (bot > sheetTop - 8) {
      // 上界取手图自己的上沿（订单卡已挪到手下），下界取面板顶边；甲面整段缩进这条带里
      const availTop = Math.max(0, cr.top);
      const availBot = sheetTop - 8;
      const s = Math.max(0.5, Math.min(1, (availBot - availTop) / (bot - top)));
      const t = availTop - cr.top - (top - cr.top) * s;
      tf = `translateY(${t.toFixed(1)}px) scale(${s.toFixed(3)})`;
    }
  }
  wrap.style.transition = saved;
  if (tf) {
    wrap.style.transform = tf;
    document.body.classList.add("sheet-open");
  }
}

function closeSheet() {
  if (sheetEl) sheetEl.classList.add("hidden");
  if (sheetMask) sheetMask.classList.add("hidden");
  document.body.classList.remove("sheet-open");
  const wrap = $(".hand-wrap");
  if (wrap) wrap.style.transform = "";
}

$("#dock-color").onclick = () => openSheet("color");
$("#dock-brush").onclick = () => openSheet("brush");
$("#dock-decor").onclick = () => openSheet("decor");
$("#dock-hint").onclick = () => {
  if (state.screen !== "play") return;
  if (sheetTab === "hint" && !sheetEl.classList.contains("hidden")) { closeSheet(); return; }
  hintOn = true;
  try { localStorage.setItem("nail_hint_on", "1"); } catch (e) {}
  touchAct();
  openSheet("hint");
  scheduleRender();
};
$("#hint-show").onclick = () => {
  hintOn = !hintOn;
  try { localStorage.setItem("nail_hint_on", hintOn ? "1" : "0"); } catch (e) {}
  touchAct();
  syncHintChip();
  scheduleRender();
};
$("#sheet-done").onclick = closeSheet;
sheetMask.onclick = closeSheet;
$$(".stab").forEach((b) => (b.onclick = () => {
  setSheetTab(b.dataset.tab);
  // 切到「提示」时面板要现算一遍，不然只切 tab 会是空白
  if (b.dataset.tab === "hint") renderHintPanel();
  fitHandToSheet();
}));
$("#decor-off").onclick = () => { decorShape = null; syncTools(); closeSheet(); };

/* ================= 提示：每只甲还差什么，点一下看成品 ================= */

let hintOn = true;
let hintNail = -1;
let hintDiag = null;
let lastAct = Date.now();

const FINISH_NAME = { solid: "纯色", french: "法式", ombre: "渐变", glitter: "细闪" };
const FINISH_HINT = { solid: "整片涂满", french: "指尖涂象牙白", ombre: "指尖晕一层浅色", glitter: "撒一层细闪" };
const DECOR_UNIT = { crystal: "颗", pearl: "颗", flower: "朵", gold: "片" };

function firstUnfinished(g) {
  for (let i = 0; i < g.length; i++) if (g[i].pts < 3) return i;
  return -1;
}
function allDone(g) { return g.every((x) => x.pts >= 3); }

/* ---- 首单三步引导：0 待涂第一只 / 1 待打开颜色 / 2 待交货 / 3 全部完成 ---- */
function guideStep() {
  try { return parseInt(localStorage.getItem("nail_guide") || "0", 10) || 0; } catch (e) { return 0; }
}
function setGuideStep(n) {
  try { localStorage.setItem("nail_guide", String(n)); } catch (e) {}
}

/* 有交互就重置「6 秒无操作停脉冲」的计时 */
function touchAct() {
  lastAct = Date.now();
  ensurePulse();
}

let pulseTimer = null;
function pulseNeeded() {
  if (state.screen !== "play" || state.free || !state.order) return false;
  if (live) return false;
  if (Date.now() - lastAct > 6000) return false;
  const g = hintDiag;
  return !!(hintOn && g && firstUnfinished(g) >= 0);
}
function ensurePulse() {
  const need = pulseNeeded();
  if (need && !pulseTimer) {
    pulseTimer = setInterval(() => {
      if (!pulseNeeded()) { ensurePulse(); return; }
      scheduleRender();
    }, 120);
  } else if (!need && pulseTimer) {
    clearInterval(pulseTimer);
    pulseTimer = null;
  }
}

function colorPath(id) {
  const c = COLOR_MAP[id];
  if (!c) return "";
  if (c.fam === "special") return `颜色 → 特殊 → ${c.name}`;
  const f = FAMILIES.find((x) => x.key === c.fam);
  const i = Math.max(0, parseInt(c.id.slice(f.key.length), 10) - 1);
  return `颜色 → ${f.name} → 第 ${i + 1} 个「${SHADE_TAGS[i]}」`;
}

function todoFor(g, i) {
  const t = state.order.design[i];
  const bits = [];
  if (!g.colorOk) {
    const nm = (COLOR_MAP[t.color] || {}).name || "";
    bits.push(`涂「${nm}」（${colorPath(t.color)}）`);
  }
  if (!g.finishOk) bits.push(FINISH_HINT[t.finish]);
  if (!g.decorOk) bits.push(t.decor === "none" ? "别加装饰" : `加 ${DECOR_NEED[t.decor]} ${DECOR_UNIT[t.decor]}${DECOR_FAMILY_NAMES[t.decor]}`);
  return bits;
}

function refreshHints() {
  hintDiag = state.order ? diagnose() : null;
  // 首单：第一只甲做好就收起第①步引导
  if (hintDiag && state.order && !state.free && state.level === 0 && guideStep() === 0 && hintDiag[0].pts >= 3) {
    setGuideStep(1);
  }
  updateGuidance();
  ensurePulse();
  if (sheetTab === "hint" && sheetEl && !sheetEl.classList.contains("hidden")) renderHintPanel();
}

function updateGuidance() {
  const dl = $("#deliver");
  if (!dl) return;
  // 中间那条常驻提示已经去掉：客人的需求卡里写着要什么，手上用虚线框标出还没做好的甲。
  // 这里只剩一件事——五只都做好时让「交货」按钮闪一下。
  if (state.free || !state.order) {
    dl.classList.remove("pulse");
    return;
  }
  const g = hintDiag || diagnose();
  dl.classList.toggle("pulse", firstUnfinished(g) < 0);
}

function renderHintPanel() {
  const box = $("#hint-rows");
  if (!box) return;
  box.innerHTML = "";
  const sum = $("#hint-summary");
  if (!state.order) {
    if (sum) sum.textContent = "自由设计：想怎么涂就怎么涂。";
    if ($("#hint-target")) $("#hint-target").innerHTML = "";
    return;
  }
  const g = hintDiag || diagnose();
  if (sum) sum.textContent = state.order.text;

  const tgtBox = $("#hint-target");
  if (tgtBox) {
    tgtBox.innerHTML = "";
    const seen = new Set();
    state.order.design.forEach((t) => {
      if (seen.has(t.color)) return;
      seen.add(t.color);
      const c = COLOR_MAP[t.color];
      const chip = document.createElement("div");
      chip.className = "hint-color";
      chip.innerHTML = `<i style="background:${c.hex}"></i><span>${c.name}</span><em>${colorPath(t.color)}</em>`;
      tgtBox.appendChild(chip);
    });
  }

  // 差最多的一只排最前面并标 1→5，一眼看出先补哪只
  const rank = g.map((gi, i) => i).sort((a, b) => (g[a].pts - g[b].pts) || (a - b));
  rank.forEach((i, n) => {
    const gi = g[i];
    const t = state.order.design[i];
    const row = document.createElement("button");
    row.className = "hint-row" + (gi.pts >= 3 ? " done" : "") + (hintNail === i ? " on" : "");
    const bits = [
      `<span class="hr ${gi.colorOk ? "y" : "n"}">颜色 · ${(COLOR_MAP[t.color] || {}).name}${gi.colorOk ? " ✓" : " ✗"}</span>`,
      `<span class="hr ${gi.finishOk ? "y" : "n"}">样式 · ${FINISH_NAME[t.finish]}${gi.finishOk ? " ✓" : " ✗"}</span>`,
      `<span class="hr ${gi.decorOk ? "y" : "n"}">装饰 · ${t.decor === "none" ? "不加" : DECOR_FAMILY_NAMES[t.decor]}${gi.decorOk ? " ✓" : " ✗"}</span>`,
    ];
    row.innerHTML = `<b><i class="idx">${n + 1}</i>${FINGER_NAMES[i]}</b><span class="hrs">${bits.join("")}</span>`;
    row.onclick = () => {
      hintNail = hintNail === i ? -1 : i;
      hintOn = true;
      touchAct();
      closeSheet();
      scheduleRender();
    };
    box.appendChild(row);
  });
  syncHintChip();
}

function syncHintChip() {
  const b = $("#hint-show");
  if (b) b.textContent = "手上的提示：" + (hintOn ? "开" : "关");
}

/* 手上把「还没做好的甲」全部框成同一圈虚线（不挑一只，免得只有拇指有框看着像出错），
   1.2 秒脉冲一次；无操作超过 6 秒就停，别一直闪 */
function drawHintOverlay(ctx) {
  if (state.screen !== "play") return;
  if (state.order) {
    if (hintNail >= 0 && hintNail < NAILS.length) drawTargetGhost(ctx, hintNail);
    if (hintOn && !state.free && Date.now() - lastAct <= 6000) {
      const g = hintDiag || diagnose();
      const pulse = 0.42 + 0.33 * (0.5 + 0.5 * Math.sin(((Date.now() % 1200) / 1200) * Math.PI * 2));
      g.forEach((gg, i) => {
        if (gg.pts >= 3) return;
        const n = NAILS[i];
        ctx.save();
        ctx.translate(n.cx, n.cy);
        ctx.rotate(n.rot);
        nailPath(ctx, 0, 0, n.w * 1.04, n.h * 1.03);
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = `rgba(176,86,106,${pulse.toFixed(3)})`;
        ctx.stroke();
        ctx.restore();
      });
    }
  }
}

function drawTargetGhost(ctx, d) {
  const n = NAILS[d];
  const t = state.order.design[d];
  const size = Math.ceil(Math.max(n.w, n.h) * 1.7);
  const ox = Math.round(n.cx - size / 2), oy = Math.round(n.cy - size / 2);
  const o = scratchCtx();
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = "source-over";
  o.clearRect(ox, oy, size, size);
  o.save();
  o.translate(n.cx, n.cy);
  o.rotate(n.rot);
  paintNailArt(o, n.w, n.h, t, d * 977 + 13);
  o.restore();
  o.globalCompositeOperation = "destination-in";
  o.drawImage(MASK_IMG, ox, oy, size, size, ox, oy, size, size);
  o.globalCompositeOperation = "source-over";
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.drawImage(scratch, ox, oy, size, size, ox, oy, size, size);
  ctx.restore();
}

/* ================= 渲染 ================= */

function homeWidth() {
  const el = document.querySelector(".home-hand");
  const w = el ? el.clientWidth : 0;
  let width = Math.round(Math.max(240, Math.min(320, w || 300)));
  // 矮屏（320×568 / 360×640 / 375×667）封面手图按剩余高度反算宽度，
  // 保证「开始接单」第一屏就能看见——原来固定 300 宽、高 494，把主键顶到 659
  const vh = window.innerHeight || 800;
  if (vh < 760) {
    const roomH = Math.max(120, vh - 430);
    const fitW = Math.floor(roomH * IMG_W / IMG_H);
    const minW = vh < 600 ? 150 : 200;
    width = Math.max(minW, Math.min(width, fitW));
  }
  return width;
}

let handW = 340;

function renderHand() {
  const wrap = $(".hand-wrap");
  handW = Math.min(400, Math.max(260, wrap.clientWidth));
  // 订单卡在手的上面，手直接铺到屏幕下沿；底下留 12px，别让腕口贴着边
  const r = wrap.getBoundingClientRect();
  const top = r.top + (window.scrollY || 0);
  const availH = window.innerHeight - top - 12;
  const wantH = handW * IMG_H / IMG_W;
  if (availH > 180 && availH < wantH - 8) {
    handW = Math.max(260, Math.floor(availH * IMG_W / IMG_H));
  }
  handW = Math.max(160, handW);
  drawPaintedHand($("#hand"), handW);
  // 机型不同、底栏安全区不同，量出来还溢出就再收一档，保证一屏不滚
  const over = document.documentElement.scrollHeight - window.innerHeight;
  if (over > 0) {
    const cvH = handW * IMG_H / IMG_W;
    const nw = Math.max(160, Math.floor((cvH - over - 4) * IMG_W / IMG_H));
    if (nw < handW) { handW = nw; drawPaintedHand($("#hand"), handW); }
  }
  brushLayerSize();
  const ctx = $("#hand").getContext("2d");
  if (ctx) {
    ctx.save();
    zoomApply(ctx);          // 湿漆、提示圈都画在图像坐标里，跟着一起放大
    drawZoomFrame(ctx);
    drawWetOverlay(ctx);
    drawHintOverlay(ctx);
    ctx.restore();
  }
}

/* 矮屏上「手」可能一屏放不下：把画面滚到最低那只甲刚好落在工具条上方，
   避免拇指（第一只常指）整只藏在工具条后面；掌根以下的空白不必滚进来 */
function ensureHandVisible() {
  if (state.screen !== "play") return;
  const cv = $("#hand");
  if (!cv) return;
  const b = cv.getBoundingClientRect();
  const scale = (b.width || 1) / IMG_W;
  let low = 0;
  NAILS.forEach((n) => { low = Math.max(low, (n.cy + n.h * 0.55) * scale); });
  const nailBottom = b.top + low;
  const limit = window.innerHeight - 10;   // 底下是订单卡，滚过就行
  if (nailBottom > limit) {
    window.scrollTo(0, Math.max(0, Math.round((window.scrollY || 0) + nailBottom - limit)));
  }
}

/* 放大时给这只甲描一圈很淡的边：甲床和手指颜色接近，有这个圈才知道往哪儿涂 */
function drawZoomFrame(ctx) {
  if (zoom.k <= 1.01 || zoom.d < 0) return;
  const n = NAILS[zoom.d];
  ctx.save();
  ctx.translate(n.cx, n.cy);
  ctx.rotate(n.rot);
  nailPath(ctx, 0, 0, n.w, n.h);
  ctx.strokeStyle = "rgba(150,96,74,.30)";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
}

let rafPending = false;
function scheduleRender() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => { rafPending = false; renderHand(); });
}

/* 结算对照两只手的宽度：按卡片实际宽度算，窄屏不横向溢出 */
function resHandWidth() {
  const card = $(".res-card");
  const inner = card ? card.clientWidth - 32 : 0;
  if (inner <= 0) return 170;
  return Math.max(96, Math.min(170, Math.floor((inner - 10) / 2)));
}

function redrawAll() {
  if (state.screen === "play") {
    renderHand();
    if (state.order) renderRef();
  } else if (state.screen === "result" && state.order) {
    const rw = resHandWidth();
    drawPaintedHand($("#res-yours"), rw);
    drawHand($("#res-target"), state.order.design, { width: rw });
  } else if (state.screen === "home") {
    drawHand($("#home-hand"), coverDesign(), { width: homeWidth() });
  }
}

function renderRef() {
  const w = Math.min(320, $(".ref-wrap").clientWidth || 300);
  drawStrip($("#ref"), state.order.design, w);
}

/* 订单卡上的「五只指甲」对照条 */
function drawStrip(canvas, design, width) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cell = width / 5;
  const nw = cell * 0.34, nh = nw * 1.56;
  const h = nh + 20;
  canvas.style.width = width + "px";
  canvas.style.height = h + "px";
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, h);
  design.forEach((d, i) => {
    const cx = cell * (i + 0.5), cy = 6 + nh / 2;
    paintNail(ctx, cx, cy, nw, nh, d, i * 977 + 13);
    ctx.fillStyle = "#6f6255";
    ctx.font = '9px -apple-system,"PingFang SC",sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(FINGER_NAMES[i], cx, cy + nh / 2 + 4);
  });
}

/* ================= 工具区 ================= */

let colorFam = "nude";

function buildTools() {
  buildColorUI();
  buildDecorUI();

  const br = $("#brush-row");
  br.innerHTML = "";
  BRUSHES.forEach((b) => {
    const el = document.createElement("button");
    el.className = "chip";
    el.dataset.id = b.id;
    el.textContent = b.name;
    el.onclick = () => {
      setBrush(b.id);
      if (b.id !== "glitter" && b.id !== "soft" && b.id !== "eraser") decorShape = null;
      syncTools();
      closeSheet();
      toast("换成「" + b.name + "」");
    };
    br.appendChild(el);
  });
}

/* ---------- 109 种颜色：先选色系，再选深浅 ---------- */

function colorsInFam(key) {
  return key === "special" ? SPECIALS : COLORS.filter((c) => c.fam === key);
}

function buildColorUI() {
  const fr = $("#family-row");
  fr.innerHTML = "";
  FAMILIES.concat([{ key: "special", name: "特殊" }]).forEach((f) => {
    const b = document.createElement("button");
    b.className = "chip fam";
    b.dataset.id = f.key;
    b.textContent = f.name;
    const owned = f.key === "special"
      ? SPECIALS.some((c) => save.specials.indexOf(c.id) >= 0)
      : ownsFamily(f.key);
    if (!owned) {
      b.classList.add("locked");
      b.dataset.price = "¥" + fmtMoney(familyPrice(f.key));
      b.title = f.name + "：进货 ¥" + fmtMoney(familyPrice(f.key));
    }
    b.onclick = () => {
      if (f.key === "special" || ownsFamily(f.key)) {
        colorFam = f.key;
        renderSwatches();
        syncTools();
      } else {
        buyFamily(f.key);
      }
    };
    fr.appendChild(b);
  });
  renderSwatches();
}

function renderSwatches() {
  const cr = $("#color-row");
  cr.innerHTML = "";
  // 整个色系还没进货：不给一堆灰点，直接给一张「买下这个色系」的卡
  if (colorFam !== "special" && !ownsFamily(colorFam)) {
    const fam = FAMILIES.find((x) => x.key === colorFam) || { name: colorFam };
    const b = document.createElement("button");
    b.className = "ghost wide buy-fam";
    b.textContent = "买下「" + fam.name + "」8 个色号 · ¥" + fmtMoney(familyPrice(colorFam));
    b.onclick = () => buyFamily(colorFam);
    cr.appendChild(b);
    paintLockNote();
    syncTools();
    return;
  }
  colorsInFam(colorFam).forEach((c) => {
    const owned = ownsColor(c.id);
    const b = document.createElement("button");
    b.className = "sw";
    b.dataset.id = c.id;
    b.style.background = c.hex;
    b.title = owned ? c.name : c.name + "：进货 ¥" + fmtMoney(specialPrice(c.id));
    // 「玫瑰·柔」的「柔」：色点不再是 109 个没字的小圆，40+ 也不用凭深浅猜
    const fam = FAMILIES.find((x) => x.key === c.fam);
    const tag = fam ? SHADE_TAGS[parseInt(c.id.slice(fam.key.length), 10) - 1] : "";
    if (tag) {
      const sp = document.createElement("span");
      sp.className = "sw-tag";
      sp.textContent = tag;
      sp.style.color = isDarkBg(c.hex) ? "#fff" : "#2a2420";
      b.appendChild(sp);
    }
    if (!owned) {
      b.classList.add("locked");
      b.dataset.price = "¥" + fmtMoney(specialPrice(c.id));
      b.onclick = () => buySpecial(c.id);
      cr.appendChild(b);
      return;
    }
    b.onclick = () => {
      brush.color = c.id;
      // 选颜色 = 回到涂色：装饰模式必须先退出，否则下一笔拖过去会又放一颗装饰
      decorShape = null;
      // 只有橡皮时选颜色才切回实色笔；软边 / 闪粉保留笔型
      if (brush.mode === "eraser") setBrush("mid");
      // 首单第②步：选中正确色号即完成引导
      if (guideStep() === 1 && state.order && !state.free && state.level === 0 && c.id === state.order.design[0].color) {
        setGuideStep(2);
      }
      syncTools();
      closeSheet();
    };
    cr.appendChild(b);
  });
  paintLockNote();
  syncTools();
}

function paintLockNote() {
  const note = $("#color-lock-note");
  if (!note) return;
  const fams = FAMILIES.filter((f) => !ownsFamily(f.key)).length;
  const sps = SPECIALS.filter((c) => save.specials.indexOf(c.id) < 0).length;
  note.textContent = fams || sps
    ? "还有 " + fams + " 个色系、" + sps + " 支特殊色没进货（点灰的色系直接买）"
    : "";
}

/* ---------- 231 种装饰：先选形状，再选材质，点甲面摆放 ---------- */

function buildDecorUI() {
  const sr = $("#shape-row");
  sr.innerHTML = "";
  SHAPES.forEach((sh) => {
    const el = document.createElement("button");
    el.className = "dsh";
    el.dataset.id = sh.id;
    const cv = document.createElement("canvas");
    drawDecorIcon(cv, sh.id, "icon");
    const nm = document.createElement("span");
    nm.textContent = sh.name;
    el.appendChild(cv);
    el.appendChild(nm);
    const held = ownsShape(sh.id);
    if (!held) {
      el.classList.add("locked");
      el.dataset.price = "¥" + fmtMoney(shapePrice(sh.id));
      el.title = sh.name + "：进货 ¥" + fmtMoney(shapePrice(sh.id));
    }
    el.onclick = () => {
      if (!ownsShape(sh.id)) { buyShape(sh.id); return; }
      decorShape = decorShape === sh.id ? null : sh.id;
      syncTools();
      closeSheet();
    };
    sr.appendChild(el);
  });

  const vr = $("#variant-row");
  vr.innerHTML = "";
  VARIANTS.forEach((v) => {
    const b = document.createElement("button");
    b.className = "sw sm";
    b.dataset.id = v.id;
    b.style.background = `linear-gradient(135deg, ${v.hex}, ${v.hex2})`;
    b.title = ownsVariant(v.id) ? v.name : v.name + "：进货 ¥" + fmtMoney(ECON.variantPrice);
    if (!ownsVariant(v.id)) {
      b.classList.add("locked");
      b.dataset.price = "¥" + fmtMoney(ECON.variantPrice);
    }
    b.onclick = () => {
      if (!ownsVariant(v.id)) { buyVariant(v.id); return; }
      decorVariant = v.id;
      syncTools();
      closeSheet();
    };
    vr.appendChild(b);
  });
}

function drawDecorIcon(cv, shape, variant) {
  const size = 34, dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = size * dpr; cv.height = size * dpr;
  cv.style.width = size + "px"; cv.style.height = size + "px";
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  paintDecorAt(ctx, size * 1.62, shape, variant, 0, 0);
  ctx.restore();
}

function setBrush(id) {
  const b = BRUSH_MAP[id];
  brush.mode = (id === "soft" || id === "glitter" || id === "eraser") ? id : "solid";
  brush.id = b ? id : brush.id;
  if (b) brush.size = b.size;
}

/* 四支实心笔各画多宽（× 甲宽）：拉线笔画细带、粗笔一笔铺满。
   以前四支都按整片甲宽画，选了跟没选一样，所以「点笔没反应」。 */
const SOLID_WIDTH_K = { 4: 0.34, 8: 0.62, 16: 0.88, 27: 1.02 };
function solidWidthK(o) { return SOLID_WIDTH_K[o.size] || 1.02; }

function syncTools() {
  $$("#family-row .chip").forEach((el) => el.classList.toggle("on", el.dataset.id === colorFam));
  $$("#color-row .sw").forEach((el) => {
    el.classList.toggle("on", brush.mode !== "eraser" && el.dataset.id === brush.color);
  });
  const cur = COLOR_MAP[brush.color];
  if ($("#color-name")) $("#color-name").textContent = "当前颜色：" + (cur ? cur.name : "");
  const dd = $("#dock-dot");
  if (dd) dd.style.background = cur ? cur.hex : "#ccc";
  const db = $("#dock-brush");
  if (db) {
    const bn = BRUSH_MAP[brush.id] ? BRUSH_MAP[brush.id].name : "笔";
    db.innerHTML = '<span class="dock-ico">✎</span><span id="dock-brush-name">' + bn + "</span>";
  }
  $$("#brush-row .chip").forEach((el) => {
    const id = el.dataset.id;
    const on = id === "soft" || id === "glitter" || id === "eraser"
      ? brush.mode === id
      : brush.mode === "solid" && brush.size === BRUSH_MAP[id].size;
    el.classList.toggle("on", on);
  });
  $$("#shape-row .dsh").forEach((el) => el.classList.toggle("on", el.dataset.id === decorShape));
  $$("#variant-row .sw").forEach((el) => el.classList.toggle("on", el.dataset.id === decorVariant));
  const shp = decorShape ? SHAPE_MAP[decorShape] : null;
  const vv = VARIANT_MAP[decorVariant] || VARIANTS[0];
  if ($("#decor-name")) {
    $("#decor-name").textContent = shp ? `现在放：${shp.name} · ${vv.name}` : "现在放：不装饰";
  }
  if (state.order) updateGuidance();
}

/* ================= 手指绘画 ================= */

const handCanvas = $("#hand");

function toImage(ev) {
  const r = handCanvas.getBoundingClientRect();
  let x = ((ev.clientX - r.left) / r.width) * IMG_W;
  let y = ((ev.clientY - r.top) / r.height) * IMG_H;
  if (zoom.k !== 1) {   // 放大视图里反算回图像坐标，笔画才落在真正的甲面上
    x = zoom.px + (x - IMG_W / 2) / zoom.k;
    y = zoom.py + (y - IMG_H / 2) / zoom.k;
  }
  return [x, y];
}

let live = null; // {op, last, d}
let livePointer = null; // 这一笔是哪根手指画的；别的手指不能改它，也不能替它抬手
let tapInfo = null; // 这一次按下是不是「轻点」：没怎么动就抬手 = 放大这只甲

function beginStroke(ev) {
  const [x, y] = toImage(ev);
  touchAct();
  if (decorShape) {
    const d = nailAt(x, y);
    if (d < 0) return;
    const n = NAILS[d];
    const dx = x - n.cx, dy = y - n.cy;
    const cr = Math.cos(n.rot), sr = Math.sin(n.rot);
    const lx = dx * cr + dy * sr;
    const ly = -dx * sr + dy * cr;
    const op = { type: "decor", decor: decorShape, variant: decorVariant, d, lx, ly };
    ops.push(op);
    decors.push({ type: op.decor, variant: op.variant, d, lx, ly });
    refreshHints();
    scheduleRender();
    return;
  }

  // 落笔锁在最近的一片甲上（localQ < 1.6），一笔只涂这一只
  const lock = nearestNail(x, y, 1.6);
  let sx = x, sy = y;
  if (lock >= 0) {
    const n = NAILS[lock];
    const dx = x - n.cx, dy = y - n.cy;
    const cr = Math.cos(n.rot), sr = Math.sin(n.rot);
    const lx = dx * cr + dy * sr;
    const ly = -dx * sr + dy * cr;
    // 起点离甲中线 < 0.25 甲宽就自动对中，笔宽撑满整片
    if (Math.abs(lx) < n.w * 0.25) {
      sx = n.cx - ly * sr;
      sy = n.cy + ly * cr;
    }
  }

  const op = {
    type: "stroke",
    mode: brush.mode,
    color: brush.color,
    size: brush.size,
    bid: brush.id,
    seed: (Math.random() * 1e6) | 0,
    nail: lock,
    points: [[sx, sy]],
    specks: [],
  };
  ops.push(op);
  live = { op, last: [sx, sy], dir: [0, 1], d: 0 };
  op.freshStart = true;
  paintSegment(op, sx, sy, sx + 0.01, sy, 0, 0);
  op.freshStart = false;
  wetUntil = performance.now() + 300;
  brushShow();
  scheduleRender();
}

let wetTimer = 0;
function moveStroke(ev) {
  if (!live) return;
  const [x, y] = toImage(ev);
  if (tapInfo) tapInfo.moved = Math.max(tapInfo.moved, Math.hypot(x - tapInfo.x, y - tapInfo.y));
  const [lx, ly] = live.last;
  const seg = Math.hypot(x - lx, y - ly);
  if (seg < 1.2) return;
  live.dir = [(x - lx) / seg, (y - ly) / seg];
  live.op.points.push([x, y]);
  paintSegment(live.op, lx, ly, x, y, live.d, 0);
  live.d += seg;
  live.last = [x, y];
  brushNote(x, y);
  wetUntil = performance.now() + 300;
  clearTimeout(wetTimer);
  wetTimer = setTimeout(() => { if (live) scheduleRender(); }, 320);
  scheduleRender();
}

function endStroke() {
  if (!live) return;
  brushHide();
  // 记下整笔里程，重放时才能把收笔收窄算对
  const op = live.op;
  // 轻点一下指甲 = 放大这一只，不是画点：把这一下留下的点撤掉，再从干净画面放大
  // 阈值 18 图像 px（约 7 CSS px）：原来 10 图像 px 太紧，手一抖就变成「画了一小笔」而不是放大
  if (tapInfo && tapInfo.moved < 18 && Date.now() - tapInfo.t < 500
      && op.type === "stroke" && op.nail >= 0) {
    const d = op.nail;
    tapInfo = null;
    live = null;
    wetUntil = 0;
    clearTimeout(wetTimer);
    ops.pop();
    rebuildArt();
    brushKill();
    touchAct();
    refreshHints();
    zoomGo(d);          // 放大后再说一句怎么回去（refreshHints 之后，别被指引盖掉）
    scheduleRender();
    return;
  }
  tapInfo = null;
  let total = 0;
  for (let i = 1; i < op.points.length; i++) {
    total += Math.hypot(op.points[i][0] - op.points[i - 1][0], op.points[i][1] - op.points[i - 1][1]);
  }
  op.total = total;
  live = null;
  wetUntil = 0;
  clearTimeout(wetTimer);
  touchAct();
  rebuildArt(); // 用重放补齐收笔和刷纹，保证「撤销后重放」与原笔逐像素一致
  refreshHints();
  scheduleRender();
}

handCanvas.addEventListener("pointerdown", (ev) => {
  // 已经有一根手指在画：第二根手指完全忽略，否则它会把笔抢到另一只甲上
  if (live) return;
  const [x, y] = toImage(ev);
  // 放大中，点到这只甲以外（连指腹边缘都算上）= 看回全手
  if (zoomIsOn() && localQ(NAILS[zoom.d], x, y) > 2.4) {
    zoomGo(-1);
    return;
  }
  // 从手掌、空白处起手 = 正常滚页面；指甲上或贴边一点才开始涂
  const near = NAILS.some((n) => localQ(n, x, y) < 2.0);
  if (!near) return;
  ev.preventDefault();
  try { handCanvas.setPointerCapture(ev.pointerId); } catch (e) {}
  // 没选装饰、也没在放大时，轻点一只甲 = 放大它（拖动涂色不受影响）
  tapInfo = (!decorShape && !zoomIsOn())
    ? { x, y, t: Date.now(), moved: 0, nail: nearestNail(x, y, 2.0) }
    : null;
  beginStroke(ev);
  livePointer = live ? ev.pointerId : null;
});
handCanvas.addEventListener("pointermove", (ev) => {
  if (!live) return;
  if (livePointer !== null && ev.pointerId !== livePointer) return;
  ev.preventDefault();
  moveStroke(ev);
});
handCanvas.addEventListener("pointerup", (ev) => {
  if (!live) return;
  if (livePointer !== null && ev.pointerId !== livePointer) return;
  livePointer = null;
  endStroke();
});
handCanvas.addEventListener("pointercancel", (ev) => {
  if (!live) return;
  if (livePointer !== null && ev.pointerId !== livePointer) return;
  livePointer = null;
  endStroke();
});
handCanvas.addEventListener("pointerleave", (ev) => {
  if (ev.buttons === 0) endStroke();
});

const zoomOutBtn = $("#zoom-out");
if (zoomOutBtn) zoomOutBtn.onclick = () => zoomGo(-1);

/* ================= 甲油刷覆盖层（只显示，不碰判定 / 存档） ================= */

const BRUSH_HEAD_W = { 4: 7, 8: 9, 16: 11, 20: 13, 27: 15 }; // 390 宽口径，刷头根部宽
const BRUSH_ANGLE = 38;   // 相对竖直：笔尖朝左下、笔杆朝右上
const BRUSH_IN_MS = 120, BRUSH_OUT_MS = 180;

const brushView = { on: false, startAt: 0, outAt: 0, x: 0, y: 0, angle: BRUSH_ANGLE, hist: [], raf: 0, op: 0 };
let brushLayerKey = "";

function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (mx === r) h = 60 * (((g - b) / d) % 6);
    else if (mx === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return [((h % 360) + 360) % 360, s, l];
}

/* 刷头根部宽：跟着当前笔走（闪粉 11、软边 13、橡皮 11 且变灰） */
function brushHeadWidth() {
  if (brush.mode === "eraser") return 11;
  if (brush.mode === "glitter") return 11;
  if (brush.mode === "soft") return 13;
  return BRUSH_HEAD_W[brush.size] || 11;
}

/* 覆盖层和 #hand 同尺寸同位置（.hand-wrap 被缩放时一起缩） */
function brushLayerSize() {
  const cv = $("#hand"), b = $("#brushcv");
  if (!cv || !b) return;
  const w = parseFloat(cv.style.width) || cv.clientWidth || 320;
  const h = parseFloat(cv.style.height) || cv.clientHeight || 0;
  if (!(w > 0) || !(h > 0)) return;
  const key = w + "x" + h + "@" + cv.offsetLeft + "," + cv.offsetTop;
  if (key === brushLayerKey) return;
  brushLayerKey = key;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  b.style.width = w + "px";
  b.style.height = h + "px";
  b.style.left = cv.offsetLeft + "px";
  b.style.top = cv.offsetTop + "px";
  b.width = Math.round(w * dpr);
  b.height = Math.round(h * dpr);
}

function brushNote(x, y) {
  brushView.x = x;
  brushView.y = y;
  const now = performance.now();
  brushView.hist.push([now, x, y]);
  while (brushView.hist.length > 2 && now - brushView.hist[0][0] > 90) brushView.hist.shift();
  if (brushView.hist.length > 24) brushView.hist.shift();
}

function brushShow() {
  if (!live) return;
  brushLayerSize();
  brushView.on = true;
  brushView.outAt = 0;
  brushView.startAt = performance.now();
  brushView.hist = [];
  brushView.x = live.last[0];
  brushView.y = live.last[1];
  if (!brushView.raf) brushView.raf = requestAnimationFrame(brushTick);
}

function brushHide() {
  if (!brushView.on) return;
  brushView.on = false;
  brushView.outAt = performance.now();
  if (!brushView.raf) brushView.raf = requestAnimationFrame(brushTick);
}

function brushKill() {
  brushView.on = false;
  brushView.outAt = 0;
  if (brushView.raf) { cancelAnimationFrame(brushView.raf); brushView.raf = 0; }
  const b = $("#brushcv");
  if (b && b.width) {
    const c = b.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, b.width, b.height);
  }
}

function brushTick(now) {
  brushView.raf = 0;
  const b = $("#brushcv");
  if (!b) return;
  const sh = $("#sheet");
  const blocked = state.screen !== "play"
    || (sh && !sh.classList.contains("hidden"))
    || document.body.classList.contains("sheet-open")
    || document.body.classList.contains("upgrading");
  if (blocked) { brushKill(); return; }

  let op = 0;
  if (brushView.on) { const k = Math.min(1, (now - brushView.startAt) / BRUSH_IN_MS); op = 1 - Math.pow(1 - k, 3); }
  else if (brushView.outAt) op = Math.max(0, 1 - (now - brushView.outAt) / BRUSH_OUT_MS);
  if (!brushView.on && op <= 0) { brushKill(); return; }

  /* 最近 60ms 的移动方向 → 基准角 ±12° 以内的小幅追随，像手腕在带 */
  let target = BRUSH_ANGLE;
  const h = brushView.hist;
  if (h.length >= 2) {
    const t0 = now - 60;
    let i = 0;
    while (i < h.length - 1 && h[i][0] < t0) i++;
    const a = h[i], z = h[h.length - 1];
    const dx = z[1] - a[1], dy = z[2] - a[2];
    const len = Math.hypot(dx, dy);
    if (len > 2) target = BRUSH_ANGLE + Math.max(-12, Math.min(12, (dx / len) * 12));
  }
  brushView.angle += (target - brushView.angle) * 0.18;
  brushView.op = op;

  drawBrushOverlay(b, op);
  brushView.raf = requestAnimationFrame(brushTick);
}

/* 扁平风甲油刷：笔杆 + 金属箍 + 刷头，笔尖落在真正上色的那个点上 */
function drawBrushOverlay(cv, op) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const ctx = cv.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  const cssW = cv.width / dpr;
  if (!(cssW > 0)) return;

  const s = cssW / IMG_W;   // 图像坐标 → CSS 像素
  const u = cssW / 390;     // 390 宽口径的等比缩放
  // 放大视图里笔尖也要落在放大后的那个点上
  const [bx0, by0] = zoomScreenPoint(brushView.x, brushView.y);

  let base, tipc, bristle;
  if (brush.mode === "eraser") {
    base = tipc = bristle = "#ded7cf";
  } else {
    const c = COLOR_MAP[brush.color] || COLORS[0];
    const [hh, ss, ll] = hexToHsl(c.hex);
    base = "hsl(" + hh + "," + (ss * 55).toFixed(1) + "%," + (0.72 * 100).toFixed(1) + "%)";
    tipc = "hsl(" + hh + "," + (ss * 85).toFixed(1) + "%," + (ll * 100).toFixed(1) + "%)";
    bristle = "hsl(" + hh + "," + (ss * 55).toFixed(1) + "%," + (0.72 * 92).toFixed(1) + "%)";
  }

  const rootW = brushHeadWidth() * u;
  const tipW = Math.max(5 * u, rootW * 0.64);
  const headLen = 16 * u;                 // 刷头从箍里伸出
  const ferLen = 9 * u, ferW = 11 * u;    // 金属箍
  const hanLen = 46 * u, hanW = 9 * u;    // 笔杆
  const yFer0 = -headLen, yFer1 = -headLen - ferLen;
  const yTop = yFer1 - hanLen;

  /* 贴右边缘（320 下的小指）时把笔翻到另一侧，笔杆不出画布 */
  let ang = brushView.angle;
  if (ang > 0) {
    const reachX = (46 * u + 9 * u + 6 * u) * Math.sin((ang * Math.PI) / 180);
    if (bx0 * s + reachX > cssW - 1) ang = -ang;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = op;
  ctx.translate(bx0 * s, by0 * s);
  ctx.rotate((ang * Math.PI) / 180);

  /* 刷头：圆头扇形，根部宽 rootW、尖前沿 tipW */
  const headPath = () => {
    ctx.beginPath();
    ctx.moveTo(-tipW / 2, -1.2 * u);
    ctx.quadraticCurveTo(-rootW * 0.56, -headLen * 0.45, -rootW / 2, yFer0);
    ctx.lineTo(rootW / 2, yFer0);
    ctx.quadraticCurveTo(rootW * 0.56, -headLen * 0.45, tipW / 2, -1.2 * u);
    ctx.quadraticCurveTo(0, 1.6 * u, -tipW / 2, -1.2 * u);
    ctx.closePath();
  };
  headPath();
  ctx.fillStyle = base;
  ctx.fill();

  /* 尖端 35% 蘸满甲油 */
  ctx.save();
  headPath();
  ctx.clip();
  ctx.fillStyle = tipc;
  ctx.fillRect(-rootW, -headLen * 0.35 - 0.6 * u, rootW * 2, headLen * 0.35 + 3 * u);
  /* 3 条毛纹（比底色暗 8%） */
  ctx.strokeStyle = bristle;
  ctx.lineWidth = 0.8 * u;
  [-0.26, 0, 0.26].forEach((k) => {
    ctx.beginPath();
    ctx.moveTo(rootW * k, yFer0 + 1 * u);
    ctx.quadraticCurveTo(rootW * k * 1.15, -headLen * 0.4, rootW * k * 0.6, -1.8 * u);
    ctx.stroke();
  });
  ctx.restore();

  /* 金属箍：微微梯形，香槟金 */
  ctx.beginPath();
  ctx.moveTo(-ferW / 2, yFer0);
  ctx.lineTo(ferW / 2, yFer0);
  ctx.lineTo(ferW / 2 - 0.5 * u, yFer1);
  ctx.lineTo(-ferW / 2 + 0.5 * u, yFer1);
  ctx.closePath();
  ctx.fillStyle = "#c9a26a";
  ctx.fill();
  ctx.strokeStyle = "#e3c48f";
  ctx.lineWidth = 1.1 * u;
  ctx.beginPath();
  ctx.moveTo(-ferW / 2 + 0.5 * u, yFer1 + 1.1 * u);
  ctx.lineTo(ferW / 2 - 0.5 * u, yFer1 + 1.1 * u);
  ctx.stroke();
  ctx.strokeStyle = "#a8814c";
  ctx.lineWidth = 1.1 * u;
  ctx.beginPath();
  ctx.moveTo(-ferW / 2, yFer0 + 1 * u);
  ctx.lineTo(ferW / 2, yFer0 + 1 * u);
  ctx.stroke();

  /* 笔杆：暖米色，末端收圆角 */
  const r = hanW / 2;
  ctx.beginPath();
  ctx.moveTo(-hanW / 2, yFer1);
  ctx.lineTo(-hanW / 2, yTop + r);
  ctx.arc(0, yTop + r, r, Math.PI, 0, false);
  ctx.lineTo(hanW / 2, yFer1);
  ctx.closePath();
  ctx.fillStyle = "#f0dfc8";
  ctx.fill();
  /* 右侧 2px 高光 */
  ctx.fillStyle = "#fbf3e7";
  ctx.beginPath();
  ctx.moveTo(hanW * 0.18, yFer1 - 4 * u);
  ctx.lineTo(hanW * 0.18 + 2 * u, yFer1 - 4 * u);
  ctx.lineTo(hanW * 0.18 + 2 * u, yTop + 6 * u);
  ctx.lineTo(hanW * 0.18, yTop + 6 * u);
  ctx.closePath();
  ctx.fill();
  /* 向内 30% 一条 1.5px 深色线做层次 */
  ctx.fillStyle = "#d9c3a6";
  ctx.fillRect(-hanW * 0.34, yTop + 7 * u, 1.5 * u, hanLen - 12 * u);

  /* 闪粉笔：笔尖撒 3 颗亮片点 */
  if (brush.mode === "glitter") {
    [[-2.2, -2.4], [1.7, -4.4], [0.4, -6.4]].forEach(([px, py], i) => {
      ctx.beginPath();
      ctx.arc(px * u, py * u, 1.2 * u, 0, Math.PI * 2);
      ctx.fillStyle = ["#ffffff", "#ffe9b0", "#e6edf6"][i];
      ctx.fill();
    });
  }

  ctx.globalAlpha = 1;
}

$("#undo").onclick = () => {
  if (!ops.length) return;
  ops.pop();
  rebuildArt();
  refreshHints();
  scheduleRender();
};
$("#clear").onclick = () => {
  ops.push({ type: "clear" });
  actx.clearRect(0, 0, IMG_W, IMG_H);
  tctx.clearRect(0, 0, IMG_W, IMG_H);
  decors = [];
  resetStats();
  refreshHints();
  scheduleRender();
};

/* ================= 订单：第 1–10 单固定脚本，第 11 单起随机 ================= */

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

function cell(color, finish, decor) {
  return { color, finish: finish || "solid", decor: decor || "none" };
}
function pickOther(list, exclude) {
  const o = list.filter((x) => x !== exclude);
  return o.length ? pick(o) : exclude;
}

/* 订单颜色池：排除特殊色、「雪/雾」阶（lv0）、明度 <0.30 太深的色；
   只从「已经买回来的色系」里点单，没买到的颜色客人不会要。
   裸色系第 5 单（level 4）起才进池，且不要和肤色明度差 <0.18 的浅裸色 */
const SKIN_L = rgb2hsl(248, 216, 196).l;
function orderPool(level, cap) {
  const c0 = cap || Math.min(4, 1 + Math.floor(level / 2));
  return COLORS.filter((c) => {
    if (c.fam === "special" || c.lv < 0) return false;
    if (!ownsFamily(c.fam)) return false;
    if (c.lv === 0 || c.lv > c0) return false;
    const { r, g, b } = hexToRgb(c.hex);
    const L = rgb2hsl(r, g, b).l;
    if (L < 0.30) return false;
    if (c.fam === "nude" && (level < 4 || Math.abs(L - SKIN_L) < 0.18)) return false;
    return true;
  });
}

/* 脚本单里写死的色号如果还没买，退到「同明度里已买的任意色」，
   保证第 1–10 单永远做得出来（客人的要求不能要玩家买不到的颜色） */
function pickOwnedColor(ids, lv) {
  return pick(ownedPool(ids, lv));
}
/* 一组候选色号里，只留已买的；不够两只就按同明度补，保证「换一支色」的订单做得出来 */
function ownedPool(ids, lv) {
  const ok = ids.filter(ownsColor);
  if (ok.length >= 2) return ok;
  const owned = COLORS.filter((c) => c.fam !== "special" && ownsFamily(c.fam));
  const sameLv = lv ? owned.filter((c) => c.lv === lv) : [];
  const extra = (sameLv.length >= 2 ? sameLv : owned).map((c) => c.id);
  return Array.from(new Set(ok.concat(extra)));
}

/* 每一单返回 { name, design }；正文和台词在 makeOrder 里统一生成 */
const ORDER_SCRIPTS = [
  // 1 小雨：纯色，教「涂满一只」
  () => {
    const base = pick(["rose3", "coral3", "peach4"]);
    const design = Array.from({ length: 5 }, () => cell(base, "solid"));
    return { name: "小雨", design };
  },
  // 2 阿棠：法式，教象牙白指尖和细笔
  () => {
    const base = pick(["rose3", "coral3", "peach4"]);
    const design = Array.from({ length: 5 }, () => cell(base, "french"));
    return { name: "阿棠", design };
  },
  // 3 圆圆：渐变，教软边晕染
  () => {
    const base = pickOwnedColor(["rose4", "berry4", "coral4"], 4);
    const design = Array.from({ length: 5 }, () => cell(base, "ombre"));
    return { name: "圆圆", design };
  },
  // 4 南南：小指换一支异色系同阶，教逐只换色
  () => {
    const pool = ownedPool(["graphite4", "blue4", "taro4"], 4);
    const base = pick(pool);
    const accent = pickOther(pool, base);
    const design = Array.from({ length: 5 }, () => cell(base, "solid"));
    design[4] = cell(accent, "solid");
    return { name: "南南", design };
  },
  // 5 小满：无名指换色 + 1 颗水钻，第一种装饰
  () => {
    const pool = ownedPool(["champagne5", "nude5", "rose5"], 3);
    const base = pick(pool);
    const accent = pickOther(pool, base);
    const design = Array.from({ length: 5 }, () => cell(base, "solid"));
    design[3] = cell(accent, "solid", "crystal");
    return { name: "小满", design };
  },
  // 6 露姐：拇指+小指纯色，食指/中指/无名指法式；无名指换色 + 3 颗珍珠
  () => {
    const pool = ownedPool(["red6", "berry6", "caramel6"], 4);
    const base = pick(pool);
    const accent = pickOther(pool, base);
    const design = [];
    design[0] = cell(base, "solid");
    design[1] = cell(base, "french");
    design[2] = cell(base, "french");
    design[3] = cell(accent, "french", "pearl");
    design[4] = cell(base, "solid");
    return { name: "露姐", design };
  },
  // 7 Lily：食/中/无细闪，拇/小纯色；小指换色；拇指 3 片金饰
  () => {
    const pool = ownedPool(["graphite7", "taro4"], 4);
    const base = pick(pool);
    const accent = pickOther(pool, base);
    const design = [];
    design[0] = cell(base, "solid", "gold");
    design[1] = cell(base, "glitter");
    design[2] = cell(base, "glitter");
    design[3] = cell(base, "glitter");
    design[4] = cell(accent, "solid");
    return { name: "Lily", design };
  },
  // 8 阿紫：拇/食/中/无渐变、小指纯色；小指换色；无名指 1 朵小花
  () => {
    const pool = ownedPool(["blue4", "mint4", "matcha4"], 4);
    const base = pick(pool);
    const accent = pickOther(pool, base);
    const design = [];
    design[0] = cell(base, "ombre");
    design[1] = cell(base, "ombre");
    design[2] = cell(base, "ombre");
    design[3] = cell(base, "ombre", "flower");
    design[4] = cell(accent, "solid");
    return { name: "阿紫", design };
  },
  // 9 复习：婉/浓 里随机 2–3 支、单一样式，无名指换色 + 1 种装饰
  () => {
    const pool = [];
    FAMILIES.forEach((f) => { if (ownsFamily(f.key)) pool.push(f.key + 5, f.key + 6); });
    const colors = [];
    while (colors.length < 3) {
      const c = pick(pool);
      if (!colors.includes(c)) colors.push(c);
    }
    const finish = pick(["solid", "french", "ombre", "glitter"]);
    const design = Array.from({ length: 5 }, () => cell(colors[0], finish));
    design[3] = cell(colors[1], finish, pick(["crystal", "pearl", "flower", "gold"]));
    return { name: CUSTOMERS[8 % CUSTOMERS.length], design };
  },
  // 10 毕业：两样式混排 2+3，无名指+小指各换色，无名指+拇指各 1 种装饰
  () => {
    const pool = orderPool(10);
    const colors = [];
    while (colors.length < 3) {
      const c = pick(pool).id;
      if (!colors.includes(c)) colors.push(c);
    }
    let f1 = pick(["solid", "french", "ombre", "glitter"]);
    let f2 = pick(["solid", "french", "ombre", "glitter"].filter((f) => f !== f1));
    if (f1 === "solid") { const t = f1; f1 = f2; f2 = t; } // 主样式放 3 只
    const decs = ["crystal", "pearl", "flower", "gold"];
    let d1 = pick(decs);
    let d2 = pick(decs.filter((d) => d !== d1));
    const design = [
      cell(colors[0], f1, d1),
      cell(colors[0], f1),
      cell(colors[0], f2),
      cell(colors[1], f2, d2),
      cell(colors[2], f2),
    ];
    return { name: CUSTOMERS[10 % CUSTOMERS.length], design };
  },
];

/* 第 11 单起：按 §3.1 的难度档位生成订单 */
function pickAccent(pool, base, nearP, excludeIds) {
  const excl = {};
  excl[base.id] = 1;
  (excludeIds || []).forEach((id) => (excl[id] = 1));
  const others = pool.filter((c) => !excl[c.id]);
  if (!others.length) return base;
  if (nearP > 0 && Math.random() < nearP) {
    const near = others.filter((c) => c.fam === base.fam && Math.abs(c.lv - base.lv) <= 1);
    if (near.length) return pick(near);
  }
  const bh = rgb2hsl(...Object.values(hexToRgb(base.hex)));
  const distinct = others.filter((c) => {
    const h = rgb2hsl(...Object.values(hexToRgb(c.hex)));
    return hueGap(h.h, bh.h) > 22 || Math.abs(h.l - bh.l) > 0.14;
  });
  return pick(distinct.length ? distinct : others);
}

function pickCustomer(orderNo) {
  const tier = shopTierNow();
  return pick(TIER_CUSTOMERS[tier - 1]);
}

/* 文案护栏：订单描述最多 4 组、不超过 72 个汉字。
   超了就从最后一只甲开始，把它并到相邻甲的配置上。 */
function normalizeDesign(design) {
  const key = (d) => d.color + "|" + d.finish + "|" + d.decor;
  let guard = 0;
  while (guard++ < 12) {
    const seen = {};
    design.forEach((d) => (seen[key(d)] = 1));
    if (Object.keys(seen).length <= 4 && describe(design).length <= 72) break;
    let changed = false;
    for (let i = 4; i >= 0 && !changed; i--) {
      const cnt = design.filter((x) => key(x) === key(design[i])).length;
      if (cnt > 1) continue;
      // 两个邻居都试一遍：跟某个邻居三项全同就换另一个，别原地空转
      // （原来只试第一个邻居、且不管改没改都置 changed=true，第 121–200 单因此 100% 失效）
      const nbs = [i - 1, i + 1].map((j) => ((j % 5) + 5) % 5).filter((j) => j !== i);
      for (let k = 0; k < nbs.length && !changed; k++) {
        const nb = nbs[k];
        if (design[i].color !== design[nb].color) { design[i].color = design[nb].color; changed = true; }
        else if (design[i].finish !== design[nb].finish) { design[i].finish = design[nb].finish; changed = true; }
        else if (design[i].decor !== "none") { design[i].decor = "none"; changed = true; }
      }
    }
    if (!changed) break;
  }
  // 兜底：五只甲互不相同、没有「改一点」的余地时，把最后一只整只并进邻居，保证 ≤4 组
  const seen = {};
  design.forEach((d) => (seen[key(d)] = 1));
  if (Object.keys(seen).length > 4) {
    design[4].color = design[3].color;
    design[4].finish = design[3].finish;
    design[4].decor = design[3].decor;
  }
  return design;
}

function randomOrder(level) {
  const orderNo = level + 1;
  const t = tierAt(orderNo);
  const pool = orderPool(level, t.cap);
  const base = pick(pool);
  const design = Array.from({ length: 5 }, () => cell(base.id, "solid"));

  // 第二、三支色：无名指、食指（两只换色甲不相邻，不会被看成一块渐变）
  if (t.colors >= 2) design[3].color = pickAccent(pool, base, t.near).id;
  if (t.colors >= 3) design[1].color = pickAccent(pool, base, t.near * 0.6, [design[3].color]).id;

  // 样式：主样式给拇/中/小，第二样式给食/无名，第三种再拆小指
  const fpool = ["solid", "french", "ombre"];
  if (level >= 3) fpool.push("glitter");
  const f1 = pick(fpool);
  const f2 = t.finishes >= 2 ? pick(fpool.filter((f) => f !== f1)) : f1;
  const f3 = t.finishes >= 3 ? pick(fpool.filter((f) => f !== f1 && f !== f2)) : f1;
  [0, 2, 4].forEach((i) => (design[i].finish = f1));
  [1, 3].forEach((i) => (design[i].finish = f2));
  if (t.finishes >= 3) design[4].finish = f3;

  // 装饰：无名指 → 拇指 → 食指 → 小指，种类数按档位
  const famsAll = ["crystal", "pearl", "flower", "gold"];
  const useFams = [];
  while (useFams.length < t.fams && useFams.length < famsAll.length) {
    const f = pick(famsAll.filter((x) => !useFams.includes(x)));
    if (f) useFams.push(f); else break;
  }
  [3, 0, 1, 4].slice(0, t.decorNails).forEach((i, k) => { design[i].decor = useFams[k % useFams.length]; });

  normalizeDesign(design);
  return { name: pickCustomer(orderNo), design };
}

/* 每日限定：当天第一单，复杂度 +1、可用特殊色、台词按日期种子取（§7.1） */
function makeDaily(orderNo) {
  const seed = daySeed(todayStr());
  const o = randomOrder(orderNo - 1);
  o.kind = "daily";
  const targets = [0, 1, 2, 4];
  if (o.design.filter((d) => d.decor !== "none").length < 4) {
    const tgt = targets.find((i) => o.design[i].decor === "none");
    if (tgt !== undefined) o.design[tgt].decor = pick(["crystal", "pearl", "flower", "gold"]);
  }
  if (seed % 2 === 0) {
    // 特殊色也只在买了之后才可能出现
    const sp = SPECIALS.filter((c) => c.id !== "ivory" && save.specials.indexOf(c.id) >= 0);
    if (sp.length) o.design[4].color = pick(sp).id;
  }
  o.name = DAILY_NAMES[seed % DAILY_NAMES.length];
  o.line = DAILY_LINES[seed % DAILY_LINES.length];
  normalizeDesign(o.design);
  return o;
}

function makeOrder(level) {
  const orderNo = level + 1;
  let o;
  if (level < ORDER_SCRIPTS.length) o = ORDER_SCRIPTS[level]();
  else if (orderNo > 10 && save.lastDaily !== todayStr()) o = makeDaily(orderNo);
  else o = randomOrder(level);

  // 常客回头：每第 5 单，5 单前那位（§7.2）
  if (o.kind !== "daily" && orderNo >= 15 && orderNo % 5 === 0 && save.lastOrders.length >= 5) {
    const prev = save.lastOrders[4];
    if (prev && prev.name) {
      o.kind = "regular";
      o.name = prev.name;
      o.line = prev.base ? "上次那个" + prev.base + "，我朋友看了也想要。" : "上次那个，我朋友看了也想要。";
    }
  }

  // 门槛单最优先：固定客人 + 固定台词
  const lm = LANDMARK[orderNo];
  if (lm) { o.name = lm.name; o.line = lm.line; o.kind = "landmark"; }

  o.text = describe(o.design);
  if (!o.line) o.line = CUSTOMER_LINES[o.name] || "";
  return o;
}

/* 订单正文：相同配置的甲合并成一句，逐组写清颜色 / 样式 / 装饰 */
const NUM_CN = { 1: "一", 3: "三" };
function decorPhrase(fam) {
  const n = DECOR_NEED[fam] || 1;
  return `${NUM_CN[n] || n}${DECOR_UNIT[fam] || "颗"}${DECOR_FAMILY_NAMES[fam]}`;
}
function describe(design) {
  const colorName = (id) => (COLOR_MAP[id] || {}).name || "未知色";
  const finishWord = { solid: "纯色", french: "法式", ombre: "渐变", glitter: "细闪" };
  const counts = {};
  design.forEach((d) => { counts[d.color] = (counts[d.color] || 0) + 1; });
  let base = design[0].color, bc = 0;
  Object.keys(counts).forEach((k) => { if (counts[k] > bc) { bc = counts[k]; base = k; } });

  const groups = [];
  const map = {};
  design.forEach((d, i) => {
    const k = `${d.color}|${d.finish}|${d.decor}`;
    if (!map[k]) { map[k] = Object.assign({ idx: [] }, d); groups.push(map[k]); }
    map[k].idx.push(i);
  });
  const finOrder = { french: 0, ombre: 1, glitter: 2, solid: 3 };
  groups.sort((a, b) => {
    const ab = a.color === base ? 0 : 1, bb = b.color === base ? 0 : 1;
    if (ab !== bb) return ab - bb;
    return (finOrder[a.finish] || 0) - (finOrder[b.finish] || 0);
  });

  const fingers = (arr) => arr.map((i) => FINGER_NAMES[i]).join("、");
  const parts = [];

  if (groups.length === 1 && groups[0].idx.length === 5) {
    const g = groups[0];
    parts.push(g.finish === "solid" ? "五只都涂纯色" : `五只都做${finishWord[g.finish]}`);
    if (g.decor !== "none") parts.push(`五只都配${decorPhrase(g.decor)}`);
  } else {
    groups.forEach((g) => {
      const f = fingers(g.idx);
      let s;
      if (g.color === base) {
        s = (g.finish === "solid" ? `${f}纯色` : `${f}做${finishWord[g.finish]}`);
        if (g.decor !== "none") s += `、配${decorPhrase(g.decor)}`;
      } else {
        s = `${f}换成${colorName(g.color)}`;
        if (g.finish !== "solid") s += `做${finishWord[g.finish]}`;
        if (g.decor !== "none") s += `，配${decorPhrase(g.decor)}`;
      }
      parts.push(s);
    });
  }
  return `底色${colorName(base)}，${parts.join("；")}。`;
}

/* ================= 流程 ================= */

function fmtMoney(n) { return Number(n || 0).toLocaleString("en-US"); }

/* ================= 花钱 ================= */
function paintMoney() {
  const m = $("#money");
  if (m) m.textContent = "¥" + fmtMoney(state.total);
  const w = $("#wallet");
  if (w) { w.textContent = "¥" + fmtMoney(state.total); w.title = "余额 ¥" + fmtMoney(state.total); }
  const b = $("#buy-balance");
  if (b) b.textContent = "¥" + fmtMoney(state.total);
}

function spend(price) {
  if (state.total < price) return false;
  state.total -= price;
  save.wallet = state.total;
  writeSave();
  paintMoney();
  return true;
}

let buyPending = null;
function askBuy(title, sub, price, onOk) {
  buyPending = { price, onOk };
  const t = $("#buy-title"), s = $("#buy-sub"), ok = $("#buy-ok");
  if (!t || !ok) { buyPending = null; return; } // 没有弹窗就别成交，绝不能绕过扣钱
  t.textContent = title;
  s.textContent = sub;
  paintMoney();
  const enough = state.total >= price;
  ok.disabled = !enough;
  ok.textContent = enough ? "买 · ¥" + fmtMoney(price) : "还差 ¥" + fmtMoney(price - state.total);
  $("#buy-mask").classList.remove("hidden");
}
function closeBuy() {
  buyPending = null;
  const m = $("#buy-mask");
  if (m) m.classList.add("hidden");
}
function initBuyUI() {
  const cancel = $("#buy-cancel"), ok = $("#buy-ok"), mask = $("#buy-mask");
  if (mask) mask.onclick = (e) => { if (e.target === mask) closeBuy(); };
  if (cancel) cancel.onclick = closeBuy;
  if (ok) ok.onclick = () => {
    const b = buyPending;
    if (!b || state.total < b.price) return;
    if (!spend(b.price)) return;
    closeBuy();
    b.onOk();
  };
  const su = $("#shop-up");
  if (su) su.onclick = () => tryUpgradeShop();
}

function famName(key) { const f = FAMILIES.find((x) => x.key === key); return f ? f.name : key; }

function buyFamily(key) {
  if (ownsFamily(key)) return;
  const price = familyPrice(key);
  askBuy("进货：买下「" + famName(key) + "」色系", "8 个色号一起上架，之后客人会点这个颜色",
    price, () => {
      save.colors.push(key);
      colorFam = key;
      writeSave();
      buildColorUI();
      syncTools();
    });
}
function buySpecial(id) {
  if (save.specials.indexOf(id) >= 0) return;
  const c = COLOR_MAP[id];
  const price = specialPrice(id);
  askBuy("进货：「" + c.name + "」", "特殊色，法式白边之外的少数几支",
    price, () => {
      save.specials.push(id);
      writeSave();
      renderSwatches();
      syncTools();
    });
}
function buyShape(id) {
  if (ownsShape(id)) return;
  const sh = SHAPE_MAP[id];
  const price = shapePrice(id);
  askBuy("进货：「" + sh.name + "」装饰", "一种形状，配任何已买的材质都能用",
    price, () => {
      save.shapes.push(id);
      writeSave();
      buildDecorUI();
      applyDecorUnlocks();
      syncTools();
    });
}
function buyVariant(id) {
  if (ownsVariant(id)) return;
  const v = VARIANT_MAP[id];
  const price = ECON.variantPrice;
  askBuy("进货：「" + v.name + "」材质", "所有已买的形状都能换成这个颜色",
    price, () => {
      save.variants.push(id);
      writeSave();
      buildDecorUI();
      applyDecorUnlocks();
      syncTools();
    });
}

/* 店面升级：单数够了才「可以」升，钱要另付 */
function tryUpgradeShop() {
  const t = shopTierNow();
  if (t >= 4) return;
  if (!canUpgradeShop()) {
    const need = SHOP_THRESHOLDS[t - 1] - state.level;
    toast("再接 " + need + " 单，就能把摊子升级成" + SHOP_NAMES[t] + "了");
    return;
  }
  const cost = nextShopCost();
  askBuy("装修升级：「" + SHOP_NAMES[t] + "」", "接满 " + fmtMoney(SHOP_THRESHOLDS[t - 1]) + " 单才有资格，装修另付 ¥" + fmtMoney(cost),
    cost, () => {
      save.shop = t + 1;
      save.upgradeSeen = Math.max(save.upgradeSeen, t + 1);
      save.pendingUpgrade = 0;
      writeSave();
      refreshHome();
      paintTopBar();
      playUpgrade(t + 1, () => { refreshHome(); show("home"); });
    });
}

let toastTimer = 0;
/* 进结算先收掉所有 toast，别压在结算文案上（QA D13） */
function hideToast() {
  clearTimeout(toastTimer);
  const el = $("#toast");
  if (el) el.classList.remove("on");
}
function toast(msg) {
  let el = $("#toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), 2200);
}

/* 顶栏第二行：等级胶囊 + 升级进度 + 还差几单（§8.1，高度 ≤22px） */
function paintTopBar() {
  const orders = state.level;
  const tier = shopTierNow();
  shopTier = tier;
  paintMoney();
  const pill = $("#tier-pill"), gap = $("#shop-gap"), prog = $("#shop-prog"), fill = $("#shop-fill");
  if (!pill) return;
  pill.textContent = SHOP_SHORT[tier - 1];
  document.body.dataset.shop = String(tier);
  if (tier >= 4) {
    const stars = Math.min(5, Math.max(1, Math.floor((orders - SHOP_THRESHOLDS[2]) / 50)));
    gap.textContent = "共 " + fmtMoney(orders) + " 单 · 口碑 " + "★".repeat(stars);
    prog.classList.add("hidden");
  } else {
    const start = tier === 1 ? 0 : SHOP_THRESHOLDS[tier - 2];
    const end = SHOP_THRESHOLDS[tier - 1];
    const p = Math.max(0, Math.min(1, (orders - start) / (end - start)));
    prog.classList.remove("hidden");
    if (fill) fill.style.width = (p * 100).toFixed(1) + "%";
    const left = end - orders;
    gap.textContent = left <= 0 ? "够格升级，回首页装修" : left === 1 ? "还差 1 单，门面看好了" : "还差 " + left + " 单";
  }
}

/* 装饰按「买没买」开，不按等级送；封层 / 拉线笔仍随店面等级走 */
function applyDecorUnlocks() {
  $$("#shape-row .dsh").forEach((el) => {
    el.classList.toggle("locked", !ownsShape(el.dataset.id));
  });
  $$("#variant-row .sw").forEach((el) => {
    el.classList.toggle("locked", !ownsVariant(el.dataset.id));
  });
  if (decorShape && !ownsShape(decorShape)) decorShape = null;
  if (!ownsVariant(decorVariant)) {
    const first = VARIANTS.find((v) => ownsVariant(v.id));
    decorVariant = first ? first.id : "white";
  }
  const note = $("#decor-lock-note");
  if (note) {
    const n = SHAPES.filter((s) => !ownsShape(s.id)).length + VARIANTS.filter((v) => !ownsVariant(v.id)).length;
    note.textContent = n ? "还有 " + n + " 种装饰没进货，点灰的就能买" : "";
  }
  // 封层（L2）/ 拉线笔（L3）随店面升级开放
  const tc = $("#topcoat");
  if (tc) tc.classList.toggle("hidden", shopTierNow() < 2);
  const lb = document.querySelector('#brush-row .chip[data-id="line"]');
  if (lb) lb.classList.toggle("hidden", shopTierNow() < 3);
}

function startOrder() {
  state.free = false;
  deliverLock = false;
  state.order = makeOrder(state.level);
  clearArt();
  decorShape = null;
  hintNail = -1;
  hintDiag = null;
  // 第 1–3 单默认开虚线圈，第 4 单起默认关；玩家手动开关过就按存档
  let savedHint = null;
  try { savedHint = localStorage.getItem("nail_hint_on"); } catch (e) {}
  hintOn = savedHint === null ? state.level < 3 : savedHint === "1";
  setBrush("mid");
  $("#order-card").classList.remove("hidden");
  $("#free-banner").classList.add("hidden");
  $("#deliver").classList.remove("hidden");
  $("#save").classList.add("hidden");
  $("#progress").textContent = "第 " + (state.level + 1) + " 单";
  $("#money").textContent = "¥" + fmtMoney(state.total);
  paintTopBar();
  applyDecorUnlocks();

  const name = state.order.name || CUSTOMERS[state.level % CUSTOMERS.length];
  $("#cust-name").textContent = name;
  const tag = $("#cust-tag");
  if (tag) {
    const kind = state.order.kind;
    tag.textContent = kind === "daily" ? "今日限定" : kind === "regular" ? "回头客" : "";
    tag.classList.toggle("hidden", !(kind === "daily" || kind === "regular"));
  }
  $("#cust-line").textContent = state.order.line || "";
  $("#order-text").textContent = state.order.text;
  drawAvatar($("#avatar"), name);

  lastAct = Date.now();
  show("play");
  renderRef();
  renderHand();
  ensureHandVisible();
  syncTools();
  refreshHints();
  syncHintChip();
  ensurePulse();
  armBackGuard();
  maybeCoach();
  // 窄屏上订单卡一高，手就被挤出首屏：先自动折起来（还能一键展开）
  // QA 320 P3：卡片高度要等中文换行和「她想要的样子」参考图排完才定型——进屏那一刻
  // 只有 ~200，稍后长到 264，手就整只掉到首屏下面。下一帧和 200ms 各再量两次，
  // 超线同样折起，折叠后按新的可用高度重排手，再把手滚进首屏。
  settleOrderFold();
  requestAnimationFrame(() => requestAnimationFrame(settleOrderFold));
  setTimeout(settleOrderFold, 200);
}

function settleOrderFold() {
  if (state.screen !== "play" || state.free || !state.order) return;
  const oc = $("#order-card");
  if (!oc) return;
  syncOrderFold();                       // 折叠条本身也占 44 高，先让它就位再量
  if (orderNarrow() && !document.body.classList.contains("order-folded") && (oc.offsetHeight > 215 || thumbBelowFold())) {
    document.body.classList.add("order-folded");
    syncOrderFold();
    renderHand();
  }
  if (document.body.classList.contains("order-folded")) ensureHandVisible();
}

/* 拇指甲下沿是否已经掉到首屏外（第一只常指，玩家一进来就要能涂） */
function thumbBelowFold() {
  const cv = $("#hand");
  if (!cv) return false;
  const b = cv.getBoundingClientRect();
  if (!b.width) return false;
  const scale = b.width / IMG_W;
  const n = NAILS[0];
  return b.top + (n.cy + n.h * 0.55) * scale > window.innerHeight - 6;
}

function startFree() {
  state.free = true;
  deliverLock = false;
  state.order = null;
  clearArt();
  decorShape = null;
  hintNail = -1;
  hintDiag = null;
  setBrush("mid");
  $("#order-card").classList.add("hidden");
  $("#free-banner").classList.remove("hidden");
  $("#deliver").classList.add("hidden");
  $("#save").classList.remove("hidden");
  $("#progress").textContent = "自由设计";
  $("#money").textContent = "¥" + fmtMoney(state.total);
  paintTopBar();
  applyDecorUnlocks();
  show("play");
  renderHand();
  ensureHandVisible();
  syncTools();
  refreshHints();
  syncHintChip();
}

/* ================= 打分：按真正涂到的甲面算 ================= */

let nailSamples = null;

/* 甲床底色（hand.png 压在纸色上），判色时把半透明涂料按肉眼看到的颜色还原 */
let handPixels = null;
function buildHandPixels() {
  const c = document.createElement("canvas");
  c.width = IMG_W; c.height = IMG_H;
  const x = c.getContext("2d");
  if (handReady) x.drawImage(HAND_IMG, 0, 0);
  else { x.fillStyle = "#f8d8c4"; x.fillRect(0, 0, IMG_W, IMG_H); }
  handPixels = x.getImageData(0, 0, IMG_W, IMG_H).data;
}

function buildSamples() {
  if (!maskReady) return;
  const c = document.createElement("canvas");
  c.width = IMG_W; c.height = IMG_H;
  const x = c.getContext("2d");
  x.drawImage(MASK_IMG, 0, 0);
  const d = x.getImageData(0, 0, IMG_W, IMG_H).data;

  nailSamples = NAILS.map(() => ({ items: [], total: 0, tip: 0, low: 0 }));
  for (let py = 0; py < IMG_H; py++) {
    for (let px = 0; px < IMG_W; px++) {
      const off = (py * IMG_W + px) * 4;
      if (d[off + 3] < 128) continue;
      let best = -1, bq = 1e9;
      for (let i = 0; i < NAILS.length; i++) {
        const q = localQ(NAILS[i], px + 0.5, py + 0.5);
        if (q < bq) { bq = q; best = i; }
      }
      if (best < 0) continue;
      const n = NAILS[best];
      const dx = px + 0.5 - n.cx, dy = py + 0.5 - n.cy;
      const cr = Math.cos(n.rot), sr = Math.sin(n.rot);
      const ly = -dx * sr + dy * cr;
      const zone = ly < -n.h * 0.16 ? 0 : (ly > n.h * 0.05 ? 2 : 1);
      const s = nailSamples[best];
      s.items.push({ off, zone });
      s.total++;
      if (zone === 0) s.tip++;
      if (zone === 2) s.low++;
    }
  }
}

function decorFam(x) {
  const sh = SHAPE_MAP[x.type];
  return sh ? sh.fam : x.type;
}
function countDecor(d, family) {
  return decors.filter((x) => x.d === d && decorFam(x) === family).length;
}
function nailDecorCount(d) {
  return decors.filter((x) => x.d === d).length;
}

/* 109 色里找最接近的那一支：涂料本身就是色板上的颜色，
   所以「对不对」就看甲面上占比最大的颜色是不是客人点的那一支，
   不再用宽容的色相区间（以前把玫瑰·柔判成玫瑰·雪，涂错也给满分）。 */
const PALETTE_RGB = COLORS.map((c) => {
  const { r, g, b } = hexToRgb(c.hex);
  return { id: c.id, hex: c.hex, r, g, b, hsl: rgb2hsl(r, g, b) };
});
const palCache = new Map();
function classifyColor(r, g, b) {
  const key = (r << 16) | (g << 8) | b;
  let v = palCache.get(key);
  if (v) return v;
  let best = PALETTE_RGB[0], bd = Infinity;
  for (let i = 0; i < PALETTE_RGB.length; i++) {
    const c = PALETTE_RGB[i];
    const dr = r - c.r, dg = g - c.g, db = b - c.b;
    const d = dr * dr * 2 + dg * dg * 4 + db * db * 3;
    if (d < bd) { bd = d; best = c; }
  }
  if (palCache.size > 30000) palCache.clear();
  palCache.set(key, best);
  return best;
}

/* 逐只指甲体检：颜色、样式、装饰各算 1 分，顺便给提示用 */
function diagnose() {
  const out = NAILS.map((n, i) => ({
    d: i, pts: 0, total: 0, covered: 0, base: 0, white: 0, tip: 0, tipWhite: 0, low: 0, lowBase: 0, tipLight: 0,
    dom: null, colorOk: false, finishOk: false, decorOk: false,
  }));
  if (!state.order || !nailSamples) return out;
  const data = actx.getImageData(0, 0, IMG_W, IMG_H).data;
  state.order.design.forEach((t, i) => {
    const g = out[i];
    const s = nailSamples[i];
    if (!s || !s.total) return;
    g.total = s.total; g.tip = s.tip; g.low = s.low;
    const tgt = PALETTE_RGB.find((c) => c.id === t.color) || PALETTE_RGB[0];
    const counts = {};
    const countsBody = {}; // 甲根 + 甲身（渐变的指尖本来就该更浅，不参与主体色判定）
    const tipIds = [];     // 指尖分类后的颜色，用来和「本甲主体色」比深浅
    s.items.forEach((it) => {
      const a = data[it.off + 3];
      if (a < 130) return;
      g.covered++;
      let r = data[it.off], gg = data[it.off + 1], b = data[it.off + 2];
      // 半透明（软边薄涂、擦淡的边）按肉眼看到的颜色判：涂上去的颜色会和甲床底色混
      if (a < 250 && handPixels) {
        const k = a / 255, hk = 1 - k;
        const ho = it.off;
        const ha = handPixels[ho + 3] / 255;
        const hr = handPixels[ho] * ha + 251 * (1 - ha);
        const hg = handPixels[ho + 1] * ha + 247 * (1 - ha);
        const hb = handPixels[ho + 2] * ha + 243 * (1 - ha);
        r = r * k + hr * hk;
        gg = gg * k + hg * hk;
        b = b * k + hb * hk;
      }
      const pc = classifyColor(Math.round(r), Math.round(gg), Math.round(b));
      counts[pc.id] = (counts[pc.id] || 0) + 1;
      if (it.zone !== 0) countsBody[pc.id] = (countsBody[pc.id] || 0) + 1;
      else tipIds.push(pc);
      if (pc.id === t.color) { g.base++; if (it.zone === 2) g.lowBase++; }
      if (pc.id === "ivory") { g.white++; if (it.zone === 0) g.tipWhite++; }
    });
    let dom = null, dc = 0;
    Object.keys(counts).forEach((k) => { if (counts[k] > dc) { dc = counts[k]; dom = k; } });
    let domBody = null, dcBody = 0;
    Object.keys(countsBody).forEach((k) => { if (countsBody[k] > dcBody) { dcBody = countsBody[k]; domBody = k; } });
    g.dom = t.finish === "ombre" ? (domBody || dom) : dom;
    // 渐变：指尖相对「本甲主体色」更浅多少（不和客人想要的目标色比，涂错了只看样式）
    const bodyRef = PALETTE_RGB.find((c) => c.id === (domBody || dom)) || tgt;
    const tipLightN = tipIds.filter((pc) => hueGap(pc.hsl.h, bodyRef.hsl.h) <= 26 && pc.hsl.l > bodyRef.hsl.l + 0.055).length;
    const rBase = g.base / g.total, rCov = g.covered / g.total;
    const rWhite = g.white / g.total;
    const rTipW = g.tipWhite / Math.max(1, g.tip);
    const rTipL = tipLightN / Math.max(1, g.tip);

    // 颜色：甲面上占得最多的必须是客人点的那一支色（渐变看甲根+甲身的主体色）
    const domForColor = t.finish === "ombre" ? (domBody || dom) : dom;
    g.colorOk = domForColor === t.color && rBase >= 0.40;

    // 样式：和颜色解耦，任何一种样式都不认识「颜色对不对」
    if (t.finish === "french") {
      // 指尖象牙白够了，甲面有底色涂满就行——底色是什么颜色由颜色分管
      g.finishOk = rTipW >= 0.30 && rCov >= 0.40;
    } else if (t.finish === "ombre") {
      g.finishOk = rCov >= 0.55 && rTipL >= 0.12;
    } else if (t.finish === "glitter") {
      g.finishOk = rCov >= 0.50 && stats[i].glitter >= 12;
    } else {
      // 纯色：只看涂满没涂满；颜色对不对由颜色分单独判，涂错色只扣一分
      g.finishOk = rCov >= 0.55 && rWhite <= 0.20;
    }

    // 装饰：不要装饰就得保持干净
    if (t.decor !== "none") {
      g.decorOk = countDecor(i, t.decor) >= DECOR_NEED[t.decor];
    } else {
      g.decorOk = nailDecorCount(i) === 0;
    }

    g.pts = (g.colorOk ? 1 : 0) + (g.finishOk ? 1 : 0) + (g.decorOk ? 1 : 0);
  });
  return out;
}

function score() {
  return diagnose().reduce((a, g) => a + g.pts, 0);
}

/* 交货幂等锁：连点两下只结算一次，下一单开始时才解开 */
let deliverLock = false;
function deliver() {
  if (deliverLock || state.screen !== "play" || !state.order) return;
  deliverLock = true;
  const diag = diagnose();
  const pts = diag.reduce((a, g) => a + g.pts, 0);
  const stars = pts >= 15 ? 3 : pts >= 11 ? 2 : pts >= 6 ? 1 : 0;
  const orderNo = state.level + 1;
  const tierBefore = shopTierNow(); // 这一单按店铺现在的等级结算
  const kind = state.order.kind || "normal";

  let money = TIER_MONEY[tierBefore - 1][stars];
  let bonusTag = "";
  if (kind === "daily") { money *= 2; bonusTag = "今日限定 +100%"; }
  else if (kind === "regular") { money = Math.round((money * 1.2) / 10) * 10; bonusTag = "回头客 +20%"; }
  state.total += money;
  save.wallet = state.total;

  const note = {
    3: "分毫不差。她把两只手翻来覆去看了三遍，拍照发了朋友圈。",
    2: "大体是那个意思，细节上还差一点。她笑着收下了。",
    1: "她看了看自己的手，说「还行」，就那样吧。",
    0: "她把手收回去，笑了笑：「没事，下次再说吧。」",
  }[stars];

  if (guideStep() === 2 && state.level === 0) setGuideStep(3);

  $("#stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("#res-money").textContent = "收入 ¥" + fmtMoney(money) + " · 余额 ¥" + fmtMoney(state.total);
  $("#res-note").textContent = note;
  const tagEl = $("#res-tag");
  if (tagEl) {
    tagEl.textContent = bonusTag;
    tagEl.classList.toggle("hidden", !bonusTag);
  }

  // 逐只指甲说清楚差在哪（一样的合并成一条），方便对照着看
  const groups = new Map();
  diag.forEach((g, i) => {
    if (g.pts >= 3) return;
    const t = state.order.design[i];
    const why = [];
    if (!g.colorOk) {
      const want = (COLOR_MAP[t.color] || {}).name || "";
      const painted = g.dom && COLOR_MAP[g.dom] ? COLOR_MAP[g.dom].name : "";
      if (g.dom === t.color) {
        // 颜色本来就对，只是没涂满：再说一遍同色等于没给反馈（QA D01）
        why.push(`颜色对了，但这只没涂满（涂到约 ${Math.round((g.base / Math.max(1, g.total)) * 100)}%）`);
      } else {
        why.push(painted ? `颜色涂成${painted}，她要${want}` : "颜色没涂");
      }
    }
    if (!g.finishOk && (g.colorOk || t.finish !== "solid")) why.push(`${FINISH_HINT[t.finish]}没做到`);
    if (!g.decorOk) why.push(t.decor === "none" ? "多加了装饰" : `装饰不够（要${DECOR_NEED[t.decor]}颗${DECOR_FAMILY_NAMES[t.decor]}）`);
    const key = why.join("；");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(FINGER_NAMES[i]);
  });
  const misses = [];
  groups.forEach((names, why) => {
    misses.push(`${names.length === 5 ? "五只甲" : names.join("、")}：${why}`);
  });
  $("#res-detail").textContent = misses.length ? "对照一下：" + misses.join("　") : "";

  // 累计单数 +1，订单索引同步；存档以 orders 为唯一真相
  state.level += 1;
  // 单数够了 = 「能升」；装修钱要回首页自己付
  const canUpNow = canUpgradeShop();
  if (canUpNow) {
    bonusTag = (bonusTag ? bonusTag + " · " : "") + "店面可以升级了";
    if (tagEl) {
      tagEl.textContent = bonusTag;
      tagEl.classList.remove("hidden");
    }
  }

  const baseName = (COLOR_MAP[state.order.design[0].color] || {}).name || "";
  save.lastOrders.unshift({ name: state.order.name, base: baseName });
  save.lastOrders.length = 5;
  if (kind === "daily") save.lastDaily = todayStr();
  save.regular[state.order.name] = (save.regular[state.order.name] || 0) + 1;
  writeSave();

  if (state.order.kind === "landmark") {
    const where = tierBefore === 1 ? "摊上" : tierBefore === 2 ? "店里" : "商场里";
    $("#res-kicker").textContent = `第 ${orderNo} 单 · 最后一位${where}的客人`;
    $("#next").textContent = "开门";
  } else {
    $("#res-kicker").textContent = `第 ${orderNo} 单 · ${pts}/15 分`;
    $("#next").textContent = "下一位客人";
  }
  show("result");

  const rw = resHandWidth();
  drawPaintedHand($("#res-yours"), rw);
  drawHand($("#res-target"), state.order.design, { width: rw });
}

/* ================= 升级动画（§4） ================= */
/* 4.5 秒，Canvas 布景 + DOM 标题卡；四级静态层按《四级店面视觉规范 v1》预渲染，
   每帧只做位移 / 缩放 / 透明度，零图片、零 shadowBlur。 */

const UP_MS = 4500, UP_SKIP_AT = 800, UP_SKIP_TO = 3100;
const UP_GROUND_Y = 286;
const UP_INFO = {
  2: { old: 1, name: "路边美甲店铺", sub: "从今天起，不用再收摊了。", main: "#b9764f", bg: "#f7f1ea" },
  3: { old: 2, name: "商场美甲商铺", sub: "有人专程来商场找你做手。", main: "#8f7bb5", bg: "#f4f2f6" },
  4: { old: 3, name: "指尖工作室", sub: "门口挂的是你自己的名字。", main: "#b08a4f", bg: "#f6f2ec" },
};
let upInstant = false;   // 自动化模拟用：true 时直接记为已播
let upAnim = null;
let upCount = 0;

function upRR(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.lineTo(x + w - q, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + q);
  ctx.lineTo(x + w, y + h - q);
  ctx.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  ctx.lineTo(x + q, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - q);
  ctx.lineTo(x, y + q);
  ctx.quadraticCurveTo(x, y, x + q, y);
  ctx.closePath();
}
function upEaseInOutQuad(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function upEaseOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function upEaseOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }

/* 每级墙体顶线 / 门洞位置 / 地面色（§2 数值，逻辑 320×360，地面线 y=286） */
function upBodyTop(tier) { return tier === 2 ? 28 : tier === 3 ? 38 : 22; }
function upGround(tier) { return tier === 3 ? "#d9d3e2" : tier === 4 ? "#eadfd1" : tier === 2 ? "#e8dccd" : "#f3ead9"; }
function upDoorRect(tier) {
  if (tier === 3) return { x: 240, y: 38, w: 48, h: 248 };
  if (tier === 4) return { x: 136, y: 104, w: 48, h: 182 };
  return { x: 136, y: 168, w: 74, h: 118 };
}

/* 小工具：混色 / 软阴影 / 甲油瓶 / 绿植 / 吊灯 / 小猫 / 人影 */
function upParseHex(h) {
  h = h.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function upMix(a, b, t) {
  const A = upParseHex(a), B = upParseHex(b);
  return "#" + A.map((v, i) => {
    const c = Math.round(v + (B[i] - v) * t);
    return ("0" + c.toString(16)).slice(-2);
  }).join("");
}
function upShadow(ctx, cx, cy, rx, ry, a) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, "rgba(52,36,26," + a + ")");
  g.addColorStop(1, "rgba(52,36,26,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
const UP_BOTTLES = ["#b0566a", "#c98fb5", "#8fae9a", "#d9a05e", "#7f8bb5", "#b9764f", "#b9776a"];
function upBottle(ctx, x, base, w, h, col) {
  const capH = Math.max(3, h * 0.3);
  ctx.fillStyle = upMix(col, "#ffffff", 0.42);
  upRR(ctx, x, base - h + capH, w, h - capH, 1.2); ctx.fill();
  ctx.fillStyle = upMix(col, "#1c1815", 0.62);
  upRR(ctx, x + w * 0.22, base - h, w * 0.56, capH + 1, 0.8); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.fillRect(x + 1.4, base - h + capH + 1.5, 1.2, Math.max(2, h - capH - 3));
}
function upCat(ctx, x, base, sc) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(sc, sc);
  ctx.fillStyle = "#7a543c";
  ctx.beginPath(); ctx.ellipse(0, -13, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-1, -28, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-7, -32); ctx.lineTo(-6, -40); ctx.lineTo(-1, -34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(2, -34); ctx.lineTo(5, -41); ctx.lineTo(7, -31); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7a543c"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(8, -6); ctx.quadraticCurveTo(21, 0, 17, -13); ctx.stroke();
  ctx.restore();
}
function upPerson(ctx, x, base, sc) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(sc, sc);
  ctx.fillStyle = "rgba(107,74,54,.28)";
  ctx.beginPath(); ctx.arc(0, -27, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.quadraticCurveTo(-10, -20, 0, -21);
  ctx.quadraticCurveTo(10, -20, 9, 0);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
function upPlant(ctx, cx, base, h, potCol) {
  const potH = h * 0.26, potTop = base - potH, potW = h * 0.30;
  ctx.fillStyle = potCol;
  ctx.beginPath();
  ctx.moveTo(cx - potW / 2, potTop);
  ctx.lineTo(cx + potW / 2, potTop);
  ctx.lineTo(cx + potW * 0.36, base);
  ctx.lineTo(cx - potW * 0.36, base);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.22)";
  ctx.fillRect(cx - potW / 2, potTop, potW * 0.28, potH * 0.8);
  ctx.fillStyle = "#5a4634";
  ctx.fillRect(cx - potW / 2, potTop - 1.5, potW, 2.4);
  const cols = ["#6f8f63", "#7f9e74", "#8fae7f", "#5f7f55"];
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) / 4;
    const tipX = cx + a * h * 0.34;
    const tipY = potTop - h * 0.70 * (1 - Math.abs(a) * 0.30);
    ctx.fillStyle = cols[i % 4];
    ctx.beginPath();
    ctx.moveTo(cx + a * h * 0.05, potTop);
    ctx.quadraticCurveTo(cx + a * h * 0.20, potTop - h * 0.36, tipX, tipY);
    ctx.quadraticCurveTo(cx + a * h * 0.06, potTop - h * 0.30, cx + a * h * 0.02, potTop);
    ctx.closePath(); ctx.fill();
  }
}
function upLamp(ctx, x, cordTop, shadeY, color, glowA) {
  if (glowA) {
    const g = ctx.createRadialGradient(x, shadeY + 13, 2, x, shadeY + 13, 26);
    g.addColorStop(0, "rgba(255,217,160," + glowA + ")");
    g.addColorStop(1, "rgba(255,217,160,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, shadeY + 13, 26, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(74,65,89,.5)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, cordTop); ctx.lineTo(x, shadeY); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 11, shadeY + 10);
  ctx.lineTo(x - 4, shadeY);
  ctx.lineTo(x + 4, shadeY);
  ctx.lineTo(x + 11, shadeY + 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.22)";
  ctx.fillRect(x - 7, shadeY + 3, 14, 1.6);
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath(); ctx.arc(x, shadeY + 11, 2.6, 0, Math.PI * 2); ctx.fill();
}

/* 遮阳棚：L1 条纹棚满宽；L2 固定棚，动画时按 frac 撑开（§2.1 / §2.2） */
function upAwning(ctx, tier, frac) {
  let x0, x1, top, bot, main, cream, rail;
  if (tier === 1) {
    x0 = 24; x1 = 296; top = 44; bot = 78;
    main = "#b0566a"; cream = "#fbf2ec"; rail = "#8e3f52";
  } else {
    x0 = 34; x1 = 218; top = 132; bot = 160;
    main = "#c6865c"; cream = "#f2e0cb"; rail = "#8e5535";
  }
  const cx = (x0 + x1) / 2, full = x1 - x0;
  const w = full * Math.max(0.2, Math.min(1.12, frac));
  const ax = cx - w / 2;
  const sw = w / 6, sc = sw / 4;
  ctx.fillStyle = rail;
  ctx.fillRect(ax - 2, top - 4, w + 4, 4);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? cream : main;
    ctx.fillRect(ax + i * sw, top, sw + 0.6, bot - top);
    ctx.beginPath(); ctx.arc(ax + i * sw + sw * 0.25, bot, sc, 0, Math.PI); ctx.fill();
    ctx.beginPath(); ctx.arc(ax + i * sw + sw * 0.75, bot, sc, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = "rgba(52,36,26,.18)";
  ctx.fillRect(ax, top, w, 5);
  ctx.fillStyle = "rgba(52,36,26,.12)";
  ctx.fillRect(ax, bot + sc - 1, w, 5);
}

/* 门叶：L2 木框暖玻璃、L3 深框玻璃、L4 黄铜框暖玻璃 */
function upDoorLeaf(ctx, tier, w, h) {
  const frame = tier === 2 ? "#6b4a36" : tier === 3 ? "#4a4159" : "#b08a4f";
  const fw = tier === 2 ? 6 : tier === 3 ? 3 : 4;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#fff0d6");
  g.addColorStop(1, "#ffd79c");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath(); ctx.rect(fw, fw, w - fw * 2, h - fw * 2); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,.30)";
  ctx.beginPath();
  ctx.moveTo(w * 0.18, 0); ctx.lineTo(w * 0.34, 0);
  ctx.lineTo(w * 0.06, h); ctx.lineTo(-w * 0.10, h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.16)";
  ctx.beginPath();
  ctx.moveTo(w * 0.46, 0); ctx.lineTo(w * 0.54, 0);
  ctx.lineTo(w * 0.26, h); ctx.lineTo(w * 0.18, h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = frame; ctx.lineWidth = fw;
  ctx.strokeRect(fw / 2, fw / 2, w - fw, h - fw);
  const bar = tier === 2 ? h * 0.44 : tier === 3 ? h * 0.645 : h * 0.505;
  ctx.fillStyle = frame;
  ctx.fillRect(fw, bar - fw / 2, w - fw * 2, fw);
  ctx.fillStyle = "#b08a4f";
  if (tier === 3) ctx.fillRect(4, h * 0.60, 3, 16);
  else if (tier === 4) ctx.fillRect(w - 9, h * 0.44, 3.5, 14);
  else ctx.fillRect(w - 15, h * 0.50, 5, 7);
}

/* ---- L1 美甲摊位 ---- */
function upScene1(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, UP_GROUND_Y);
  g.addColorStop(0, "#f8f1e6");
  g.addColorStop(1, "#efe1d1");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 320, UP_GROUND_Y);

  ctx.fillStyle = "#f3ead9"; ctx.fillRect(0, UP_GROUND_Y, 320, 360 - UP_GROUND_Y);
  ctx.strokeStyle = "#e3d3bd"; ctx.lineWidth = 1;
  [[64, 286, 4, 360], [150, 286, 132, 360], [236, 286, 268, 360], [300, 286, 352, 360]].forEach((p) => {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.stroke();
  });
  ctx.strokeStyle = "rgba(227,211,189,.7)";
  ctx.beginPath(); ctx.moveTo(0, 318.5); ctx.lineTo(320, 318.5); ctx.stroke();

  /* 老巷墙：檐口 + 落水管 */
  ctx.fillStyle = "#e9d8c2"; ctx.fillRect(0, 16, 320, 4);
  ctx.fillStyle = "#f6ecdf"; ctx.fillRect(0, 20, 320, 3);
  ctx.fillStyle = "#e8d8c6"; ctx.fillRect(266, 24, 5, 262);
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(266, 24, 1.4, 262);

  upAwning(ctx, 1, 1);
  const sh = ctx.createLinearGradient(0, 78, 0, 100);
  sh.addColorStop(0, "rgba(52,36,26,.10)");
  sh.addColorStop(1, "rgba(52,36,26,0)");
  ctx.fillStyle = sh; ctx.fillRect(24, 78, 272, 22);

  /* 折叠木屏 + 圆镜 + 色卡 */
  ctx.fillStyle = "#d3a884"; ctx.fillRect(100, 92, 126, 108);
  ctx.fillStyle = "rgba(107,74,54,.10)";
  for (let y = 98; y < 200; y += 6) ctx.fillRect(100, y, 126, 1);
  ctx.fillStyle = "#b98a64";
  [100, 131.5, 163, 194.5, 226].forEach((x) => { ctx.fillRect(x, 92, 4, 108); });

  ctx.fillStyle = "#b0566a";
  ctx.beginPath(); ctx.arc(134, 132, 21.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fdf4ee";
  ctx.beginPath(); ctx.arc(134, 132, 18.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.beginPath();
  ctx.moveTo(126, 120); ctx.lineTo(132, 118); ctx.lineTo(145, 140); ctx.lineTo(139, 142);
  ctx.closePath(); ctx.fill();

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const x = 166 + c * 14, y = 106 + r * 24;
      ctx.fillStyle = "#fffdf8"; ctx.fillRect(x - 1, y - 1, 12, 18);
      ctx.fillStyle = UP_BOTTLES[(r * 4 + c) % 6];
      ctx.fillRect(x, y, 10, 16);
    }
  }

  /* 工作台 + 桌布 */
  upShadow(ctx, 160, 283, 138, 6, 0.10);
  ctx.fillStyle = "#f8ede2"; ctx.fillRect(28, 203, 264, 79);
  ctx.fillStyle = "#edd2d4";
  for (let x = 40; x < 292; x += 24) ctx.fillRect(x, 203, 10, 72);
  ctx.fillStyle = "#f2ded8"; ctx.fillRect(28, 275, 264, 7);
  ctx.fillStyle = "#d2ab86"; ctx.fillRect(28, 196, 264, 7);
  ctx.fillStyle = "#e6c8a8"; ctx.fillRect(28, 196, 264, 2);

  for (let i = 0; i < 7; i++) upBottle(ctx, 136 + i * 11, 196, 7, 16, UP_BOTTLES[i % 6]);

  ctx.fillStyle = "#f7e9ea"; upRR(ctx, 204, 184, 32, 12, 6); ctx.fill();
  ctx.fillStyle = "rgba(176,86,106,.18)"; upRR(ctx, 204, 190, 32, 6, 3); ctx.fill();

  ctx.strokeStyle = "#b98a64"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
  [[250, 183], [255, 183], [260, 183]].forEach((p, i) => {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + (i - 1) * 3, 167); ctx.stroke();
  });
  ctx.fillStyle = "#efe4d5"; upRR(ctx, 246, 182, 18, 14, 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(247, 184, 3, 11);

  /* 塑料凳 / 木箱 + 4 瓶 / 手写纸板 */
  upShadow(ctx, 220, 286, 22, 5, 0.16);
  ctx.fillStyle = "#d98a92"; upRR(ctx, 205, 238, 30, 8, 4); ctx.fill();
  ctx.strokeStyle = "#c9787f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(210, 245); ctx.lineTo(207, 285); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(230, 245); ctx.lineTo(233, 285); ctx.stroke();

  upShadow(ctx, 74, 286, 26, 5, 0.16);
  ctx.fillStyle = "#cfae86"; ctx.fillRect(54, 252, 40, 34);
  ctx.fillStyle = "#dcc09c"; ctx.fillRect(52, 250, 44, 4);
  ctx.fillStyle = "rgba(107,74,54,.18)";
  ctx.fillRect(54, 266, 40, 1.5); ctx.fillRect(54, 278, 40, 1.5);
  for (let i = 0; i < 4; i++) upBottle(ctx, 58 + i * 10, 250, 6, 14, UP_BOTTLES[(i + 2) % 6]);

  ctx.save();
  ctx.translate(52, 172);
  ctx.rotate(-5 * Math.PI / 180);
  ctx.fillStyle = "rgba(52,36,26,.14)"; upRR(ctx, -16, -22, 38, 48, 2); ctx.fill();
  ctx.fillStyle = "#ecdbc6"; upRR(ctx, -18, -24, 36, 48, 2); ctx.fill();
  ctx.strokeStyle = "#d8c3a6"; ctx.lineWidth = 1; upRR(ctx, -17, -23, 34, 46, 1.5); ctx.stroke();
  ctx.fillStyle = "#4a3b30";
  ctx.font = '600 20px "Songti SC","Noto Serif SC",serif';
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("美", 0, -10);
  ctx.fillText("甲", 0, 12);
  ctx.restore();

  upLamp(ctx, 282, 80, 104, "#d9c49a", 0.30);
  upShadow(ctx, 296, 286, 16, 4, 0.14);
  upPlant(ctx, 296, 286, 44, "#c47a55");
}

/* ---- L2 路边美甲店铺 ---- */
function upScene2(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, UP_GROUND_Y);
  g.addColorStop(0, "#fdf8f2");
  g.addColorStop(1, "#f2e7da");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 320, UP_GROUND_Y);

  ctx.fillStyle = "#e8dccd"; ctx.fillRect(0, 286, 320, 74);
  ctx.strokeStyle = "#dbcdb9"; ctx.lineWidth = 1;
  [[40, 286, 18, 360], [150, 286, 140, 360], [260, 286, 282, 360]].forEach((p) => {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.stroke();
  });
  ctx.beginPath(); ctx.moveTo(0, 320.5); ctx.lineTo(320, 320.5); ctx.stroke();

  /* 砖墙 */
  ctx.fillStyle = "#b9764f"; ctx.fillRect(26, 28, 268, 258);
  ctx.strokeStyle = "rgba(207,150,114,.55)"; ctx.lineWidth = 1;
  for (let y = 28; y <= 286; y += 11) {
    ctx.beginPath(); ctx.moveTo(26, y + 0.5); ctx.lineTo(294, y + 0.5); ctx.stroke();
  }
  for (let y = 28, r = 0; y < 286; y += 11, r++) {
    const off = (r % 2) ? 11.5 : 0;
    for (let x = 26 + off; x < 294; x += 23) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, y); ctx.lineTo(x + 0.5, Math.min(y + 11, 286)); ctx.stroke();
    }
  }
  /* 檐口 */
  ctx.fillStyle = "#8e5535"; ctx.fillRect(21, 20, 278, 5);
  ctx.fillStyle = "#a3663f"; ctx.fillRect(21, 25, 278, 4);
  ctx.fillStyle = "rgba(255,255,255,.20)"; ctx.fillRect(21, 20, 278, 1.2);

  /* 橱窗 */
  const wx = 44, wy = 168, ww = 78, wh = 76;
  ctx.fillStyle = "#6b4a36"; ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
  const wg = ctx.createLinearGradient(0, wy, 0, wy + wh);
  wg.addColorStop(0, "#fff2da");
  wg.addColorStop(1, "#ffd79c");
  ctx.fillStyle = wg; ctx.fillRect(wx, wy, ww, wh);
  ctx.save();
  ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,.30)";
  ctx.beginPath();
  ctx.moveTo(wx + 16, wy); ctx.lineTo(wx + 30, wy);
  ctx.lineTo(wx + 4, wy + wh); ctx.lineTo(wx - 10, wy + wh);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#6b4a36"; ctx.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
  for (let i = 0; i < 5; i++) upBottle(ctx, wx + 8 + i * 14, wy + wh - 3, 8, 17, UP_BOTTLES[(i + 1) % 6]);
  upCat(ctx, 100, wy + wh - 2, 0.95);
  ctx.fillStyle = "#c98f6c"; ctx.fillRect(wx - 8, wy + wh + 6, ww + 16, 6);
  ctx.fillStyle = "rgba(60,40,30,.16)"; ctx.fillRect(wx - 8, wy + wh + 12, ww + 16, 2);

  /* 门：木框暖玻璃 + 「营业中」 */
  const d = upDoorRect(2);
  ctx.fillStyle = "#6b4a36"; ctx.fillRect(d.x - 6, d.y - 6, d.w + 12, d.h + 6);
  ctx.save(); ctx.translate(d.x, d.y); upDoorLeaf(ctx, 2, d.w, d.h); ctx.restore();
  ctx.fillStyle = "#fdf6ea"; upRR(ctx, 142, 176, 32, 13, 6); ctx.fill();
  ctx.fillStyle = "#a9574a";
  ctx.font = '600 7.2px "Hiragino Sans GB","PingFang SC",sans-serif';
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("营业中", 158, 183);

  /* 挑出吊牌的横臂与吊杆（牌面由 upSign 逐帧落下） */
  ctx.fillStyle = "#7c573f"; ctx.fillRect(192, 90, 104, 4);
  ctx.fillStyle = "#6b4a36"; ctx.fillRect(199, 94, 2, 8); ctx.fillRect(290, 94, 2, 8);
  ctx.fillStyle = "rgba(52,36,26,.10)"; ctx.fillRect(192, 94, 104, 5);

  upShadow(ctx, 240, 286, 18, 4, 0.16);
  upPlant(ctx, 240, 286, 62, "#c47a55");

  /* 门内暖光洒地 + 墙根接触阴影 */
  const dg = ctx.createLinearGradient(0, 286, 0, 332);
  dg.addColorStop(0, "rgba(255,214,150,.42)");
  dg.addColorStop(1, "rgba(255,214,150,0)");
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.moveTo(d.x + 8, 286); ctx.lineTo(d.x + d.w - 8, 286);
  ctx.lineTo(d.x + d.w + 30, 332); ctx.lineTo(d.x - 30, 332);
  ctx.closePath(); ctx.fill();
  const cs = ctx.createLinearGradient(0, 286, 0, 294);
  cs.addColorStop(0, "rgba(52,36,26,.18)");
  cs.addColorStop(1, "rgba(52,36,26,0)");
  ctx.fillStyle = cs; ctx.fillRect(26, 286, 268, 8);
}

/* ---- L3 商场美甲商铺 ---- */
function upScene3(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, UP_GROUND_Y);
  g.addColorStop(0, "#faf8fd");
  g.addColorStop(1, "#e9e4f0");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 320, UP_GROUND_Y);

  /* 商场吊顶 + 灯槽 */
  const cg = ctx.createLinearGradient(0, 0, 0, 38);
  cg.addColorStop(0, "#d9d3e3");
  cg.addColorStop(1, "#c6bfd3");
  ctx.fillStyle = cg; ctx.fillRect(0, 0, 320, 38);
  [54, 160, 266].forEach((x) => {
    const lg = ctx.createLinearGradient(0, 38, 0, 130);
    lg.addColorStop(0, "rgba(255,255,255,.30)");
    lg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(x - 8, 20); ctx.lineTo(x + 8, 20);
    ctx.lineTo(x + 26, 130); ctx.lineTo(x - 26, 130);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fffdfa"; upRR(ctx, x - 10, 7, 20, 4, 2); ctx.fill();
  });

  /* 左右邻店（压暗，用来把本店衬亮） */
  ctx.fillStyle = "#544d64"; ctx.fillRect(0, 38, 26, 248); ctx.fillRect(294, 38, 26, 248);
  ctx.fillStyle = "#3f3950"; ctx.fillRect(5, 66, 16, 200); ctx.fillRect(299, 66, 16, 200);
  ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(14, 70, 2, 190); ctx.fillRect(303, 70, 2, 190);

  /* 整面玻璃：外框 + 店内暖底 */
  ctx.fillStyle = "#4a4159"; ctx.fillRect(26, 38, 268, 248);
  const ig = ctx.createLinearGradient(0, 38, 0, 286);
  ig.addColorStop(0, "#fff8ec");
  ig.addColorStop(1, "#ffedd4");
  ctx.fillStyle = ig; ctx.fillRect(29, 41, 262, 242);

  /* 玫瑰主题墙 / 服务台 / 货架 / 吊灯 / 店内地面 */
  ctx.fillStyle = "#f4dde3"; ctx.fillRect(34, 112, 252, 84);
  ctx.fillStyle = "#e8c8d1"; ctx.fillRect(34, 192, 252, 4);

  ctx.fillStyle = "#c9a9a2";
  [124, 158, 190].forEach((y) => { ctx.fillRect(196, y, 56, 3); });
  for (let r = 0; r < 3; r++) {
    const y = 124 + r * 34;
    for (let i = 0; i < 4; i++) upBottle(ctx, 201 + i * 13, y - 2, 8, 15, UP_BOTTLES[(r + i) % 6]);
  }

  ctx.fillStyle = "#6a5a80"; ctx.fillRect(56, 192, 130, 22);
  ctx.fillStyle = "#564a6b"; ctx.fillRect(56, 211, 130, 3);
  ctx.fillStyle = "#fff6e8"; upRR(ctx, 54, 186, 134, 7, 3); ctx.fill();
  for (let i = 0; i < 5; i++) upBottle(ctx, 62 + i * 13, 186, 8, 16, UP_BOTTLES[i % 6]);

  ctx.fillStyle = "#f6e4c6"; ctx.fillRect(29, 214, 262, 69);
  ctx.strokeStyle = "rgba(180,150,110,.35)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(29, 250.5); ctx.lineTo(291, 250.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(130, 214); ctx.lineTo(118, 283); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(200, 214); ctx.lineTo(208, 283); ctx.stroke();

  upLamp(ctx, 96, 41, 96, "#4a4159", 0.42);
  upLamp(ctx, 168, 41, 96, "#4a4159", 0.42);

  /* 玻璃竖梃 + 反光 */
  ctx.fillStyle = "#4a4159"; ctx.fillRect(118, 41, 2, 242); ctx.fillRect(240, 41, 2, 242);
  ctx.save();
  ctx.beginPath(); ctx.rect(29, 41, 262, 242); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,.22)";
  ctx.beginPath();
  ctx.moveTo(60, 41); ctx.lineTo(84, 41); ctx.lineTo(30, 210); ctx.lineTo(6, 210);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.10)";
  ctx.beginPath();
  ctx.moveTo(150, 41); ctx.lineTo(160, 41); ctx.lineTo(110, 283); ctx.lineTo(100, 283);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  /* 玻璃门（含黄铜竖把手，§2.3） */
  const d = upDoorRect(3);
  ctx.save(); ctx.translate(d.x, d.y); upDoorLeaf(ctx, 3, d.w, d.h); ctx.restore();

  /* 走廊地面：冷灰 + 水磨石点 + 灯箱倒影 + 门内暖光 */
  ctx.fillStyle = "#d9d3e2"; ctx.fillRect(0, 286, 320, 74);
  const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 320, y = 286 + rnd() * 74, r = 0.3 + rnd() * 0.6;
    ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,.55)" : "rgba(120,110,130,.30)";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  const rf = ctx.createLinearGradient(0, 286, 0, 340);
  rf.addColorStop(0, "rgba(255,248,236,.55)");
  rf.addColorStop(1, "rgba(255,248,236,0)");
  ctx.fillStyle = rf; ctx.fillRect(26, 286, 268, 54);
  const sg = ctx.createLinearGradient(0, 286, 0, 326);
  sg.addColorStop(0, "rgba(255,214,150,.34)");
  sg.addColorStop(1, "rgba(255,214,150,0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(244, 286); ctx.lineTo(284, 286);
  ctx.lineTo(300, 326); ctx.lineTo(228, 326);
  ctx.closePath(); ctx.fill();
}

/* ---- L4 指尖工作室 ---- */
function upScene4(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, UP_GROUND_Y);
  g.addColorStop(0, "#fdf9f3");
  g.addColorStop(1, "#efe4d5");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 320, UP_GROUND_Y);

  /* 奶油石材门面 + 檐口 */
  ctx.fillStyle = "#f0e7db"; ctx.fillRect(30, 22, 260, 264);
  ctx.strokeStyle = "rgba(228,215,198,.9)"; ctx.lineWidth = 1;
  for (let y = 36; y < 286; y += 14) {
    ctx.beginPath(); ctx.moveTo(30, y + 0.5); ctx.lineTo(290, y + 0.5); ctx.stroke();
  }
  for (let y = 22, r = 0; y < 286; y += 14, r++) {
    const off = (r % 2) ? 18 : 0;
    for (let x = 30 + off; x < 290; x += 36) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, y); ctx.lineTo(x + 0.5, y + 14); ctx.stroke();
    }
  }
  ctx.fillStyle = "#e2d3c0"; ctx.fillRect(25, 14, 270, 5);
  ctx.fillStyle = "#f0e2d1"; ctx.fillRect(25, 19, 270, 3);
  ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(25, 14, 270, 1.2);

  /* 门面画框：左橱窗 / 门 / 右橱窗（黄铜框 + 暖玻璃） */
  const top = 104, bot = 283;
  ctx.fillStyle = "#b08a4f"; ctx.fillRect(44, top, 232, bot - top);
  const pane = (x0, x1) => {
    const pg = ctx.createLinearGradient(0, top, 0, bot);
    pg.addColorStop(0, "#ffefd2");
    pg.addColorStop(1, "#ffd79a");
    ctx.fillStyle = pg;
    ctx.fillRect(x0 + 3, top + 3, x1 - x0 - 6, bot - top - 6);
  };
  pane(44, 136);
  pane(184, 276);

  /* 左橱窗：服务台 + 客人剪影 + 小画 + 吊灯 */
  ctx.save();
  ctx.beginPath(); ctx.rect(47, 107, 86, 173); ctx.clip();
  ctx.fillStyle = "#c99a63"; ctx.fillRect(50, 210, 86, 22);
  ctx.fillStyle = "#d9ad7a"; ctx.fillRect(50, 210, 86, 4);
  upPerson(ctx, 84, 210, 1.0);
  ctx.fillStyle = "#fff8ea"; ctx.fillRect(102, 124, 18, 30);
  ctx.strokeStyle = "#b08a4f"; ctx.lineWidth = 1.5; ctx.strokeRect(102, 124, 18, 30);
  upLamp(ctx, 76, 104, 120, "#b08a4f", 0.40);
  ctx.fillStyle = "rgba(255,255,255,.28)";
  ctx.beginPath();
  ctx.moveTo(60, 104); ctx.lineTo(74, 104); ctx.lineTo(46, 283); ctx.lineTo(32, 283);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  /* 右橱窗：产品架三层，每层 4 瓶 + 吊灯 */
  ctx.save();
  ctx.beginPath(); ctx.rect(187, 107, 86, 173); ctx.clip();
  ctx.fillStyle = "rgba(227,198,158,.47)"; ctx.fillRect(190, 140, 80, 102);
  ctx.fillStyle = "#b08350";
  [150, 180, 210].forEach((y) => { ctx.fillRect(192, y, 76, 3); });
  for (let r = 0; r < 3; r++) {
    const y = 150 + r * 30;
    for (let i = 0; i < 4; i++) upBottle(ctx, 197 + i * 17, y - 2, 9, 17, UP_BOTTLES[(r * 2 + i) % 6]);
  }
  upLamp(ctx, 228, 104, 120, "#b08a4f", 0.40);
  ctx.fillStyle = "rgba(255,255,255,.28)";
  ctx.beginPath();
  ctx.moveTo(200, 104); ctx.lineTo(214, 104); ctx.lineTo(186, 283); ctx.lineTo(172, 283);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  /* 门：黄铜框暖玻璃（关着，2400ms 起打开） */
  const d = upDoorRect(4);
  ctx.save(); ctx.translate(d.x, d.y); upDoorLeaf(ctx, 4, d.w, d.h); ctx.restore();

  /* 门面左右高绿植（左高右矮，破对称） */
  upShadow(ctx, 42, 286, 20, 5, 0.18);
  upPlant(ctx, 42, 286, 94, "#8a6a37");
  upShadow(ctx, 278, 286, 18, 4, 0.18);
  upPlant(ctx, 278, 286, 78, "#8a6a37");

  /* 石板地面 + 门内暖光 + 墙根接触阴影 */
  ctx.fillStyle = "#eadfd1"; ctx.fillRect(0, 286, 320, 74);
  ctx.strokeStyle = "#ded0bd"; ctx.lineWidth = 1;
  [[30, 286, 10, 360], [120, 286, 108, 360], [210, 286, 222, 360], [300, 286, 330, 360]].forEach((p) => {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.stroke();
  });
  ctx.beginPath(); ctx.moveTo(0, 322.5); ctx.lineTo(320, 322.5); ctx.stroke();
  const sg = ctx.createLinearGradient(0, 286, 0, 318);
  sg.addColorStop(0, "rgba(255,214,150,.42)");
  sg.addColorStop(1, "rgba(255,214,150,0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(140, 286); ctx.lineTo(180, 286);
  ctx.lineTo(210, 318); ctx.lineTo(110, 318);
  ctx.closePath(); ctx.fill();
  const cs = ctx.createLinearGradient(0, 283, 0, 292);
  cs.addColorStop(0, "rgba(52,36,26,.16)");
  cs.addColorStop(1, "rgba(52,36,26,0)");
  ctx.fillStyle = cs; ctx.fillRect(30, 283, 260, 9);
}

/* 招牌：L2 深木吊牌 / L3 背光灯箱 / L4 黄铜阴刻牌（逐字出现） */
function upSignText(tier) {
  return tier === 2 ? "指尖小铺" : tier === 3 ? "指尖小铺 · 商场店" : "指尖工作室";
}
function upSign(ctx, tier, shown, glow) {
  const text = upSignText(tier);
  const chars = Array.from(text);
  const meta = tier === 2
    ? { cx: 244, cy: 119, step: 22.5, color: "#f7efe4" }
    : tier === 3
      ? { cx: 160, cy: 61, step: 21.5, color: "#4a4159" }
      : { cx: 160, cy: 63, step: 26, color: "#463519" };

  if (tier === 2) {
    ctx.fillStyle = "rgba(52,36,26,.18)"; upRR(ctx, 197, 106, 100, 33, 4); ctx.fill();
    ctx.fillStyle = "#5a3f30"; upRR(ctx, 194, 102, 100, 34, 4); ctx.fill();
    ctx.fillStyle = "#7c573f"; ctx.fillRect(196, 103, 96, 2);
    ctx.fillStyle = "#422d21"; ctx.fillRect(196, 134.5, 96, 1.5);
  } else if (tier === 3) {
    if (glow > 0) {
      const g = ctx.createRadialGradient(160, 61, 10, 160, 61, 170);
      g.addColorStop(0, "rgba(255,250,238," + (0.46 * glow).toFixed(3) + ")");
      g.addColorStop(1, "rgba(255,250,238,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(160, 61, 170, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(52,36,26,.14)"; upRR(ctx, 46, 47, 232, 34, 3); ctx.fill();
    ctx.fillStyle = "#fffaf2"; ctx.fillRect(44, 44, 232, 34);
    ctx.strokeStyle = "#4a4159"; ctx.lineWidth = 1; ctx.strokeRect(44.5, 44.5, 231, 33);
  } else {
    const bg = ctx.createLinearGradient(0, 44, 0, 82);
    bg.addColorStop(0, "#c49a5c");
    bg.addColorStop(1, "#9e7a3f");
    ctx.fillStyle = "rgba(52,36,26,.18)"; ctx.fillRect(98, 47, 124, 38);
    ctx.fillStyle = bg; ctx.fillRect(96, 44, 128, 38);
    ctx.fillStyle = "#d3b17a"; ctx.fillRect(96, 44, 128, 2);
    ctx.fillStyle = "#8a6a37"; ctx.fillRect(96, 80, 128, 2);
    ctx.fillStyle = "#d3b17a";
    [[106, 54], [214, 54], [106, 72], [214, 72]].forEach((p) => {
      ctx.beginPath(); ctx.arc(p[0], p[1], 1.1, 0, Math.PI * 2); ctx.fill();
    });
  }

  const total = chars.length;
  const n = Math.max(0, Math.min(total, shown));
  const startX = meta.cx - ((total - 1) * meta.step) / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '600 20px "Songti SC","Noto Serif SC",serif';
  for (let i = 0; i < n; i++) {
    const x = startX + i * meta.step;
    if (tier === 4) {
      ctx.fillStyle = "#d3b17a"; ctx.fillText(chars[i], x + 0.8, meta.cy + 0.9);
      ctx.fillStyle = "#463519"; ctx.fillText(chars[i], x, meta.cy);
    } else {
      ctx.fillStyle = meta.color; ctx.fillText(chars[i], x, meta.cy);
    }
  }
}

/* 离屏静态层：320×360 逻辑，按 S 倍超采样；招牌 / L2 遮阳棚可按需排除 */
function upLayer(tier, opts, S) {
  S = S || 2;
  const c = document.createElement("canvas");
  c.width = 320 * S;
  c.height = 360 * S;
  const ctx = c.getContext("2d");
  ctx.scale(S, S);
  const o = Object.assign({ sign: true, door: true, awning: true }, opts || {});
  if (tier === 1) upScene1(ctx);
  else if (tier === 2) { upScene2(ctx); if (o.awning) upAwning(ctx, 2, 1); }
  else if (tier === 3) upScene3(ctx);
  else upScene4(ctx);
  if (o.sign && tier >= 2) upSign(ctx, tier, upSignText(tier).length, 0);
  return c;
}

function upSilhouette(ctx, x, baseY, h) {
  ctx.fillStyle = "rgba(90,70,60,.35)";
  ctx.beginPath(); ctx.arc(x, baseY - h + h * 0.16, h * 0.17, 0, Math.PI * 2); ctx.fill();
  upRR(ctx, x - h * 0.16, baseY - h * 0.82, h * 0.32, h * 0.82, h * 0.16);
  ctx.fill();
}

function playUpgrade(tier, onDone) {
  const info = UP_INFO[tier];
  if (!info) { if (onDone) onDone(); return; }
  upCount++;
  if (upInstant) {
    save.upgradeSeen = Math.max(save.upgradeSeen, tier);
    save.pendingUpgrade = 0;
    writeSave();
    if (onDone) onDone();
    return;
  }
  if (upAnim) return;

  const host = $("#upgrade"), cv = $("#upgrade-canvas");
  if (!host || !cv) { if (onDone) onDone(); return; }
  const W = window.innerWidth, H = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.style.width = W + "px";
  cv.style.height = H + "px";
  const ctx = cv.getContext("2d");
  const s = Math.min(W / 360, H / 440);
  const ox = W / 2 - 160 * s, oy = H / 2 - 180 * s;

  const oldCv = upLayer(info.old, { sign: true, door: true, awning: info.old === 1 || info.old === 2 }, 2);
  const bodyCv = upLayer(tier, { sign: false, door: true, awning: false }, 2);
  const d = upDoorRect(tier);
  const doorCv = document.createElement("canvas");
  doorCv.width = Math.round(d.w * 2);
  doorCv.height = Math.round(d.h * 2);
  {
    const dc = doorCv.getContext("2d");
    dc.scale(2, 2);
    upDoorLeaf(dc, tier, d.w, d.h);
  }

  const dust = [];
  for (let i = 0; i < 8; i++) dust.push({ x: 80 + Math.random() * 160, y0: 286, r: 1 + Math.random(), ph: Math.random() });

  host.classList.remove("hidden");
  host.style.background = info.bg;
  document.body.classList.add("upgrading");
  const card = $("#upgrade-card"), veil = $("#upgrade-veil");
  const skipEl = host.querySelector(".up-skip");
  if (skipEl) skipEl.style.opacity = 0;
  if (card) { card.style.opacity = 0; card.classList.remove("show"); }
  cv.style.transform = ""; cv.style.opacity = "";
  ["#up-tier", "#up-name", "#up-sub"].forEach((sel) => { const el = $(sel); if (el) el.style.opacity = 0; });
  $("#up-tier").textContent = "第 " + tier + " 级";
  $("#up-name").textContent = info.name;
  $("#up-sub").textContent = info.sub;

  const state0 = { start: performance.now(), done: false, tier, onDone };
  upAnim = state0;

  function end() {
    if (state0.done) return;
    state0.done = true;
    save.upgradeSeen = Math.max(save.upgradeSeen, state0.tier);
    save.pendingUpgrade = 0;
    writeSave();
    upAnim = null;
    cv.style.transform = ""; cv.style.opacity = "";
    host.classList.add("hidden");
    document.body.classList.remove("upgrading");
    const cb = state0.onDone;
    if (cb) cb();
  }

  function tap() {
    const t = performance.now() - state0.start;
    if (t >= UP_SKIP_AT) state0.start -= (UP_SKIP_TO - Math.min(t, UP_SKIP_TO));
  }
  host.onclick = tap;

  function frame(now) {
    if (state0.done) return;
    const t = now - state0.start;
    if (t >= UP_MS) { end(); return; }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = info.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.rect(-40, -40, 400, 440);
    ctx.clip();

    /* 0–1100 旧店面（去饱和、微缩） */
    if (t < 1100) {
      const a = t < 900 ? 1 : Math.max(0, 1 - (t - 900) / 200);
      const sc = t < 600 ? 1 - 0.06 * upEaseInOutQuad(t / 600) : 0.94;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(160, 190);
      ctx.scale(sc, sc);
      ctx.translate(-160, -190);
      ctx.drawImage(oldCv, 0, 0, 320, 360);
      ctx.fillStyle = "rgba(247,241,234,.45)";
      ctx.fillRect(0, 0, 320, 360);
      ctx.restore();
    }

    /* 600– 新店面：地面升起 + 墙体长高 */
    if (t >= 600) {
      const gp = Math.min(1, (t - 600) / 500);
      const groundY = 360 - 74 * upEaseInOutQuad(gp);
      ctx.fillStyle = upGround(tier);
      ctx.fillRect(-40, groundY, 400, 440 - groundY);

      const wp = Math.min(1, (t - 600) / 700);
      const wallH = (286 - upBodyTop(tier)) * upEaseOutCubic(wp);
      const clipTop = Math.min(groundY, 286 - wallH);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-40, clipTop, 400, 440);
      ctx.clip();
      ctx.drawImage(bodyCv, 0, 0, 320, 360);
      ctx.restore();

      if (tier === 2) {
        const ap = Math.min(1, (t - 600) / 700);
        upAwning(ctx, 2, 0.4 + 0.6 * upEaseOutBack(ap));
      }

      /* 门 2400–2700 打开，暖光溢出 */
      if (t >= 2400) {
        const dp = Math.min(1, (t - 2400) / 300);
        const ang = (-75 * Math.PI / 180) * upEaseOutCubic(dp);
        /* 门内：先盖住关着的门叶 */
        ctx.save();
        upRR(ctx, d.x, d.y, d.w, d.h, 2);
        ctx.clip();
        const dg = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
        dg.addColorStop(0, "#ffe9c4");
        dg.addColorStop(1, "#ffcf8e");
        ctx.fillStyle = dg;
        ctx.fillRect(d.x, d.y, d.w, d.h);
        ctx.fillStyle = "rgba(120,80,50,.16)";
        ctx.fillRect(d.x, d.y + d.h * 0.62, d.w, d.h * 0.38);
        ctx.fillStyle = "rgba(107,74,54,.10)";
        ctx.fillRect(d.x + d.w * 0.12, d.y + d.h * 0.30, d.w * 0.76, 2);
        ctx.fillRect(d.x + d.w * 0.12, d.y + d.h * 0.46, d.w * 0.76, 2);
        ctx.restore();
        /* 门叶绕左边缘开 −75° */
        ctx.save();
        upRR(ctx, d.x, d.y, d.w, d.h, 2);
        ctx.clip();
        ctx.translate(d.x, d.y);
        ctx.scale(Math.max(0.08, Math.cos(ang)), 1);
        ctx.drawImage(doorCv, 0, 0, d.w, d.h);
        ctx.restore();
        /* 暖光三角 */
        const gp2 = upEaseOutCubic(dp);
        const lg = ctx.createLinearGradient(0, d.y + d.h, 0, Math.min(360, d.y + d.h + 34));
        lg.addColorStop(0, "rgba(255,214,150," + (0.46 * gp2).toFixed(3) + ")");
        lg.addColorStop(1, "rgba(255,214,150,0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(d.x + 2, d.y + d.h);
        ctx.lineTo(d.x + d.w - 2, d.y + d.h);
        ctx.lineTo(d.x + d.w + 34, d.y + d.h + 34);
        ctx.lineTo(d.x - 34, d.y + d.h + 34);
        ctx.closePath(); ctx.fill();
        /* 两个客人剪影从右走进门 */
        const ip = Math.max(0, Math.min(1, (t - 2450) / 500));
        const target = d.x + d.w / 2;
        const ex = 340 - (340 - target) * upEaseInOutQuad(ip);
        upSilhouette(ctx, ex, 286, 56);
        upSilhouette(ctx, ex + 26, 286, 48);
        /* 8 个尘埃点上浮 */
        dust.forEach((dd) => {
          const dp2 = Math.max(0, Math.min(1, (t - 2450) / 1800));
          if (dp2 <= 0) return;
          const y = dd.y0 - 40 * dp2;
          ctx.globalAlpha = 0.5 * (1 - dp2);
          ctx.fillStyle = "#c9a05e";
          ctx.beginPath(); ctx.arc(dd.x, y, dd.r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        });
      }

      /* 招牌最后画：1700 起落下，逐字出现（压住灯箱下的门洞） */
      if (t >= 1700) {
        const dp = Math.min(1, (t - 1700) / 350);
        const off = -90 * (1 - upEaseOutCubic(dp));
        const charsShown = Math.floor(Math.max(0, t - 2050) / 70);
        const glow = Math.max(0, Math.min(1, (t - 2050) / 350)) * (1 - Math.max(0, Math.min(1, (t - 2400) / 400)));
        ctx.save();
        ctx.translate(0, off);
        upSign(ctx, tier, Math.min(upSignText(tier).length, charsShown), glow);
        ctx.restore();
      }
    }
    ctx.restore();

    /* 轻点跳过：800ms 后淡入（策划案 §5） */
    if (skipEl) skipEl.style.opacity = t >= UP_SKIP_AT ? "1" : "0";

    /* 标题卡出现时场景整体让位：2900–3300 下移 10%、缩到 0.90、淡到 0.6，
       让卡片落在干净奶油底上，不和招牌/灯箱/铜牌压字（§4 返工） */
    const mw = Math.max(0, Math.min(1, (t - 2900) / 400));
    const me = upEaseOutCubic(mw);
    cv.style.transform = me > 0 ? "translateY(" + (10 * me).toFixed(3) + "%) scale(" + (1 - 0.1 * me).toFixed(4) + ")" : "";
    cv.style.opacity = me > 0 ? (1 - 0.4 * me).toFixed(3) : "";

    /* 标题卡（DOM）：3100 起 */
    if (t >= 3100) {
      const vp = Math.min(1, (t - 3100) / 200);
      if (veil) veil.style.opacity = (0.55 * vp).toFixed(3);
      if (card) card.style.opacity = 1;
      const line = (sel, at) => {
        const el = $(sel);
        if (!el) return;
        const a = Math.max(0, Math.min(1, (t - at) / 150));
        el.style.opacity = a.toFixed(3);
        el.style.transform = "translateY(" + (6 * (1 - a)).toFixed(1) + "px)";
      };
      line("#up-tier", 3150);
      line("#up-name", 3300);
      line("#up-sub", 3450);
      if (t >= 4200) {
        const a = Math.max(0, 1 - (t - 4200) / 300);
        if (veil) veil.style.opacity = (0.55 * a).toFixed(3);
        if (card) card.style.opacity = a.toFixed(3);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ================= 保存图片 ================= */

function savePhoto() {
  const c = $("#hand");
  if (!c) { toast("手上还没有画好，先涂两只甲再保存"); return; }
  c.toBlob((blob) => {
    if (!blob) { toast("图没生成出来 · 再点一次试试"); return; }
    // 微信/部分内置浏览器会静默拦掉 a[download]：那里改成把图贴出来让玩家长按
    const ua = navigator.userAgent || "";
    const inWx = /MicroMessenger/i.test(ua);
    if (inWx) {
      const url = URL.createObjectURL(blob);
      const mask = document.createElement("div");
      mask.className = "shot-mask";
      mask.innerHTML = '<div class="shot-card"><img alt="我的美甲" src="' + url + '">' +
        '<p class="shot-tip">长按上面的图片就能存进相册</p>' +
        '<button class="shot-ok">好了</button></div>';
      mask.querySelector(".shot-ok").onclick = () => { URL.revokeObjectURL(url); mask.remove(); };
      document.body.appendChild(mask);
      return;
    }
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "我的美甲.png";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      toast("照片已保存 · 去浏览器的下载里找");
    } catch (e) {
      toast("这个浏览器不让直接存 · 长按画面截图吧");
    }
  }, "image/png");
}

/* ================= 绑定 ================= */

/* 还有没看完的升级动画：先补播，再做接下来的事（§5 第 6 条） */
function withPendingUpgrade(fn) {
  if (save.pendingUpgrade && save.pendingUpgrade > save.upgradeSeen) playUpgrade(save.pendingUpgrade, fn);
  else fn();
}
$("#start").onclick = () => withPendingUpgrade(() => startOrder());
$("#free").onclick = startFree;
$("#deliver").onclick = deliver;
$("#save").onclick = savePhoto;
$("#topcoat").onclick = () => {
  topcoat = !topcoat;
  $("#topcoat").textContent = "封层：" + (topcoat ? "开" : "关");
  scheduleRender();
};
$("#next").onclick = () => withPendingUpgrade(() => startOrder());
$("#home-btn").onclick = () => withPendingUpgrade(() => { refreshHome(); show("home"); });
$("#quit").onclick = () => withPendingUpgrade(() => { refreshHome(); show("home"); });

/* ---------- QA D03：涂到一半按返回/右滑会直接离页，画全丢 ----------
   进对局时压一条历史记录，返回键先落在这条上：涂过东西就问一句，确认了才回小店 */
let backArmed = false;
function armBackGuard() {
  if (backArmed) return;
  try { history.pushState({ nail: "play" }, ""); backArmed = true; } catch (e) { backArmed = false; }
}
window.addEventListener("popstate", () => {
  backArmed = false;
  if (state.screen !== "play") return;            // 首页/结算：让浏览器照常走
  hideCoach();
  if (!ops.length) { refreshHome(); show("home"); return; }
  const ok = window.confirm("这一单还没交，离开会丢掉这次的涂画。\n要回小店吗？");
  if (!ok) { armBackGuard(); return; }
  refreshHome(); show("home");
});

/* ---------- QA D10：首单第一次进来，把「提示」键指出来 ---------- */
let coachTimer = 0;
function showCoach(msg, ms) {
  const el = $("#coach-tip");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(coachTimer);
  coachTimer = setTimeout(() => el.classList.remove("on"), ms || 5200);
}
function hideCoach() {
  clearTimeout(coachTimer);
  const el = $("#coach-tip");
  if (el) el.classList.remove("on");
}
function coachShown() {
  try { return localStorage.getItem("nail_coach_hint") === "1"; } catch (e) { return true; }
}
function markCoachShown() {
  try { localStorage.setItem("nail_coach_hint", "1"); } catch (e) {}
}
function maybeCoach() {
  if (coachShown() || state.free || state.level !== 0) return;
  markCoachShown();
  setTimeout(() => { if (state.screen === "play") showCoach("每只甲要点什么，点上面的「提示」就能一只只看"); }, 700);
}

/* ---------- QA D08：窄屏长订单卡把「手」挤出首屏，折成一行摘要 ---------- */
function orderNarrow() {
  return window.innerWidth <= 380 || window.innerHeight <= 640;
}
function syncOrderFold() {
  const btn = $("#order-toggle");
  if (!btn) return;
  const showBtn = orderNarrow() && state.screen === "play" && !state.free && !!state.order;
  btn.classList.toggle("hidden", !showBtn);
  if (!showBtn) { document.body.classList.remove("order-folded"); return; }
  const folded = document.body.classList.contains("order-folded");
  btn.textContent = folded ? "展开客人的要求" : "收起要求 · 先看手";
}
const orderToggleEl = $("#order-toggle");
if (orderToggleEl) orderToggleEl.onclick = () => {
  document.body.classList.toggle("order-folded");
  syncOrderFold();
  scheduleRender();
  setTimeout(() => { if (state.screen === "play") ensureHandVisible(); }, 30);
};

/* 切后台再写一次盘（防御性，正常流程已经写过）
   QA D12：页面开着时玩家清了站点数据，这里不能再把内存态写回去，
   只要本地那份存档已经不在了，就当「已清空」停止落盘 */
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden") return;
  let onDisk = null;
  try { onDisk = localStorage.getItem(SAVE_KEY); } catch (e) { return; }
  if (onDisk === null) return;
  writeSave();
});

function boot() {
  loadSave();
  if (state.screen === "home") drawHand($("#home-hand"), coverDesign(), { width: homeWidth() });
  refreshHome();
  paintTopBar();
  buildTools();
  applyDecorUnlocks();
  initBuyUI();
  syncTools();
  /* 直接打开 play / free 的入口（调试与分享用） */
  if (location.hash === "#play") startOrder();
  if (location.hash === "#free") startFree();
  /* 上次没看完的升级动画：补播一次，播完停在首页 */
  if (save.pendingUpgrade > save.upgradeSeen) {
    setTimeout(() => {
      playUpgrade(save.pendingUpgrade, () => { refreshHome(); show("home"); });
    }, 350);
  }
}

window.addEventListener("load", () => {
  if (state.screen === "home") drawHand($("#home-hand"), coverDesign(), { width: homeWidth() });
  else if (state.screen === "play") renderHand();
  /* QA D04：断网刷新原来是浏览器白屏。注册 SW 把外壳缓存住，断网时还进得来 */
  try {
    const https = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if ("serviceWorker" in navigator && https) navigator.serviceWorker.register("sw.js").catch(() => {});
  } catch (e) {}
});

window.addEventListener("resize", () => {
  redrawAll();
  syncOrderFold();
});

/* ================= 封面 ================= */

function refreshHome() {
  const orders = state.level;
  const tier = shopTierNow();
  shopTier = tier;
  document.body.dataset.shop = String(tier);
  const k = $("#home-kicker"), h = $("#home-title"), l = $("#home-lede");
  if (k) k.textContent = SHOP_KICKER[tier - 1];
  if (h) h.textContent = tier >= 4 ? "指尖工作室" : "指尖小铺";
  if (l) {
    l.innerHTML = tier === 1
      ? "巷子最里头的美甲摊。她说一句想要的样子，<br>你一笔一笔涂出来。"
      : SHOP_LEDE[tier - 1];
  }
  const best = $("#best");
  if (best) {
    if (tier >= 4) {
      const stars = Math.min(5, Math.max(1, Math.floor((orders - SHOP_THRESHOLDS[2]) / 50)));
      best.textContent = "工作室 · 共 " + fmtMoney(orders) + " 单 · 口碑 " + "★".repeat(stars) + "☆".repeat(5 - stars);
    } else {
      const left = SHOP_THRESHOLDS[tier - 1] - orders;
      const head = tier === 1
        ? (orders > 0 ? "已接 " + fmtMoney(orders) + " 单" : "小店刚开业")
        : SHOP_SHORT[tier - 1] + " · 已接 " + fmtMoney(orders) + " 单";
      const tail = left > 0 ? "还差 " + left + " 单才够格升级" : "够格升级了";
      best.textContent = head + " · " + tail;
    }
  }
  const st = $("#start");
  if (st) st.textContent = orders > 0 ? "继续接单" : "开始接单";
  const nx = $("#home-next");
  if (nx) {
    const left = tier < 4 ? SHOP_THRESHOLDS[tier - 1] - orders : 0;
    nx.textContent = orders > 0
      ? "第 " + (orders + 1) + " 单" + (tier < 4 && left > 0 ? " · 再接 " + left + " 单可升级店面" : "")
      : "";
  }

  // 升级店面：只有单数够格了才亮出来，平时不占主页的位置
  const su = $("#shop-up");
  const up = tier < 4 && canUpgradeShop();
  if (su) {
    if (!up) {
      su.classList.add("hidden");
      su.classList.remove("ready");
    } else {
      const cost = nextShopCost();
      su.classList.remove("hidden");
      su.classList.add("ready");
      su.textContent = state.total >= cost
        ? "装修升级 · 升级成「" + SHOP_NAMES[tier] + "」· ¥" + fmtMoney(cost)
        : "升级成「" + SHOP_NAMES[tier] + "」· 还差 ¥" + fmtMoney(cost - state.total);
    }
  }
  const home = $("#home");
  if (home) home.classList.toggle("has-up", !!up);
  paintMoney();
}

boot();

/* 自测 / 自动化入口：验收脚本通过 window.__nail 读内部状态，游戏本身不用它 */
window.__nail = {
  ART, COMPOSE, NAILS, IMG_W, IMG_H, actx, cctx,
  composeArt, paintNailArt, paintSegment, strokeTaper, polishFilm,
  diagnose, score, makeOrder, describe, state, rebuildArt, clearArt, brush, setBrush,
  COLOR_MAP, PALETTE_RGB, FINGER_NAMES,
  getOps: () => ops,
  getDecors: () => decors,
  getStats: () => stats,
  getHintOn: () => hintOn,
  getLive: () => live,
  startOrder,
  startFree,
  renderHand,
  deliver,
  setLevel: (n) => { state.level = n; },
  getSave: () => save,
  tierOf, SHOP_THRESHOLDS, TIER_MONEY,
  getUpgradeCount: () => upCount,
  getUpAnim: () => (upAnim ? { start: upAnim.start, t: performance.now() - upAnim.start } : null),
  /* 甲油刷覆盖层（只读）：位置、角度、淡入淡出状态 */
  getBrush: () => {
    const cv = $("#hand"), b = $("#brushcv");
    let tip = null;
    if (cv && cv.getBoundingClientRect) {
      const r = cv.getBoundingClientRect();
      const k = r.width / IMG_W;
      tip = { x: r.left + brushView.x * k, y: r.top + brushView.y * k };
    }
    return {
      on: brushView.on,
      fading: !brushView.on && brushView.outAt > 0,
      x: brushView.x, y: brushView.y, tip,
      angle: brushView.angle,
      opacity: brushView.op,
      layer: b ? { w: b.style.width, h: b.style.height, left: b.style.left, top: b.style.top, px: b.width, py: b.height } : null,
      headW: brushHeadWidth(),
    };
  },
  brushKill,
  brushHeadWidth,
  /* 只显示、不上色：给自检页验证「覆盖层不碰判定/合成层」 */
  brushPreview: (x, y) => {
    brushLayerSize();
    brushView.on = true;
    brushView.outAt = 0;
    brushView.startAt = performance.now();
    brushView.hist = [];
    brushView.x = x;
    brushView.y = y;
    if (!brushView.raf) brushView.raf = requestAnimationFrame(brushTick);
  },
  brushPreviewOff: brushHide,
  setUpgradeInstant: (v) => { upInstant = !!v; },
  playUpgrade,
  upLayer, upSign, upSignText, upDoorRect,
  nextOrder: () => { $("#next").onclick(); },
  refreshHome,
  paintTopBar,
  startFreeMode: startFree,
};
