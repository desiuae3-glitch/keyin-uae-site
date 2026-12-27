// GET /sitemap.xml (rewritten to /api/sitemap).
// Merges the static keyin.ae pages with every blog route from Opinly /content/routes.

const { SITE, opinly, esc } = require('./_lib/opinly');

// Static site pages (previously the hand-maintained sitemap.xml).
const STATIC_PAGES = [
  { path: '/', priority: '1.0', changefreq: 'weekly', lastmod: '2026-12-01' },
  { path: '/keyin-l', priority: '0.95', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/keyin-lx', priority: '0.95', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/keyin-ha', priority: '0.95', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/keyin-l-vs-keyin-lx', priority: '0.9', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/best-smart-door-lock-dubai', priority: '0.9', changefreq: 'monthly', lastmod: '2026-12-21' },
  { path: '/smart-door-lock-dubai', priority: '0.9', changefreq: 'monthly', lastmod: '2026-12-21' },
  { path: '/smart-lock-installation-dubai', priority: '0.9', changefreq: 'monthly', lastmod: '2026-12-21' },
  { path: '/smart-door-lock-villa-dubai', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/smart-door-lock-abu-dhabi', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/fire-rated-door-lock-uae', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/facts', priority: '0.75', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/faq', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-01' },
  { path: '/smart-lock-vs-traditional-lock-dubai', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-02' },
  { path: '/fire-rated-smart-lock-guide', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-02' },
  { path: '/smart-lock-installation-guide-dubai', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-02' },
  { path: '/fire-rated-smart-lock-dubai', priority: '0.9', changefreq: 'monthly', lastmod: '2026-12-06' },
  { path: '/face-recognition-door-lock-uae', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-06' },
  { path: '/smart-lock-hotel-office-dubai', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-06' },
  { path: '/smart-lock-price-guide-uae', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-22' },
    { path: '/access-control-dubai', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-26' },
    { path: '/hotel-door-lock-system', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-26' },
    { path: '/card-access-door-lock', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-26' },
      { path: '/smart-lock-glass-door', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-26' },
      { path: '/biometric-door-lock-dubai', lastmod: '2026-12-27', priority: 0.8 },
      { path: '/smart-lock-main-door', priority: '0.85', changefreq: 'monthly', lastmod: '2026-12-26' },
    ];

function blogRouteToPath(route) {
  switch (route.type) {
    case 'home': return '/blog';
    case 'post': return `/blog/${route.slug}`;
    case 'category': return `/blog/category/${route.slug}`;
    case 'author': return `/blog/author/${route.slug}`;
    case 'tag': return `/blog/tag/${route.slug}`;
    default: return null;
  }
}

function priorityFor(type) {
  if (type === 'post') return '0.7';
  if (type === 'home') return '0.8';
  return '0.5'; // category / author / tag archives
}

function urlEntry({ loc, lastmod, changefreq, priority }) {
  return `  <url>
    <loc>${esc(loc)}</loc>${lastmod ? `
    <lastmod>${esc(lastmod)}</lastmod>` : ''}${changefreq ? `
    <changefreq>${changefreq}</changefreq>` : ''}${priority ? `
    <priority>${priority}</priority>` : ''}
  </url>`;
}

module.exports = async function handler(req, res) {
  const entries = STATIC_PAGES.map(p => urlEntry({
    loc: SITE + p.path,
    lastmod: p.lastmod,
    changefreq: p.changefreq,
    priority: p.priority,
  }));

  // Blog routes are additive — if the Opinly API is down, still serve the static sitemap.
  try {
    const routes = await opinly('/content/routes');
    for (const route of routes) {
      const path = blogRouteToPath(route);
      if (!path) continue;
      entries.push(urlEntry({
        loc: SITE + path,
        lastmod: route.lastModified ? route.lastModified.slice(0, 10) : undefined,
        changefreq: route.type === 'home' ? 'daily' : 'weekly',
        priority: priorityFor(route.type),
      }));
    }
  } catch (err) {
    console.error('Sitemap: Opinly routes unavailable, serving static pages only:', err.message);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.end(xml);
};
