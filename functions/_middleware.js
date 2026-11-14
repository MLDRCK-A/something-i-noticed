export function onRequest() {
  return new Response(
    "Something I Noticed is temporarily unavailable.",
    {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, noarchive",
      },
    },
  );
}
