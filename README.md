# Dendalar Dashboard

Admin dashboard for the Dendalar language-learning app. Admins manage languages, courses, learning content (towers, chapters, lessons, questions), vocabulary, translations, interface texts, app settings, mascots and users.

## Tech stack

- Next.js 15 (App Router, Turbopack in dev), React 19, TypeScript
- Redux Toolkit + RTK Query (`redux-persist` for the auth and content-scope slices)
- Tailwind CSS 4, shadcn/Radix UI, lucide and Tabler icons
- react-hook-form + zod, TanStack Table, dnd-kit, Recharts, sonner, Jodit (rich text)

## Environment

Create `.env` with:

```
NEXT_PUBLIC_API_BASE_URL=<backend base URL, e.g. http://localhost:5000/api/v1>
```

`NEXT_PUBLIC_SOCKET_BASE_URL` is also read by `src/hooks/useSocket.tsx`.

## Scripts

| Script | Command |
| --- | --- |
| `npm run dev` | `next dev --turbopack` |
| `npm run build` | `next build` |
| `npm run start` | `next start -p 3010` |
| `npm run lint` | `next lint` |
| `npm run format` | `prettier --write .` (`format:check` only checks) |

Type check with `npx tsc --noEmit`. Node >= 20.19 and npm >= 10 are required.

## Routes

`src/app/(authLayout)/auth/` holds login, forgot-password, verify-otp and set-new-password.
Authenticated pages live under `src/app/(generalLayout)/dashboard/`:

| Folder | Purpose |
| --- | --- |
| `/` (dashboard home) | Summary cards, charts, new users and a Towers preview scoped to the selected target language |
| `levels` | Towers (levels), including the free flag |
| `chapters` | Chapters, with translations in the edit modal |
| `lessons` | Lessons |
| `questions` | Questions, including dialogue speaker fields and translations |
| `courses` | Courses table (publish/unpublish, delete) |
| `courses/[id]` | Course detail: translation progress, translations table, CSV export/import, publish gate |
| `languages` | Target and base languages |
| `interface-texts` | Interface (UI) strings per key, with JSON bulk import |
| `vocabulary` | Words per tower, CSV import/export, translations |
| `app-settings` | Global app settings (e.g. paywall) |
| `mascots` | Mascots |
| `user-management` | Users, tester toggle; `[id]` is the user details page |
| `settings` | Rich-text legal/content pages |
| `profile` | Admin profile and password change |

## Content model

- A course is a target language x base language pair (e.g. Chechen for English speakers).
- Content (towers, chapters, lessons, questions, words) is shared per target language, so every course of that target language uses the same content.
- Translatable fields (chapters, questions, words, interface texts) are stored per base language. When a translation is missing, English is used as the fallback. English-base courses are read-only in the translations table.
- Courses are Draft or Published. A course can only be published once its translations are 100 % complete; drafts are visible to admins and testers (`isTester`, toggled in user management).

## Conventions

- One RTK Query slice per resource in `src/redux/api/` (`levelsApi`, `chaptersApi`, `coursesApi`, `translationsApi`, ...), all injected into `baseApi` (auth header, token refresh, tag invalidation).
- Mutations go through `handleMutation` (`src/utils/handleMutation.ts`), which shows loading/success/error toasts and surfaces backend error messages.
- Content pages are scoped by `TargetLanguageSelect` (`src/components/TargetLanguageSelect.tsx`), which stores `targetLanguageId` in `contentScopeSlice` (persisted). List queries pass it and use `skipToken` until it is set.
- Per-base-language editing of an entity uses `TranslationFields` (`src/components/TranslationFields.tsx`) with `entityType` `CHAPTER`, `QUESTION`, `WORD` or `UI_STRING`.
- File uploads and CSV downloads use the helpers in `src/utils/file.ts`.
