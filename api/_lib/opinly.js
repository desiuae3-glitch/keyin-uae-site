// Shared Opinly API client + HTML rendering helpers for keyin.ae blog functions.
// Files in api/_lib are not exposed as serverless functions by Vercel.

const API_BASE = 'https://sdk.opinly.ai/v1';
const CDN_BASE = `https://cdn.opinly.ai/${process.env.OPINLY_CDN_NAMESPACE || 'YI6nF7L2OesZjjt8iZ4jJ'}`;
const SITE = 'https://keyin.ae';

class OpinlyError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function opinly(pathname, params) {
  const key = process.env.OPINLY_API_KEY;
  if (!key) throw new OpinlyError('OPINLY_API_KEY is not configured', 500);
  const url = new URL(API_BASE + pathname);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    }
  }
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
  });
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).title || ''; } catch { /* ignore */ }
    throw new OpinlyError(detail || `Opinly API responded ${res.status}`, res.status);
  }
  return res.json();
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Render image references exactly as the API returns them:
// full URLs pass through, bare fileKeys are prefixed with the CDN namespace.
function cdnUrl(fileKey) {
  if (!fileKey) return '';
  if (/^https?:\/\//i.test(fileKey)) return fileKey;
  return `${CDN_BASE}/${String(fileKey).replace(/^\//, '')}`;
}

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function jsonLd(obj) {
  // Escape < to keep </script> injection out of inline JSON-LD.
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
}

/* ---------- ProseMirror/TipTap ContentNode → HTML ---------- */

function applyMarks(text, marks) {
  let html = text;
  for (const mark of marks || []) {
    const attrs = mark.attrs || {};
    switch (mark.type) {
      case 'bold':
      case 'strong': html = `<strong>${html}</strong>`; break;
      case 'italic':
      case 'em': html = `<em>${html}</em>`; break;
      case 'underline': html = `<u>${html}</u>`; break;
      case 'strike': html = `<s>${html}</s>`; break;
      case 'code': html = `<code>${html}</code>`; break;
      case 'highlight': html = `<mark>${html}</mark>`; break;
      case 'subscript': html = `<sub>${html}</sub>`; break;
      case 'superscript': html = `<sup>${html}</sup>`; break;
      case 'link': {
        const href = esc(attrs.href || '#');
        const external = /^https?:\/\//i.test(attrs.href || '') && !(attrs.href || '').startsWith(SITE);
        html = `<a href="${href}"${external ? ' target="_blank" rel="noopener"' : ''}>${html}</a>`;
        break;
      }
      default: break;
    }
  }
  return html;
}

function slugifyHeading(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

function nodeText(node) {
  if (!node) return '';
  if (node.text) return node.text;
  return (node.content || []).map(nodeText).join('');
}

function renderChildren(node) {
  return (node.content || []).map(renderNode).join('');
}

function renderNode(node) {
  if (!node) return '';
  const attrs = node.attrs || {};
  switch (node.type) {
    case 'doc': return renderChildren(node);
    case 'text': return applyMarks(esc(node.text || ''), node.marks);
    case 'paragraph': {
      const inner = renderChildren(node);
      if (!inner.trim()) return '';
      return `<p>${inner}</p>`;
    }
    case 'heading': {
      // Demote level-1 headings to h2 — the post title owns the page's single h1.
      const level = Math.min(Math.max(attrs.level === 1 ? 2 : (attrs.level || 2), 2), 6);
      const id = slugifyHeading(nodeText(node));
      return `<h${level}${id ? ` id="${id}"` : ''}>${renderChildren(node)}</h${level}>`;
    }
    case 'bulletList': return `<ul>${renderChildren(node)}</ul>`;
    case 'orderedList': {
      const start = attrs.start && attrs.start !== 1 ? ` start="${Number(attrs.start)}"` : '';
      return `<ol${start}>${renderChildren(node)}</ol>`;
    }
    case 'listItem': return `<li>${renderChildren(node)}</li>`;
    case 'taskList': return `<ul class="task-list">${renderChildren(node)}</ul>`;
    case 'taskItem': return `<li>${attrs.checked ? '☑' : '☐'} ${renderChildren(node)}</li>`;
    case 'blockquote': return `<blockquote>${renderChildren(node)}</blockquote>`;
    case 'codeBlock': {
      const lang = attrs.language ? ` class="language-${esc(attrs.language)}"` : '';
      return `<pre><code${lang}>${esc(nodeText(node))}</code></pre>`;
    }
    case 'image':
    case 'figure': {
      const src = cdnUrl(attrs.src || attrs.fileKey);
      if (!src) return '';
      const alt = esc(attrs.alt || attrs.altText || '');
      const title = attrs.title ? ` title="${esc(attrs.title)}"` : '';
      const caption = attrs.caption ? `<figcaption>${esc(attrs.caption)}</figcaption>` : '';
      return `<figure><img src="${esc(src)}" alt="${alt}"${title} loading="lazy" decoding="async">${caption}</figure>`;
    }
    case 'horizontalRule': return '<hr>';
    case 'hardBreak': return '<br>';
    case 'table': return `<div class="table-wrap"><table>${renderChildren(node)}</table></div>`;
    case 'tableRow': return `<tr>${renderChildren(node)}</tr>`;
    case 'tableHeader': return `<th${attrs.colspan > 1 ? ` colspan="${Number(attrs.colspan)}"` : ''}>${renderChildren(node)}</th>`;
    case 'tableCell': return `<td${attrs.colspan > 1 ? ` colspan="${Number(attrs.colspan)}"` : ''}>${renderChildren(node)}</td>`;
    case 'youtube':
    case 'video':
    case 'iframe':
    case 'embed': {
      const src = attrs.src || attrs.url;
      if (!src) return '';
      return `<div class="embed-wrap"><iframe src="${esc(src)}" loading="lazy" allowfullscreen title="Embedded media"></iframe></div>`;
    }
    default:
      // Unknown node types: render their children rather than dropping content.
      return renderChildren(node);
  }
}

function readingMinutes(contentNode) {
  const words = nodeText(contentNode).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/* ---------- Shared page chrome ---------- */

const BLOG_CSS = `
.blog-hero{padding:3.5rem 0 2rem;background:linear-gradient(180deg,var(--neutral-50,#fafafa) 0%,#fff 100%)}
.blog-hero h1{font-size:clamp(28px,4vw,42px);font-weight:700;letter-spacing:-.03em;line-height:1.15;margin:0 0 .6rem}
.blog-hero .lead{color:var(--neutral-600,#525252);max-width:60ch;margin:0}
.blog-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.5rem;padding:2.5rem 0 3rem}
.blog-card{display:flex;flex-direction:column;background:#fff;border:1px solid var(--neutral-200,#e5e5e5);border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .2s,box-shadow .2s}
.blog-card:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(0,0,0,.08)}
.blog-card-img{aspect-ratio:16/9;width:100%;object-fit:cover;background:var(--neutral-100,#f5f5f5);display:block}
.blog-card-body{padding:1.1rem 1.25rem 1.35rem;display:flex;flex-direction:column;gap:.5rem;flex:1}
.blog-chip{align-self:flex-start;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--keyin-orange,#f97316);background:var(--keyin-orange-soft,rgba(249,115,22,.12));padding:.25rem .6rem;border-radius:999px}
.blog-card h2{font-size:19px;font-weight:700;line-height:1.3;margin:0}
.blog-card p{font-size:14px;color:var(--neutral-600,#525252);line-height:1.55;margin:0;flex:1}
.blog-card-meta{font-size:12.5px;color:var(--neutral-500,#737373);display:flex;gap:.5rem;flex-wrap:wrap}
.blog-pagination{display:flex;justify-content:center;gap:1rem;padding:0 0 4rem}
.blog-pagination a{display:inline-flex;align-items:center;gap:.4rem;font-weight:600;color:#fff;background:var(--keyin-orange,#f97316);padding:.7rem 1.5rem;border-radius:999px;text-decoration:none}
.blog-pagination a.secondary{background:transparent;color:var(--neutral-700,#404040);border:1px solid var(--neutral-200,#e5e5e5)}
.blog-empty{text-align:center;padding:4rem 1rem;color:var(--neutral-600,#525252)}
.author-head{display:flex;gap:1.25rem;align-items:center}
.author-head img{width:72px;height:72px;border-radius:50%;object-fit:cover}
.post-wrap{max-width:760px;margin:0 auto;padding:2.5rem 0 4rem}
.post-hero-img{width:100%;border-radius:16px;aspect-ratio:16/9;object-fit:cover;margin:0 0 1.75rem;background:var(--neutral-100,#f5f5f5)}
.post-meta{display:flex;flex-wrap:wrap;gap:.5rem 1rem;font-size:14px;color:var(--neutral-500,#737373);margin:.75rem 0 0}
.post-meta a{color:var(--keyin-orange,#f97316);text-decoration:none;font-weight:600}
.post-content{margin-top:2rem;font-size:17px;line-height:1.75;color:var(--neutral-800,#262626)}
.post-content h2{font-size:26px;margin:2.25rem 0 .75rem;letter-spacing:-.02em}
.post-content h3{font-size:21px;margin:1.75rem 0 .6rem}
.post-content p{margin:0 0 1.1rem}
.post-content ul,.post-content ol{margin:0 0 1.1rem;padding-left:1.4rem}
.post-content li{margin:.35rem 0}
.post-content img{max-width:100%;border-radius:12px}
.post-content figure{margin:1.75rem 0}
.post-content figcaption{font-size:13.5px;color:var(--neutral-500,#737373);margin-top:.5rem;text-align:center}
.post-content blockquote{border-left:3px solid var(--keyin-orange,#f97316);margin:1.5rem 0;padding:.25rem 0 .25rem 1.25rem;color:var(--neutral-600,#525252);font-style:italic}
.post-content pre{background:var(--neutral-950,#0a0a0a);color:#f5f5f5;border-radius:12px;padding:1.1rem 1.25rem;overflow-x:auto;font-size:14px}
.post-content code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em}
.post-content p code,.post-content li code{background:var(--neutral-100,#f5f5f5);padding:.1em .35em;border-radius:5px}
.post-content .table-wrap{overflow-x:auto;margin:1.5rem 0}
.post-content table{width:100%;border-collapse:collapse;font-size:15px}
.post-content th,.post-content td{border:1px solid var(--neutral-200,#e5e5e5);padding:.6rem .8rem;text-align:left}
.post-content th{background:var(--neutral-50,#fafafa)}
.embed-wrap{position:relative;aspect-ratio:16/9;margin:1.75rem 0}
.embed-wrap iframe{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:12px}
.post-tags{display:flex;flex-wrap:wrap;gap:.5rem;margin:2.5rem 0 0}
.post-tags a{font-size:12.5px;color:var(--neutral-600,#525252);border:1px solid var(--neutral-200,#e5e5e5);padding:.3rem .75rem;border-radius:999px;text-decoration:none}
.post-author-card{display:flex;gap:1rem;align-items:flex-start;background:var(--neutral-50,#fafafa);border:1px solid var(--neutral-200,#e5e5e5);border-radius:16px;padding:1.25rem;margin:2.5rem 0 0}
.post-author-card img{width:56px;height:56px;border-radius:50%;object-fit:cover}
.post-author-card .name{font-weight:700}
.post-author-card p{font-size:14px;color:var(--neutral-600,#525252);margin:.25rem 0 0;line-height:1.55}
.post-cta{background:var(--neutral-950,#0a0a0a);color:#fff;border-radius:16px;padding:2rem;margin:3rem 0 0;text-align:center}
.post-cta h2{font-size:24px;margin:0 0 .5rem}
.post-cta p{color:var(--neutral-200,#e5e5e5);margin:0 0 1.25rem}
.post-cta a{display:inline-block;background:var(--keyin-orange,#f97316);color:#fff;font-weight:700;padding:.8rem 1.75rem;border-radius:999px;text-decoration:none}
.blog-faqs{margin:3rem 0 0}
@media (max-width:640px){.post-content{font-size:16px}}
`;

function pageShell({ title, description, canonical, ogImage, ogType, jsonLdBlocks, breadcrumbHtml, bodyHtml, noindex }) {
  const robots = noindex ? 'noindex, follow' : 'index, follow';
  const image = ogImage || `${SITE}/assets/products/l-promo-bodies.png`;
  return `<!DOCTYPE html>
<html lang="en-AE">
<head>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5W6X7VCL');</script>
<!-- End Google Tag Manager -->
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-26EX0XY2JV"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-26EX0XY2JV');
</script>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="canonical" href="${esc(canonical)}">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${robots}">
  <meta property="og:site_name" content="Keyin UAE">
  <meta property="og:type" content="${ogType || 'website'}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(image)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image)}">
  <link rel="alternate" type="application/rss+xml" title="Keyin UAE Blog" href="${SITE}/rss.xml">
  <link rel="icon" href="/assets/brand/keyin-logo.png" type="image/png">
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/premium.css">
  <style>${BLOG_CSS}</style>
  ${(jsonLdBlocks || []).join('\n  ')}
</head>
<body class="premium detail-page">
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5W6X7VCL"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
<header class="header scrolled"><div class="container nav-bar">
  <a href="/" class="logo"><img src="/assets/brand/keyin-logo-light.png" alt="Keyin" class="logo-img logo-img--light" width="108" height="108"><span class="logo-badge">UAE</span></a>
  <nav class="nav-links"><a href="/keyin-l">Keyin L</a><a href="/keyin-lx">Keyin LX</a><a href="/blog">Blog</a><a href="/#contact">Contact</a></nav>
  <a href="/#contact" class="btn-quote">REQUEST QUOTE</a>
</div></header>
<main>
${breadcrumbHtml || ''}
${bodyHtml}
</main>
<footer class="footer"><div class="container"><div class="footer-bottom"><span>© 2026 Keyin UAE · <a href="/">keyin.ae</a> · <a href="/blog">Blog</a> · <a href="/rss.xml">RSS</a></span></div></div></footer>
<script src="/premium.js" defer></script>
</body>
</html>`;
}

function postCard(post) {
  const img = post.image && post.image.fileKey ? cdnUrl(post.image.fileKey) : '';
  const imgHtml = img
    ? `<img class="blog-card-img" src="${esc(img)}" alt="${esc((post.image && post.image.alt) || post.title)}" loading="lazy" decoding="async">`
    : '';
  const chip = post.category
    ? `<span class="blog-chip">${esc(post.category.name)}</span>`
    : '';
  const meta = [
    post.author ? esc(post.author.name) : '',
    fmtDate(post.firstPublishedAt),
  ].filter(Boolean).join('</span><span>·</span><span>');
  return `<a class="blog-card" href="/blog/${esc(post.slug)}">
    ${imgHtml}
    <div class="blog-card-body">
      ${chip}
      <h2>${esc(post.title)}</h2>
      <p>${esc(post.description)}</p>
      <div class="blog-card-meta"><span>${meta}</span></div>
    </div>
  </a>`;
}

function errorPage(res, status, heading, message) {
  const html = pageShell({
    title: `${heading} — Keyin UAE Blog`,
    description: message,
    canonical: `${SITE}/blog`,
    noindex: true,
    bodyHtml: `<div class="container"><div class="blog-empty"><h1>${esc(heading)}</h1><p>${esc(message)}</p><p><a href="/blog">← Back to the blog</a></p></div></div>`,
  });
  sendHtml(res, html, { status, cacheSeconds: 0 });
}

function sendHtml(res, html, { status = 200, cacheSeconds = 300 } = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    cacheSeconds > 0
      ? `public, s-maxage=${cacheSeconds}, stale-while-revalidate=86400`
      : 'no-store'
  );
  res.end(html);
}

function getQuery(req) {
  const url = new URL(req.url, SITE);
  return Object.fromEntries(url.searchParams.entries());
}

module.exports = {
  SITE,
  OpinlyError,
  opinly,
  esc,
  cdnUrl,
  fmtDate,
  jsonLd,
  renderNode,
  nodeText,
  readingMinutes,
  pageShell,
  postCard,
  errorPage,
  sendHtml,
  getQuery,
};
