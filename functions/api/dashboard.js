const BASE = "https://raw.githubusercontent.com/Shubhamnpk/yonepse/main/data";
const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=30, s-maxage=60" };
async function read(path) {
  const response = await fetch(BASE + path, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error("Source returned HTTP " + response.status);
  return response.json();
}
export async function onRequestGet() {
  const results = await Promise.allSettled([
    read("/market/indices.json"), read("/market/summary.json"), read("/market/top_stocks.json")
  ]);
  const [indicesR, summaryR, moversR] = results;
  const indexRows = indicesR.status === "fulfilled" ? indicesR.value : [];
  const summaryRows = summaryR.status === "fulfilled" ? summaryR.value : [];
  const movers = moversR.status === "fulfilled" ? moversR.value : {};
  const nepse = Array.isArray(indexRows) ? indexRows.find(x => /nepse index/i.test(x.index || "")) : null;
  const metric = label => Array.isArray(summaryRows) ? summaryRows.find(x => (x.detail || "").toLowerCase().includes(label))?.value ?? null : null;
  const partial = results.some(x => x.status === "rejected");
  const body = {
    status: results.every(x => x.status === "rejected") ? "unavailable" : partial ? "partial" : "ok",
    source: "YONEPSE public static dataset (unofficial; delayed/availability varies)",
    fetchedAt: new Date().toISOString(),
    sourceUpdatedAt: nepse?.generatedTime ?? null,
    nepseIndex: nepse?.currentValue ?? nepse?.close ?? null,
    change: nepse?.change ?? null,
    changePercent: nepse?.perChange ?? null,
    turnover: metric("total turnover"),
    volume: metric("total traded shares"),
    gainers: movers.top_gainer ?? [],
    losers: movers.top_loser ?? [],
    unavailable: results.flatMap((x,i)=>x.status==="rejected"?[["indices","summary","top_stocks"][i]]:[])
  };
  return new Response(JSON.stringify(body), { status: body.status === "unavailable" ? 503 : 200, headers });
}