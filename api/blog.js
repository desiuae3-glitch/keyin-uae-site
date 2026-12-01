// GET /blog (rewritten to /api/blog) — server-rendered blog index.
// Also serves /blog/category/:slug, /blog/author/:slug, /blog/tag/:slug via
// vercel.json rewrites that pass the filter as a query param.

const {
  SITE, OpinlyError, opinly, esc, cdnUrl, fmtDate, jsonLd,
  pageShell, postCard, errorPage, sendHtml, getQuery,
} = require('./_lib/opinly');

module.exports = async function handler(req, res) {
  const q = getQuery(req);
  const category = q.category || '';
  const author = q.author || '';
  const tag = q.tag || '';
  const cursor = q.cursor || '';
  const sort = q.sort === 'oldest' ? 'oldest' : 'newest';

  let list;
  let authorDetail = null;
  try {
    const requests = [opinly('/content/posts', { limit: 12, cursor, category, author, tag, sort })];
    if (author) {
      requests.push(opinly(`/content/authors/${encodeURIComponent(author)}`).catch(() => null));
    }
    const results = await Promise.all(requests);
    list = results[0];
    if (author && results[1] && results[1].type === 'author') authorDetail = results[1].data;
  } catch (err) {
    if (err instanceof OpinlyError && err.status === 400) {
      return errorPage(res, 404, 'Page not found', 'That blog page does not exist.');
    }
    console.error('Blog index error:', err);
    return errorPage(res, 503, 'Blog temporarily unavailable', 'We could not load the blog right now. Please try again in a few minutes.');
  }

  const posts = list.data || [];

  // Page identity: base path (used for canonical + pagination links) and heading.
  let basePath = '/blog';
  let heading = 'Keyin UAE Blog';
  let lead = 'Smart lock guides, fire-safety advice, and UAE home-security know-how from the Keyin team.';
  let crumbLabel = 'Blog';

  if (category) {
    const name = (posts[0] && posts[0].category && posts[0].category.name) || category.replace(/-/g, ' ');
    basePath = `/blog/category/${category}`;
    heading = name;
    lead = `Articles in “${name}” from the Keyin UAE blog.`;
    crumbLabel = name;
  } else if (author) {
    const name = (authorDetail && authorDetail.name) || (posts[0] && posts[0].author && posts[0].author.name) || author.replace(/-/g, ' ');
    basePath = `/blog/author/${author}`;
    heading = name;
    lead = (authorDetail && authorDetail.bio) || `Articles written by ${name} on the Keyin UAE blog.`;
    crumbLabel = name;
  } else if (tag) {
    const name = (posts[0] && (posts[0].tags || []).find(t => t.slug === tag) || { name: tag.replace(/-/g, ' ') }).name;
    basePath = `/blog/tag/${tag}`;
    heading = `#${name}`;
    lead = `Articles tagged “${name}” from the Keyin UAE blog.`;
    crumbLabel = name;
  }

  const canonical = SITE + basePath;

  const authorImg = authorDetail && authorDetail.image && authorDetail.image.fileKey
    ? `<img src="${esc(cdnUrl(authorDetail.image.fileKey))}" alt="${esc(authorDetail.name)}">`
    : '';
  const heroInner = author && authorDetail
    ? `<div class="author-head">${authorImg}<div><h1>${esc(heading)}</h1><p class="lead">${esc(lead)}</p></div></div>`
    : `<h1>${esc(heading)}</h1><p class="lead">${esc(lead)}</p>`;

  const grid = posts.length
    ? `<div class="blog-grid">${posts.map(postCard).join('\n')}</div>`
    : `<div class="blog-empty"><h2>No articles here yet</h2><p>Check back soon — new guides are on the way.</p><p><a href="/blog">← All articles</a></p></div>`;

  const paginationLinks = [];
  if (cursor) paginationLinks.push(`<a class="secondary" href="${esc(basePath)}">← Newest articles</a>`);
  if (list.has_more && list.next_cursor) {
    paginationLinks.push(`<a href="${esc(basePath)}?cursor=${encodeURIComponent(list.next_cursor)}" rel="next">Older articles →</a>`);
  }
  const pagination = paginationLinks.length ? `<nav class="blog-pagination" aria-label="Blog pagination">${paginationLinks.join('')}</nav>` : '';

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
  ];
  if (basePath !== '/blog') {
    breadcrumbItems.push({ '@type': 'ListItem', position: 3, name: heading, item: canonical });
  }

  const jsonLdBlocks = [
    jsonLd({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: breadcrumbItems }),
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Keyin UAE Blog',
      url: `${SITE}/blog`,
      publisher: { '@type': 'Organization', name: 'Keyin UAE', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/assets/brand/keyin-logo.png` } },
      blogPost: posts.map(p => ({
        '@type': 'BlogPosting',
        headline: p.title,
        url: `${SITE}/blog/${p.slug}`,
        datePublished: p.firstPublishedAt,
        dateModified: p.lastPublishedAt,
        ...(p.author ? { author: { '@type': 'Person', name: p.author.name } } : {}),
      })),
    }),
  ];

  const crumbTrail = basePath === '/blog'
    ? `<a href="/">Home</a><span>›</span><span>Blog</span>`
    : `<a href="/">Home</a><span>›</span><a href="/blog">Blog</a><span>›</span><span>${esc(crumbLabel)}</span>`;

  const title = basePath === '/blog'
    ? 'Blog — Smart Lock Guides & UAE Home Security | Keyin UAE'
    : `${heading} — Keyin UAE Blog`;

  const html = pageShell({
    title,
    description: lead,
    canonical,
    noindex: Boolean(cursor), // paginated pages: crawl but don't index duplicates
    jsonLdBlocks,
    breadcrumbHtml: `<section class="blog-hero"><div class="container">
      <nav class="detail-breadcrumb">${crumbTrail}</nav>
      ${heroInner}
    </div></section>`,
    bodyHtml: `<div class="container">${grid}${pagination}</div>`,
  });

  sendHtml(res, html, { cacheSeconds: 300 });
};
