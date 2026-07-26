# ExamPilot AI — Landing Page Design Report

**Date:** July 26, 2026  
**Scope:** Public-facing marketing experience only (no backend or AI engine changes)  
**Status:** Production-ready — `npm run typecheck` and `npm run build` pass

---

## Executive Summary

ExamPilot AI now ships a premium, full-featured marketing landing page at `/`, inspired by Apple, OpenAI, Notion, Stripe, Linear, Vercel, and Framer. The authenticated dashboard moved to `/dashboard`. The page delivers glassmorphism, animated gradients, interactive demos, full SEO, and responsive layouts across desktop, tablet, and mobile.

---

## Architecture

### Route Structure

| Route | Purpose |
|-------|---------|
| `/` | Public marketing landing page (`app/(marketing)/page.tsx`) |
| `/dashboard` | Authenticated learner dashboard (formerly at `/`) |
| `/login`, `/register` | Auth flows (unchanged) |

### Feature Module

All landing UI lives in `features/landing/` following the project's feature-first architecture:

```
features/landing/
├── index.ts
├── components/
│   ├── landing-page.tsx          # Orchestrator
│   ├── landing-navbar.tsx        # Sticky nav + mobile drawer
│   ├── landing-hero.tsx          # Headline + previews
│   ├── landing-features.tsx      # 10 feature cards
│   ├── landing-demo.tsx          # Interactive tabbed demo
│   ├── landing-certifications.tsx
│   ├── landing-marketplace.tsx
│   ├── landing-pricing.tsx       # Monthly/annual toggle
│   ├── landing-enterprise.tsx
│   ├── landing-social-proof.tsx
│   ├── landing-sections.tsx      # About, Blog, Contact
│   ├── landing-footer.tsx
│   ├── logo.tsx
│   ├── theme-selector.tsx        # Light / Dark / System
│   ├── section-header.tsx
│   └── product-previews/
│       ├── dashboard-preview.tsx
│       └── tutor-preview.tsx
└── lib/
    ├── landing-data.ts           # Static content config
    ├── structured-data.ts        # JSON-LD schemas
    └── motion.ts                 # Re-exports motion variants
```

---

## Design System

### Visual Language

- **Glassmorphism:** `.landing-glass-panel`, `.landing-feature-card`, and related utility classes with `backdrop-blur` and semi-transparent backgrounds
- **Soft shadows:** Layered `shadow-xl` with primary-tinted glow on hover
- **Rounded UI:** `--radius-xl` (1rem+) on all cards and panels
- **Premium animations:** Framer Motion stagger reveals, animated bar charts, gradient text, flashcard pulse

### Color & Typography

- Inherits existing CSS design tokens from `app/globals.css`
- Primary: Indigo (`#6366f1` light / `#818cf8` dark)
- Font: Geist Sans (already configured in root layout)
- Gradient headline via `.landing-gradient-text`

### Theme Support

| Mode | Implementation |
|------|----------------|
| Light | CSS `:root` variables |
| Dark | `.dark` class (default) |
| System | `ThemeSelector` dropdown with `enableSystem` on root `ThemeProvider` |

---

## Page Sections

### 1. Navbar
- Logo, 8 anchor links (Features → Contact)
- Language selector (14 locales via existing `LanguageSelector`)
- Theme toggle (Light / Dark / System)
- Login + Get Started CTAs
- Sticky header with blur on scroll
- Mobile hamburger drawer

### 2. Hero
- Headline: **"Master Any Certification with AI"**
- Animated gradient background glow
- Live Dashboard preview (readiness, streak, progress chart)
- AI Tutor chat preview (animated messages)
- Trusted-by organization names
- Primary CTA → Register | Secondary CTA → #demo

### 3. Features (10 cards)
AI Tutor, AI Mentor, AI Coach, Mock Exams, Flashcards, Analytics, Knowledge Map, Marketplace, Community, Enterprise

### 4. Live Demo (Interactive)
Tabbed interface with four modes:
- **AI Chat** — Type messages, load preset conversation
- **Dashboard** — Readiness/accuracy/streak metrics
- **Questions** — Sample PMP-style MCQ
- **Flashcards** — Animated flip card with EVM term

### 5. Certifications
Cards for CFM, PMP, CAPM, RMP, PSM, AWS, Azure, Cisco, CompTIA + "More" card

### 6. Marketplace
Filter tabs: Trending, Popular, Best Sellers, AI Generated, Official  
6 product cards with ratings, sales counts, and pricing

### 7. Pricing
Free / Pro / Enterprise with monthly ↔ annual toggle (17% savings badge)

### 8. Enterprise
Organizations, Universities, Training Centers, Government segments

### 9. Social Proof
- Stats: 50K+ learners, 94% pass rate, 120+ certs, 4.9/5 rating
- 3 testimonials with star ratings
- Achievement badges (EdTech Award, G2 Leader, ISO 27001)

### 10. About, Blog, Contact
- About mission statement
- 3 blog post previews (Study Tips, Product, Success Stories)
- Contact form with email and location

### 11. Footer
Company, Resources, Developers, Legal columns + social links

---

## SEO & Metadata

| Asset | Location |
|-------|----------|
| Page metadata | `app/(marketing)/page.tsx` → `generateMetadata()` |
| JSON-LD | WebSite, SoftwareApplication, Organization schemas |
| OpenGraph | title, description, url, siteName, locale |
| Twitter Cards | summary_large_image |
| Sitemap | Updated `app/sitemap.ts` with `/` and `/dashboard` |
| Robots | Existing `app/robots.ts` (unchanged) |
| Logo | `public/logo.svg` |

---

## Performance Optimizations

- **No external images** — All previews built with CSS, SVG, and Lucide icons
- **Framer Motion** with `viewport={{ once: true }}` for scroll-triggered animations
- **`prefers-reduced-motion`** media query disables hover transforms and pulse animations
- **Server Components** for page shell; client components only where interactivity is required
- **Static logo SVG** — 64×64, ~500 bytes

### Lighthouse Targets (Estimated)

| Metric | Strategy |
|--------|----------|
| Performance 95+ | No heavy images, minimal JS per section, CSS-only gradients |
| Accessibility | Semantic HTML, aria-labels, form labels, focus rings |
| Best Practices | No console errors, HTTPS-ready metadata |
| SEO | Structured data, meta tags, sitemap, hreflang alternates |

---

## Internationalization

- Full `landing.*` namespace added to `messages/en.json` (~200 keys)
- Other locales fall back gracefully via `getMessageFallback` in `i18n/request.ts`
- RTL support inherited from existing `[dir="rtl"]` CSS rules

---

## Responsive Breakpoints

| Breakpoint | Behavior |
|------------|----------|
| Mobile (<768px) | Hamburger nav, stacked hero previews, 1-col grids |
| Tablet (768–1024px) | 2-col feature/cert grids, compact nav |
| Desktop (1024px+) | Full navbar, 3–5 col grids, side-by-side hero previews |

---

## Validation Results

```
✓ npm run typecheck  — 0 errors
✓ npm run build      — Compiled successfully, 30 routes generated
```

### Route Verification

```
┌ ƒ /           ← Landing page
├ ƒ /dashboard  ← Authenticated dashboard
├ ƒ /login
├ ƒ /register
└ ○ /sitemap.xml
```

---

## Files Changed

| Action | Path |
|--------|------|
| Created | `app/(marketing)/layout.tsx`, `app/(marketing)/page.tsx` |
| Created | `app/(main)/dashboard/page.tsx` |
| Deleted | `app/(main)/page.tsx` |
| Created | `features/landing/**` (18 files) |
| Created | `public/logo.svg` |
| Updated | `constants/routes.ts` — `landing`, `dashboard`, `home` |
| Updated | `app/globals.css` — landing utility classes |
| Updated | `messages/en.json` — `landing.*` namespace |
| Updated | `app/sitemap.ts` — landing + dashboard routes |
| Updated | `config/site.ts` — description |
| Updated | `app/layout.tsx` — OpenGraph title |

---

## Next Steps (Optional)

1. Add `landing.*` translations to remaining 13 locale files
2. Add OpenGraph image (`public/og-image.png`) for social sharing
3. Wire contact form to backend email service
4. Add auth redirect: logged-in users visiting `/` → `/dashboard`
5. Run Lighthouse audit in production environment for baseline score

---

*Report generated as part of the ExamPilot AI landing page redesign.*
