/* M2FT Scorecard — shared logic
   Used by scorecard.html AND by audit.mjs so the audit tests the real thing. */
(function (root) {
  var C = {
    SPEED:   { name: "Speed",  colour: "Blue",    hex: [77, 141, 255] },
    POWER:   { name: "Power",   colour: "Yellow",   hex: [255, 201, 60] },
    AGILITY: { name: "Agility", colour: "Red", hex: [229, 72, 77] },
    ENGINE:  { name: "Engine",  colour: "Green",   hex: [63, 191, 106] },
    REST:    { name: "Rest",    colour: "Ink",     hex: [90, 100, 118] },
    CLUB:    { name: "Club",    colour: "Team",    hex: [200, 210, 225] }
  };
  var ORDER = ["SPEED", "POWER", "AGILITY", "ENGINE"];

  var BAND = {
    "8–11": { name: "Foundation", dontexact: "Heavy loading, max-speed chasing, long conditioning blocks.",
      battery: "600–800m run (no maximal aerobic test), 20m sprint with a 10m split, standing long jump and countermovement jump, modified 5-0-5. Scored on technique as much as time. Deceleration: sprint-to-stop over 10m. Plus a filmed landing screen." },
    "12–14": { name: "Growth spurt", dontexact: "Personal bests during a growth spurt — coordination dips first, then returns.",
      battery: "30m sprint with 5/10/20m splits, countermovement and standing long jump, 5-0-5 both directions plus single-leg jumps to screen left against right, and the Yo-Yo IR1 for the engine. Deceleration: sprint-to-stop over 15m. Plus a filmed landing screen." },
    "15–16": { name: "Development", dontexact: "Specialising into one physical quality at the cost of the others.",
      battery: "30m sprint plus a flying 20m, CMJ and squat jump, 5-0-5 both directions, the 30-15 intermittent fitness test, 6×30m repeat sprints, and five fast rebounds for reactive strength. Deceleration: sprint-to-stop over 20m. Plus a filmed landing screen." },
    "17–18": { name: "Performance", dontexact: "Extra volume in-season. Maintenance beats accumulation once fixtures pile up.",
      battery: "40m sprint with splits plus a flying 20m, drop jumps and reactive strength, reactive change of direction, the 30-15 IFT and 6×30m repeat sprints reported as fatigue drop-off. Deceleration: sprint-to-stop over 20m. Plus a filmed landing screen." },
    "19–23": { name: "Senior & semi-pro", dontexact: "Generic pre-season blocks that ignore what your numbers already show.",
      battery: "40m sprint plus a flying 30m, a full power set including peak power and reactive strength index, reactive change of direction, the 30-15 IFT or Yo-Yo IR2, and 6×30m repeat sprints. Deceleration: sprint-to-stop over 20m. Plus a filmed landing screen." },
    "Adult": { name: "Amateur & returning", dontexact: "Testing day heroics off no training base — the number isn't worth the hamstring.",
      battery: "30m sprint with a flying 20m load-managed around injury history, CMJ and standing long jump, 5-0-5, and the 30-15 IFT — repeat sprints once a base is established. Deceleration: sprint-to-stop over 20m. Plus a filmed landing screen." }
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

  /* ── exercise library: band x marker x 3 options (v = venue) ──────
     SOLO ONLY. Nothing here needs a second person, a team, or a coach.
     Every cue comes from a phone timer, a ball you roll yourself, or the
     clock. Three options per marker per band so the planner rotates. */
  var EXB = {
    "8–11": {
      SPEED: [
        { v:"any", title:"10-metre standing starts", kit:"Cones or a chalk line", steps:"Stand still, one foot forward. Go on a clap from your own phone timer and sprint 10 metres, then walk back. Judge it on the first three steps, not the finish.", dose:"6 × 10m", time:"8 min", note:"At 8–11 we coach acceleration technique and nothing else. No flying sprints, no 40 metres." },
        { v:"any", title:"Starts from four positions", kit:"Nothing", steps:"Start lying face down, then seated, then on your knees, then standing. Sprint 10 metres from each and walk back. The different starts force a different first step every time.", dose:"4 × 4 starts", time:"10 min", note:"Variety is the whole point — each start teaches a different first step." },
        { v:"any", title:"Gentle hill accelerations", kit:"A small slope", steps:"Find a slight uphill, 10 to 15 metres. Sprint up it, walk down slowly. The hill shortens the stride and teaches a strong push without ever reaching top speed.", dose:"6 × 10–15m", time:"10 min", note:"Uphill keeps the speed low and the force high — the right mix before puberty." }
      ],
      POWER: [
        { v:"any", title:"Jump and stick", kit:"Nothing", steps:"Swing the arms and jump forward, then freeze in a squat for two seconds without wobbling. Judge how you land, not how far. Stop as soon as a landing looks messy.", dose:"4 × 3 jumps", time:"8 min", note:"No loaded jumps and no drop jumps. Landing control is the whole session." },
        { v:"any", title:"Pogo hops", kit:"Nothing", steps:"Stay tall, hands on hips, bounce off the ankles only — small, fast hops with minimal knee bend. Three sets of fifteen, full rest between.", dose:"3 × 15", time:"6 min", note:"Ankle stiffness is the foundation everything else is built on." },
        { v:"any", title:"Hopscotch and single-leg hops", kit:"Chalk, tape or cones", steps:"Hop through a simple pattern on one leg, then the other, sticking each landing. Phone propped against a bag if you want to watch it back.", dose:"3 rounds each leg", time:"8 min", note:"Single-leg control at this age is where most future asymmetry gets caught early." }
      ,
        { v:"any", title:"Land quiet, then quiet again", kit:"A step or a low bench", steps:"Step off a low step with both feet, land, and freeze for three seconds. Eight landings. Judge it on noise and on where the knees point, not on height. If you can hear the landing, it was heavy.", dose:"3 × 8 landings", time:"6 min", note:"At this age landing control comes before jump height. Practise it while it is still easy to change." }
      ],
      AGILITY: [
        { v:"any", title:"Box sprints, turn at every corner", kit:"4 cones", steps:"Set a 10-metre box. Sprint one side, turn sharply at the corner, sprint the next. Four laps is one round. Stay low through the turn and don't round the corner wide.", dose:"4 rounds", time:"10 min", note:"Turning is the skill; the sprint is only how you arrive at it." },
        { v:"any", title:"Cone slalom, walk to jog to run", kit:"6 cones", steps:"Weave through six cones, building from a walk to a jog to a hard run across three passes. Stay low through the turns. The quality of the turn matters, not the speed of the run.", dose:"3 passes each pace", time:"8 min" },
        { v:"any", title:"Stop dead on a line", kit:"A chalk line or 2 cones", steps:"Sprint 10 metres and come to a complete stop within two steps at the line, holding for a second. Walk back. The goal is stopping under control, not slowing down early.", dose:"8 reps", time:"8 min", note:"Stopping is the half of turning children never practise on purpose." }
      ],
      ENGINE: [
        { v:"any", title:"Talking-pace run", kit:"A watch", steps:"Run steadily for six to eight minutes at a pace where you could hold a conversation out loud. If you are too breathless to talk, slow down. The point is the habit, not the effort.", dose:"6–8 min", time:"10 min", note:"There is no maximal aerobic test and no interval work at this age — we build the habit, not the tank." },
        { v:"any", title:"Movement circuit: run, skip, hop, jog", kit:"Nothing", steps:"One minute of each — run, skip, hop on both feet, jog — then repeat. Six minutes of moving with no hard sprinting. Rest when you need to, then start again.", dose:"6 × 1 min", time:"10 min", note:"Moving in different ways builds coordination and the engine at the same time." },
        { v:"any", title:"Ball dribble circuit", kit:"A ball, 4 cones", steps:"Dribble a ball around a four-cone circuit for eight minutes, walking the corners when you need to. Keep the ball close and keep moving.", dose:"8 min", time:"10 min", note:"At this age engine work should feel like play with a ball, not intervals on a track." }
      ]
    },
    "12–14": {
      SPEED: [
        { v:"any", title:"10m acceleration into a 20m build", kit:"Cones", steps:"From a three-point start, sprint 10 metres hard, then let the next 10 build to about 90 per cent. Walk back. We stop before top speed on purpose.", dose:"6 × 30m", time:"12 min", note:"No true max-velocity work during a growth spurt — coordination dips first, then returns." },
        { v:"home", title:"Wall drill + 15m acceleration", kit:"A wall, 15m of space", steps:"Hands on a wall, body at 45 degrees, drive each knee up hard ten times per leg. Then sprint 15 metres from a standing start, walk back, repeat.", dose:"3×10 + 6×15m", time:"12 min" },
        { v:"any", title:"Band-resisted 10 metres", kit:"A light band tied to a post and a waist loop", steps:"Loop a light band around a post and the other end around your waist. Sprint 10 metres against the pull, walk back, then one free rep. If your stride shortens badly, the band is too strong.", dose:"5 resisted + 2 free", time:"10 min", note:"Tie it to a post or goalpost — no second person needed. Light resistance only; heavy sled work waits until after the growth spurt." }
      ],
      POWER: [
        { v:"any", title:"Countermovement jump + stick", kit:"Nothing", steps:"Hands on hips, dip and jump as high as you can, land soft and hold for two seconds. Reset fully between jumps. Judge the landing first.", dose:"4 × 3", time:"10 min" },
        { v:"any", title:"Single-leg hop and stick", kit:"Nothing, plus a phone", steps:"Hop forward on one leg, stick the landing, then repeat on the other side. Three each side. Prop your phone against a bag and film it so you can compare the two legs.", dose:"3 × 3 each leg", time:"10 min", note:"A gap of about 15 per cent between sides is a flag to look into, never a label on a child." },
        { v:"any", title:"Broad jump with a held landing", kit:"A tape measure", steps:"Jump as far as you can, land and hold. Measure it so you can compare weeks later — not so you can chase it every session.", dose:"4 × 3", time:"8 min", note:"Record it, don't chase it. During a growth spurt the number can go backwards for a while and that is normal." }
      ,
        { v:"any", title:"Drop, land, stick", kit:"A step or low box", steps:"Step off a low step, land on both feet, and hold the landing still for three seconds before standing up. Eight landings, judged on quietness and knee position, not on how high you jumped.", dose:"3 × 8 landings", time:"8 min", note:"If a knee drifts inward, slow the whole thing down. This is the screen, practised." }
      ],
      AGILITY: [
        { v:"any", title:"5-10-5 at 70, then 90 per cent", kit:"3 cones", steps:"Run the shuttle at about 70 per cent for three reps, then at 90 for three more. Stay low, plant the outside foot, and alternate the starting side.", dose:"3 + 3 reps", time:"10 min", note:"Technical first, then fast. The order matters more than the volume." },
        { v:"any", title:"Turn and go at the gate", kit:"2 cones", steps:"Jog towards a gate of two cones, plant and cut 90 degrees as you reach it. Alternate which way you turn each rep so you cannot settle into one side.", dose:"8 cuts", time:"10 min" },
        { v:"any", title:"Sprint and stop in three steps", kit:"Cones", steps:"Sprint 10 metres and come to a complete stop within three steps, staying balanced. Add a turn out of the stop once the plain version is clean.", dose:"8 reps", time:"8 min", note:"This is the deceleration base that keeps knees and ankles intact through the growth spurt." }
      ,
        { v:"any", title:"Brake in three steps", kit:"2 cones, a tape measure", steps:"Sprint 15 metres through the second cone, then stop dead in three steps. Mark where your heel lands and measure it back to the cone. Walk back, reset, go again. Six reps, and stop when the distance starts growing.", dose:"6 × 15m to stop", time:"10 min", note:"Braking is its own skill. Children who never practise it brake late and long — the exact pattern that loads knees." }
      ],
      ENGINE: [
        { v:"any", title:"15-15 repeat runs, capped at six", kit:"A phone timer", steps:"Run hard for 15 seconds, walk 15. Six reps is the whole set — we do not chase a seventh at this age. Aim for rep six to look like rep one.", dose:"2 × 6", time:"15 min", note:"Cap the sets at six. We build the base, we don't chase personal bests." },
        { v:"any", title:"Fartlek: one hard, one easy", kit:"A phone timer", steps:"One minute at a good hard pace, one minute easy jog. Six pairs. Rhythm matters more than speed — no rep should be a sprint.", dose:"6 × (1 hard + 1 easy)", time:"14 min" },
        { v:"any", title:"20m shuttle sets", kit:"2 cones", steps:"Run 20 metres out and back six times at a strong but repeatable pace. Two sets, three minutes between. Slow down and the set is over.", dose:"2 × 6", time:"12 min" }
      ]
    },
    "15–16": {
      SPEED: [
        { v:"any", title:"Build 15 + flying 20", kit:"Cones", steps:"Build up over 15 metres and hold full speed through the next 20. Full recovery — three to four minutes between reps on your phone timer. This is a speed session, not fitness.", dose:"4 × 35m", time:"15 min", note:"First band that gets true max-velocity work, and only with full recovery between reps." },
        { v:"any", title:"Falling starts", kit:"Nothing", steps:"Stand tall, let yourself fall forward until you have to step, then sprint 20 metres out of the fall. Walk back and take full rest.", dose:"6 × 20m", time:"12 min" },
        { v:"any", title:"Sled 15m + free 15m contrast", kit:"A sled or heavy band tied to a post", steps:"Sprint 15 metres resisted, rest, then 15 metres free. The contrast teaches the legs to turn force into speed. Stop when the free rep no longer feels faster.", dose:"4 + 4", time:"15 min" }
      ],
      POWER: [
        { v:"any", title:"Drop jump from a low box", kit:"A 30cm box", steps:"Step off, land on both feet, and rebound straight up as fast as you can. Keep the contact short. Quality falls away quickly, so six is plenty.", dose:"4 × 4", time:"12 min", note:"First proper plyometrics. Box low, contacts few, every landing watched." },
        { v:"gym", title:"Loaded jump, light", kit:"Gym, trap bar or dumbbells", steps:"With about 20 to 30 per cent of bodyweight, squat and jump for height, land soft, reset fully. If jump height drops, the set is finished.", dose:"4 × 4", time:"12 min" },
        { v:"any", title:"Lateral bounds for distance", kit:"Nothing", steps:"Bound sideways from one leg to the other, covering as much ground as you can, and stick each landing for a second. This trains the braking half of every turn.", dose:"4 × 5 each side", time:"10 min" }
      ,
        { v:"any", title:"Landing mechanics circuit", kit:"A 30cm box, phone", steps:"Three stations: drop and stick, single-leg hop and stick each side, lateral bound with a held landing. Six reps each. Film one set from the front — knees track over toes or they do not.", dose:"3 × 6 each", time:"12 min", note:"This is the session that changes a landing screen score. Once a week, not once a block." }
      ],
      AGILITY: [
        { v:"any", title:"Ball-roll reaction cut", kit:"A ball, 3 cones", steps:"Roll or throw the ball away at an angle so it runs across you. Sprint and cut to reach it before it stops. Alternate the side you release it. Six reps each way, full recovery.", dose:"12 reps", time:"12 min", note:"The reaction is real because the ball never quite goes where you planned." },
        { v:"any", title:"T-drill with hard turns", kit:"4 cones", steps:"Sprint forward to the middle cone, shuffle right, shuffle left, then backpedal to the start. Stay low, keep the turns sharp, three rounds with a minute's rest.", dose:"3 rounds", time:"12 min" },
        { v:"any", title:"Push, cut and accelerate", kit:"A ball, 2 cones", steps:"Push the ball past a cone, cut 90 degrees after it and accelerate five metres onto it. Alternate sides every rep so both feet get the work.", dose:"8 each side", time:"12 min" }
      ,
        { v:"any", title:"Sprint and stop, measured", kit:"Cones, tape measure, phone", steps:"Sprint 20 metres flat out, then brake to a complete standstill. Measure the stop distance and write it down. Three efforts with two minutes between. Film one side-on to see whether you brake on the step before the last.", dose:"3 × 20m to stop", time:"12 min", note:"Track the distance, not how it felt. A shorter stop from the same approach is the only progress that counts." }
      ],
      ENGINE: [
        { v:"any", title:"15-15 repeat sprints", kit:"A phone timer", steps:"Sprint 15 seconds, walk 15. Two sets of six, four minutes between sets. Rep six should still look like rep one — if it does not, stop the set.", dose:"2 × 6", time:"15 min" },
        { v:"any", title:"30-15 intervals", kit:"Cones, phone timer", steps:"Thirty seconds hard, fifteen seconds walk, until you have done four to six minutes of work. The work-to-rest ratio is the whole test, so keep it honest.", dose:"4–6 min of work", time:"15 min", note:"This is the format the testing day uses — training it is what makes your test mean something." },
        { v:"gym", title:"Bike or rower intervals", kit:"Gym", steps:"Twenty seconds hard, forty easy, six times, two sets. Hold back enough to match rep six — repeatability is the target, not one best effort.", dose:"2 × 6", time:"18 min" }
      ]
    },
    "17–18": {
      SPEED: [
        { v:"any", title:"Build 30 + flying 30", kit:"Cones", steps:"Build over 30 metres, then hold maximum speed for the next 30. Four to five minutes rest between reps. Anything less and it stops being speed.", dose:"4 × 60m", time:"20 min", note:"Full-speed work only survives on full recovery. Short rests turn this into a fitness session." },
        { v:"any", title:"Heavy sled 20m + free 20m", kit:"A sled or loaded band", steps:"Load it heavy enough that the first three steps are genuinely slow, sprint 20 metres, then contrast with a free 20. Six of each, full recovery.", dose:"6 + 6", time:"18 min" },
        { v:"any", title:"Falling start with filmed splits", kit:"Cones, a phone", steps:"Fall into a 40 metre sprint with your phone on a bag filming from the side. Play it back and count frames at each 10 metre mark. It shows exactly where you leak speed — usually the transition, not the top end.", dose:"4 × 40m", time:"16 min", note:"Filming is the most accurate way to read this — you can slow it down frame by frame." }
      ],
      POWER: [
        { v:"any", title:"Depth jump to broad jump", kit:"A 40cm box", steps:"Step off the box, land, and immediately bound forward as far as possible. Stick the landing. Five reps is a full set — depth jumps are potent, not frequent.", dose:"4 × 5", time:"15 min" },
        { v:"gym", title:"Loaded jump, moderate", kit:"Gym, trap bar", steps:"Thirty to forty per cent of bodyweight, five jumps, land soft, full reset. Stop the moment height drops or the landing gets noisy.", dose:"4 × 5", time:"15 min" },
        { v:"any", title:"Single-leg hop for distance + stick", kit:"A tape measure", steps:"Three hops on one leg for maximum total distance, then the other. Measure both. More than a ten per cent gap is worth fixing before it becomes an injury.", dose:"3 × 3 each leg", time:"12 min", note:"Compare the two legs, not just the distance. The size of the gap is the finding." }
      ,
        { v:"any", title:"Rebound and reset", kit:"A 40cm box", steps:"Step off, land, rebound straight up as fast as you can, then reset fully between reps. Five reps is a set, four sets. Stop the moment the landing gets loud.", dose:"4 × 5", time:"12 min", note:"Reactive strength without a screen result is guesswork. Pair it with a filmed landing so both improve together." }
      ],
      AGILITY: [
        { v:"any", title:"Ball-roll cut at pace", kit:"A ball, 4 cones", steps:"Roll the ball hard at an angle and sprint to cut it off before it slows. Twelve reps, alternating sides. The harder you roll it, the harder the cut has to be.", dose:"12 reps", time:"14 min" },
        { v:"any", title:"Slalom gate cuts", kit:"6 cones, a ball", steps:"Dribble at pace through six cones, then cut hard out of the last one and accelerate ten metres. Four rounds each direction.", dose:"8 rounds", time:"14 min" },
        { v:"any", title:"Wall return, turn and go", kit:"A ball, a wall, 3 cones", steps:"Pass the ball into a wall, take the rebound with your back to a cone, turn past it in one movement and accelerate five metres. Both directions, both feet.", dose:"8 each side", time:"12 min", note:"The wall is the passer — set your own timing." }
      ,
        { v:"any", title:"Flying 20 into a stop", kit:"Cones, tape measure", steps:"Build 20 metres to near top speed, then brake to a stop inside the marked zone. Full recovery between efforts — this is a quality session, not conditioning. Four efforts, side-on film on the first.", dose:"4 × flying 20 to stop", time:"14 min", note:"Top-speed braking is where the hamstring and knee work hardest. Never in the last ten minutes of a session." }
      ],
      ENGINE: [
        { v:"any", title:"6×30m repeat sprints with drop-off", kit:"Cones, phone timer", steps:"Six 30 metre sprints with twenty seconds between. Time every rep. If rep six is more than five per cent slower than your best, that is your real limit — stop there next time.", dose:"2 sets of 6", time:"18 min", note:"The drop-off percentage is the number that matters. More than five per cent means the set was too big." },
        { v:"any", title:"30-15 intermittent", kit:"Cones, phone timer", steps:"Thirty seconds hard, fifteen walk, six to eight minutes of work. This is the format the testing day uses, so training it makes your test meaningful.", dose:"6–8 min", time:"18 min" },
        { v:"gym", title:"4×4 minute intervals", kit:"Bike or rower", steps:"Four minutes hard, three easy, four rounds. Hard means you could not hold it much past the fourth minute. It builds the top end that short intervals miss.", dose:"4 × 4 min", time:"25 min" }
      ]
    },
    "19–23": {
      SPEED: [
        { v:"any", title:"Flying 30 with full recovery", kit:"Cones", steps:"Build over 30, hold maximum for 30, then rest five minutes. Three to four reps. If you cannot hit the same speed on rep three, you have trained fitness, not speed.", dose:"4 × 60m", time:"20 min", note:"Senior speed is maintained, not built. Two quality exposures a week is the ceiling." },
        { v:"any", title:"Heavy sled + contrast", kit:"A sled or loaded band", steps:"Heavy 20 metres, then a free 20. Load so the start is slow but the posture holds. Six pairs, full recovery, and stop when the free rep is no longer faster.", dose:"6 + 6", time:"18 min" },
        { v:"any", title:"Curved and arcing sprints", kit:"Cones", steps:"Sprint 30 metres along a gentle arc, both directions. Straight-line speed rarely decides football — holding it while turning does.", dose:"6 each way", time:"16 min" }
      ],
      POWER: [
        { v:"any", title:"Depth jump, higher box", kit:"A 50–60cm box", steps:"Step off, land, rebound immediately for height. Short contacts, full recovery. Six reps maximum per set — this is the most potent thing in the programme and the easiest to overdo.", dose:"4 × 4", time:"15 min", note:"Highest-intensity plyometric in the programme. Never after conditioning, never on sore legs." },
        { v:"gym", title:"Trap-bar jump, loaded", kit:"Gym", steps:"Thirty to forty per cent of bodyweight, four jumps for height, land soft. This is a peak-power stimulus: do it fresh, never tired.", dose:"4 × 4", time:"15 min" },
        { v:"any", title:"Box jump to broad jump contrast", kit:"A box, open space", steps:"One box jump for height, then immediately one broad jump for distance. Four pairs, full recovery. The contrast is the stimulus — stop when the broad jump shortens.", dose:"4 × 2", time:"14 min", note:"A solo replacement for loaded Olympic work: same contrast effect, no coach or bar needed." }
      ,
        { v:"any", title:"Single-leg landing control", kit:"A low box", steps:"Hop off the box onto one leg and hold for three seconds, then repeat the other side. Three sets of five each. Compare sides — a landing that looks different left to right is the finding, not the number.", dose:"3 × 5 each leg", time:"12 min", note:"Most non-contact knee injuries happen on one leg. This is the cheapest insurance in the programme." }
      ],
      AGILITY: [
        { v:"any", title:"Random-beep cuts", kit:"A phone, 4 cones", steps:"Start the timer at m2ftperformance.com/beep and set it to random cuts. Shuffle inside a small box; on each beep, plant and sprint five metres out and back. Sixteen reps, full recovery between efforts.", dose:"16 reps", time:"15 min", note:"The beep decides when — that is the part you cannot plan for." },
        { v:"any", title:"Dribble, cut, finish", kit:"A ball, 2 cones, a goal or a wall", steps:"Dribble at pace past a cone, cut inside and shoot or strike within three touches. Ten reps, alternating the cut direction.", dose:"10 reps", time:"15 min" },
        { v:"any", title:"Cut with the ball at speed", kit:"A ball, 4 cones", steps:"Dribble at pace through a gate, cut sharply at the second cone and accelerate out. Both feet, both directions, full recovery between reps.", dose:"8 each side", time:"14 min" }
      ,
        { v:"any", title:"Eccentric braking ladder", kit:"Cones, tape measure", steps:"Three sets of three stops from increasing approaches — 10, 15 and 20 metres — all stopping inside the same three-metre box. Walk back between each. The short approach teaches position, the long one teaches force.", dose:"3 × 3 stops", time:"15 min", note:"If the last stop is longer than the first from the same distance, you are fatigued. End the set." }
      ],
      ENGINE: [
        { v:"any", title:"Yo-Yo style shuttle sets", kit:"Cones, phone timer", steps:"Progressive shuttle runs on a timed beep, stopping when you cannot reach the line twice. One set. This is the closest training to the test itself.", dose:"1 set to failure", time:"18 min" },
        { v:"any", title:"8×30m repeat sprints", kit:"Cones, phone timer", steps:"Eight 30 metre sprints, twenty seconds between, two sets. Track the drop-off across the set — it is the most football-specific number you own.", dose:"2 × 8", time:"20 min" },
        { v:"gym", title:"4×4 minute intervals", kit:"Bike or rower", steps:"Four minutes hard, three easy, four rounds. A weekly top-up that costs your legs less than running does, which matters if you play Saturday.", dose:"4 × 4 min", time:"25 min" }
      ]
    },
    "Adult": {
      SPEED: [
        { v:"any", title:"20m accelerations, progressive", kit:"Cones", steps:"Six 20 metre accelerations at about 85 per cent, walking back. Week one is technique; add speed only when the legs feel springy the next day.", dose:"6 × 20m", time:"12 min", note:"Returning after a layoff, tendons adapt slower than muscles. Build up before you sprint flat out." },
        { v:"any", title:"Build 20 + flying 10", kit:"Cones", steps:"Build over 20 metres and hold top speed for 10. Four reps with full recovery. Short, sharp, and kind to a body that has not sprinted in a while.", dose:"4 × 30m", time:"12 min" },
        { v:"any", title:"Hill sprints", kit:"A slope", steps:"Ten to fifteen metres uphill, walk down, six reps. Uphill sprinting loads the legs hard with much less hamstring risk than flat-out running.", dose:"6 reps", time:"12 min", note:"The safest hard sprinting there is for a player coming back — no top speed, all force." }
      ],
      POWER: [
        { v:"any", title:"Countermovement jump", kit:"Nothing", steps:"Hands free, dip and jump for height, land soft and reset. Five sets of three with full rest.", dose:"5 × 3", time:"10 min" },
        { v:"any", title:"Box jump, step down", kit:"A low box", steps:"Jump onto a low box, land softly, then step down — never jump down. Eight reps. Stepping down protects the Achilles and knees while you rebuild tolerance.", dose:"3 × 8", time:"10 min", note:"Always step down. Jumping down is where returning players tear something." },
        { v:"any", title:"Broad jump + stick", kit:"Nothing", steps:"Jump forward, land, hold for two seconds. Four sets of three. It teaches the braking you need for turning, which is what most returning players lose first.", dose:"4 × 3", time:"8 min" }
      ,
        { v:"any", title:"Controlled landing ladder", kit:"A low step", steps:"Drop and stick, then drop and stick on one leg each side, then a small lateral hop with a held landing. Six reps each stage. Stop when the landing stops being quiet.", dose:"3 × 6 each", time:"12 min", note:"Coming back after time out? Start on the floor, no step, until every landing is silent." }
      ],
      AGILITY: [
        { v:"any", title:"5-0-5 at a controlled pace", kit:"3 cones", steps:"The shuttle, both directions, at about 80 per cent. Six reps each way. Don't chase a time in the first month — chase clean footwork.", dose:"12 reps", time:"12 min", note:"Weeks one to four are about tolerance, not performance." },
        { v:"any", title:"Turn and go at the cone", kit:"3 cones", steps:"Jog in, plant at the cone, turn 90 degrees and accelerate out. Eight reps each direction, alternating so both legs lead.", dose:"16 reps", time:"10 min" },
        { v:"any", title:"Lateral shuffle + stick", kit:"2 markers", steps:"Shuffle three metres between markers, four lengths, staying low. Then stop dead and hold. Three rounds.", dose:"3 rounds", time:"8 min" }
      ,
        { v:"any", title:"Descending braking sets", kit:"Cones, tape measure", steps:"Three stops each from 20, 15 and 10 metres, all inside a three-metre box. Full walk back. Stop if a knee or hamstring complains.", dose:"3 × 3 stops", time:"15 min", note:"Returning from injury? Halve the approach distances for the first month, then build back." }
      ],
      ENGINE: [
        { v:"any", title:"4×4 minute tempo", kit:"A watch", steps:"Four minutes at a pace you could just about hold, three minutes easy, four rounds. The most reliable way to rebuild aerobic fitness without wrecking your legs.", dose:"4 × 4 min", time:"28 min", note:"Tempo, not intervals. Fast enough to build the engine, slow enough to survive the week." },
        { v:"any", title:"15-15, capped at six", kit:"A phone timer", steps:"Fifteen seconds hard, fifteen walk, six reps, two sets. Cap it — returning players recover slower than they expect.", dose:"2 × 6", time:"15 min" },
        { v:"gym", title:"Bike intervals", kit:"Gym or a bike", steps:"Twenty seconds hard, forty easy, eight times. Joint-friendly conditioning that will not leave you sore for the weekend game.", dose:"8 reps", time:"16 min" }
      ]
    }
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

  /* ---------- HOW MANY SESSIONS A BAND CAN ABSORB ----------
     Lloyd & Oliver: youth athletes need 2-3 quality sessions a week,
     not a full adult programme. The planner will not add more than
     the band can recover from, however many free days are offered. */
  var CAP = { "8\u201311": 2, "12\u201314": 3, "15\u201316": 3,
              "17\u201318": 3, "19\u201323": 4, "Adult": 3 };

  /* ---------- YOUR KEY 3 EXERCISES ----------
     Every training session is exactly three exercises, never more.
     A marker's pool is 3-4 drills; we take three of them, in the
     order the library was written (which is a progression), and
     slide the window weekly so a 4-deep pool gives three different
     sessions across three weeks. A 3-deep pool is the session. */

  /* ===== LIBRARY EXPANSION + AGE-BAND GUARDRAILS =====
     Pools were 3 deep in most markers, so Your Key 3 Exercises produced the same
     session every week. These additions bring every pool to 5-6 so the
     weekly rotation actually rotates, and add home/gym venues. */
  (function () {
    var X = {"8–11": {"SPEED": [{"v": "home", "title": "Wall march, slow and tall", "kit": "A wall", "steps": "Put your hands on the wall at shoulder height and lean in slightly. Lift one knee to hip height, put it down under your hip, then the other. Do it slowly enough that your top half does not bounce.", "dose": "3 × 6 each leg", "time": "5 min", "note": "Teaches lean and knee drive with no running at all."}, {"v": "any", "title": "Skipping for rhythm", "kit": "Nothing", "steps": "Skip forwards for ten steps, counting a steady one-two on each foot. Keep the skips small and quiet, then turn and skip back. If you hear a heavy thud, you are jumping too high.", "dose": "6 × 10 steps", "time": "5 min", "note": "Rhythm before speed. A rushed skip is the fault to catch."}, {"v": "any", "title": "Sideways start, turn and go 5m", "kit": "Cones", "steps": "Stand side-on to a 5m lane. Turn your feet and hips to face the lane, then run the 5m smoothly. Do three starting from each side and look for the turn happening before you speed up.", "dose": "6 × 5m, 3 each side", "time": "7 min", "note": "Adds a different first step without chasing a time."}], "POWER": [{"v": "any", "title": "Short standing long jump", "kit": "Chalk or tape", "steps": "Mark a line and stand behind it with both feet level. Swing your arms and jump forwards a short way, landing on both feet and holding still for three seconds. Shorten the jump if you need an extra step to stay balanced.", "dose": "3 × 4 jumps", "time": "5 min", "note": "Rehearses the standing long jump test without chasing distance."}, {"v": "any", "title": "Jump for height, reach and stick", "kit": "A wall", "steps": "Stand beside a wall and jump straight up, reaching one hand as high as you can. Land on both feet and hold for three seconds before the next one. Check that your knees stay over your toes on every landing.", "dose": "4 × 3 jumps", "time": "5 min", "note": "Height with a controlled landing, which is the whole point at this age."}], "AGILITY": [{"v": "home", "title": "Sideways step in and out", "kit": "Tape", "steps": "Mark a square about 40cm wide on a non-slip floor and stand beside it. Step in with both feet, then out the far side, then reverse. Stay facing forwards and keep your feet from crossing.", "dose": "3 × 6 crossings", "time": "4 min", "note": "The only indoor agility drill in this band. Foot placement, not speed."}, {"v": "any", "title": "Zig-zag walk to jog", "kit": "5 cones", "steps": "Put five cones in a zig-zag with about 3m between them. Walk the route twice, then jog it twice, turning outside each cone. Look at your feet on the first pass and slow down until they stop crossing.", "dose": "4 passes", "time": "6 min", "note": "A known pattern at walking pace before any cutting."}, {"v": "any", "title": "Beep, turn and go — walking pace", "kit": "A phone with the beep timer open", "steps": "Open the beep timer on random cuts and set the player walking around a 5m box. On each beep, turn and walk quickly to a new side. Never sprint — the job is to react and change direction under control.", "dose": "8 minutes", "time": "8 min", "note": "Uses the free beep timer. Reaction without sprinting."}], "ENGINE": [{"v": "any", "title": "Easy continuous oval", "kit": "4 cones", "steps": "Mark an oval about 15m by 8m. Move round it at a walk or easy jog with wide turns. Say a full sentence out loud now and then and drop to walking if you cannot finish it.", "dose": "6 minutes", "time": "6 min", "note": "Conversational pace. No timing, no targets."}, {"v": "any", "title": "Dribble and turn circuit", "kit": "A ball, 4 cones", "steps": "Set four cones in a square 5m apart. Dribble round the square, turning at each corner with the inside of the foot. Walk the ball if it keeps running away, and keep it within one step.", "dose": "8 minutes", "time": "8 min", "note": "Keeps the ball involved so the work does not feel like fitness."}, {"v": "any", "title": "Skip around a wide loop", "kit": "4 cones", "steps": "Mark a loop about 10m by 5m with rounded corners. Skip round it with small alternating step-hops and walk whenever the rhythm goes. Listen for an even rhythm left to right.", "dose": "6 minutes", "time": "6 min", "note": "Locomotion variety with no timed bursts."}]}, "12–14": {"SPEED": [{"v": "any", "title": "A-march into 10 metres", "kit": "Nothing", "steps": "March forwards driving one knee to hip height, opposite arm swinging, for six steps. Then run 10m smoothly out of the march. Keep the march tall — if you lean back, slow it down.", "dose": "4 × (6 steps + 10m)", "time": "8 min", "note": "Mechanics drill. Coordination work suits a growth spurt."}, {"v": "any", "title": "Build 20, hold 10", "kit": "Cones", "steps": "Mark 30m. Run the first 20m building speed gradually, then hold that speed for 10m without straining. Stop the set if the last 10m feels like a fight.", "dose": "5 × 30m", "time": "9 min", "note": "Sub-maximum top speed, which is the ceiling for this band."}, {"v": "any", "title": "Kneeling start into 10 metres", "kit": "Cones", "steps": "Kneel on one knee facing the lane. Stand up and run 10m in one movement, without pausing between standing and running. Alternate the kneeling leg each rep.", "dose": "6 × 10m", "time": "7 min", "note": "A different first step each time, at a short distance."}], "POWER": [{"v": "any", "title": "Squat jump, measured", "kit": "A phone", "steps": "Squat to about a quarter of the way down, hold two seconds, then jump straight up with no arm swing. Film one rep side-on and check that your hips and shoulders rise together.", "dose": "4 × 3 jumps", "time": "7 min", "note": "No arm swing means the legs do the work. Good during a growth spurt."}, {"v": "any", "title": "Standing long jump, measured", "kit": "A tape measure", "steps": "Jump forwards from a line with both feet, land and hold, then measure heel to line. Take three attempts and write down the best. Do not chase a number at the cost of a landing that slides.", "dose": "3 × 3 jumps", "time": "8 min", "note": "Tests horizontal power without any added load."}], "AGILITY": [{"v": "any", "title": "Ball roll, turn and chase", "kit": "A ball, a wall", "steps": "Roll the ball gently against a wall so it comes back at an angle. Move to meet it, turn your hips and go with it in one movement. Roll it so you cannot predict the angle.", "dose": "10 reps", "time": "7 min", "note": "The turn is unplanned, which is what makes it agility."}, {"v": "home", "title": "Quick feet between two lines", "kit": "Tape", "steps": "Mark two lines 1m apart. Step across and back as fast as you can control for ten seconds, staying low. Stop if your heels start clicking together.", "dose": "5 × 10 seconds", "time": "5 min", "note": "Foot speed indoors with no turning to worry about."}], "ENGINE": [{"v": "any", "title": "Easy 8-minute run, talk test", "kit": "A watch", "steps": "Run easily for eight minutes on any route. Every two minutes say a sentence out loud. If you cannot finish the sentence, walk for thirty seconds.", "dose": "8 minutes", "time": "8 min", "note": "Aerobic base without intervals."}, {"v": "gym", "title": "Bike or rower, steady", "kit": "Gym", "steps": "Set the bike or rower to an easy resistance and go steadily for twelve minutes. Keep the effort where you could hold a conversation, and stop if your legs feel heavy rather than tired.", "dose": "12 minutes", "time": "12 min", "note": "Conditioning that takes the load off growing joints."}, {"v": "any", "title": "Beep 15-15, four reps", "kit": "A phone with the beep timer open", "steps": "Open the beep timer on 15-15 and do four reps, not six. Jog between reps and stop while you still feel like you could do one more.", "dose": "4 reps", "time": "6 min", "note": "First taste of intervals. Four reps is the dose for this band."}]}, "15–16": {"SPEED": [{"v": "any", "title": "Split stance 10 metres, timed", "kit": "Cones, a phone", "steps": "Stand with one foot forward and start on your own movement. Sprint 10m and time it from your phone. Rest fully between reps and stop the set when a time drops by more than a tenth.", "dose": "6 × 10m", "time": "10 min", "note": "Pure acceleration. The time tells you when to stop."}, {"v": "any", "title": "A-skip into 20 metres", "kit": "Nothing", "steps": "A-skip for ten metres, driving each knee up and striking under your hip, then run 20m out of it. Keep the skip rhythm even and film one rep side-on.", "dose": "5 × (10m skip + 20m)", "time": "9 min", "note": "Mechanics under a little more speed than the march."}, {"v": "any", "title": "Hill sprint, 20 metres", "kit": "A slope", "steps": "Find a gentle slope of about 5 degrees. Sprint 20m up it and walk back down. The hill forces a forward lean, so keep your first three steps short and low.", "dose": "6 × 20m", "time": "10 min", "note": "Resistance without a sled. Walk down, never run down."}], "POWER": [{"v": "any", "title": "Broad jump for distance, measured", "kit": "A tape measure", "steps": "Jump forwards from a line with both feet, land and hold two seconds, then measure. Take three attempts and record the best. Stop the set if a landing spills forwards.", "dose": "3 × 3 jumps", "time": "8 min", "note": "Horizontal power with a measured outcome."}, {"v": "any", "title": "Single-leg landing from a low step", "kit": "A low step, about 20cm", "steps": "Step off the step, land on one leg and hold for three seconds. Keep the knee over the toes and the trunk still. Alternate legs and stop the moment a landing wobbles sideways.", "dose": "3 × 4 each leg", "time": "7 min", "note": "Landing control before any drop jump volume."}], "AGILITY": [{"v": "any", "title": "5-10-5 both directions, timed", "kit": "3 cones", "steps": "Set cones 5m apart with one in the middle. Sprint 5m, touch, back 10m, touch, 5m through. Do three to the right and three to the left and time both.", "dose": "6 reps", "time": "10 min", "note": "The test, rehearsed. Time both sides and compare."}, {"v": "any", "title": "Flying 10 into a stop", "kit": "Cones, a tape measure", "steps": "Build up over 15m, then stop as short as you can in a measured zone. Mark where your heel lands and try to beat it by a few centimetres, never by diving.", "dose": "6 reps", "time": "9 min", "note": "Deceleration with a number to chase."}], "ENGINE": [{"v": "any", "title": "Tempo run, 12 minutes", "kit": "A watch", "steps": "Run twelve minutes at a pace you could hold for half an hour. Say a short sentence whenever you want to check. Do not turn it into a race at the end.", "dose": "12 minutes", "time": "12 min", "note": "Aerobic work between the harder interval days."}, {"v": "any", "title": "6 × 20m repeat sprints", "kit": "Cones, a phone", "steps": "Sprint 20m, walk back, and go again with about 20 seconds between runs. Time the first and the last to see the drop-off.", "dose": "2 sets of 6", "time": "12 min", "note": "Repeat-sprint ability with a drop-off to watch."}, {"v": "any", "title": "Ball circuit: dribble, turn, repeat", "kit": "A ball, a wall", "steps": "Dribble 10m, turn with the ball and come back, then pass against the wall and receive. Keep moving for the whole set with no standing still.", "dose": "6 × 90 seconds", "time": "12 min", "note": "Conditioning that keeps the ball involved."}]}, "17–18": {"SPEED": [{"v": "any", "title": "Split stance 20 metres, timed", "kit": "Cones, a phone", "steps": "Time 20m from a split stance, starting on your own movement. Rest three minutes between reps and stop when the times flatten out.", "dose": "5 × 20m", "time": "12 min", "note": "Acceleration with full recovery, so quality stays high."}, {"v": "any", "title": "Flying 20 off a 25m build", "kit": "Cones", "steps": "Build speed over 25m, then hold it for 20m, then coast down over 20m more. Do not stop sharply at the end of the flying section.", "dose": "5 × 65m", "time": "14 min", "note": "Top speed with a long enough build to actually reach it."}, {"v": "any", "title": "Wicket runs", "kit": "6 cones", "steps": "Set six cones in a line with a stride-length gap between them and run through, hitting a step at each gap. Adjust the gaps until the rhythm is even, then run it faster.", "dose": "5 passes", "time": "10 min", "note": "Stride length and frequency, made visible by the cones."}], "POWER": [{"v": "any", "title": "Squat jump, measured", "kit": "A phone, a wall", "steps": "Jump straight up from a quarter squat with no arm swing, and film it side-on. Measure the difference between standing reach and the mark at the top of the jump.", "dose": "4 × 3 jumps", "time": "10 min", "note": "Jump height without arm swing tells you what the legs alone do."}, {"v": "any", "title": "Lateral bound with stick", "kit": "Nothing", "steps": "Bound sideways from one leg to the other, landing and holding on each side. Keep the landing quiet and the knee tracking over the toes.", "dose": "4 × 5 each side", "time": "9 min", "note": "Sideways power with a stick, which is what change of direction needs."}], "AGILITY": [{"v": "any", "title": "Random-beep cut", "kit": "A phone with the beep timer, 4 cones", "steps": "Stand in the middle of four cones. On each random beep, sprint 5m to a cone of your own choosing and back. You cannot plan the direction, so the first step has to be reactive.", "dose": "16 reps", "time": "12 min", "note": "The only genuinely unplanned cutting here. Use the beep timer."}, {"v": "any", "title": "Decelerate then cut", "kit": "Cones", "steps": "Sprint 10m, brake hard in three steps, then cut out at 45 degrees. The braking has to finish before the cut starts, or the turn leaks speed.", "dose": "8 each side", "time": "10 min", "note": "Separates braking from turning so you can see which one fails."}], "ENGINE": [{"v": "any", "title": "Tempo run, 15 minutes", "kit": "A watch", "steps": "Fifteen minutes at a pace you could hold for an hour. Keep it honest and boring — this session is not meant to be hard.", "dose": "15 minutes", "time": "15 min", "note": "Aerobic maintenance in season."}, {"v": "any", "title": "4 × 4-minute pitch intervals", "kit": "A watch", "steps": "Four minutes running, three minutes easy recovery, four times — 28 minutes all in. You run it solo on any pitch or field. Pace the four minutes so the fourth round is the same speed as the first, and use the three minutes easy to actually recover, not to stand still.", "dose": "4 × 4 min", "time": "28 min", "note": "The classic interval session, run solo on grass."}, {"v": "any", "title": "8 × 20m with 20 seconds recovery", "kit": "Cones, a phone", "steps": "Sprint 20m, rest 20 seconds, repeat eight times. Time every rep and note where it drops by more than five per cent.", "dose": "2 sets of 8", "time": "16 min", "note": "Repeat-sprint ability with the drop-off written down."}]}, "19–23": {"SPEED": [{"v": "any", "title": "Split stance 20 metres, timed", "kit": "Cones, a phone", "steps": "Time 20m from a split stance with three minutes rest. Stop the session when two reps in a row are slower than the first.", "dose": "5 × 20m", "time": "12 min", "note": "Acceleration quality, full recovery."}, {"v": "any", "title": "Flying 40, full recovery", "kit": "Cones", "steps": "Build over 30m, hold top speed for 40m, then coast. Rest five minutes between reps — this only works when you are fresh.", "dose": "4 × 70m", "time": "18 min", "note": "Maximum velocity with the recovery it actually needs."}, {"v": "any", "title": "Filmed 30m, frame by frame", "kit": "A phone, cones", "steps": "Film 30m side-on at 60 frames per second and watch it back slowly. Count your steps in the first 10m and look for the moment your shin angle changes.", "dose": "4 × 30m", "time": "14 min", "note": "Mechanics you cannot feel but can see."}], "POWER": [{"v": "any", "title": "Countermovement jump, measured", "kit": "A wall, chalk", "steps": "Jump for maximum height with an arm swing, mark the wall, and take three attempts. Rest a minute between jumps and keep every landing quiet.", "dose": "5 × 3 jumps", "time": "12 min", "note": "Measure it. This is a test you will re-take."}, {"v": "any", "title": "Broad jump, measured", "kit": "A tape measure", "steps": "Three maximum broad jumps from a line, measured heel to line. Land and hold before measuring, and stop if a landing slides.", "dose": "4 × 3 jumps", "time": "10 min", "note": "Horizontal power with a number attached."}], "AGILITY": [{"v": "any", "title": "Gate cut at 45 degrees", "kit": "2 cones", "steps": "Approach at speed, plant outside the cone and cut through a 45-degree gate. Keep the plant foot wide enough that your knee does not collapse inwards.", "dose": "8 each side", "time": "10 min", "note": "The most common cut in a match, done properly."}, {"v": "any", "title": "5-0-5 at full pace, timed", "kit": "3 cones, a phone", "steps": "Full-speed 5-0-5 with timing gates or a phone. Three reps each direction with two minutes rest.", "dose": "6 reps", "time": "12 min", "note": "The test, at match intensity."}], "ENGINE": [{"v": "any", "title": "Tempo run, 20 minutes", "kit": "A watch", "steps": "Twenty steady minutes at a pace you could just about talk through. No surges, no finish line sprint.", "dose": "20 minutes", "time": "20 min", "note": "The aerobic floor under the harder sessions."}, {"v": "any", "title": "Beep 15-15, three sets", "kit": "A phone with the beep timer open", "steps": "Three sets of six 15-15 reps on the beep timer, with two minutes between sets. Stop any set when you cannot hold the pace.", "dose": "3 × 6 reps", "time": "22 min", "note": "Uses the free beep timer. Repeat-sprint work with the pace held honest."}, {"v": "gym", "title": "Rower intervals, 6 × 500m", "kit": "Gym", "steps": "Six 500m efforts with 90 seconds easy between. Keep the rate steady rather than sprinting the first one and dying.", "dose": "6 × 500m", "time": "22 min", "note": "Hard conditioning that spares the legs for the next day."}]}, "Adult": {"SPEED": [{"v": "any", "title": "Split stance 20 metres, timed", "kit": "Cones, a phone", "steps": "Time 20m from a split stance with full recovery. Build back into sprinting over a few weeks rather than starting at maximum.", "dose": "5 × 20m", "time": "12 min", "note": "Acceleration with recovery, scaled to how you feel."}, {"v": "any", "title": "Hill sprint, 30 metres", "kit": "A slope", "steps": "Sprint 30m up a gentle slope and walk down. Keep the effort at about 90 per cent and stop the set when your form goes.", "dose": "6 × 30m", "time": "12 min", "note": "Lower impact than flat sprinting, same intent."}, {"v": "any", "title": "Filmed 30m, side-on", "kit": "A phone, cones", "steps": "Film one 30m run side-on and watch it back. Look for whether you stand tall at contact or sit down into it.", "dose": "4 × 30m", "time": "12 min", "note": "One filmed rep is worth ten unfilmed ones."}], "POWER": [{"v": "any", "title": "Broad jump, measured", "kit": "A tape measure", "steps": "Three broad jumps from a line, measured, with a held landing. Do not chase distance on a landing that slides.", "dose": "3 × 3 jumps", "time": "9 min", "note": "Horizontal power that transfers to changing direction."}, {"v": "any", "title": "Pogo to stick, ten contacts", "kit": "Nothing", "steps": "Ten small ankle bounces, then stick the last landing for three seconds. Keep the knees soft and the noise quiet.", "dose": "4 × 10", "time": "6 min", "note": "Low-level stiffness work that is kind to the joints."}], "AGILITY": [{"v": "any", "title": "Random-beep turn, walking to jogging", "kit": "A phone with the beep timer open", "steps": "Use the random cuts mode and move in a box, turning on each beep. Start walking and build to a jog only when the turns stay controlled.", "dose": "10 minutes", "time": "10 min", "note": "Reaction work without the load of full-speed cutting."}, {"v": "any", "title": "Cone weave at a jog", "kit": "5 cones", "steps": "Weave through five cones at a steady jog, then turn and come back. Keep the steps short round each cone and the trunk upright.", "dose": "6 passes", "time": "8 min", "note": "Gentle turning volume for players coming back in."}], "ENGINE": [{"v": "any", "title": "Walk-run intervals, 20 minutes", "kit": "A watch", "steps": "Alternate three minutes of easy running with two minutes of walking for twenty minutes. Keep the running genuinely easy.", "dose": "20 minutes", "time": "20 min", "note": "The safest way back to conditioning."}, {"v": "any", "title": "Beep 30-15, 4 minutes of work", "kit": "A phone with the beep timer open", "steps": "Run the 30-15 mode for four minutes of work, then rest three minutes, then repeat once. Stop if you cannot hold the pace.", "dose": "2 × 4 min", "time": "14 min", "note": "Intermittent work using the free beep timer."}, {"v": "gym", "title": "Steady bike, 20 minutes", "kit": "Gym or a bike", "steps": "Twenty minutes on the bike at a resistance where you can talk in sentences. No sprints, no standing out of the saddle.", "dose": "20 min", "time": "20 min", "note": "Conditioning with no impact through the legs."}]}};
    for (var b in X) {
      if (!EXB[b]) continue;
      for (var m in X[b]) {
        EXB[b][m] = (EXB[b][m] || []).concat(X[b][m]);
      }
    }

    /* --- age-fit corrections to existing drills --- */
    function fix(band, marker, title, over) {
      var arr = (EXB[band] || {})[marker] || [];
      for (var i = 0; i < arr.length; i++) {
        if (arr[i].title === title) {
          for (var k in over) arr[i][k] = over[k];
          return true;
        }
      }
      return false;
    }
    /* trap bar is not a 15-16 implement */
    fix("15\u201316", "POWER", "Loaded jump, light", {
      kit: "Gym \u2014 two light dumbbells",
      note: "Light load only, and only with the landing already clean."
    });
    /* 45 contacts is too much for a 9 year old in one drill */
    fix("8\u201311", "POWER", "Pogo hops", { dose: "3 \u00d7 10", time: "4 min",
      note: "Ten bounces is plenty. Small, quiet, and stop when the rhythm breaks." });
    /* growth spurt: step-off, never a drop jump */
    fix("12\u201314", "POWER", "Drop, land, stick", {
      title: "Step off a low step, land and stick",
      kit: "A low step, about 20cm",
      note: "Step off, do not jump off. During a growth spurt landing control comes before height."
    });
    /* a test to failure is not a training session, and we own a real timer */
    fix("19\u201323", "ENGINE", "Yo-Yo style shuttle sets", {
      title: "Repeat 40m shuttles on the beep timer",
      kit: "A phone with the beep timer open, 4 cones",
      steps: "Open the beep timer on 15-15 mode and run shuttles over 40m. Six reps is one set, then rest two minutes and go again. Stop the set when you cannot reach the line in time.",
      dose: "3 sets of 6 reps",
      time: "24 min",
      note: "Uses the free M2FT beep timer. A Yo-Yo to failure is a test, not training."
    });
  })();


  /* 8-11 written for the adult running the session, not the child.
     Short sentences, one instruction at a time, no jargon. */
  (function () {
    EXB["8\u201311"] = { "SPEED":[{"v":"any","title":"10-metre standing starts","kit":"Cones or a chalk line","steps":"Get them to stand still with one foot forward. On your clap they run 10 metres, then walk back. Watch the first three steps, not the finish. Stop when the steps get long and lazy.","dose":"6 × 10m","time":"8 min","note":"You are the starter. Clap, watch, reset."},{"v":"any","title":"Starts from four positions","kit":"Nothing","steps":"Lie face down, sit, kneel, then stand — one run from each. Run 10 metres every time and walk back. Each position gives a different first step, which is the point.","dose":"4 × 4 starts","time":"10 min","note":"Variety does the coaching here. No times."},{"v":"any","title":"Gentle hill accelerations","kit":"A small slope","steps":"Find a gentle slope. They run up it 10 to 15 metres and walk down. Walking down is part of the drill, not a rest you skip.","dose":"6 × 10–15m","time":"8 min","note":"Uphill only. Never run down a hill at speed."},{"v":"any","title":"Wall march, slow and tall","kit":"A wall","steps":"Hands on the wall at shoulder height, lean in a little. Lift one knee to hip height, put it down under the hip, then the other. Slow enough that the top half does not bounce.","dose":"3 × 6 each leg","time":"5 min","note":"Teaches lean and knee drive with no running."},{"v":"any","title":"Skipping for rhythm","kit":"Nothing","steps":"Skip forwards ten steps, counting one-two on each foot. Keep the skips small and quiet, then turn and skip back. A heavy thud means they are jumping too high.","dose":"6 × 10 steps","time":"5 min","note":"Rhythm before speed. A rushed skip is the fault to catch."},{"v":"any","title":"Sideways start, turn and go 5m","kit":"Cones","steps":"Stand side-on to a 5m lane. They turn their feet and hips to face it, then run 5m. Three from each side. Look for the turn happening before the speed.","dose":"6 × 5m, 3 each side","time":"7 min","note":"A different first step, still no chasing a time."}],
      "POWER":[{"v":"any","title":"Jump and stick","kit":"Nothing","steps":"Swing the arms and jump up. Land on both feet and hold still for three seconds. Judge the landing, not the height. Stop as soon as a landing wobbles.","dose":"4 × 3 jumps","time":"5 min","note":"Landing first. Height comes later."},{"v":"any","title":"Pogo hops","kit":"Nothing","steps":"Small two-foot bounces on the spot, hardly leaving the ground. Nine or ten is plenty. Listen for a quiet landing and stop when the rhythm breaks.","dose":"3 × 10","time":"4 min","note":"Ten bounces is plenty at this age."},{"v":"any","title":"Hopscotch and single-leg hops","kit":"Chalk, tape or cones","steps":"Chalk a hopscotch grid. They hop through it on one leg, then the other. Land on the same spot each time rather than drifting.","dose":"3 rounds each leg","time":"7 min","note":"Balance and single-leg control, disguised as a game."},{"v":"any","title":"Land quiet, then quiet again","kit":"A step or a low bench","steps":"Step off a low step, land on both feet, and freeze for three seconds. Then do it again and try to be quieter. Quiet means knees bent, not stiff.","dose":"3 × 8 landings","time":"5 min","note":"Step off — never jump off, at this age."},{"v":"any","title":"Short standing long jump","kit":"Chalk or tape","steps":"Mark a line. Both feet level behind it, swing the arms, jump forwards a short way. Land on both feet and hold three seconds. Shorten the jump if they need an extra step to stay balanced.","dose":"3 × 4 jumps","time":"5 min","note":"Rehearses the test without chasing distance."},{"v":"any","title":"Jump for height, reach and stick","kit":"A wall","steps":"Stand beside the wall and jump straight up, reaching one hand as high as they can. Land on both feet and hold. Check the knees stay over the toes.","dose":"4 × 3 jumps","time":"5 min","note":"Height with a controlled landing."}],
      "AGILITY":[{"v":"any","title":"Box sprints, turn at every corner","kit":"4 cones","steps":"Four cones in a 5m square. They run round the outside, turning at every corner. Walk the first round together, then let them jog it.","dose":"4 rounds","time":"6 min","note":"Turns before speed. Walk it first."},{"v":"any","title":"Cone slalom, walk to jog to run","kit":"6 cones","steps":"Six cones in a line, 2m apart. Walk the slalom, then jog it, then run it. Look at the feet on the first pass and slow down until they stop crossing.","dose":"3 passes each pace","time":"8 min","note":"Three paces, in that order. Skip a pace if it looks messy."},{"v":"any","title":"Stop dead on a line","kit":"A chalk line or 2 cones","steps":"They jog towards a line and stop dead on it, both feet still. Then walk back and go again. Judge whether they stop on the line, not how fast they got there.","dose":"8 reps","time":"5 min","note":"Stopping is a skill. Treat it like one."},{"v":"any","title":"Sideways step in and out","kit":"Tape","steps":"Mark a square about 40cm wide. Step in with both feet, out the far side, then reverse. Stay facing forwards and keep the feet from crossing.","dose":"3 × 6 crossings","time":"4 min","note":"The only indoor agility drill here. Good for a wet day."},{"v":"any","title":"Zig-zag walk to jog","kit":"5 cones","steps":"Five cones in a zig-zag, about 3m apart. Walk it twice, then jog it twice, going outside each cone. Feet stop crossing before the pace goes up.","dose":"4 passes","time":"6 min","note":"A known pattern before any cutting."},{"v":"any","title":"Beep, turn and go — walking pace","kit":"A phone with the beep timer open","steps":"Open the beep timer on random cuts. They walk round a 5m box and, on each beep, turn and walk quickly to a new side. Never sprint.","dose":"8 minutes","time":"8 min","note":"Uses the free beep timer. Reaction without sprinting."}],
      "ENGINE":[{"v":"any","title":"Talking-pace run","kit":"A watch","steps":"A gentle run where they can still talk in full sentences. If they cannot finish a sentence, walk for thirty seconds and start again.","dose":"6–8 min","time":"8 min","note":"The talk test is the whole instruction."},{"v":"any","title":"Movement circuit: run, skip, hop, jog","kit":"Nothing","steps":"One minute of each, six times round: run, skip, hop, jog. Walk between rounds if they need it. Keep it fun — this is not a fitness test.","dose":"6 × 1 min","time":"8 min","note":"Variety keeps them moving without a timer."},{"v":"any","title":"Ball dribble circuit","kit":"A ball, 4 cones","steps":"Four cones in a square, 5m apart. They dribble round it, turning with the inside of the foot at each corner. Walk the ball if it keeps running away.","dose":"8 min","time":"8 min","note":"The ball makes it feel like football, not fitness."},{"v":"any","title":"Easy continuous oval","kit":"4 cones","steps":"An oval about 15m by 8m. Walk or jog round it with wide turns. They should be able to say a sentence out loud now and then.","dose":"6 minutes","time":"6 min","note":"Conversational pace. No targets."},{"v":"any","title":"Dribble and turn circuit","kit":"A ball, 4 cones","steps":"Four cones in a 5m square. Dribble round, turning at each corner with the inside of the foot. Keep the ball within one step.","dose":"8 minutes","time":"8 min","note":"Ball work with a bit of puff."},{"v":"any","title":"Skip around a wide loop","kit":"4 cones","steps":"A loop about 10m by 5m with rounded corners. Skip round it, small alternating step-hops, walking whenever the rhythm goes.","dose":"6 minutes","time":"6 min","note":"Locomotion variety, no timed bursts."}] };
  })();

  function key3(band, marker, venue, rot) {
    var pool = (EXB[band] || EXB.Adult)[marker] || EXB.Adult[marker];
    var elig = pool.filter(function (d) { return d.v === "any" || d.v === venue; });
    if (elig.length < 3) elig = pool.slice();
    if (elig.length <= 3) return elig.slice();
    var n = elig.length;
    var start = ((rot || 0) % n + n) % n;
    var out = [];
    for (var i = 0; i < 3; i++) out.push(elig[(start + i) % n]);
    return out;
  }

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
    var cap = CAP[ans.band] || 3;
    var assign = [];

    /* pass 1 - respect the quality preference, strongest day first */
    order.forEach(function (marker) {
      if (assign.length >= cap) return;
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
      assign.push({ marker: marker, slot: slot });
    });

    /* pass 2 - a free day is worth more than an empty week.
       Quality thresholds are preferences, not safety rules: the only
       hard rules are no match day, and never SPEED or ENGINE the day
       before. Anything still unplaced takes the best remaining day. */
    order.forEach(function (marker) {
      if (assign.length >= cap) return;
      if (dropped.indexOf(marker) === -1) return;
      var pick = null;
      for (var i = 0; i < slots.length; i++) {
        var s = slots[i];
        if (used[s.day]) continue;
        if (marker === "SPEED" && s.off === -1) continue;
        if (marker === "ENGINE" && s.off === -1) continue;
        pick = s; break;
      }
      if (!pick) return;
      used[pick.day] = true;
      dropped.splice(dropped.indexOf(marker), 1);
      assign.push({ marker: marker, slot: pick });
    });

    assign.forEach(function (a) {
      var marker = a.marker, slot = a.slot;
      var set = (EXB[ans.band] || EXB.Adult)[marker] || EXB.Adult[marker];
      var rot = (typeof ans.rotation === "number") ? ans.rotation : Math.floor(Date.now() / 604800000) % 3;
      var text = null;
      for (var k = 0; k < set.length; k++) {
        var cand = set[(rot + k) % set.length];
        if (cand.v === "any" || cand.v === venue) { text = cand; break; }
      }
      if (!text) text = set[rot % set.length];
      var trio = key3(ans.band, marker, venue, rot).map(function (d) {
        return { v: d.v, title: isGK ? d.title + " (keeper)" : d.title, kit: d.kit,
                 steps: d.steps, dose: d.dose, time: d.time, note: d.note || "" };
      });
      var mins = 0;
      trio.forEach(function (it) { mins += parseInt(it.time, 10) || 0; });
      plan.push({
        day: slot.day, dayName: DAYS[slot.day], off: slot.off, q: slot.q,
        marker: marker, markerName: C[marker].name, colour: C[marker].colour, hex: C[marker].hex,
        items: trio, mins: mins, count: trio.length,
        title: text.title, steps: text.steps, dose: text.dose, time: text.time, kit: text.kit, bandNote: text.note || "",
        role: slot.off === -1 ? "Sharp and short \u2014 the day before" : slot.off === 1 ? "Flush the legs \u2014 the day after" : slot.off === -2 || slot.off === -3 ? "Freshest legs of the week \u2014 the session that matters" : "Away from the match \u2014 full effort"
      });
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
              EX: EXB, EXB: EXB, DAYS: DAYS, key3: key3, diagnose: diagnose, planWeek: planWeek, UNK: UNK, NEED: NEED };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.M2FTLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
