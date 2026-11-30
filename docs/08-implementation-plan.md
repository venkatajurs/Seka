# SEKA — Hackathon Implementation Plan

**Document Version:** 2.0.0  
**Phase:** Execution Roadmap  
**Approach:** Prototype-First, Vertical-Slice Development  
**Target:** Hackathon MVP  
**Reference Specifications:** `docs/01-product-requirements.md` through `docs/07-data-contracts.md`  

---

## 1. Development Philosophy

This plan optimizes for rapid hackathon delivery through vertical-slice execution rather than heavy, phase-based enterprise planning:

1. **Working Functionality Before Abstraction:** Implement working UI, endpoints, and data flows directly. Extract shared components only when duplication actually appears.
2. **Vertical Slices Over Horizontal Layers:** Connect frontend, backend, and persistence incrementally around user-facing capabilities.
3. **No Premature Component Libraries:** Build screens directly using Tailwind classes and approved tokens without waiting for an isolated UI library.
4. **Simple State:** Use native React `useState` and lightweight custom hooks; avoid complex state-management frameworks.
5. **Zero-Key First:** Use the deterministic mock provider to make the complete application functional and demonstrable out-of-the-box before introducing external APIs.
6. **Integrate Live Services Last:** Wire Gemini and browser speech recognition only after the primary check-in loop is working end-to-end.
7. **Preserve Invariants Unconditionally:** Speed must never compromise the separation between finishing a conversation and confirming a check-in.

---

## 2. Five Execution Milestones

```
┌────────────────────────────────────────────────────────┐
│  Milestone 1: Application Foundation & Screens         │
│  - Vite + React + Tailwind + Express + Docker          │
│  - 5 screens rendered with synthetic mock data         │
│  Deliverable: Running, navigable SEKA interface        │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  Milestone 2: Working Conversation                     │
│  - Text dialogue + deterministic mock assistant        │
│  - Single follow-up ceiling + Finish check-in          │
│  - Meaningful recap synthesis + sessionStorage anchor  │
│  Deliverable: Text check-in producing pending recap    │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  Milestone 3: Persistence & Core Product Loop          │
│  - SQLite storage + pending recap review & edit        │
│  - Atomic Confirm & Save + duplicate prevention        │
│  - History feed, detail view, and data wipe            │
│  Deliverable: Complete primary loop in Demo Mode       │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  Milestone 4: Live AI and Voice                        │
│  - Gemini provider + structured extraction & retry     │
│  - Web Speech API + editable transcript review + TTS   │
│  - Graceful degradation when keys/mic unavailable      │
│  Deliverable: Full multimodal AI companion             │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  Milestone 5: Verification and Submission              │
│  - Acceptance criteria validation (42 P0, 18 P1)       │
│  - Clean Docker startup test + failure scenario tests  │
│  - Final README & submission packaging                 │
│  Deliverable: Stable, verified hackathon submission    │
└────────────────────────────────────────────────────────┘
```

---

### Milestone 1 — Application Foundation and Screens

- **Objective:** Create the project foundation and build all five approved screens with static mock data so the complete visual flow is demonstrable immediately.
- **Tasks:**
  1. Initialize `frontend/` (React, Vite, Tailwind CSS, React Router) and configure approved tokens in `tailwind.config.js`.
  2. Initialize `backend/` (Node.js, Express, CORS) with `GET /api/v1/health`.
  3. Create single-column mobile shell container (`App.jsx`, max-width 480px, centered).
  4. Create `docker-compose.yml` linking frontend (port 3000) and backend (port 3001) with volume persistence.
  5. Implement client routing and five screens using Stitch visual references:
     - `HomeScreen` (`home.png`): Greeting, primary microphone CTA, last check-in card, past check-ins button, privacy lock.
     - `ConversationScreen` (`conversation.png`): Chat stream, voice indicator area, persistent text input, "Finish check-in" button.
     - `CheckInsScreen` (`check-ins.png`): "Today's check-in" card with "Needs review" badge, 5 field rows, "Confirm & Save", history feed.
     - `CheckInDetailScreen` (`check-in-detail.png`): Date header, summary, 5-field list with "Edit details" link, context accordion.
     - `PrivacyDataScreen` (`privacy-data.png`): Disclosures, "Manage my check-ins", "Clear all my data".
  6. Wire screen transitions using synthetic mock data.
- **Files Affected:** `frontend/`, `backend/src/server.js`, `docker-compose.yml`, `.env.example`.
- **Deliverable & Verification:** `docker compose up` starts cleanly; user can click through all 5 screens in the browser matching Stitch mockups.

---

### Milestone 2 — Working Conversation

- **Objective:** Implement the conversational loop using text input and deterministic mock AI, enforcing all dialogue rules and generating a pending recap.
- **Tasks:**
  1. Build in-memory session manager in `backend/src/services/conversationService.js`.
  2. Implement endpoints:
     - `POST /api/v1/sessions`: Start new session with initial greeting.
     - `GET /api/v1/sessions/:id`: Retrieve active session turns.
     - `POST /api/v1/sessions/:id/messages`: Submit user turn; generate mock reply; enforce ceiling of $\le 1$ follow-up question.
     - `POST /api/v1/sessions/:id/finish`: Halt conversation; evaluate meaningful content; synthesize pending recap.
  3. Connect `ConversationScreen`:
     - Persistent text input and send button.
     - Mirror active `sessionId` in `sessionStorage` (`seka_active_session_id`) to preserve unfinished chat on back-navigation.
     - Empty conversation guard: finishing an empty chat shows guidance copy without creating a 5-empty-field recap.
- **Files Affected:** `backend/src/services/conversationService.js`, `backend/src/routes/sessions.js`, `frontend/src/screens/ConversationScreen.jsx`, `frontend/src/hooks/useConversation.js`.
- **Deliverable & Verification:** User types messages, receives contextual mock responses with at most 1 follow-up, taps "Finish check-in", and transitions to a generated pending recap.

---

### Milestone 3 — Persistence and Core Product Loop

- **Objective:** Connect SQLite database storage, pending recap review and editing, atomic confirmation, history feed, detail inspection, and data deletion.
- **Tasks:**
  1. Initialize SQLite via `better-sqlite3` in `backend/src/db/`:
     - Table `check_ins` with `source_pending_recap_id TEXT NOT NULL UNIQUE`.
     - Table `pending_recaps` with status `needs_review`.
  2. Implement endpoints:
     - `GET /api/v1/pending-recaps/:id` & `PATCH /api/v1/pending-recaps/:id`: Retrieve and update draft fields.
     - `POST /api/v1/pending-recaps/:id/confirm`: Atomic transaction inserting confirmed check-in, deleting pending draft, and returning confirmed record. Idempotent guard prevents duplicates.
     - `GET /api/v1/check-ins` & `GET /api/v1/check-ins/:id`: History list and detail view.
     - `PATCH /api/v1/check-ins/:id`: Save changes to confirmed record (explicit save/cancel).
     - `DELETE /api/v1/data/all`: Purge all rows from `check_ins` and `pending_recaps`, clear server sessions, return `purgedCount`.
  3. Wire frontend screens:
     - `CheckInsScreen`: Review extracted fields, inline edit, clear field to `"Not mentioned."`, tap "Confirm & Save".
     - `HomeScreen`: Display latest confirmed check-in summary.
     - Context injection: Inject previous confirmed summary into new session greeting.
     - `PrivacyDataScreen`: Confirmation modal triggering `DELETE /api/v1/data/all`.
- **Files Affected:** `backend/src/db/`, `backend/src/routes/`, `frontend/src/screens/CheckInsScreen.jsx`, `frontend/src/screens/CheckInDetailScreen.jsx`, `frontend/src/screens/HomeScreen.jsx`, `frontend/src/screens/PrivacyDataScreen.jsx`.
- **Deliverable & Verification:** Complete primary user journey functions end-to-end in Demo Mode with persistent SQLite storage and zero duplicate records.

---

### Milestone 4 — Live AI and Voice

- **Objective:** Integrate Gemini live AI and browser-native speech recognition behind clean abstractions, providing full multimodal capabilities with resilient fallbacks.
- **Tasks:**
  1. Implement AI provider interface:
     - `MockAIProvider.js`: Deterministic keyword simulation (active when `GEMINI_API_KEY` is omitted).
     - `GeminiProvider.js`: Live LLM dialogue and structured JSON recap extraction.
     - Structured extraction failure handling: JSON parsing $\to$ 1 constrained retry $\to$ structured `502` error preserving chat.
     - Provider failure handling: return friendly error with "Retry"; never silently switch active chat to mock.
     - Render "Demo Mode" badge on screen when running without live keys.
  2. Implement browser Web Speech API in `frontend/src/hooks/useSpeech.js`:
     - Spoken words populate directly into editable `TextMessageInput`.
     - Mandatory user review before tapping Send; no automatic speech sending.
     - Microphone state indicators (`idle`, `listening`, `processing`, `unsupported/denied`).
     - Graceful degradation: blocked or unsupported mic shows non-blocking toast; text input remains fully active.
  3. Implement optional browser `window.speechSynthesis` TTS for Seka's message turns.
- **Files Affected:** `backend/src/ai/`, `backend/src/services/recapService.js`, `frontend/src/hooks/useSpeech.js`, `frontend/src/components/conversation/VoiceInputZone.jsx`.
- **Deliverable & Verification:** Live AI and speech recognition work smoothly when configured/supported; application falls back gracefully to mock AI and text input without errors.

---

### Milestone 5 — Verification and Submission

- **Objective:** Verify end-to-end acceptance criteria, test edge cases and failure scenarios, validate Docker startup, and compile submission documentation.
- **Tasks:**
  1. Execute Critical Acceptance Scenario (E2E-01): Home $\to$ Speak/Type $\to$ Finish $\to$ Review & Edit $\to$ Confirm & Save $\to$ History $\to$ Detail.
  2. Verify failure scenarios:
     - Zero-key boot with no `.env` present (FAIL-01).
     - Live AI provider failure and retry (FAIL-02).
     - Microphone permission denied (FAIL-03).
     - Empty conversation finished without wellbeing content (FAIL-05).
     - Accidental navigation away during review (FAIL-06).
     - Full data purge execution (FAIL-07).
  3. Verify visual alignment against Stitch mockups in `design/`.
  4. Validate clean Docker Compose boot: `docker compose down -v && docker compose up --build`.
  5. Finalize `README.md` (quickstart, demo mode instructions, architecture diagram) and `AGENTS.md`.
- **Files Affected:** `README.md`, `AGENTS.md`, verification test records.
- **Deliverable & Verification:** A rock-solid, verified hackathon MVP ready for evaluation and live demonstration.

---

## 3. Strict Product Invariants Checklist

Every milestone must maintain these non-negotiable rules:

- [ ] **1. Decoupled Lifecycle:** "Finish check-in" and "Confirm & Save" remain separate actions.
- [ ] **2. Explicit Confirmation Only:** Only the user clicking "Confirm & Save" creates a confirmed check-in.
- [ ] **3. No Empty Fabrication:** Empty conversations never produce a 5-empty-field recap or database entry.
- [ ] **4. Non-Inference Rule:** Unmentioned dimensions are strictly marked `"Not mentioned."` and never defaulted.
- [ ] **5. Follow-up Ceiling:** At most one relevant follow-up question per check-in session.
- [ ] **6. Editable Transcript:** Spoken words populate an editable input field; raw audio is never auto-submitted.
- [ ] **7. Unconditional Text Input:** Text input remains available and functional regardless of microphone state.
- [ ] **8. Zero-Key Demo Mode:** Missing API keys activate deterministic mock mode with a visible "Demo Mode" tag.
- [ ] **9. No Silent Provider Swapping:** Configured provider failures show errors and retry options; no silent mock fallback mid-chat.
- [ ] **10. No Transcript Persistence:** Raw conversation turns remain ephemeral in server memory and are not stored in database tables.
- [ ] **11. Truthful Disclosures:** Privacy statements truthfully reflect local storage and do not claim external provider log deletion.
- [ ] **12. Idempotent Confirmation:** Atomic transactions with `source_pending_recap_id UNIQUE` prevent duplicate records.
- [ ] **13. Non-Diagnostic Boundary:** Seka never provides medical diagnoses, risk ratings, or treatment recommendations.

---

## 4. Execution Rules for Implementation

1. **One Milestone at a Time:** Complete and verify each milestone before advancing.
2. **Smallest Coherent Slices:** Implement minimal vertical functionality rather than speculative scaffolding.
3. **Continuous Verification:** Test the affected screen or endpoint immediately after implementation.
4. **Transparent Reporting:** Report changed files, verified behavior, and remaining tasks at each step.
5. **Targeted Bug Fixes:** If a bug occurs, repair the specific defect rather than resetting or rewriting modules.
