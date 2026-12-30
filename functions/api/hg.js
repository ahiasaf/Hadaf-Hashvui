/* /api/hg ב-Cloudflare Pages (30.12): השוברים נשארים ב-Vercel, כי פרטי הגישה
   ל-HappyGift שמורים רק במשתני הסביבה שם. כאן רק מעבירים את הבקשה כמו שהיא. */
var HG = 'https://hadaf-hashvui.vercel.app/api/hg';
export async function onRequest(ctx) {
  var r = ctx.request;
  if (r.method !== 'POST') return new Response('{}', { status: 405, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  var b = await r.text();
  var up = await fetch(HG, { method: 'POST', body: b, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/json' } });
  return new Response(await up.text(), { status: up.status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
