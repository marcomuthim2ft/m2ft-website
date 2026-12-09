import fs from 'fs'; import vm from 'vm'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const Real = require('jspdf').jsPDF;
const INST=[]; function Sh(...a){const d=new Real(...a);INST.push(d);return d;} Sh.prototype=Real.prototype;
const sb={window:{},console,document:{}}; sb.window.jspdf={jsPDF:Sh}; vm.createContext(sb);
for(const f of ['scorecard-logic.js','scorecard-pdf.js']) vm.runInContext(fs.readFileSync(f,'utf8'),sb,{filename:f});
const L=sb.window.M2FTLogic, P=sb.window.M2FTPDF;

const BANDS=['8–11','12–14','15–16','17–18','19–23','Adult'];
const POS=['GK','WIDE','CENTRAL','DEFSTRIKER','UNFIXED'];
const WEAK=['SPEED','POWER','AGILITY','ENGINE','UNKNOWN'];
const VENUE=['pitch','home','gym'];

fs.mkdirSync('/tmp/pdfaudit',{recursive:true});
let n=0, fails=[];
const results=[];
for(const band of BANDS) for(const pos of POS) for(const weak of WEAK){
  const venue=VENUE[n%3];
  const matchDay=(n%7);
  const training=[(matchDay+1)%7,(matchDay+3)%7].filter(d=>d!==matchDay);
  const c={name: n%9===0?'Alexandrina-Wilhelmina Featherstonehaugh':'Test Player', band,pos,weak,level:'club',matchDay,training,venue,
    timed:'yes', kickOff:'10:30', matchLabel:'Saturday 10:30', trainLabel:'Tue, Thu'};
  const diag=L.diagnose(c), wk=L.planWeek(c);
  if(!diag||!wk){fails.push(`${band}/${pos}/${weak}: logic returned null`);continue;}
  const before=INST.length;
  try{ P.build(Object.assign({},c,diag,{week:wk.week,plan:wk.plan,dropped:wk.dropped,matchDay:wk.matchDay})); }catch(e){ fails.push(`${band}/${pos}/${weak}: THREW ${e.message}`); continue; }
  const doc=INST[INST.length-1];
  const pages=doc.internal.getNumberOfPages();
  const pdf=Buffer.from(doc.output('arraybuffer'));
  const file=`/tmp/pdfaudit/${band.replace(/–/g,'-')}-${pos}-${weak}.pdf`;
  fs.writeFileSync(file,pdf);
  results.push({band,pos,weak,venue,pages,sessions:wk.plan.length,dropped:wk.dropped.length,file,droppedList:wk.dropped});
  n++;
}
console.log('built',results.length,'| failures',fails.length);
fails.slice(0,10).forEach(f=>console.log(' !',f));
const badPages=results.filter(r=>r.pages!==6);
console.log('wrong page count:',badPages.length, badPages.slice(0,6).map(r=>`${r.band}/${r.pos}/${r.weak}=${r.pages}`).join(' '));
fs.writeFileSync('/tmp/pdfaudit/index.json',JSON.stringify(results));
