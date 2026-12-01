// POST /api/opinly-webhook — Svix-signed webhook from Opinly on publish/update.
// Payload: { type: "content.paths-invalidated", data: { paths: ["/blog/slug", ...] } }
//
// Cache model on this site: blog pages are served by functions with
// `s-maxage=300, stale-while-revalidate` on Vercel's CDN, so every page
// refreshes itself within 5 minutes of a publish — there is no app-level
// cache to purge. This handler verifies the signature (so the endpoint can't
// be spoofed) and acknowledges, logging the invalidated paths for observability.

const { Webhook } = require('svix');

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  const secret = process.env.SVIX_WEBHOOK_SECRET;
  if (!secret) {
    console.error('SVIX_WEBHOOK_SECRET is not configured');
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: 'Webhook secret not configured' }));
  }

  let rawBody = '';
  try {
    rawBody = await readRawBody(req);
  } catch {
    /* fall through to the parsed-body fallback below */
  }
  // Fallback if the runtime already consumed the stream into req.body.
  if (!rawBody && req.body) {
    rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
  }

  let event;
  try {
    const wh = new Webhook(secret);
    event = wh.verify(rawBody, {
      'svix-id': req.headers['svix-id'],
      'svix-timestamp': req.headers['svix-timestamp'],
      'svix-signature': req.headers['svix-signature'],
    });
  } catch (err) {
    console.warn('Opinly webhook: invalid signature:', err.message);
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Invalid signature' }));
  }

  if (event && event.type === 'content.paths-invalidated') {
    const paths = (event.data && event.data.paths) || [];
    // CDN entries expire within s-maxage=300 on their own; nothing else to purge.
    console.log('Opinly webhook: paths invalidated:', paths.join(', ') || '(none)');
  } else {
    console.log('Opinly webhook: received event type:', event && event.type);
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ received: true }));
};
