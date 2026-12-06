const KEY=(process.env.apikey||'').trim();
const SITE='https://www.thehonestreviewers.com/';
const r=await fetch(`https://ssl.bing.com/webmaster/api.svc/json/GetPageStats?siteUrl=${encodeURIComponent(SITE)}&apikey=${encodeURIComponent(KEY)}`);
const t=await r.text(); if(!r.ok){console.log(r.status,t.slice(0,300));process.exit(1)}
const d=JSON.parse(t).d;
const toD=v=>new Date(+String(v).match(/\d+/)[0]);
const max=Math.max(...d.map(x=>+toD(x.Date)));
const cut=max-28*864e5;
const agg={};
for(const x of d){ if(+toD(x.Date)<=cut) continue; const p=x.Query.replace(SITE,'').replace(/\/$/,'')||'/'; const a=agg[p]??={c:0,i:0}; a.c+=x.Clicks; a.i+=x.Impressions;}
const rows=Object.entries(agg).sort((a,b)=>b[1].c-a[1].c);
console.log('latest',new Date(max).toISOString().slice(0,10),'pages',rows.length,'withclicks',rows.filter(r=>r[1].c>0).length);

import('node:fs').then(fs=>fs.writeFileSync('pagestats.json',JSON.stringify(rows)));
for(const [p,a] of rows.slice(0,120)) console.log(String(a.c).padStart(5),String(a.i).padStart(7),p);
