# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Build for production
npm run lint     # Run ESLint
```

No test runner is configured yet.

## Architecture

This is a Japanese language learning web platform — an MVP built with Next.js 16 (App Router), TypeScript, and Tailwind CSS 4. Both frontend and backend live in the same Next.js project.

**Data flow:**
```
React Components → fetch/server actions → Next.js API Routes (/api/*) → Static JSON data modules (/data/*)
```

All data is currently hardcoded/static JSON. The API routes exist to simulate a real backend and allow future migration to a real database (PostgreSQL/MongoDB) without changing the frontend.

**Feature modules** (each owns its page, components, hooks, and utils under `/app`):
- `/hiragana` — syllabary chart, character cards, recognition quizzes
- `/katakana` — foreign-word syllabary, comparison views, timed quizzes
- `/vocabulary` — JLPT N5–N1 flashcards and quizzes (JP↔ID)
- `/kanji` — kanji database, onyomi/kunyomi readings, stroke order
- `/drawing` — canvas-based handwriting practice
- `/anime-reference` — contextual learning from anime/movie sentences

**Shared structure:**
- `/components/ui` — reusable primitives (Button, Card, Modal)
- `/components/layout` — Navbar, Sidebar
- `/lib` — `api-client.ts`, `constants.ts`, `helpers.ts`
- `/data` — static JSON files per module (e.g., `hiragana.json`, `vocabulary-n5.json`)

**State management:** Local `useState`/`useReducer` for now; Zustand planned for Phase 2 when tracking user progress across modules.

**API route pattern:** `/api/hiragana`, `/api/katakana`, `/api/vocabulary`, `/api/kanji`, `/api/quiz/hiragana`, `/api/quiz/kanji`
