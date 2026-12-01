# Audit Response — 12 July 2026

External audit score: **78/100**. Fixes applied in codebase:

## Fixed (deployed)
| Finding | Fix |
|---------|-----|
| 14.1 MB hero video hurts LCP | Video deferred: no autoplay, `preload="none"`, mobile uses poster only, desktop loads after idle |
| www homepage not redirecting | `vercel.json` — explicit `/` + `/:path+` www→apex redirects |
| Keyin L manual PDF 404 | Replaced with email request link (PDF removed from keyin.life) |
| Missing FAQPage on `/facts` | FAQPage JSON-LD added (AI citation; not Google FAQ rich results) |

## Still open (manual / phase 2)
| Finding | Action |
|---------|--------|
| 3+ MB GIFs (`l-feature-6/7.gif`) | Convert to WebM/MP4 or compress — needs asset re-export |
| No WebP/AVIF | Convert hero poster + product PNGs |
| Semrush backlinks/traffic | Upgrade Semrush plan or use GSC Performance tab |
| Google Business Profile | Create/claim Dubai listing |
| Branded OG image 1200×630 | Design asset |

## Verify after deploy
- `curl -I https://www.keyin.ae/` → 308 to `https://keyin.ae/`
- Mobile Lighthouse LCP should improve (no 14 MB video on load)
- Rich Results Test on `/facts` → FAQPage detected
