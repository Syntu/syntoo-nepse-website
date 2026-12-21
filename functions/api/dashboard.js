const BASE="https://nepseman-api-production.up.railway.app/api/v1";
async function nepse(path,ttl=25){const r=await fetch(BASE+path,{headers:{accept:"application/json"},cf:{cacheTtl:ttl,cacheEverything:true}});if(!r.ok)throw new Error("NepseMan "+path+" HTTP "+r.status);const j=await r.json();if(j&&j.success===false)throw new Error(j.error||"NepseMan API error");return j?.data??j}
const arr=x=>Array.isArray(x)?x:Array.isArray(x?.content)?x.content:Array.isArray(x?.items)?x.items:[];
const first=(o,keys)=>{for(const k of keys)if(o&&o[k]!==undefined&&o[k]!==null)return o[k];return null};
export async function onRequestGet(){
 const paths=["/market/status","/market/summary","/indices/nepse","/prices/top/gainers","/prices/top/losers","/indices/subindices"];
 const results=await Promise.allSettled(paths.map(p=>nepse(p,25)));
 const v=i=>results[i].status==="fulfilled"?results[i].value:null;
 const status=v(0)||{},summary=v(1)||{},index=v(2)||{},gainers=arr(v(3)),losers=arr(v(4)),sub=arr(v(5));
 const idx=Array.isArray(index)?index.find(x=>/nepse/i.test(x.index||x.indexName||""))||index[0]||{}:index;
 const sectors=sub.map(x=>({name:first(x,["index","indexName","name","sectorName"]),value:first(x,["currentValue","indexValue","value"]),change:first(x,["change","pointsChange"]),changePercent:first(x,["percentChange","percentageChange","perChange"])})).filter(x=>x.name);
 const partial=results.some(x=>x.status==="rejected");
 if(results.every(x=>x.status==="rejected")){
   const pathsOld=["/market/indices.json","/market/summary.json","/market/top_stocks.json","/market/sector_indices.json","/market/live.json","/other/securities.json","/market/status.json"];
   const old=await Promise.allSettled(pathsOld.map(p=>fetch("https://raw.githubusercontent.com/Shubhamnpk/yonepse/main/data"+p,{headers:{accept:"application/json"},cf:{cacheTtl:30,cacheEverything:true}}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()})));
   const ov=i=>old[i].status==="fulfilled"?old[i].value:null,indices=ov(0)||[],sum=ov(1)||[],m=ov(2)||{},defs=ov(3)||[],sec=ov(5)||[],idxOld=indices.find(x=>/nepse index/i.test(x.index||""))||{};
   const metric=k=>sum.find(x=>(x.detail||"").toLowerCase().includes(k))?.value??null;
   return Response.json({status:"fallback",source:"YONEPSE public mirror",fetchedAt:new Date().toISOString(),sourceUpdatedAt:idxOld.generatedTime??null,nepseIndex:idxOld.currentValue??idxOld.close??null,change:idxOld.change??null,changePercent:idxOld.perChange??null,turnover:metric("total turnover"),volume:metric("total traded shares"),transactions:metric("total transactions"),gainers:m.top_gainer??[],losers:m.top_loser??[],sectors:defs.map(s=>{const i=indices.find(x=>Number(x.id)===Number(s.id));return{name:s.sectorMaster?.sectorDescription||s.indexName,value:i?.currentValue??i?.close??null,changePercent:i?.perChange??null}}),activeEquityCount:sec.filter(x=>x.status==="A"&&String(x.instrumentType||"").toLowerCase()==="equity").length},{headers:{"cache-control":"public, max-age=20, s-maxage=30"}});
 }
 return Response.json({status:partial?"partial":"ok",source:"NepseMan unofficial NEPSE API",fetchedAt:new Date().toISOString(),sourceUpdatedAt:first(idx,["businessDate","date","asOf","lastUpdated"])||first(summary,["businessDate","date","lastUpdated"])||null,marketStatus:first(status,["is_open","isOpen","status"]),nepseIndex:first(idx,["currentValue","nepseIndex","indexValue","value"])??first(summary,["nepseIndex"]),change:first(idx,["change","nepseChange"])??first(summary,["nepseChange"]),changePercent:first(idx,["percentChange","percentageChange"])??null,turnover:first(summary,["totalTurnover","turnover"]),volume:first(summary,["totalTradedShares","totalVolume"]),transactions:first(summary,["totalTransactions"]),gainers,losers,sectors,unavailable:paths.filter((p,i)=>results[i].status==="rejected")},{headers:{"cache-control":"public, max-age=20, s-maxage=30"}});
}