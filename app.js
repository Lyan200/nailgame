/* 指尖小铺 · 美甲屋
   手是 hand.png（像素画风底图），指甲由玩家自己用画笔涂上去：
   底色、法式白边、渐变、细闪、装饰全部手绘，没有一键生成。 */

/* ================= 数据 ================= */

const COLORS = [
  { id: "nude",    name: "裸粉", hex: "#e6bdb4", lv: 0 },
  { id: "milk",    name: "奶白", hex: "#f2e7dc", lv: 0 },
  { id: "rose",    name: "豆沙", hex: "#b97f74", lv: 0 },
  { id: "caramel", name: "焦糖", hex: "#b06f4e", lv: 1 },
  { id: "wine",    name: "酒红", hex: "#6d2233", lv: 1 },
  { id: "sage",    name: "抹茶", hex: "#8b9a72", lv: 2 },
  { id: "blue",    name: "雾蓝", hex: "#7d90a6", lv: 2 },
  { id: "taro",    name: "香芋", hex: "#a89ac3", lv: 3 },
  { id: "ink",     name: "墨黑", hex: "#2e2c33", lv: 3 },
  { id: "silver",  name: "亮银", hex: "#c7ccd4", lv: 4 },
  { id: "ivory",   name: "象牙白", hex: "#fdf7ef", lv: -1 }, // 只在手上用：法式白边、渐变提亮
];
const COLOR_MAP = Object.fromEntries(COLORS.map((c) => [c.id, c]));
const PAL = COLORS.map((c) => {
  const { r, g, b } = hexToRgb(c.hex);
  return { id: c.id, r, g, b };
});

const FINISHES = [
  { id: "solid",   name: "纯色" },
  { id: "french",  name: "法式" },
  { id: "ombre",   name: "渐变" },
  { id: "glitter", name: "细闪" },
];

const DECORS = [
  { id: "none",    name: "无" },
  { id: "crystal", name: "水钻" },
  { id: "pearl",   name: "珍珠" },
  { id: "flower",  name: "小花" },
  { id: "gold",    name: "金箔" },
];
const DECOR_MAP = Object.fromEntries(DECORS.map((d) => [d.id, d]));
const DECOR_NEED = { crystal: 1, pearl: 3, flower: 1, gold: 3 };

const BRUSHES = [
  { id: "thin",    name: "细笔", size: 7 },
  { id: "mid",     name: "中笔", size: 13 },
  { id: "thick",   name: "粗笔", size: 21 },
  { id: "soft",    name: "软边", size: 16 },
  { id: "glitter", name: "闪粉", size: 16 },
  { id: "eraser",  name: "橡皮", size: 14 },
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
/* 最近的调色板颜色：用来判断这像素是哪种颜色 */
function nearestId(r, g, b) {
  let best = PAL[0].id, bd = 1e9;
  for (let i = 0; i < PAL.length; i++) {
    const p = PAL[i];
    const dr = r - p.r, dg = g - p.g, db = b - p.b;
    const d = dr * dr + dg * dg + db * db;
    if (d < bd) { bd = d; best = p.id; }
  }
  return best;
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

const brush = { color: "nude", size: BRUSH_MAP.mid.size, mode: "solid" };
let decorTool = null;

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
    paintDecorAt(cctx, n.w, dc.type, dc.lx, dc.ly);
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
  const dec = cfg.decor;
  if (dec === "crystal") {
    paintDecorAt(ctx, w, "crystal", 0, h * 0.04);
  } else if (dec === "pearl") {
    for (let k = -1; k <= 1; k++) paintDecorAt(ctx, w, "pearl", w * 0.21 * k, h * 0.16);
  } else if (dec === "flower") {
    paintDecorAt(ctx, w, "flower", 0, h * 0.02);
  } else if (dec === "gold") {
    paintDecorAt(ctx, w, "gold", -w * 0.12, -h * 0.16);
    paintDecorAt(ctx, w, "gold", w * 0.14, -h * 0.05);
    paintDecorAt(ctx, w, "gold", -w * 0.02, h * 0.09);
  }
}

/* 单个装饰，画在甲的局部坐标 (lx, ly)，尺寸跟着甲宽 */
function paintDecorAt(ctx, w, type, lx, ly) {
  ctx.save();
  ctx.translate(lx, ly);
  if (type === "crystal") {
    const s = w * 0.27;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.74, 0);
    ctx.lineTo(0, s * 1.06);
    ctx.lineTo(-s * 0.74, 0);
    ctx.closePath();
    const dg = ctx.createLinearGradient(-s, -s, s, s);
    dg.addColorStop(0, "#ffffff");
    dg.addColorStop(0.5, "#dfe6f0");
    dg.addColorStop(1, "#ffffff");
    ctx.fillStyle = dg;
    ctx.fill();
    ctx.strokeStyle = "rgba(120,130,150,.28)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.74, 0);
    ctx.lineTo(s * 0.74, 0);
    ctx.strokeStyle = "rgba(120,130,150,.22)";
    ctx.stroke();
  } else if (type === "pearl") {
    const pr = w * 0.145;
    ctx.beginPath();
    ctx.arc(0, 0, pr, 0, Math.PI * 2);
    const pg = ctx.createRadialGradient(-pr * 0.3, -pr * 0.4, pr * 0.1, 0, 0, pr);
    pg.addColorStop(0, "#fffdf9");
    pg.addColorStop(1, "#e6d5c1");
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.strokeStyle = "rgba(196,160,140,.35)";
    ctx.lineWidth = 0.7;
    ctx.stroke();
  } else if (type === "flower") {
    const pr = w * 0.105, orb = w * 0.15;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * orb, Math.sin(a) * orb, pr, 0, Math.PI * 2);
      ctx.fillStyle = "#fffdf7";
      ctx.fill();
      ctx.strokeStyle = "rgba(198,158,138,.42)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, pr * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = "#d8ae63";
    ctx.fill();
  } else if (type === "gold") {
    const s = w * 0.11;
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.5);
    ctx.lineTo(0, -s);
    ctx.lineTo(s, s * 0.4);
    ctx.closePath();
    ctx.fillStyle = "rgba(206,163,86,.94)";
    ctx.fill();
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
      decors.push({ d: op.d, type: op.decor, lx: op.lx, ly: op.ly });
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
    { color: "rose",   finish: "french",  decor: "none"   },
    { color: "rose",   finish: "french",  decor: "none"   },
    { color: "rose",   finish: "french",  decor: "none"   },
    { color: "rose",   finish: "solid",   decor: "pearl"  },
    { color: "rose",   finish: "french",  decor: "none"   },
  ];
}

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function show(id) {
  ["home", "play", "result"].forEach((s) => $("#" + s).classList.toggle("hidden", s !== id));
  state.screen = id;
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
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
  const nw = cell * 0.46, nh = nw * 1.62;
  const h = nh + 30;
  canvas.style.width = width + "px";
  canvas.style.height = h + "px";
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, h);
  design.forEach((d, i) => {
    const cx = cell * (i + 0.5), cy = 10 + nh / 2;
    paintNail(ctx, cx, cy, nw, nh, d, i * 977 + 13);
    ctx.fillStyle = "#b3a69a";
    ctx.font = '10px -apple-system,"PingFang SC",sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(FINGER_NAMES[i], cx, cy + nh / 2 + 8);
  });
}

/* ================= 工具区 ================= */

function buildTools() {
  const cr = $("#color-row");
  cr.innerHTML = "";
  COLORS.forEach((c) => {
    const b = document.createElement("button");
    b.className = "sw" + (c.id === "ivory" ? " ivory" : "");
    b.dataset.id = c.id;
    b.style.background = c.hex;
    b.title = c.name;
    if (c.id === "ivory") b.innerHTML = '<span class="tag">白</span>';
    b.onclick = () => {
      brush.color = c.id;
      // 只有橡皮时选颜色才切回实色笔；软边 / 闪粉保留笔型
      if (brush.mode === "eraser") setBrush("mid");
      syncTools();
    };
    cr.appendChild(b);
  });

  const br = $("#brush-row");
  br.innerHTML = "";
  BRUSHES.forEach((b) => {
    const el = document.createElement("button");
    el.className = "chip";
    el.dataset.id = b.id;
    el.textContent = b.name;
    el.onclick = () => {
      setBrush(b.id);
      if (b.id !== "glitter" && b.id !== "soft" && b.id !== "eraser") decorTool = null;
      syncTools();
    };
    br.appendChild(el);
  });

  const dr = $("#decor-row");
  dr.innerHTML = "";
  DECORS.filter((d) => d.id !== "none").forEach((d) => {
    const el = document.createElement("button");
    el.className = "chip";
    el.dataset.id = d.id;
    el.textContent = d.name;
    el.onclick = () => {
      decorTool = decorTool === d.id ? null : d.id;
      syncTools();
    };
    dr.appendChild(el);
  });
}

function setBrush(id) {
  const b = BRUSH_MAP[id];
  brush.mode = (id === "soft" || id === "glitter" || id === "eraser") ? id : "solid";
  if (b) brush.size = b.size;
}

function syncTools() {
  $$("#color-row .sw").forEach((el) => {
    el.classList.toggle("on", brush.mode !== "eraser" && el.dataset.id === brush.color);
  });
  $$("#brush-row .chip").forEach((el) => {
    const id = el.dataset.id;
    const on = id === "soft" || id === "glitter" || id === "eraser"
      ? brush.mode === id
      : brush.mode === "solid" && brush.size === BRUSH_MAP[id].size;
    el.classList.toggle("on", on);
  });
  $$("#decor-row .chip").forEach((el) => {
    el.classList.toggle("on", el.dataset.id === decorTool);
  });
  $("#hint").textContent = decorTool
    ? "点想放装饰的位置 —— 点一下放一个，再点装饰键可以取消。"
    : brush.mode === "eraser"
      ? "擦掉涂出去的部分，直接在指甲上来回擦。"
      : "直接用手指在指甲上涂。白色涂指尖是法式；软边笔晕开是渐变；闪粉笔撒细闪。";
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
  if (decorTool) {
    const d = nailAt(x, y);
    if (d < 0) return;
    const n = NAILS[d];
    const dx = x - n.cx, dy = y - n.cy;
    const cr = Math.cos(n.rot), sr = Math.sin(n.rot);
    const lx = dx * cr + dy * sr;
    const ly = -dx * sr + dy * cr;
    const op = { type: "decor", decor: decorTool, d, lx, ly };
    ops.push(op);
    decors.push({ type: op.decor, d, lx, ly });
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
  const pool = COLORS.filter((c) => c.lv >= 0 && c.lv <= Math.min(4, Math.floor(level / 2)));
  const base = pick(pool);
  const design = Array.from({ length: 5 }, () => ({ color: base.id, finish: "solid", decor: "none" }));

  const fpool = ["solid"];
  if (level >= 1) fpool.push("french", "ombre");
  if (level >= 3) fpool.push("glitter");
  const finish = pick(fpool);
  design.forEach((d) => (d.finish = finish));

  let accent = null;
  if (level >= 2) {
    accent = pick(pool.filter((c) => c.id !== base.id));
    design[3].color = accent.id;
  }

  const decPool = ["crystal", "pearl", "flower", "gold"];
  if (level >= 4) design[3].decor = pick(decPool);
  if (level >= 6) design[0].decor = pick(decPool);

  return { design, text: describe(design, base, finish) };
}

function describe(design, base, finish) {
  const fdesc = { solid: "", french: "，指尖要白色", ombre: "，做渐变（指尖晕浅）", glitter: "，撒一层细闪" }[finish];
  const decName = { crystal: "一颗水钻", pearl: "三颗珍珠", flower: "一朵小花", gold: "几片金箔" };
  const bits = [`${base.name}色${fdesc}`];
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
  decorTool = null;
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
  decorTool = null;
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

function countDecor(d, type) {
  return decors.filter((x) => x.d === d && x.type === type).length;
}

function score() {
  let pts = 0;
  const data = actx.getImageData(0, 0, IMG_W, IMG_H).data;
  state.order.design.forEach((t, i) => {
    const s = nailSamples && nailSamples[i];
    const need = { base: 0, white: 0, tipWhite: 0, lowBase: 0, covered: 0, tipLight: 0 };
    const baseHex = hexToRgb(hexOf(t.color));
    const baseLum = lum(baseHex.r, baseHex.g, baseHex.b);
    if (s && s.total) {
      s.items.forEach((it) => {
        const a = data[it.off + 3];
        if (a < 90) return;
        need.covered++;
        const r = data[it.off], g = data[it.off + 1], b = data[it.off + 2];
        const id = nearestId(r, g, b);
        const l = lum(r, g, b);
        if (id === t.color) {
          need.base++;
          if (it.zone === 2) need.lowBase++;
        }
        if (id === "ivory") {
          need.white++;
          if (it.zone === 0) need.tipWhite++;
        }
        if (it.zone === 0 && l > baseLum + 22) need.tipLight++;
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

    // 3) 装饰
    if (t.decor !== "none") {
      if (countDecor(i, t.decor) >= DECOR_NEED[t.decor]) pts++;
    } else if (countDecor(i, "crystal") + countDecor(i, "pearl") + countDecor(i, "flower") + countDecor(i, "gold") === 0) {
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