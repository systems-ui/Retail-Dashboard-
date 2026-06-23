export default async (req) => {
  const response = new Response(JSON.stringify({ ok: true }), {
    status: 200, headers: { "Content-Type": "application/json" },
  });
  response.headers.set("Set-Cookie", "session=; Path=/; HttpOnly; Max-Age=0");
  return response;
};

export const config = { path: "/api/logout" };
