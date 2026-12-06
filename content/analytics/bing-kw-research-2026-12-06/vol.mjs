import fs from 'node:fs';
const KEY=(process.env.apikey||'').trim(); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const qs=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
const out=fs.existsSync('vol.json')?JSON.parse(fs.readFileSync('vol.json','utf8')):{};
for(const q of qs){ if(q in out) continue;
  const u=`https://ssl.bing.com/webmaster/api.svc/json/GetKeywordStats?q=${encodeURIComponent(q)}&country=us&language=en-US&apikey=${encodeURIComponent(KEY)}`;
  let v=null; for(let t=0;t<3&&v===null;t++){ try{const r=await fetch(u,{signal:AbortSignal.timeout(15000)}); const x=await r.text(); if(r.ok){const d=JSON.parse(x).d||[]; v=d.slice(-4).reduce((a,b)=>a+(b.Impressions||0),0);} else await sleep(3000*(t+1));}catch{await sleep(3000)} }
  out[q]=v; fs.writeFileSync('vol.json',JSON.stringify(out,null,1)); console.log(String(v).padStart(7),q); await sleep(400);
}
