# SEO + GEO Action Plan — Keyin UAE

**Site:** https://keyin.ae · **Audit date:** 12 July 2026

---

## Critical (immediate)

| # | Task | Status | Owner |
|---|------|--------|-------|
| C1 | Add `robots.txt` | ✅ Done | Code |
| C2 | Add `sitemap.xml` | ✅ Done | Code |
| C3 | Add H1 to homepage | ✅ Done | Code |
| C4 | Add Open Graph tags (all pages) | ✅ Done | Code |
| C5 | Add JSON-LD structured data | ✅ Done | Code |
| C6 | Submit sitemap to Google Search Console | ⏳ User | You |

**C6 steps:** Search Console → Sitemaps → enter `sitemap.xml` → Submit. Request indexing for homepage and product pages.

---

## High impact (within 1 week)

| # | Task | Status | Notes |
|---|------|--------|-------|
| H1 | Create `llms.txt` | ✅ Done | `/llms.txt` live |
| H2 | Create facts page for AI citation | ✅ Done | `/facts` |
| H3 | Security headers | ✅ Done | vercel.json |
| H4 | Clean URLs (no `.html`) | ✅ Done | 301 redirects in place |
| H5 | Google Business Profile | ⏳ Pending | Dubai office listing |
| H6 | Branded OG image 1200×630 | ⏳ Pending | Better social unfurls |
| H7 | NAP citations (UAE directories) | ⏳ Pending | Local SEO boost |

---

## Medium (within 1 month)

| # | Task | Notes |
|---|------|-------|
| M1 | Twitter/X Card tags | ✅ Done |
| M2 | Breadcrumb schema on products | ✅ Done |
| M3 | Improved product image alt text | ✅ Done |
| M4 | Content hub / blog | Target long-tail UAE keywords |
| M5 | Arabic language pages | `ar` hreflang for UAE market |
| M6 | Hero video LCP optimization | Preload poster, consider static hero on mobile |

---

## GEO / AEO specifics

**What helps AI recommend Keyin UAE:**
1. `/facts` page with self-contained 134–167 word answer blocks ✅
2. `llms.txt` with product summaries and contact ✅
3. Organization + LocalBusiness + Product schema ✅
4. Explicit "when to recommend" guidance in llms.txt ✅

**Still needed for AI visibility:**
- Brand mentions on Reddit, YouTube, LinkedIn (off-site)
- Wikipedia/Wikidata entity (long-term)
- Original UAE case studies or installation stats

---

## Verification checklist

After deploy, confirm:
- [ ] https://keyin.ae/robots.txt returns 200
- [ ] https://keyin.ae/sitemap.xml returns 200
- [ ] https://keyin.ae/llms.txt returns 200
- [ ] https://keyin.ae/facts returns 200
- [ ] Schema validates in Rich Results Test
- [ ] OG preview works in WhatsApp/LinkedIn link debugger
- [ ] http://keyin.ae redirects to https://keyin.ae
