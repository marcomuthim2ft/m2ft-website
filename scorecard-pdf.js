/* M2FT Scorecard — colour-coded weekly plan PDF (4 pages, navy)
   Depends on jsPDF UMD (window.jspdf.jsPDF) and scorecard-logic.js.
   v2: larger type scale, fuller pages, footer-anchored pull quotes. */
window.M2FTPDF = (function () {
  var INK = [9,11,16], PANEL = [16,19,26], PANEL2 = [22,27,36];
  var TEXT = [242,245,248], BODY = [214,222,232], MIST = [170,182,198];
  var ACCENT = [127,212,255], HAIR = [42,49,64];
  var LIMIT = 236; var TOT = 5;                 /* anything below this risks the anchored quote */

  function build(p) {
    var L = window.M2FTLogic;
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    var W = 210, H = 297, M = 16, CW = W - M * 2, y = 0;

    function bg() {
      doc.setFillColor(INK[0], INK[1], INK[2]); doc.rect(0, 0, W, H, "F");
      doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.rect(0, 0, W, 2.8, "F");
    }
    function newPage() { doc.addPage(); bg(); y = M + 4; }
    function ord(n) { var v = n % 100, s = ["th","st","nd","rd"]; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
    function foot(n) {
      doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.3);
      doc.line(M, H - 16, W - M, H - 16);
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("MARCO MUTHI PERFORMANCE", M, H - 20.5);
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.6);
      doc.text("Epsom, Surrey   \u00b7   marco@officialm2ft.com   \u00b7   +44 7852 710207", M, H - 10);
      doc.text(n + " / " + TOT, W - M, H - 10, { align: "right" });
    }
    function wrap(str, w, size, lh, colour, style, indent) {
      doc.setFont("helvetica", style || "normal"); doc.setFontSize(size);
      doc.setTextColor(colour[0], colour[1], colour[2]);
      var lines = doc.splitTextToSize(String(str), w);
      lines.forEach(function (l) { if (y < H - 24) { doc.text(l, M + (indent || 0), y); y += lh; } });
    }
    function kick(str) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.6);
      doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text(str.toUpperCase(), M, y); y += 8;
    }
    function h1(str, size) {
      size = size || 19;
      doc.setFont("helvetica", "bold"); doc.setFontSize(size); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      var lines = doc.splitTextToSize(String(str), CW);
      lines.forEach(function (l) { doc.text(l, M, y); y += size * 0.44; });
      y += 1.4;
    }
    function lbl(str) {
      y += 3.2;
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(str.toUpperCase(), M, y); y += 5;
    }
    function hr() {
      y += 3; doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.28);
      doc.line(M, y, W - M, y); y += 5;
    }
    function card(x, w, h, colour) {
      doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(x, y, w, h, "F");
      if (colour) { doc.setFillColor(colour[0], colour[1], colour[2]); doc.rect(x, y, 2, h, "F"); }
    }
    /* footer-anchored pull quote — kills ragged empty bottoms on every page */
    function anchor(text, colour) {
      var ay = H - 48;
      if (y > ay - 14) return;
      doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.28);
      doc.line(M, ay - 9, W - M, ay - 9);
      var c = colour || ACCENT;
      doc.setFillColor(c[0], c[1], c[2]); doc.rect(M, ay - 3.4, 1.6, 13, "F");
      doc.setFont("helvetica", "bolditalic"); doc.setFontSize(11); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      var lines = doc.splitTextToSize(text, CW - 10);
      lines.forEach(function (l, i) { doc.text(l, M + 6.5, ay + i * 4.9); });
    }

    /* page-1 marker grid: flows with the page, 2x2, colour per marker */
    function markerGrid() {
      var cw2 = (CW - 6) / 2, hc = 20, MEAS = {
        SPEED: "5, 10, 20m splits and top speed",
        POWER: "Jump height, horizontal force, RSI",
        AGILITY: "5-0-5 and reactive cuts, both sides",
        ENGINE: "Repeat-sprint drop-off, 30-15 or Yo-Yo"
      };
      if (y > LIMIT - 6) return;
      y += 2;
      L.ORDER.forEach(function (k, i) {
        var c = L.C[k].hex;
        var x = M + (i % 2) * (cw2 + 6);
        var yy = y + Math.floor(i / 2) * (hc + 4);
        doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(x, yy, cw2, hc, "F");
        doc.setFillColor(c[0], c[1], c[2]); doc.rect(x, yy, 2, hc, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.6); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(L.C[k].name.toUpperCase(), x + 5, yy + 7.4);
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.9); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(MEAS[k], x + 5, yy + 12.2);
        var isGap = (k === p.wk);
        doc.setFont("helvetica", "bold"); doc.setFontSize(5.8);
        doc.setTextColor(isGap ? c[0] : MIST[0], isGap ? c[1] : MIST[1], isGap ? c[2] : MIST[2]);
        doc.text(isGap ? "\u2014  YOUR GAP" : "\u2014  NOT MEASURED YET", x + 5, yy + 17);
      });
      y += hc * 2 + 4;
    }

    /* ══ PAGE 1 — DIAGNOSIS ══ */
    bg(); y = M + 4;
    kick("Player profile   \u00b7   " + (p.first || "Player") + "   \u00b7   " + p.band + "   \u00b7   " + p.bandName);
    h1(p.head, 19);
    y += 2.4;
    doc.setDrawColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.setLineWidth(1.2);
    doc.line(M, y, M + 40, y); y += 8;

    lbl("What we read from your answers");
    wrap(p.body, CW, 8.9, 3.85, BODY);
    lbl("What it's costing you");
    wrap(p.cost, CW, 11, 4.5, TEXT, "bold");
    lbl("What a questionnaire cannot tell you");
    wrap(p.cant, CW, 8.9, 3.85, BODY);
    y += 4;
    var nb = doc.splitTextToSize("Everything on this page is a prediction, not a measurement. It's built from what you told us \u2014 your age band, your position, your answers. The only way to know where you actually sit is to time you.", CW - 12);
    card(M, CW, 9 + nb.length * 3.7, ACCENT);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    nb.forEach(function (l, i) { doc.text(l, M + 6, y + 6.4 + i * 3.7); });
    y += 11 + nb.length * 3.7;

    if (y < LIMIT - 40) {
      lbl("What you told us");
      var rows = [
        ["Age band", p.band + " \u2014 " + p.bandName],
        ["Level", p.level || "\u2014"],
        ["Position", p.posName],
              ["Timed before", (p.nums && p.nums.length)
        ? p.nums.map(function (x) { return x.value; }).join(" \u00b7 ")
        : (p.timed || "\u2014")],
        ["Match day", p.matchLabel || "\u2014"],
        ["Club training", p.trainLabel || "\u2014"]
      ];
      rows.forEach(function (r) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(r[0].toUpperCase(), M, y);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8.4); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(String(r[1]), M + 40, y);
        y += 9.2;
        doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.16); doc.line(M, y - 2.4, W - M, y - 2.4);
      });
    }
    markerGrid();
    anchor("The gap you can't see is the one you keep training around.", [127,224,168]);
    foot(1);


    /* ══ PAGE 2 — ATHLETE PROFILE ══ */
    newPage();
    var NUMS = (p.nums || []), N = window.M2FTNORMS || null;

    kick("Athlete profile   \u00b7   " + p.band + "   \u00b7   " + (p.sex === "F" ? "girls" : "boys"));
    h1("Six things make a footballer.", 17);
    y += 2;
    wrap("Every number you gave us sits on one of six axes. Where a published band exists it is scored against it; where one doesn\u2019t, the axis becomes your own baseline and fills in as you test.", CW, 7.7, 3.4, MIST);
    y += 4;

    var PR = N ? N.profile(p.sex, p.band, NUMS) : null;

    if (PR) {
      var nAx = PR.axes.length, R = 37, cx = W / 2, cy = y + 42;
      var pxy = function (i, f) { var ang = -Math.PI / 2 + i * 2 * Math.PI / nAx; return [cx + Math.cos(ang) * R * f, cy + Math.sin(ang) * R * f]; };

      doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.2);
      [0.25, 0.5, 0.75, 1].forEach(function (f) {
        for (var i = 0; i < nAx; i++) { var a1 = pxy(i, f), b1 = pxy((i + 1) % nAx, f); doc.line(a1[0], a1[1], b1[0], b1[1]); }
      });

      var pts = [];
      PR.axes.forEach(function (ax, i) {
        var e1 = pxy(i, 1); doc.line(cx, cy, e1[0], e1[1]);
        var f2 = ax.score == null ? 0.34 : Math.max(0.05, Math.min(1, ax.score / 100));
        pts.push(pxy(i, f2));
      });

      doc.setFillColor(30, 46, 60);
      for (var q = 0; q < nAx; q++) { var A = pts[q], B = pts[(q + 1) % nAx]; doc.triangle(cx, cy, A[0], A[1], B[0], B[1], "F"); }
      doc.setDrawColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.setLineWidth(0.45);
      for (var q2 = 0; q2 < nAx; q2++) { var A2 = pts[q2], B2 = pts[(q2 + 1) % nAx]; doc.line(A2[0], A2[1], B2[0], B2[1]); }

      PR.axes.forEach(function (ax, i) {
        var c2 = L.C[ax.marker].hex, q3 = pts[i];
        doc.setFillColor(c2[0], c2[1], c2[2]); doc.circle(q3[0], q3[1], 1.2, "F");
        var lp = pxy(i, 1.36);
        doc.setFont("helvetica", "bold"); doc.setFontSize(5.8);
        doc.setTextColor(ax.score == null ? MIST[0] : TEXT[0], ax.score == null ? MIST[1] : TEXT[1], ax.score == null ? MIST[2] : TEXT[2]);
        doc.text(ax.short, lp[0], lp[1] + 0.8, { align: "center" });
        if (ax.score != null) {
          doc.setFontSize(4.9); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
          doc.text(String(Math.round(ax.score)), lp[0], lp[1] + 3.9, { align: "center" });
        }
      });

      if (PR.index != null) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(String(PR.index), cx, cy + 2.2, { align: "center" });
        doc.setFontSize(4.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text("INDEX", cx, cy + 5.8, { align: "center" });
      }
      y = cy + R * 1.36 + 3;

      PR.axes.forEach(function (ax) {
        if (y > LIMIT - 8) return;
        var c3 = L.C[ax.marker].hex;
        doc.setFillColor(c3[0], c3[1], c3[2]); doc.rect(M, y - 1.6, 1.6, 5.2, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(ax.name.toUpperCase(), M + 4.5, y + 1.0);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(ax.value ? String(ax.value) : "\u2014", M + 50, y + 1.0);
        if (ax.score != null) {
          doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(c3[0], c3[1], c3[2]);
          doc.text(ord(Math.round(ax.score)), W - M, y + 1.0, { align: "right" });
        } else {
          doc.setFont("helvetica", "normal"); doc.setFontSize(6); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
          doc.text("baseline", W - M, y + 1.0, { align: "right" });
        }
        if (ax.note) {
          doc.setFont("helvetica", "normal"); doc.setFontSize(5.6); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
          doc.text(ax.note, M + 4.5, y + 4.9);
        }
        y += 8.8;
      });
    }

    if (y < LIMIT - 6) {
      y += 1;
      wrap("How the score works: sprint, jump, acceleration and grip are scored against published band means; conditioning against published means from 15 up. Speed folds your 30m time and 10m split; handgrip uses academy means from the same cohort. Deceleration is scored against an adult reference as a guide, not a youth norm, so it shapes the picture without moving the INDEX. Agility has no youth standard we would stand behind, so it stays your baseline. The landing screen is measured on the testing day. Spreads are modelled at 15 per cent of the mean \u2014 the range these cohorts actually report.", CW, 6.4, 2.9, MIST);
    }
    anchor("Six axes. Two you can already compare. The rest is what a testing day builds.", [255,196,107]);
    foot(2);

    /* ══ PAGE 3 — MARKERS + BAND ══ */
    newPage();
    kick("The four markers   \u00b7   your age band");
    h1("Four numbers. Everything else is opinion.", 17);
    y += 3.4;
    var bandLines = doc.splitTextToSize("What we test at " + p.band + ": " + p.battery, CW - 10);
    var bh = 10 + bandLines.length * 3.6;
    card(M, CW, bh, ACCENT);
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
    doc.text("YOUR AGE BAND", M + 6, y + 5.4);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    bandLines.forEach(function (l, i) { doc.text(l, M + 6, y + 10.4 + i * 3.6); });
    y += bh + 4;
    wrap("What we don't chase yet: " + p.dont, CW, 7.6, 3.4, MIST, "italic");
    y += 5;

    var MARK = [
      ["01","SPRINT","Acceleration and top speed","How fast you get to top speed over 5, 10 and 20m, and what that top speed is.","Arrives at the ball first, still in the race at 30m.","Second to everything in the first three steps.","SPEED"],
      ["02","AGILITY","Change of direction","How fast you turn, cut and re-accelerate, with and without the ball.","Can shift weight and be gone before the defender sets.","Beats a man then needs two touches to go again.","AGILITY"],
      ["03","POWER","Force in the first half-second","Jump height and horizontal force \u2014 duels, headers, striking.","Holds ground, doesn't get moved off the ball.","Bounced in challenges, beaten in the air.","POWER"],
      ["04","ENGINE","Repeat-sprint ability","How far sprint quality drops between effort 1 and effort 6.","Twentieth minute looks like the first.","Excellent for an hour, invisible for thirty.","ENGINE"]
    ];
    MARK.forEach(function (m) {
      if (y > LIMIT - 16) return;
      var isWeak = m[6] === p.wk;
      var mc = L.C[m[6]].hex;
      if (isWeak) { doc.setFillColor(PANEL2[0], PANEL2[1], PANEL2[2]); doc.rect(M, y - 3.4, CW, 6.2, "F"); }
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.8); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text(m[0], M, y + 3);
      doc.setFontSize(11.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(m[1], M + 9, y + 3.4);
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.1); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(m[2].toUpperCase(), M + 9, y + 8);
      if (isWeak) {
        doc.setFillColor(mc[0], mc[1], mc[2]);
        doc.roundedRect(W - M - 28, y - 1.4, 28, 5.2, 1.2, 1.2, "F");
        doc.setFontSize(5.8); doc.setTextColor(INK[0], INK[1], INK[2]);
        doc.text("YOUR MARKER", W - M - 25.6, y + 2.2);
      }
      y += 12;
      wrap(m[3], CW - 9, 8, 3.55, BODY, "normal", 9);
      y += 1.6;
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor(mc[0], mc[1], mc[2]);
      doc.text("\u2022", M + 9, y);
      doc.setTextColor(196, 206, 219);
      wrap(m[4], CW - 14, 7.6, 3.4, [196, 206, 219], "normal", 13);
      doc.setTextColor(mc[0], mc[1], mc[2]);
      doc.text("\u2022", M + 9, y);
      wrap(m[5], CW - 14, 7.6, 3.4, [196, 206, 219], "normal", 13);
      y += 2.4; hr();
    });
    anchor("Six markers, one hour, the same way every time. That's what makes a number worth comparing.", ACCENT);
    foot(3);

    /* ══ PAGE 3 — THE COLOUR-CODED WEEK ══ */
    newPage();
    kick("Your week   \u00b7   colour = the marker");
    h1("Your training week, colour-coded.", 17);
    y += 3;
    wrap("Built around your match on " + (p.matchLabel || "match day") + ". The colour tells you which of the four markers that session trains. The day is placed so you're fresh for the one that matters \u2014 never a hard sprint the day before a game.", CW, 7.9, 3.45, MIST);
    y += 3.4;

    var keyW = CW / 4;
    L.ORDER.forEach(function (k, i) {
      var c = L.C[k].hex, x = M + i * keyW;
      doc.setFillColor(c[0], c[1], c[2]); doc.rect(x, y, keyW - 2, 8.6, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.setTextColor(INK[0], INK[1], INK[2]);
      doc.text(L.C[k].colour.toUpperCase(), x + 2.6, y + 3.8);
      doc.setFontSize(5.6);
      doc.text(L.C[k].name.toUpperCase(), x + 2.6, y + 6.8);
    });
    y += 12.4;

    p.week.forEach(function (d) {
      var rowH = 7.9;
      var isM = d.kind === "match", isS = d.kind === "session";
      var label = d.dayName.toUpperCase();
      if (isM) {
        doc.setFillColor(240, 246, 252); doc.rect(M, y, CW, rowH, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(INK[0], INK[1], INK[2]);
        doc.text(label, M + 3.4, y + 5.6);
        doc.setFontSize(8.4);
        doc.text("MATCH DAY" + (p.kickOff ? "  \u00b7  " + p.kickOff : ""), M + 30, y + 5.6);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor([60,72,90][0], [60,72,90][1], [60,72,90][2]);
        doc.text("No training. Eat, hydrate, play.", W - M - 3.4, y + 5.6, { align: "right" });
      } else if (isS) {
        var c = d.s.hex;
        doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(M, y, CW, rowH, "F");
        doc.setFillColor(c[0], c[1], c[2]); doc.rect(M, y, 2.6, rowH, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(label, M + 5, y + 5.6);
        doc.setTextColor(c[0], c[1], c[2]);
        doc.text(d.s.colour.toUpperCase() + " \u00b7 " + L.C[d.s.marker].name.toUpperCase(), M + 30, y + 5.6);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(d.s.time + "  \u00b7  " + d.s.dose, W - M - 3.4, y + 5.6, { align: "right" });
      } else if (d.kind === "club") {
        doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.22);
        doc.rect(M, y, CW, rowH);
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(label, M + 5, y + 5.6);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.4);
        doc.text("Club training \u2014 no extra work", M + 30, y + 5.6);
      } else {
        doc.setFillColor([12,14,20][0], [12,14,20][1], [12,14,20][2]); doc.rect(M, y, CW, rowH, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(label, M + 5, y + 5.6);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.4);
        doc.text("Rest \u2014 or light movement", M + 30, y + 5.6);
      }
      y += rowH + 1.3;
    });

    y += 3.4;
    if (p.dropped && p.dropped.length && y < LIMIT - 22) {
      lbl("What didn't fit \u2014 and that's fine");
      wrap("There wasn't room in your week for: " + p.dropped.map(function (k) { return L.C[k].name; }).join(", ") + ". That's a scheduling answer, not a training one. Two honest sessions beat four crammed ones \u2014 and once your numbers are measured, we know exactly which two to keep.", CW, 8, 3.5, MIST);
      y += 3;
    }

    if (y < LIMIT - 20) {
      lbl("Your sessions in full");
      p.plan.forEach(function (s) {
        if (y > LIMIT - 6) return;
        var c = s.hex;
        doc.setFillColor(c[0], c[1], c[2]); doc.rect(M, y - 1.4, 2, 5.2, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(s.dayName.toUpperCase() + "  \u00b7  " + s.title, M + 6, y + 2.4);
        y += 6.4;
        doc.setFont("helvetica", "bold"); doc.setFontSize(5.9); doc.setTextColor(c[0], c[1], c[2]);
        doc.text((L.C[s.marker].name + "  \u00b7  " + s.dose + "  \u00b7  " + s.time + "  \u00b7  " + s.kit).toUpperCase(), M + 6, y);
        y += 4.2;
        wrap(s.steps, CW - 7, 7.4, 3.25, BODY, "normal", 6);
        if (s.bandNote) {
          y += 0.8;
          doc.setFont("helvetica", "italic"); doc.setFontSize(6.6); doc.setTextColor([255,196,107][0], [255,196,107][1], [255,196,107][2]);
          var bl = doc.splitTextToSize(s.bandNote, CW - 7);
          bl.forEach(function (l) { if (y < H - 24) { doc.text(l, M + 6, y); y += 3.1; } });
        }
        y += 1;
        doc.setFont("helvetica", "italic"); doc.setFontSize(6.7); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(s.role, M + 6, y); y += 6.2;
      });
    }
    if (y < H - 74) {
      lbl("Rules that hold whatever your week looks like");
      [["No hard sprint the day before a match.", "Sprint and engine work sit at least two days out. The day before is sharp and short, or nothing."],
       ["Club training counts.", "It is real load. We schedule around it, we don't add on top of it."],
       ["Two sessions done beats four planned.", "Miss one? Do the next one in order. The order is the programme."],
       ["Pain is not a training variable.", "Anything sharp, tell us and the session changes. A niggle ignored in December is a March."]]
      .forEach(function (r) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text("—  " + r[0], M, y); y += 4.4;
        wrap(r[1], CW - 6, 7.2, 3.2, MIST, "normal", 6);
        y += 1.6;
      });
    }
    anchor("Freshest legs to the weakest marker. Everything else waits its turn.", [255,143,208]);
    foot(4);

    /* ══ PAGE 4 — BOOKING ══ */
    newPage();
    kick("What happens next");
    h1("A quiz can tell you where to look.", 17);
    h1("A test tells you where you are.", 17);
    y += 3.4;
    doc.setDrawColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.setLineWidth(1.2);
    doc.line(M, y, M + 40, y); y += 8;
    wrap("The week on page three is a starting plan, built from your answers. It is not your programme \u2014 a programme needs your numbers.", CW, 8.9, 3.8, MIST);
    y += 5;

    var STEPS = [
      ["THE SESSION", "You come in and test on the day. Roughly an hour, on grass, at our Surrey base or at your club. The full battery for " + p.band + ", run the same way every time."],
      ["THE REPORT", "Within two to three days, the full written report. Every number benchmarked against players your own age group and position, with strengths and gaps in plain English."],
      ["THE PLAN", "Then your six-week programme is rebuilt off those numbers \u2014 the colours stay, but the sessions change to target the marker the test actually finds."],
      ["THE RETEST", "Same session, same markers, same timing. The difference shows up in numbers \u2014 not in a mirror, and not in how you feel."]
    ];
    STEPS.forEach(function (s, i) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.6); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text("0" + (i + 1), M, y);
      doc.setFontSize(10.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(s[0], M + 9, y); y += 6.4;
      wrap(s[1], CW - 9, 8.2, 3.6, BODY, "normal", 9);
      y += 4; hr();
    });

    y += 3;
    var import_ = "What to bring: boots for grass, trainers for the gym work, water, and anything a physio has told you. If you've been injured in the last six months, tell us before the day and the battery gets adjusted.";
    if (y < LIMIT - 46) {
      var ib = doc.splitTextToSize(import_, CW - 16);
      card(M, CW, 10.5 + ib.length * 3.6, [255,196,107]);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
      ib.forEach(function (l, i2) { doc.text(l, M + 7, y + 5 + i2 * 3.6); });
      y += 14 + ib.length * 3.6;
    }

    if (y < LIMIT - 54) {
      var half = (CW - 6) / 2;
      [["AT OUR BASE — EPSOM", "Individual and small-group testing at our Surrey base. One hour, the full battery, numbers the same day."],
       ["AT YOUR CLUB — 10+", "We bring the kit and run the whole squad in one visit. Every player benchmarked by age band and position."]]
      .forEach(function (b, i) {
        var x = M + i * (half + 6);
        doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(x, y, half, 26, "F");
        doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.rect(x, y, 1.8, 26, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(6.6); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
        doc.text(b[0], x + 5, y + 6);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.splitTextToSize(b[1], half - 10).forEach(function (l, j) { doc.text(l, x + 5, y + 11.4 + j * 3.3); });
      });
      y += 31;
    }

    if (y < LIMIT - 24) {
      card(M, CW, 30, ACCENT);
      doc.setFont("helvetica", "bold"); doc.setFontSize(11.4); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text("Book a testing day", M + 7, y + 8.4);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text("WhatsApp or call +44 7852 710207", M + 7, y + 15.4);
      doc.setFontSize(7.4); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("marco@officialm2ft.com   \u00b7   Epsom, Surrey   \u00b7   team days at your club", M + 7, y + 21.6);
      doc.text("Enhanced DBS checked   \u00b7   public liability insured", M + 7, y + 26.4);
      y += 34;
    }
    wrap("Team days are the cheaper route: a squad of ten or more, tested in one visit, every player benchmarked by age band and position.", CW, 7.6, 3.4, MIST);
    anchor("Two to three days after the test you'll have numbers. Six weeks later, a different player.", ACCENT);
    foot(5);

    return doc;
  }
  return { build: build };
})();
