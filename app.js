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

const brush = { color: "nude4", size: BRUSH_MAP.mid.size, mode: "solid" };
let decorShape = null;
let decorVariant = "white";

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
  if (handReady) {
    ctx.drawImage(HAND_IMG, 0, 0, IMG_W, IMG_H);
  } else {
    ctx.fillStyle = "#f8d8c4";
    ctx.fillRect(0, 0, IMG_W, IMG_H);
  }
  composeArt();
  ctx.drawImage(COMPOSE, 0, 0);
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
  const W = n ? n.w * 1.02 : o.size;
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
  const W = n.w;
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
  const dock = $("#dock");
  if (dock) dock.classList.toggle("hidden", id !== "play");
  closeSheet();
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

/* ================= 底部工具条 + 工具面板 ================= */

let sheetTab = "color";
const sheetEl = $("#sheet"), sheetMask = $("#sheet-mask");

function setSheetTab(tab) {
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
      // 上界取订单卡下沿，下界取面板顶边；甲面整段缩进这条带里
      const card = $("#order-card");
      const availTop = Math.max(0, (card ? card.getBoundingClientRect().bottom : 0) + 8);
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
  const el = $("#hint");
  if (!el) return;
  const dl = $("#deliver");
  if (state.free || !state.order) {
    el.textContent = "自由设计：选颜色直接涂，装饰点一下放在甲面上。";
    el.style.removeProperty("--dot");
    if (dl) dl.classList.remove("pulse");
    return;
  }
  const g = hintDiag || diagnose();
  const idx = firstUnfinished(g);
  if (idx < 0) {
    el.textContent = "五只都做好了，点「交货」。";
    el.style.removeProperty("--dot");
    if (dl) dl.classList.add("pulse");
    return;
  }
  if (dl) dl.classList.remove("pulse");
  const t = state.order.design[idx];
  const c = COLOR_MAP[t.color] || { name: "" };
  const dot = c.name.indexOf("·");
  const fam = dot >= 0 ? c.name.slice(0, dot) : c.name;
  const tag = dot >= 0 ? c.name.slice(dot + 1) : "";
  const needDecor = !g[idx].decorOk && t.decor !== "none";
  const decorTag = needDecor ? ` · ${DECOR_NEED[t.decor]}${DECOR_UNIT[t.decor]}${DECOR_FAMILY_NAMES[t.decor]}` : "";
  // 已经涂上色、但涂的不是要的那支：把「现在涂成了什么」用客人看的中文色名说出来
  const paintedWrong = (gg, i) => {
    if (!gg || gg.pts >= 3 || !gg.dom) return "";
    if (gg.dom === state.order.design[i].color) return "";
    const nm = (COLOR_MAP[gg.dom] || {}).name || "";
    if (!nm) return "";
    return gg.covered / Math.max(1, gg.total) >= 0.40 ? nm : "";
  };
  const selfWrong = paintedWrong(g[idx], idx);
  const otherWrong = [];
  g.forEach((gg, i) => {
    if (i === idx) return;
    const nm = paintedWrong(gg, i);
    if (nm) otherWrong.push(`${FINGER_NAMES[i]}现在涂成了${nm}`);
  });
  const nowTag = selfWrong ? `<span class="nw">（现在涂成了 ${selfWrong}）</span>` : "";
  const line1 = `${FINGER_NAMES[idx]} · ${fam}${tag ? `「${tag}」` : ""}${nowTag}${decorTag}`;
  const bits = [];
  if (!g[idx].colorOk) bits.push(colorPath(t.color).replace(/^颜色 → /, "颜色→").replace(/\s*→\s*/g, "→"));
  if (!g[idx].finishOk) bits.push(FINISH_HINT[t.finish]);
  if (!g[idx].decorOk && t.decor === "none") bits.push("别加装饰");
  let line2 = bits.length ? bits.join("；") : "这一只可以了";
  if (otherWrong.length === 1) line2 += `；<span class="nw">另外 ${otherWrong[0]}</span>`;
  else if (otherWrong.length) line2 += `；另外 ${otherWrong.join("，")}`;
  el.innerHTML = `<span class="hb">${line1}<br>${line2}</span>`;
  el.style.setProperty("--dot", c.hex);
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

/* 手上最多一个虚线圈，只框「第一只还没做好的甲」，1.2 秒脉冲一次；
   无操作超过 6 秒就停，别一直闪 */
function drawHintOverlay(ctx) {
  if (state.screen !== "play") return;
  if (state.order) {
    if (hintNail >= 0 && hintNail < NAILS.length) drawTargetGhost(ctx, hintNail);
    if (hintOn && !state.free && Date.now() - lastAct <= 6000) {
      const g = hintDiag || diagnose();
      const idx = firstUnfinished(g);
      if (idx >= 0) {
        const n = NAILS[idx];
        const pulse = 0.42 + 0.33 * (0.5 + 0.5 * Math.sin(((Date.now() % 1200) / 1200) * Math.PI * 2));
        ctx.save();
        ctx.translate(n.cx, n.cy);
        ctx.rotate(n.rot);
        nailPath(ctx, 0, 0, n.w * 1.04, n.h * 1.03);
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = `rgba(176,86,106,${pulse.toFixed(3)})`;
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  drawGuideOverlay(ctx);
}

/* 第 1 单第①步：气泡指着拇指甲，写「按住甲面，涂满这一只」 */
function drawGuideOverlay(ctx) {
  if (!state.order || state.free || state.level !== 0) return;
  if (guideStep() !== 0) return;
  const n = NAILS[0];
  const text = "按住甲面，涂满这一只";
  ctx.save();
  ctx.font = '600 24px "PingFang SC",-apple-system,sans-serif';
  const tw = ctx.measureText(text).width;
  const pad = 16;
  const bw = tw + pad * 2, bh = 46;
  const bx = Math.min(IMG_W - bw - 12, n.cx + 40);
  const by = n.cy - 170;
  ctx.fillStyle = "rgba(255,253,250,.97)";
  ctx.strokeStyle = "rgba(176,86,106,.55)";
  ctx.lineWidth = 1.5;
  rrPath(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 22, by + bh);
  ctx.lineTo(n.cx + 6, n.cy - 34);
  ctx.strokeStyle = "rgba(176,86,106,.6)";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#7a3b4a";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, bx + pad, by + bh / 2 + 1);
  ctx.restore();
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
  return Math.round(Math.max(240, Math.min(320, w || 300)));
}

let handW = 340;

function renderHand() {
  const wrap = $(".hand-wrap");
  handW = Math.min(400, Math.max(260, wrap.clientWidth));
  // 矮屏（如 360×640）把手指收进工具条上方，别让甲根压在「交货」下面
  const r = wrap.getBoundingClientRect();
  const top = r.top + (window.scrollY || 0);
  const dock = $("#dock");
  const dockH = (dock ? dock.offsetHeight : 64) + 6;
  const availH = window.innerHeight - top - dockH;
  const wantH = handW * IMG_H / IMG_W;
  if (availH > 180 && availH < wantH - 8) {
    handW = Math.max(260, Math.floor(availH * IMG_W / IMG_H));
  }
  handW = Math.max(160, handW);
  drawPaintedHand($("#hand"), handW);
  const ctx = $("#hand").getContext("2d");
  if (ctx) {
    drawWetOverlay(ctx);
    drawHintOverlay(ctx);
  }
}

/* 矮屏上「手」可能一屏放不下：把画面滚到最低那只甲刚好落在工具条上方，
   避免拇指（第一只常指）整只藏在工具条后面；掌根以下的空白不必滚进来 */
function ensureHandVisible() {
  if (state.screen !== "play") return;
  const cv = $("#hand"), dock = $("#dock");
  if (!cv || !dock) return;
  const b = cv.getBoundingClientRect(), d = dock.getBoundingClientRect();
  const scale = (b.width || 1) / IMG_W;
  let low = 0;
  NAILS.forEach((n) => { low = Math.max(low, (n.cy + n.h * 0.55) * scale); });
  const nailBottom = b.top + low;
  if (nailBottom > d.top - 4) {
    window.scrollTo(0, Math.max(0, Math.round((window.scrollY || 0) + nailBottom - (d.top - 8))));
  }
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
    b.onclick = () => { colorFam = f.key; renderSwatches(); syncTools(); };
    fr.appendChild(b);
  });
  renderSwatches();
}

function renderSwatches() {
  const cr = $("#color-row");
  cr.innerHTML = "";
  colorsInFam(colorFam).forEach((c) => {
    const b = document.createElement("button");
    b.className = "sw";
    b.dataset.id = c.id;
    b.style.background = c.hex;
    b.title = c.name;
    b.onclick = () => {
      brush.color = c.id;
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
  syncTools();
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
    el.onclick = () => {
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
    b.title = v.name;
    b.onclick = () => { decorVariant = v.id; syncTools(); closeSheet(); };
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
  if (b) brush.size = b.size;
}

function syncTools() {
  $$("#family-row .chip").forEach((el) => el.classList.toggle("on", el.dataset.id === colorFam));
  $$("#color-row .sw").forEach((el) => {
    el.classList.toggle("on", brush.mode !== "eraser" && el.dataset.id === brush.color);
  });
  const cur = COLOR_MAP[brush.color];
  if ($("#color-name")) $("#color-name").textContent = "当前颜色：" + (cur ? cur.name : "");
  const dd = $("#dock-dot");
  if (dd) dd.style.background = cur ? cur.hex : "#ccc";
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
  if (state.order) {
    updateGuidance();
  } else {
    $("#hint").textContent = decorShape
      ? "点指甲放装饰；再点一次形状键就取消。"
      : brush.mode === "eraser"
        ? "在指甲上来回擦。"
        : "手指直接在指甲上涂；白色涂指尖就是法式。";
  }
}

/* ================= 手指绘画 ================= */

const handCanvas = $("#hand");

function toImage(ev) {
  const r = handCanvas.getBoundingClientRect();
  return [((ev.clientX - r.left) / r.width) * IMG_W, ((ev.clientY - r.top) / r.height) * IMG_H];
}

let live = null; // {op, last, d}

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
  scheduleRender();
}

let wetTimer = 0;
function moveStroke(ev) {
  if (!live) return;
  const [x, y] = toImage(ev);
  const [lx, ly] = live.last;
  const seg = Math.hypot(x - lx, y - ly);
  if (seg < 1.2) return;
  live.dir = [(x - lx) / seg, (y - ly) / seg];
  live.op.points.push([x, y]);
  paintSegment(live.op, lx, ly, x, y, live.d, 0);
  live.d += seg;
  live.last = [x, y];
  wetUntil = performance.now() + 300;
  clearTimeout(wetTimer);
  wetTimer = setTimeout(() => { if (live) scheduleRender(); }, 320);
  scheduleRender();
}

function endStroke() {
  if (!live) return;
  // 记下整笔里程，重放时才能把收笔收窄算对
  const op = live.op;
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
  const [x, y] = toImage(ev);
  // 从手掌、空白处起手 = 正常滚页面；指甲上或贴边一点才开始涂
  const near = NAILS.some((n) => localQ(n, x, y) < 2.0);
  if (!near) return;
  ev.preventDefault();
  try { handCanvas.setPointerCapture(ev.pointerId); } catch (e) {}
  beginStroke(ev);
});
handCanvas.addEventListener("pointermove", (ev) => {
  if (!live) return;
  ev.preventDefault();
  moveStroke(ev);
});
handCanvas.addEventListener("pointerup", endStroke);
handCanvas.addEventListener("pointercancel", endStroke);
handCanvas.addEventListener("pointerleave", (ev) => {
  if (ev.buttons === 0) endStroke();
});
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
   裸色系第 5 单（level 4）起才进池，且不要和肤色明度差 <0.18 的浅裸色 */
const SKIN_L = rgb2hsl(248, 216, 196).l;
function orderPool(level) {
  const cap = Math.min(4, 1 + Math.floor(level / 2));
  return COLORS.filter((c) => {
    if (c.fam === "special" || c.lv < 0) return false;
    if (c.lv === 0 || c.lv > cap) return false;
    const { r, g, b } = hexToRgb(c.hex);
    const L = rgb2hsl(r, g, b).l;
    if (L < 0.30) return false;
    if (c.fam === "nude" && (level < 4 || Math.abs(L - SKIN_L) < 0.18)) return false;
    return true;
  });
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
    const base = pick(["rose4", "berry4", "coral4"]);
    const design = Array.from({ length: 5 }, () => cell(base, "ombre"));
    return { name: "圆圆", design };
  },
  // 4 南南：小指换一支异色系同阶，教逐只换色
  () => {
    const pool = ["graphite4", "blue4", "taro4"];
    const base = pick(pool);
    const accent = pickOther(pool, base);
    const design = Array.from({ length: 5 }, () => cell(base, "solid"));
    design[4] = cell(accent, "solid");
    return { name: "南南", design };
  },
  // 5 小满：无名指换色 + 1 颗水钻，第一种装饰
  () => {
    const pool = ["champagne5", "nude5", "rose5"];
    const base = pick(pool);
    const accent = pickOther(pool, base);
    const design = Array.from({ length: 5 }, () => cell(base, "solid"));
    design[3] = cell(accent, "solid", "crystal");
    return { name: "小满", design };
  },
  // 6 露姐：拇指+小指纯色，食指/中指/无名指法式；无名指换色 + 3 颗珍珠
  () => {
    const pool = ["red6", "berry6", "caramel6"];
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
    const pool = ["graphite7", "taro4"];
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
    const pool = ["blue4", "mint4", "matcha4"];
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
    FAMILIES.forEach((f) => { pool.push(f.key + 5, f.key + 6); });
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

/* 第 11 单起：沿用原来的随机逻辑，只换成新颜色池 */
function randomOrder(level) {
  const pool = orderPool(level);
  const base = pick(pool);
  const design = Array.from({ length: 5 }, () => cell(base.id, "solid"));

  const fpool = ["solid"];
  if (level >= 1) fpool.push("french", "ombre");
  if (level >= 3) fpool.push("glitter");
  const finish = pick(fpool);
  design.forEach((d) => (d.finish = finish));

  if (level >= 2 && pool.length > 1) {
    const bh = rgb2hsl(...Object.values(hexToRgb(base.hex)));
    const others = pool.filter((c) => c.id !== base.id);
    const distinct = others.filter((c) => {
      const h = rgb2hsl(...Object.values(hexToRgb(c.hex)));
      return hueGap(h.h, bh.h) > 22 || Math.abs(h.l - bh.l) > 0.14;
    });
    const accent = pick(distinct.length ? distinct : others);
    design[3].color = accent.id;
  }

  const decPool = ["crystal", "pearl", "flower", "gold"];
  if (level >= 4) design[3].decor = pick(decPool);
  if (level >= 6) design[0].decor = pick(decPool);

  return { name: CUSTOMERS[level % CUSTOMERS.length], design };
}

function makeOrder(level) {
  const o = level < ORDER_SCRIPTS.length ? ORDER_SCRIPTS[level]() : randomOrder(level);
  o.text = describe(o.design);
  o.line = CUSTOMER_LINES[o.name] || "";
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
  $("#progress").textContent = `第 ${state.level + 1} 单`;
  $("#money").textContent = `¥${state.total}`;

  const name = state.order.name || CUSTOMERS[state.level % CUSTOMERS.length];
  $("#cust-name").textContent = name;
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
  $("#money").textContent = `¥${state.total}`;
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
  const money = [0, 40, 80, 120][stars];
  state.total += money;

  const note = {
    3: "分毫不差。她把两只手翻来覆去看了三遍，拍照发了朋友圈。",
    2: "大体是那个意思，细节上还差一点。她笑着收下了。",
    1: "她看了看自己的手，说「还行」，就那样吧。",
    0: "她把手收回去，笑了笑：「没事，下次再说吧。」",
  }[stars];

  if (guideStep() === 2 && state.level === 0) setGuideStep(3);

  $("#res-kicker").textContent = `第 ${state.level + 1} 单 · ${pts}/15 分`;
  $("#stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("#res-money").textContent = `收入 ¥${money}`;
  $("#res-note").textContent = note;

  // 逐只指甲说清楚差在哪（一样的合并成一条），方便对照着看
  const groups = new Map();
  diag.forEach((g, i) => {
    if (g.pts >= 3) return;
    const t = state.order.design[i];
    const why = [];
    if (!g.colorOk) {
      const painted = g.dom && COLOR_MAP[g.dom] ? COLOR_MAP[g.dom].name : "";
      why.push(painted ? `颜色涂成${painted}，她要${(COLOR_MAP[t.color] || {}).name}` : "颜色没涂");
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

  $("#next").textContent = "下一位客人";
  state.level += 1;
  try { localStorage.setItem("nail_best", JSON.stringify({ total: state.total, level: state.level })); } catch (e) {}
  show("result");

  const rw = resHandWidth();
  drawPaintedHand($("#res-yours"), rw);
  drawHand($("#res-target"), state.order.design, { width: rw });
}

/* ================= 保存图片 ================= */

function savePhoto() {
  const c = $("#hand");
  c.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "我的美甲.png";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }, "image/png");
}

/* ================= 绑定 ================= */

$("#start").onclick = startOrder;
$("#free").onclick = startFree;
$("#deliver").onclick = deliver;
$("#save").onclick = savePhoto;
$("#next").onclick = startOrder;
$("#home-btn").onclick = () => { refreshHome(); show("home"); };
$("#quit").onclick = () => { refreshHome(); show("home"); };

window.addEventListener("load", () => {
  if (state.screen === "home") drawHand($("#home-hand"), coverDesign(), { width: homeWidth() });
  else if (state.screen === "play") renderHand();
});

window.addEventListener("resize", () => {
  redrawAll();
});

/* ================= 封面 ================= */

function refreshHome() {
  let best = null;
  try { best = JSON.parse(localStorage.getItem("nail_best") || "null"); } catch (e) {}
  $("#best").textContent = best && best.total
    ? `上一回赚了 ¥${best.total}，接了 ${best.level} 单`
    : "今天还没开门";
}

drawHand($("#home-hand"), coverDesign(), { width: homeWidth() });
refreshHome();
buildTools();
syncTools();
/* 直接打开 play / free 的入口（调试与分享用） */
if (location.hash === "#play") startOrder();
if (location.hash === "#free") startFree();

/* 自测 / 自动化入口：验收脚本通过 window.__nail 读内部状态，游戏本身不用它 */
window.__nail = {
  ART, COMPOSE, NAILS, IMG_W, IMG_H, actx, cctx,
  composeArt, paintNailArt, paintSegment, strokeTaper, polishFilm,
  diagnose, score, makeOrder, describe, state, rebuildArt, clearArt, brush, setBrush,
  COLOR_MAP, PALETTE_RGB, FINGER_NAMES,
  getOps: () => ops,
  getDecors: () => decors,
  getHintOn: () => hintOn,
  getLive: () => live,
  startOrder,
  renderHand,
  deliver,
  setLevel: (n) => { state.level = n; },
};
