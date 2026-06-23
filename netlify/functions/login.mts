import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { "Content-Type": "application/json" },
    });
  }

  let body;
  try { body = await req.json(); } catch {
    return new Response(JSON.stringify({ error: "Invalid request" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  const { email, password } = body;

  if (!email || !email.toLowerCase().endsWith("@resplendentceylon.com")) {
    return new Response(
      JSON.stringify({ error: "Access restricted to @resplendentceylon.com accounts only." }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  const usersEnv = Netlify.env.get("DASHBOARD_USERS") || "";
  const users = {};
  usersEnv.split(",").forEach((pair) => {
    const idx = pair.indexOf(":");
    if (idx > 0) {
      users[pair.slice(0, idx).trim().toLowerCase()] = pair.slice(idx + 1).trim();
    }
  });

  const storedPassword = users[email.toLowerCase()];
  if (!storedPassword || storedPassword !== password) {
    return new Response(JSON.stringify({ error: "Invalid email or password." }), {
      status: 401, headers: { "Content-Type": "application/json" },
    });
  }

  const secret = Netlify.env.get("SESSION_SECRET") || "default-secret-change-me";
  const sessionData = `${email}:${Date.now() + 86400000}`;
  const token = btoa(sessionData) + "." + btoa(secret.slice(0, 8));

  const response = new Response(JSON.stringify({ ok: true }), {
    status: 200, headers: { "Content-Type": "application/json" },
  });
  response.headers.set("Set-Cookie", `session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`);
  return response;
};

export const config = { path: "/api/login" };
