const ROOT="https://raw.githubusercontent.com/Shubhamnpk/yonepse/main/data";
export async function json(path,ttl=60){const r=await fetch(ROOT+path,{headers:{accept:"application/json"},cf:{cacheTtl:ttl,cacheEverything:true}});if(!r.ok)throw new Error("Dataset "+path+" HTTP "+r.status);return r.json()}
export const num=v=>v===null||v===undefined||v===""?null:Number(v);
export function ema(a,p){if(a.length<p)return null;const k=2/(p+1);let v=a.slice(0,p).reduce((x,y)=>x+y,0)/p;for(let i=p;i<a.length;i++)v=a[i]*k+v*(1-k);return v}
export function rsi(a,p=14){if(a.length<=p)return null;let g=0,l=0;for(let i=1;i<=p;i++){const d=a[i]-a[i-1];if(d>0)g+=d;else l-=d}g/=p;l/=p;for(let i=p+1;i<a.length;i++){const d=a[i]-a[i-1];g=(g*(p-1)+Math.max(d,0))/p;l=(l*(p-1)+Math.max(-d,0))/p}return l===0?100:100-100/(1+g/l)}
export function indicators(history){
 const c=history.map(x=>Number(x.close)).filter(Number.isFinite);
 if(c.length<20)return {status:"insufficient_history",observations:c.length,required:20};
 const sma=p=>c.length>=p?c.slice(-p).reduce((a,b)=>a+b,0)/p:null;
 const mean=sma(20),sd=mean===null?null:Math.sqrt(c.slice(-20).reduce((sum,x)=>sum+(x-mean)**2,0)/20);
 const m12=ema(c,12),m26=ema(c,26),macdSeries=[];
 for(let i=26;i<=c.length;i++){const e12=ema(c.slice(0,i),12),e26=ema(c.slice(0,i),26);if(e12!==null&&e26!==null)macdSeries.push(e12-e26)}
 const signal=ema(macdSeries,9);
 let atr14=null,supertrend=null,supertrendStatus="Unavailable: full OHLC high/low history not supplied";
 const ohlc=history.filter(x=>Number.isFinite(Number(x.high))&&Number.isFinite(Number(x.low))&&Number.isFinite(Number(x.close)));
 if(ohlc.length>=15){
  const tr=ohlc.map((x,i)=>i===0?Number(x.high)-Number(x.low):Math.max(Number(x.high)-Number(x.low),Math.abs(Number(x.high)-Number(ohlc[i-1].close)),Math.abs(Number(x.low)-Number(ohlc[i-1].close))));
  let atr=tr.slice(1,15).reduce((a,b)=>a+b,0)/14;
  let finalUpper=null,finalLower=null,trend=1,st=null;
  for(let i=14;i<ohlc.length;i++){
   if(i>14)atr=(atr*13+tr[i])/14;
   const mid=(Number(ohlc[i].high)+Number(ohlc[i].low))/2,bu=mid+3*atr,bl=mid-3*atr;
   const prevClose=Number(ohlc[i-1].close);
   finalUpper=finalUpper===null||bu<finalUpper||prevClose>finalUpper?bu:finalUpper;
   finalLower=finalLower===null||bl>finalLower||prevClose<finalLower?bl:finalLower;
   const close=Number(ohlc[i].close);
   if(trend===1&&close<finalLower)trend=-1;else if(trend===-1&&close>finalUpper)trend=1;
   st=trend===1?finalLower:finalUpper;
  }
  atr14=atr;supertrend=st;supertrendStatus=trend===1?"Bullish (3,14)":"Bearish (3,14)";
 }
 return {status:"calculated",observations:c.length,rsi14:rsi(c),ema9:ema(c,9),ema20:ema(c,20),ema50:ema(c,50),ema200:ema(c,200),sma20:sma(20),sma50:sma(50),sma100:sma(100),sma200:sma(200),macd:m12!==null&&m26!==null?m12-m26:null,macdSignal:signal,macdHistogram:m12!==null&&m26!==null&&signal!==null?m12-m26-signal:null,bollinger:{middle:mean,upper:mean===null?null:mean+2*sd,lower:mean===null?null:mean-2*sd},support20:Math.min(...c.slice(-20)),resistance20:Math.max(...c.slice(-20)),atr14,supertrend,supertrendStatus};
}
export function monthList(n=12){const d=new Date();const out=[];for(let i=0;i<n;i++){const x=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-i,1));out.push(x.toISOString().slice(0,7))}return out.reverse()}
export async function historyFor(symbol,months=12){const files=await Promise.allSettled(monthList(months).map(m=>json("/ltp/monthly/"+m+".json",300)));const rows=[];for(const f of files){if(f.status!=="fulfilled")continue;const d=f.value,series=d.series?.[symbol]||[];for(const row of series){const [idx,close,volume,turnover,trades]=row;const date=d.dates?.[idx];if(date&&Number.isFinite(Number(close)))rows.push({date,close:Number(close),volume:num(volume),turnover:num(turnover),trades:num(trades)})}}const unique=[...new Map(rows.map(x=>[x.date,x])).values()].sort((a,b)=>a.date.localeCompare(b.date));return {rows:unique,months:monthList(months)}}
