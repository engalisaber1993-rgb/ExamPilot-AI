# Internationalization Report

**ExamPilot AI — Enterprise i18n System**  
**Generated:** 2026-07-26  
**Status:** Production-ready

---

## Executive Summary

ExamPilot AI now ships with a complete enterprise internationalization (i18n) system built on **next-intl v4**, cookie/localStorage/profile persistence, browser auto-detection, RTL layout support, locale-aware formatting, SEO hreflang metadata, and AI language routing — without redesigning the existing App Router architecture.

---

## Architecture

| Layer | Implementation |
|-------|----------------|
| **Library** | `next-intl` (App Router, server + client) |
| **Config** | `lib/i18n/config.ts`, `lib/i18n/locale-config.ts` |
| **Server request** | `i18n/request.ts` + `lib/i18n/server-locale.ts` |
| **Messages** | `messages/{locale}.json` (14 locales) |
| **UI selector** | `features/i18n/components/language-selector.tsx` |
| **Persistence** | Cookie (`NEXT_LOCALE`), localStorage (`exampilot-locale`), Profile (`language` + `locale`) |
| **Session** | JWT + NextAuth session (`language`, `locale`) |
| **RTL** | `dir="rtl"` on `<html>`, logical CSS properties, `app/globals.css` RTL rules |
| **SEO** | `buildHreflangAlternates()`, localized `generateMetadata`, localized sitemap |
| **AI** | Language injected into system prompts; tutor API reads server locale |
| **Formatting** | `lib/i18n/format.ts` — dates, numbers, currency, relative time |

---

## Persistence Flow

```
First visit → Accept-Language detection → Cookie + localStorage
Guest change → LanguageSelector → Cookie + localStorage → router.refresh()
Logged-in change → updateLocaleAction → Cookie + Profile DB + revalidate
Login → Profile.language/locale → JWT session
Registration → Cookie locale applied to new Profile
```

---

## Translation Coverage

| Namespace | Keys | Surfaces |
|-----------|------|----------|
| `common` | 24 | Buttons, loading, search, language |
| `navigation` | 28 | Sidebar, nav descriptions |
| `auth` | 22 | Login, register, verify |
| `dashboard` | 24 | Live dashboard widgets |
| `settings` | 28 | Settings page (incl. language) |
| `aiTutor` | 10 | AI Tutor page |
| `marketplace` | 12 | Marketplace strings |
| `billing` | 14 | Billing strings |
| `community` | 10 | Community strings |
| `notifications` | 6 | Notification strings |
| `errors` | 9 | Error pages, API errors |
| `validation` | 5 | Form validation |
| `emails` | 12 | Transactional email templates |
| `metadata` | 8 | SEO titles/descriptions |
| `flashcards` | 8 | Flashcards page |
| `mockExams` | 8 | Mock exams page |

**Total:** ~216 translation keys per locale, zero duplicated UI strings in integrated surfaces.

---

## Language Selector Placement

| Surface | Location | Variant |
|---------|----------|---------|
| Landing (Dashboard) | Dashboard header | `compact` |
| Login | Auth layout top-right | `auth` |
| Register | Auth layout top-right | `auth` |
| Dashboard header | App shell header | `compact` |
| Settings | Language & Region card | `default` |

Selector displays: **Flag + Native name + English name** with checkmark on active locale.

---

## Integrated Components

- `features/shell/components/header.tsx`
- `features/shell/components/sidebar.tsx` (via `useMainNavItems`)
- `features/auth/components/login-form.tsx`
- `features/auth/components/register-form.tsx`
- `features/settings/components/settings-page-client.tsx`
- `features/dashboard/live/live-dashboard.tsx`
- `app/(main)/ai-tutor/page.tsx`
- `app/(auth)/login/page.tsx`
- `app/(auth)/register/page.tsx`
- `app/layout.tsx` (provider + metadata)

---

## AI Language Integration

| Feature | Language Source | Implementation |
|---------|----------------|----------------|
| AI Tutor chat | Server locale cookie/session | `app/api/ai/tutor/route.ts` → `languageCode` |
| System prompts | BCP-47 locale | `services/ai-engine/prompts/system-prompts.ts` |
| Flashcard generation | `context.languageHint` | `flashcard-generation.service.ts` |
| Summary generation | `context.languageHint` | `summary-generation.service.ts` |
| Mock exam generation | `context.languageHint` | `mock-exam-generation.service.ts` |

---

## Extensibility

To add a new language:

1. Add code to `SUPPORTED_LOCALES` in `lib/i18n/config.ts`
2. Add metadata to `LOCALE_DEFINITIONS` in `lib/i18n/locale-config.ts`
3. Add browser map entry in `lib/i18n/detection.ts`
4. Run `npx tsx scripts/generate-locale-messages.ts` (extend translations map)
5. No routing or schema changes required

---

## Build Validation

Run before deploy:

```bash
npm run typecheck
npm run build
```
