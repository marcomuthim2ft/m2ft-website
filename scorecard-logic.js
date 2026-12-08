/* M2FT Scorecard — shared logic
   Used by scorecard.html AND by audit.mjs so the audit tests the real thing. */
(function (root) {
  var C = {
    SPEED:   { name: "Sprint",  colour: "Cyan",    hex: [127, 212, 255] },
    POWER:   { name: "Power",   colour: "Amber",   hex: [255, 196, 107] },
    AGILITY: { name: "Agility", colour: "Magenta", hex: [255, 143, 208] },
    ENGINE:  { name: "Engine",  colour: "Green",   hex: [127, 224, 168] },
    REST:    { name: "Rest",    colour: "Ink",     hex: [90, 100, 118] },
    CLUB:    { name: "Club",    colour: "Team",    hex: [200, 210, 225] }
  };
  var ORDER = ["SPEED", "POWER", "AGILITY", "ENGINE"];

  var BAND = {
    "8–11": { name: "Foundation", dontexact: "Heavy loading, max-speed chasing, long conditioning blocks.",
      battery: "600–800m run (no maximal aerobic test), 20m sprint with a 10m split, standing long jump and countermovement jump, modified 5-0-5. Scored on technique as much as time." },
    "12–14": { name: "Growth spurt", dontexact: "Personal bests during a growth spurt — coordination dips first, then returns.",
      battery: "30m sprint with 5/10/20m splits, CMJ, standing long jump and 2kg ball throw, 5-0-5 both directions plus single-leg jumps to screen left against right, and the Yo-Yo IR1 for the engine." },
    "15–16": { name: "Development", dontexact: "Specialising into one physical quality at the cost of the others.",
      battery: "30m sprint plus a flying 20m, CMJ and squat jump, 5-0-5 both directions, the 30-15 intermittent fitness test, 6×30m repeat sprints, and five fast rebounds for reactive strength." },
    "17–18": { name: "Performance", dontexact: "Extra volume in-season. Maintenance beats accumulation once fixtures pile up.",
      battery: "40m sprint with splits plus a flying 20m, drop jumps and reactive strength, reactive change of direction, the 30-15 IFT and 6×30m repeat sprints reported as fatigue drop-off." },
    "19–23": { name: "Senior & semi-pro", dontexact: "Generic pre-season blocks that ignore what your numbers already show.",
      battery: "40m sprint plus a flying 30m, a full power set including peak power and reactive strength index, reactive change of direction, the 30-15 IFT or Yo-Yo IR2, and 6×30m repeat sprints." },
    "Adult": { name: "Amateur & returning", dontexact: "Testing day heroics off no training base — the number isn't worth the hamstring.",
      battery: "30m sprint with a flying 20m load-managed around injury history, CMJ and standing long jump, 5-0-5, and the 30-15 IFT — repeat sprints once a base is established." }
  };

  var HEAD = {
    "ENGINE|WIDE": "You're a wide player with a 60-minute engine. The position needs 90.",
    "ENGINE|CENTRAL": "Right profile, wrong fuel tank.",
    "ENGINE|DEFSTRIKER": "Your engine is fine for the role. Your first step isn't.",
    "ENGINE|GK": "Keepers rarely lose games on engine. If you fade late, that's unusual — and fixable.",
    "ENGINE|UNFIXED": "Your fitness is the ceiling — wherever you end up playing.",
    "SPEED|WIDE": "For a wide player, this is the one that costs you.",
    "SPEED|CENTRAL": "Not a sprinter's role — but you're losing the transition.",
    "SPEED|DEFSTRIKER": "You win the duel and lose the race after it.",
    "SPEED|GK": "Your first three steps decide every 1v1. That's the gap.",
    "SPEED|UNFIXED": "Top speed is your gap — and it's the most trainable one you have.",
    "POWER|WIDE": "Wide roles forgive this — until the duel at the back post.",
    "POWER|CENTRAL": "You're getting moved off the ball in the middle third.",
    "POWER|DEFSTRIKER": "This is the one that decides your position.",
    "POWER|GK": "Reach and spring are a keeper's currency. This is the one to fix.",
    "POWER|UNFIXED": "Strength is the gap. In most positions it's fixable in six weeks.",
    "AGILITY|WIDE": "You're fast in a straight line and slow in a phone box.",
    "AGILITY|CENTRAL": "Central midfield is a turning sport. This is your bottleneck.",
    "AGILITY|DEFSTRIKER": "First step decides your duels — and yours is late.",
    "AGILITY|GK": "Keepers live in a five-metre box. Your turning circle is the problem.",
    "AGILITY|UNFIXED": "Change of direction is the gap, and it's the one players never train."
  };
  var UNK = "You don't know where you're losing time. That's the most common answer — and the most expensive.";

  var BODY = {
    ENGINE: "Fading late is rarely a general fitness problem. It's usually a repeat-sprint problem: the first five sprints are fine, the sixth onwards aren't. Standard conditioning doesn't fix it, because the bottleneck isn't your lungs — it's how fast your legs recover between efforts.",
    SPEED: "Acceleration over the first five metres decides duels, second balls and through-balls. It's also the most trainable part of the sprint curve — which is good news, because most players spend their time on top-speed work that never touches it.",
    POWER: "Getting knocked off the ball is rarely about size. It's force production in the first half-second, and how well you use your base. A lighter player with good mechanics wins more duels than a heavier one without them.",
    AGILITY: "Change of direction is the half of agility nobody trains. Players assume it's the same as speed — it isn't. You can be quick over twenty metres and lose every five-metre turn, because turning is a deceleration skill, and deceleration is trainable.",
    UNKNOWN: "Almost every player asked gives this answer. Not through carelessness — because nobody has ever measured them. And here's the trap: when you don't know which marker is holding you back, you train the one you enjoy. The gap never closes, because it was never the one being trained."
  };
  var COST = {
    ENGINE: "the last twenty minutes of every game — the phase where matches are actually decided.",
    SPEED: "every race you should win and every recovery run you don't quite make — the two moments a coach remembers.",
    POWER: "possession in the final third, and the goals that come from a second of hold-up play.",
    AGILITY: "every 50/50 in the middle third, and the second ball you're always a fraction late to.",
    UNKNOWN: "a season. Sometimes the age group where selection actually happens."
  };
  COST.GK = "the saves that look routine on television and aren't — the low one to your left, the second phase after a parry.";
  var CANT = {
    ENGINE: "your actual repeat-sprint drop-off. That needs electronic timing across six efforts, not a questionnaire — two players with identical answers can differ by 12% in how far they fall away.",
    SPEED: "whether your gap is acceleration or top speed. They look identical from the touchline and they train completely differently.",
    POWER: "your force output, and whether one side is materially weaker. Asymmetry is common, invisible, and a known injury risk.",
    AGILITY: "whether the gap is in your legs or your mechanics. Both present the same way and need opposite fixes.",
    UNKNOWN: "everything — which is precisely the point. There's no baseline to train against."
  };

  /* ── exercise library: marker x venue ─────────────────────────── */
  var EX = {
    SPEED: {
      pitch: { title: "Falling starts + 20m fly", kit: "Cones or a wall",
        steps: "Stand tall, let yourself fall forward until you must step, sprint 15m out of the fall. Walk back. Then build 15m and hold a flying 10m at full speed. Full recovery — this is speed, not fitness.",
        dose: "6 falls + 4 flies", time: "12 min" },
      home: { title: "Wall drive + 10m accelerations", kit: "A wall, 10m of space",
        steps: "Hands on a wall, body at 45°, drive one knee up hard for 10 each leg. Then from a two-point start sprint 10m, walk back, repeat. Keep every rep maximal and rest fully.",
        dose: "3×10 drives + 6×10m", time: "12 min" },
      gym: { title: "Sled or band-resisted accelerations", kit: "Sled or heavy band",
        steps: "Load light enough that speed isn't wrecked. Sprint 10–15m against resistance, full recovery, then one unresisted rep to feel the contrast. Stop the moment you slow down.",
        dose: "5 resisted + 2 free", time: "15 min" }
    },
    POWER: {
      pitch: { title: "Broad jump + stick landing", kit: "Nothing",
        steps: "Swing the arms back, jump forward as far as possible, land in a held squat for two seconds without stumbling. Reset fully between jumps. Stop the set if a landing wobbles.",
        dose: "5×3 jumps", time: "10 min" },
      home: { title: "Countermovement jump + pogo hops", kit: "Nothing",
        steps: "Hands on hips, dip and jump as high as you can, land soft and hold. Then 3×20 fast pogo hops, staying tall — ankles only, minimal knee bend.",
        dose: "5×3 jumps + 3×20 pogos", time: "10 min" },
      gym: { title: "Trap-bar or goblet squat jump", kit: "Gym",
        steps: "Light load, 20–30% of bodyweight max. Squat and jump for height, land soft, full reset. Quality over load — if the jump height drops, the set is over.",
        dose: "4×5", time: "12 min" }
    },
    AGILITY: {
      pitch: { title: "5-10-5 shuttle, both sides", kit: "3 cones",
        steps: "Sprint 5m, plant the outside foot, cut back 10m, cut again and finish through the middle. Stay low — the turn happens below the hips. Alternate the starting side every rep.",
        dose: "6 reps · 45s rest", time: "10 min" },
      home: { title: "Lateral shuffle + turn-and-go", kit: "2 shoes or bottles",
        steps: "Shuffle 3m between two markers, four lengths, staying low. Then a turn-and-go: jog in, plant, and accelerate out of a 90° cut on a call. Use a partner or a phone timer to signal.",
        dose: "6 lengths + 6 cuts", time: "10 min" },
      gym: { title: "Lateral bound to stick", kit: "Gym floor space",
        steps: "Bound sideways from one leg, land on the other and hold for a full second without wobbling. This trains the braking half of the turn. Keep sets short and sharp.",
        dose: "4×5 each side", time: "10 min" }
    },
    ENGINE: {
      pitch: { title: "15-15 repeat sprints", kit: "A timer",
        steps: "Sprint hard for 15 seconds, walk for 15. That's one rep. The target is that rep six looks like rep one — the moment it doesn't, the set is over. Do not push through the drop-off.",
        dose: "2 sets × 6", time: "15 min" },
      home: { title: "Shuttle runs on the spot", kit: "5m of space, timer",
        steps: "Sprint 5m out and back repeatedly for 20 seconds, rest 40. Keep the intensity honest — this should feel harder than it looks. Stop when the pace falls away.",
        dose: "6 reps · 40s rest", time: "12 min" },
      gym: { title: "Bike or rower intervals", kit: "Gym",
        steps: "20 seconds all-out, 40 seconds easy, six times. Two sets with three minutes between. The aim is repeatability, not a single best effort — hold back enough to match rep six.",
        dose: "2 sets × 6", time: "18 min" }
    }
  };
  var GK_OVERRIDE = {
    SPEED: { pitch: { title: "Low starts from keeper stance", kit: "Nothing" }, home: { title: "Low starts off a line", kit: "5m of space" }, gym: { title: "Low starts + lateral drive", kit: "Gym floor" } },
    AGILITY: { pitch: { title: "Shuffle + dive reset", kit: "Soft ground" }, home: { title: "Shuffle + get-up speed", kit: "Mat or carpet" }, gym: { title: "Lateral bound + reset", kit: "Gym floor" } },
    POWER: { pitch: { title: "CMJ + single-leg hop", kit: "Nothing" }, home: { title: "CMJ + single-leg hop", kit: "Nothing" }, gym: { title: "Loaded jump + single-leg press", kit: "Gym" } },
    ENGINE: { pitch: { title: "Repeat dive-and-set circuit", kit: "Soft ground" }, home: { title: "Explosive action circuit", kit: "Mat" }, gym: { title: "Bike intervals + get-up circuit", kit: "Gym" } }
  };

  /* ── the week planner ─────────────────────────────────────────── */
  var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // slot quality: how fresh are you on this offset from match day
  function quality(off) {
    if (off === 0) return 0;      // match
    if (off === -1) return 1;     // day before — power only
    if (off === 1) return 2;      // day after — heavy legs
    if (off === 2) return 2;
    if (off === -2) return 5;     // freshest useful day
    if (off === -3) return 5;
    if (off === -4) return 3;
    if (off === -5) return 3;
    return 2;
  }
  var NEED = { SPEED: 4, ENGINE: 3, AGILITY: 2, POWER: 1 };

  function planWeek(ans) {
    var md = (typeof ans.matchDay === "number") ? ans.matchDay : 5;
    var free = (ans.freeDays && ans.freeDays.length) ? ans.freeDays.slice() : [1, 3, 6];
    var venue = ans.venue || "pitch";
    var weak = ans.weak || "UNKNOWN";
    var isGK = ans.pos === "GK";
    var training = (ans.trainingDays || []).slice();

    // build candidate slots for the next 7 days around the match
    var slots = [];
    for (var off = -6; off <= 0; off++) {
      var idx = ((md + off) % 7 + 7) % 7;
      if (idx === md) continue;
      slots.push({ off: off, day: idx, q: quality(off) });
    }
    // only days they're free, and not match day
    slots = slots.filter(function (s) { return free.indexOf(s.day) !== -1 && s.day !== md; });
    slots.sort(function (a, b) { return b.q - a.q; });

    var order = ORDER.slice();
    if (weak !== "UNKNOWN") {
      order = [weak].concat(ORDER.filter(function (k) { return k !== weak; }));
    } else {
      order = ["ENGINE", "SPEED", "POWER", "AGILITY"];
    }

    var used = {}, plan = [], dropped = [];
    order.forEach(function (marker) {
      var need = NEED[marker];
      var slot = null;
      for (var i = 0; i < slots.length; i++) {
        var s = slots[i];
        if (used[s.day]) continue;
        if (s.q < need) continue;
        if (marker === "SPEED" && s.off === -1) continue;
        if (marker === "ENGINE" && s.off === -1) continue;
        slot = s; break;
      }
      if (!slot) { dropped.push(marker); return; }
      used[slot.day] = true;
      var exSet = isGK && GK_OVERRIDE[marker] ? null : EX[marker];
      var base = exSet ? exSet[venue] : null;
      var text = base ? base : null;
      if (!text) {
        // GK override: reuse the outfield steps but swap the title
        text = EX[marker][venue];
        text = { title: GK_OVERRIDE[marker][venue].title + " (keeper)", kit: GK_OVERRIDE[marker][venue].kit, steps: text.steps, dose: text.dose, time: text.time };
      }
      plan.push({
        day: slot.day, dayName: DAYS[slot.day], off: slot.off, q: slot.q,
        marker: marker, colour: C[marker].colour, hex: C[marker].hex,
        title: text.title, steps: text.steps, dose: text.dose, time: text.time, kit: text.kit,
        role: slot.off === -1 ? "Sharp and short — the day before" : slot.off === 1 ? "Flush the legs — the day after" : slot.off === -2 || slot.off === -3 ? "Freshest legs of the week — the session that matters" : "Away from the match — full effort"
      });
    });

    // ── age-band gating: a 9-year-old never gets a max-speed or repeat-sprint session
    var band = ans.band || "Adult";
    var young = (band === "8\u201311" || band === "12\u201314");
    plan.forEach(function (s) {
      s.bandNote = "";
      if (band === "8\u201311") {
        if (s.marker === "ENGINE") {
          s.title = "Easy continuous run + games";
          s.steps = "A steady 6\u20138 minute run at a pace you could talk through, then two or three short games \u2014 tag, chase, small-sided. No sprinting to exhaustion. At this age the engine work is play, not intervals.";
          s.dose = "6\u20138 min + games"; s.time = "15 min"; s.kit = "A field";
          s.bandNote = "At 8\u201311 there is no maximal aerobic test and no interval work \u2014 we build the habit, not the tank.";
        }
        if (s.marker === "SPEED") {
          s.title = "10m accelerations only";
          s.steps = "From a standing start, sprint 10m and walk back. That is the whole session. No flying sprints, no 40m \u2014 at this age we coach the first three steps, not top speed.";
          s.dose = "6 \u00d7 10m"; s.time = "8 min";
          s.bandNote = "Max-speed chasing is off the table at this age. Acceleration and technique only.";
        }
        if (s.marker === "POWER") {
          s.title = "Jump and land, technique first";
          s.steps = "Standing long jump and small two-foot hops, landing softly and holding for a second. Scored on how you land, not how far. Stop the moment a landing looks messy.";
          s.dose = "4 \u00d7 3 jumps"; s.time = "8 min";
          s.bandNote = "No loaded jumps and no drop jumps. Landing control is the whole point.";
        }
      }
      if (band === "12\u201314") {
        if (s.marker === "SPEED") {
          s.steps = s.steps.replace(/flying 10m at full speed/i, "20m build");
          s.bandNote = "No true max-velocity work during a growth spurt \u2014 coordination dips first, then returns.";
        }
        if (s.marker === "ENGINE") {
          s.bandNote = "Cap the sets at six. During a growth spurt we build the base, we don\u2019t chase personal bests.";
        }
      }
    });

    plan.sort(function (a, b) { return a.day - b.day; });

    // fill the rest of the week
    var week = [];
    for (var d = 0; d < 7; d++) {
      var m = plan.filter(function (p) { return p.day === d; })[0];
      if (d === md) {
        week.push({ day: d, dayName: DAYS[d], kind: "match" });
      } else if (m) {
        week.push({ day: d, dayName: DAYS[d], kind: "session", s: m });
      } else if (training.indexOf(d) !== -1) {
        week.push({ day: d, dayName: DAYS[d], kind: "club" });
      } else {
        week.push({ day: d, dayName: DAYS[d], kind: "rest" });
      }
    }
    return { week: week, plan: plan, dropped: dropped, matchDay: md };
  }

  function diagnose(ans) {
    var wk = ans.weak || "UNKNOWN";
    var pos = ans.pos || "UNFIXED";
    var band = ans.band || "Adult";
    var head = wk === "UNKNOWN" ? UNK : (HEAD[wk + "|" + pos] || HEAD[wk + "|UNFIXED"]);
    var posName = { GK: "Goalkeeper", WIDE: "Wide defender / midfielder", CENTRAL: "Central midfielder", DEFSTRIKER: "Defender / striker", UNFIXED: "Position not fixed" }[pos];
    return {
      wk: wk, pos: pos, band: band, bandName: BAND[band].name,
      head: head, posName: posName,
      body: BODY[wk] || BODY.UNKNOWN,
      cost: "Right now, this marker is costing you " + ((wk === "POWER" && pos === "GK") ? COST.GK : (COST[wk] || COST.UNKNOWN)),
      cant: CANT[wk] || CANT.UNKNOWN,
      battery: BAND[band].battery,
      dont: BAND[band].dontexact
    };
  }

  var api = { C: C, ORDER: ORDER, BAND: BAND, HEAD: HEAD, BODY: BODY, COST: COST, CANT: CANT,
              EX: EX, DAYS: DAYS, diagnose: diagnose, planWeek: planWeek, UNK: UNK, NEED: NEED };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.M2FTLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
