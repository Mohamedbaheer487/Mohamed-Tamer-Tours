# Personal Website

Built with [Next.js](https://nextjs.org) (App Router), TypeScript and Tailwind CSS.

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
| `npm run check`     | Lint, typecheck and build in one step |

## Project structure

```
src/
  app/                 Routes, layouts, metadata (one folder per page)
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
