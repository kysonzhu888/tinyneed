// Retired URLs must never fall through to previously cached Pages assets.
export function onRequest() {
  return new Response("Gone", {
    status: 410,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
