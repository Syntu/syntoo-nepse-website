const URL = "https://raw.githubusercontent.com/Shubhamnpk/yonepse/main/data/market/live.json";
export async function onRequestGet({ request }) {
  const symbol = (new URL(request.url).searchParams.get("symbol") || "").trim().toUpperCase();
  const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=20, s-maxage=45" };
  if (!/^[A-Z0-9._-]{1,20}$/.test(symbol)) return new Response(JSON.stringify({ error: "Valid symbol is required" }), { status: 400, headers });
  try {
    const response = await fetch(URL, { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error("Source HTTP " + response.status);
    const rows = await response.json();
    const item = Array.isArray(rows) ? rows.find(x => String(x.symbol).toUpperCase() === symbol) : null;
    return new Response(JSON.stringify({ status: item ? "ok" : "unavailable", symbol, data: item, source: "YONEPSE public static dataset (unofficial)", fetchedAt: new Date().toISOString(), message: item ? null : "Symbol not present in current source dataset" }), { status: item ? 200 : 404, headers });
  } catch (error) {
    return new Response(JSON.stringify({ status: "unavailable", symbol, error: String(error.message || error), source: "YONEPSE public static dataset" }), { status: 503, headers });
  }
}