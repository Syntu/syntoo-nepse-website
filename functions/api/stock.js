import {json,historyFor,indicators} from "../_lib.js";
const BASE="https://nepseman-api-production.up.railway.app/api/v1";
async function nepse(path){const r=await fetch(BASE+path,{headers:{accept:"application/json"},cf:{cacheTtl:30,cacheEverything:true}});if(!r.ok)throw new Error("NepseMan "+path+" HTTP "+r.status);const j=await r.json();if(j?.success===false)throw new Error(j.error||"NepseMan error");return j?.data??j}
const arr=x=>Array.isArray(x)?x:Array.isArray(x?.content)?x.content:Array.isArray(x?.items)?x.items:[];
const first=(o,keys)=>{for(const k of keys)if(o&&o[k]!==undefined&&o[k]!==null)return o[k];return null};
export async function onRequestGet({request}){
 const u=new URL(request.url),symbol=(u.searchParams.get("symbol")||"").trim().toUpperCase();
 if(!/^[A-Z0-9._-]{1,20}$/.test(symbol))return Response.json({error:"Valid symbol required"},{status:400});
 try{
  const results=await Promise.allSettled([
   json("/market/live.json",20),json("/other/securities.json"),json("/company/financials.json",900),json("/company/profiles.json",900),json("/dividend/history.json",900),historyFor(symbol,12),
   nepse("/prices/today"),nepse("/securities/"+encodeURIComponent(symbol)),nepse("/securities/"+encodeURIComponent(symbol)+"/history?size=500")
  ]);
  const val=i=>results[i].status==="fulfilled"?results[i].value:null;
  const live=val(0)||[],secs=val(1)||[],fin=val(2)||[],profiles=val(3)||[],divs=val(4)||{},monthly=val(5)||{rows:[]};
  const prices=arr(val(6)),companyDetail=val(7),dailyRaw=arr(val(8));
  const liveQuote=live.find(x=>x.symbol===symbol)||null;
  const rawQuote=prices.find(x=>String(x.symbol||"").toUpperCase()===symbol)||null;
  const quote=rawQuote?{...rawQuote,ltp:first(rawQuote,["closingPrice","lastTradedPrice","ltp","close"]),percent_change:first(rawQuote,["percentageChange","percentChange","percent_change"]),volume:first(rawQuote,["totalTradedQuantity","volume","totalVolume"]),turnover:first(rawQuote,["totalTradedValue","turnover"]),open:first(rawQuote,["openPrice","open"]),high:first(rawQuote,["highPrice","high"]),low:first(rawQuote,["lowPrice","low"]),previousClose:first(rawQuote,["previousClosing","previousClose"])}:liveQuote;
  const security=secs.find(x=>x.symbol===symbol&&String(x.instrumentType||"").toLowerCase()==="equity")||null;
  if(!quote&&!security&&!companyDetail)return Response.json({status:"not_found",symbol,message:"Active ordinary equity symbol not found in current data sources"},{status:404});
  const f=fin.find(x=>x.symbol===symbol)||null;
  const profile=profiles.find(x=>x.symbol===symbol&&x.status==="A")||companyDetail||null;
  const daily=dailyRaw.map(x=>({date:first(x,["date","businessDate","tradeDate","transactionDate"]),open:first(x,["openPrice","open"]),high:first(x,["highPrice","high"]),low:first(x,["lowPrice","low"]),close:first(x,["closingPrice","closePrice","close","ltp","lastTradedPrice"]),volume:first(x,["totalTradedQuantity","volume","totalVolume"]),turnover:first(x,["totalTradedValue","turnover"])})).filter(x=>x.date&&Number.isFinite(Number(x.close))).map(x=>({...x,open:x.open===null?null:Number(x.open),high:x.high===null?null:Number(x.high),low:x.low===null?null:Number(x.low),close:Number(x.close),volume:x.volume===null?null:Number(x.volume),turnover:x.turnover===null?null:Number(x.turnover)})).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  const history=daily.length?daily:monthly.rows;
  const records=(divs.records||[]).filter(r=>Number(r[0])===Number(security?.id)).map(r=>({bonus:r[1]===null?null:Number(r[1]),cash:r[2]===null?null:Number(r[2]),total:r[3]===null?null:Number(r[3]),announced:r[4],bookClose:r[5],fiscalYear:r[6]})).sort((a,b)=>String(b.announced).localeCompare(String(a.announced)));
  const reports=(f?.reports||[]).map(r=>({...r,documents:(r.documents||[]).map(d=>({...d,url:"https://www.nepalstock.com.np/api/nots/security/fetchFiles?fileLocation="+encodeURIComponent(d.path)}))}));
  const latest=reports[0]||null,cashLatest=records.find(x=>x.cash!==null&&x.cash!==undefined);
  const fundamentals={eps:latest?.eps??null,bvps:latest?.net_worth_per_share??null,peCalculated:quote?.ltp&&Number(latest?.eps)>0?Number((quote.ltp/Number(latest.eps)).toFixed(2)):null,pbvCalculated:quote?.ltp&&Number(latest?.net_worth_per_share)>0?Number((quote.ltp/Number(latest.net_worth_per_share)).toFixed(2)):null,roeCalculated:latest?.eps&&latest?.net_worth_per_share?Number((Number(latest.eps)/Number(latest.net_worth_per_share)*100).toFixed(2)):null,cashDividendYieldCalculated:quote?.ltp&&cashLatest?.cash!==null?Number((Number(cashLatest.cash)/quote.ltp*100).toFixed(2)):null,latestReportType:latest?.type??null,latestFiscalYear:latest?.fy_nepali??latest?.fy??null};
  const fullOhlc=daily.some(x=>x.high!==null&&x.low!==null);
  return Response.json({status:"ok",symbol,company:security?.companyName||security?.securityName||first(companyDetail,["companyName","securityName","name"])||quote?.securityName||quote?.name,sector:security?.sectorName||first(companyDetail,["sectorName","sector"])||null,quote,profile,financials:{reports,latestReport:latest,calculated:fundamentals},dividendHistory:records,priceHistory:history,technical:indicators(history),dataCoverage:{priceObservations:history.length,months:monthly.months,priceHistorySource:daily.length?"NepseMan daily OHLCV endpoint":"YONEPSE monthly LTP archive",quoteSource:rawQuote?"NepseMan today-price endpoint":"YONEPSE live snapshot",ohlcAvailable:fullOhlc,fundamentalSource:"NEPSE company financial report index via YONEPSE",dividendSource:"NEPSE corporate-action archive via YONEPSE"},sources:[{name:"NepseMan unofficial API",url:"https://nepseman-api-production.up.railway.app/docs"},{name:"NEPSE",url:"https://www.nepalstock.com.np/"},{name:"SEBON",url:"https://www.sebon.gov.np/"}],fetchedAt:new Date().toISOString()},{headers:{"cache-control":"public, max-age=30, s-maxage=60"}});
 }catch(e){return Response.json({status:"unavailable",symbol,error:String(e.message||e)},{status:503})}
}