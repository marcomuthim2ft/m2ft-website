import fs from 'fs';
const BASE='https://m2ftperformance.com';
const pages=['/','/scorecard','/profile','/privacy-policy','/terms-conditions'];
const skip=/^(https?:|mailto:|tel:|#|javascript:|\s*')/i;
const found=new Map();
async function st(u){
  try{ const r=await fetch(BASE+(u.startsWith('/')?'':'/')+u,{redirect:'manual',method:'HEAD'}); return r.status; }
  catch(e){ return 'ERR'; }
}
for(const p of pages){
  const html=await (await fetch(BASE+p)).text();
  for(let h of [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1])){
    if(skip.test(h)) continue;
    h=h.split('#')[0]; if(!h||h.includes('$(')) continue;
    if(!found.has(h)) found.set(h,new Set());
    found.get(h).add(p);
  }
}
const rows=[];
for(const [h,f] of [...found].sort()) rows.push({h,code:await st(h),from:[...f].join(',')});
const ok=rows.filter(r=>r.code===200).length;
const redir=rows.filter(r=>[301,302,308].includes(r.code));
const bad=rows.filter(r=>r.code!==200&&![301,302,308].includes(r.code));
console.log(`targets ${rows.length} | 200 ${ok} | 3xx ${redir.length} | broken ${bad.length}`);
console.log('\n-- 3xx (not inherently wrong, but not a destination) --');
redir.forEach(r=>console.log(' ',r.code,r.h,'<-',r.from));
console.log('\n-- BROKEN --');
bad.forEach(r=>console.log(' ',r.code,r.h,'<-',r.from));
