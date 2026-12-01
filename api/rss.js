// GET /rss.xml (rewritten to /api/rss) — RSS 2.0 feed fed by Opinly /content/rss.

const { SITE, opinly, esc } = require('./_lib/opinly');

module.exports = async function handler(req, res) {
  let items = [];
  try {
    items = await opinly('/content/rss', { limit: 20 });
  } catch (err) {
    console.error('RSS error:', err);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.end('RSS feed temporarily unavailable');
  }

  const itemsXml = items.map(item => {
    const link = `${SITE}/blog/${item.slug}`;
    const categories = (item.categories || []).map(c => `      <category>${esc(c)}</category>`).join('\n');
    return `    <item>
      <title>${esc(item.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${new Date(item.date).toUTCString()}</pubDate>${item.description ? `
      <description>${esc(item.description)}</description>` : ''}${categories ? `
${categories}` : ''}
    </item>`;
  }).join('\n');

  const lastBuild = items.length ? new Date(items[0].date).toUTCString() : new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Keyin UAE Blog</title>
    <link>${SITE}/blog</link>
    <description>Smart lock guides, fire-safety advice, and UAE home-security know-how from the Keyin team.</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>
${itemsXml}
  </channel>
</rss>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.end(xml);
};
