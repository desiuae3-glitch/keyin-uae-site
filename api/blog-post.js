// GET /blog/:slug (rewritten to /api/blog-post?slug=:slug) — server-rendered post page.

const {
  SITE, OpinlyError, opinly, esc, cdnUrl, fmtDate, jsonLd,
  renderNode, readingMinutes, pageShell, errorPage, sendHtml, getQuery,
} = require('./_lib/opinly');

module.exports = async function handler(req, res) {
  const { slug } = getQuery(req);
  if (!slug) return errorPage(res, 404, 'Article not found', 'No article slug was provided.');

  let post;
  try {
    post = await opinly('/content/post', { slug });
  } catch (err) {
    if (err instanceof OpinlyError && (err.status === 404 || err.status === 400)) {
      return errorPage(res, 404, 'Article not found', 'This article does not exist or has been unpublished.');
    }
    console.error('Blog post error:', err);
    return errorPage(res, 503, 'Article temporarily unavailable', 'We could not load this article right now. Please try again in a few minutes.');
  }

  const canonical = `${SITE}/blog/${post.slug}`;
  const title = post.metaTitle || `${post.title} | Keyin UAE Blog`;
  const description = post.metaDescription || post.description || '';
  const heroKey = post.titleFile && post.titleFile.fileKey;
  const heroUrl = heroKey ? cdnUrl(heroKey) : '';
  const heroAlt = (post.titleFile && post.titleFile.altText) || post.title;

  const contentHtml = renderNode(post.content);
  const minutes = readingMinutes(post.content);

  const metaParts = [];
  if (post.author) metaParts.push(`By <a href="/blog/author/${esc(post.author.slug)}">${esc(post.author.name)}</a>`);
  if (post.firstPublishedAt) metaParts.push(`<time datetime="${esc(post.firstPublishedAt)}">${fmtDate(post.firstPublishedAt)}</time>`);
  if (post.modifiedAt && fmtDate(post.modifiedAt) !== fmtDate(post.firstPublishedAt)) {
    metaParts.push(`Updated <time datetime="${esc(post.modifiedAt)}">${fmtDate(post.modifiedAt)}</time>`);
  }
  metaParts.push(`${minutes} min read`);
  if (post.category) metaParts.push(`<a href="/blog/category/${esc(post.category.slug)}">${esc(post.category.name)}</a>`);

  const faqs = post.faqs || [];
  const faqHtml = faqs.length
    ? `<section class="blog-faqs"><h2>Frequently asked questions</h2>${faqs.map(f =>
        `<details class="faq-item"><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`
      ).join('\n')}</section>`
    : '';

  const tagsHtml = (post.tags || []).length
    ? `<div class="post-tags">${post.tags.map(t => `<a href="/blog/tag/${esc(t.slug)}">#${esc(t.name)}</a>`).join('')}</div>`
    : '';

  const authorCard = post.author
    ? `<aside class="post-author-card">
        ${post.author.fileKey ? `<img src="${esc(cdnUrl(post.author.fileKey))}" alt="${esc(post.author.name)}">` : ''}
        <div>
          <div class="name"><a href="/blog/author/${esc(post.author.slug)}">${esc(post.author.name)}</a></div>
          ${post.author.bio ? `<p>${esc(post.author.bio)}</p>` : ''}
        </div>
      </aside>`
    : '';

  const blogPosting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description,
    url: canonical,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    datePublished: post.firstPublishedAt,
    dateModified: post.modifiedAt || post.firstPublishedAt,
    ...(heroUrl ? { image: heroUrl } : {}),
    ...(post.author ? { author: { '@type': 'Person', name: post.author.name, url: `${SITE}/blog/author/${post.author.slug}` } } : {}),
    publisher: {
      '@type': 'Organization',
      name: 'Keyin UAE',
      url: SITE,
      logo: { '@type': 'ImageObject', url: `${SITE}/assets/brand/keyin-logo.png` },
    },
    ...(post.tags && post.tags.length ? { keywords: post.tags.map(t => t.name).join(', ') } : {}),
    ...(post.category ? { articleSection: post.category.name } : {}),
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
    ],
  };

  const jsonLdBlocks = [jsonLd(blogPosting), jsonLd(breadcrumb)];
  if (faqs.length) {
    jsonLdBlocks.push(jsonLd({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    }));
  }

  const bodyHtml = `<div class="container"><article class="post-wrap">
    <nav class="detail-breadcrumb"><a href="/">Home</a><span>›</span><a href="/blog">Blog</a><span>›</span><span>${esc(post.title)}</span></nav>
    ${post.category ? `<span class="blog-chip">${esc(post.category.name)}</span>` : ''}
    <h1 style="font-size:clamp(28px,4.5vw,44px);font-weight:700;letter-spacing:-.03em;line-height:1.15;margin:.6rem 0 0">${esc(post.title)}</h1>
    <div class="post-meta">${metaParts.join('<span>·</span>')}</div>
    ${heroUrl ? `<img class="post-hero-img" src="${esc(heroUrl)}" alt="${esc(heroAlt)}" style="margin-top:1.75rem" fetchpriority="high">` : ''}
    <div class="post-content">${contentHtml}</div>
    ${faqHtml}
    ${tagsHtml}
    ${authorCard}
    <div class="post-cta">
      <h2>Secure your home with Keyin</h2>
      <p>Fire-rated Korean smart locks, installed across all seven emirates. Keyin LX from AED 2,499.</p>
      <a href="/#contact">Book a free site survey</a>
    </div>
  </article></div>`;

  const html = pageShell({
    title,
    description,
    canonical,
    ogType: 'article',
    ogImage: heroUrl || undefined,
    jsonLdBlocks,
    bodyHtml,
  });

  // article OG extras
  const withArticleMeta = html.replace(
    '<meta name="twitter:card"',
    `<meta property="article:published_time" content="${esc(post.firstPublishedAt)}">
  <meta property="article:modified_time" content="${esc(post.modifiedAt || post.firstPublishedAt)}">
  ${post.author ? `<meta property="article:author" content="${esc(post.author.name)}">` : ''}
  ${post.category ? `<meta property="article:section" content="${esc(post.category.name)}">` : ''}
  <meta name="twitter:card"`
  );

  sendHtml(res, withArticleMeta, { cacheSeconds: 300 });
};
