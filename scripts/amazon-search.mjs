// Search Amazon (Creators API SearchItems) for real products: ASIN | title | brand + listing bullets.
// usage: node scripts/amazon-search.mjs "<keywords>" [count] [full]   (full = every listing bullet, untruncated; needs AMAZON_CREATORS_* env; never prints them)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { ApiClient, TypedDefaultApi, SearchItemsRequestContent } = require('amazon-creators-api');
for (const n of Object.keys(process.env).filter(k=>k.startsWith('AMAZON_CREATORS_'))) process.env[n]=process.env[n].trim().replace(/^<(.*)>$/,'$1').trim();
const c=new ApiClient(); c.credentialId=process.env.AMAZON_CREATORS_CLIENT_ID; c.credentialSecret=process.env.AMAZON_CREATORS_CLIENT_SECRET; c.version=process.env.AMAZON_CREATORS_VERSION||'3.1'; c.marketplace=process.env.AMAZON_CREATORS_MARKETPLACE||'www.amazon.com';
const api=new TypedDefaultApi(c);
const req=new SearchItemsRequestContent(); req.partnerTag=process.env.AMAZON_CREATORS_PARTNER_TAG; req.keywords=process.argv[2]; req.itemCount=Number(process.argv[3]||10); req.searchIndex='All';
req.resources=['itemInfo.title','itemInfo.byLineInfo','itemInfo.features'];
try{ const r=await api.searchItems(c.marketplace,req);
 for(const it of r?.searchResult?.items||[]){ const f=(it.itemInfo?.features?.displayValues||[]).slice(0,process.argv[4]==='full'?99:4).join(' || ');
  console.log(`${it.asin} | ${it.itemInfo?.title?.displayValue} | ${it.itemInfo?.byLineInfo?.brand?.displayValue||''}\n    ${process.argv[4]==='full'?f:f.slice(0,600)}`);} }
catch(e){ console.error('ERR', e?.message||e); process.exit(1);}
