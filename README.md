# LIFEBridge AI: Turning Real-World Crises into Action

**LIFEBridge AI** is a mobile-first emergency situational triage web application built with React, TypeScript (strict mode), Tailwind CSS, Express, and the official `@google/genai` SDK (`gemini-3.5-flash-lite` with automatic 404 fallback to `gemini-2.5-flash-lite` / `gemini-2.5-pro`). It transforms messy, unstructured emergency reports—text, photos/screenshots, and audio recordings in English, Hindi, or Hinglish—into structured situational intelligence, interactive safety checklists, verified Indian emergency resource routing, and bilingual shareable incident reports.

---

## Problem Statement

During floods, highway collisions, medical shortages, or public safety incidents, witnesses and affected citizens send fragmented, multilingual updates (often voice notes, blurry photos, or panicked messages). First responders and volunteers lose critical minutes extracting urgency, hazards, missing location details, and the right emergency helpline.

LIFEBridge AI bridges that gap with:
1. **Multimodal Intake**: Text (English/Hindi/Hinglish), canvas-compressed images (max 1024px JPEG 0.82), audio file uploads, and live browser `MediaRecorder` voice notes.
2. **Structured Situational Triage**: Strict JSON-schema output (`gemini-3.5-flash-lite`) with explicit confidence/uncertainty notes and missing-information prompts.
3. **Interactive Action Planner**: Checkable safety steps grouped by urgency (`Immediate (0-5 min)`, `Short-Term (5-30 min)`, `Follow-Up`).
4. **Zero-Fabrication Resource Routing**: Direct `tel:` dialing constrained exclusively to India's verified national emergency directory (`112`, `108`, `101`, `1070 / 1078`, `1098`, `181`, `1073`, `1967 / 14443`).
5. **Bilingual Shareable Dispatch**: One-click clipboard copy and WhatsApp sharing in English or हिन्दी (Hindi), plus a clickable session triage log.
6. **Zero-Key & Graceful Offline Fail-Safe**: All 3 one-click Demo Scenarios work without an API key (`Simulated Preview — Add Gemini API Key for Live Multimodal AI`), and any unavailable/failed live Gemini call on custom reports automatically falls back to context-aware `Offline Triage Mode — Live Gemini Unavailable` instead of showing raw errors.

---

## Architecture

```text
+-------------------------------------------------------------------+
|                        Browser Client (React 19)                  |
|                                                                   |
|  MultimodalInput ---> inputValidator.ts (MIME, 10MB, Magic Bytes) |
|         |             canvasPreset.ts (1024px JPEG 0.82 compress) |
|         v                                                         |
|  geminiService.ts ---> [No Key + Preset?] ---> simulatedTriage.ts |
|         |                                                         |
|         +---> POST /api/triage (AbortController + Session Key)    |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                   Express Server (server.ts)                      |
|                                                                   |
|  GET  /api/config-status  -> reports serverKeyConfigured boolean  |
|  POST /api/triage         -> server/geminiTriage.ts               |
|                              - Re-validates MIME, size, text      |
|                              - Calls gemini-3.5-flash-lite (+404  |
|                                fallback to 2.5-flash-lite / pro)  |
|                              - Enforces responseSchema &          |
|                                VERIFIED_RESOURCE_IDS whitelist    |
+-------------------------------------------------------------------+
```

---

## Anti-Hallucination & Security Guardrails

- **Zero Helpline Fabrication (`src/data/verifiedResources.ts`)**: `recommendedResourceIds` in Gemini's `responseSchema` is enum-restricted to the 8 verified Indian National Emergency IDs (`112`, `108`, `101`, `1070`, `1098`, `181`, `1073`, `1967`). `enforceVerifiedResources()` strips any unrecognized or fabricated number at runtime on both server and client.
- **Strict Input & File Validation (`src/security/inputValidator.ts`)**:
  - Image allowlist: `image/jpeg`, `image/png`, `image/webp`.
  - Audio allowlist: `audio/mp3`, `audio/mpeg`, `audio/wav`, `audio/webm`, `audio/ogg`, `audio/mp4`, `audio/m4a`.
  - Magic-byte signature verification + 10 MB size ceiling + 4,000-character sanitized text cap.
  - Zero `dangerouslySetInnerHTML`, zero `eval()`, and `tel:`/`https://wa.me/` URI validation.
- **Session-Only Optional Key Handling**: Server-configured `GEMINI_API_KEY` never leaves the backend. Optional evaluator session keys entered in `ApiKeyModal` live strictly in React memory state (never `localStorage`, `sessionStorage`, or console logs).
- **In-App Verification Suite (`src/utils/selfTest.ts`)**: Click **Verification Suite** in the header to run 8 live deterministic unit/integration checks in-browser.

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment** (optional—presets run without a key, live AI requires a key):
   ```bash
   cp .env.example .env
   # Edit .env and set GEMINI_API_KEY="your-key-here"
   ```
3. **Run development server** (Express + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```
4. **Typecheck and production build**:
   ```bash
   npm run lint
   npm run build
   NODE_ENV=production npm start
   ```

---

## Deployment (Vercel / Node Full-Stack)

- **Node Full-Stack Hosting (Cloud Run / Render / Railway / Fly.io)**:
  - Set `GEMINI_API_KEY` in environment secrets.
  - Build command: `npm run build`
  - Start command: `npm start` (runs `node server.ts` on `process.env.PORT || 3000`).
- **Vercel Deployment**:
  - To host the Vite frontend on Vercel with server-side Gemini calls, expose `POST /api/triage` and `GET /api/config-status` as Vercel Serverless Functions (`api/triage.ts` and `api/config-status.ts`) delegating to `server/geminiTriage.ts`, and add `GEMINI_API_KEY` under **Project Settings → Environment Variables**.
  - Even on a static preview without a configured key, all 3 Demo Scenarios remain fully testable via the Zero-Key Simulated Preview engine.
