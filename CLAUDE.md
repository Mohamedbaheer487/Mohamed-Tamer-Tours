@AGENTS.md

# Project conventions

- Stack: Next.js (App Router) + TypeScript + Tailwind CSS v4. Read the bundled docs in `node_modules/next/dist/docs/` before using Next.js APIs.
- Mobile-first: write base styles for phones, then add `sm:`/`md:`/`lg:` overrides.
- Structure:
  - `src/app/` – routes (one folder per page), layouts, metadata
  - `src/components/ui/` – small reusable primitives (buttons, cards…)
  - `src/components/layout/` – header, footer, navigation
  - `src/components/sections/` – page sections (hero, about…)
  - `src/config/site.ts` – site name, description, URL
  - `src/lib/` – helpers; `src/hooks/` – React hooks; `src/types/` – shared types
  - `public/` – static assets (images, fonts, 3D models)
- Prefer Server Components; add `"use client"` only where interactivity is needed.
- No new dependencies, external services, databases or hosting without the owner's approval.
- Before pushing: `npm run check` (lint + typecheck + build) must pass.

# Working with the owner

- Keep replies short: only the main points the owner needs to know.
- Be token-efficient: avoid unnecessary reads, searches and long explanations.
