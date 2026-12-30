/* ============================================================
   Cloudflare Pages ← פונקציות השרת של Vercel (30.12, מעבר ל-pages.dev)
   ============================================================
   הקבצים ב-api/ נשארים כמו שהם (Vercel ממשיך להריץ אותם בכתובת הישנה).
   כאן הם עטופים: בקשת Cloudflare → req/res בסגנון Vercel → תשובה.
   Vercel-CDN-Cache-Control (erev, hqg) — נשמר במטמון של Cloudflare לאותו זמן,
   כדי שמאה מסכים שבודקים כל כמה שניות יהיו פנייה אחת לגוגל.
   ============================================================ */
export function wrap(handler) {
  return async function (ctx) {
    var request = ctx.request, url = new URL(request.url);
    var cached = null, cache = (typeof caches !== 'undefined') ? caches.default : null;
    if (cache && request.method === 'GET') {
      try { cached = await cache.match(request); } catch (e) { cached = null; }
      if (cached) return cached;
    }
    var query = {};
    url.searchParams.forEach(function (v, k) { if (!(k in query)) query[k] = v; });
    var body = request.method === 'POST' ? await request.text() : undefined;
    var req = { method: request.method, query: query, body: body, headers: Object.fromEntries(request.headers) };
    var headers = new Headers(), out = { status: 200, body: '' };
    var res = {
      statusCode: 200,
      setHeader: function (k, v) { headers.set(k, String(v)); },
      end: function (b) { out.body = b == null ? '' : b; }
    };
    await handler(req, res);
    var edge = headers.get('Vercel-CDN-Cache-Control');
    headers.delete('Vercel-CDN-Cache-Control');
    var resp = new Response(out.body, { status: res.statusCode, headers: headers });
    var m = edge && /max-age=(\d+)/.exec(edge);
    if (cache && m && res.statusCode === 200 && request.method === 'GET') {
      var c = resp.clone(), ch = new Headers(c.headers);
      ch.set('Cache-Control', 'public, max-age=' + m[1]);
      ctx.waitUntil(cache.put(request, new Response(c.body, { status: 200, headers: ch })));
    }
    return resp;
  };
}
