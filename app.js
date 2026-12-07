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

const IMG_W = 600, IMG_H = 902;

/* 手指骨架：tip 指尖点、base 指根点、wt/wb 指尖与指根半径 */
const FINGERS = [
  { d: 0, name: "拇指",   rot: -0.95,  tip: [ 50, 366], base: [230, 520], wt: 26, wb: 40 },
  { d: 1, name: "食指",   rot: -0.09,  tip: [185, 100], base: [212, 400], wt: 22, wb: 31 },
  { d: 2, name: "中指",   rot:  0.01,  tip: [331,  50], base: [334, 380], wt: 23, wb: 33 },
  { d: 3, name: "无名指", rot:  0.066, tip: [462, 100], base: [442, 400], wt: 22, wb: 31 },
  { d: 4, name: "小指",   rot:  0.117, tip: [552, 204], base: [522, 458], wt: 17, wb: 23 },
];

/* 五片甲的甲心、宽高与倾角（弧度） */
const NAILS = [
  { d: 0, name: "拇指",   cx:  82, cy: 392, w: 38, h: 72, rot: -0.95 },
  { d: 1, name: "食指",   cx: 189, cy: 141, w: 38, h: 74, rot: -0.09 },
  { d: 2, name: "中指",   cx: 331, cy:  91, w: 40, h: 82, rot:  0.01 },
  { d: 3, name: "无名指", cx: 459, cy: 142, w: 38, h: 76, rot:  0.066 },
  { d: 4, name: "小指",   cx: 548, cy: 241, w: 32, h: 66, rot:  0.117 },
];

const SKIN = {
  light: "#ffefe3",
  base:  "#f8d8c4",
  mid:   "#f2c9b1",
  dark:  "#e2ab90",
};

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

/* ================= 画手：一条完整轮廓的卡通手 ================= */

/* 手指的四个角点：TL/TR 指尖两侧，BL/BR 指根两侧 */
function fingerFrame(f) {
  const [tx, ty] = f.tip, [bx, by] = f.base;
  const dx = bx - tx, dy = by - ty, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;   // 指尖 → 指根
  const nx = -uy, ny = ux;          // 左手法线
  return {
    tx, ty, bx, by, L, ux, uy, nx, ny, r: f.wt,
    TL: [tx + nx * f.wt, ty + ny * f.wt],
    TR: [tx - nx * f.wt, ty - ny * f.wt],
    BL: [bx + nx * f.wb, by + ny * f.wb],
    BR: [bx - nx * f.wb, by - ny * f.wb],
  };
}

/* 沿左边缘：指根 → 指尖 */
function upSide(p, f) {
  const { BL, TL, L, ux, uy, nx, ny } = f;
  p.bezierCurveTo(
    BL[0] - ux * L * 0.30 + nx * 2.5, BL[1] - uy * L * 0.30 + ny * 2.5,
    TL[0] + ux * L * 0.24 + nx * 2.5, TL[1] + uy * L * 0.24 + ny * 2.5,
    TL[0], TL[1]
  );
}

/* 指尖：左 → 右，圆润略扁 */
function tipArc(p, f) {
  const { tx, ty, ux, uy, nx, ny, r, TR } = f;
  p.bezierCurveTo(
    tx - ux * r * 1.32 + nx * r * 0.30, ty - uy * r * 1.32 + ny * r * 0.30,
    tx - ux * r * 1.32 - nx * r * 0.30, ty - uy * r * 1.32 - ny * r * 0.30,
    TR[0], TR[1]
  );
}

/* 沿右边缘：指尖 → 指根 */
function downSide(p, f) {
  const { BR, TR, L, ux, uy, nx, ny } = f;
  p.bezierCurveTo(
    TR[0] + ux * L * 0.24 - nx * 2.5, TR[1] + uy * L * 0.24 - ny * 2.5,
    BR[0] - ux * L * 0.30 - nx * 2.5, BR[1] - uy * L * 0.30 - ny * 2.5,
    BR[0], BR[1]
  );
}

/* 两指之间的骨缝，向下兜一个圆滑的弧 */
function web(p, from, notch, to) {
  p.quadraticCurveTo(
    (from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 22,
    to[0], to[1]
  );
}

/* 整只手的轮廓：手腕左 → 拇指 → 四指 → 手腕右 */
function handPath() {
  const thb = fingerFrame(FINGERS[0]);
  const idx = fingerFrame(FINGERS[1]);
  const mid = fingerFrame(FINGERS[2]);
  const rng = fingerFrame(FINGERS[3]);
  const pky = fingerFrame(FINGERS[4]);

  const p = new Path2D();
  p.moveTo(262, 806);

  // 手掌左缘
  p.bezierCurveTo(212, 752, 186, 674, 166, 606);

  // 拇指外侧 → 指尖
  p.bezierCurveTo(150, 540, 70, 455, thb.TL[0], thb.TL[1]);
  tipArc(p, thb);

  // 拇指内侧 → 虎口
  p.bezierCurveTo(96, 372, 140, 420, 172, 455);
  p.quadraticCurveTo(176, 418, idx.BL[0], idx.BL[1]);

  // 食指
  upSide(p, idx); tipArc(p, idx); downSide(p, idx);
  web(p, idx.BR, [268, 400], mid.BL);

  // 中指
  upSide(p, mid); tipArc(p, mid); downSide(p, mid);
  web(p, mid.BR, [398, 396], rng.BL);

  // 无名指
  upSide(p, rng); tipArc(p, rng); downSide(p, rng);
  web(p, rng.BR, [492, 432], pky.BL);

  // 小指
  upSide(p, pky); tipArc(p, pky); downSide(p, pky);

  // 小指外侧 → 手掌右缘 → 手腕
  p.bezierCurveTo(540, 520, 506, 622, 458, 712);
  p.bezierCurveTo(432, 754, 414, 782, 398, 806);

  p.closePath();
  return p;
}

/* 每根手指的圆柱感：只裁在这根手指的柱体里，两边渐隐 */
function shadeFinger(ctx, f) {
  const { tx, ty, bx, by, L, ux, uy, nx, ny } = f;
  const mx = (tx + bx) / 2, my = (ty + by) / 2;
  const R = Math.max(f.r, f.wb) * 1.16;
  const halfW = Math.hypot(f.TL[0] - tx, f.TL[1] - ty);

  // 柱体：沿手指的胶囊
  const cap = new Path2D();
  const r = R;
  cap.moveTo(tx + nx * r, ty + ny * r);
  cap.bezierCurveTo(
    tx + nx * r - ux * L * 0.45, ty + ny * r - uy * L * 0.45,
    bx + nx * r + ux * L * 0.35, by + ny * r + uy * L * 0.35,
    bx + nx * r, by + ny * r
  );
  cap.lineTo(bx - nx * r, by - ny * r);
  cap.bezierCurveTo(
    bx - nx * r + ux * L * 0.35, by - ny * r + uy * L * 0.35,
    tx - nx * r - ux * L * 0.45, ty - ny * r - uy * L * 0.45,
    tx - nx * r, ty - ny * r
  );
  cap.bezierCurveTo(
    tx - nx * r - ux * r * 1.3, ty - ny * r - uy * r * 1.3,
    tx + nx * r - ux * r * 1.3, ty + ny * r - uy * r * 1.3,
    tx + nx * r, ty + ny * r
  );
  cap.closePath();

  ctx.save();
  ctx.clip(cap);
  const g = ctx.createLinearGradient(
    mx + nx * halfW, my + ny * halfW,
    mx - nx * halfW, my - ny * halfW
  );
  g.addColorStop(0, "rgba(255,255,255,.24)");
  g.addColorStop(0.30, "rgba(255,255,255,0)");
  g.addColorStop(0.66, "rgba(214,146,118,0)");
  g.addColorStop(0.88, "rgba(198,124,98,.10)");
  g.addColorStop(1, "rgba(190,112,88,.20)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, IMG_W, IMG_H);
  ctx.restore();
}

/* 指节与指缝的淡阴影 */
function fingerDetails(ctx) {
  FINGERS.forEach((f) => {
    const fr = fingerFrame(f);
    const { tx, ty, bx, by, L, ux, uy, r } = fr;

    // 指根关节的软阴影
    const kx = bx - ux * L * 0.10, ky = by - uy * L * 0.10;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(Math.atan2(uy, ux) - Math.PI / 2);
    const kg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.1);
    kg.addColorStop(0, "rgba(199,126,100,.07)");
    kg.addColorStop(1, "rgba(199,126,100,0)");
    ctx.fillStyle = kg;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.9, r * 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 第一指节的浅褶
    ctx.save();
    const jx = tx + ux * L * 0.46, jy = ty + uy * L * 0.46;
    ctx.translate(jx, jy);
    ctx.rotate(Math.atan2(uy, ux) - Math.PI / 2);
    ctx.strokeStyle = "rgba(196,122,98,.12)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.60, r * 0.22, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
    ctx.restore();
  });
}

/* 袖口：白色内衬 + 浅蓝毛衣 */
function drawSleeve(ctx) {
  // 白色内衬
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(228, 754);
  ctx.bezierCurveTo(234, 736, 264, 728, 316, 728);
  ctx.bezierCurveTo(368, 728, 398, 736, 404, 754);
  ctx.lineTo(412, 902);
  ctx.lineTo(220, 902);
  ctx.closePath();
  const wg = ctx.createLinearGradient(230, 732, 400, 902);
  wg.addColorStop(0, "#ffffff");
  wg.addColorStop(0.45, "#f3f5f3");
  wg.addColorStop(1, "#dfe6e4");
  ctx.fillStyle = wg;
  ctx.fill();
  ctx.strokeStyle = "rgba(150,165,165,.28)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.clip();
  ctx.strokeStyle = "rgba(160,175,175,.20)";
  ctx.lineWidth = 2;
  for (let x = 236; x < 412; x += 15) {
    ctx.beginPath();
    ctx.moveTo(x, 730);
    ctx.lineTo(x + 4, 902);
    ctx.stroke();
  }
  ctx.restore();

  // 蓝色毛衣
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(206, 786);
  ctx.bezierCurveTo(214, 772, 254, 766, 306, 766);
  ctx.bezierCurveTo(354, 766, 390, 772, 400, 786);
  ctx.lineTo(414, 902);
  ctx.lineTo(196, 902);
  ctx.closePath();
  const bg = ctx.createLinearGradient(210, 766, 400, 902);
  bg.addColorStop(0, "#d2e2e3");
  bg.addColorStop(0.55, "#bcd2d4");
  bg.addColorStop(1, "#a6bec1");
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = "rgba(118,144,147,.32)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.clip();
  ctx.strokeStyle = "rgba(255,255,255,.24)";
  ctx.lineWidth = 2;
  for (let x = 200; x < 414; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 766);
    ctx.lineTo(x + 6, 902);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(112,138,141,.14)";
  for (let x = 208; x < 414; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 766);
    ctx.lineTo(x + 6, 902);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBackOfHand(ctx) {
  const path = handPath();

  // 皮肤
  const g = ctx.createLinearGradient(180, 70, 470, 780);
  g.addColorStop(0, SKIN.light);
  g.addColorStop(0.38, SKIN.base);
  g.addColorStop(1, SKIN.mid);
  ctx.fillStyle = g;
  ctx.fill(path);

  ctx.save();
  ctx.clip(path);

  // 左上柔光
  const hl = ctx.createLinearGradient(110, 40, 440, 580);
  hl.addColorStop(0, "rgba(255,255,255,.46)");
  hl.addColorStop(0.40, "rgba(255,255,255,.06)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hl;
  ctx.fillRect(0, 0, IMG_W, IMG_H);

  // 右侧收暗
  const sh = ctx.createLinearGradient(530, 300, 450, 800);
  sh.addColorStop(0, "rgba(202,132,106,.16)");
  sh.addColorStop(1, "rgba(202,132,106,0)");
  ctx.fillStyle = sh;
  ctx.fillRect(0, 0, IMG_W, IMG_H);

  // 手背靠近指节处稍暗，手腕稍亮
  const palm = ctx.createLinearGradient(300, 400, 300, 800);
  palm.addColorStop(0, "rgba(204,134,108,.10)");
  palm.addColorStop(0.45, "rgba(204,134,108,0)");
  palm.addColorStop(1, "rgba(255,255,255,.12)");
  ctx.fillStyle = palm;
  ctx.fillRect(0, 0, IMG_W, IMG_H);

  const frames = FINGERS.map(fingerFrame);
  frames.forEach((f) => shadeFinger(ctx, f));

  // 手背上的指骨走向
  ctx.strokeStyle = "rgba(198,128,104,.08)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  [[262, 440, 250, 640], [320, 418, 314, 660], [382, 424, 396, 646]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 6, (y1 + y2) / 2, x2, y2);
    ctx.stroke();
  });

  fingerDetails(ctx);
  ctx.restore();

  // 卡通描边
  ctx.strokeStyle = "rgba(190,124,98,.50)";
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.stroke(path);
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
  drawSleeve(ctx);
  drawBackOfHand(ctx);
  NAILS.forEach((n) => paintReal(ctx, n, design[n.d], n.d === sel));
}

/* 在真甲上涂：先按甲形裁切，再上色、样式、装饰、光泽 */
function paintReal(ctx, n, cfg, active) {
  const bare = cfg.color === "bare";
  const w = n.w * 0.97, h = n.h * 0.97;

  ctx.save();
  ctx.translate(n.cx, n.cy);
  ctx.rotate(n.rot);

  ctx.save();
  nailPath(ctx, 0, 0, w, h);
  ctx.clip();

  if (!bare) {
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

    paintFinish(ctx, 0, 0, w, h, cfg, n.d * 977 + 13);
    paintDecor(ctx, 0, 0, w, h, cfg);
  }

  // 甲面高光（素甲也有）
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
  ctx.restore();

  // 甲边
  nailPath(ctx, 0, 0, w, h);
  ctx.strokeStyle = "rgba(58,28,20,.20)";
  ctx.lineWidth = 1;
  ctx.stroke();

  if (active) {
    ctx.save();
    ctx.scale(1.18, 1.12);
    nailPath(ctx, 0, 0, w, h);
    ctx.strokeStyle = "rgba(176,86,106,.9)";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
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
    drawHand($("#home-hand"), blank(), { width: homeWidth() });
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
  if (state.screen === "home") drawHand($("#home-hand"), blank(), { width: homeWidth() });
  else if (state.screen === "play" && state.design) renderHand();
});

window.addEventListener("resize", () => {
  if (state.screen === "play" && state.design) {
    renderHand();
    if (state.order) renderRef();
  } else if (state.screen === "home") {
    drawHand($("#home-hand"), blank(), { width: homeWidth() });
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

drawHand($("#home-hand"), blank(), { width: homeWidth() });
refreshHome();
buildTools();