/* M2FT — movement pattern demos.
   Animated kinograms, not stock footage. Every drill in the library maps to one
   of fourteen movement patterns, drawn from a single skeleton renderer so the
   whole set weighs a few kilobytes and matches the brand palette exactly.
   Respects prefers-reduced-motion: renders a still keyframe instead of looping. */
window.M2FTDEMO = (function () {
  var COLS = { SPEED: [127,212,255], POWER: [255,196,107], AGILITY: [255,143,208], ENGINE: [127,224,168] };

  /* pose = hip, shoulder, L-knee, L-foot, R-knee, R-foot, L-hand, R-hand */
  function P(a) { return a; }

  var PAT = {
    accel: { c: "SPEED", f: [
      P([46,52,52,40, 40,58, 34,68, 50,60, 48,68, 44,46, 60,44]),
      P([58,52,60,40, 50,58, 46,68, 62,60, 58,68, 52,46, 68,44]),
      P([70,54,72,42, 64,58, 60,68, 74,60, 70,68, 62,48, 80,46]),
      P([58,52,60,40, 50,58, 46,68, 62,60, 58,68, 52,46, 68,44])
    ]},
    flying: { c: "SPEED", f: [
      P([46,50,52,36, 38,56, 30,66, 52,58, 46,68, 48,42, 60,40]),
      P([58,50,62,36, 50,56, 42,66, 64,58, 58,68, 58,42, 70,40]),
      P([70,50,74,36, 62,56, 54,66, 76,58, 70,68, 70,42, 82,40]),
      P([58,50,62,36, 50,56, 42,66, 64,58, 58,68, 58,42, 70,40])
    ]},
    hill: { c: "SPEED", f: [
      P([44,54,50,42, 38,60, 32,69, 48,62, 44,70, 42,48, 56,46]),
      P([56,52,58,40, 48,58, 44,68, 60,60, 54,70, 50,44, 64,42]),
      P([66,50,68,38, 60,56, 56,66, 70,58, 66,68, 58,42, 74,40]),
      P([56,52,58,40, 48,58, 44,68, 60,60, 54,70, 50,44, 64,42])
    ]},
    pogo: { c: "POWER", f: [
      P([60,50,60,36, 56,58, 54,68, 64,58, 66,68, 56,42, 64,42]),
      P([60,40,60,26, 57,48, 55,58, 63,48, 65,58, 56,32, 64,32]),
      P([60,50,60,36, 56,58, 54,68, 64,58, 66,68, 56,42, 64,42])
    ]},
    cmj: { c: "POWER", f: [
      P([60,54,60,42, 52,62, 50,70, 68,62, 70,70, 52,50, 68,50]),
      P([60,58,60,46, 50,64, 48,70, 70,64, 72,70, 50,54, 70,54]),
      P([60,34,60,20, 56,42, 54,52, 64,42, 66,52, 56,26, 64,26]),
      P([60,54,60,42, 52,62, 50,70, 68,62, 70,70, 52,50, 68,50]),
      P([60,58,60,46, 50,64, 48,70, 70,64, 72,70, 50,54, 70,54])
    ]},
    landing: { c: "POWER", f: [
      P([60,32,60,20, 55,42, 53,52, 65,42, 67,52, 56,26, 64,26]),
      P([60,50,60,38, 52,58, 50,70, 68,58, 70,70, 52,46, 68,46]),
      P([60,56,60,44, 50,62, 48,70, 70,62, 72,70, 50,52, 70,52]),
      P([60,56,60,44, 50,62, 48,70, 70,62, 72,70, 50,52, 70,52])
    ]},
    dropjump: { c: "POWER", f: [
      P([34,34,34,22, 30,42, 28,50, 38,42, 40,50, 32,28, 36,28]),
      P([46,52,46,40, 40,60, 38,70, 52,60, 54,70, 42,46, 50,46]),
      P([56,34,56,22, 52,44, 50,54, 60,44, 62,54, 52,28, 60,28]),
      P([66,52,66,40, 60,60, 58,70, 72,60, 74,70, 62,46, 70,46])
    ]},
    broad: { c: "POWER", f: [
      P([44,54,44,42, 38,62, 36,70, 50,62, 52,70, 40,48, 48,48]),
      P([50,50,52,38, 44,58, 42,66, 58,58, 60,66, 46,44, 58,42]),
      P([72,46,74,34, 66,56, 62,66, 80,56, 82,66, 68,40, 80,38]),
      P([78,56,78,44, 70,64, 68,70, 86,64, 88,70, 72,50, 84,50]),
      P([78,56,78,44, 70,64, 68,70, 86,64, 88,70, 72,50, 84,50])
    ]},
    lateral: { c: "POWER", f: [
      P([48,52,48,40, 42,60, 40,70, 54,60, 56,70, 44,46, 52,46]),
      P([58,46,58,34, 52,54, 50,66, 64,54, 66,66, 54,40, 62,40]),
      P([70,40,70,28, 64,50, 62,62, 76,50, 78,62, 66,34, 74,34]),
      P([80,54,80,42, 74,62, 72,70, 86,62, 88,70, 76,48, 84,48])
    ]},
    hop: { c: "POWER", f: [
      P([52,52,52,40, 46,60, 44,70, 50,58, 46,64, 48,46, 56,46]),
      P([58,36,58,24, 54,46, 52,56, 52,44, 50,50, 54,30, 62,30]),
      P([66,52,66,40, 62,60, 60,70, 66,58, 62,64, 62,46, 70,46]),
      P([66,52,66,40, 62,60, 60,70, 66,58, 62,64, 62,46, 70,46])
    ]},
    cut: { c: "AGILITY", f: [
      P([42,52,42,40, 36,60, 34,70, 48,60, 50,70, 38,46, 46,46]),
      P([56,46,56,34, 50,56, 48,66, 62,56, 64,66, 52,40, 60,40]),
      P([64,50,66,38, 60,58, 58,68, 70,58, 74,66, 64,44, 76,42]),
      P([74,54,76,42, 70,62, 68,70, 80,62, 84,68, 72,48, 86,46])
    ]},
    brake: { c: "AGILITY", f: [
      P([44,50,46,38, 38,58, 34,68, 50,58, 46,68, 44,44, 54,42]),
      P([60,48,62,36, 56,56, 52,66, 66,56, 62,66, 58,42, 70,40]),
      P([72,54,74,44, 66,60, 62,68, 78,62, 74,70, 68,50, 82,50]),
      P([76,58,72,50, 66,62, 60,70, 84,64, 88,70, 62,56, 74,56]),
      P([76,58,72,50, 66,62, 60,70, 84,64, 88,70, 62,56, 74,56])
    ]},
    slalom: { c: "AGILITY", f: [
      P([40,52,40,40, 34,60, 32,70, 46,60, 48,70, 36,46, 44,46]),
      P([56,52,56,40, 50,60, 48,70, 62,60, 64,70, 52,46, 60,46]),
      P([72,52,72,40, 66,60, 64,70, 78,60, 80,70, 68,46, 76,46]),
      P([88,52,88,40, 82,60, 80,70, 94,60, 96,70, 84,46, 92,46])
    ]},
    shuttle: { c: "ENGINE", f: [
      P([42,52,44,41, 36,60, 32,70, 48,60, 44,70, 42,47, 52,45]),
      P([54,52,54,40, 48,60, 46,70, 60,60, 58,70, 50,46, 60,46]),
      P([66,52,64,41, 72,60, 76,70, 60,60, 64,70, 66,47, 56,45]),
      P([54,52,54,40, 48,60, 46,70, 60,60, 58,70, 50,46, 60,46])
    ]},
    tempo: { c: "ENGINE", f: [
      P([46,52,48,40, 40,60, 36,70, 52,60, 48,70, 46,46, 56,44]),
      P([58,52,58,40, 52,60, 50,70, 64,60, 62,70, 54,46, 64,46]),
      P([70,52,68,40, 76,60, 80,70, 64,60, 68,70, 70,46, 60,44]),
      P([58,52,58,40, 52,60, 50,70, 64,60, 62,70, 54,46, 64,46])
    ]},
    intervals: { c: "ENGINE", f: [
      P([40,52,42,40, 34,60, 30,70, 46,60, 42,70, 40,46, 50,44]),
      P([58,50,60,38, 52,58, 48,68, 64,58, 60,68, 56,44, 68,42]),
      P([72,52,74,40, 66,60, 62,70, 78,60, 74,70, 70,46, 82,44]),
      P([72,58,72,50, 68,64, 66,70, 76,64, 74,70, 68,54, 78,54])
    ]},
    sled: { c: "SPEED", f: [
      P([40,54,44,42, 34,62, 30,70, 46,62, 42,70, 38,48, 52,46]),
      P([52,52,56,40, 46,60, 42,70, 58,60, 54,70, 50,46, 64,44]),
      P([62,52,66,40, 58,60, 54,70, 68,60, 64,70, 60,46, 74,44]),
      P([52,52,56,40, 46,60, 42,70, 58,60, 54,70, 50,46, 64,44])
    ]}
  };

  /* drill title -> pattern, keyword rules in priority order */
  var RULES = [
    [/sled/i, "sled"],
    [/band-resisted/i, "sled"],
    [/depth jump|drop jump|rebound|box jump/i, "dropjump"],
    [/landing|land quiet|drop, land|step down/i, "landing"],
    [/brake|sprint and stop|stop dead|stopping/i, "brake"],
    [/slalom|t-drill|curved|arcing/i, "slalom"],
    [/cut|turn|reaction|beep|ball-roll|5-0-5|5-10-5|wall return|push, cut/i, "cut"],
    [/shuttle/i, "shuttle"],
    [/intervals|tempo|fartlek|4×4|bike|rower|30-15|yo-yo|15-15|repeat/i, "intervals"],
    [/talking-pace|movement circuit|dribble/i, "tempo"],
    [/pogo/i, "pogo"],
    [/lateral|shuffle/i, "lateral"],
    [/hop/i, "hop"],
    [/broad jump/i, "broad"],
    [/countermovement|jump and stick|trap-bar|\+ stick|box jump/i, "cmj"],
    [/hill/i, "hill"],
    [/flying/i, "flying"]
  ];

  function patternFor(title) {
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(title)) return RULES[i][1];
    return "accel";
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpPose(A, B, t) {
    var o = []; for (var i = 0; i < A.length; i++) o.push(lerp(A[i], B[i], t)); return o;
  }

  function el(n, at) {
    var x = document.createElementNS("http://www.w3.org/2000/svg", n);
    for (var k in at) x.setAttribute(k, at[k]);
    return x;
  }

  /* draws one frame of the skeleton into a <g> */
  function draw(g, pose, col, k) {
    k = k || 1;
    while (g.firstChild) g.removeChild(g.firstChild);
    var st = "rgb(" + col[0] + "," + col[1] + "," + col[2] + ")";
    var hx = pose[0], hy = pose[1], sx = pose[2], sy = pose[3];
    var k1x = pose[4], k1y = pose[5], f1x = pose[6], f1y = pose[7];
    var k2x = pose[8], k2y = pose[9], f2x = pose[10], f2y = pose[11];
    var h1x = pose[12], h1y = pose[13], h2x = pose[14], h2y = pose[15];
    /* pose[0..1] is the PELVIS, pose[2..3] the SHOULDER — the head ring
       sits just beyond the shoulder, in line with the spine */
    var dx = sx - hx, dy = sy - hy, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var hr = 5.4 * k;
    var nx = sx + ux * (hr + 0.9), ny = sy + uy * (hr + 0.9);

    function limb(pts, w, op) {
      g.appendChild(el("polyline", {
        points: pts.join(" "), fill: "none", stroke: st,
        "stroke-width": (w * k).toFixed(2), "stroke-linecap": "round", "stroke-linejoin": "round",
        opacity: op == null ? 1 : op
      }));
    }
    /* far arm + far leg first, so the near side reads on top */
    limb([sx, sy, (sx + h1x) / 2, (sy + h1y) / 2 + 1.4, h1x, h1y], 2.2, 0.55);
    limb([hx, hy, k1x, k1y, f1x, f1y], 2.8, 0.55);
    g.appendChild(el("line", { x1: hx, y1: hy, x2: sx, y2: sy, stroke: st, "stroke-width": (3.6 * k).toFixed(2), "stroke-linecap": "round" }));
    g.appendChild(el("circle", { cx: nx.toFixed(1), cy: ny.toFixed(1), r: hr.toFixed(2), fill: "none", stroke: st, "stroke-width": (2.5 * k).toFixed(2) }));
    limb([sx, sy, (sx + h2x) / 2, (sy + h2y) / 2 - 1.4, h2x, h2y], 2.4, 1);
    limb([hx, hy, k2x, k2y, f2x, f2y], 3.1, 1);
  }

  var reduce = false;
try { reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { reduce = false; }

  function make(title, opts) {
    opts = opts || {};
    var key = patternFor(title), pat = PAT[key] || PAT.accel;
    var col = COLS[pat.c] || COLS.SPEED;
    var wrap = document.createElement("div");
    wrap.className = "demo";
    wrap.setAttribute("role", "img");
    wrap.setAttribute("aria-label", "Illustration of " + title + " — animated movement pattern");
    var svg = el("svg", { viewBox: "0 0 120 80", "class": "demofig" });
    svg.appendChild(el("line", { x1: 0, y1: 71, x2: 120, y2: 71, stroke: "rgb(36,42,54)", "stroke-width": 1, "stroke-dasharray": "3 3" }));
    var gfig = el("g", {});
    svg.appendChild(gfig);
    wrap.appendChild(svg);
    var frames = pat.f, n = frames.length, HOLD = 0.9, MOVE = 0.55;
    /* fit every frame of this pattern to the box, feet on the ground line */
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (var fi = 0; fi < n; fi++) {
      var p = frames[fi];
      for (var pi = 0; pi < 16; pi += 2) {
        if (p[pi] < minX) minX = p[pi];
        if (p[pi] > maxX) maxX = p[pi];
        if (p[pi + 1] < minY) minY = p[pi + 1];
        if (p[pi + 1] > maxY) maxY = p[pi + 1];
      }
    }
    var aw = (maxX - minX) || 1, ah = (maxY - minY) || 1;
    var sc = Math.min((120 - 22) / aw, (71 - 6) / (ah + 7), 3.2);
    var cx = (minX + maxX) / 2;
    gfig.setAttribute("transform", "translate(" + (60 - cx * sc).toFixed(2) + "," + (71 - maxY * sc).toFixed(2) + ") scale(" + sc.toFixed(3) + ")");
    var k = 1 / sc;
    draw(gfig, frames[0], col, k);
    if (reduce) { draw(gfig, frames[Math.floor(n / 2)], col, k); return wrap; }

    var running = false, raf = null, t0 = 0;
    function tick(ts) {
      if (!t0) t0 = ts;
      var el = (ts - t0) / 1000;
      var seg = HOLD + MOVE, total = seg * (n - 1);
      var phase = el % total;
      var i = Math.floor(phase / seg), frac = (phase - i * seg) / seg;
      var a = frames[i % n], b = frames[(i + 1) % n];
      var t = frac < HOLD / seg ? 0 : (frac - HOLD / seg) / (MOVE / seg);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      t = t * t * (3 - 2 * t);
      draw(gfig, lerpPose(a, b, t), col, k);
      raf = requestAnimationFrame(tick);
    }
    function start() { if (running) return; running = true; t0 = 0; raf = requestAnimationFrame(tick); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.isIntersecting ? start() : stop(); });
      }, { rootMargin: "80px" }).observe(wrap);
    } else { start(); }

    return wrap;
  }

  function mount(el, title) {
    if (!el || el.querySelector(".demo")) return;
    el.insertBefore(make(title), el.firstChild);
  }

  return { make: make, mount: mount, patternFor: patternFor, PAT: PAT };
})();
