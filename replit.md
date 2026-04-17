# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Imposter Words (mobile)
- **Type**: Expo mobile app
- **Path**: `artifacts/mobile/`
- **Preview**: `/` (root)
- **Description**: Multiplayer party word game inspired by Among Us with Indian-themed word pairs. One player secretly gets no word (the imposter) while others get the same word. Players discuss and vote to identify the imposter.

**Key features:**
- 200+ word pairs across 12 Indian-relevant themes (Food, Sports, Bollywood, Cities, etc.)
- Player role reveal flow with lock-after-view mechanic
- Group voting phase with imposter reveal
- Score tracking with local leaderboard (AsyncStorage)
- Dark theme (#121212) with neon green (#4ADE80) and yellow (#FACC15) accents

**Files:**
- `app/(tabs)/index.tsx` — Home screen
- `app/(game)/setup.tsx` — Player/theme setup
- `app/(game)/reveal.tsx` — Secret role reveal per player
- `app/(game)/vote.tsx` — Voting and result reveal
- `app/leaderboard.tsx` — Score leaderboard
- `context/GameContext.tsx` — Game state + AsyncStorage
- `data/wordPairs.ts` — 200+ word pairs by theme
- `constants/colors.ts` — Dark theme color tokens

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
