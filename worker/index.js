// Edge proxy: the browser only ever talks to /api/* on our own domain. The Supabase project URL and
// anon key live here (Worker var SUPABASE_URL, secret SUPABASE_ANON_KEY) and are never shipped to the page.
const PLACEHOLDER = 'theNammaStay';
const ALLOWED = ['/rest/v1/', '/auth/v1/', '/storage/v1/', '/functions/v1/', '/realtime/v1/'];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    // Where the visitor connects from (Cloudflare's own lookup, no third party), so the site can
    // suggest a language and currency. Only country and state/region codes are returned.
    if (url.pathname === '/api/geo') {
      const cf = request.cf || {};
      return new Response(JSON.stringify({ country: cf.country || null, region: cf.regionCode || null, regionName: cf.region || null }), {
        headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' },
      });
    }

    // Today's exchange rates (units per 1 INR) for showing prices in the visitor's currency.
    // Fetched from a free, key-less source and cached at the edge so visitors never call it directly.
    if (url.pathname === '/api/rates') {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/INR', { cf: { cacheTtl: 21600, cacheEverything: true } });
        const data = await res.json();
        if (!res.ok || data.result !== 'success') throw new Error('rates source ' + res.status);
        return new Response(JSON.stringify({ base: 'INR', updated: data.time_last_update_unix, rates: data.rates }), {
          headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' },
        });
      } catch {
        return new Response(JSON.stringify({ error: 'rates unavailable' }), { status: 502, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
    }

    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return new Response('Forbidden', { status: 403 });

    const path = url.pathname.slice(4);
    const json = (status, msg) => new Response(JSON.stringify({ code: status, error_code: 'proxy_error', msg, message: msg }), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return json(503, 'Sign-in is temporarily unavailable: the server is missing its database key. Please contact support.');
    if (!ALLOWED.some((p) => path.startsWith(p))) return json(404, 'Not found');

    const headers = new Headers(request.headers);
    ['cf-connecting-ip', 'cf-ipcountry', 'cf-ray', 'x-forwarded-for', 'x-real-ip'].forEach((h) => headers.delete(h));
    if (headers.get('apikey') === PLACEHOLDER) headers.set('apikey', env.SUPABASE_ANON_KEY);
    const auth = headers.get('authorization');
    if (auth === `Bearer ${PLACEHOLDER}`) {
      // New-style publishable keys are not JWTs and must not be sent as a bearer token.
      if (env.SUPABASE_ANON_KEY.startsWith('eyJ')) headers.set('authorization', `Bearer ${env.SUPABASE_ANON_KEY}`);
      else headers.delete('authorization');
    }

    const target = env.SUPABASE_URL.replace(/\/$/, '') + path + url.search;
    const res = await fetch(target, { method: request.method, headers, body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body, redirect: 'manual' });
    const out = new Response(res.body, res);
    out.headers.delete('server');
    out.headers.set('cache-control', 'private, no-store');
    return out;
  },
};
