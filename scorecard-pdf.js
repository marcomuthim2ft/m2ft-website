/* M2FT Scorecard — client-side profile PDF (four pages, navy)
   Depends on jsPDF UMD (window.jspdf.jsPDF). No server, no API key. */
window.M2FTPDF = (function () {
  var INK = [9, 11, 16], PANEL = [16, 19, 26], PANEL2 = [21, 26, 35];
  var TEXT = [242, 245, 248], BODY = [214, 222, 232], MIST = [170, 182, 198];
  var ACCENT = [127, 212, 255], HAIR = [42, 49, 64];

  var MARKERS = [
    ["01", "SPRINT", "Acceleration and top speed", "How fast you get to top speed \u2014 over 5, 10 and 20 metres \u2014 and what that top speed is.", "You arrive at the ball first, and you're still in the race at 30 metres.", "You're second to everything in the first three steps \u2014 the ones that decide duels."],
    ["02", "AGILITY", "Change of direction", "How fast you turn, cut and re-accelerate \u2014 with and without the ball.", "You can shift your weight and be gone before the defender sets his feet.", "You beat a man and then need two touches to get going again."],
    ["03", "POWER", "Force in the first half-second", "Jump height and horizontal force \u2014 the physical side of duels, headers and striking.", "You hold your ground, and you don't get moved off the ball.", "You're bounced in challenges and beaten in the air by smaller players."],
    ["04", "ENGINE", "Repeat-sprint ability", "Not \u201chow fit are you\u201d \u2014 how far your sprint quality drops between effort 1 and effort 6.", "Your twentieth minute looks like your first.", "You're excellent for an hour and invisible for thirty minutes."]
  ];
  var DRILLS = {
    SPEED: ["Wall drill + falling starts", "Teaches the first three steps to be a push, not a step.", "Stand a metre from a wall, hands on it, body at 45 degrees. Drive one knee up hard, switch. Then stand tall, fall forward until you must step, and sprint 10m out of the fall. Walk back.", "3 x 10 knee drives each leg \u00b7 6 x 10m falls", "8\u201310 min", "Nothing"],
    AGILITY: ["5-10-5 shuttle", "Trains deceleration \u2014 the half of agility nobody practises.", "Mark 5m either side of a centre point with two shoes. Sprint to the right shoe, plant the outside foot, cut back through the centre to the left shoe, cut again, finish through the middle. Stay low \u2014 the turn happens below the hips, not with the shoulders.", "6 reps \u00b7 45s rest between", "8\u201310 min", "2 shoes or bottles"],
    POWER: ["Broad jump + stick landing", "Builds horizontal force without a gym, and the landing that prevents injury.", "Stand tall, swing the arms back, jump forward as far as you can, land in a held squat for two seconds without stumbling. Reset. Quality over distance \u2014 stop the set the moment a landing wobbles.", "5 x 3 jumps \u00b7 60s rest", "8\u201310 min", "Nothing"],
    ENGINE: ["15-15 repeat sprints", "The specific quality the engine marker measures: recovering between efforts.", "Sprint hard for 15 seconds, walk 15, repeat. One set. The target is that sprint six looks like sprint one \u2014 the moment it doesn't, the set is over. Don't push through the drop-off; that trains the wrong thing.", "2 sets x 6 reps \u00b7 3 min between sets", "12\u201315 min", "A phone timer"]
  };
  var GK_DRILLS = {
    SPEED: ["Low starts, keeper stance", "Reproduces the first three steps off your line.", "From a set keeper stance \u2014 knees bent, weight forward, hands ready \u2014 explode forward for 5m on a signal. Reset fully. Variation: start facing the goal, turn on the call, and go.", "8 x 5m \u00b7 full reset", "8\u201310 min", "Nothing"],
    AGILITY: ["Lateral shuffle + dive reset", "Side-step speed, and how fast you're set again.", "Shuffle 3m left, 3m right, off a line, four times, staying low. Then dive (or step-and-block in a safe space), get up on the call, and be set within two seconds. Feet, not hands, do the work getting up.", "4 sets \u00b7 60s rest", "10\u201312 min", "Soft ground"],
    POWER: ["Countermovement jump + single-leg hop", "Jump height is the keeper's most predictive physical marker.", "Stand tall, dip and jump as high as you can, land and hold. Then single-leg hops forward for distance, landing controlled \u2014 both legs, same reps. Stop as soon as a landing is not secure.", "4 x 5 jumps \u00b7 3 hops each leg", "8\u201310 min", "Nothing"],
    ENGINE: ["Repeat dive-and-set circuits", "Recovery between explosive actions \u2014 the keeper's engine.", "Five explosive actions back to back (dive, get up, shuffle, claim, distribute), 20 seconds work, 40 seconds walk. The target is that action five looks like action one.", "6 reps \u00b7 40s recovery", "10\u201312 min", "Soft ground"]
  };

  function build(p) {
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    var W = 210, H = 297, M = 18, CW = W - M * 2;
    var y = 0;

    function page() {
      doc.addPage();
      doc.setFillColor.apply(doc, INK); doc.rect(0, 0, W, H, "F");
      doc.setFillColor.apply(doc, ACCENT); doc.rect(0, 0, W, 3, "F");
      y = M + 4;
    }
    function footer(n) {
      doc.setDrawColor.apply(doc, HAIR); doc.setLineWidth(0.3);
      doc.line(M, H - 16, W - M, H - 16);
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.6); doc.setTextColor.apply(doc, MIST);
      doc.text("Epsom, Surrey   \u00b7   marco@officialm2ft.com   \u00b7   +44 7852 710207", M, H - 11);
      doc.text(n + " / 4", W - M, H - 11, { align: "right" });
      doc.text("MARCO MUTHI PERFORMANCE", M, H - 20);
    }
    function space(mm) { y += mm; }
    function text(str, size, color, opts) {
      opts = opts || {};
      doc.setFont("helvetica", opts.bold ? "bold" : "normal");
      doc.setFontSize(size);
      doc.setTextColor.apply(doc, color || BODY);
      var lh = size * 0.42;
      var lines = doc.splitTextToSize(String(str), opts.width || CW);
      for (var i = 0; i < lines.length; i++) {
        if (y > H - 26) { return; }
        doc.text(lines[i], M + (opts.indent || 0), y);
        y += lh;
      }
      return y;
    }
    function label(str) {
      space(3);
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor.apply(doc, MIST);
      doc.text(String(str).toUpperCase(), M, y);
      space(4.6);
    }
    function rule() {
      space(3);
      doc.setDrawColor.apply(doc, HAIR); doc.setLineWidth(0.3); doc.line(M, y, W - M, y);
      space(4);
    }
    function box(title, body, accent) {
      var startY = y;
      doc.setFillColor.apply(doc, PANEL);
      var lines = doc.splitTextToSize(body, CW - 10);
      var h = 8 + lines.length * 3.4;
      doc.rect(M, startY, CW, h, "F");
      doc.setFillColor.apply(doc, accent || ACCENT); doc.rect(M, startY, 1.8, h, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor.apply(doc, MIST);
      doc.text((title || "").toUpperCase(), M + 5, startY + 5.5);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor.apply(doc, BODY);
      for (var i = 0; i < lines.length; i++) doc.text(lines[i], M + 5, startY + 9.8 + i * 3.4);
      y = startY + h + 2;
    }

    /* PAGE 1 */
    doc.setFillColor.apply(doc, INK); doc.rect(0, 0, W, H, "F");
    doc.setFillColor.apply(doc, ACCENT); doc.rect(0, 0, W, 3, "F");
    y = M + 4;
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor.apply(doc, ACCENT);
    doc.text("PLAYER PROFILE   \u00b7   " + (p.first || "PLAYER").toUpperCase() + "   \u00b7   " + p.band + "   \u00b7   " + p.bandName.toUpperCase(), M, y);
    space(10);
    text(p.head, 19, TEXT, { bold: true });
    space(4);
    doc.setDrawColor.apply(doc, ACCENT); doc.setLineWidth(1.1); doc.line(M, y, M + 42, y);
    space(8);
    label("What we read from your answers");
    text(p.body, 8.6, BODY);
    space(5);
    label("What it's costing you");
    text(p.cost, 10.4, TEXT, { bold: true });
    space(5);
    label("What a questionnaire cannot tell you");
    text(p.cant, 8.6, BODY);
    space(6);
    box("Prediction, not measurement", "Everything above is built from what you told us \u2014 your age band, your position, your answers. It isn't a test result and shouldn't be read as one. The only way to know where you actually sit is to time you.");
    space(2);
    label("What you told us");
    var rows = [["Age band", p.band + " \u2014 " + p.bandName], ["Level", p.level || "\u2014"], ["Position", p.posName], ["Timed before", p.timed || "\u2014"], ["Training days", p.days || "\u2014"], ["Stated goal", p.goal || "\u2014"]];
    rows.forEach(function (r) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.2); doc.setTextColor.apply(doc, MIST);
      doc.text(r[0].toUpperCase(), M, y);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor.apply(doc, BODY);
      doc.text(String(r[1]), M + 40, y);
      space(5.4);
      doc.setDrawColor.apply(doc, HAIR); doc.setLineWidth(0.2); doc.line(M, y - 1.6, W - M, y - 1.6);
    });
    footer(1);

    /* PAGE 2 */
    page();
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor.apply(doc, ACCENT);
    doc.text("THE FOUR MARKERS   \u00b7   YOUR AGE BAND", M, y); space(9);
    text("Four numbers. Everything else is opinion.", 17, TEXT, { bold: true }); space(6);
    doc.setFillColor.apply(doc, PANEL); doc.rect(M, y, CW, 34, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.2); doc.setTextColor.apply(doc, MIST);
    doc.text("YOUR AGE BAND", M + 5, y + 6);
    doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor.apply(doc, TEXT);
    doc.text(p.band + "   \u2014   " + p.bandName, M + 42, y + 6.5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor.apply(doc, BODY);
    var bl = doc.splitTextToSize("What we test: " + p.battery, CW - 50);
    bl.slice(0, 4).forEach(function (l, i) { doc.text(l, M + 42, y + 12 + i * 3.4); });
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor.apply(doc, MIST);
    var gl = doc.splitTextToSize("What we don't chase yet: " + p.dont, CW - 50);
    gl.slice(0, 2).forEach(function (l, i) { doc.text(l, M + 42, y + 26 + i * 3.4); });
    y += 38;
    MARKERS.forEach(function (m) {
      if (y > 232) return;
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor.apply(doc, ACCENT);
      doc.text(m[0], M, y + 3);
      doc.setFontSize(10.6); doc.setTextColor.apply(doc, TEXT);
      doc.text(m[1], M + 9, y + 3.4);
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.2); doc.setTextColor.apply(doc, MIST);
      doc.text(m[2].toUpperCase(), M + 9, y + 7.6);
      y += 11;
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor.apply(doc, BODY);
      doc.splitTextToSize(m[3], CW - 9).forEach(function (l) { doc.text(l, M + 9, y); y += 3.3; });
      y += 1.4;
      doc.setTextColor.apply(doc, ACCENT);
      doc.splitTextToSize("\u2022  " + m[4], CW - 9).forEach(function (l) { doc.text(l, M + 9, y); y += 3.2; });
      doc.setTextColor.apply(doc, MIST);
      doc.splitTextToSize("\u2022  " + m[5], CW - 9).forEach(function (l) { doc.text(l, M + 9, y); y += 3.2; });
      y += 2;
      doc.setDrawColor.apply(doc, HAIR); doc.setLineWidth(0.2); doc.line(M, y, W - M, y);
      y += 5;
    });
    footer(2);

    /* PAGE 3 */
    page();
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor.apply(doc, ACCENT);
    doc.text("ONE DRILL PER MARKER", M, y); space(9);
    text("Fifteen to thirty minutes a day. No gym.", 17, TEXT, { bold: true }); space(5);
    text("These aren't a programme \u2014 a programme is built off your numbers. They're four honest starting points so the free part of this is worth something on its own. Start with the marker flagged on page one.", 8, MIST); space(6);
    var set = p.pos === "GK" ? GK_DRILLS : DRILLS;
    var order = ["SPEED", "POWER", "AGILITY", "ENGINE"].filter(function (k) { return k !== p.weak; });
    order.unshift(p.weak === "UNKNOWN" ? "ENGINE" : p.weak);
    order.forEach(function (k, i) {
      var d = set[k]; if (!d) return;
      if (y > 246) return;
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor.apply(doc, ACCENT);
      doc.text("0" + (i + 1), M, y + 3);
      doc.setFontSize(10.2); doc.setTextColor.apply(doc, TEXT);
      doc.text(d[0], M + 9, y + 3.4);
      y += 7;
      doc.setFont("helvetica", "bold"); doc.setFontSize(6); doc.setTextColor.apply(doc, MIST);
      doc.text((k + "   \u00b7   " + d[3] + "   \u00b7   " + d[4] + "   \u00b7   " + d[5]).toUpperCase(), M + 9, y);
      y += 5;
      doc.setFont("helvetica", "italic"); doc.setFontSize(7.2); doc.setTextColor.apply(doc, MIST);
      doc.splitTextToSize(d[1], CW - 9).forEach(function (l) { doc.text(l, M + 9, y); y += 3.2; });
      y += 1;
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor.apply(doc, BODY);
      doc.splitTextToSize(d[2], CW - 9).forEach(function (l) { doc.text(l, M + 9, y); y += 3.3; });
      y += 3;
      doc.setDrawColor.apply(doc, HAIR); doc.setLineWidth(0.2); doc.line(M, y, W - M, y);
      y += 6;
    });
    footer(3);

    /* PAGE 4 */
    page();
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); doc.setTextColor.apply(doc, ACCENT);
    doc.text("WHAT HAPPENS NEXT", M, y); space(9);
    text("A quiz can tell you where to look.", 17, TEXT, { bold: true });
    text("A test tells you where you are.", 17, TEXT, { bold: true }); space(6);
    doc.setDrawColor.apply(doc, ACCENT); doc.setLineWidth(1.1); doc.line(M, y, M + 42, y); space(8);
    var steps = [
      ["THE SESSION", "You come in and test on the day. Roughly an hour, on grass, at our Surrey base or at your club. The full battery for your age band, run the same way every time."],
      ["THE REPORT", "Within two to three days you get the full written report. Every number, benchmarked against players your own age group and position, with strengths and gaps explained in plain English."],
      ["THE PLAN", "If you want to keep going, we build a six-week plan off those numbers: targeting exactly what's holding you back, keeping what already works. Fifteen to thirty minutes a day, sized to your space and kit."],
      ["THE RETEST", "Then we test again. Same session, same markers, same timing. The difference shows up in numbers \u2014 not in a mirror, and not in how you feel."]
    ];
    steps.forEach(function (s, i) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.2); doc.setTextColor.apply(doc, ACCENT);
      doc.text("0" + (i + 1), M, y);
      doc.setFontSize(9.4); doc.setTextColor.apply(doc, TEXT);
      doc.text(s[0], M + 9, y);
      y += 5.4;
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor.apply(doc, BODY);
      doc.splitTextToSize(s[1], CW - 9).forEach(function (l) { doc.text(l, M + 9, y); y += 3.4; });
      y += 3;
      doc.setDrawColor.apply(doc, HAIR); doc.setLineWidth(0.2); doc.line(M, y, W - M, y);
      y += 6;
    });
    y += 4;
    doc.setFillColor.apply(doc, PANEL); doc.rect(M, y, CW, 26, "F");
    doc.setFillColor.apply(doc, ACCENT); doc.rect(M, y, 2, 26, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor.apply(doc, ACCENT);
    doc.text("Book a testing day", M + 7, y + 8);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.4); doc.setTextColor.apply(doc, TEXT);
    doc.text("WhatsApp or call +44 7852 710207", M + 7, y + 14);
    doc.setFontSize(7); doc.setTextColor.apply(doc, MIST);
    doc.text("marco@officialm2ft.com   \u00b7   Epsom, Surrey   \u00b7   team days at your club", M + 7, y + 19.5);
    y += 30;
    text("Team days are the cheaper route: a squad of ten or more, tested in one visit, every player benchmarked by age band and position.", 7, MIST);
    footer(4);

    return doc;
  }

  return { build: build };
})();
