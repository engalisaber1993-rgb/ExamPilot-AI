# Supported Languages Report

**ExamPilot AI — Locale Registry**  
**Generated:** 2026-07-26  
**Default locale:** English (US) — `en`

---

## Supported Languages (14)

| Code | Flag | Native Name | English Name | BCP-47 | RTL | Prisma Enum |
|------|------|-------------|--------------|--------|-----|-------------|
| `en` | 🇺🇸 | English | English | en-US | No | EN |
| `ar` | 🇸🇦 | العربية | Arabic | ar-SA | **Yes** | AR |
| `fr` | 🇫🇷 | Français | French | fr-FR | No | FR |
| `es` | 🇪🇸 | Español | Spanish | es-ES | No | ES |
| `de` | 🇩🇪 | Deutsch | German | de-DE | No | DE |
| `it` | 🇮🇹 | Italiano | Italian | it-IT | No | IT |
| `pt` | 🇧🇷 | Português | Portuguese | pt-BR | No | PT |
| `tr` | 🇹🇷 | Türkçe | Turkish | tr-TR | No | EN* |
| `ur` | 🇵🇰 | اردو | Urdu | ur-PK | **Yes** | EN* |
| `hi` | 🇮🇳 | हिन्दी | Hindi | hi-IN | No | EN* |
| `zh` | 🇨🇳 | 中文 | Chinese (Simplified) | zh-CN | No | ZH |
| `ja` | 🇯🇵 | 日本語 | Japanese | ja-JP | No | JA |
| `ko` | 🇰🇷 | 한국어 | Korean | ko-KR | No | KO |
| `id` | 🇮🇩 | Bahasa Indonesia | Indonesian | id-ID | No | EN* |

\* Locales without a dedicated Prisma `Language` enum value store full BCP-47 code in `Profile.locale` and fall back to `EN` for the enum field. UI and AI use the full locale from cookie/session.

---

## Auto-Detection

Browser `Accept-Language` and `navigator.languages` are mapped via `lib/i18n/detection.ts`:

- Exact match (e.g. `fr-FR` → `fr`)
- Base language match (e.g. `es-MX` → `es`)
- Fallback → `en`

---

## Message Files

| File | Status |
|------|--------|
| `messages/en.json` | Master dictionary (100% keys) |
| `messages/ar.json` | Full merge + Arabic overrides |
| `messages/fr.json` | Full merge + French overrides |
| `messages/es.json` | Full merge + Spanish overrides |
| `messages/de.json` | Full merge + German overrides |
| `messages/it.json` | Full merge + Italian overrides |
| `messages/pt.json` | Full merge + Portuguese overrides |
| `messages/tr.json` | Full merge + Turkish overrides |
| `messages/ur.json` | Full merge + Urdu overrides |
| `messages/hi.json` | Full merge + Hindi overrides |
| `messages/zh.json` | Full merge + Chinese overrides |
| `messages/ja.json` | Full merge + Japanese overrides |
| `messages/ko.json` | Full merge + Korean overrides |
| `messages/id.json` | Full merge + Indonesian overrides |

Regenerate: `npx tsx scripts/generate-locale-messages.ts`

---

## SEO hreflang

Each supported locale generates alternate URLs:

- English (default): `https://exampilot.ai/path`
- Other locales: `https://exampilot.ai/{locale}/path`

Configured in `lib/i18n/metadata.ts` and `app/sitemap.ts`.

---

## Future Languages

Add an entry to `SUPPORTED_LOCALES` and `LOCALE_DEFINITIONS` — the architecture supports unlimited languages without route restructuring.
