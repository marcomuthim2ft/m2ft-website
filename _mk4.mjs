import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { jsPDF } = require('jspdf');
const vm = await import('vm');
const ctx = { window: {}, console, Math, Date, JSON, parseFloat, parseInt, isNaN, Array, Object, String, Number, RegExp, Error };
ctx.globalThis = ctx; vm.createContext(ctx);
ctx.window.jspdf = { jsPDF };
vm.runInContext(fs.readFileSync('scorecard-logic.js','utf8'), ctx);
vm.runInContext(fs.readFileSync('norms.js','utf8'), ctx);
const L = ctx.window.M2FTLogic;
ctx.window.M2FTLogic = L;
vm.runInContext(fs.readFileSync('scorecard-pdf.js','utf8'), ctx);
const ans = { band:'19–23', matchDay:5, freeDays:[1,3,6], venue:'pitch', weak:'ENGINE', pos:'CENTRAL', rotation:0 };
const plan = L.planWeek(ans);
const dx = L.diagnose(ans);
const doc = ctx.window.M2FTPDF.build({
  band:'19–23', sex:'M', pos:'CENTRAL', weak:'ENGINE', first:'Sam',
  head: dx.head, body: dx.body, cost: dx.cost, cant: dx.cant,
  bandName: dx.bandName, posName: dx.posName, level:'Academy',
  plan: plan.plan, week: plan.week, dropped: plan.dropped, nums:[],
  profile:{ axes:[], scored:0, counted:0, index:null }
});
const out = doc.output('arraybuffer');
fs.writeFileSync('/tmp/key3b.pdf', Buffer.from(out));
console.log('PAGES', doc.getNumberOfPages(), 'BYTES', Buffer.from(out).length);
