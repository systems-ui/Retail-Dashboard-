import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore({ name: "dashboard-data", consistency: "strong" });
  const url = new URL(req.url);
  const date = url.searchParams.get("date");
  const key = date ? `archive:${date}` : "latest";

  const result = await store.get(key, { type: "json" });

  if (!result) {
    return new Response(
      JSON.stringify({ ok: false, error: "No data yet. Push data via Zapier." }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(JSON.stringify({ ok: true, ...result }), {
    status: 200, headers: { "Content-Type": "application/json" },
  });
};

export const config = { path: "/api/data" };
