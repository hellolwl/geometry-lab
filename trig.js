/* Basic trigonometry lessons: ratios, special angles, unit circle. */
(function () {
"use strict";
var Lab = window.Lab, dec = Lab.dec;
var RAD = Math.PI / 180;
function lerp(a, b, x) { return a + (b - a) * x; }
function clamp(x) { return Math.max(0, Math.min(1, x)); }
function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

/* ---------- sin, cos, tan ---------- */
/* Which sides each ratio uses: o = opposite, a = adjacent, h = hypotenuse */
var USE = { sin: ["o", "h"], cos: ["a", "h"], tan: ["o", "a"] };
var NAME = { o: "opposite 对边", a: "adjacent 邻边", h: "hypotenuse 斜边" };
function sides(s) {
  var th = s.p.th * RAD, hyp = lerp(5, 10, s.t);
  var across = hyp * Math.cos(th), up = hyp * Math.sin(th);
  /* seen from angle B the two legs swap roles */
  return { hyp: hyp, across: across, up: up,
           o: s.flip ? across : up, a: s.flip ? up : across, h: hyp,
           angle: s.flip ? 90 - s.p.th : s.p.th };
}
function drawRatios(G, s) {
  var C = G.C, v = sides(s), th = s.p.th * RAD;
  var sc = Math.min((G.W - 130) / (10 * Math.cos(th)), (G.H - 110) / (10 * Math.sin(th)));
  var ox = (G.W - 10 * Math.cos(th) * sc) / 2, oy = (G.H + 10 * Math.sin(th) * sc) / 2;
  var A = [ox, oy], Cc = [ox + v.across * sc, oy], B = [Cc[0], oy - v.up * sc];
  G.line(A, [ox + 10 * Math.cos(th) * sc, oy - 10 * Math.sin(th) * sc], C.muted, 1, [4, 4]);
  G.poly([A, Cc, B], C["body-top"]);
  var seg = { h: [A, B], o: s.flip ? [A, Cc] : [Cc, B], a: s.flip ? [Cc, B] : [A, Cc] };
  ["o", "a", "h"].forEach(function (k) {
    var on = USE[s.mode].indexOf(k) >= 0;
    G.line(seg[k][0], seg[k][1], on ? C.circ : C.edge, on ? 5 : 1.8);
  });
  var m = Math.min(12, v.across * sc / 3, v.up * sc / 3);
  G.poly([[Cc[0] - m, Cc[1]], [Cc[0] - m, Cc[1] - m], [Cc[0], Cc[1] - m]], null, C.edge, 1.2, true);
  /* angle arc */
  var ctx = G.ctx;
  ctx.beginPath();
  if (s.flip) ctx.arc(B[0], B[1], 26, Math.PI / 2, Math.PI - th);
  else ctx.arc(A[0], A[1], 28, -th, 0);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
  var P = s.flip ? B : A;
  var dir = s.flip ? (Math.PI / 2 + Math.PI - th) / 2 : -th / 2;
  G.text(v.angle + "°", P[0] + 46 * Math.cos(dir), P[1] + 46 * Math.sin(dir), 13, C.ink, true);
  G.text("A", A[0] - 12, A[1] + 6, 14, C.muted, true);
  G.text("B", B[0] + 10, B[1] - 12, 14, C.muted, true);
  G.text("C", Cc[0] + 12, Cc[1] + 6, 14, C.muted, true);
  var upKey = s.flip ? "a" : "o", lowKey = s.flip ? "o" : "a";
  G.text(NAME[lowKey] + " " + dec(v.across), (A[0] + Cc[0]) / 2, oy + 20, 13, C.ink, true);
  var rx = Cc[0] + 36, ry = (Cc[1] + B[1]) / 2;
  G.text(NAME[upKey].split(" ")[1], rx, ry - 9, 13, C.ink, true);
  G.text(dec(v.up), rx, ry + 9, 13, C.ink, true);
  var hx = (A[0] + B[0]) / 2 - 44 * Math.sin(th), hy = (A[1] + B[1]) / 2 - 30 * Math.cos(th);
  G.text("斜边 " + dec(v.hyp), hx, hy, 13, C.ink, true);
  var u = USE[s.mode];
  G.text(s.mode + " " + v.angle + "° = " + dec(v[u[0]] / v[u[1]], 3), G.W / 2, 18, 17, C.circ, true);
}
Lab.lessons.ratios = {
  id: "ratios", title: "sin, cos, tan are side ratios", zh: "sin、cos、tan 就是两条边的比",
  tabs: [{ id: "sin", label: "sin", zh: "对 / 斜" }, { id: "cos", label: "cos", zh: "邻 / 斜" },
         { id: "tan", label: "tan", zh: "对 / 邻" }],
  sliders: [{ id: "th", label: "angle A", zh: "角 A", min: 15, max: 75, value: 30, unit: "°" }],
  flip: "Switch angle A / B 换一个角看",
  duration: function () { return 5; },
  draw: drawRatios,
  caption: function (s) {
    if (s.t < 0.04) return ["Press play: the triangle grows. Watch the number on top.", "按播放，三角形变大，盯住最上面的数。"];
    if (s.t < 0.999) return ["Sides change. The ratio does not.", "边在变，比值不变。"];
    return ["Similar triangles, so the ratio depends only on the angle.", "相似三角形对应边成比例，所以比值只由角决定。"];
  },
  rows: function (s) {
    var v = sides(s), u = USE[s.mode];
    var find = { sin: "对边 = 斜边 × sin θ", cos: "邻边 = 斜边 × cos θ", tan: "对边 = 邻边 × tan θ" };
    return ["Looking from 从角 <b>" + (s.flip ? "B" : "A") + "</b> = " + v.angle + "°",
      s.mode + " θ = " + NAME[u[0]] + " ÷ " + NAME[u[1]],
      "= " + dec(v[u[0]]) + " ÷ " + dec(v[u[1]]) + " ≈ <b>" + dec(v[u[0]] / v[u[1]], 3) + "</b>",
      "Find a side 求边长: <b>" + find[s.mode] + "</b>",
      "口诀: <b>SOH · CAH · TOA</b>"];
  }
};
Lab.mistakes.ratios = [
  "对边和邻边<b>取决于看哪个角</b>。换角以后两条直角边互换，斜边永远对着直角。",
  "计算器要在 <b>DEG（角度）</b>模式，不是 RAD。检查：sin 30 应该等于 0.5。",
  "这三个公式只直接用于<b>直角</b>三角形。"
];
Lab.quizzes.ratios = [
  { q: "Right triangle with sides 3, 4, 5. Angle A is opposite the side 3. sin A = ?",
    zh: "三边 3、4、5，角 A 的对边是 3。sin A = ？",
    options: ["3/5", "4/5", "3/4"], answer: 0, why: " 对边 3 ÷ 斜边 5。" },
  { q: "Same triangle. tan B = ? (B is the other acute angle)", zh: "同一个三角形，另一个锐角 B，tan B = ？",
    options: ["3/4", "5/4", "4/3"], answer: 2, why: " 从 B 看，对边 4，邻边 3。" },
  { q: "A 10 m ladder makes 60° with the ground. How high does it reach?",
    zh: "10 米梯子与地面成 60°，能到多高？",
    options: ["5 m", "about 8.66 m", "about 17.32 m"], answer: 1, why: " 高是对边：10 × sin 60° ≈ 8.66。" }
];

/* ---------- special angles ---------- */
function root(k, n) { return (k === 1 ? "" : k) + "√" + n; }
function drawAngles(G, s) {
  var C = G.C, k = s.p.k, split = ease(clamp((s.t - 0.45) / 0.55)), cut = clamp(s.t / 0.4);
  if (s.mode === "t30") {
    var side = Math.min(G.W - 120, 220), h = side * Math.sqrt(3) / 2;
    var cx = G.W / 2, base = (G.H + h) / 2, gap = 34 * split;
    var left = [[cx - side / 2 - gap, base], [cx - gap, base], [cx - gap, base - h]];
    var right = [[cx + gap, base], [cx + side / 2 + gap, base], [cx + gap, base - h]];
    G.poly(left, C["body-top"]); G.poly(right, C["body-top"]);
    if (s.t < 0.45) {
      G.poly([left[0], right[1], left[2]], null, C.edge, 1.8);
      if (cut > 0) G.line([cx, base - h], [cx, base - h + h * cut], C.circ, 3, [7, 5]);
      G.text(String(2 * k), cx - side / 4 - 18, base - h / 2, 15, C.ink, true);
      G.text(String(2 * k), cx + side / 4 + 18, base - h / 2, 15, C.ink, true);
      G.text(String(2 * k), cx, base + 20, 15, C.ink, true);
      G.text("60°", cx - side / 2 + 30, base - 15, 13, C.ink, true);
      G.text("60°", cx + side / 2 - 30, base - 15, 13, C.ink, true);
    } else {
      G.poly(left, null, C.edge, 1.8); G.poly(right, null, C.muted, 1);
      G.text(String(2 * k), cx - gap - side / 4 - 18, base - h / 2, 15, C.ink, true);
      G.text(String(k), cx - gap - side / 4, base + 20, 15, C.ink, true);
      G.line(left[1], left[2], C.circ, 4);
      G.text(root(k, 3), cx - gap + 24, base - h / 2 + 24, 15, C.circ, true);
      G.text("60°", cx - gap - side / 2 + 30, base - 15, 13, C.ink, true);
      G.text("30°", cx - gap - 17, base - h + 56, 13, C.ink, true);
    }
  } else {
    var q = Math.min(G.W - 150, 200), x0 = (G.W - q) / 2, y0 = (G.H - q) / 2, d = 26 * split;
    var low = [[x0 - d, y0 + d], [x0 - d, y0 + q + d], [x0 + q - d, y0 + q + d]];
    var high = [[x0 + d, y0 - d], [x0 + q + d, y0 - d], [x0 + q + d, y0 + q - d]];
    G.poly(low, C["body-top"]); G.poly(high, C["body-top"]);
    if (s.t < 0.45) {
      G.poly([low[0], high[1], low[2], low[1]], null, C.edge, 1.8);
      G.poly([high[0], high[1], high[2]], null, C.edge, 1.8, true);
      if (cut > 0) G.line([x0, y0], [x0 + q * cut, y0 + q * cut], C.circ, 3, [7, 5]);
    } else {
      G.poly(low, null, C.edge, 1.8); G.poly(high, null, C.muted, 1);
      G.line(low[0], low[2], C.circ, 4);
      G.text(root(k, 2), x0 + q / 2 - d + 22, y0 + q / 2 + d - 16, 15, C.circ, true);
      G.text("45°", low[0][0] + 16, low[0][1] + 42, 13, C.ink, true);
      G.text("45°", low[2][0] - 40, low[2][1] - 14, 13, C.ink, true);
    }
    G.text(String(k), x0 - d - 18, y0 + q / 2 + d, 15, C.ink, true);
    G.text(String(k), x0 + q / 2 - d, y0 + q + d + 20, 15, C.ink, true);
  }
}
Lab.lessons.angles = {
  id: "angles", title: "Special right triangles", zh: "特殊角：30°、45°、60°",
  tabs: [{ id: "t30", label: "30-60-90", zh: "等边三角形切一半" },
         { id: "t45", label: "45-45-90", zh: "正方形沿对角线切" }],
  sliders: [{ id: "k", label: "short side", zh: "短直角边", min: 1, max: 9, value: 1 }],
  duration: function () { return 4; },
  draw: drawAngles,
  caption: function (s) {
    var eq = s.mode === "t30";
    if (s.t < 0.04) {
      return eq ? ["Start with an equilateral triangle.", "从等边三角形开始：三边相等，三个角都是 60°。"]
                : ["Start with a square.", "从正方形开始。"];
    }
    if (s.t < 0.45) return ["Cut it in half.", "切成两半。"];
    return eq ? ["Short side is half the hypotenuse.", "短边是斜边的一半，第三边用勾股定理求。"]
              : ["Two equal legs, hypotenuse is leg × √2.", "两条直角边相等，斜边 = 直角边 × √2。"];
  },
  rows: function (s) {
    var k = s.p.k;
    if (s.mode === "t30") {
      var same = k > 1 ? "　= 1 : √3 : 2" : "";
      return ["Sides 三边: <b>" + k + " : " + root(k, 3) + " : " + 2 * k + "</b>" + same,
        "第三边: √(" + 2 * k + "² − " + k + "²) = " + (k > 1 ? "√" + 3 * k * k + " = " : "") + "<b>" + root(k, 3) + "</b>",
        "sin 30° = <b>1/2</b>　cos 30° = <b>√3/2</b>　tan 30° = <b>√3/3</b>",
        "sin 60° = <b>√3/2</b>　cos 60° = <b>1/2</b>　tan 60° = <b>√3</b>"];
    }
    return ["Sides 三边: <b>" + k + " : " + k + " : " + root(k, 2) + "</b>" + (k > 1 ? "　= 1 : 1 : √2" : ""),
      "斜边: √(" + k + "² + " + k + "²) = " + (k > 1 ? "√" + 2 * k * k + " = " : "") + "<b>" + root(k, 2) + "</b>",
      "sin 45° = cos 45° = 1/√2 = <b>√2/2</b>",
      "tan 45° = <b>1</b>"];
  }
};
Lab.mistakes.angles = [
  "30-60-90 里，<b>30° 对着最短边</b>，60° 对着 √3 那条边。",
  "最长边是斜边 2，不是 √3（√3 ≈ 1.73）。",
  "改变边长，比值不变，所以 sin、cos、tan 的值不变。"
];
Lab.quizzes.angles = [
  { q: "30-60-90 triangle, hypotenuse 14. Short leg?", zh: "30-60-90 三角形斜边 14，短直角边？",
    options: ["7", "7√3", "28"], answer: 0, why: " 短边是斜边的一半。" },
  { q: "45-45-90 triangle, leg 5. Hypotenuse?", zh: "等腰直角三角形直角边 5，斜边？",
    options: ["10", "5√3", "5√2"], answer: 2, why: " 直角边 × √2。" }
];

/* ---------- unit circle ---------- */
function drawCircle(G, s) {
  var C = G.C, deg = Math.round(s.t * 360), th = deg * RAD;
  var R = 76, cx = G.W / 2, cy = 96;
  var px = cx + R * Math.cos(th), py = cy - R * Math.sin(th);
  G.circle(cx, cy, R, null, C.edge, 1.8);
  G.line([cx - R - 16, cy], [cx + R + 16, cy], C.muted, 1);
  G.line([cx, cy - R - 14], [cx, cy + R + 14], C.muted, 1);
  G.line([cx, cy], [px, py], C.edge, 2);
  G.line([cx, cy], [px, cy], C.accent, 5);
  G.line([px, cy], [px, py], C.circ, 5);
  G.circle(px, py, 6, C.ink);
  G.text("θ = " + deg + "°", 44, 18, 14, C.ink, true);
  G.text("radius 半径 = 1", G.W - 56, 18, 12, C.muted, false);
  G.text("sin " + dec(Math.sin(th)), 44, 80, 14, C.circ, true);
  G.text("cos " + dec(Math.cos(th)), 44, 112, 14, C.accent, true);
  /* graphs of sin and cos against the angle */
  var gx = 30, gw = G.W - 44, mid = 276, amp = 56;
  G.line([gx, mid], [gx + gw, mid], C.muted, 1);
  G.line([gx, mid - amp - 8], [gx, mid + amp + 8], C.muted, 1);
  G.text("1", gx - 12, mid - amp, 11, C.muted);
  G.text("−1", gx - 14, mid + amp, 11, C.muted);
  [0, 90, 180, 270, 360].forEach(function (a) {
    var x = gx + gw * a / 360;
    G.line([x, mid - 3], [x, mid + 3], C.muted, 1);
    if (a) G.text(a + "°", x, mid + amp + 22, 11, C.muted);
  });
  [[Math.sin, C.circ], [Math.cos, C.accent]].forEach(function (f) {
    var pts = [];
    for (var a = 0; a <= deg; a += 1) pts.push([gx + gw * a / 360, mid - amp * f[0](a * RAD)]);
    if (pts.length > 1) G.poly(pts, null, f[1], 2.5, true);
    G.circle(gx + gw * deg / 360, mid - amp * f[0](th), 4.5, f[1]);
  });
  G.text("橙 sin　蓝 cos", G.W / 2, 198, 12, C.ink, true);
}
Lab.lessons.circle = {
  id: "circle", title: "The unit circle", zh: "单位圆：角度超过 90° 怎么办？",
  sliders: [],
  startT: 30 / 360,
  duration: function () { return 12; },
  draw: drawCircle,
  caption: function (s) {
    var d = Math.round(s.t * 360);
    if (d % 90 === 0) return ["On an axis: one value is 0, the other is 1 or −1.", "点在坐标轴上：一个值是 0，另一个是 1 或 −1。"];
    var q = Math.floor(d / 90);
    return [["Quadrant I: sin +, cos +", "第一象限：都是正的。"],
      ["Quadrant II: sin +, cos −", "第二象限：sin 正，cos 负。"],
      ["Quadrant III: sin −, cos −", "第三象限：都是负的。"],
      ["Quadrant IV: sin −, cos +", "第四象限：sin 负，cos 正。"]][q];
  },
  rows: function (s) {
    var d = Math.round(s.t * 360), c = Math.cos(d * RAD), n = Math.sin(d * RAD);
    return ["Hypotenuse = 1, so 斜边是 1，所以 cos θ = x，sin θ = y",
      "Point 点: (cos θ, sin θ) = (<b>" + dec(c) + ", " + dec(n) + "</b>)",
      "tan θ = y / x = <b>" + (d === 90 || d === 270 ? "undefined 无定义" : dec(n / c)) + "</b>",
      "Pythagoras 勾股定理: <b>sin²θ + cos²θ = 1</b>"];
  }
};
Lab.mistakes.circle = [
  "坐标顺序是 (<b>cos</b>, <b>sin</b>)：横坐标是 cos，纵坐标是 sin。",
  "超过 90° 后用坐标定义，值可以是负数。",
  "cos θ = 0 时 tan θ 无定义。"
];
Lab.quizzes.circle = [
  { q: "cos 180° = ?", zh: "cos 180° = ？",
    options: ["0", "−1", "1"], answer: 1, why: " 点在 (−1, 0)。" },
  { q: "sin 150° = ?", zh: "sin 150° = ？",
    options: ["1/2", "−1/2", "√3/2"], answer: 0, why: " 和 30° 左右对称，高度相同。" }
];
})();
