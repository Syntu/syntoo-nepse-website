const URL = "https://raw.githubusercontent.com/Shubhamnpk/yonepse/main/data/notify/notices.json";
export async function onRequestGet() {
  const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=120, s-maxage=300" };
  try {
    const response = await fetch(URL, { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error("Source HTTP " + response.status);
    const data = await response.json();
    const notices = Object.entries(data || {}).flatMap(([group, rows]) => Array.isArray(rows) ? rows.map(x => ({ ...x, group })) : []);
    return new Response(JSON.stringify({ status: "ok", source: "YONEPSE public static dataset (unofficial)", fetchedAt: new Date().toISOString(), notices }), { headers });
  } catch (error) {
    return new Response(JSON.stringify({ status: "unavailable", source: "YONEPSE public static dataset", error: String(error.message || error), notices: [] }), { status: 503, headers });
  }
}