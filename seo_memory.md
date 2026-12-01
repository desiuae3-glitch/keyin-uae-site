# SEO Memory — Keyin UAE

> Persistent context for cross-session SEO work. Update after each major change.

## Last audit
- **Date:** 2026-07-12
- **URL:** https://keyin.ae
- **Health score (pre-fix):** 52/100
- **Health score (post-implementation):** ~78/100 (estimated)

## Implemented (2026-07-12)
- [x] `robots.txt` with AI crawler allow rules + sitemap pointer
- [x] `sitemap.xml` (4 URLs: home, keyin-l, keyin-lx, facts)
- [x] `llms.txt` for AI crawler context
- [x] `/facts` page — citeable facts for AEO/GEO
- [x] JSON-LD: Organization + LocalBusiness (home), Product + Breadcrumb (products)
- [x] Open Graph + Twitter Cards (all pages)
- [x] H1 on homepage hero
- [x] Clean URLs via `vercel.json` (`/keyin-l` not `.html`)
- [x] Security headers (HSTS, nosniff, frame-options, referrer-policy)
- [x] Improved meta descriptions + product image alt text
- [x] Canonical URLs on all pages

## Pending — Critical
- [ ] Submit sitemap to Google Search Console (requires OAuth — user action)
- [ ] Verify domain property in GSC if not already done

## Pending — High impact (within 1 week)
- [ ] Add Google Business Profile for Dubai office (local pack)
- [ ] Build citations: NAP consistency on UAE business directories
- [ ] Add `sameAs` URLs to Organization schema (LinkedIn, Instagram when available)
- [ ] Create OG image asset (1200×630 branded) — currently using product PNG
- [ ] IndexNow key for Bing instant indexing

## Pending — Medium
- [ ] Blog/content hub for long-tail keywords ("smart lock for villa Dubai")
- [ ] FAQ section on facts page (HTML only — no FAQ schema for commercial site)
- [ ] Arabic (`ar`) locale pages for UAE bilingual audience
- [ ] CrUX / PageSpeed audit on hero video LCP

## Files map
| File | Purpose |
|------|---------|
| `robots.txt` | Crawl rules |
| `sitemap.xml` | URL discovery |
| `llms.txt` | AI crawler briefing |
| `facts.html` | AEO facts page → `/facts` |
| `vercel.json` | Redirects, headers, cleanUrls |
| `SEO_PROJECT_BRIEF.md` | Brand + keyword context |
| `SEO_ACTION_PLAN.md` | Prioritized task list |

## GSC submission (user steps)
1. Go to https://search.google.com/search-console
2. Add property `https://keyin.ae` (DNS or HTML verification)
3. Sitemaps → Submit `https://keyin.ae/sitemap.xml`
4. URL Inspection → Request indexing for `/`, `/keyin-l`, `/keyin-lx`, `/facts`

## Schema validation
Test at: https://validator.schema.org/ or Google Rich Results Test

## Deploy command
```bash
cd "C:\Desi claude\files\keyin-uae-site"
npx vercel --prod --yes
```
