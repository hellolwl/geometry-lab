/* Shared lesson engine: routing, canvas helpers, controls, quizzes. */
(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
var Lab = window.Lab = { lessons: {}, quizzes: {}, mistakes: {} };

Lab.order = [
  { id: "cylinder", group: "geo", title: "Cylinder", zh: "圆柱", note: "V = πr²h，侧面展开" },
  { id: "cone", group: "geo", title: "Cone", zh: "圆锥", note: "为什么乘 ⅓，侧面为什么是 πrℓ" },
  { id: "rotation", group: "geo", title: "Solids of rotation", zh: "旋转体", note: "看清轴、半径和高" },
  { id: "sphere", group: "geo", title: "Sphere", zh: "球体", note: "推导 4/3 πr³ 和 4πr²" },
  { id: "diagonal", group: "geo", title: "Space diagonal", zh: "立体对角线", note: "两次勾股定理，能不能放得下" },
  { id: "sections", group: "geo", title: "Cross sections", zh: "截面", note: "切一刀看到什么形状" },
  { id: "ratios", group: "trig", title: "sin, cos, tan", zh: "三个比值", note: "对边、邻边、斜边" },
  { id: "angles", group: "trig", title: "Special angles", zh: "特殊角", note: "30°、45°、60° 的值从哪来" },
  { id: "circle", group: "trig", title: "Unit circle", zh: "单位圆", note: "从圆上的点画出正弦曲线" }
];

/* ---------- math text helpers ---------- */
Lab.dec = function (x, n) {
  var v = x.toFixed(n === undefined ? 2 : n);
  return /^-0\.?0*$/.test(v) ? v.slice(1) : v;
};
Lab.pi = function (k) { return k === 1 ? "π" : k + "π"; };
/* k*pi/d as a reduced fraction */
Lab.piFrac = function (k, d) {
  var a = k, b = d;
  while (b) { var m = a % b; a = b; b = m; }
  k /= a; d /= a;
  return Lab.pi(k) + (d === 1 ? "" : "/" + d);
};

/* ---------- canvas helpers ---------- */
var C = {};
function loadColors() {
  var cs = getComputedStyle(document.documentElement);
  ["water", "ink", "muted", "card", "body-a", "body-b", "body-top", "edge",
   "lid", "lid-edge", "circ", "accent", "line"].forEach(function (k) {
    C[k] = cs.getPropertyValue("--" + k).trim();
  });
}
function makeG(ctx, W, H) {
  var g = { ctx: ctx, W: W, H: H, C: C };
  g.poly = function (pts, fill, stroke, lw, open) {
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      if (!fill && !open && pts.length > 2) ctx.closePath();
      ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke();
    }
  };
  g.line = function (a, b, color, lw, dash) {
    ctx.setLineDash(dash || []);
    g.poly([a, b], null, color, lw);
    ctx.setLineDash([]);
  };
  g.circle = function (x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  };
  g.text = function (s, x, y, size, color, bold) {
    ctx.font = (bold ? "700 " : "400 ") + (size || 13) + "px system-ui,-apple-system,sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var half = ctx.measureText(s).width / 2 + 3;
    x = Math.max(half, Math.min(W - half, x));
    ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.strokeStyle = C.card;
    ctx.strokeText(s, x, y);
    ctx.fillStyle = color || C.ink; ctx.fillText(s, x, y);
  };
  return g;
}

/* ---------- generic lesson view ---------- */
var cur = null, mode = null, t = 0, p = {}, flip = false, playing = false, last = null;
var saved = {};

function setHTML(el, html) {
  if (el.dataset.v !== html) { el.dataset.v = html; el.innerHTML = html; }
}
function draw() {
  if (!cur) return;
  var cv = $("lcv"), W = cv.clientWidth, H = cv.clientHeight;
  if (!W) return;
  var d = window.devicePixelRatio || 1;
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) {
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
  }
  var ctx = cv.getContext("2d");
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.clearRect(0, 0, W, H);
  var s = { t: t, p: p, mode: mode, flip: flip };
  cur.draw(makeG(ctx, W, H), s);
  var c = cur.caption(s);
  setHTML($("lcaption"), c[0] + '<span class="zh">' + c[1] + "</span>");
  setHTML($("lmath"), cur.rows(s).map(function (x) { return "<div>" + x + "</div>"; }).join(""));
  $("lprog").value = Math.round(t * 1000);
  $("lplay").textContent = playing ? "Pause 暂停" : (t >= 1 ? "Replay 重播" : "Play 播放");
}
function frame(now) {
  if (!playing) return;
  if (last !== null) {
    var dur = cur.duration ? cur.duration(mode) : 6;
    t = Math.min(1, t + Math.min(0.1, (now - last) / 1000) / dur);
  }
  last = now;
  if (t >= 1) playing = false;
  draw();
  if (playing) requestAnimationFrame(frame);
}
function stop() { playing = false; }

function buildSliders() {
  var box = $("lsliders");
  box.innerHTML = "";
  (cur.sliders || []).forEach(function (s) {
    if (s.modes && s.modes.indexOf(mode) < 0) return;
    var row = document.createElement("div");
    row.className = "row";
    row.innerHTML = '<label for="p-' + s.id + '">' + s.label + '<br><span class="zh">' + s.zh +
      '</span></label><input id="p-' + s.id + '" type="range" min="' + s.min + '" max="' + s.max +
      '" step="' + (s.step || 1) + '" value="' + p[s.id] + '"><output>' + p[s.id] + (s.unit || "") +
      "</output>";
    var input = row.querySelector("input"), out = row.querySelector("output");
    input.oninput = function () {
      p[s.id] = +input.value; out.textContent = input.value + (s.unit || ""); draw();
    };
    box.appendChild(row);
  });
}
function setMode(m) {
  stop(); mode = m; t = cur.startT || 0;
  Array.prototype.forEach.call($("ltabs").children, function (b) {
    b.setAttribute("aria-selected", b.dataset.mode === m);
  });
  buildSliders(); draw();
}
function showLesson(lesson) {
  cur = lesson; stop();
  if (!saved[lesson.id]) {
    var init = {};
    (lesson.sliders || []).forEach(function (s) { init[s.id] = s.value; });
    saved[lesson.id] = init;
  }
  p = saved[lesson.id]; flip = false;
  var tabs = $("ltabs");
  tabs.innerHTML = ""; tabs.hidden = !lesson.tabs;
  var n = lesson.tabs ? lesson.tabs.length : 0;
  tabs.style.gridTemplateColumns = "repeat(" + (n === 3 ? 3 : 2) + ",1fr)";
  (lesson.tabs || []).forEach(function (tb) {
    var b = document.createElement("button");
    b.setAttribute("role", "tab"); b.dataset.mode = tb.id;
    b.innerHTML = tb.label + '<br><span class="zh">' + tb.zh + "</span>";
    b.onclick = function () { setMode(tb.id); };
    tabs.appendChild(b);
  });
  var fb = $("lflip");
  fb.hidden = !lesson.flip;
  if (lesson.flip) fb.textContent = lesson.flip;
  $("lcv").setAttribute("aria-label", lesson.title + " animation");
  setMode(lesson.tabs ? lesson.tabs[0].id : "main");
}

/* ---------- mistakes and quiz ---------- */
function renderExtra(id) {
  var box = $("extra");
  box.innerHTML = "";
  var m = Lab.mistakes[id];
  if (m) {
    var card = document.createElement("div");
    card.className = "card";
    card.innerHTML = '<h2>Common mistakes <span class="zh">易错点</span></h2><ul>' +
      m.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
    box.appendChild(card);
  }
  var q = Lab.quizzes[id];
  if (!q) return;
  var qc = document.createElement("div");
  qc.className = "card";
  qc.innerHTML = '<h2>Check yourself <span class="zh">小练习：先自己算，再点答案</span></h2>';
  q.forEach(function (item, i) {
    var d = document.createElement("div");
    d.className = "q";
    d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + item.q + '<br><span class="zh">' + item.zh +
      '</span></p><div class="opts"></div><p class="why" aria-live="polite"></p>';
    var opts = d.querySelector(".opts"), why = d.querySelector(".why");
    item.options.forEach(function (o, k) {
      var b = document.createElement("button");
      b.innerHTML = o;
      b.onclick = function () {
        Array.prototype.forEach.call(opts.children, function (x) { x.className = ""; });
        var ok = k === item.answer;
        b.className = ok ? "right" : "wrong";
        why.innerHTML = ok ? "✓ Correct 对了。" + item.why : "✗ 再想想 Try again.";
      };
      opts.appendChild(b);
    });
    qc.appendChild(d);
  });
  box.appendChild(qc);
}

/* ---------- routing ---------- */
function buildHome() {
  ["geo", "trig"].forEach(function (grp) {
    var box = $("list-" + grp);
    Lab.order.forEach(function (l, i) {
      if (l.group !== grp) return;
      var a = document.createElement("a");
      a.href = "#" + l.id; a.className = "lesson";
      a.innerHTML = '<span class="num">' + (i + 1) + "</span><span><b>" + l.title + " " + l.zh +
        '</b><br><span class="zh">' + l.note + "</span></span>";
      a.onclick = function (e) { e.preventDefault(); go(l.id); };
      box.appendChild(a);
    });
  });
}
function route(id) {
  var i = -1;
  Lab.order.forEach(function (l, k) { if (l.id === id) i = k; });
  var solid = id === "cylinder" || id === "cone";
  stop(); Lab.solids.stop();
  $("view-home").hidden = i >= 0;
  $("topbar").hidden = i < 0;
  $("view-solids").hidden = !solid;
  $("view-lesson").hidden = i < 0 || solid;
  $("pager").hidden = i < 0;
  $("extra").hidden = i < 0;
  if (i < 0) { cur = null; window.scrollTo(0, 0); return; }
  var meta = Lab.order[i];
  $("where").textContent = (meta.group === "geo" ? "Geometry 几何" : "Trigonometry 三角") +
    " · " + (i + 1) + " / " + Lab.order.length;
  if (solid) {
    cur = null;
    Lab.solids.show(id === "cone" ? "cone" : "cyl");
  } else {
    var lesson = Lab.lessons[id];
    $("ltitle").textContent = lesson.title;
    $("lsubtitle").textContent = lesson.zh;
    showLesson(lesson);
  }
  renderExtra(id);
  [["prev", i - 1, "← "], ["next", i + 1, ""]].forEach(function (a) {
    var b = $(a[0]), l = Lab.order[a[1]];
    b.style.visibility = l ? "visible" : "hidden";
    if (l) {
      b.textContent = a[0] === "prev" ? "← " + l.zh : l.zh + " →";
      b.onclick = function () { go(l.id); };
    }
  });
  window.scrollTo(0, 0);
}
var shown = null;
function go(id) {
  shown = id; route(id);
  try { history.pushState(null, "", "#" + id); } catch (e) {}
}
function fromHash() {
  var id = location.hash.slice(1) || "home";
  if (id !== shown) { shown = id; route(id); }
}

Lab.start = function () {
  loadColors(); buildHome();
  $("home").onclick = function () { go("home"); };
  $("lplay").onclick = function () {
    if (playing) { stop(); draw(); return; }
    if (t >= 1) t = 0;
    playing = true; last = null; requestAnimationFrame(frame); draw();
  };
  $("lprog").oninput = function () { stop(); t = this.value / 1000; draw(); };
  $("lflip").onclick = function () { flip = !flip; draw(); };
  window.addEventListener("resize", draw);
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("popstate", fromHash);
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", function () { loadColors(); draw(); });
  }
  /* test hook */
  Lab.set = function (m, tt, params, fl) {
    if (m) setMode(m);
    if (params) { for (var k in params) p[k] = params[k]; buildSliders(); }
    t = tt; flip = !!fl; draw();
  };
  fromHash();
};
})();
