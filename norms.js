/* M2FT — sprint reference bands, boys and girls, electronic timing.
   Source: banded youth sprint standards (Edinburgh Sprint Coach, 2026), which are
   derived from published testing of academy and talent-centre players in the UK/Europe
   and assume gates, standing start 0.5 m behind the first gate, best of three.
   Cross-checked against peer-reviewed means: Le Gall et al. 2012 (French academy, 20 m,
   ages 12-18) and Ruf et al. 2024 (Bundesliga academy, 30 m, U11-U19).
   These are BANDS, not percentiles. They say which group a time belongs to; they do
   not claim a precise percentile. */
window.M2FTNORMS = (function () {
  var SRC = "Youth sprint standards (electronic gates, 0.5 m standing start, best of 3), cross-checked against Le Gall 2012 and Ruf 2024";

  /* 20 m sprint — seconds. [developingMin, clubMin, academyMin, eliteMax]
     A time <= eliteMax is elite; reading downward gives the band. */
  var S20 = {
    M: {
      "8–11":  { dev: 3.99, club: 3.71, acad: 3.55, elite: 3.55 },
      "12–14": { dev: 3.52, club: 3.27, acad: 3.15, elite: 3.15 },
      "15–16": { dev: 3.36, club: 3.11, acad: 3.00, elite: 3.00 },
      "17–18": { dev: 3.36, club: 3.11, acad: 3.00, elite: 3.00 },
      "19–23": { dev: 3.30, club: 3.08, acad: 2.98, elite: 2.98 },
      "Adult": { dev: 3.34, club: 3.11, acad: 3.01, elite: 3.01 }
    },
    F: {
      "8–11":  { dev: 4.16, club: 3.86, acad: 3.65, elite: 3.65 },
      "12–14": { dev: 3.99, club: 3.71, acad: 3.55, elite: 3.55 },
      "15–16": { dev: 3.88, club: 3.61, acad: 3.45, elite: 3.45 },
      "17–18": { dev: 3.76, club: 3.49, acad: 3.35, elite: 3.35 },
      "19–23": { dev: 3.74, club: 3.47, acad: 3.33, elite: 3.33 },
      "Adult": { dev: 3.80, club: 3.53, acad: 3.39, elite: 3.39 }
    }
  };

  /* 30 m sprint — seconds */
  var S30 = {
    M: {
      "8–11":  { dev: 5.63, club: 5.21, acad: 5.00, elite: 5.00 },
      "12–14": { dev: 4.94, club: 4.56, acad: 4.40, elite: 4.40 },
      "15–16": { dev: 4.66, club: 4.31, acad: 4.15, elite: 4.15 },
      "17–18": { dev: 4.66, club: 4.31, acad: 4.15, elite: 4.15 },
      "19–23": { dev: 4.62, club: 4.28, acad: 4.12, elite: 4.12 },
      "Adult": { dev: 4.70, club: 4.36, acad: 4.20, elite: 4.20 }
    },
    F: {
      "8–11":  { dev: 5.91, club: 5.46, acad: 5.15, elite: 5.15 },
      "12–14": { dev: 5.36, club: 4.96, acad: 4.80, elite: 4.80 },
      "15–16": { dev: 5.23, club: 4.83, acad: 4.65, elite: 4.65 },
      "17–18": { dev: 5.23, club: 4.83, acad: 4.65, elite: 4.65 },
      "19–23": { dev: 5.20, club: 4.80, acad: 4.62, elite: 4.62 },
      "Adult": { dev: 5.26, club: 4.86, acad: 4.68, elite: 4.68 }
    }
  };

  var BANDS = ["Academy level", "Good club level", "Developing"];
  var BLURB = {
    "Elite": "faster than most academy players of the same age \u2014 speed is a weapon, and it gets noticed.",
    "Academy level": "the typical range for players in pro academies and talent centres.",
    "Good club level": "quick enough to compete well at grassroots and school level. The gap to academy is usually first-step mechanics.",
    "Developing": "below the typical pace for the age group. Usually a technique and strength problem, not a talent problem \u2014 and the band where coaching makes the biggest difference."
  };

  /* where a time sits, as a 0-100 position along the strip (0 = slowest, 100 = fastest) */
  function judge(test, sex, band, value) {
    var T = (test === "m30" ? S30 : S20)[sex === "F" ? "F" : "M"][band];
    if (!T) return null;
    var v = parseFloat(String(value).replace(",", "."));
    if (!isFinite(v) || v <= 0) return null;
    var name;
    /* Only three tiers are published for these bands. "elite" is stored equal to
       "acad" in every row, so a fourth tier would be zero-width and anyone at
       academy pace would be mislabelled. Cap at academy. */
    if (v <= T.acad) name = "Academy level";
    else if (v <= T.dev) name = "Good club level";
    else name = "Developing";
    var pos = scale(test, T, v);
    return { band: name, blurb: BLURB[name], pos: pos, t: T, value: v };
  }

  /* map seconds onto 0-100 where 0 = slow end of "developing", 100 = elite */
  function scale(test, T, v) {
    var slowEnd = slowEndOf(T);
    var p = (slowEnd - v) / (slowEnd - T.acad) * 100;
    return Math.max(2, Math.min(99, p));
  }
  function slowEndOf(T) { return T.dev + (T.dev - T.club); }

  /* average marker position for a band+sex (mid of academy range) */
  function averagePos(test, sex, band) {
    var T = (test === "m30" ? S30 : S20)[sex === "F" ? "F" : "M"][band];
    if (!T) return 50;
    return scale(test, T, (T.acad + T.club) / 2);
  }
  function averageTime(test, sex, band) {
    var T = (test === "m30" ? S30 : S20)[sex === "F" ? "F" : "M"][band];
    if (!T) return null;
    return ((T.acad + T.club) / 2).toFixed(2);
  }

  /* the strip: four colour-coded zones + optional markers */
  function chart(opts) {
    var test = opts.test || "m20", band = opts.band || "12–14";
    var T = (test === "m30" ? S30 : S20).M[band];
    var w = 100, h = 46, y = 14, bh = 13;
    var slowEnd = slowEndOf(T);
    var fastEnd = T.acad;
    function xOf(v) { return Math.max(0, Math.min(100, (slowEnd - v) / (slowEnd - fastEnd) * w)); }
    var segs = [
      { n: "Developing", from: slowEnd, to: T.dev, c: "#5A6476" },
      { n: "Good club", from: T.dev, to: T.club, c: "#4D8DFF" },
      { n: "Academy", from: T.club, to: T.acad, c: "#FFC93C" }
    ];
    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="nm-chart" role="img" aria-label="Sprint band comparison">';
    segs.forEach(function (s) {
      var x0 = xOf(s.from), x1 = xOf(s.to);
      svg += '<rect x="' + x0.toFixed(2) + '" y="' + y + '" width="' + Math.max(0.5, (x1 - x0)).toFixed(2) + '" height="' + bh + '" fill="' + s.c + '"/>';
    });
    svg += '<rect x="0" y="' + y + '" width="' + w + '" height="' + bh + '" fill="none" stroke="#2A3140" stroke-width="0.3"/>';
    /* labels */
    svg += '<text x="0" y="' + (y + bh + 5) + '" class="nm-lbl">slower</text>';
    svg += '<text x="' + w + '" y="' + (y + bh + 5) + '" text-anchor="end" class="nm-lbl">faster</text>';
    /* average markers */
    var am = averagePos(test, "M", band), af = averagePos(test, "F", band);
    svg += '<line x1="' + am.toFixed(2) + '" y1="' + (y - 5) + '" x2="' + am.toFixed(2) + '" y2="' + (y + bh + 1) + '" stroke="#F2F5F8" stroke-width="0.7"/>';
    svg += '<text x="' + am.toFixed(2) + '" y="' + (y - 6.5) + '" text-anchor="middle" class="nm-lbl nm-lbl-m">BOYS</text>';
    svg += '<line x1="' + af.toFixed(2) + '" y1="' + (y - 5) + '" x2="' + af.toFixed(2) + '" y2="' + (y + bh + 1) + '" stroke="#E5484D" stroke-width="0.7" stroke-dasharray="1.2 1"/>';
    svg += '<text x="' + af.toFixed(2) + '" y="' + (y + bh + 11) + '" text-anchor="middle" class="nm-lbl nm-lbl-f">GIRLS</text>';
    if (opts.value) {
      var vv = parseFloat(String(opts.value).replace(",", "."));
      if (isFinite(vv)) {
        var vx = Math.max(1, Math.min(99, xOf(vv)));
        svg += '<rect x="' + (vx - 0.55).toFixed(2) + '" y="' + (y - 1.6) + '" width="1.1" height="' + (bh + 3.2) + '" fill="#F2F5F8"/>';
        svg += '<rect x="' + (vx - 2.6).toFixed(2) + '" y="' + (y - 9) + '" width="5.2" height="6" rx="1.2" fill="#F2F5F8"/>';
        svg += '<text x="' + vx.toFixed(2) + '" y="' + (y - 4.8) + '" text-anchor="middle" class="nm-you">YOU</text>';
      }
    }
    return svg + '</svg>';
  }


  /* published reference means — only where a real study covers the band */
  var REF = {
    eng: {
      "15–16": { v: "2,024 m", src: "Deprez 2014, Belgian high-level U15" },
      "17–18": { v: "2,404 m", src: "Deprez 2014, Belgian high-level U17" },
      "19–23": { v: "2,475 m", src: "Deprez 2014, Belgian high-level U19" }
    }
  };
  var NO_STANDARD = "There is no published youth-football standard for the jumps or the change-of-direction test that we would put our name to. Your testing day sets yours \u2014 and once Marco has run twenty players in your band, yours is the number that matters.";

  /* what each band's testing day actually measures — shared by quiz and PDF */
  var FIELDS = {
    "8–11":  { test:"m20", sprint:{k:"sprint",l:"20m sprint",u:"s",ph:"3.42"},
               cmj:{l:"Countermovement jump, no arm swing",u:"cm",ph:"28"},
               grip:{k:"grip",l:"Handgrip strength",u:"kg",ph:"20"},
               slj:{l:"Standing long jump",u:"cm",ph:"145"},
               cod:{l:"Modified 5-0-5",u:"s",ph:"2.85"},
               decel:{k:"decel",l:"Sprint-to-stop after 10m",u:"m",ph:"4.9"},
               eng:{l:"600m run",u:"min:s",ph:"2:35"} },
    "12–14": { test:"m30", sprint:{k:"sprint",l:"30m sprint",u:"s",ph:"4.62", acc:{l:"10m split",u:"s",ph:"1.78"}},
               cmj:{l:"Countermovement jump, arm swing",u:"cm",ph:"34"},
               grip:{k:"grip",l:"Handgrip strength",u:"kg",ph:"26"},
               slj:{l:"Standing long jump",u:"cm",ph:"185"},
               cod:{l:"5-0-5, best side",u:"s",ph:"2.62"},
               decel:{k:"decel",l:"Sprint-to-stop after 15m",u:"m",ph:"6.6"},
               eng:{l:"Yo-Yo IR1 distance",u:"m",ph:"1600"} },
    "15–16": { test:"m30", sprint:{k:"sprint",l:"30m sprint",u:"s",ph:"4.36", acc:{l:"10m split",u:"s",ph:"1.72"}},
               cmj:{l:"Countermovement jump",u:"cm",ph:"42"},
               grip:{k:"grip",l:"Handgrip strength",u:"kg",ph:"36"},
               slj:{l:"Standing long jump",u:"cm",ph:"205"},
               cod:{l:"5-0-5, best side",u:"s",ph:"2.48"},
               decel:{k:"decel",l:"Sprint-to-stop after 20m",u:"m",ph:"7.9"},
               eng:{l:"30-15 IFT final speed",u:"km/h",ph:"19.1"},
               rsa:{l:"6×30m drop-off",u:"%",ph:"4.2"} },
    "17–18": { test:"m30", sprint:{k:"sprint",l:"30m split of your 40m",u:"s",ph:"4.28", acc:{l:"10m split",u:"s",ph:"1.68"}},
               cmj:{l:"Countermovement jump",u:"cm",ph:"47"},
               grip:{k:"grip",l:"Handgrip strength",u:"kg",ph:"42"},
               rsi:{l:"Drop jump RSI",u:"",ph:"2.10"},
               cod:{l:"Reactive 5-0-5",u:"s",ph:"2.40"},
               decel:{k:"decel",l:"Sprint-to-stop after 20m",u:"m",ph:"7.6"},
               eng:{l:"30-15 IFT final speed",u:"km/h",ph:"20.2"},
               rsa:{l:"6×30m drop-off",u:"%",ph:"3.6"} },
    "19–23": { test:"m30", sprint:{k:"sprint",l:"30m split of your 40m",u:"s",ph:"4.24", acc:{l:"10m split",u:"s",ph:"1.66"}},
               cmj:{l:"Countermovement jump",u:"cm",ph:"50"},
               grip:{k:"grip",l:"Handgrip strength",u:"kg",ph:"43"},
               slj:{l:"Standing long jump",u:"cm",ph:"225"},
               rsi:{l:"Drop jump RSI",u:"",ph:"2.30"},
               cod:{l:"Reactive 5-0-5",u:"s",ph:"2.36"},
               decel:{k:"decel",l:"Sprint-to-stop after 20m",u:"m",ph:"7.5"},
               eng:{l:"30-15 IFT final speed",u:"km/h",ph:"20.8"},
               rsa:{l:"6×30m drop-off",u:"%",ph:"3.4"} },
    "Adult": { test:"m30", sprint:{k:"sprint",l:"30m sprint",u:"s",ph:"4.42", acc:{l:"10m split",u:"s",ph:"1.74"}},
               cmj:{l:"Countermovement jump",u:"cm",ph:"40"},
               grip:{k:"grip",l:"Handgrip strength",u:"kg",ph:"43"},
               slj:{l:"Standing long jump",u:"cm",ph:"190"},
               cod:{l:"5-0-5, best side",u:"s",ph:"2.70"},
               decel:{k:"decel",l:"Sprint-to-stop after 20m",u:"m",ph:"8.0"},
               eng:{l:"30-15 IFT final speed",u:"km/h",ph:"18.4"} }
  };

  /* ── POWER: countermovement jump band means ─────────────────────
     Nikolaidis et al. (2014), Am J Sports Sci Med 2(2):60-64 — 275 male
     soccer players, arm-swing CMJ, Optojump. Cross-checked against
     Keiner et al. (2013) U11-U19 and Castagna & Castellini (2013)
     Italian U17/U20/U21 squads. Male data only: no equivalent female
     youth series was found, so POWER stays a personal baseline for
     girls rather than being guessed at. Nikolaidis used an arm-swing
     jump, so 8-11 (no-arm-swing protocol) is excluded rather than
     under-scored. */
  var CMJ = {
    M: { "12\u201314": 30.0, "15\u201316": 36.1, "17\u201318": 40.8, "19\u201323": 41.0, "Adult": 40.8 },
    F: {}
  };

  /* ── STRENGTH: handgrip + 10m sprint norms ────────────
     "Handgrip strength in elite youth football" (2025), Frontiers in
     Sports and Active Living — 221 male players, 11-18, two German
     academies, SH1003 dynamometer. Grouped means: U12 18.9kg,
     U13 23.3, U14 26.0, U15 33.1, U16 35.9, U17 39.8, U19 42.5.
     HGS correlated r=0.69-0.75 with jumps and r=-0.62 to -0.73 with
     sprint, so it is a defensible general-strength marker in exactly
     this population rather than a guess. Academy values: grassroots
     sits below. Study starts at U12, so 8-11 stays a baseline.
     The same paper publishes 10m splits, which supersedes the modelled
     acceleration figure for every band from 12-14 up. */
  var GRIP = {
    M: { "12\u201314": 26.0, "15\u201316": 35.9, "17\u201318": 42.5, "19\u201323": 42.5, "Adult": 42.5 },
    F: {}
  };
  var S10 = {
    M: { "12\u201314": 1.95, "15\u201316": 1.89, "17\u201318": 1.79, "19\u201323": 1.83, "Adult": 1.83 },
    F: {}
  };

  /* ── DECELERATION: sprint-to-stop distance ─────────
     Graham-Smith, Rumpf & Jones (2018), ISBS — sprint-to-stop distances of
     10 m = 4.94 ± 0.39 m, 15 m = 6.61 ± 0.40 m, 20 m = 7.93 ± 0.62 m.
     Adult university team-sport athletes, not youth, and no sex split — so
     this scores as a GUIDE, not a youth norm, and it does not feed the INDEX.
     Approach distance scales with age: shorter entry means lower braking forces.
     Higher stop distance is worse, so the score is inverted. */
  var DECEL = {
    "8–11":  { approach: 10, mean: 4.94, sd: 0.39 },
    "12–14": { approach: 15, mean: 6.61, sd: 0.40 },
    "15–16": { approach: 20, mean: 7.93, sd: 0.62 },
    "17–18": { approach: 20, mean: 7.93, sd: 0.62 },
    "19–23": { approach: 20, mean: 7.93, sd: 0.62 },
    "Adult": { approach: 20, mean: 7.93, sd: 0.62 }
  };

  /* normal CDF — Abramowitz & Stegun 7.1.26 */
  function ncdf(z) {
    var t = 1 / (1 + 0.2316419 * Math.abs(z));
    var d = 0.3989423 * Math.exp(-z * z / 2);
    var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  /* percentile from a published mean; SD modelled at a stated fraction
     of the mean and disclosed in the report rather than hidden. */
  function pctFromMean(v, mean, sdFrac) {
    if (!mean || !isFinite(v) || v <= 0) return null;
    var sd = mean * (sdFrac || 0.15);
    var pct = ncdf((v - mean) / sd) * 100;
    return Math.max(2, Math.min(99, pct));
  }

  /* ── THE MODEL: seven axes ──────────────────────────────────────── */
  var AXES = [
    { k: "acc",    field: "acc",    name: "Acceleration", short: "ACC", marker: "SPEED" },
    { k: "speed",  field: "sprint", name: "Speed",        short: "SPD", marker: "SPEED" },
    { k: "power",  field: "cmj",    name: "Power",        short: "PWR", marker: "POWER" },
    { k: "str",    field: "grip",   name: "Strength",     short: "STR", marker: "POWER" },
    { k: "cod",    field: "cod",    name: "Agility",      short: "AGI", marker: "AGILITY" },
    { k: "dec",    field: "decel",  name: "Deceleration", short: "DEC", marker: "AGILITY" },
    { k: "eng",    field: "eng",    name: "Conditioning", short: "CND", marker: "ENGINE" }
  ];

  function axisScore(key, sex, band, nums) {
    var F = FIELDS[band] || {};
    var get = function (k) {
      var x = (nums || []).filter(function (q) { return q.k === k; })[0];
      return x ? parseFloat(String(x.value).replace(",", ".")) : null;
    };

    /* acceleration and top speed are separate qualities: the 10m start is a
       force problem, the 30m finish a velocity problem. Averaging them made
       two opposite players score identically. */
    if (key === "acc") {
      var a = get("acc");
      if (!a) return { score: null, note: "10m split not measured yet", prov: "none" };
      var r10 = S10[sex === "F" ? "F" : "M"][band];
      if (!r10) return { score: null, note: "no published 10m standard for this band \u2014 your baseline", prov: "base" };
      var ap = pctFromMean(a, r10, 0.06);
      if (ap == null) return { score: null, note: "10m split unreadable", prov: "none" };
      return { score: 100 - ap, note: "10m band norm " + r10.toFixed(2) + " s", prov: "norm" };
    }
    if (key === "speed") {
      var v = get("sprint");
      if (!v) return { score: null, note: "30m not measured yet", prov: "none" };
      var J = judge(F.test || "m30", sex, band, v);
      if (!J) return { score: null, note: "no published standard \u2014 your baseline", prov: "base" };
      return {
        score: J.pos,
        note: J.band + " \u00b7 band average " + averageTime(F.test || "m30", sex, band) + "s",
        prov: "norm"
      };
    }
    if (key === "dec") {
      var d = get("decel"); if (!d) return { score: null, note: "not measured yet", prov: "none" };
      var D = DECEL[band]; if (!D) return { score: null };
      var dp = pctFromMean(d, D.mean, D.sd / D.mean);
      return {
        score: dp == null ? null : 100 - dp,
        note: "stop distance vs " + D.mean.toFixed(2) + " m adult reference (guide)",
        prov: "guide"
      };
    }
    if (key === "power") {
      var cm = get("cmj"); if (!cm) return { score: null };
      var mean = CMJ[sex === "F" ? "F" : "M"][band];
      if (!mean) return { score: null, note: "no published female youth norm \u2014 your baseline", prov: "base" };
      return { score: pctFromMean(cm, mean, 0.15), note: "band mean " + mean.toFixed(0) + " cm", prov: "norm" };
    }
    if (key === "eng") {
      var e = get("eng"); if (!e) return { score: null };
      var r = REF.eng[band];
      if (!r) return { score: null, note: "no published band mean", prov: "base" };
      var mv = parseFloat(String(r.v).replace(/[^0-9.]/g, ""));
      return { score: pctFromMean(e, mv, 0.18), note: "published mean " + r.v, prov: "norm" };
    }
    if (key === "cod") {
      var c = get("cod");
      return { score: null, note: c ? "no published youth standard \u2014 your baseline" : "", prov: "base" };
    }
    if (key === "str") {
      var g = get("grip"), gmean = GRIP[sex === "F" ? "F" : "M"][band];
      if (g && gmean) {
        return { score: pctFromMean(g, gmean, 0.18), note: "academy mean " + gmean.toFixed(1) + " kg grip", prov: "norm" };
      }
      if (g) return { score: null, note: "no published norm below U12 \u2014 your baseline", prov: "base" };
      var s2 = get("str");
      if (s2) return { score: null, note: "gym 3RM \u2014 your baseline", prov: "base" };
      return { score: null, note: "grip not measured yet", prov: "none" };
    }
    return { score: null };
  }

  function profile(sex, band, nums) {
    var out = AXES.map(function (a) {
      var r = axisScore(a.k, sex, band, nums);
      var hit = (nums || []).filter(function (q) { return q.k === (a.field || a.k); })[0];
      return { k: a.k, name: a.name, short: a.short, marker: a.marker,
               value: hit ? hit.value : null, field: a.field || a.k, score: r.score, note: r.note || "", prov: r.prov || "none" };
    });
    /* the index is an average of comparable axes only: an adult guide
       reference and a hollow spoke both stay out of it */
    var scored = out.filter(function (a) { return a.score != null; });
    var counted = scored.filter(function (a) { return a.prov !== "guide" && a.prov !== "none"; });
    return {
      axes: out, scored: scored.length, counted: counted.length,
      index: counted.length ? Math.round(counted.reduce(function (s, a) { return s + a.score; }, 0) / counted.length) : null
    };
  }

  function radarSVG(opts) {
    var P = opts.profile, C = opts.colours || {};
    var w = 230, h = 214, cx = w / 2, cy = h / 2 + 2, R = 72, n = P.axes.length;
    var out = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="nm-radar" role="img" aria-label="Athlete profile">';
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var pts = [];
      for (var i = 0; i < n; i++) {
        var ang = -Math.PI / 2 + i * 2 * Math.PI / n;
        pts.push((cx + Math.cos(ang) * R * f).toFixed(1) + ',' + (cy + Math.sin(ang) * R * f).toFixed(1));
      }
      out += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#242A36" stroke-width="' + (f === 1 ? 0.7 : 0.4) + '"/>';
    });
    var poly = [], dots = '', lbls = '';
    P.axes.forEach(function (a, i) {
      var ang = -Math.PI / 2 + i * 2 * Math.PI / n;
      out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(ang) * R).toFixed(1) + '" y2="' + (cy + Math.sin(ang) * R).toFixed(1) + '" stroke="#242A36" stroke-width="0.4"/>';
      var fpos = a.score == null ? 0.34 : Math.max(0.04, Math.min(1, a.score / 100));
      var px = cx + Math.cos(ang) * R * fpos, py = cy + Math.sin(ang) * R * fpos;
      poly.push(px.toFixed(1) + ',' + py.toFixed(1));
      var lx = cx + Math.cos(ang) * (R + 17), ly = cy + Math.sin(ang) * (R + 17);
      lbls += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" class="nm-rl"' + (a.score == null ? ' opacity="0.45"' : '') + '>' + a.short + '</text>';
      dots += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.4" fill="' + (C[a.marker] || '#4D8DFF') + '"' + (a.score == null ? ' opacity="0.3"' : '') + '/>';
    });
    out += '<polygon points="' + poly.join(' ') + '" fill="rgba(127,212,255,0.13)" stroke="#4D8DFF" stroke-width="1.2"/>' + dots + lbls;
    if (P.index != null) {
      out += '<text x="' + cx + '" y="' + (cy + 2) + '" text-anchor="middle" class="nm-idx">' + P.index + '</text>';
      out += '<text x="' + cx + '" y="' + (cy + 10) + '" text-anchor="middle" class="nm-ixl">INDEX</text>';
    }
    return out + '</svg>';
  }

  /* the 10m split is its own measured field now that acceleration is its
     own axis \u2014 promote it out of the nested sprint object */
  Object.keys(FIELDS).forEach(function (b) {
    var sp = FIELDS[b] && FIELDS[b].sprint;
    if (!FIELDS[b].acc) {
      FIELDS[b].acc = {
        k: "acc", l: "10m split", u: "s",
        ph: (sp && sp.acc && sp.acc.ph) || (S10.M[b] ? S10.M[b].toFixed(2) : "2.10")
      };
    }
  });

  return { GRIP: GRIP, S10: S10, DECEL: DECEL, FIELDS: FIELDS, REF: REF, NO_STANDARD: NO_STANDARD, judge: judge, chart: chart, averagePos: averagePos, averageTime: averageTime, SRC: SRC, BANDS: BANDS, CMJ: CMJ, AXES: AXES, profile: profile, radarSVG: radarSVG, pctFromMean: pctFromMean };
})();
