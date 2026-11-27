/* 3D geometry lessons: space diagonals and cross sections. */
(function () {
"use strict";
var Lab = window.Lab, dec = Lab.dec;
var TAU = Math.PI * 2;
function clamp(x) { return Math.max(0, Math.min(1, x)); }

/* ---------- shared 3D helpers ---------- */
/* Rotate about the vertical axis (yaw), then tilt toward the viewer (pitch). */
function viewer(yaw, pitch) {
  return function (v) {
    var x = v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw);
    var z = -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw);
    return [x, v[1] * Math.cos(pitch) - z * Math.sin(pitch),
            v[1] * Math.sin(pitch) + z * Math.cos(pitch)];
  };
}
/* Scale and center the given 3D points inside a screen rectangle. */
function fitter(view, pts, left, top, width, height) {
  var q = pts.map(view);
  var xs = q.map(function (v) { return v[0]; }), ys = q.map(function (v) { return v[1]; });
  var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
  var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
  var s = Math.min(width / (x1 - x0), height / (y1 - y0));
  return function (v) {
    var w = view(v);
    return [left + width / 2 + (w[0] - (x0 + x1) / 2) * s,
            top + height / 2 - (w[1] - (y0 + y1) / 2) * s];
  };
}
/* Largest square factor out of the root: 160 gives 4 and 10. */
function split(n) {
  var a = 1;
  for (var i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; a *= i; }
  return [a, n];
}
function exact(n) {
  var q = split(n);
  if (q[1] === 1) return String(q[0]);
  return (q[0] > 1 ? q[0] : "") + "√" + q[1];
}
/* "sqrt(160) = 4 sqrt(10) ~ 12.65", without repeating equal forms */
function rootChain(n) {
  var e = exact(n), s = "√" + n;
  if (e.indexOf("√") < 0) return s + " = <b>" + e + "</b>";
  return s + (e === s ? "" : " = " + e) + " ≈ <b>" + dec(Math.sqrt(n)) + "</b>";
}

/* ---------- space diagonal ---------- */
function drawDiagonal(G, s) {
  var C = G.C, l = s.p.l, w = s.p.w, h = s.p.h, fit = s.mode === "fit";
  var view = viewer(s.p.v * Math.PI / 180, 0.42);
  var d = Math.sqrt(l * l + w * w + h * h);
  function corner(i, j, k) { return [(i - 0.5) * l, (j - 0.5) * h, (k - 0.5) * w]; }
  var A = corner(0, 0, 1), B = corner(1, 0, 1), Cf = corner(1, 0, 0), D = corner(1, 1, 0);
  var all = [];
  [0, 1].forEach(function (i) {
    [0, 1].forEach(function (j) { [0, 1].forEach(function (k) { all.push(corner(i, j, k)); }); });
  });
  var len = fit ? s.p.item : d;
  function along(m) {
    return [A[0] + (D[0] - A[0]) * m / d, A[1] + (D[1] - A[1]) * m / d, A[2] + (D[2] - A[2]) * m / d];
  }
  var bounds = fit && len > d ? all.concat([along(len)]) : all;
  var P = fitter(view, bounds, 52, 48, G.W - 104, G.H - 110);
  /* box edges */
  for (var a = 0; a < 8; a++) {
    for (var bit = 1; bit < 8; bit *= 2) {
      var b = a | bit;
      if (b === a) continue;
      var u = corner(a >> 2 & 1, a >> 1 & 1, a & 1), v = corner(b >> 2 & 1, b >> 1 & 1, b & 1);
      G.line(P(u), P(v), C.muted, 1.3);
    }
  }
  function label(str, m, n, dx, dy, color) {
    var p = P(m), q = P(n);
    G.text(str, (p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy, 13, color || C.ink, true);
  }
  if (!fit) {
    var t1 = clamp(s.t / 0.45), t2 = clamp((s.t - 0.5) / 0.45);
    if (t1 > 0) {
      G.ctx.globalAlpha = 0.6 * t1; G.poly([P(A), P(B), P(Cf)], C.lid); G.ctx.globalAlpha = 1;
      var f = [A[0] + (Cf[0] - A[0]) * t1, A[1], A[2] + (Cf[2] - A[2]) * t1];
      G.line(P(A), P(B), C.ink, 2.5); G.line(P(B), P(Cf), C.ink, 2.5);
      G.line(P(A), P(f), C.accent, 4);
    }
    if (t2 > 0) {
      G.ctx.globalAlpha = 0.45 * t2; G.poly([P(A), P(Cf), P(D)], C.circ); G.ctx.globalAlpha = 1;
      G.line(P(Cf), P(D), C.ink, 3);
      G.line(P(A), P(along(d * t2)), C.circ, 4.5);
    }
    label("l = " + l, A, B, 0, 17);
    label("w = " + w, B, Cf, 26, 8);
    label("h = " + h, Cf, D, 36, -4);
    if (t1 >= 1) label("f", A, Cf, 8, -11, C.accent);
    if (t2 >= 1) label("d", A, D, -10, -11, C.circ);
    var head = s.t < 0.04 ? "l, w, h" : (t2 > 0 ? "d = " + dec(d) : "f = " + dec(Math.sqrt(l * l + w * w)));
    G.text(head, G.W / 2, 18, 16, C.ink, true);
  } else {
    var m = len * s.t, ok = len * len <= l * l + w * w + h * h;
    G.line(P(A), P(D), C.muted, 1.5, [5, 4]);
    if (m > 0) G.line(P(A), P(along(Math.min(m, d))), C.accent, 6);
    if (m > d) G.line(P(D), P(along(m)), C.circ, 6);
    G.circle(P(A)[0], P(A)[1], 4, C.ink);
    G.circle(P(D)[0], P(D)[1], 4, C.ink);
    G.text("box 盒子 " + l + " × " + w + " × " + h, G.W / 2, 16, 14, C.ink, true);
    G.text("item 物体 " + len + "　　d = " + dec(d), G.W / 2, 36, 13, C.ink, false);
    if (s.t >= 1) {
      G.text(ok ? "✓ Fits 放得下" : "✗ Too long 放不下", G.W / 2, G.H - 20, 17, ok ? C.accent : C.circ, true);
    }
  }
}
Lab.lessons.diagonal = {
  id: "diagonal", title: "Space diagonal of a box", zh: "立体对角线：用两次勾股定理",
  tabs: [{ id: "find", label: "Find d", zh: "求对角线" }, { id: "fit", label: "Does it fit?", zh: "放得下吗" }],
  sliders: [
    { id: "l", label: "length l", zh: "长", min: 1, max: 15, value: 12 },
    { id: "w", label: "width w", zh: "宽", min: 1, max: 15, value: 4 },
    { id: "h", label: "height h", zh: "高", min: 1, max: 15, value: 3 },
    { id: "item", label: "item", zh: "物体长度", min: 1, max: 28, value: 14, modes: ["fit"] },
    { id: "v", label: "view", zh: "转动视角", min: -60, max: 60, value: 30, unit: "°" }
  ],
  duration: function () { return 6; },
  draw: drawDiagonal,
  caption: function (s) {
    if (s.mode === "fit") {
      if (s.t < 0.999) return ["The longest straight line inside a box is d.", "盒子里能放下的最长直线就是立体对角线 d。"];
      var ok = s.p.item * s.p.item <= s.p.l * s.p.l + s.p.w * s.p.w + s.p.h * s.p.h;
      return ok ? ["It fits: item ≤ d.", "物体长度不超过 d，可以斜着放进去（不计粗细）。"]
                : ["It does not fit: item > d.", "物体比 d 长，怎么放都放不下。"];
    }
    if (s.t < 0.04) return ["Which two right triangles do we need?", "要用哪两个直角三角形？先猜，再按播放。"];
    if (s.t < 0.5) return ["Step 1: the floor diagonal f.", "第一步：在底面上用 l 和 w 求底面对角线 f。"];
    return ["Step 2: f and h make another right triangle.", "第二步：f 和高 h 组成直角三角形，斜边就是 d。"];
  },
  rows: function (s) {
    var l = s.p.l, w = s.p.w, h = s.p.h, f2 = l * l + w * w, d2 = f2 + h * h;
    var rows = ["① Floor 底面: f² = " + l + "² + " + w + "² = " + f2 + "，f = " + rootChain(f2),
      "② Upright 竖直三角形: d² = f² + h² = " + f2 + " + " + h * h + " = " + d2,
      "③ d = √(l² + w² + h²) = " + rootChain(d2)];
    if (s.mode === "fit") {
      var n = s.p.item, ok = n * n <= d2;
      rows.push("Compare 比较: " + n + "² = " + n * n + (n * n === d2 ? " = " : (ok ? " &lt; " : " &gt; ")) + d2);
      rows.push("Answer 答: <b>" + (ok ? "Yes, it fits 放得下" : "No, it does not fit 放不下") + "</b>");
    }
    return rows;
  }
};
Lab.mistakes.diagonal = [
  "三个数都要<b>先平方再相加</b>，最后开一次方。不是 l + w + h。",
  "只算到底面对角线 f 就停了。立体对角线还要加上 h²。",
  "中间结果保留 f² 的值，不要先把 f 四舍五入再算。",
  "单位要统一（英尺和英寸先换算）。“能否放下”的题最后要写出<b>能</b>或<b>不能</b>。"
];
Lab.quizzes.diagonal = [
  { q: "A box is 2 × 3 × 6. Space diagonal?", zh: "长方体 2 × 3 × 6，立体对角线？",
    options: ["11", "7", "√13"], answer: 1, why: " √(4 + 9 + 36) = √49 = 7。" },
  { q: "A cube has side 5. Space diagonal?", zh: "正方体边长 5，立体对角线？",
    options: ["5√3", "5√2", "15"], answer: 0, why: " √(25 × 3) = 5√3。√2 那个是面对角线。" },
  { q: "Will a 15 cm stick fit in a 10 × 8 × 6 cm box?", zh: "15 cm 的小棒能放进 10 × 8 × 6 cm 的盒子吗？",
    options: ["Yes 能", "Only flat 只能平放", "No 不能"], answer: 2, why: " d = √200 ≈ 14.14 &lt; 15。" }
];

/* ---------- cross sections ---------- */
var SOLID = {
  cyl: { R: 3, H: 8 }, cone: { R: 3, H: 6 }, pyr: { R: 3, H: 6 }, ball: { R: 3, H: 6 }
};
function ring(y, r) {
  var p = [];
  for (var i = 0; i < 48; i++) p.push([r * Math.cos(i / 48 * TAU), y, r * Math.sin(i / 48 * TAU)]);
  return p;
}
function square(y, a) { return [[-a, y, -a], [a, y, -a], [a, y, a], [-a, y, a]]; }
/* Where the cutting plane is, and what shape it makes. */
function cut(s) {
  var kind = s.mode, R = SOLID[kind].R, H = SOLID[kind].H, vert = s.flip;
  var o = { vert: vert, pts: [] }, i, y, r, z;
  if (!vert) {
    y = H * (0.05 + 0.9 * s.t); o.at = y;
    if (kind === "cyl") { r = R; }
    if (kind === "cone" || kind === "pyr") { r = R * (1 - y / H); }
    if (kind === "ball") { r = Math.sqrt(Math.max(0, R * R - (y - R) * (y - R))); }
    if (kind === "pyr") {
      o.pts = square(y, r); o.name = "Square 正方形"; o.size = "side 边长 " + dec(2 * r);
    } else {
      o.pts = ring(y, r); o.name = "Circle 圆"; o.size = "radius 半径 " + dec(r);
    }
    return o;
  }
  var x = R * 0.9 * (2 * s.t - 1);
  if (Math.abs(x) < 0.15) x = 0;
  var c = Math.abs(x), mid = x === 0;
  o.at = x;
  if (kind === "cyl") {
    z = Math.sqrt(R * R - x * x);
    o.pts = [[x, 0, -z], [x, 0, z], [x, H, z], [x, H, -z]];
    o.name = "Rectangle 长方形"; o.size = dec(2 * z) + " × " + H;
  } else if (kind === "cone") {
    var top = H * (1 - c / R);
    for (i = 0; i <= 30; i++) {
      y = top * i / 30; r = R * (1 - y / H);
      o.pts.push([x, y, Math.sqrt(Math.max(0, r * r - x * x))]);
    }
    for (i = 30; i >= 0; i--) {
      y = top * i / 30; r = R * (1 - y / H);
      o.pts.push([x, y, -Math.sqrt(Math.max(0, r * r - x * x))]);
    }
    o.name = mid ? "Triangle 三角形" : "Curved: hyperbola 双曲线形";
    o.size = "base 底 " + dec(2 * Math.sqrt(R * R - x * x)) + "，height 高 " + dec(top);
  } else if (kind === "pyr") {
    var up = H * (1 - c / R);
    o.pts = mid ? [[0, 0, -R], [0, 0, R], [0, H, 0]] : [[x, 0, -R], [x, 0, R], [x, up, c], [x, up, -c]];
    o.name = mid ? "Triangle 三角形" : "Trapezoid 梯形";
    o.size = mid ? "base 底 " + 2 * R + "，height 高 " + H
                 : "bases 两底 " + 2 * R + " 和 " + dec(2 * c) + "，height 高 " + dec(up);
  } else {
    r = Math.sqrt(R * R - x * x);
    for (i = 0; i < 48; i++) o.pts.push([x, R + r * Math.sin(i / 48 * TAU), r * Math.cos(i / 48 * TAU)]);
    o.name = "Circle 圆"; o.size = "radius 半径 " + dec(r);
  }
  return o;
}
/* Convex outline of screen points; every solid here is convex. */
function hull(pts) {
  var p = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function turn(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  function half(list) {
    var h = [];
    list.forEach(function (q) {
      while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
      h.push(q);
    });
    h.pop();
    return h;
  }
  return half(p).concat(half(p.slice().reverse()));
}
function drawSections(G, s) {
  var C = G.C, kind = s.mode, R = SOLID[kind].R, H = SOLID[kind].H, o = cut(s), i;
  var view = viewer(0.75, 0.36), body = [], edges = [];
  if (kind === "cyl") { body = ring(0, R).concat(ring(H, R)); edges = [ring(0, R), ring(H, R)]; }
  if (kind === "cone") { body = ring(0, R).concat([[0, H, 0]]); edges = [ring(0, R)]; }
  if (kind === "pyr") {
    body = square(0, R).concat([[0, H, 0]]);
    edges = [square(0, R)];
    square(0, R).forEach(function (q) { edges.push([q, [0, H, 0]]); });
  }
  if (kind === "ball") {
    for (i = 0; i <= 16; i++) {
      var a = -Math.PI / 2 + Math.PI * i / 16;
      body = body.concat(ring(R + R * Math.sin(a), R * Math.cos(a)));
    }
    edges = [ring(R, R)];
  }
  var e = R * 1.35, plane = o.vert
    ? [[o.at, -0.5, -e], [o.at, -0.5, e], [o.at, H + 0.5, e], [o.at, H + 0.5, -e]]
    : square(o.at, e);
  /* fixed bounds keep the solid still while the plane moves */
  var bounds = square(-0.5, e).concat(square(H + 0.5, e));
  var P = fitter(view, bounds, 20, 26, G.W - 40, 190);
  var outline = hull(body.map(P));
  G.ctx.globalAlpha = 0.35; G.poly(outline, C["body-a"]); G.ctx.globalAlpha = 1;
  G.poly(outline, null, C.edge, 1.5);
  edges.forEach(function (list) { G.poly(list.map(P), null, C.edge, 1.1); });
  G.ctx.globalAlpha = 0.16; G.poly(plane.map(P), C.ink); G.ctx.globalAlpha = 1;
  G.ctx.setLineDash([5, 4]); G.poly(plane.map(P), null, C.muted, 1.2); G.ctx.setLineDash([]);
  G.ctx.globalAlpha = 0.85; G.poly(o.pts.map(P), C.circ); G.ctx.globalAlpha = 1;
  G.poly(o.pts.map(P), null, C.circ, 2.5);
  G.text(o.vert ? "Vertical cut 竖直切" : "Horizontal cut 水平切", G.W / 2, 14, 14, C.ink, true);
  /* true shape, seen face on */
  G.line([10, 224], [G.W - 10, 224], C.line, 1);
  G.text("True shape 正对着看到的真实形状", G.W / 2, 238, 12, C.muted, false);
  var k = 74 / 8, baseY = 330;
  var flat = o.pts.map(function (q) {
    if (o.vert) return [G.W / 2 + q[2] * k, baseY - q[1] * k];
    return [G.W / 2 + q[0] * k, 293 + q[2] * k];
  });
  G.poly(flat, C.circ); G.poly(flat, null, C.edge, 1.5);
  G.text(o.name, G.W / 2, G.H - 25, 13, C.ink, true);
  G.text(o.size, G.W / 2, G.H - 8, 12, C.ink, false);
}
Lab.lessons.sections = {
  id: "sections", title: "Cross sections", zh: "截面：切一刀看到什么形状？",
  tabs: [{ id: "cyl", label: "Cylinder", zh: "圆柱" }, { id: "cone", label: "Cone", zh: "圆锥" },
         { id: "pyr", label: "Pyramid", zh: "正四棱锥" }, { id: "ball", label: "Sphere", zh: "球" }],
  sliders: [],
  flip: "Horizontal ⇄ Vertical 换切法",
  startT: 0.5,
  duration: function () { return 8; },
  draw: drawSections,
  caption: function (s) {
    var o = cut(s);
    if (!o.vert) return ["Drag the bar to move the cut up and down.", "拖动进度条移动切面。形状变不变？大小变不变？"];
    if (o.at === 0) return ["Through the center.", "竖直切面正好过中心轴。"];
    return ["Off center.", "切面偏离了中心，看形状有什么变化。"];
  },
  rows: function (s) {
    var o = cut(s), k = s.mode;
    var rule = {
      cyl: ["和底面一样大的圆", "长方形，过轴时最宽（宽 = 直径）"],
      cone: ["圆，越往上越小", "过顶点是三角形，偏离顶点是双曲线形"],
      pyr: ["正方形，越往上越小", "平行于一条底边切: 过顶点是三角形，否则是梯形"],
      ball: ["圆", "还是圆，过球心时最大 (great circle 大圆)"]
    };
    var rows = ["Shape 形状: <b>" + o.name + "</b>", "Size 大小: " + o.size,
      "Horizontal 水平: " + rule[k][0], "Vertical 竖直: " + rule[k][1]];
    if (k === "ball") {
      rows.push("Radius 半径: ρ = √(R² − 距离²)，R = " + SOLID.ball.R);
    }
    return rows;
  }
};
Lab.mistakes.sections = [
  "答案写<b>形状名称</b>（名词）：circle、rectangle、triangle、trapezoid。",
  "圆锥过顶点竖直切是<b>三角形</b>，不是抛物线。只有平行于侧面母线斜着切，才得到抛物线。",
  "立体图里的圆看起来像椭圆，那是透视效果。判断时看正对切面的真实形状。",
  "先看清切面方向：平行于底面 (parallel) 还是垂直于底面 (perpendicular)。"
];
Lab.quizzes.sections = [
  { q: "A cone is cut through its tip, perpendicular to the base. Shape?", zh: "过圆锥顶点、垂直于底面切开，截面是？",
    options: ["Parabola 抛物线", "Circle 圆", "Triangle 三角形"], answer: 2, why: " 两条斜边加底面直径。" },
  { q: "Cylinder r = 3, h = 8, cut through its axis. Area of the cross section?",
    zh: "圆柱 r = 3、h = 8，过中心轴竖直切，截面面积？",
    options: ["48", "24", "9π"], answer: 0, why: " 长方形宽是直径 6，6 × 8 = 48。" },
  { q: "Sphere with R = 5, cut 3 units from the center. Radius of the circle?",
    zh: "球半径 5，切面距球心 3，截面圆半径？",
    options: ["2", "4", "5"], answer: 1, why: " √(25 − 9) = 4。" }
];
})();
