# RTL Compatibility Report

**ExamPilot AI — Right-to-Left Language Support**  
**Generated:** 2026-07-26  
**RTL Locales:** Arabic (`ar`), Urdu (`ur`)

---

## Summary

Arabic and Urdu receive full RTL treatment: document direction, typography tuning, logical spacing properties, and mirrored sidebar positioning. The system reuses the existing `RTL_LANGUAGES` set from `types/question-engine/localization.ts` (extended in `lib/i18n/config.ts`).

---

## RTL Locales

| Locale | Language | Direction | Typography Notes |
|--------|----------|-----------|------------------|
| `ar` | Arabic | `rtl` | Ligatures enabled, slight letter-spacing |
| `ur` | Urdu | `rtl` | Nastaliq-friendly spacing via `letter-spacing: 0.01em` |

---

## Implementation Checklist

| Feature | Status | Location |
|---------|--------|----------|
| `<html dir="rtl">` | ✅ | `app/layout.tsx`, `LocaleHtmlAttributes` |
| `<html lang={locale}>` | ✅ | `app/layout.tsx` |
| Cookie/localStorage sync | ✅ | `LocaleHtmlAttributes`, `LanguageSelector` |
| Logical CSS (`start`/`end`) | ✅ | Header search, sidebar active indicator, dashboard retry button |
| Sidebar mirror (mobile) | ✅ | `app/globals.css` RTL aside rules |
| Dropdown alignment | ✅ | `align="end"` on language selector |
| Glass card layouts | ✅ | Flexbox — auto-mirrors with `dir=rtl` |
| Form labels/inputs | ✅ | Block layout — RTL-safe |
| Navigation tooltips | ✅ | `side="right"` — acceptable for collapsed sidebar |
| AI Tutor chat bubbles | ✅ | `justify-end` for user messages mirrors correctly |
| Date/number formatting | ✅ | `Intl.*` with BCP-47 locale codes |

---

## CSS Rules (`app/globals.css`)

```css
[dir="rtl"] { font-feature-settings: "liga" 1, "calt" 1; }
[dir="rtl"] body { letter-spacing: 0.01em; }
[dir="rtl"] aside.fixed.inset-y-0.left-0 { left: auto; right: 0; }
```

---

## Components Audited

| Component | RTL Status | Notes |
|-----------|------------|-------|
| `LanguageSelector` | ✅ | Native names render correctly for Arabic/Urdu |
| `Header` | ✅ | Uses `start-*` / `end-*` logical properties |
| `Sidebar` | ✅ | `ms-auto` for active dot; CSS mirror for position |
| `LoginForm` | ✅ | Standard form flow |
| `RegisterForm` | ✅ | Standard form flow |
| `SettingsPageClient` | ✅ | Card layout mirrors naturally |
| `LiveDashboard` | ✅ | Grid layout — RTL-safe |
| `AiTutorPage` | ✅ | Chat alignment respects direction |

---

## Question Engine Integration

Existing RTL support in `types/question-engine/localization.ts`:

- `RTL_LANGUAGES` set includes `ar`, `ur`, `he`, `fa`, etc.
- `resolveTextDirection()` returns `"rtl"` for RTL codes
- Compatible with bilingual question display when enabled

---

## Testing Recommendations

1. Select **العربية** — verify sidebar opens from right, text aligns right
2. Select **اردو** — verify form inputs and chat layout
3. Switch RTL → LTR without page reload — confirm instant `dir` update
4. Verify AI Tutor responds in Arabic when `ar` is selected
5. Check `Intl.DateTimeFormat('ar-SA')` output in date widgets

---

## Known Limitations

- Collapsed sidebar tooltip remains on physical right side (acceptable UX pattern)
- Some dashboard widget titles in v2 components may still show English until individually migrated (fallback to English keys from merged JSON)
- Prisma `Language` enum does not include `TR`, `UR`, `HI`, `ID` — stored via `Profile.locale` string field

---

## Compliance

| Requirement | Met |
|-------------|-----|
| Arabic RTL | ✅ |
| Correct typography | ✅ |
| Mirrored layouts | ✅ |
| Proper spacing | ✅ |
| Urdu RTL | ✅ |
