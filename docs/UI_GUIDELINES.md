# ExamPilot AI — UI Guidelines

**Last updated:** July 2026  
**Design direction:** Dark-first premium SaaS · Glassmorphism · Motion-enhanced

---

## Design Philosophy

ExamPilot AI UI is inspired by:

| Reference | What we borrow |
|-----------|----------------|
| **Linear** | Clean typography, subtle borders, numbered lists, minimal chrome |
| **Stripe** | Gradient cards, hover lift, dashboard density, arrow affordances |
| **UWorld** | Exam urgency, readiness gauges, speedometer pass probability |
| **Duolingo** | Mission framing, XP rewards, animated achievement badges |
| **Notion** | Structured sections, progressive disclosure, muted hierarchy |

**Core principle:** Every screen answers *"What should I do next to pass my exam?"*

---

## Theme System

### Default Mode

Dark mode is the default (`defaultTheme="dark"` in root layout). System preference is supported via `next-themes`.

### CSS Custom Properties

Defined in `app/globals.css` and mapped via Tailwind v4 `@theme inline`:

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--background` | `#f8fafc` | `#0b0f1a` | Page background |
| `--foreground` | `#0f172a` | `#f1f5f9` | Primary text |
| `--primary` | `#6366f1` | `#818cf8` | CTAs, links, accents |
| `--card` | `rgba(255,255,255,0.7)` | `rgba(255,255,255,0.05)` | Card surfaces |
| `--muted-foreground` | `#64748b` | `#94a3b8` | Secondary text |
| `--border` | `rgba(148,163,184,0.3)` | `rgba(255,255,255,0.1)` | Borders |
| `--sidebar` | `rgba(255,255,255,0.85)` | `rgba(11,15,26,0.95)` | Sidebar bg |
| `--radius` | `0.75rem` | `0.75rem` | Base border radius |

### Tailwind Semantic Classes

Always prefer semantic tokens over raw colors:

```tsx
// ✅ Correct
className="bg-background text-foreground border-border"
className="text-muted-foreground bg-primary/10"

// ❌ Avoid in components
className="bg-gray-900 text-white"
```

---

## Typography

| Element | Class | Font |
|---------|-------|------|
| Page title | `text-3xl font-bold tracking-tight` | Geist Sans |
| Section title | `text-base font-semibold tracking-tight` | Geist Sans |
| Body | `text-sm` / `text-base` | Geist Sans |
| Label | `text-xs font-medium uppercase tracking-wider` | Geist Sans |
| Monospace | `font-mono` | Geist Mono |
| Hero headline | `text-4xl sm:text-5xl font-bold` | Geist Sans |

### Text Hierarchy

1. **Primary** — `text-foreground` / `font-semibold`  
2. **Secondary** — `text-muted-foreground`  
3. **Accent** — `text-primary`, domain-specific colors (emerald, amber, rose)  
4. **Gradient text** — `bg-gradient-to-r from-indigo-300 via-violet-300 to-purple-300 bg-clip-text text-transparent` (hero names)

---

## Glassmorphism

The signature surface treatment across the app.

### GlassCard (Static)

```tsx
// features/shared/components/glass-card.tsx
"rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl
 dark:border-white/10 dark:bg-white/5 shadow-lg"
```

Optional `glow` prop adds: `shadow-primary/10 ring-1 ring-primary/20`

### AnimatedGlassCard (Dashboard)

Extends GlassCard with Framer Motion entrance animation (`fadeInUp`, viewport-triggered).

### Glass Button Variant

```tsx
// components/ui/button.tsx — variant="glass"
"border border-white/20 bg-white/10 backdrop-blur-md
 dark:border-white/10 dark:bg-white/5"
```

### Shell Surfaces

- Sidebar: `bg-sidebar/95 backdrop-blur-xl`
- Header: `bg-background/60 backdrop-blur-xl`
- AppShell: gradient orbs with `blur-3xl` for ambient depth

---

## Color Semantics

### Mastery Thresholds

Used in knowledge map, domain cards, and topic progress:

| Range | Color | Label | Tailwind |
|-------|-------|-------|----------|
| ≥ 85% | Green | Strong | `text-emerald-400`, `bg-emerald-500` |
| 70–84% | Blue | Good | `text-blue-400`, `bg-blue-500` |
| 50–69% | Amber | Developing | `text-amber-400`, `bg-amber-500` |
| < 50% | Rose | Needs Focus | `text-rose-400`, `bg-rose-500` |

### Badge Variants

Custom CVA variants in `components/ui/badge.tsx`:

- `success` — emerald (positive trends, unlocked)  
- `warning` — amber (caution, developing)  
- `danger` — red (critical, weak areas)

### Stat Card Accents

Each dashboard stat has a dedicated accent color:

| Stat | Color |
|------|-------|
| Questions | Blue |
| Study Hours | Violet |
| Accuracy | Emerald |
| Streak | Orange |
| XP | Amber |

---

## Spacing & Layout

### Page Container

```tsx
<div className="mx-auto max-w-7xl space-y-6 pb-8">
```

### Grid Patterns

| Pattern | Classes |
|---------|---------|
| Stats row | `grid gap-3 sm:grid-cols-2 lg:grid-cols-5` |
| Two-column | `grid gap-6 lg:grid-cols-2` |
| Domain grid | `grid gap-3 sm:grid-cols-2 xl:grid-cols-4` |
| Quick actions | `grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6` |

### Shell Padding

Main content: `p-4 sm:p-6 lg:p-8`

---

## Component Library

Located in `components/ui/` — shadcn-style Radix primitives:

| Component | Variants / Notes |
|-----------|-----------------|
| `Button` | default, destructive, outline, secondary, ghost, link, **glass** |
| `Badge` | default, secondary, destructive, outline, **success**, **warning**, **danger** |
| `Card` | CardHeader, CardTitle, CardDescription, CardContent, CardFooter |
| `Progress` | Custom `indicatorClassName` for color overrides |
| `Avatar` | Radix Avatar with fallback initials |
| `Tabs` | Radix Tabs |
| `Switch` | Radix Switch |
| `Tooltip` | Used in collapsed sidebar |
| `ScrollArea` | Sidebar navigation scroll |

### Shared Feature Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `GlassCard` | `features/shared/` | Static glass surface |
| `PageHeader` | `features/shared/` | Page title + description |
| `AnimatedGlassCard` | `features/dashboard/` | Animated glass surface |
| `SectionHeader` | `features/dashboard/` | Section title + icon + action |
| `StatCard` | `features/dashboard/` | Compact stat tile |

---

## Motion & Animation

Framer Motion presets in `features/dashboard/lib/motion.ts`:

| Preset | Usage |
|--------|-------|
| `fadeInUp` | Section entrance |
| `staggerContainer` | Parent wrapper for staggered children |
| `staggerItem` | Individual card/item entrance |
| `scaleIn` | Badge/modal entrance |
| `slideInRight` | List item hover context |

### Animation Principles

1. **Viewport-triggered** — `whileInView` with `once: true` (no repeat on scroll)  
2. **Stagger children** — 80ms delay between siblings  
3. **Easing** — Custom cubic-bezier `[0.22, 1, 0.36, 1]` for premium feel  
4. **Hover micro-interactions** — `whileHover={{ y: -4 }}` or `scale: 1.03`  
5. **Data animations** — Count-up counters, ring stroke draws, bar height growth  
6. **Respect reduced motion** — *Planned:* wrap in `prefers-reduced-motion` check  

### Dashboard V2 Gauges

| Gauge | Animation |
|-------|-----------|
| Countdown Ring | SVG stroke draw (1.6s) |
| Readiness Ring | SVG stroke draw (1.4s) |
| Speedometer | Needle sweep (1.2s) |
| Animated Counter | Count-up on viewport enter |
| Weekly Chart | Bar height grow (0.8s) |

---

## Iconography

- **Library:** Lucide React (`lucide-react`)
- **Size:** `h-4 w-4` (inline), `h-5 w-5` (cards), `h-8 w-8+` (hero)
- **Color:** Inherit or semantic (`text-primary`, accent colors)
- **Navigation icons:** Defined in `constants/navigation.ts`

---

## Responsive Breakpoints

Standard Tailwind breakpoints:

| Breakpoint | Width | Typical layout |
|------------|-------|----------------|
| default | < 640px | Single column, stacked hero |
| `sm` | ≥ 640px | 2-column stats |
| `md` | ≥ 768px | Sidebar visible |
| `lg` | ≥ 1024px | Full dashboard grid |
| `xl` | ≥ 1280px | 4-column domain grid |

### Mobile Considerations

- Sidebar becomes drawer with overlay (`features/shell/components/sidebar.tsx`)
- Hero gauges stack vertically
- Quick actions: 2 columns on mobile, 6 on desktop

---

## Accessibility (Target Standards)

| Requirement | Status |
|-------------|--------|
| Semantic HTML headings | ✅ Partial |
| Focus visible rings | ✅ Via Button component |
| Color contrast (dark) | ✅ Primary on dark bg |
| ARIA labels on icon buttons | 🔶 Partial |
| Keyboard navigation | 🔶 Partial |
| Reduced motion support | ❌ Not implemented |
| Screen reader chart descriptions | ❌ Not implemented |

---

## Do's and Don'ts

### Do

- Use `GlassCard` / `AnimatedGlassCard` for content surfaces  
- Use `ROUTES` constants for all navigation links  
- Use `SectionHeader` for consistent section titles  
- Use semantic color tokens and mastery thresholds  
- Keep pages thin — compose from `features/*`  
- Add Framer Motion to new dashboard widgets  

### Don't

- Import from deprecated `components/dashboard/` or `components/layout/`  
- Hard-code route strings (`"/study"`) — use `ROUTES.study`  
- Use raw hex colors in components — use CSS variables  
- Put business logic in components — use services  
- Add chart libraries without team discussion — CSS bars work for now  

---

## Related Documents

- [ARCHITECTURE.md](./ARCHITECTURE.md)  
- [FEATURES.md](./FEATURES.md)  
