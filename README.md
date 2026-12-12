# Mohamed Tamer — Private Luxury Journeys in Egypt

Multilingual website (EN, FR, DE, ES, IT, PL, PT, AR) with 3D scenes, an inquiry wizard and a private CRM.
Built with Next.js (App Router), TypeScript, Tailwind CSS, next-intl, React Three Fiber and Supabase.

Going live: see [docs/SETUP.md](docs/SETUP.md).

## Requirements

- Node.js 20.9 or newer (22 recommended, see `.nvmrc`)
- npm

## Getting started

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
```

## Scripts

| Command             | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Start the development server          |
| `npm run build`     | Create a production build             |
| `npm run start`     | Run the production build              |
| `npm run lint`      | Lint the code with ESLint             |
| `npm run typecheck` | Check TypeScript types                |
| `npm run check:i18n` | Verify all languages have every text  |
| `npm run check`     | i18n, lint, typecheck and build       |

## Project structure

```
messages/              Translations, one JSON file per language
supabase/migrations/   Database schema + security rules
src/
  app/[locale]/        Public pages (one folder per page)
  app/admin/           Private CRM (login, inquiries, export)
  content/             Itinerary, places, photo credits
  components/
    ui/                Reusable primitives (buttons, cards…)
    layout/            Header, footer, navigation
    sections/          Page sections (hero, about…)
  config/site.ts       Site name, description, URL
  hooks/               Custom React hooks
  lib/                 Helpers and utilities
  types/               Shared TypeScript types
public/                Static files (images, icons, 3D models)
```

## Workflow

1. Work on a branch, commit, push to GitHub.
2. Open a pull request and merge into `main`.
3. Always `git pull` before starting new work so local, GitHub and any connected tool stay in sync.
