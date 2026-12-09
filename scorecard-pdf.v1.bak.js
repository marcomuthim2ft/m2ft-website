/* M2FT Scorecard — colour-coded weekly plan PDF (4 pages, navy)
   Depends on jsPDF UMD (window.jspdf.jsPDF) and scorecard-logic.js. */
window.M2FTPDF = (function () {
  var INK = [9,11,16], PANEL = [16,19,26], PANEL2 = [22,27,36];
  var TEXT = [242,245,248], BODY = [214,222,232], MIST = [170,182,198];
  var ACCENT = [127,212,255], HAIR = [42,49,64];

  function build(p) {
    var L = window.M2FTLogic;
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    var W = 210, H = 297, M = 16, CW = W - M * 2, y = 0;

    function bg() {
      doc.setFillColor(INK[0], INK[1], INK[2]); doc.rect(0, 0, W, H, "F");
      doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.rect(0, 0, W, 2.6, "F");
    }
    function newPage() { doc.addPage(); bg(); y = M + 3; }
    function foot(n) {
      doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.25);
      doc.line(M, H - 15, W - M, H - 15);
      doc.setFont("helvetica", "bold"); doc.setFontSize(6); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("MARCO MUTHI PERFORMANCE", M, H - 19);
      doc.setFont("helvetica", "normal");
      doc.text("Epsom, Surrey   \u00b7   marco@officialm2ft.com   \u00b7   +44 7852 710207", M, H - 10.5);
      doc.text(n + " / 4", W - M, H - 10.5, { align: "right" });
    }
    function wrap(str, w, size, lh, colour, style, indent) {
      doc.setFont("helvetica", style || "normal"); doc.setFontSize(size);
      doc.setTextColor(colour[0], colour[1], colour[2]);
      var lines = doc.splitTextToSize(String(str), w);
      lines.forEach(function (l) { if (y < H - 22) { doc.text(l, M + (indent || 0), y); y += lh; } });
    }
    function kick(str) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.2); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text(str.toUpperCase(), M, y); y += 7;
    }
    function h1(str, size) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(size || 17); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      var lines = doc.splitTextToSize(String(str), CW);
      lines.forEach(function (l) { doc.text(l, M, y); y += (size || 17) * 0.42; });
      y += 1;
    }
    function lbl(str) {
      y += 2.5;
      doc.setFont("helvetica", "bold"); doc.setFontSize(5.9); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(str.toUpperCase(), M, y); y += 4.4;
    }
    function hr() {
      y += 2.4; doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.25);
      doc.line(M, y, W - M, y); y += 4;
    }
    function card(x, w, h, colour) {
      doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(x, y, w, h, "F");
      if (colour) { doc.setFillColor(colour[0], colour[1], colour[2]); doc.rect(x, y, 1.7, h, "F"); }
    }

    /* ══ PAGE 1 — DIAGNOSIS ══ */
    bg(); y = M + 3;
    kick("Player profile   \u00b7   " + (p.first || "Player") + "   \u00b7   " + p.band + "   \u00b7   " + p.bandName);
    h1(p.head, 18);
    y += 2;
    doc.setDrawColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.setLineWidth(1.1);
    doc.line(M, y, M + 38, y); y += 7;

    lbl("What we read from your answers");
    wrap(p.body, CW, 8.2, 3.55, BODY);
    lbl("What it's costing you");
    wrap(p.cost, CW, 10.2, 4.2, TEXT, "bold");
    lbl("What a questionnaire cannot tell you");
    wrap(p.cant, CW, 8.2, 3.55, BODY);
    y += 3;
    var nb = doc.splitTextToSize("Everything on this page is a prediction, not a measurement. It's built from what you told us \u2014 your age band, your position, your answers. The only way to know where you actually sit is to time you.", CW - 10);
    card(M, CW, 7 + nb.length * 3.4, ACCENT);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    nb.forEach(function (l, i) { doc.text(l, M + 5, y + 6 + i * 3.4); });
    y += 9 + nb.length * 3.4;

    lbl("What you told us");
    var rows = [
      ["Age band", p.band + " \u2014 " + p.bandName],
      ["Level", p.level || "\u2014"],
      ["Position", p.posName],
      ["Timed before", p.timed || "\u2014"],
      ["Match day", p.matchLabel || "\u2014"],
      ["Club training", p.trainLabel || "\u2014"]
    ];
    rows.forEach(function (r) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(5.9); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(r[0].toUpperCase(), M, y);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.3); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
      doc.text(String(r[1]), M + 36, y);
      y += 5;
      doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.15); doc.line(M, y - 1.5, W - M, y - 1.5);
    });
    foot(1);

    /* ══ PAGE 2 — MARKERS + BAND ══ */
    newPage();
    kick("The four markers   \u00b7   your age band");
    h1("Four numbers. Everything else is opinion.", 16);
    y += 3;
    var bandLines = doc.splitTextToSize("What we test at " + p.band + ": " + p.battery, CW - 8);
    var bh = 9 + bandLines.length * 3.3;
    card(M, CW, bh, ACCENT);
    doc.setFont("helvetica", "bold"); doc.setFontSize(6); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
    doc.text("YOUR AGE BAND", M + 5, y + 5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.1); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    bandLines.forEach(function (l, i) { doc.text(l, M + 5, y + 9.5 + i * 3.3); });
    y += bh + 3;
    wrap("What we don't chase yet: " + p.dont, CW, 6.9, 3.1, MIST, "italic");
    y += 4;

    var MARK = [
      ["01","SPRINT","Acceleration and top speed","How fast you get to top speed over 5, 10 and 20m, and what that top speed is.","Arrives at the ball first, still in the race at 30m.","Second to everything in the first three steps.","SPEED"],
      ["02","AGILITY","Change of direction","How fast you turn, cut and re-accelerate, with and without the ball.","Can shift weight and be gone before the defender sets.","Beats a man then needs two touches to go again.","AGILITY"],
      ["03","POWER","Force in the first half-second","Jump height and horizontal force \u2014 duels, headers, striking.","Holds ground, doesn't get moved off the ball.","Bounced in challenges, beaten in the air.","POWER"],
      ["04","ENGINE","Repeat-sprint ability","How far sprint quality drops between effort 1 and effort 6.","Twentieth minute looks like the first.","Excellent for an hour, invisible for thirty.","ENGINE"]
    ];
    MARK.forEach(function (m) {
      if (y > H - 46) return;
      var isWeak = m[6] === p.wk;
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.2); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text(m[0], M, y + 2.6);
      doc.setFontSize(9.8); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(m[1], M + 8, y + 3);
      doc.setFont("helvetica", "bold"); doc.setFontSize(5.7); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(m[2].toUpperCase(), M + 8, y + 6.8);
      if (isWeak) {
        var col = L.C[m[6]].hex;
        doc.setFillColor(col[0], col[1], col[2]);
        doc.roundedRect(W - M - 26, y - 1.2, 26, 4.6, 1, 1, "F");
        doc.setFontSize(5.4); doc.setTextColor(INK[0], INK[1], INK[2]);
        doc.text("YOUR MARKER", W - M - 24, y + 1.9);
      }
      y += 10;
      wrap(m[3], CW - 8, 7.2, 3.2, BODY, "normal", 8);
      y += 0.8;
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.9);
      doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text("\u2022", M + 8, y);
      wrap(m[4], CW - 12, 6.9, 3.1, MIST, "normal", 12);
      doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text("\u2022", M + 8, y);
      wrap(m[5], CW - 12, 6.9, 3.1, MIST, "normal", 12);
      y += 2; hr();
    });
    foot(2);

    /* ══ PAGE 3 — THE COLOUR-CODED WEEK ══ */
    newPage();
    kick("Your week   \u00b7   colour = the marker");
    h1("Your training week, colour-coded.", 16);
    y += 2.5;
    wrap("Built around your match on " + (p.matchLabel || "match day") + ". The colour tells you which of the four markers that session trains. The day is placed so you're fresh for the one that matters \u2014 never a hard sprint the day before a game.", CW, 7.6, 3.3, MIST);
    y += 3;

    // colour key strip
    var keyW = CW / 4;
    L.ORDER.forEach(function (k, i) {
      var c = L.C[k].hex, x = M + i * keyW;
      doc.setFillColor(c[0], c[1], c[2]); doc.rect(x, y, keyW - 1.5, 8, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.6); doc.setTextColor(INK[0], INK[1], INK[2]);
      doc.text(L.C[k].colour.toUpperCase() + " \u2014 " + L.C[k].name.toUpperCase(), x + 2.2, y + 5.2);
    });
    y += 12;

    // the week rows
    p.week.forEach(function (d) {
      var rowH = 6.2;
      var isM = d.kind === "match", isS = d.kind === "session";
      var label = d.dayName.toUpperCase();
      if (isM) {
        doc.setFillColor(240, 246, 252); doc.rect(M, y, CW, rowH, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(INK[0], INK[1], INK[2]);
        doc.text(label, M + 3, y + 4.3);
        doc.text("MATCH DAY" + (p.kickOff ? "  \u00b7  " + p.kickOff : ""), M + 26, y + 4.3);
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.2);
        doc.text("No training. Eat, hydrate, play.", W - M - 3, y + 4.3, { align: "right" });
      } else if (isS) {
        var c = d.s.hex;
        doc.setFillColor(PANEL[0], PANEL[1], PANEL[2]); doc.rect(M, y, CW, rowH, "F");
        doc.setFillColor(c[0], c[1], c[2]); doc.rect(M, y, 2.2, rowH, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
        doc.text(label, M + 4, y + 4.3);
        doc.setTextColor(c[0], c[1], c[2]);
        doc.text(d.s.colour.toUpperCase() + " \u00b7 " + L.C[d.s.marker].name.toUpperCase(), M + 26, y + 4.3);
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.4); doc.setTextColor(BODY[0], BODY[1], BODY[2]);
        doc.text(d.s.time + "  \u00b7  " + d.s.dose, W - M - 3, y + 4.3, { align: "right" });
      } else if (d.kind === "club") {
        doc.setDrawColor(HAIR[0], HAIR[1], HAIR[2]); doc.setLineWidth(0.2);
        doc.rect(M, y, CW, rowH);
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(label, M + 4, y + 4.3);
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.6);
        doc.text("Club training \u2014 no extra work", M + 26, y + 4.3);
      } else {
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
        doc.text(label, M + 4, y + 4.3);
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.6);
        doc.text("Rest \u2014 or light movement", M + 26, y + 4.3);
      }
      y += rowH + 1.2;
    });

    y += 3;
    if (p.dropped && p.dropped.length) {
      lbl("What didn't fit \u2014 and that's fine");
      wrap("There wasn't room in your week for: " + p.dropped.map(function (k) { return L.C[k].name; }).join(", ") + ". That's a scheduling answer, not a training one. Two honest sessions beat four crammed ones \u2014 and once your numbers are measured, we know exactly which two to keep.", CW, 7.2, 3.2, MIST);
      y += 2;
    }

    lbl("Your sessions in full");
    p.plan.forEach(function (s) {
      if (y > H - 40) return;
      var c = s.hex;
      doc.setFillColor(c[0], c[1], c[2]); doc.rect(M, y - 1, 1.7, 4.6, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(s.dayName.toUpperCase() + "  \u00b7  " + s.title, M + 5, y + 2.4);
      y += 6.4;
      doc.setFont("helvetica", "bold"); doc.setFontSize(5.6); doc.setTextColor(c[0], c[1], c[2]);
      doc.text((L.C[s.marker].name + "  \u00b7  " + s.dose + "  \u00b7  " + s.time + "  \u00b7  " + s.kit).toUpperCase(), M + 5, y);
      y += 4.2;
      wrap(s.steps, CW - 6, 6.9, 3.05, BODY, "normal", 5);
      y += 1.4;
      doc.setFont("helvetica", "italic"); doc.setFontSize(6.3); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
      doc.text(s.role, M + 5, y); y += 5;
    });
    foot(3);

    /* ══ PAGE 4 — BOOKING ══ */
    newPage();
    kick("What happens next");
    h1("A quiz can tell you where to look.", 16);
    h1("A test tells you where you are.", 16);
    y += 3;
    doc.setDrawColor(ACCENT[0], ACCENT[1], ACCENT[2]); doc.setLineWidth(1.1);
    doc.line(M, y, M + 38, y); y += 7;
    wrap("The week on page three is a starting plan, built from your answers. It is not your programme \u2014 a programme needs your numbers.", CW, 8.2, 3.5, MIST);
    y += 4;

    var STEPS = [
      ["THE SESSION", "You come in and test on the day. Roughly an hour, on grass, at our Surrey base or at your club. The full battery for " + p.band + ", run the same way every time."],
      ["THE REPORT", "Within two to three days, the full written report. Every number benchmarked against players your own age group and position, with strengths and gaps in plain English."],
      ["THE PLAN", "Then your six-week programme is rebuilt off those numbers \u2014 the colours stay, but the sessions change to target the marker the test actually finds."],
      ["THE RETEST", "Same session, same markers, same timing. The difference shows up in numbers \u2014 not in a mirror, and not in how you feel."]
    ];
    STEPS.forEach(function (s, i) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
      doc.text("0" + (i + 1), M, y);
      doc.setFontSize(9.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
      doc.text(s[0], M + 8, y); y += 5.2;
      wrap(s[1], CW - 8, 7.4, 3.35, BODY, "normal", 8);
      y += 3; hr();
    });

    y += 2;
    card(M, CW, 26, ACCENT);
    doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(ACCENT[0], ACCENT[1], ACCENT[2]);
    doc.text("Book a testing day", M + 6, y + 7);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.2); doc.setTextColor(TEXT[0], TEXT[1], TEXT[2]);
    doc.text("WhatsApp or call +44 7852 710207", M + 6, y + 13);
    doc.setFontSize(6.8); doc.setTextColor(MIST[0], MIST[1], MIST[2]);
    doc.text("marco@officialm2ft.com   \u00b7   Epsom, Surrey   \u00b7   team days at your club", M + 6, y + 18.5);
    y += 30;
    wrap("Team days are the cheaper route: a squad of ten or more, tested in one visit, every player benchmarked by age band and position.", CW, 6.8, 3.1, MIST);
    foot(4);

    return doc;
  }
  return { build: build };
})();
