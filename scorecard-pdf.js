/* M2FT Scorecard — athlete profile PDF (6 pages, navy)
   Depends on jsPDF UMD (window.jspdf.jsPDF) and scorecard-logic.js.
   v3: premium pass — limiter readout replaces the averaged INDEX,
   landing screen and braking get their own page, tighter type scale. */
window.M2FTPDF = (function () {
  var INK = [7,10,17], PANEL = [17,25,40], PANEL2 = [23,33,51];
  var TOP = [21,33,54], BOT = [6,9,15];
  var TEXT = [242,245,248], BODY = [212,221,233], MIST = [168,181,199];
  var ACCENT = [77,141,255], HAIR = [44,58,84];
  var LIMIT = 249; var TOT = 6;
  var BEEP = "https://m2ftperformance.com/beep";

  function build(p) {
    var L = window.M2FTLogic;
    var FN = (p && p.first && String(p.first).trim()) ? String(p.first).trim() : "Your player";
    TOT = 11 + ((p && p.plan) ? p.plan.length : 3);
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    var W = 210, H = 297, M = 16, CW = W - M * 2, y = 0;
    var PAGE = 0;

    function bg() {
      var ST = 150, hh = H / ST;
      for (var i = 0; i < ST; i++) {
        var t = i / (ST - 1);
        doc.setFillColor(
          Math.round(TOP[0] + (BOT[0] - TOP[0]) * t),
          Math.round(TOP[1] + (BOT[1] - TOP[1]) * t),
          Math.round(TOP[2] + (BOT[2] - TOP[2]) * t));
        doc.rect(0, i * hh, W, hh + 0.4, "F");
      }
      try {
        doc.setGState(new doc.GState({ opacity: 0.10 }));
        doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]);
        doc.circle(W * 0.52, -26, 118, "F");
        doc.setGState(new doc.GState({ opacity: 1 }));
      } catch (e) {}
      doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.rect(0, 0, W, 2.4, "F");
    }
    function newPage() { doc.addPage(); PAGE++; bg(); y = M + 6; }
    function ord(n) { var v = n % 100, s = ["th","st","nd","rd"]; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
    function foot() {
      doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.25);
      doc.line(M, H - 18.4, W - M, H - 18.4);
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.3); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text("MARCO MUTHI PERFORMANCE", M, H - 13.8);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.3); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("Epsom, Surrey   \u00b7   marco@officialm2ft.com   \u00b7   +44 7852 710207", M + 44, H - 13.8);
      doc.setTextColor(HAIR[0] + 60, HAIR[1] + 66, HAIR[2] + 76);
      doc.text(String(PAGE) + " \u00b7 " + TOT, W - M, H - 13.8, { align: "right" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.7);
      /* laid out by measured width, not by guessed offsets, so the dots stay
         between the handles whatever the font does */
      var sx = M;
      var SOC = [["@m2football", "https://www.instagram.com/m2football"],
                 ["m2performancetraining", "https://www.instagram.com/m2performancetraining"],
                 ["TikTok @m2football_", "https://www.tiktok.com/@m2football_"],
                 ["YouTube @m2performancetraining", "https://www.youtube.com/@m2performancetraining"]];
      SOC.forEach(function (s2, i2) {
        doc.setTextColor(143, 182, 255);
        doc.textWithLink(s2[0], sx, H - 9.4, { url: s2[1] });
        sx += doc.getTextWidth(s2[0]) + 2.4;
        if (i2 < SOC.length - 1) {
          doc.setTextColor(104, 118, 136);
          doc.text("\u00b7", sx, H - 9.4);
          sx += doc.getTextWidth("\u00b7") + 2.4;
        }
      });
    }
    function wrap(str, w, size, lh, colour, style, indent) {
      doc.setFont("helvetica", style || "normal"); doc.setFontSize(size);
      doc.setTextColor(colour[0], colour[1], colour[2]);
      var lines = doc.splitTextToSize(String(str), w);
      lines.forEach(function (l) { if (y < H - 22) { doc.text(l, M + (indent || 0), y); y += lh * 1.07; } });
      return lines.length;
    }
    function kick(str) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.0);
      doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text(String(str).toUpperCase(), M, y); y += 9;
    }
    function h1(str, size) {
      size = size || 18;
      doc.setFont("helvetica", "bold"); doc.setFontSize(size); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      var lines = doc.splitTextToSize(String(str), CW);
      lines.forEach(function (l) { doc.text(l, M, y); y += size * 0.46; });
      y += 1.2;
    }
    function rule(c, wd) {
      doc.setDrawColor((c || ACCENT)[0], (c || ACCENT)[1], (c || ACCENT)[2]);
      doc.setLineWidth(1.1); doc.line(M, y, M + (wd || 32), y); y += 8;
    }
    function lbl(str) {
      y += 2.6;
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(String(str).toUpperCase(), M, y); y += 5.2;
    }
    function hr(light) {
      y += 2.6; doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(light ? 0.14 : 0.24);
      doc.line(M, y, W - M, y); y += 5.2;
    }
    function card(h, colour, fill) {
      doc.setFillColor((fill || PANEL)[0], (fill || PANEL)[1], (fill || PANEL)[2]);
      doc.rect(M, y, CW, h, "F");
      if (colour) { doc.setFillColor(colour[0], colour[1], colour[2]); doc.rect(M, y, 1.6, h, "F"); }
    }
    function bar(x, w, frac, c, hgt) {
      hgt = hgt || 1.5;
      doc.setFillColor(HAIR[0], HAIR[1], HAIR[2]); doc.rect(x, y, w, hgt, "F");
      if (frac > 0) {
        doc.setFillColor(c[0], c[1], c[2]);
        doc.rect(x, y, Math.max(0.6, w * Math.max(0, Math.min(1, frac))), hgt, "F");
      }
    }


    /* ══ COVER ══ */
    PAGE = 1; bg();

    /* four marker bars down the right edge */
    var BARS = [[77,141,255],[255,201,60],[229,72,77],[63,191,106]];
    BARS.forEach(function (b, i) {
      doc.setFillColor(b[0], b[1], b[2]);
      doc.rect(W - 13.5, 58 + i * 46, 2.8, 34, "F");
    });

    doc.setFont("helvetica", "bold"); doc.setFontSize(7.9);
    doc.setTextColor(77, 141, 255);
    doc.text("M2FT   \u00b7   MARCO MUTHI PERFORMANCE", M, 42);

    doc.setDrawColor(77, 141, 255); doc.setLineWidth(0.5);
    doc.line(M, 48, M + 26, 48);

    doc.setFontSize(40.0); doc.setTextColor(242, 245, 248);
    doc.text("THE MUTHI", M, 92);
    doc.text("ATHLETE", M, 112);
    doc.text("PROFILE", M, 132);

    doc.setFont("helvetica", "normal"); doc.setFontSize(13.0);
    doc.setTextColor(170, 182, 198);
    doc.text("Six measured, four coached.  Every number you own.", M, 148);

    doc.setDrawColor(42, 49, 64); doc.setLineWidth(0.16);
    doc.line(M, 163, W - M, 163);

    doc.setFont("helvetica", "bold"); doc.setFontSize(17.0);
    doc.setTextColor(242, 245, 248);
    doc.text(doc.splitTextToSize(p.head, CW - 14)[0], M, 178);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.4);
    doc.setTextColor(170, 182, 198);
    doc.text(FN + "   \u00b7   " + p.band + "   \u00b7   " + p.bandName, M, 190);

    /* the four colours, named */
    var NAMED = [["SPEED","10m + 30m"],["POWER","the two jumps"],["AGILITY","turn + braking"],["ENGINE","repeat sprint"]];
    var bx = M;
    BARS.forEach(function (b, i) {
      doc.setFillColor(b[0], b[1], b[2]); doc.rect(bx, 208, 2.2, 17, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(b[0], b[1], b[2]);
      doc.text(NAMED[i][0], bx + 5.4, 213);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.3); doc.setTextColor(150, 162, 178);
      doc.text(NAMED[i][1], bx + 5.4, 218);
      bx += (CW / 4);
    });

    doc.setFont("helvetica", "normal"); doc.setFontSize(7.2);
    doc.setTextColor(140, 152, 168);
    var cov = doc.splitTextToSize("Every session in this plan is three exercises. Not four. Not five. Your Key 3 Exercises.", CW);
    cov.forEach(function (l, i) { doc.text(l, M, 231 + i * 3.64); });

    /* the timer they need for the timed sessions */
    doc.setFillColor(24, 28, 37);
    doc.rect(M, 240, CW, 18.5, "F");
    doc.setFillColor(77, 141, 255);
    doc.rect(M, 240, 1.8, 18.5, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.9); doc.setTextColor(242, 245, 248);
    doc.text("THE BEEP TIMER \u2014 FREE, NO APP NEEDED", M + 5.4, 246.4);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(170, 182, 198);
    doc.text("Your plan uses it for the timed runs and the reaction drills. Open it on your phone before you start.", M + 5.4, 251.4);
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.1); doc.setTextColor(77, 141, 255);
    doc.textWithLink("m2ftperformance.com/beep", M + 5.4, 256.6, { url: BEEP });

    doc.setDrawColor(42, 49, 64); doc.line(M, H - 34, W - M, H - 34);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.3); doc.setTextColor(170, 182, 198);
    doc.text("MARCO MUTHI   \u00b7   EPSOM, SURREY   \u00b7   +44 7852 710207", M, H - 28.4);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.0); doc.setTextColor(120, 132, 150);
    doc.text("marco@officialm2ft.com   \u00b7   Enhanced DBS   \u00b7   Public liability insured", M, H - 24.4);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.7); doc.setTextColor(77, 141, 255);
    doc.text("m" + "2ftperformance.com", W - M, H - 24.4, { align: "right" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.4); doc.setTextColor(77, 141, 255);
    doc.textWithLink("@m2football", M, H - 18.2, { url: "https://www.instagram.com/m2football" });
    doc.setFont("helvetica", "normal"); doc.setTextColor(168, 181, 199);
    doc.textWithLink("Instagram", M + 18, H - 18.2, { url: "https://www.instagram.com/m2football" });
    doc.text("\u00b7", M + 34, H - 18.2);
    doc.textWithLink("TikTok @m2football_", M + 38, H - 18.2, { url: "https://www.tiktok.com/@m2football_" });
    doc.text("\u00b7", M + 70, H - 18.2);
    doc.textWithLink("YouTube @m2performancetraining", M + 74, H - 18.2, { url: "https://www.youtube.com/@m2performancetraining" });

    newPage();
    /* ══ PAGE 2 — WHY A PROFILE ══ */
    y = M + 8;
    kick("Before the numbers");
    h1("Why a number beats an opinion.", 19);
    y += 1.2; rule(ACCENT, 30);
    wrap("Every coach who watches a player forms a view inside ninety seconds. That view is worth something \u2014 but it cannot be compared with another player, and it cannot be repeated in six weeks to see whether the training worked. This is that view, made measurable.", CW, 9.2, 4.05, BODY);
    y += 5.5;

    [["01", "WHAT A CLUB IS ACTUALLY WATCHING",
      "Three windows, in every trial and every match. The first five metres of a loose ball. The duel or the second ball, where contact happens. The last twenty minutes, when work rate shows. Sprint, power and engine sit behind those three windows. Agility is what joins them together."],
     ["02", "WHY SIX MEASUREMENTS, AND FOUR MARKERS",
      "Six things can be measured in a session of 60 to 90 minutes, depending on the tests and how many players are in the group. Four of them are coached together. Splitting acceleration from top speed \u2014 and the jump from the turn \u2014 is what stops two completely different players being handed the same programme."],
     ["03", "WHY THE STANDARDS ARE PRINTED",
      "Where a published youth standard exists, it is named on the page and you are scored against it. Where it does not \u2014 the turn, and most girls' bands \u2014 that measurement becomes your own baseline instead of an invented number. Every row tells you which one it is."]
    ].forEach(function (w) {
      if (y > LIMIT - 46) return;
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.3); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text(w[0], M, y + 1.4);
      doc.setFontSize(9.8); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(w[1], M + 10, y + 1.4);
      y += 6.4;
      wrap(w[2], CW - 10, 9.2, 4.13, BODY, "normal", 10);
      y += 5.4;
    });

    if (y < LIMIT - 42) {
      lbl("What this is, and what it is not");
      [["It is repeatable.", "The same battery, run the same way, so the comparison in six weeks is real."],
       ["It is comparable.", "Two players tested this way produce numbers that mean the same thing."],
       ["It is not a verdict.", "It measures four physical qualities. Not talent, not attitude, not coachability \u2014 and nobody should read it as any of those."],
       ["It is not a promise.", "Nothing here is guaranteed. The numbers move when the sessions happen, and only then."]
      ].forEach(function (r) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.1); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(r[0], M, y); y += 4.1;
        wrap(r[1], CW - 8, 8.5, 3.78, MIST, "normal", 8);
        y += 2;
      });
    }
    if (y < 218) {
      lbl("What is in this book");
      [["1", "Your profile", "Six measurements scored against published band data, page 4."],
       ["2", "Where you sit", "A percentile estimate for each measurement, page 5."],
       ["3", "How you land and stop", "The two things only a Physical Performance Testing Session can measure, page 7."],
       ["4", "Your week", "Four weeks of it, colour-coded to the marker that needs it, page 8."],
       ["5", "The sessions", "Three exercises each. Exactly what to do, and in what order."]
      ].forEach(function (r) {
        if (y > LIMIT - 12) return;
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.4); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
        doc.text(r[0], M, y + 1.2);
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.8); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(r[1], M + 7.4, y + 1.2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(r[2], M + 44, y + 1.2);
        y += 6.2;
      });
      y += 2;
    }
    foot();

    /* ══ PAGE 3 — DIAGNOSIS ══ */
    newPage(); y = M + 8;
    kick("Player profile   \u00b7   " + FN + "   \u00b7   " + p.band + "   \u00b7   " + p.bandName);
    h1(p.head, 19);
    y += 2.48; rule(ACCENT, 34);

    lbl("What we read from your answers");
    wrap(p.body, CW, 10.6, 4.72, BODY);
    lbl("What it's costing you");
    y += 0.93
    wrap(p.cost, CW, 12.4, 5.28, TEXT, "bold");
    y += 1.86
    lbl("What a questionnaire cannot tell you");
    wrap(p.cant, CW, 10.6, 4.72, BODY);

    y += 6.20
    var nb = doc.splitTextToSize("Everything on this page is a prediction, not a measurement. It is built from what you told us \u2014 your age band, your position, your answers. The only way to know where you actually sit is to time you.", CW - 12);
    card(8.4 + nb.length * 3.85, ACCENT);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.1); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    nb.forEach(function (l, i) { doc.text(l, M + 6.4, y + 5.6 + i * 3.85); });
    y += 10.6 + nb.length * 3.85;

    if (y < LIMIT - 52) {
      lbl("What you told us");
      var rows = [
        ["Age band", p.band + " \u2014 " + p.bandName],
        ["Level", p.level || "\u2014"],
        ["Position", p.posName],
        ["Timed before", (p.nums && p.nums.length) ? p.nums.length + " markers recorded" : (p.timed || "\u2014")],
        ["Match day", (p.matchLabel || "\u2014") + (p.kickOff ? "  \u00b7  " + p.kickOff : "")],
        ["Club training", p.trainLabel || "\u2014"]
      ];
      rows.forEach(function (r) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(String(r[0]).toUpperCase(), M, y + 2.2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8.6); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(String(r[1]), M + 42, y + 2.2);
        y += 11.78
        doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.12); doc.line(M, y - 1.4, W - M, y - 1.4);
      });
    }
    if (y < 218) {
      lbl("Before the first session");
      [["Film two of the three drills.", "Phone propped against a bag, side-on, whole body in frame. You cannot correct a knee you cannot see."],
       ["Put the sessions in the diary now.", "Two fixed days beat two planned ones. They are on page 8 with the rest of your week."],
       ["Book the retest before you start.", "Six weeks out, in the diary, paid or promised. A retest nobody booked does not happen."]
      ].forEach(function (r) {
        if (y > LIMIT - 10) return;
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.8); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text("\u2014  " + r[0], M, y); y += 6.35
        wrap(r[1], CW - 8, 7.4, 3.3, MIST, "normal", 7);
        y += 2.79
      });
    }
    foot();

    /* ══ PAGE 2 — ATHLETE PROFILE ══ */
    newPage();
    var NUMS = (p.nums || []), N = window.M2FTNORMS || null;
    kick("The Muthi Athlete Profile   \u00b7   " + p.band + "   \u00b7   " + (p.sex === "F" ? "girls" : "boys"));
    h1("The Muthi Athlete Profile", 19);
    y += 1.86; rule(ACCENT, 30);
    wrap("Six measured, four coached. Every number you gave us fills one of six measurements, and those six resolve into four colour-coded markers. Where a published band exists you are scored against it; where one doesn't, that measurement becomes your own baseline and fills in as you retest.", CW, 8.2, 3.66, MIST);
    y += 4.65

    var PR = N ? N.profile(p.sex, p.band, NUMS) : null;

    if (PR) {
      var nAx = PR.axes.length, R = 24.5, cx = W / 2, cy = y + 38;
      var pxy = function (i, f) { var ang = -Math.PI / 2 + i * 2 * Math.PI / nAx; return [cx + Math.cos(ang) * R * f, cy + Math.sin(ang) * R * f]; };

      doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.18);
      [0.25, 0.5, 0.75, 1].forEach(function (f) {
        for (var i = 0; i < nAx; i++) { var a1 = pxy(i, f), b1 = pxy((i + 1) % nAx, f); doc.line(a1[0], a1[1], b1[0], b1[1]); }
      });

      var pts = [];
      PR.axes.forEach(function (ax, i) {
        var e1 = pxy(i, 1); doc.line(cx, cy, e1[0], e1[1]);
        var f2 = ax.score == null ? 0.3 : Math.max(0.05, Math.min(1, ax.score / 100));
        pts.push(pxy(i, f2));
      });

      doc.setFillColor(20, 33, 56);
      for (var q = 0; q < nAx; q++) { var A = pts[q], B = pts[(q + 1) % nAx]; doc.triangle(cx, cy, A[0], A[1], B[0], B[1], "F"); }
      doc.setDrawColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.setLineWidth(0.4);
      for (var q2 = 0; q2 < nAx; q2++) { var A2 = pts[q2], B2 = pts[(q2 + 1) % nAx]; doc.line(A2[0], A2[1], B2[0], B2[1]); }

      PR.axes.forEach(function (ax, i) {
        var c2 = L.C[ax.marker].hex, q3 = pts[i];
        doc.setFillColor(c2[0], c2[1], c2[2]); doc.circle(q3[0], q3[1], 1.15, "F");
        var lp = pxy(i, 1.34);
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.0);
        doc.setTextColor(ax.score == null ? MIST[0] : TEXT[0], ax.score == null ? MIST[1] : TEXT[1], ax.score == null ? MIST[2] : TEXT[2]);
        doc.text(ax.short, lp[0], lp[1] + 0.6, { align: "center" });
      });
      y = cy + R * 1.34 + 6;

      /* marker key — the four colours the radar dots use, one line */
      var KEY = [["SPEED","blue","10m + 30m"],["POWER","yellow","the two jumps"],["AGILITY","red","turn + braking"],["ENGINE","green","repeat sprint"]];
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.6); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("THE FOUR MARKERS", M, y + 1.4);
      var kx0 = M + 30;
      KEY.forEach(function (k) {
        var ck = L.C[k[0]].hex;
        doc.setFillColor(ck[0], ck[1], ck[2]); doc.rect(kx0, y - 0.2, 1.3, 3.0, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.1); doc.setTextColor(ck[0], ck[1], ck[2]);
        doc.text(k[0], kx0 + 3.2, y + 1.9);
        var w1 = doc.getTextWidth(k[0]);
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.8); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(k[2], kx0 + 3.2 + w1 + 2.0, y + 1.9);
        kx0 += 3.2 + w1 + 2.0 + doc.getTextWidth(k[2]) + 6.5;
      });
      y += 9.92


      /* limiter readout replaces the averaged index */
      var scoredA = PR.axes.filter(function (a) { return a.score != null; });
      var rank = scoredA.slice().sort(function (a, b) { return a.score - b.score; }).slice(0, 2);
      if (rank.length) {
        var chipW = (CW - 5) / Math.max(2, rank.length), ch = 16.4;
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text("YOUR TWO LIMITERS", M, y); y += 6.51
        rank.forEach(function (ax, i) {
          var x0 = M + i * (chipW + 5), c = L.C[ax.marker].hex;
          doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(x0, y, chipW, ch, "F");
          doc.setFillColor(c[0], c[1], c[2]); doc.rect(x0, y, 1.6, ch, "F");
          doc.setFont("helvetica", "bold"); doc.setFontSize(10.2); doc.setTextColor(c[0], c[1], c[2]);
          doc.text(ax.name.toUpperCase(), x0 + 5, y + 6.6);
          doc.setFont("helvetica", "normal"); doc.setFontSize(7.0); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
          doc.text(Math.round(ax.score) + "/100 for age \u00b7 " + (ax.prov === "guide" ? "guide reference" : "published band"), x0 + 5, y + 11.2);
          doc.text("Priority for the next block.", x0 + 5, y + 14.6);
        });
        y += ch + 4.6;
      }

      lbl("Measurement by measurement");
      PR.axes.forEach(function (ax) {
        if (y > LIMIT - 4) return;
        var c3 = L.C[ax.marker].hex;
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(ax.name.toUpperCase(), M, y + 2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(ax.value ? String(ax.value) : "\u2014", M + 32, y + 2);
        var bx = M + 58, bw = 62;
        bar(bx, bw, ax.score == null ? 0 : ax.score / 100, c3);
        if (ax.score != null) {
          doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(c3[0], c3[1], c3[2]);
          doc.text(String(Math.round(ax.score)) + "/100", bx + bw + 4, y + 2.2);
        }
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.1); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(ax.note || (ax.score == null ? "your own baseline" : ""), M + 32, y + 5.2);
        y += 11.47
      });
    }

    if (y < LIMIT - 8) {
      y += 2.33
      wrap("How the score works. Acceleration is your 10m split, speed your 30m time \u2014 kept apart because the first three steps are a force problem and the last ten metres a velocity problem. Power uses the jump means, conditioning published means from 15 up. Deceleration is a guide against an adult reference, not a youth norm. Agility, and acceleration where no published band exists, stay your own baseline until you have tested twice. Every score is out of 100 \u2014 higher is better.", CW, 7.0, 3.08, MIST);
    }
    foot();

    /* ══ PAGE 5 — WHERE YOU SIT ══ */
    newPage();
    kick("Where you sit   \u00b7   " + p.band + "   \u00b7   " + (p.sex === "F" ? "girls" : "boys"));
    h1("At " + p.band + ", this is roughly where you rank.", 17);
    y += 1.86; rule(ACCENT, 30);
    wrap("One row per measurement. The band typical is the published average for players your age \u2014 the middle of the spread, not a pass mark. Half of every age group sits above it and half below, so being under it is normal and being over it is not a guarantee of anything. If you gave us a number, your own sits beside it; if not, the typical is the number to beat when we test you.", CW, 8.0, 3.57, MIST);
    y += 5.42

    var TYP = {}, SX = (p.sex === "F") ? "F" : "M";
    if (N) {
      var FT0 = ((N.FIELDS[p.band] || {}).test) || "m30";
      if (N.S10[SX] && N.S10[SX][p.band]) TYP.acc = N.S10[SX][p.band].toFixed(2) + " s";
      if (N.averageTime(FT0, p.sex, p.band)) TYP.speed = N.averageTime(FT0, p.sex, p.band) + " s";
      if (N.CMJ[SX] && N.CMJ[SX][p.band]) TYP.power = N.CMJ[SX][p.band].toFixed(0) + " cm";
      if (N.REF && N.REF.eng && N.REF.eng[p.band]) TYP.eng = N.REF.eng[p.band].v;
      if (N.DECEL && N.DECEL[p.band]) TYP.dec = N.DECEL[p.band].mean.toFixed(2) + " m";
    }

    var AXS = PR ? PR.axes : [], ahead = 0, even = 0, behind = 0, unknown = 0;
    AXS.forEach(function (a) {
      if (a.score == null) { unknown++; return; }
      if (a.score >= 62) ahead++; else if (a.score < 38) behind++; else even++;
    });

    var line1 = AXS.length
      ? (unknown === AXS.length
          ? "You haven't given us any numbers yet \u2014 so here is what the band average looks like, and what to aim at in the Physical Performance Testing Session."
          : "Against the published figures for " + p.band + ", you sit ahead of the band average in " + ahead + " of the six measurements, level with it on " + even + ", and behind on " + behind + ". " + (behind ? "The ones behind are where the next block earns its money." : "Nothing here is a limitation \u2014 it just tells us what to protect."))
      : "";

    doc.setFont("helvetica", "normal"); doc.setFontSize(8.2);
    var l1 = doc.splitTextToSize(line1, CW - 12);
    card(7.6 + l1.length * 3.75, ACCENT);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.2); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    l1.forEach(function (l, i) { doc.text(l, M + 6.4, y + 5.4 + i * 3.75); });
    y += 9.6 + l1.length * 3.75;

    var hasNums = unknown < AXS.length;
    var C1 = M, C2 = M + (hasNums ? 74 : 96), C3 = M + (hasNums ? 108 : 132), C4 = M + 140;

    /* header row — one label per column, and each column earns its space */
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.5); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
    doc.text("MEASUREMENT", C1, y + 2.4);
    doc.text(hasNums ? "YOU" : "BAND TYPICAL", C2, y + 2.4);
    doc.text(hasNums ? "BAND TYPICAL" : "WHAT WE HAVE", C3, y + 2.4);
    if (hasNums) doc.text("SCORE /100", C4, y + 2.4);
    y += 5.27
    doc.setDrawColor(60, 68, 82); doc.setLineWidth(0.22); doc.line(M, y, W - M, y);
    y += 7.13

    AXS.forEach(function (a) {
      var c5 = L.C[a.marker].hex;
      doc.setFillColor(c5[0], c5[1], c5[2]); doc.rect(M, y - 2.0, 1.5, 4.6, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.0); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(a.name.toUpperCase(), C1 + 4, y + 1.0);

      if (hasNums) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.0);
        doc.setTextColor(c5[0], c5[1], c5[2]);
        doc.text(a.value ? String(a.value) : "\u2014", C2, y + 1.0);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(TYP[a.k] ? TYP[a.k] : "no standard", C3, y + 1.0);
        var bx3 = C4, bw3 = 38;
        bar(bx3, bw3, a.score == null ? 0 : a.score / 100, c5);
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.0); doc.setTextColor(c5[0], c5[1], c5[2]);
        doc.text(a.score == null ? "\u2014" : (Math.round(a.score) + "/100"), bx3 + bw3 + 2, y + 1.2);
      } else {
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(TYP[a.k] ? TYP[a.k] : "no published standard", C2, y + 1.0);
        doc.setFontSize(7.2); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        var hasStd = TYP[a.k] ? true : false;
        doc.text(hasStd ? "published average \u2014 fair to compare" : "no youth standard exists \u2014 we set yours on the day", C3, y + 1.0);
      }
      y += 10.85
      doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.1); doc.line(M, y - 2.6, W - M, y - 2.6);
    });

    y += 3.10
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.4);
    var dis = doc.splitTextToSize("How the position is worked out. The published figures are band averages, not percentile tables, so we convert your number into a position by assuming a spread around that average \u2014 15% for the jumps, 6% for the 10m split, 18% for the engine \u2014 and we say so rather than hiding it. Most published data comes from academy players; a grassroots player will usually sit below an academy average. Nothing on this page is a judgement of you.", CW - 11);
    card(7.4 + dis.length * 3.53, [255,201,60]);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.1); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
    dis.forEach(function (l, i) { doc.text(l, M + 5.8, y + 5.2 + i * 3.53); });
    y += 9 + dis.length * 3.53;

    if (y < 214) {
      lbl("Making the retest fair");
      [["Same surface, same shoes.", "A 30m on grass in trainers and a 30m on a 4G pitch in boots are not the same test."],
       ["Same time of day, same warm-up.", "Late afternoon is when most players are at their best. Do not retest at 8am after a match."],
       ["Best of three, always.", "One sprint is a rumour. Three is a number."],
       ["Never the day after a match.", "Forty-eight hours clear, minimum. Tired legs is the most common reason a retest looks like a decline."],
       ["Same person counting.", "If Marco timed you the first time, Marco times you the second. A different hand on the stopwatch is a different test."],
       ["Log it the same day, not the same week.", "Memory edits itself towards the story you want. Write the number down on the day."]
      ].forEach(function (r) {
        if (y > LIMIT - 10) return;
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.0); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text("\u2014  " + r[0], M, y); y += 6.82
        wrap(r[1], CW - 8, 7.9, 3.5, MIST, "normal", 7);
        y += 3.41
      });
      y += 3.10
    }
    foot();

    /* ══ PAGE 6 — THE SIX AXES ══ */
    newPage();
    kick("What we measure");
    h1("Six measurements. Nothing decorative.", 17);
    y += 1.86; rule(ACCENT, 30);
    var bandLines = doc.splitTextToSize("Your band (" + p.band + "): " + p.battery, CW - 12);
    var bh = 8.6 + bandLines.length * 3.75;
    card(bh, ACCENT);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.4); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
    doc.text("YOUR AGE BAND BATTERY", M + 6.4, y + 5.2);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.9); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    bandLines.forEach(function (l, i) { doc.text(l, M + 6.4, y + 9.4 + i * 3.75); });
    y += bh + 5;
    wrap("What we don't chase yet: " + p.dont, CW, 8.4, 3.72, MIST, "italic");
    y += 7.75

    var AX = [
      ["01","ACCELERATION","The first three steps","Your 10m split from a standing start \u2014 the part of speed that wins a loose ball and breaks a press.","Gone in two steps. First to the ball.","Beaten to everything short.","SPEED"],
      ["02","SPEED","Top speed, held","30m time \u2014 how fast you actually get, and whether you can hold it to the line.","Still pulling away at 30m.","Caught from behind.","SPEED"],
      ["03","POWER","Force in half a second","Jump height off two feet \u2014 duels, headers, striking, the first step out of a turn.","Holds ground. Doesn't get moved off it.","Bounced in challenges, beaten in the air.","POWER"],
      ["04","AGILITY","Turning on a pattern","Planned 5-0-5 and reactive cuts, both sides \u2014 how fast you plant, turn and go again.","Gone before the defender sets his feet.","Beats a man, then needs two touches.","AGILITY"],
      ["05","DECELERATION","The stop before the turn","Sprint to a dead stop over a measured distance. The braking half of every cut, and where knees get hurt.","Stops in a short, controlled window.","Brakes late, brakes long, lands heavy.","AGILITY"],
      ["06","CONDITIONING","Repeat, not endure","30-15 IFT or Yo-Yo, plus repeat-sprint drop-off from 15 up.","Twentieth minute looks like the first.","Fine for an hour, invisible for thirty.","ENGINE"]
    ];
    AX.forEach(function (a) {
      if (y > LIMIT - 9) return;
      var c = L.C[a[6]].hex;
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(c[0], c[1], c[2]);
      doc.text(a[0], M, y + 3.0);
      doc.setFontSize(9.8); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(a[1], M + 8, y + 3.0);
      var nmW = doc.getTextWidth(a[1]);
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.0); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("\u00b7  " + a[2].toUpperCase(), M + 8 + nmW + 1.6, y + 2.9);
      y += 11.47
      wrap(a[3], CW - 8, 8.4, 3.29, BODY, "normal", 8);
      y += 1.08
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(c[0], c[1], c[2]); doc.text("\u2022", M + 8, y);
      wrap(a[4], CW - 13, 8.2, 3.19, [198, 208, 221], "normal", 12);
      doc.setTextColor(c[0], c[1], c[2]); doc.text("\u2022", M + 8, y);
      wrap(a[5], CW - 13, 8.2, 3.19, [198, 208, 221], "normal", 12);
      y += 4.96
    });
    foot();

    /* ══ THE PROTOCOLS — how each test runs ══ */
    /* page printed in the PDF for the athlete to retest themselves, with the
       beep timer doing the calling. Not on the site. */
    var PSX = p.sex === "F" ? "F" : "M";
    var p10 = (N && N.S10 && N.S10[PSX]) ? N.S10[PSX][p.band] : null;
    var pJ = (N && N.judge) ? N.judge("m30", PSX, p.band, 99) : null;
    var pCMJ = (N && N.CMJ && N.CMJ[PSX]) ? N.CMJ[PSX][p.band] : null;
    var pDEC = (N && N.DECEL && N.DECEL[p.band]) ? N.DECEL[p.band] : { approach: 20, mean: 7.93 };
    var pENG = (N && N.REF && N.REF.eng) ? N.REF.eng[p.band] : null;

    var PROC = [
      { n: "01", name: "ACCELERATION", sub: "the 10 m split", col: "SPEED",
        is: "The first ten metres of a sprint, timed from a standing start to the 10 m line.",
        meas: "How fast you get moving \u2014 the first three steps. It is a force problem: how hard and how quickly you push the ground away, and the part of speed that answers training first.",
        how: ["Stand still, front foot on the start line, back foot behind it. No rocking and no rolling start.",
              "Phone side-on, five metres back, whole body in frame. Open m2ftperformance.com/beep, pick Random cuts and start it \u2014 the beep is your cue, so you cannot anticipate it.",
              "On the beep, sprint flat out through the 10 m line and keep going to 20 m. Do not ease down at the line.",
              "Three attempts, two minutes apart. Best run counts."],
        rec: "Gate time to 0.01 s. From video, count the frames from the first one you move to the one your torso crosses the line (60 fps = 0.017 s a frame). Write the best split.",
        mean: p10 ? "Band average 10 m for " + p.band + ": " + p10.toFixed(2) + " s. Under it is ahead of the group. Over it, and the first steps are the first thing the programme works on."
                   : "There is no published girls' standard for this band \u2014 your own first number is the baseline to beat." },

      { n: "02", name: "SPEED", sub: "the 30 m sprint", col: "SPEED",
        is: "One sprint from the start line to a gate at 30 m. Gates at 10, 20 and 30 read all three splits from the same run.",
        meas: "Top speed and whether you can hold it to the line \u2014 the speed that keeps you gone once you are past your man.",
        how: ["Same start as the 10 m: still, front foot on the line, no rocking.",
              "Sprint through the 30 m gate and hold it a full stride past it.",
              "Three attempts, two minutes apart. Best counts. Same surface and same shoes every time."],
        rec: "Gate time to 0.01 s. Log the 10 m, 20 m and 30 m splits from the same run and note the surface \u2014 a time on grass and a time on a 3G pitch do not compare.",
        mean: pJ ? "Academy level at " + pJ.t.acad.toFixed(2) + " s or faster \u00b7 good club to " + pJ.t.dev.toFixed(2) + " s \u00b7 band average " + N.averageTime("m30", PSX, p.band) + " s. Above that is developing \u2014 the band where coaching changes the number most."
                 : "No published standard for this band \u2014 your own first number is the baseline." },

      { n: "03", name: "POWER", sub: "the countermovement jump", col: "POWER",
        is: "A jump from standing: a quick dip, then straight up off two feet, landing on the same spot.",
        meas: "Force in half a second \u2014 the jump height behind duels, headers and the first step out of a turn.",
        how: ["Stand tall, hands on hips, feet shoulder-width. Dip to about a quarter squat in one smooth movement.",
              "Jump as high as you can, straight up. Land softly on both feet, in the same spot.",
              "Three trials, about thirty seconds apart. Best counts."],
        rec: "The jump sensor reads the height to the centimetre. Without one: chalk the wall at fingertip reach, jump and touch the highest point you can, subtract the reach \u2014 or film at 240 fps and count the frames off the ground.",
        mean: pCMJ ? "Band mean jump height for " + p.band + ": " + pCMJ.toFixed(0) + " cm. At or above it is a strength. Below it, jump height is the quickest marker to move in six weeks."
                   : "No published girls' youth norm for this band \u2014 your own first number is the baseline." },

      { n: "04", name: "AGILITY", sub: "the 5-0-5, both directions", col: "AGILITY",
        is: "Sprint through a gate, get a foot on a line five metres past it, turn and sprint back through the same gate. The clock runs gate to gate: 5 m out, 5 m back.",
        meas: "How fast you plant, turn and go again \u2014 each side on its own. It is a skill: the plant foot, the hip drop, the first step back out.",
        how: ["Two gates. The turn line sits five metres past the first gate; start fifteen metres back from it and build to top speed.",
              "Sprint through the gate to the line, plant on the outside foot, turn and come back through the gate.",
              "Go both ways: turn off the left foot, then off the right. Three each, two minutes apart."],
        rec: "Gate-to-gate time to 0.01 s. Write both sides down, not just the faster one \u2014 the gap between them is the finding.",
        mean: "There is no published youth standard for the 5-0-5 that we would put our name to \u2014 your first test sets your baseline. Retest it the same way; what matters is the change. If one side is consistently slower, that side is what the programme works on." },

      { n: "05", name: "DECELERATION", sub: "the sprint to stop", col: "DECEL",
        is: "A full-speed run through a gate, then a dead stop. A tape measure does the timing: the distance from the gate line to your back heel.",
        meas: "The braking half of every turn \u2014 how much ground you need to stop. It is the highest-force action of the session, and the one that decides who gets to the ball first.",
        how: ["Run-up: " + pDEC.approach + " m for your band. Sprint maximally through the gate.",
              "Brake to a standstill \u2014 no step past, no turning off. Stick it.",
              "Three trials, two minutes apart. Same shoes, same surface."],
        rec: "Tape from the gate line to the back heel, to the nearest 5 cm. Shortest of the three counts.",
        mean: "Adult reference for a " + pDEC.approach + " m run-up: " + pDEC.mean.toFixed(2) + " m \u2014 guide only. Shorter is better: the shorter your stop, the later you can arrive." },

      { n: "06", name: "CONDITIONING", sub: "the Yo-Yo IR1 on the beep timer", col: "ENGINE",
        is: "The beep timer's test mode: repeated 2 \u00d7 20 m shuttles on the beep, ten seconds of jog recovery between them, speed climbing from 10 km/h to 19 km/h across 91 shuttles.",
        meas: "Repeat, not endure: the level at which your engine still matches the beep \u2014 how your twentieth minute looks next to your first.",
        how: ["Two lines 20 m apart, a cone 5 m behind the start line. Phone on the middle line, sound on: m2ftperformance.com/beep, Yo-Yo IR1 mode.",
              "On the go ping, run to the far line. On the turn beep, turn and come back. On the back beep, jog to the 5 m cone and back inside the ten-second recovery.",
              "Two consecutive misses and you are out \u2014 the last shuttle you complete is the score. Older groups: the 30\u201315 intermittent mode on the same page, 30 s on and 15 s off."],
        rec: "The screen counts the metres as you run \u2014 write the total on the last shuttle you complete, with the shuttle number. Every completed shuttle is 40 m.",
        mean: pENG ? "Published mean for " + p.band + ": " + pENG.v + ". Above it is ahead of the group; below it, the engine is the marker the programme builds first."
                   : "No published mean for this band \u2014 your own first number is the baseline." }
    ];

    function pfield(label, txt, c, steps) {
      var TX = M + 33, TW = CW - 33;
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.8); doc.setTextColor(c[0], c[1], c[2]);
      doc.splitTextToSize(label, 27.5).forEach(function (l, li) { doc.text(l, M + 2, y + li * 3.1); });
      if (steps) {
        txt.forEach(function (st, i) {
          doc.setFont("helvetica", "bold"); doc.setFontSize(8.8); doc.setTextColor(c[0], c[1], c[2]);
          doc.text((i + 1) + ".", TX, y);
          doc.setFont("helvetica", "normal"); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
          doc.splitTextToSize(st, TW - 5.4).forEach(function (l) { doc.text(l, TX + 5.4, y); y += 3.72; });
          y += 1.2;
        });
      } else {
        doc.setFont("helvetica", "normal"); doc.setFontSize(8.8); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.splitTextToSize(txt, TW).forEach(function (l) { doc.text(l, TX, y); y += 3.72; });
      }
      y += 3.1;
    }
    function protoBlock(t) {
      var c = (L.C[t.col] && L.C[t.col].hex) || [167, 139, 250];
      doc.setFillColor(c[0], c[1], c[2]); doc.rect(M, y - 3.3, 1.6, 6.2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.0); doc.setTextColor(c[0], c[1], c[2]);
      doc.text(t.n, M + 4.8, y);
      doc.setFontSize(13.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(t.name, M + 12.6, y);
      var nw = doc.getTextWidth(t.name);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.8); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("\u00b7  " + t.sub, M + 12.6 + nw + 1.8, y);
      y += 6.6;
      pfield("WHAT IT IS", t.is, c);
      pfield("WHAT IT MEASURES", t.meas, c);
      pfield("HOW TO RUN IT", t.how, c, true);
      pfield("HOW TO RECORD IT", t.rec, c);
      pfield("WHAT YOUR RESULT MEANS", t.mean, c);
      y += 5.5;
    }
    var PROTO_INTRO = "What each test is, what it measures, how to run it on your own \u2014 the beep timer does the calling where there is one \u2014 how to record it, and what the number means for your band. Numbers only compare when the test runs the same way twice: same surface, same shoes, same distance, same rest.";

    newPage();
    kick("The protocols   \u00b7   how each test runs");
    h1("Run it the same way every time.", 17);
    y += 1.2; rule(ACCENT, 30);
    wrap(PROTO_INTRO, CW, 8.1, 3.62, MIST);
    y += 3.4;
    protoBlock(PROC[0]); protoBlock(PROC[1]);
    foot();

    newPage();
    kick("The protocols   \u00b7   how each test runs   \u00b7   continued");
    h1("The protocols, continued.", 14);
    y += 1.0; rule(ACCENT, 24);
    protoBlock(PROC[2]); protoBlock(PROC[3]);
    foot();

    newPage();
    kick("The protocols   \u00b7   how each test runs   \u00b7   continued");
    h1("The protocols, continued.", 14);
    y += 1.0; rule(ACCENT, 24);
    protoBlock(PROC[4]); protoBlock(PROC[5]);
    y += 0.6;
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
    doc.textWithLink("The beep timer, free, no app \u2014 m2ftperformance.com/beep", M, y, { url: BEEP });
    y += 5;
    foot();

    /* ══ PAGE 4 — SCREEN + BRAKING ══ */
    newPage();
    kick("Two things no questionnaire reaches");
    h1("How you land. How you stop.", 17);
    y += 1.2; rule([229,72,77], 30);
    wrap("These two are why the Physical Performance Testing Session exists. Neither can be guessed from an answer, both predict what happens to a player over a season, and both are trainable from the first session.", CW, 8.3, 3.71, MIST);
    y += 4;

    var SCR = p.screen || null;
    lbl("Landing screen \u2014 the drop jump");
    if (SCR && SCR.less != null && String(SCR.less).trim() !== "") {
      var lessV = parseFloat(String(SCR.less).replace(",", "."));
      var bandLab = !isFinite(lessV) ? "recorded" :
        (lessV < 4 ? "Excellent" : lessV <= 5 ? "Good" : lessV <= 6 ? "Moderate" : "Poor");
      card(15, [229,72,77]);
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.9); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("YOUR SCORE", M + 6.4, y + 5.6);
      doc.setFontSize(17.0); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(String(SCR.less), M + 6.4, y + 13.2);
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.3); doc.setTextColor([229,72,77][0], [229,72,77][1], [229,72,77][2]);
      doc.text(bandLab.toUpperCase(), M + 30, y + 7.4);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
      doc.text("Padua scale \u00b7 under 4 excellent \u00b7 4\u20135 good \u00b7 5\u20136 moderate \u00b7 over 6 poor", M + 30, y + 11.4);
      doc.text("5 or more is the common flag to work on \u2014 a pattern to coach, not a verdict.", M + 30, y + 14.6);
      y += 18;
      if (SCR.faults && SCR.faults.length) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text("WHAT WE'D COACH FIRST", M, y); y += 4.4;
        SCR.faults.forEach(function (f) {
          if (y > LIMIT - 8) return;
          doc.setFillColor([229,72,77][0], [229,72,77][1], [229,72,77][2]);
          doc.circle(M + 1.2, y - 1.1, 0.85, "F");
          wrap(f, CW - 6, 8.6, 3.78, BODY, "normal", 5);
          y += 0.8;
        });
      }
    } else {
      card(19, [229,72,77]);
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.9); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
      doc.text("Not measured yet \u2014 and it is the first thing we do on the day.", M + 6.4, y + 7.2);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.3); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("Stand on a 30cm box, jump forward half your height, land on both feet, then jump", M + 6.4, y + 11.8);
      doc.text("straight up. Three trials, filmed side-on. Count the errors.", M + 6.4, y + 15.2);
      y += 22;
    }
    y += 2;

    lbl("The timers and protocols you need");
    var PROTO = [
      ["The beep timer \u2014 free, no app", "m2ftperformance.com/beep", BEEP,
       "Random cuts, Yo-Yo IR1, 15-15 repeat sprints and 30-15 intermittent. Works offline once loaded."],
      ["Testing Session \u2014 what happens", "m2ftperformance.com/testing-day", "https://m2ftperformance.com/testing-day",
       "The full battery, station by station, and how to prepare the week before."],
      ["Book the retest", "m2ftperformance.com/#contact", "https://m2ftperformance.com/#contact",
       "Week five or six. Same battery, same surface, same time of day if you can manage it."]
    ];
    PROTO.forEach(function (r) {
      if (y > LIMIT - 20) return;
      doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(M, y, CW, 13.4, "F");
      doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.rect(M, y, 1.6, 13.4, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(r[0], M + 5.2, y + 5.0);
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.9); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.textWithLink(r[1], M + 5.2, y + 9.4, { url: r[2] });
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.1); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(doc.splitTextToSize(r[3], CW - 62)[0] || "", M + 56, y + 5.4);
      y += 14.6;
    });
    y += 2.4;

    lbl("Filming a test on your own");
    wrap("Phone on a bag or a wall, side-on, five metres back, whole body and both feet in frame from the first step. Frame it before you sprint, not after. Three attempts, keep the best, and check the footage straight away \u2014 a foot out of frame is a wasted attempt.", CW, 7.6, 3.4, BODY);
    y += 2.4;

    lbl("Braking \u2014 the sprint to stop");
    var DEC = (N && N.DECEL && N.DECEL[p.band]) ? N.DECEL[p.band] : { approach: 20, mean: 7.93 };
    var decV = (NUMS.filter(function (q) { return q.k === "decel"; })[0] || {}).value;
    card(16, [229,72,77]);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.3); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
    doc.text("PROTOCOL FOR YOUR BAND", M + 6.4, y + 5.4);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.9); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    doc.text("Sprint maximally through the gate, brake to a standstill. Measure gate to heel.", M + 6.4, y + 9.6);
    doc.text("Three trials, two minutes apart, shortest counts. " + DEC.approach + "m approach for your band.", M + 6.4, y + 13);
    y += 19;

    if (decV) {
      var dv = parseFloat(String(decV).replace(",", "."));
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.7); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text("You: " + decV + " m", M, y + 2);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("Adult reference " + DEC.mean.toFixed(2) + " m \u00b7 shorter is better \u00b7 guide only", M + 40, y + 2);
      y += 7;
    } else {
      doc.setFont("helvetica", "italic"); doc.setFontSize(7.5); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("Not measured yet. Adult reference for this distance is " + DEC.mean.toFixed(2) + " m \u2014 recorded as a guide.", M, y + 2);
      y += 7;
    }

    if (y < LIMIT - 34) {
      lbl("Why these two, and not just more sprinting");
      wrap("Braking generates the highest forces of the day \u2014 up to six times body weight in under fifty milliseconds \u2014 and it happens more often than hard acceleration in a match. A player can post a quick 5-0-5 and still brake badly, because the turn only shows the outcome. The landing screen catches the other half: knees collapsing inward, stiff ankles, a trunk that folds. Both are patterns, both are coachable, and neither is a label on a child.", CW, 8.1, 3.67, BODY);
    }
    /* fill the lower half with the fault reference \u2014 the page was half empty */
    if (y < LIMIT - 50) {
      y += 4;
      lbl("The three faults that cost the most");
      [["Knees drop inward", "The knee absorbs the landing instead of the hip. It is the pattern most linked to ACL risk \u2014 and the most coachable.", "Lateral bound, stick and hold."],
       ["Heels lift, stiff ankles", "Force travels through tendon instead of muscle. Shows up as shin pain, heavy landings and a slower first step after it.", "Pogo hops, tall and quiet."],
       ["Trunk folds forward", "The stop becomes a collapse. Braking distance grows and the turn gets slower the harder you arrive.", "Sprint to stop, chest up for two counts."]
      ].forEach(function (f, fi) {
        if (y > LIMIT - 24) return;
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(229, 72, 77);
        doc.text(f[0], M, y + 2.4);
        y += 5.6;
        wrap(f[1], CW - 4, 8.4, 3.55, BODY);
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.1); doc.setTextColor(63, 191, 106);
        doc.text("FIRST FIX  " + f[2].toUpperCase(), M, y + 1.2);
        y += 5.4;
        if (fi < 2) { y += 1.6; }
      });
    }
    foot();

    /* ══ PAGE 5 — THE WEEK ══ */
    newPage();
    kick("Your next four weeks   \u00b7   colour = the marker");
    h1("Run this week four times.", 18);
    y += 1.2; rule(ACCENT, 30);
    wrap("Built around your match on " + (p.matchLabel || "match day") + ". The colour tells you which marker that session trains. The day is placed so you're fresh for the one that matters \u2014 never a hard sprint the day before a game.", CW, 8.8, 3.93, MIST);
    y += 3.4;

    var keyW = CW / 4;
    L.ORDER.forEach(function (k, i) {
      var c = L.C[k].hex, x = M + i * keyW;
      doc.setFillColor(c[0], c[1], c[2]); doc.rect(x, y, keyW - 2, 8.2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(INK[0], INK[1], INK[2]);
      doc.text(L.C[k].colour.toUpperCase(), x + 2.4, y + 3.6);
      doc.setFontSize(6.7);
      doc.text(L.C[k].name.toUpperCase(), x + 2.4, y + 6.6);
    });
    y += 11.6;

    p.week.forEach(function (d) {
      var rowH = 7.4;
      if (d.kind === "match") {
        doc.setFillColor(238, 245, 252); doc.rect(M, y, CW, rowH, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.1); doc.setTextColor(INK[0], INK[1], INK[2]);
        doc.text(d.dayName.toUpperCase(), M + 3.2, y + 5.2);
        doc.setFontSize(8.3);
        doc.text("MATCH DAY" + (p.kickOff ? "  \u00b7  " + p.kickOff : ""), M + 28, y + 5.2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.3); doc.setTextColor(60, 72, 90);
        doc.text("No training. Eat, hydrate, play.", W - M - 3.2, y + 5.2, { align: "right" });
      } else if (d.kind === "session") {
        var c = d.s.hex;
        doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(M, y, CW, rowH, "F");
        doc.setFillColor(c[0], c[1], c[2]); doc.rect(M, y, 2.4, rowH, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.1); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(d.dayName.toUpperCase(), M + 4.6, y + 5.2);
        doc.setTextColor(c[0], c[1], c[2]);
        doc.text(d.s.colour.toUpperCase() + " \u00b7 " + L.C[d.s.marker].name.toUpperCase(), M + 28, y + 5.2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(d.s.time + "  \u00b7  " + d.s.dose, W - M - 3.2, y + 5.2, { align: "right" });
      } else if (d.kind === "club") {
        doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.16);
        doc.rect(M, y, CW, rowH);
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.1); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(d.dayName.toUpperCase(), M + 4.6, y + 5.2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
        doc.text("Club training \u2014 it counts as load, we don't add on top", M + 28, y + 5.2);
      } else {
        doc.setFillColor(12, 14, 20); doc.rect(M, y, CW, rowH, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.1); doc.setTextColor(HAIR[0] + 40, HAIR[1] + 46, HAIR[2] + 56);
        doc.text(d.dayName.toUpperCase(), M + 4.6, y + 5.2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
        doc.text("Rest \u2014 or light movement", M + 28, y + 5.2);
      }
      y += rowH + 1.1;
    });

    y += 3.4;
    if (p.dropped && p.dropped.length && y < LIMIT - 20) {
      lbl("What didn't fit \u2014 and that's fine");
      wrap("There wasn't room in your week for: " + p.dropped.map(function (k) { return L.C[k].name; }).join(", ") + ". That's a scheduling answer, not a training one. Two honest sessions beat four crammed ones \u2014 and once your numbers are measured, we know exactly which two to keep.", CW, 8.1, 3.67, MIST);
    }
    /* the four-week instruction — the most important paragraph in the book */
    var fw = doc.splitTextToSize("Repeat the week on the previous page for four weeks running, same days, same order. Change nothing unless something hurts. Then retest in week five or six \u2014 the same battery, the same way \u2014 and the numbers on page four get a second reading. That comparison is the entire point of testing twice.", CW - 12);
    var fh = 15.5 + fw.length * 3.85;
    if (y + fh < LIMIT) {
      doc.setFillColor(PANEL2[0], PANEL2[1], PANEL2[2]);
      doc.rect(M, y, CW, fh, "F");
      doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.rect(M, y, 2.2, fh, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.9); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text("THE NEXT FOUR WEEKS \u2014 DO THIS, NOT SOMETHING ELSE", M + 6.6, y + 5.6);
      doc.setFont("helvetica", "bold"); doc.setFontSize(11.6); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text("Four weeks of this. Then we measure again.", M + 6.6, y + 11.6);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.9); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
      fw.forEach(function (l, i) { doc.text(l, M + 6.6, y + 16.4 + i * 3.85); });
      y += fh + 4.4;
    }

    /* what actually changes, and when — honest version */
    if (y < LIMIT - 46) {
      lbl("What changes, and roughly when");
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      var ww = doc.splitTextToSize("Structured training produces measurable gains in sprint speed, jump height and strength from as little as four weeks \u2014 the six-week retest window is chosen so those changes have time to show clearly rather than sit inside the noise of the test. Your own numbers matter more than any average here, which is why the retest is the date that counts.", CW);
      ww.forEach(function (l, i) { doc.text(l, M, y + i * 3.64); });
      y += ww.length * 3.64 + 3.2;
      [["Weeks 1\u20132", "Coordination first. The drill gets tidier before the stopwatch moves \u2014 that is normal, not a plateau."],
       ["Weeks 3\u20134", "The first real numbers. Most players feel this before they can measure it."],
       ["Weeks 5\u20136", "Retest window. Two to three per cent is a real change on these tests; anything less is usually the test moving, not you."]
      ].forEach(function (r) {
        if (y > LIMIT - 8) return;
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.4); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
        doc.text(r[0], M, y); y += 3.9;
        wrap(r[1], CW - 6, 7.6, 3.3, MIST, "normal", 6);
        y += 1.6;
      });
    }
    foot();

    /* ══ PAGE 6 — SESSIONS + NEXT ══ */
    newPage();
    kick("The sessions themselves");
    h1("Exactly what " + FN + " does.", 17);
    y += 1.2; rule(ACCENT, 30);
    y += 1;

    p.plan.forEach(function (s, si) {
      if (si > 0) { foot(); newPage(); kick("The sessions themselves"); h1("Your Key 3 Exercises, continued.", 15); y += 1.2; rule(ACCENT, 26); y += 1; }
      var c = s.hex;
      var items = s.items || [{ title: s.title, dose: s.dose, time: s.time, kit: s.kit, steps: s.steps, note: s.bandNote }];
      var inner = CW - 13;
      var hN = 15.5;
      var lines = [];
      items.forEach(function (it) {
        var hasImg0 = !!(p.img && p.img[it.title]);
        var sl = doc.splitTextToSize(it.steps, hasImg0 ? inner - 72 : inner - 4);
        var nl = it.note ? doc.splitTextToSize(it.note, hasImg0 ? inner - 72 : inner - 4) : [];
        var hasImg = !!(p.img && p.img[it.title]);
        var needsLink = /beep/i.test(it.kit + " " + it.steps) ? 2.9 : 0;
        var txtH = 7.4 + sl.length * 3.21;
        var vis = hasImg ? Math.max(txtH, 28.6) : txtH;
        var ih = 8.6 + vis + nl.length * 2.8 + needsLink;
        lines.push({ it: it, sl: sl, nl: nl, img: hasImg, h: ih });
        hN += ih;
      });
      var free = (LIMIT + 26) - y;
      if (hN < free - 30) y += Math.min(20, (free - hN) / 3);
      doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]);
      doc.rect(M, y, CW, hN, "F");
      doc.setFillColor(c[0], c[1], c[2]); doc.rect(M, y, 2, hN, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.7); doc.setTextColor(c[0], c[1], c[2]);
      doc.text(s.dayName.toUpperCase() + "  \u00b7  " + L.C[s.marker].name.toUpperCase() + "  \u00b7  YOUR KEY 3 EXERCISES", M + 5.4, y + 5.4);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(items.length + " EXERCISES  \u00b7  ABOUT " + (s.mins || "") + " MIN", W - M - 3.4, y + 5.4, { align: "right" });
      var IMW = 68, IMH = 27.6, IMX = M + CW - IMW - 5.2;
      var yy = y + 11.2;
      lines.forEach(function (L2, i) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(c[0], c[1], c[2]);
        doc.text(String(i + 1), M + 5.6, yy);
        doc.setFontSize(8.6); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(doc.splitTextToSize(L2.it.title, L2.img ? inner - IMW - 12 : inner - 8)[0], M + 10.4, yy);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.1); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text((L2.it.dose + "  \u00b7  " + L2.it.time + "  \u00b7  " + L2.it.kit).toUpperCase(), M + 10.4, yy + 3.4);
        doc.setFontSize(7.6); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        var ty = yy + 7.2;
        L2.sl.forEach(function (l) { doc.text(l, M + 10.4, ty); ty += 3.0; });
        if (L2.img) {
          doc.setFillColor(11, 16, 27); doc.rect(IMX - 1.2, yy - 1.2, IMW + 2.4, IMH + 2.4, "F");
          doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.12);
          doc.rect(IMX - 1.2, yy - 1.2, IMW + 2.4, IMH + 2.4);
          doc.addImage(p.img[L2.it.title], "PNG", IMX, yy, IMW, IMH);
        }
        if (L2.nl.length) {
          doc.setFont("helvetica", "italic"); doc.setFontSize(7.0);
          doc.setTextColor(255, 201, 60);
          L2.nl.forEach(function (l) { doc.text(l, M + 10.4, ty); ty += 2.8; });
        }
        if (/beep/i.test(L2.it.kit + " " + L2.it.steps)) {
          doc.setFont("helvetica", "bold"); doc.setFontSize(7.5);
          doc.setTextColor(77, 141, 255);
          doc.textWithLink("Open the timer \u2192 m2ftperformance.com/beep", M + 10.4, ty, { url: BEEP });
          ty += 2.9;
        }
        yy += L2.h;
      });
      y += hN + 2.6;
      if (s.role && y < LIMIT - 26) {
        doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(M, y, CW, 13.2, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(6.2); doc.setTextColor(c[0], c[1], c[2]);
        doc.text("WHY THIS ONE", M + 4.6, y + 4.2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(doc.splitTextToSize(s.role, CW - 34)[0] || "", M + 26, y + 4.2);
        doc.setFont("helvetica", "bold"); doc.setFontSize(6.0); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text("DATE", M + 4.6, y + 10.2);
        doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.15);
        doc.line(M + 13, y + 10.6, M + 40, y + 10.6);
        doc.text("FELT", M + 44, y + 10.2);
        doc.line(M + 52, y + 10.6, M + 62, y + 10.6);
        doc.text("/10", M + 63.4, y + 10.2);
        doc.text("NOTES", M + 74, y + 10.2);
        doc.line(M + 86, y + 10.6, W - M - 5, y + 10.6);
        y += 15.2;
      }
    });

    if (y < LIMIT - 26) {
      lbl("Rules that hold whatever your week looks like");
      [["No hard sprint the day before a match.", "Sprint and engine work sit at least two days out."],
       ["Club training counts.", "It is real load. We schedule around it."],
       ["Two sessions done beats four planned.", "Miss one? Do the next in order. The order is the programme."],
       ["Pain is not a training variable.", "Anything sharp, tell us and the session changes."]]
      .forEach(function (r) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.9); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text("\u2014  " + r[0], M, y); y += 4;
        wrap(r[1], CW - 6, 8.3, 3.72, MIST, "normal", 6);
        y += 1;
      });
    }
    foot();

    return doc;
  }
  return { build: build };
})();
