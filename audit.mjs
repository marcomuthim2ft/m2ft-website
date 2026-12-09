import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const L = require('./scorecard-logic.js');

const BANDS = Object.keys(L.BAND);
const POS = ["WIDE","CENTRAL","DEFSTRIKER","GK","UNFIXED"];
const WEAK = ["SPEED","POWER","AGILITY","ENGINE","UNKNOWN"];

// ---- 1. diagnosis coverage
let combos = 0, heads = new Set(), missing = [];
for (const b of BANDS) for (const p of POS) for (const w of WEAK) {
  combos++;
  const d = L.diagnose({ band:b, pos:p, weak:w });
  heads.add(d.head);
  if (!d.head || !d.body || !d.cost || !d.cant || !d.battery) missing.push([b,p,w]);
}
console.log("=== 1. DIAGNOSIS COVERAGE ===");
console.log("profiles tested:", combos, "| distinct headlines:", heads.size, "| incomplete:", missing.length);

// ---- 2. does the headline change by position for the same weakness?
console.log("\n=== 2. SAME WEAKNESS, DIFFERENT POSITION ===");
for (const w of WEAK) {
  const line = POS.map(p => `${p}: ${L.diagnose({band:"15–16",pos:p,weak:w}).head.slice(0,44)}`);
  const uniq = new Set(POS.map(p=>L.diagnose({band:"15–16",pos:p,weak:w}).head)).size;
  console.log(`${w.padEnd(8)} distinct=${uniq}/5  ${uniq===1?'(collapses — expected for UNKNOWN)':''}`);
  if (w !== "UNKNOWN") line.forEach(l=>console.log("   "+l));
}

// ---- 3. GK must never get outfield language
console.log("\n=== 3. GOALKEEPER CHECK ===");
const bad = [];
for (const w of WEAK) {
  const d = L.diagnose({band:"15–16",pos:"GK",weak:w});
  if (/wide player|centre-mid|striker|duel at the back post/i.test(d.head) && w!=="UNKNOWN") bad.push([w,d.head]);
}
console.log("GK headlines containing outfield language:", bad.length);
bad.forEach(x=>console.log("   MISMATCH", x[0], "->", x[1]));

// ---- 4. does the age band change the battery, not the headline?
console.log("\n=== 4. AGE BAND AFFECTS BATTERY ONLY ===");
const hset = new Set(BANDS.map(b=>L.diagnose({band:b,pos:"WIDE",weak:"ENGINE"}).head));
const bset = new Set(BANDS.map(b=>L.diagnose({band:b,pos:"WIDE",weak:"ENGINE"}).battery));
console.log("distinct headlines across 6 bands:", hset.size, "(should be 1)");
console.log("distinct batteries across 6 bands:", bset.size, "(should be 6)");

// ---- 5. week planner rules
console.log("\n=== 5. WEEK PLANNER RULES ===");
const cases = [
  {n:"weak ENGINE, match Sat, free Mon/Thu", weak:"ENGINE", matchDay:5, freeDays:[0,3], venue:"pitch", trainingDays:[1,4], pos:"WIDE"},
  {n:"weak SPEED, match Sun, free Tue/Fri", weak:"SPEED", matchDay:6, freeDays:[1,4], venue:"gym", trainingDays:[6], pos:"DEFSTRIKER"},
  {n:"weak AGILITY, match Sat, all days free", weak:"AGILITY", matchDay:5, freeDays:[0,1,2,3,4,6], venue:"home", trainingDays:[2,4], pos:"CENTRAL"},
  {n:"weak POWER, GK, match Sat, only Fri free", weak:"POWER", matchDay:5, freeDays:[4], venue:"pitch", trainingDays:[1,2,3], pos:"GK"},
  {n:"UNKNOWN, match Wed, free Thu/Sun", weak:"UNKNOWN", matchDay:2, freeDays:[3,6], venue:"home", trainingDays:[0,4], pos:"UNFIXED"},
  {n:"weak ENGINE, 8-11, match Sat, free Tue", weak:"ENGINE", matchDay:5, freeDays:[1], venue:"pitch", trainingDays:[3,6], pos:"UNFIXED"}
];
let violations = 0;
for (const c of cases) {
  const r = L.planWeek(c);
  const sessions = r.plan;
  const md = c.matchDay;
  const before = sessions.filter(s=>s.day===(md+6)%7);
  const after  = sessions.filter(s=>s.day===(md+1)%7);
  const hardBefore = before.filter(s=>s.marker==="SPEED"||s.marker==="ENGINE");
  if (hardBefore.length) { violations++; console.log("   VIOLATION: hard session day before match in", c.n); }
  const engFreshest = sessions.filter(s=>s.marker==="ENGINE" && s.q>=3).length;
  console.log(`\n   ${c.n}`);
  console.log(`   scheduled: ${sessions.map(s=>`${s.dayName}:${s.colour}/${s.marker}`).join("  ") || "(none)"}`);
  console.log(`   dropped (no viable slot): ${r.dropped.join(", ")||"none"}`);
  if (c.weak!=="UNKNOWN") {
    const w = sessions.find(s=>s.marker===c.weak);
    console.log(`   weak marker slot: ${w?`${w.dayName} q=${w.q} off=${w.off}`:"NOT SCHEDULED"}`);
  }
  console.log(`   week: ${r.week.map(d=>d.dayName+(d.kind==="session"?`[${d.s.colour[0]}]`:d.kind==="match"?"[M]":d.kind==="club"?"[c]":"[·]")).join(" ")}`);
}
console.log("\n   hard-session-before-match violations:", violations);

// ---- 6. colour consistency
console.log("\n=== 6. COLOUR MAPPING ===");
for (const k of L.ORDER) console.log(`   ${k.padEnd(8)} = ${L.C[k].colour.padEnd(8)} rgb(${L.C[k].hex.join(",")})`);

// ---- 7. exercise coverage: every marker x venue returns a full session
console.log("\n=== 7. EXERCISE COVERAGE ===");
let exbad = [], exn = 0, noAny = [];
for (const b of Object.keys(L.EXB)) for (const m of L.ORDER) {
  const set = L.EXB[b][m] || [];
  exn += set.length;
  if (set.length !== 3) exbad.push([b,m,"count "+set.length]);
  if (!set.some(e => e.v === "any")) noAny.push([b,m]);
  set.forEach((e,i) => { if (!e.title || !e.steps || !e.dose || !e.time) exbad.push([b,m,"#"+i]); });
}
console.log("band×marker sets:", Object.keys(L.EXB).length*L.ORDER.length, "| exercises:", exn, "| incomplete:", exbad.length, exbad.map(x=>x.join("/")).join(" "));
console.log("sets without an 'any-venue' option:", noAny.length, noAny.map(x=>x.join("/")).join(" "));
