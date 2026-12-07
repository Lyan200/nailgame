/* 指尖小铺 · 美甲屋
   手是 hand.png（像素画风底图），指甲用 Canvas 涂在上面。 */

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
];
const COLOR_MAP = Object.fromEntries(COLORS.map((c) => [c.id, c]));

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

/* ================= 画手 ================= */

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
    // 底图还没加载完：先铺一块淡肤色的底，避免闪空白
    ctx.fillStyle = "#f8d8c4";
    ctx.fillRect(0, 0, IMG_W, IMG_H);
  }
  NAILS.forEach((n) => paintReal(ctx, n, design[n.d], n.d === sel));
}

/* 甲床蒙版：从底图里抠出来的五片指甲，涂色都按它裁切 */
const MASK_IMG = new Image();
let maskReady = false;
MASK_IMG.onload = () => { maskReady = true; redrawAll(); };
MASK_IMG.src = "nails_mask.png";

let scratch = null;
function scratchCtx() {
  if (!scratch) {
    scratch = document.createElement("canvas");
    scratch.width = IMG_W;
    scratch.height = IMG_H;
  }
  return scratch.getContext("2d");
}

/* 在真甲上涂：先离屏画甲，再用蒙版裁成甲床形状，贴回手上 */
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

  // 底色：留一点真甲本身的质感
  ctx.globalAlpha = 0.90;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, shade(col, 0.12));
  g.addColorStop(0.30, col);
  g.addColorStop(0.84, shade(col, -0.08));
  g.addColorStop(1, shade(col, -0.26));
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.globalAlpha = 1;

  // 甲面弧：两侧收暗
  const vg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  vg.addColorStop(0, "rgba(46,20,14,.28)");
  vg.addColorStop(0.17, "rgba(46,20,14,0)");
  vg.addColorStop(0.83, "rgba(46,20,14,0)");
  vg.addColorStop(1, "rgba(46,20,14,.30)");
  ctx.fillStyle = vg;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  paintFinish(ctx, 0, 0, w, h, cfg, seed);
  paintDecor(ctx, 0, 0, w, h, cfg);

  // 甲面高光
  const lg = ctx.createLinearGradient(-w * 0.4, -h * 0.5, w * 0.12, h * 0.42);
  lg.addColorStop(0, "rgba(255,255,255,.58)");
  lg.addColorStop(0.42, "rgba(255,255,255,.07)");
  lg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.ellipse(-w * 0.13, -h * 0.15, w * 0.25, h * 0.29, -0.32, 0, Math.PI * 2);
  ctx.fill();

  // 甲根压暗一点，贴住皮肤
  const cg = ctx.createLinearGradient(0, h * 0.5 - h * 0.18, 0, h * 0.5);
  cg.addColorStop(0, "rgba(255,255,255,0)");
  cg.addColorStop(0.75, "rgba(84,44,32,.10)");
  cg.addColorStop(1, "rgba(84,44,32,.26)");
  ctx.fillStyle = cg;
  ctx.fillRect(-w / 2, h * 0.5 - h * 0.18, w, h * 0.18);
}

/* 样式：纯色 / 法式 / 渐变 / 细闪（坐标都在甲心） */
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

/* 装饰：水钻 / 珍珠 / 小花 / 金箔 */
function paintDecor(ctx, cx, cy, w, h, cfg) {
  if (cfg.color === "bare" || cfg.decor === "none") return;

  if (cfg.decor === "crystal") {
    const dx = cx, dy = cy + h * 0.04, s = w * 0.24;
    ctx.beginPath();
    ctx.moveTo(dx, dy - s);
    ctx.lineTo(dx + s * 0.74, dy);
    ctx.lineTo(dx, dy + s * 1.06);
    ctx.lineTo(dx - s * 0.74, dy);
    ctx.closePath();
    const dg = ctx.createLinearGradient(dx - s, dy - s, dx + s, dy + s);
    dg.addColorStop(0, "#ffffff");
    dg.addColorStop(0.5, "#dfe6f0");
    dg.addColorStop(1, "#ffffff");
    ctx.fillStyle = dg;
    ctx.fill();
    ctx.strokeStyle = "rgba(120,130,150,.28)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dx - s * 0.74, dy);
    ctx.lineTo(dx + s * 0.74, dy);
    ctx.strokeStyle = "rgba(120,130,150,.22)";
    ctx.stroke();
  } else if (cfg.decor === "pearl") {
    const py = cy + h * 0.16, pr = w * 0.10;
    [-0.21, 0, 0.21].forEach((k) => {
      ctx.beginPath();
      ctx.arc(cx + w * k, py, pr, 0, Math.PI * 2);
      const pg2 = ctx.createRadialGradient(cx + w * k - pr * 0.3, py - pr * 0.4, pr * 0.1, cx + w * k, py, pr);
      pg2.addColorStop(0, "#fffdf9");
      pg2.addColorStop(1, "#e6d5c1");
      ctx.fillStyle = pg2;
      ctx.fill();
      ctx.strokeStyle = "rgba(196,160,140,.35)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    });
  } else if (cfg.decor === "flower") {
    const fx = cx, fy = cy + h * 0.02, pr = w * 0.082, orb = w * 0.12;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * orb, fy + Math.sin(a) * orb, pr, 0, Math.PI * 2);
      ctx.fillStyle = "#fffdf7";
      ctx.fill();
      ctx.strokeStyle = "rgba(198,158,138,.42)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(fx, fy, pr * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = "#d8ae63";
    ctx.fill();
  } else if (cfg.decor === "gold") {
    const fl = [
      [cx - w * 0.12, cy - h * 0.16, w * 0.075],
      [cx + w * 0.14, cy - h * 0.05, w * 0.06],
      [cx - w * 0.02, cy + h * 0.09, w * 0.05],
    ];
    fl.forEach(([x, y, s]) => {
      ctx.beginPath();
      ctx.moveTo(x - s, y + s * 0.5);
      ctx.lineTo(x, y - s);
      ctx.lineTo(x + s, y + s * 0.4);
      ctx.closePath();
      ctx.fillStyle = "rgba(206,163,86,.94)";
      ctx.fill();
    });
  }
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
  design: null,     // 当前手上涂的 5 个指甲
  order: null,      // { design, text }
  target: -1,       // -1 整只手
  free: false,
  picked: null,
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

const blank = () =>
  Array.from({ length: 5 }, () => ({ color: "bare", finish: "solid", decor: "none" }));

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function show(id) {
  ["home", "play", "result"].forEach((s) => $("#" + s).classList.toggle("hidden", s !== id));
  state.screen = id;
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

/* ================= 渲染 ================= */

/* 封面那只手的宽度：跟着容器走，排版完成后重画一次 */
function homeWidth() {
  const el = document.querySelector(".home-hand");
  const w = el ? el.clientWidth : 0;
  return Math.round(Math.max(240, Math.min(320, w || 300)));
}

let handW = 340;

function renderHand() {
  const wrap = $(".hand-wrap");
  handW = Math.min(400, Math.max(260, wrap.clientWidth - 8));
  drawHand($("#hand"), state.design, { width: handW, selected: state.target });
}

/* 照片还没加载回来时，加载完补一次 */
function redrawAll() {
  if (state.screen === "play" && state.design) {
    renderHand();
    if (state.order) renderRef();
  } else if (state.screen === "result" && state.design) {
    drawHand($("#res-yours"), state.design, { width: 140 });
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

/* ---- 工具区 ---- */

function applyTo(cfgPatch) {
  const ids = state.target === -1 ? [0, 1, 2, 3, 4] : [state.target];
  ids.forEach((i) => Object.assign(state.design[i], cfgPatch));
  renderHand();
  syncTools();
}

function syncTools() {
  const idx = state.target === -1 ? [0, 1, 2, 3, 4] : [state.target];
  const allSame = (k) => idx.every((i) => state.design[i][k] === state.design[idx[0]][k]);

  $$("#color-row .sw").forEach((el) => {
    el.classList.toggle("on", allSame("color") && state.design[idx[0]].color === el.dataset.id);
  });
  $$("#finish-row .chip").forEach((el) => {
    el.classList.toggle("on", allSame("finish") && state.design[idx[0]].finish === el.dataset.id);
  });
  $$("#decor-row .chip").forEach((el) => {
    el.classList.toggle("on", allSame("decor") && state.design[idx[0]].decor === el.dataset.id);
  });
  $$(".tchip").forEach((el) => el.classList.toggle("on", Number(el.dataset.t) === state.target));
}

function buildTools() {
  const cr = $("#color-row");
  cr.innerHTML = "";
  COLORS.forEach((c) => {
    const b = document.createElement("button");
    b.className = "sw";
    b.dataset.id = c.id;
    b.style.background = c.hex;
    b.title = c.name;
    b.onclick = () => applyTo({ color: c.id });
    cr.appendChild(b);
  });

  const fr = $("#finish-row");
  fr.innerHTML = "";
  FINISHES.forEach((f) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.dataset.id = f.id;
    b.textContent = f.name;
    b.onclick = () => applyTo({ finish: f.id });
    fr.appendChild(b);
  });

  const dr = $("#decor-row");
  dr.innerHTML = "";
  DECORS.forEach((d) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.dataset.id = d.id;
    b.textContent = d.name;
    b.onclick = () => applyTo({ decor: d.id });
    dr.appendChild(b);
  });
}

/* ---- 点指甲选中 ---- */

function hitTest(ev) {
  const c = $("#hand");
  const r = c.getBoundingClientRect();
  const x = ((ev.clientX - r.left) / r.width) * IMG_W;
  const y = ((ev.clientY - r.top) / r.height) * IMG_H;
  let best = -2, bestD = 1e9;
  NAILS.forEach((n) => {
    const dx = x - n.cx, dy = y - n.cy;
    const cr = Math.cos(n.rot), sr = Math.sin(n.rot);
    const lx = dx * cr + dy * sr;
    const ly = -dx * sr + dy * cr;
    const q = (lx / (n.w / 2 + 16)) ** 2 + (ly / (n.h / 2 + 16)) ** 2;
    if (q < 1 && q < bestD) { bestD = q; best = n.d; }
  });
  return best;
}

$("#hand").addEventListener("click", (ev) => {
  const d = hitTest(ev);
  if (d === -2) return;
  state.target = d;
  syncTools();
  renderHand();
});

/* ================= 订单 ================= */

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

function makeOrder(level) {
  const pool = COLORS.filter((c) => c.lv <= Math.min(4, Math.floor(level / 2)));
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
  const fdesc = { solid: "", french: "，做法式白边", ombre: "，做渐变", glitter: "，撒一层细闪" }[finish];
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
  state.design = blank();
  state.target = -1;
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
  state.design = blank();
  state.target = -1;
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

function score() {
  let pts = 0;
  state.order.design.forEach((t, i) => {
    const c = state.design[i];
    if (c.color === t.color) pts++;
    if (c.finish === t.finish) pts++;
    if (c.decor === t.decor) pts++;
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

  drawHand($("#res-yours"), state.design, { width: 140 });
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

$$(".tchip").forEach((el) => {
  el.onclick = () => { state.target = Number(el.dataset.t); syncTools(); renderHand(); };
});

window.addEventListener("load", () => {
  if (state.screen === "home") drawHand($("#home-hand"), coverDesign(), { width: homeWidth() });
  else if (state.screen === "play" && state.design) renderHand();
});

window.addEventListener("resize", () => {
  if (state.screen === "play" && state.design) {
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