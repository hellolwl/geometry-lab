/* Geometry lessons: solids of rotation and sphere. */
(function () {
"use strict";
var Lab = window.Lab, dec = Lab.dec, pi = Lab.pi;
var TAU = Math.PI * 2;

/* ---------- solids of rotation ---------- */
function shapeOf(mode, p) {
  var a = p.a, b = p.b, g = mode === "gap" ? p.g : 0;
  if (mode === "tri") return [[0, 0], [a, 0], [0, b]];
  return [[g, 0], [g + a, 0], [g + a, b], [g, b]];
}
function drawRotation(G, s) {
  var xAxis = s.mode === "x", pts = shapeOf(s.mode, s.p), C = G.C;
  var yaw = xAxis ? 0.55 : 0, pitch = 0.42;
  function spin(q, th) {
    return xAxis ? [q[0], q[1] * Math.cos(th), q[1] * Math.sin(th)]
                 : [q[0] * Math.cos(th), q[1], q[0] * Math.sin(th)];
  }
  function view(v) {
    var x1 = v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw);
    var z1 = -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw);
    return [x1, v[1] * Math.cos(pitch) - z1 * Math.sin(pitch),
            v[1] * Math.sin(pitch) + z1 * Math.cos(pitch)];
  }
  var maxX = Math.max.apply(null, pts.map(function (q) { return q[0]; }));
  var maxY = Math.max.apply(null, pts.map(function (q) { return q[1]; }));
  var ax0 = xAxis ? [-1.2, 0, 0] : [0, -1.2, 0];
  var ax1 = xAxis ? [maxX + 1.6, 0, 0] : [0, maxY + 1 + 0.45 * maxX, 0];
  var all = [view(ax0), view(ax1)];
  pts.forEach(function (q) {
    for (var i = 0; i < 36; i++) all.push(view(spin(q, i / 36 * TAU)));
  });
  var xs = all.map(function (v) { return v[0]; }), ys = all.map(function (v) { return v[1]; });
  var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
  var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
  var sc = Math.min((G.W - 140) / (x1 - x0), (G.H - 90) / (y1 - y0));
  function P(v) {
    var q = view(v);
    return [G.W / 2 + (q[0] - (x0 + x1) / 2) * sc, G.H / 2 + 10 - (q[1] - (y0 + y1) / 2) * sc];
  }
  G.line(P(ax0), P(ax1), C.muted, 1.5, [6, 4]);

  var sweep = s.t * TAU, n = Math.ceil(s.t * 48), quads = [];
  for (var e = 0; e < pts.length; e++) {
    var u = pts[e], w = pts[(e + 1) % pts.length];
    var onAxis = xAxis ? (u[1] === 0 && w[1] === 0) : (u[0] === 0 && w[0] === 0);
    if (onAxis) continue;
    for (var i = 0; i < n; i++) {
      var th0 = sweep * i / n, th1 = sweep * (i + 1) / n;
      var v = [spin(u, th0), spin(w, th0), spin(w, th1), spin(u, th1)];
      var depth = (view(v[0])[2] + view(v[1])[2] + view(v[2])[2] + view(v[3])[2]) / 4;
      var mid = (th0 + th1) / 2;
      quads.push({ v: v, d: depth, shade: 0.5 + 0.5 * Math.cos(mid - (xAxis ? 1.2 : 2.0)) });
    }
  }
  quads.sort(function (a, b) { return a.d - b.d; });
  quads.forEach(function (q) {
    var pp = q.v.map(P);
    G.ctx.globalAlpha = 0.82;
    G.poly(pp, q.shade > 0.55 ? C["body-a"] : C["body-b"]);
    G.ctx.globalAlpha = 1;
    G.poly([pp[1], pp[2]], null, C.edge, 1.2);
    G.poly([pp[0], pp[3]], null, C.edge, 1.2);
  });
  /* the flat shape at the current angle */
  var now = pts.map(function (q) { return P(spin(q, sweep)); });
  G.ctx.globalAlpha = 0.75; G.poly(now, C.lid); G.ctx.globalAlpha = 1;
  G.poly(now, null, C.circ, 2.5);
  G.text(xAxis ? "x-axis x轴" : "y-axis y轴", P(ax1)[0], P(ax1)[1] + (xAxis ? 16 : -10), 12, C.muted, true);
  if (s.t < 0.04) {
    var a = s.p.a, b = s.p.b, g = s.mode === "gap" ? s.p.g : 0;
    var low = P([g + a / 2, 0, 0]);
    G.text("width " + a, low[0], low[1] + 14, 13, C.ink, true);
    var side = P([g + a, s.mode === "tri" ? 0 : b / 2, 0]);
    if (s.mode === "tri") {
      var lp = P([0, b / 2, 0]);
      G.text("height " + b, lp[0] - 34, lp[1], 13, C.ink, true);
    } else {
      G.text("height " + b, side[0] + 34, side[1], 13, C.ink, true);
    }
    if (g) { var gp = P([g / 2, b, 0]); G.text("gap " + g, gp[0], gp[1] - 12, 13, C.circ, true); }
  }
  G.text("turned 转了 " + Math.round(s.t * 360) + "°", G.W / 2, 16, 14, C.ink, true);
}
Lab.lessons.rotation = {
  id: "rotation", title: "Rotate a flat shape", zh: "旋转体：平面图形转一圈得到什么？",
  tabs: [
    { id: "x", label: "About x-axis", zh: "绕 x 轴" },
    { id: "y", label: "About y-axis", zh: "绕 y 轴" },
    { id: "gap", label: "With a gap", zh: "离轴有空隙" },
    { id: "tri", label: "Triangle", zh: "三角形绕 y 轴" }
  ],
  sliders: [
    { id: "a", label: "width", zh: "横向长", min: 1, max: 6, value: 4 },
    { id: "b", label: "height", zh: "竖向高", min: 1, max: 6, value: 2 },
    { id: "g", label: "gap", zh: "空隙", min: 1, max: 4, value: 2, modes: ["gap"] }
  ],
  duration: function () { return 6; },
  draw: drawRotation,
  caption: function (s) {
    if (s.t < 0.04) return ["Guess first: what solid will it make?", "先猜：转一圈会变成什么立体？再按播放。"];
    if (s.t < 0.999) return ["Every point travels in a circle around the axis.", "每个点都绕着轴画一个圆。"];
    var m = {
      x: ["A cylinder lying down.", "躺着的圆柱：轴方向的长是 h，离轴最远距离是 r。"],
      y: ["A cylinder standing up.", "立着的圆柱：这次 h 是竖向高，r 是横向长。"],
      gap: ["A tube: big cylinder minus the hole.", "空心管：大圆柱减去中间的洞。"],
      tri: ["A cone.", "圆锥：直角三角形绕一条直角边旋转。"]
    };
    return m[s.mode];
  },
  rows: function (s) {
    var a = s.p.a, b = s.p.b, g = s.p.g;
    if (s.mode === "x" || s.mode === "y") {
      var h = s.mode === "x" ? a : b, r = s.mode === "x" ? b : a;
      return ["① Along the axis 沿轴方向: h = <b>" + h + "</b>",
        '② <span class="o">Farthest from the axis 离轴最远</span>: r = <b>' + r + "</b>",
        "③ V = πr²h = π × " + r + "² × " + h + " = <b>" + pi(r * r * h) + "</b> units³"];
    }
    if (s.mode === "gap") {
      var R = g + a;
      return ["Outer radius 外半径: R = gap + width = " + g + " + " + a + " = <b>" + R + "</b>",
        "Inner radius 内半径: r = gap = <b>" + g + "</b>",
        "V = πR²h − πr²h = " + pi(R * R * b) + " − " + pi(g * g * b) + " = <b>" + pi((R * R - g * g) * b) + "</b> units³",
        "Not 不是 π(R − r)²h = " + pi(a * a * b)];
    }
    return ["Along the axis 沿轴方向: h = <b>" + b + "</b>",
      '<span class="o">Farthest from the axis 离轴最远</span>: r = <b>' + a + "</b>",
      "V = ⅓πr²h = ⅓ × π × " + a + "² × " + b + " = <b>" + Lab.piFrac(a * a * b, 3) + "</b> units³"];
  }
};
Lab.mistakes.rotation = [
  "先找轴。<b>沿轴方向</b>的长度是 h，<b>垂直于轴</b>的最远距离是 r。轴一换，r 和 h 通常也换。",
  "有空隙时要先分别平方再相减：πR²h − πr²h。",
  "题目写 <i>exact</i> 就保留 π，不要换成小数。体积单位是 units³。"
];
Lab.quizzes.rotation = [
  { q: "A 5 (along x) by 3 (along y) rectangle with a corner at the origin turns about the x-axis. Volume?",
    zh: "长方形沿 x 方向 5、沿 y 方向 3，绕 x 轴旋转，体积？",
    options: ["75π", "45π", "15π"], answer: 1, why: " h = 5, r = 3, V = π × 9 × 5 = 45π。" },
  { q: "Same rectangle, about the y-axis. Volume?", zh: "同一个长方形改绕 y 轴，体积？",
    options: ["75π", "45π", "30π"], answer: 0, why: " h = 3, r = 5, V = π × 25 × 3 = 75π。" },
  { q: "A right triangle: 3 along x, 4 along y, turned about the y-axis. Volume?",
    zh: "直角三角形，x 方向直角边 3，y 方向直角边 4，绕 y 轴。",
    options: ["36π", "16π", "12π"], answer: 2, why: " 圆锥 r = 3, h = 4, V = ⅓ × π × 9 × 4 = 12π。" }
];

/* ---------- sphere ---------- */
function drawSphereVol(G, s) {
  var C = G.C, r = s.p.r, y = 0.9 * s.t * r;
  var R = Math.min(G.W / 4 - 14, 72), xl = G.W / 4, xr = 3 * G.W / 4;
  var base = 44 + R, k = y / r, yy = base - k * R, rho = Math.sqrt(Math.max(0, 1 - k * k)) * R;
  G.text("Hemisphere 半球", xl, 16, 13, C.ink, true);
  G.text("Cylinder − cone", xr, 10, 13, C.ink, true);
  G.text("圆柱挖掉圆锥", xr, 27, 12, C.ink, false);
  var dome = [];
  for (var i = 0; i <= 50; i++) {
    var a = Math.PI * i / 50;
    dome.push([xl - R * Math.cos(a), base - R * Math.sin(a)]);
  }
  G.poly(dome, C["body-top"], C.edge, 1.8);
  G.poly([[xr - R, base - R], [xr, base], [xr - R, base]], C["body-top"]);
  G.poly([[xr + R, base - R], [xr, base], [xr + R, base]], C["body-top"]);
  G.poly([[xr - R, base - R], [xr + R, base - R], [xr + R, base], [xr - R, base]], null, C.edge, 1.8);
  G.line([xr - R, base - R], [xr, base], C.edge, 1.5);
  G.line([xr + R, base - R], [xr, base], C.edge, 1.5);
  /* cut line */
  G.line([8, yy], [G.W - 8, yy], C.muted, 1, [5, 4]);
  G.line([xl - rho, yy], [xl + rho, yy], C.circ, 4);
  var inner = k * R;
  G.line([xr - R, yy], [xr - inner, yy], C.circ, 4);
  G.line([xr + inner, yy], [xr + R, yy], C.circ, 4);
  G.text("cut height 切的高度 y = " + dec(y, 1), G.W / 2, base + 18, 13, C.ink, true);
  /* top views of the two slices */
  var cy = base + 38 + R;
  G.circle(xl, cy, R, null, C.muted, 1);
  G.circle(xl, cy, rho, C.circ, C.edge, 1.2);
  G.circle(xr, cy, R, C.circ, C.edge, 1.2);
  G.circle(xr, cy, inner, C.card, C.edge, 1.2);
  var area = "π(" + r * r + " − " + dec(y * y, 2) + ")";
  G.text(area, xl, cy + R + 16, 13, C.ink, true);
  G.text(area, xr, cy + R + 16, 13, C.ink, true);
  G.text("=", G.W / 2, cy, 28, C.ink, true);
}
function drawSphereArea(G, s) {
  var C = G.C, r = s.p.r, ctx = G.ctx;
  var R = Math.min(G.W / 4 - 14, 76), xl = G.W / 4, xr = 3 * G.W / 4, mid = 150;
  var level = mid + R - 2 * R * s.t, band = 10;
  G.text("Sphere 球面", xl, 22, 13, C.ink, true);
  G.text("Cylinder side 圆柱侧面", xr, 22, 13, C.ink, true);
  G.circle(xl, mid, R, C.card);
  ctx.fillStyle = C.card; ctx.fillRect(xr - R, mid - R, 2 * R, 2 * R);
  ctx.save();
  ctx.beginPath(); ctx.arc(xl, mid, R, 0, TAU); ctx.clip();
  ctx.fillStyle = C["body-top"]; ctx.fillRect(xl - R, level, 2 * R, mid + R - level);
  ctx.fillStyle = C.circ; ctx.fillRect(xl - R, level - band / 2, 2 * R, band);
  ctx.restore();
  ctx.fillStyle = C["body-top"]; ctx.fillRect(xr - R, level, 2 * R, mid + R - level);
  ctx.save();
  ctx.beginPath(); ctx.rect(xr - R, mid - R, 2 * R, 2 * R); ctx.clip();
  ctx.fillStyle = C.circ; ctx.fillRect(xr - R, level - band / 2, 2 * R, band);
  ctx.restore();
  G.circle(xl, mid, R, null, C.edge, 1.8);
  G.poly([[xr - R, mid - R], [xr + R, mid - R], [xr + R, mid + R], [xr - R, mid + R]], null, C.edge, 1.8);
  G.line([8, level], [G.W - 8, level], C.muted, 1, [5, 4]);
  var done = 2 * r * s.t;
  G.text("filled height 涂色高度 = " + dec(done, 1) + " / " + 2 * r, G.W / 2, mid + R + 24, 13, C.ink, true);
  G.text("area 面积 = 2π × " + r + " × " + dec(done, 1), G.W / 2, mid + R + 50, 14, C.ink, true);
  G.text("= " + dec(2 * r * done, 1) + "π  (both 两边相同)", G.W / 2, mid + R + 74, 15, C.circ, true);
}
Lab.lessons.sphere = {
  id: "sphere", title: "Sphere: where do the formulas come from?", zh: "球体：公式是怎么推出来的？",
  tabs: [
    { id: "vol", label: "Volume", zh: "体积" },
    { id: "area", label: "Surface area", zh: "表面积" }
  ],
  sliders: [{ id: "r", label: "radius r", zh: "半径", min: 1, max: 6, value: 3 }],
  duration: function () { return 7; },
  draw: function (G, s) { (s.mode === "vol" ? drawSphereVol : drawSphereArea)(G, s); },
  caption: function (s) {
    if (s.mode === "vol") {
      if (s.t < 0.04) return ["Cut both solids at the same height.", "两个立体在同一高度切一刀，比较橙色截面。"];
      if (s.t < 0.999) return ["Disk on the left, ring on the right. Same area!", "左边是圆片，右边是圆环，面积一直相等。"];
      return ["Equal slices at every height, so equal volumes.", "每个高度截面都相等，所以体积相等。"];
    }
    if (s.t < 0.04) return ["A cylinder just wraps the sphere: radius r, height 2r.", "圆柱刚好套住球：半径 r，高 2r。"];
    if (s.t < 0.999) return ["Matching bands have the same area.", "同样高度的两条带子，面积相同。"];
    return ["Sphere area = cylinder side area = 4πr².", "球的表面积 = 外接圆柱的侧面积 = 4πr²。"];
  },
  rows: function (s) {
    var r = s.p.r, c = r * r * r;
    if (s.mode === "vol") {
      return ["Disk radius 圆片半径 (勾股定理): ρ² = r² − y²，面积 π(r² − y²)",
        "Ring 圆环: πr² − πy² = π(r² − y²)　(圆锥在高 y 处半径就是 y)",
        "Cavalieri 祖暅原理: 半球 = 圆柱 − 圆锥",
        "Hemisphere 半球: πr²·r − ⅓πr²·r = ⅔πr³ = <b>" + Lab.piFrac(2 * c, 3) + "</b>",
        "Sphere 球: 2 × ⅔πr³ = <b>⁴⁄₃πr³ = " + Lab.piFrac(4 * c, 3) + "</b> units³"];
    }
    return ["Band on the sphere 球上的带子: 周长变小，乘 ρ/r",
      "But it is tilted, so wider 但带子是斜的，宽度变大，乘 r/ρ",
      "(ρ/r) × (r/ρ) = 1，两个变化抵消（带子越窄越精确）",
      "S = 2πr × 2r = <b>4πr² = " + pi(4 * r * r) + "</b> units²"];
  }
};
Lab.mistakes.sphere = [
  "体积是 r <b>立方</b>，表面积是 r <b>平方</b>。",
  "题目给直径时先除以 2。",
  "实心半球总表面积 = 曲面 2πr² + 底面圆 πr² = <b>3πr²</b>。开口的碗只算需要的面。"
];
Lab.quizzes.sphere = [
  { q: "A ball has radius 6. Volume?", zh: "球半径 6，体积？",
    options: ["144π", "288π", "864π"], answer: 1, why: " ⁴⁄₃ × π × 216 = 288π。" },
  { q: "A ball has diameter 6. Surface area?", zh: "球直径 6，表面积？",
    options: ["36π", "144π", "12π"], answer: 0, why: " r = 3, 4π × 9 = 36π。" },
  { q: "Total surface area of a solid hemisphere with r = 3?", zh: "实心半球 r = 3，总表面积？",
    options: ["18π", "36π", "27π"], answer: 2, why: " 2π × 9 + π × 9 = 27π。" }
];

/* ---------- extras for the cylinder and cone pages ---------- */
Lab.quizzes.cylinder = [
  { q: "r = 3, h = 5. Volume?", zh: "r = 3, h = 5，体积？",
    options: ["30π", "45π", "75π"], answer: 1, why: " π × 9 × 5 = 45π。" },
  { q: "A can label: diameter 8, height 10. Label area?", zh: "罐头直径 8、高 10，标签面积？",
    options: ["80π", "160π", "112π"], answer: 0, why: " 周长 8π，乘高 10 = 80π。" }
];
Lab.quizzes.cone = [
  { q: "r = 3, h = 4. Volume?", zh: "r = 3, h = 4，体积？",
    options: ["36π", "15π", "12π"], answer: 2, why: " ⅓ × π × 9 × 4 = 12π。" },
  { q: "Diameter 12, height 8. Side area?", zh: "直径 12、高 8，侧面积？",
    options: ["48π", "60π", "120π"], answer: 1, why: " r = 6, ℓ = √(36 + 64) = 10, πrℓ = 60π。" }
];
})();
