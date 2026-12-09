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
      { n: "Good club", from: T.dev, to: T.club, c: "#7FD4FF" },
      { n: "Academy", from: T.club, to: T.acad, c: "#FFC46B" }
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
    svg += '<line x1="' + af.toFixed(2) + '" y1="' + (y - 5) + '" x2="' + af.toFixed(2) + '" y2="' + (y + bh + 1) + '" stroke="#FF8FD0" stroke-width="0.7" stroke-dasharray="1.2 1"/>';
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
               slj:{l:"Standing long jump",u:"cm",ph:"145"},
               cod:{l:"Modified 5-0-5",u:"s",ph:"2.85"},
               eng:{l:"600m run",u:"min:s",ph:"2:35"} },
    "12–14": { test:"m30", sprint:{k:"sprint",l:"30m sprint",u:"s",ph:"4.62"},
               cmj:{l:"Countermovement jump, arm swing",u:"cm",ph:"34"},
               slj:{l:"Standing long jump",u:"cm",ph:"185"},
               cod:{l:"5-0-5, best side",u:"s",ph:"2.62"},
               eng:{l:"Yo-Yo IR1 distance",u:"m",ph:"1600"} },
    "15–16": { test:"m30", sprint:{k:"sprint",l:"30m sprint",u:"s",ph:"4.36"},
               cmj:{l:"Countermovement jump",u:"cm",ph:"42"},
               slj:{l:"Standing long jump",u:"cm",ph:"205"},
               cod:{l:"5-0-5, best side",u:"s",ph:"2.48"},
               eng:{l:"30-15 IFT final speed",u:"km/h",ph:"19.1"},
               rsa:{l:"6\u00d730m drop-off",u:"%",ph:"4.2"} },
    "17–18": { test:"m30", sprint:{k:"sprint",l:"30m split of your 40m",u:"s",ph:"4.28"},
               cmj:{l:"Countermovement jump",u:"cm",ph:"47"},
               rsi:{l:"Drop jump RSI",u:"",ph:"2.10"},
               cod:{l:"Reactive 5-0-5",u:"s",ph:"2.40"},
               eng:{l:"30-15 IFT final speed",u:"km/h",ph:"20.2"},
               rsa:{l:"6\u00d730m drop-off",u:"%",ph:"3.6"} },
    "19–23": { test:"m30", sprint:{k:"sprint",l:"30m split of your 40m",u:"s",ph:"4.24"},
               cmj:{l:"Countermovement jump",u:"cm",ph:"50"},
               slj:{l:"Standing long jump",u:"cm",ph:"225"},
               rsi:{l:"Drop jump RSI",u:"",ph:"2.30"},
               cod:{l:"Reactive 5-0-5",u:"s",ph:"2.36"},
               eng:{l:"30-15 IFT final speed",u:"km/h",ph:"20.8"},
               rsa:{l:"6\u00d730m drop-off",u:"%",ph:"3.4"} },
    "Adult": { test:"m30", sprint:{k:"sprint",l:"30m sprint",u:"s",ph:"4.42"},
               cmj:{l:"Countermovement jump",u:"cm",ph:"40"},
               slj:{l:"Standing long jump",u:"cm",ph:"190"},
               cod:{l:"5-0-5, best side",u:"s",ph:"2.70"},
               eng:{l:"30-15 IFT final speed",u:"km/h",ph:"18.4"} }
  };

  return { FIELDS: FIELDS, REF: REF, NO_STANDARD: NO_STANDARD, judge: judge, chart: chart, averagePos: averagePos, averageTime: averageTime, SRC: SRC, BANDS: BANDS };
})();
