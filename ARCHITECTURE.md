# ARCHITECTURE.md

## 1. Overview

This application is a Japanese language learning web platform built with Next.js, TypeScript, and Tailwind CSS.

It follows a **monorepo fullstack architecture**, where both frontend and backend coexist in a single Next.js project.

The system is designed for an MVP phase using **hardcoded/mock data**, with the ability to scale later into a real database-driven backend.

Core learning areas:
- Hiragana & Katakana learning
- Quiz and recognition practice
- Drawing-based character testing
- Vocabulary learning (JLPT N5–N1)
- Kanji learning and practice
- Anime/movie-based contextual learning

---

## 2. Tech Stack

- Framework: Next.js (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- UI Architecture: Component-based React
- State Management: React Hooks (useState, useEffect), optional Zustand for scaling
- Backend Layer: Next.js API Routes
- Data Layer: Static JSON / hardcoded modules (initial phase)

---

## 3. High-Level Architecture

The system follows a simple layered flow:

Client (Browser)
    ↓
Next.js UI (React Components)
    ↓
API Calls (fetch / server actions)
    ↓
Next.js API Routes (Backend Layer)
    ↓
Mock Data Layer (Hardcoded JSON / in-memory objects)

This design allows:
- Fast prototyping
- Easy separation between UI and data logic
- Smooth migration to real database in the future

---

## 4. Feature Modules

### 4.1 Hiragana Module
Responsible for learning basic Japanese syllabary:
- Hiragana chart display
- Character cards (visual + pronunciation)
- Recognition quizzes
- Reading practice exercises

---

### 4.2 Katakana Module
Focuses on foreign-word syllabary:
- Katakana chart
- Hiragana vs Katakana comparison view
- Recognition tests
- Timed quizzes

---

### 4.3 Drawing Practice Module
Interactive handwriting practice:
- Canvas-based drawing input
- Character stroke practice
- Basic validation system (future AI integration)
- Stroke order hints (optional feature)

---

### 4.4 Vocabulary Module (JLPT Levels)
Structured vocabulary learning system:
- Words grouped by JLPT levels (N5 to N1)
- Flashcard system (flip interaction)
- Quiz modes:
  - Japanese → Indonesian
  - Indonesian → Japanese

---

### 4.5 Kanji Module
Advanced character learning system:
- Kanji database grouped by difficulty level
- Meanings and readings (onyomi / kunyomi)
- Stroke order visualization
- Kanji quizzes and writing practice

---

### 4.6 Anime / Movie Reference Module
Contextual learning using media:
- Example sentences from anime/movies
- Vocabulary extraction from real contexts
- Cultural usage explanations
- Sentence breakdown (grammar + meaning)

---

## 5. Frontend Architecture

### 5.1 Design Principles
- Feature-based folder structure
- Reusable UI components
- Separation of concerns (UI / logic / data fetching)
- Minimal global state usage

---

### 5.2 Project Structure

/app
  /layout.tsx
  /page.tsx

  /hiragana
    /page.tsx
    /components
    /hooks
    /utils

  /katakana
    /page.tsx
    /components
    /hooks

  /vocabulary
    /page.tsx
    /components
    /data

  /kanji
    /page.tsx
    /components
    /utils

  /drawing
    /page.tsx
    /components
    /canvas

  /anime-reference
    /page.tsx
    /components

/components
  /ui
    Button.tsx
    Card.tsx
    Modal.tsx

  /layout
    Navbar.tsx
    Sidebar.tsx

/lib
  api-client.ts
  constants.ts
  helpers.ts

/styles
  globals.css

---

## 6. Backend Architecture (Next.js API Routes)

Even though this is a frontend-first application, backend logic is handled via Next.js API routes.

### 6.1 Responsibilities
- Serve mock data for each module
- Provide structured JSON responses
- Simulate future real backend behavior

### 6.2 Example Endpoints

/api/hiragana
/api/katakana
/api/vocabulary
/api/kanji
/api/quiz/hiragana
/api/quiz/kanji

---

## 7. Data Layer Design

In the initial phase, all data is stored as static JSON modules:

/data
  hiragana.json
  katakana.json
  vocabulary-n5.json
  kanji-n5.json

Data is:
- Versioned per module
- Structured for easy migration to database later
- Reusable between frontend and API routes

---

## 8. State Management Strategy

### Phase 1 (MVP)
- Local component state (useState, useReducer)

### Phase 2 (Scaling)
- Zustand for global learning progress
- Persistent storage (localStorage or backend)

---

## 9. Scalability Plan

Future improvements:
- Replace mock data with real database (PostgreSQL / MongoDB)
- Add authentication system
- Add user progress tracking
- Add spaced repetition system (SRS)
- Add AI-based handwriting recognition
- Add audio pronunciation system

---

## 10. Summary

This architecture is designed to:
- Keep initial development fast and simple
- Maintain clean separation between features
- Support future scalability into a production-grade learning platform