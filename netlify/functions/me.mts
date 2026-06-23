function validateSession(cookie, secret) {
  if (!cookie) return null;
  const sessionMatch = cookie.match(/session=([^;]+)/);
  if (!sessionMatch) return null;
  const token = sessionMatch[1];
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  if (parts[1] !== btoa(secret.slice(0, 8))) return null;
  try {
    const [email, expiry] = atob(parts[0]).split(":");
    if (Date.now() > parseInt(expiry)) return null;
    return email;
  } catch { return null; }
}

export default async (req) => {
  const cookie = req.headers.get("cookie");
  const secret = Netlify.env.get("SESSION_SECRET") || "default-secret-change-me";
  const email = validateSession(cookie, secret);
  if (!email) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { "Content-Type": "application/json" },
    });
  }
  return new Response(JSON.stringify({ email }), {
    status: 200, headers: { "Content-Type": "application/json" },
  });
};

export const config = { path: "/api/me" };
