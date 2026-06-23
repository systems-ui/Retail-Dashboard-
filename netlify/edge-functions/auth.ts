function validateSession(cookie, secret) {
  if (!cookie) return false;
  const sessionMatch = cookie.match(/session=([^;]+)/);
  if (!sessionMatch) return false;
  const token = sessionMatch[1];
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  if (parts[1] !== btoa(secret.slice(0, 8))) return false;
  try {
    const [, expiry] = atob(parts[0]).split(":");
    return Date.now() <= parseInt(expiry);
  } catch { return false; }
}

export default async (req, context) => {
  const url = new URL(req.url);

  // Always allow public paths
  const publicPaths = ["/", "/index.html", "/api/login", "/api/logout", "/api/webhook/data"];
  if (publicPaths.includes(url.pathname)) return context.next();

  const cookie = req.headers.get("cookie");
  const secret = Netlify.env.get("SESSION_SECRET") || "default-secret-change-me";
  const valid = validateSession(cookie, secret);

  // For API calls (fetch requests), return 401 JSON — NOT a redirect
  // This prevents the dashboard fetch from being redirected, which caused the loop
  const isApiCall = url.pathname.startsWith("/api/");
  if (!valid) {
    if (isApiCall) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    // Only redirect HTML page requests to login
    return Response.redirect(new URL("/", req.url), 302);
  }

  return context.next();
};

export const config = { path: ["/dashboard.html", "/api/data", "/api/me"] };
