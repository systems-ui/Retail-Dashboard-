import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { "Content-Type": "application/json" },
    });
  }

  const zapierSecret = req.headers.get("x-webhook-secret");
  const expectedSecret = Netlify.env.get("ZAPIER_WEBHOOK_SECRET");
  if (expectedSecret && zapierSecret !== expectedSecret) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { "Content-Type": "application/json" },
    });
  }

  let payload;
  try { payload = await req.json(); } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON payload" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  const store = getStore({ name: "dashboard-data", consistency: "strong" });
  const timestamp = new Date().toISOString();
  const dateKey = timestamp.slice(0, 10);

  await store.setJSON("latest", { data: payload, updatedAt: timestamp });
  await store.setJSON(`archive:${dateKey}`, { data: payload, updatedAt: timestamp });

  return new Response(
    JSON.stringify({ ok: true, message: "Dashboard data updated", updatedAt: timestamp }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
};

export const config = { path: "/api/webhook/data" };
