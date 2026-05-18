/**
 * Cloudflare Worker — config storage for Match Pairs Telegram Mini App.
 *
 * POST /  — store a config, returns { id }
 * GET /:id — retrieve a stored config JSON
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function generateId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
  let id = '';
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // POST / — store config
    if (request.method === 'POST' && (url.pathname === '/' || url.pathname === '')) {
      try {
        const body = await request.text();
        // Validate it's valid JSON
        JSON.parse(body);

        // Generate a unique short ID
        let id;
        for (let attempt = 0; attempt < 5; attempt++) {
          id = generateId();
          const existing = await env.CONFIGS.get(id);
          if (!existing) break;
        }

        // Store with 1-year expiration
        await env.CONFIGS.put(id, body, { expirationTtl: 365 * 24 * 60 * 60 });

        return new Response(JSON.stringify({ id }), {
          status: 201,
          headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
      }
    }

    // GET /:id — retrieve config
    if (request.method === 'GET' && url.pathname.length > 1) {
      const id = url.pathname.slice(1);
      const config = await env.CONFIGS.get(id);
      if (!config) {
        return new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
      }
      return new Response(config, {
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
      });
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  },
};
