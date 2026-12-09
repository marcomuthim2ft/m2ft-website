import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
window.jspdf = { jsPDF: require('jspdf').jsPDF };
require('./norms.js');
const L = require('./scorecard-logic.js');
window.M2FTLogic = L;
require('./scorecard-pdf.js');
const N = window.M2FTNORMS;

const ans = { band: '12–14', pos: 'CENTRAL', weak: 'AGILITY', level: 'Club', matchDay: 6, freeDays: [1,3,4], venue: 'pitch', trainingDays: [2,5], rotation: 0, sex: 'M' };
const d = L.diagnose(ans);
const wk = L.planWeek(ans);
const p = Object.assign({}, d, {
  first: 'Sam', sex: 'M', level: 'Club', kickOff: '10:30',
  matchLabel: 'Saturday', trainLabel: 'Tue, Thu',
  nums: [
    { k:'sprint', label:'30m sprint', unit:'s', value:'4.62' },
    { k:'acc', label:'10m split', unit:'s', value:'1.95' },
    { k:'cmj', label:'CMJ', unit:'cm', value:'34' },
    { k:'grip', label:'Handgrip', unit:'kg', value:'26' },
    { k:'cod', label:'5-0-5', unit:'s', value:'2.62' },
    { k:'decel', label:'Sprint-to-stop', unit:'m', value:'7.4' },
    { k:'eng', label:'Yo-Yo IR1', unit:'m', value:'1600' }
  ],
  screen: { less: '6', who: 'coach', faults: ['Left knee collapses inward on landing', 'Heels lift early, ankles stiff', 'Trunk folds forward on contact'] },
  week: wk.week, plan: wk.plan, dropped: wk.dropped
});
const doc = window.M2FTPDF.build(p);
fs.writeFileSync('/tmp/nums.pdf', Buffer.from(doc.output('arraybuffer')));
console.log('pages', doc.internal.getNumberOfPages());
