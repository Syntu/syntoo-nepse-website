import {json} from "../_lib.js";
export async function onRequestGet({request}) {
  const q=(new URL(request.url).searchParams.get("sector")||"").trim().toLowerCase();
  try {
    const securities=await json("/other/securities.json",300);
    const rows=securities.filter(x=>String(x.instrumentType||"").toLowerCase()==="equity"&&x.status==="A");
    const sectors=[...new Set(rows.map(x=>x.sectorName).filter(Boolean))].sort();
    const companies=rows.filter(x=>!q||String(x.sectorName||"").toLowerCase()===q).map(x=>({symbol:x.symbol,name:x.companyName||x.securityName,sector:x.sectorName||null}));
    return Response.json({status:"ok",sectors,companies,count:companies.length,source:"YONEPSE public securities mirror; NEPSE-origin dataset, unofficial distribution",fetchedAt:new Date().toISOString()},{headers:{"cache-control":"public, max-age=300, s-maxage=300"}});
  } catch(e) { return Response.json({status:"unavailable",error:String(e.message||e),sectors:[],companies:[]},{status:503}); }
}