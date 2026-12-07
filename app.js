/* 指尖小铺 · 美甲屋
   纯前端：手和指甲全部用 Canvas 画出来，没有任何外部图片素材。 */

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

const W = 520, H = 560;
const YOFF = 158;          // 画面从这里往下裁掉空白
const VH = H - YOFF;       // 实际显示高度

/* 每根手指：base 起点、倾角、长度、粗细，d 是设计数组里的下标 */
const FINGERS = [
  { d: 0, name: "拇指",   bx: 122, by: 476, ang: -0.62, len: 132, w: 60 },
  { d: 1, name: "食指",   bx: 340, by: 392, ang:  0.05, len: 176, w: 64 },
  { d: 2, name: "中指",   bx: 268, by: 386, ang:  0.00, len: 206, w: 68 },
  { d: 3, name: "无名指", bx: 196, by: 392, ang: -0.02, len: 180, w: 64 },
  { d: 4, name: "小指",   bx: 124, by: 404, ang: -0.10, len: 128, w: 56 },
];
const DRAW_ORDER = [4, 3, 2, 1, 0]; // 小指 → 拇指（拇指压在最上面）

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
function skinAt(x) {
  const t = Math.max(0, Math.min(1, (x - 86) / 292));
  const a = hexToRgb("#f9e8dc"), b = hexToRgb("#e8c3b0");
  const m = (i) => Math.round(a[i] + (b[i] - a[i]) * t);
  return `rgb(${m("r")},${m("g")},${m("b")})`;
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

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
  const rr = Array.isArray(r) ? r[0] : r;
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* 指甲形状：指尖略方，甲根圆润 */
function nailRadius(w, h) {
  const s = Math.min(w, h);
  return [s * 0.36, s * 0.36, s * 0.5, s * 0.5];
}

function drawHand(canvas, design, opts = {}) {
  const sel = opts.selected === undefined ? -1 : opts.selected;
  const wrap = opts.width || 340;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = wrap / W;
  canvas.style.width = wrap + "px";
  canvas.style.height = (VH * scale).toFixed(1) + "px";
  canvas.width = Math.round(wrap * dpr);
  canvas.height = Math.round(VH * scale * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, -YOFF * dpr * scale);
  ctx.clearRect(0, YOFF, W, VH);

  /* ---- 手掌 ---- */
  const pg = ctx.createLinearGradient(86, 0, 378, 0);
  pg.addColorStop(0, "#f9e8dc");
  pg.addColorStop(0.55, "#f2d9cb");
  pg.addColorStop(1, "#e6c0ad");
  roundRect(ctx, 86, 370, 292, 188, 70);
  ctx.fillStyle = pg;
  ctx.fill();

  // 掌心柔光
  ctx.save();
  roundRect(ctx, 86, 370, 292, 188, 70);
  ctx.clip();
  const hl = ctx.createRadialGradient(210, 452, 10, 210, 452, 150);
  hl.addColorStop(0, "rgba(255,255,255,.30)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hl;
  ctx.fillRect(80, 360, 300, 200);
  const ws = ctx.createLinearGradient(0, 520, 0, 560);
  ws.addColorStop(0, "rgba(150,95,80,0)");
  ws.addColorStop(1, "rgba(150,95,80,.14)");
  ctx.fillStyle = ws;
  ctx.fillRect(80, 515, 300, 50);
  ctx.restore();

  /* ---- 手指 ---- */
  DRAW_ORDER.forEach((d) => {
    const f = FINGERS.find((x) => x.d === d);
    drawFinger(ctx, f, design[d], d === sel);
  });
}

function drawFinger(ctx, f, nail, active) {
  ctx.save();
  ctx.translate(f.bx, f.by);
  ctx.rotate(f.ang);

  const base = skinAt(f.bx);
  const g = ctx.createLinearGradient(-f.w / 2, 0, f.w / 2, 0);
  g.addColorStop(0, shade("#f9e8dc", 0));
  g.addColorStop(0.45, base);
  g.addColorStop(1, "rgba(199,148,128,.72)");

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -(f.len - f.w / 2));
  ctx.lineWidth = f.w;
  ctx.lineCap = "round";
  ctx.strokeStyle = g;
  ctx.stroke();

  // 指节
  ctx.strokeStyle = "rgba(178,124,105,.13)";
  ctx.lineWidth = 1.2;
  ctx.lineCap = "round";
  [0.17, 0.26].forEach((k) => {
    const y = -f.len * k;
    const half = f.w * 0.17;
    ctx.beginPath();
    ctx.moveTo(-half, y);
    ctx.quadraticCurveTo(0, y + 2, half, y);
    ctx.stroke();
  });

  // 甲床
  const nw = f.w - 18, nh = nw * 1.46, ny = -(f.len - 42);
  ctx.save();
  roundRect(ctx, -nw / 2, ny - nh / 2, nw, nh, nailRadius(nw, nh));
  ctx.fillStyle = "#efccbe";
  ctx.fill();
  ctx.clip();
  const bg = ctx.createLinearGradient(0, ny - nh / 2, 0, ny + nh / 2);
  bg.addColorStop(0, "rgba(255,255,255,.34)");
  bg.addColorStop(0.6, "rgba(255,255,255,0)");
  bg.addColorStop(1, "rgba(140,90,75,.16)");
  ctx.fillStyle = bg;
  ctx.fillRect(-nw / 2, ny - nh / 2, nw, nh);
  ctx.restore();

  // 指甲油
  paintNail(ctx, 0, ny, nw, nh, nail, f.d * 977 + 13);

  if (active) {
    ctx.save();
    const r2 = nailRadius(nw, nh).map((v) => v + 4);
    roundRect(ctx, -nw / 2 - 5, ny - nh / 2 - 5, nw + 10, nh + 10, r2);
    ctx.strokeStyle = "rgba(176,86,106,.85)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function paintNail(ctx, cx, cy, w, h, cfg, seed) {
  const bare = cfg.color === "bare";
  const col = bare ? "#e9c3b3" : (COLOR_MAP[cfg.color] || COLORS[0]).hex;
  const r = nailRadius(w, h);
  const top = cy - h / 2, bot = cy + h / 2;

  ctx.save();
  roundRect(ctx, cx - w / 2, top, w, h, r);
  ctx.clip();

  // 底色
  const g = ctx.createLinearGradient(0, top, 0, bot);
  g.addColorStop(0, shade(col, 0.18));
  g.addColorStop(0.52, col);
  g.addColorStop(1, shade(col, -0.16));
  ctx.fillStyle = g;
  ctx.fillRect(cx - w / 2, top, w, h);

  if (bare) {
    ctx.fillStyle = "rgba(255,255,255,.18)";
    ctx.fillRect(cx - w / 2, top, w, h * 0.45);
  } else if (cfg.finish === "french") {
    ctx.beginPath();
    ctx.ellipse(cx, top - h * 0.13, w * 0.74, h * 0.40, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#fdf6ee";
    ctx.fill();
  } else if (cfg.finish === "ombre") {
    const og = ctx.createLinearGradient(0, bot, 0, top);
    og.addColorStop(0, "rgba(255,255,255,.74)");
    og.addColorStop(0.55, "rgba(255,255,255,.16)");
    og.addColorStop(1, "rgba(64,26,16,.12)");
    ctx.fillStyle = og;
    ctx.fillRect(cx - w / 2, top, w, h);
  } else if (cfg.finish === "glitter") {
    const rnd = mulberry32(seed);
    for (let i = 0; i < 40; i++) {
      const x = cx + (rnd() - 0.5) * (w - 3);
      const y = top + rnd() * h;
      const rr = 0.6 + rnd() * 1.4;
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.85)" : "rgba(236,206,148,.92)";
      ctx.fill();
    }
  }

  // 装饰
  if (bare) {
    // 素甲不贴装饰
  } else if (cfg.decor === "crystal") {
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
    const py = cy + h * 0.18, pr = w * 0.095;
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
    const fx = cx, fy = cy + h * 0.02, pr = w * 0.078, orb = w * 0.118;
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
      [cx - w * 0.12, cy - h * 0.16, w * 0.07],
      [cx + w * 0.14, cy - h * 0.05, w * 0.055],
      [cx - w * 0.02, cy + h * 0.09, w * 0.045],
    ];
    fl.forEach(([x, y, s]) => {
      ctx.beginPath();
      ctx.moveTo(x - s, y + s * 0.5);
      ctx.lineTo(x, y - s);
      ctx.lineTo(x + s, y + s * 0.4);
      ctx.closePath();
      ctx.fillStyle = "rgba(206,163,86,.92)";
      ctx.fill();
    });
  }

  // 光泽
  ctx.save();
  ctx.globalAlpha = 0.55;
  const lg = ctx.createLinearGradient(cx - w * 0.5, top, cx + w * 0.3, bot);
  lg.addColorStop(0, "rgba(255,255,255,.85)");
  lg.addColorStop(0.45, "rgba(255,255,255,.12)");
  lg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.15, cy - h * 0.13, w * 0.23, h * 0.33, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();

  // 描边
  roundRect(ctx, cx - w / 2, top, w, h, r);
  ctx.strokeStyle = "rgba(70,38,30,.13)";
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

let handW = 340;

function renderHand() {
  const wrap = $(".hand-wrap");
  handW = Math.min(420, Math.max(260, wrap.clientWidth - 8));
  drawHand($("#hand"), state.design, { width: handW, selected: state.target });
}

function renderRef() {
  const w = Math.min(320, $(".ref-wrap").clientWidth || 300);
  drawStrip($("#ref"), state.order.design, w);
}

/* 订单卡上的「五只指甲」对照条 */
function drawStrip(canvas, design, width) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cell = width / 5;
  const nw = cell * 0.52, nh = nw * 1.5;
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
  const x = ((ev.clientX - r.left) / r.width) * W;
  const y = ((ev.clientY - r.top) / r.height) * VH + YOFF;
  for (const f of FINGERS) {
    const dx = x - f.bx, dy = y - f.by;
    const lx = dx * Math.cos(f.ang) + dy * Math.sin(f.ang);
    const ly = -dx * Math.sin(f.ang) + dy * Math.cos(f.ang);
    const nw = f.w - 18, nh = nw * 1.46, ny = -(f.len - 42);
    if (Math.abs(lx) <= nw / 2 + 8 && Math.abs(ly - ny) <= nh / 2 + 10) return f.d;
  }
  return -2;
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

window.addEventListener("resize", () => {
  if (state.screen === "play" && state.design) {
    renderHand();
    if (state.order) renderRef();
  } else if (state.screen === "home") {
    drawHand($("#home-hand"), blank(), { width: Math.min(300, window.innerWidth - 60) });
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

drawHand($("#home-hand"), blank(), { width: Math.min(300, window.innerWidth - 60) });
refreshHome();
buildTools();