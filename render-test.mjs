import fs from 'fs';
import vm from 'vm';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const Real = require('jspdf').jsPDF;

const INST = [];
function Shazam(...a) { const d = new Real(...a); INST.push(d); return d; }
Shazam.prototype = Real.prototype;

const sandbox = { window: {}, console, document: {} };
sandbox.window.jspdf = { jsPDF: Shazam };
vm.createContext(sandbox);
for (const f of ['scorecard-logic.js', 'scorecard-pdf.js'])
  vm.runInContext(fs.readFileSync(f, 'utf8'), sandbox, { filename: f });
const L = sandbox.window.M2FTLogic, PDF = sandbox.window.M2FTPDF;

const cases = [
  { tag: 'jack', name: 'Jack Doyle',  band: '12\u201314', pos: 'WIDE',    weak: 'ENGINE', level: 'club',    matchDay: 5, training: [1,3], venue: 'pitch' },
  { tag: 'sam',  name: 'Sam Okafor',  band: '15\u201316', pos: 'GK',      weak: 'POWER',  level: 'academy', matchDay: 6, training: [0,2], venue: 'gym' },
  { tag: 'tobi', name: 'Tobi A.',     band: '8\u201311',  pos: 'UNKNOWN', weak: 'SPEED',  level: 'school',  matchDay: 5, training: [3],   venue: 'home' },
];

for (const c of cases) {
  const before = INST.length;
  const diag = L.diagnose(c);
  const wk = L.planWeek(c);
  PDF.build(Object.assign({}, c, diag, { week: wk.week, plan: wk.plan, dropped: wk.dropped, matchDay: wk.matchDay }));
  const doc = INST[INST.length - 1];
  const buf = Buffer.from(doc.output('arraybuffer'));
  fs.writeFileSync(`out-${c.tag}.pdf`, buf);
  console.log(c.tag, buf.length, 'bytes', 'pages:', doc.internal.getNumberOfPages(), '| plan:', wk.plan.map(p => p.marker).join('+') || 'none', '| dropped:', wk.dropped.join(',') || '-');
}
