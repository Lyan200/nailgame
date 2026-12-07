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

/* ================= 画布常量 ================= */

const IMG_W = 638, IMG_H = 1051;

/* 底图 hand.png 里量出来的五片甲：甲心、宽高与倾角（弧度） */
const NAILS = [
  { d: 0, name: "拇指",   cx:  41, cy: 417, w: 35, h: 82, rot: -0.502 },
  { d: 1, name: "食指",   cx: 210, cy:  99, w: 40, h: 75, rot: -0.092 },
  { d: 2, name: "中指",   cx: 357, cy:  57, w: 44, h: 81, rot:  0.000 },
  { d: 3, name: "无名指", cx: 484, cy: 126, w: 40, h: 75, rot:  0.096 },
  { d: 4, name: "小指",   cx: 605, cy: 271, w: 32, h: 65, rot:  0.297 },
];

/* 底图 */
const HAND_IMG = new Image();
let handReady = false;
HAND_IMG.onload = () => { handReady = true; redrawAll(); };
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

const COMPOSE = document.createElement("canvas");
COMPOSE.width = IMG_W; COMPOSE.height = IMG_H;
const cctx = COMPOSE.getContext("2d");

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
  cctx.drawImage(ART, 0, 0);

  decors.forEach((dc) => {
    const n = NAILS[dc.d];
    cctx.save();
    cctx.translate(n.cx, n.cy);
    cctx.rotate(n.rot);
    paintDecorAt(cctx, n.w, dc.type, dc.variant, dc.lx, dc.ly);
    cctx.restore();
  });

  // 一层很淡的甲面光泽，让手绘的甲也有亮面
  NAILS.forEach((n) => {
    cctx.save();
    cctx.translate(n.cx, n.cy);
    cctx.rotate(n.rot);
    const g = cctx.createLinearGradient(-n.w / 2, -n.h / 2, n.w * 0.25, n.h * 0.35);
    g.addColorStop(0, "rgba(255,255,255,.20)");
    g.addColorStop(0.55, "rgba(255,255,255,.03)");
    g.addColorStop(1, "rgba(60,30,20,.05)");
    cctx.fillStyle = g;
    cctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
    cctx.restore();
  });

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
    ctx.scale(1.16, 1.10);
    nailPath(ctx, 0, 0, n.w, n.h);
    ctx.strokeStyle = "rgba(176,86,106,.9)";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.restore();
  }
}

/* 一片甲的画法：底色、样式、装饰、高光（坐标在甲心） */
function paintNailArt(ctx, w, h, cfg, seed) {
  const col = (COLOR_MAP[cfg.color] || COLORS[0]).hex;

  ctx.globalAlpha = 0.90;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, shade(col, 0.12));
  g.addColorStop(0.30, col);
  g.addColorStop(0.84, shade(col, -0.08));
  g.addColorStop(1, shade(col, -0.26));
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.globalAlpha = 1;

  const vg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  vg.addColorStop(0, "rgba(46,20,14,.28)");
  vg.addColorStop(0.17, "rgba(46,20,14,0)");
  vg.addColorStop(0.83, "rgba(46,20,14,0)");
  vg.addColorStop(1, "rgba(46,20,14,.30)");
  ctx.fillStyle = vg;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  paintFinish(ctx, 0, 0, w, h, cfg, seed);
  paintDecor(ctx, 0, 0, w, h, cfg);

  const lg = ctx.createLinearGradient(-w * 0.4, -h * 0.5, w * 0.12, h * 0.42);
  lg.addColorStop(0, "rgba(255,255,255,.58)");
  lg.addColorStop(0.42, "rgba(255,255,255,.07)");
  lg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.ellipse(-w * 0.13, -h * 0.15, w * 0.25, h * 0.29, -0.32, 0, Math.PI * 2);
  ctx.fill();

  const cg = ctx.createLinearGradient(0, h * 0.5 - h * 0.18, 0, h * 0.5);
  cg.addColorStop(0, "rgba(255,255,255,0)");
  cg.addColorStop(0.75, "rgba(84,44,32,.10)");
  cg.addColorStop(1, "rgba(84,44,32,.26)");
  ctx.fillStyle = cg;
  ctx.fillRect(-w / 2, h * 0.5 - h * 0.18, w, h * 0.18);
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
  const top = cy - h / 2, bot = cy + h / 2;

  ctx.save();
  nailPath(ctx, cx, cy, w, h);
  ctx.clip();

  const g = ctx.createLinearGradient(0, top, 0, bot);
  g.addColorStop(0, shade(col, 0.16));
  g.addColorStop(0.30, col);
  g.addColorStop(0.86, shade(col, -0.08));
  g.addColorStop(1, shade(col, -0.22));
  ctx.fillStyle = g;
  ctx.fillRect(cx - w / 2, top, w, h);

  if (bare) {
    ctx.fillStyle = "rgba(255,255,255,.18)";
    ctx.fillRect(cx - w / 2, top, w, h * 0.42);
  } else {
    paintFinish(ctx, cx, cy, w, h, cfg, seed);
    paintDecor(ctx, cx, cy, w, h, cfg);
  }

  const vg = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  vg.addColorStop(0, "rgba(46,20,14,.20)");
  vg.addColorStop(0.18, "rgba(46,20,14,0)");
  vg.addColorStop(0.82, "rgba(46,20,14,0)");
  vg.addColorStop(1, "rgba(46,20,14,.22)");
  ctx.fillStyle = vg;
  ctx.fillRect(cx - w / 2, top, w, h);

  const lg = ctx.createLinearGradient(cx - w * 0.45, top, cx + w * 0.15, bot);
  lg.addColorStop(0, "rgba(255,255,255,.62)");
  lg.addColorStop(0.45, "rgba(255,255,255,.08)");
  lg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.15, cy - h * 0.13, w * 0.22, h * 0.30, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  nailPath(ctx, cx, cy, w, h);
  ctx.strokeStyle = "rgba(70,38,30,.14)";
  ctx.lineWidth = 1;
  ctx.stroke();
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

function hexOf(id) { return (COLOR_MAP[id] || COLORS[0]).hex; }

function lineSeg(ctx, x0, y0, x1, y1) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

/* 把一段笔画真正画到 ART 上（live 时）；撤销重放也走这里 */
function paintSegment(o, x0, y0, x1, y1) {
  if (o.mode === "glitter") {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const count = Math.max(2, Math.round(len / 2.2));
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const x = x0 + (x1 - x0) * t + (Math.random() - 0.5) * o.size * 1.5;
      const y = y0 + (y1 - y0) * t + (Math.random() - 0.5) * o.size * 1.5;
      const s = 0.6 + Math.random() * 1.6;
      const col = Math.random() > 0.42 ? "#ffffff" : (Math.random() > 0.45 ? "#ffe9b0" : "#e6edf6");
      o.specks.push([x, y, s, col]);
      drawSpeck(x, y, s, col);
      const d = nailAt(x, y);
      if (d >= 0) stats[d].glitter++;
    }
    return;
  }

  actx.save();
  actx.lineCap = "round";
  actx.lineJoin = "round";
  if (o.mode === "eraser") {
    actx.globalCompositeOperation = "destination-out";
    actx.globalAlpha = 1;
    actx.strokeStyle = "rgba(0,0,0,1)";
    actx.lineWidth = o.size;
    lineSeg(actx, x0, y0, x1, y1);
  } else if (o.mode === "soft") {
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
  } else {
    actx.globalCompositeOperation = "source-over";
    actx.globalAlpha = 1;
    actx.strokeStyle = hexOf(o.color);
    actx.lineWidth = o.size;
    lineSeg(actx, x0, y0, x1, y1);
  }
  actx.restore();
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
  decors = [];
  resetStats();
  ops.forEach((op) => {
    if (op.type === "stroke") {
      for (let i = 1; i < op.points.length; i++) {
        const a = op.points[i - 1], b = op.points[i];
        paintSegment(op, a[0], a[1], b[0], b[1]);
      }
      if (op.points.length === 1) paintSegment(op, op.points[0][0], op.points[0][1], op.points[0][0] + 0.01, op.points[0][1]);
    } else if (op.type === "decor") {
      decors.push({ d: op.d, type: op.decor, variant: op.variant, lx: op.lx, ly: op.ly });
    } else if (op.type === "clear") {
      actx.clearRect(0, 0, IMG_W, IMG_H);
      decors = [];
      resetStats();
    }
  });
}

function clearArt() {
  ops = [];
  actx.clearRect(0, 0, IMG_W, IMG_H);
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
  ["color", "brush", "decor"].forEach((t) => {
    const p = $("#panel-" + t);
    if (p) p.classList.toggle("hidden", t !== tab);
  });
}

function openSheet(tab) {
  if (state.screen !== "play") return;
  setSheetTab(tab);
  sheetEl.classList.remove("hidden");
  sheetMask.classList.remove("hidden");
}

function closeSheet() {
  if (sheetEl) sheetEl.classList.add("hidden");
  if (sheetMask) sheetMask.classList.add("hidden");
}

$("#dock-color").onclick = () => openSheet("color");
$("#dock-brush").onclick = () => openSheet("brush");
$("#dock-decor").onclick = () => openSheet("decor");
$("#sheet-done").onclick = closeSheet;
sheetMask.onclick = closeSheet;
$$(".stab").forEach((b) => (b.onclick = () => setSheetTab(b.dataset.tab)));
$("#decor-off").onclick = () => { decorShape = null; syncTools(); closeSheet(); };

/* ================= 渲染 ================= */

function homeWidth() {
  const el = document.querySelector(".home-hand");
  const w = el ? el.clientWidth : 0;
  return Math.round(Math.max(240, Math.min(320, w || 300)));
}

let handW = 340;

function renderHand() {
  const wrap = $(".hand-wrap");
  handW = Math.min(400, Math.max(260, wrap.clientWidth - 8));
  drawPaintedHand($("#hand"), handW);
}

let rafPending = false;
function scheduleRender() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => { rafPending = false; renderHand(); });
}

function redrawAll() {
  if (state.screen === "play") {
    renderHand();
    if (state.order) renderRef();
  } else if (state.screen === "result" && state.order) {
    drawPaintedHand($("#res-yours"), 140);
    drawHand($("#res-target"), state.order.design, { width: 140 });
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
    ctx.fillStyle = "#b3a69a";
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
  $("#hint").textContent = decorShape
    ? "点指甲放装饰；再点一次形状键就取消。"
    : brush.mode === "eraser"
      ? "在指甲上来回擦。"
      : "手指直接在指甲上涂；白色涂指尖就是法式。";
}

/* ================= 手指绘画 ================= */

const handCanvas = $("#hand");

function toImage(ev) {
  const r = handCanvas.getBoundingClientRect();
  return [((ev.clientX - r.left) / r.width) * IMG_W, ((ev.clientY - r.top) / r.height) * IMG_H];
}

let live = null; // {op, last}

function beginStroke(ev) {
  const [x, y] = toImage(ev);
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
    scheduleRender();
    return;
  }

  const op = {
    type: "stroke",
    mode: brush.mode,
    color: brush.color,
    size: brush.size,
    points: [[x, y]],
    specks: [],
  };
  ops.push(op);
  live = { op, last: [x, y] };
  paintSegment(op, x, y, x + 0.01, y);
  scheduleRender();
}

function moveStroke(ev) {
  if (!live) return;
  const [x, y] = toImage(ev);
  const [lx, ly] = live.last;
  if (Math.hypot(x - lx, y - ly) < 1.2) return;
  live.op.points.push([x, y]);
  paintSegment(live.op, lx, ly, x, y);
  live.last = [x, y];
  scheduleRender();
}

function endStroke() { live = null; }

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
  scheduleRender();
};
$("#clear").onclick = () => {
  ops.push({ type: "clear" });
  actx.clearRect(0, 0, IMG_W, IMG_H);
  decors = [];
  resetStats();
  scheduleRender();
};

/* ================= 订单 ================= */

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

function makeOrder(level) {
  const cap = Math.min(4, 1 + Math.floor(level / 2));
  const pool = COLORS.filter((c) => {
    if (c.lv < 0 || c.lv > cap) return false;
    const { r, g, b } = hexToRgb(c.hex);
    return lum(r, g, b) <= 216; // 太浅的颜色在甲床上几乎看不出来，不点
  });
  const base = pick(pool);
  const design = Array.from({ length: 5 }, () => ({ color: base.id, finish: "solid", decor: "none" }));

  const fpool = ["solid"];
  if (level >= 1) fpool.push("french", "ombre");
  if (level >= 3) fpool.push("glitter");
  const finish = pick(fpool);
  design.forEach((d) => (d.finish = finish));

  let accent = null;
  if (level >= 2 && pool.length > 1) {
    const bh = rgb2hsl(...Object.values(hexToRgb(base.hex)));
    const others = pool.filter((c) => c.id !== base.id);
    const distinct = others.filter((c) => {
      const h = rgb2hsl(...Object.values(hexToRgb(c.hex)));
      return hueGap(h.h, bh.h) > 22 || Math.abs(h.l - bh.l) > 0.14;
    });
    accent = pick(distinct.length ? distinct : others);
    design[3].color = accent.id;
  }

  const decPool = ["crystal", "pearl", "flower", "gold"];
  if (level >= 4) design[3].decor = pick(decPool);
  if (level >= 6) design[0].decor = pick(decPool);

  return { design, text: describe(design, base, finish) };
}

function describe(design, base, finish) {
  const fdesc = { solid: "", french: "，指尖要白色", ombre: "，做渐变（指尖晕浅）", glitter: "，撒一层细闪" }[finish];
  const decName = { crystal: "一颗水钻", pearl: "三颗珍珠", flower: "一朵小花", gold: "三片金箔" };
  const bits = [`底色${base.name}${fdesc}`];
  for (let i = 0; i < 5; i++) {
    const d = design[i];
    const parts = [];
    if (d.color !== base.id) parts.push(`换成${(COLOR_MAP[d.color] || {}).name}`);
    if (d.decor !== "none") parts.push(`配${decName[d.decor]}`);
    if (parts.length) bits.push(`${FINGER_NAMES[i]}${parts.join("，")}`);
  }
  return "想要" + bits.join("；") + "。";
}

/* ================= 流程 ================= */

function startOrder() {
  state.free = false;
  state.order = makeOrder(state.level);
  clearArt();
  decorShape = null;
  setBrush("mid");
  $("#order-card").classList.remove("hidden");
  $("#free-banner").classList.add("hidden");
  $("#deliver").classList.remove("hidden");
  $("#save").classList.add("hidden");
  $("#progress").textContent = `第 ${state.level + 1} 单`;
  $("#money").textContent = `¥${state.total}`;

  const name = CUSTOMERS[state.level % CUSTOMERS.length];
  $("#cust-name").textContent = name;
  $("#order-text").textContent = state.order.text;
  drawAvatar($("#avatar"), name);

  show("play");
  renderRef();
  renderHand();
  syncTools();
}

function startFree() {
  state.free = true;
  state.order = null;
  clearArt();
  decorShape = null;
  setBrush("mid");
  $("#order-card").classList.add("hidden");
  $("#free-banner").classList.remove("hidden");
  $("#deliver").classList.add("hidden");
  $("#save").classList.remove("hidden");
  $("#progress").textContent = "自由设计";
  $("#money").textContent = `¥${state.total}`;
  show("play");
  renderHand();
  syncTools();
}

/* ================= 打分：按真正涂到的甲面算 ================= */

let nailSamples = null;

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

function score() {
  let pts = 0;
  const data = actx.getImageData(0, 0, IMG_W, IMG_H).data;
  state.order.design.forEach((t, i) => {
    const s = nailSamples && nailSamples[i];
    const need = { base: 0, white: 0, tipWhite: 0, lowBase: 0, covered: 0, tipLight: 0 };
    const baseHex = hexToRgb(hexOf(t.color));
    const tgt = rgb2hsl(baseHex.r, baseHex.g, baseHex.b);
    if (s && s.total) {
      s.items.forEach((it) => {
        const a = data[it.off + 3];
        if (a < 90) return;
        need.covered++;
        const r = data[it.off], g = data[it.off + 1], b = data[it.off + 2];
        const px = rgb2hsl(r, g, b);
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        if (colorMatch(px, chroma, tgt)) {
          need.base++;
          if (it.zone === 2) need.lowBase++;
        }
        if (isWhite(px, chroma)) {
          need.white++;
          if (it.zone === 0) need.tipWhite++;
        }
        if (it.zone === 0 && px.l > tgt.l + 0.10) need.tipLight++;
      });
    }
    const tot = Math.max(1, s ? s.total : 1);
    const tip = Math.max(1, s ? s.tip : 1);
    const low = Math.max(1, s ? s.low : 1);
    const rBase = need.base / tot;
    const rCov = need.covered / tot;
    const rWhite = need.white / tot;
    const rTipW = need.tipWhite / tip;
    const rTipL = need.tipLight / tip;
    const rLowB = need.lowBase / low;

    // 1) 颜色对不对
    if (rBase >= 0.28) pts++;

    // 2) 样式到不到位
    let ok = false;
    if (t.finish === "french") {
      ok = rTipW >= 0.30 && rLowB >= 0.22;
    } else if (t.finish === "ombre") {
      ok = rCov >= 0.55 && rBase >= 0.25 && rTipL >= 0.12;
    } else if (t.finish === "glitter") {
      ok = rBase >= 0.22 && stats[i].glitter >= 10;
    } else {
      ok = rCov >= 0.60 && rBase >= 0.40 && rWhite <= 0.20;
    }
    if (ok) pts++;

    // 3) 装饰（按种类算，放哪种形状都行）
    if (t.decor !== "none") {
      if (countDecor(i, t.decor) >= DECOR_NEED[t.decor]) pts++;
    } else if (nailDecorCount(i) === 0) {
      pts++;
    }
  });
  return pts;
}

function deliver() {
  const pts = score();
  const stars = pts >= 15 ? 3 : pts >= 11 ? 2 : pts >= 6 ? 1 : 0;
  const money = [0, 40, 80, 120][stars];
  state.total += money;

  const note = {
    3: "分毫不差。她拍了两张照，说下次还来。",
    2: "大体像了，细节上还差一点。她笑着收下了。",
    1: "她看了看自己的手，说还行，就那样吧。",
    0: "她礼貌地笑了一下，说了句谢谢，没再看第二眼。",
  }[stars];

  $("#res-kicker").textContent = `第 ${state.level + 1} 单 · ${pts}/15 分`;
  $("#stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("#res-money").textContent = `收入 ¥${money}`;
  $("#res-note").textContent = note;

  drawPaintedHand($("#res-yours"), 140);
  drawHand($("#res-target"), state.order.design, { width: 140 });

  $("#next").textContent = "下一位客人";
  state.level += 1;
  try { localStorage.setItem("nail_best", JSON.stringify({ total: state.total, level: state.level })); } catch (e) {}
  show("result");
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
  if (state.screen === "play") {
    renderHand();
    if (state.order) renderRef();
  } else if (state.screen === "home") {
    drawHand($("#home-hand"), coverDesign(), { width: homeWidth() });
  }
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
