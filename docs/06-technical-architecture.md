# SEKA — Technical Architecture Specification

**Document Version:** 1.1.0  
**Phase:** 1 (Product Specifications)  
**Status:** Approved Technical Architecture  
**Reference Documents:**  
- `docs/01-product-requirements.md` (v1.1.0)  
- `docs/02-acceptance-criteria.md` (v1.1.0)  
- `docs/03-screen-references.md` (v1.1.0)  
- `docs/04-design-system.md` (v1.0.0)  
- `docs/05-component-architecture.md` (v1.0.0)  
**Target:** Hackathon MVP  

---

## 1. Architecture Objectives

The technical architecture for SEKA is engineered specifically for rapid hackathon delivery, rock-solid evaluation reliability, and clear operational boundaries:

1. **Working End-to-End MVP:** Enables rapid implementation by a solo developer within a hackathon timeframe without sacrificing architectural cleanliness.
2. **Zero-Key Execution Out-of-the-Box:** Boots cleanly and demonstrates the full primary user journey via `docker compose up` without requiring paid third-party API keys.
3. **Voice-First with Resilient Text Fallback:** Integrates browser-native speech recognition that populates an editable transcript, while keeping text input unconditionally available.
4. **Pluggable AI Provider Interface:** Cleanly isolates conversational and extraction logic behind an abstract interface, supporting deterministic mock simulation and live LLM providers (e.g., Google Gemini) interchangeably.
5. **Persistent Confirmed Storage with Duplicate Protection:** Stores user-reviewed and confirmed check-ins in an SQLite database with unique constraints on source recap IDs and atomic transactions.
6. **Strict Lifecycle Decoupling:** Enforces complete separation between conversation completion (`Finish check-in` $\to$ pending recap generation) and permanent database commitment (`Confirm & Save`).
7. **Clean Separation of Concerns:** Rigid boundaries between the React client, Express REST API, SQLite persistence, and external AI/Speech services.

---

## 2. Technology Stack Evaluation

| Layer | Selected Technology | Justification & Hackathon Fit |
|---|---|---|
| **Frontend Framework** | **React (v18+)** | Declarative component model, ecosystem maturity, and rapid prototyping of the 5 approved screens. |
| **Build Tool** | **Vite** | Instant Hot Module Replacement (HMR), zero-overhead asset bundling, and fast container builds. |
| **Styling** | **Tailwind CSS** | Direct mapping to approved design tokens (`docs/04-design-system.md`), zero runtime overhead, responsive mobile utilities. |
| **Routing** | **React Router (v6+)** | Declarative client-side routing across the 5 screen routes (`/`, `/conversation`, `/check-ins`, `/check-ins/:id`, `/privacy`). |
| **Backend Runtime** | **Node.js (v20 LTS)** | Non-blocking I/O, native JSON handling, seamless full-stack JavaScript environment. |
| **Backend Framework** | **Express.js** | Minimalist REST routing, robust middleware support, transparent error handling, zero boilerplate. |
| **Database** | **SQLite (via `better-sqlite3`)** | Serverless, zero-configuration, single-file ACID persistence. Mountable as a Docker volume for instant state persistence. |
| **Deployment / Container** | **Docker & Docker Compose** | Single-command reproduction (`docker compose up`) orchestrating frontend, backend, and persistent volume. |
| **Language** | **JavaScript (ES Modules)** | Standard modern JavaScript across client and server. Avoids TypeScript compilation overhead and build step friction for a fast hackathon sprint. |

---

## 3. System Architecture & Component Flow

```mermaid
flowchart TD
    subgraph Browser ["Client Browser (Mobile Viewport)"]
        UI["React Frontend (Tailwind CSS)"]
        SessionStorage["browser sessionStorage (active sessionId)"]
        SR["Web Speech API (SpeechRecognition)"]
        TTS["Web Speech API (SpeechSynthesis)"]
    end

    subgraph Backend ["Express.js Backend (Node.js)"]
        API["REST API Router (/api/v1)"]
        HealthEndpoint["Health Check (/api/v1/health)"]
        CS["Conversation / Session Service (In-Memory)"]
        RS["Recap Extraction Service"]
        AIAdapter["AI Provider Interface"]
        LiveAI["Live Provider (Gemini / LLM)"]
        MockAI["Deterministic Mock Provider"]
        DBLayer["Persistence Layer (better-sqlite3)"]
    end

    subgraph External ["External Third-Party Services"]
        ExtCloud["Cloud AI API (Optional)"]
    end

    subgraph Storage ["Persistent Storage"]
        SQLiteDB[("seka.db (SQLite)")]
    end

    UI <-->|"Active Session ID"| SessionStorage
    UI <-->|"Spoken Audio / Editable Transcript"| SR
    UI <-->|"Optional Speech Playback"| TTS
    UI <-->|"HTTP JSON REST"| API
    UI -.->|"Startup Health Polling"| HealthEndpoint

    API --> CS
    API --> RS
    API --> DBLayer

    CS --> AIAdapter
    RS --> AIAdapter

    AIAdapter -.->|"Live Key Present"| LiveAI
    AIAdapter -.->|"Zero-Key / Demo Mode"| MockAI

    LiveAI <-->|"Secure HTTPS"| ExtCloud
    DBLayer <-->|"Atomic Transactions"| SQLiteDB
```

### Component Responsibilities

1. **React Frontend:** Renders the 5 approved screens based on Stitch design tokens. Handles local UI state, microphone activation, and transcript editing before submission. Manages `sessionStorage.setItem('seka_active_session_id', id)` to preserve unfinished conversations across route navigation and browser refreshes.
2. **Browser Web Speech API:** Client-side speech-to-text; streams recognized speech directly into the visible input box for user review. Never sends raw audio or auto-submits.
3. **Express Backend:** Exposes clean JSON REST endpoints. Validates input payloads, coordinates session lifecycles, and executes atomic SQLite transactions.
4. **Conversation Service (In-Memory):** Manages active check-in dialogue sessions in server memory. Enforces the ceiling of at most one contextual follow-up question.
5. **Recap Extraction Service:** Coordinates structured parsing and retry logic upon "Finish check-in" and structures findings into the 5 wellbeing dimensions (`Sleep`, `Energy`, `Meals`, `Mood`, `Discomfort`).
6. **AI Provider Interface:** Abstract adapter delegating conversation generation and extraction to either the Live Provider or Deterministic Mock Provider.
7. **SQLite Persistence Layer:** Executes atomic queries against `seka.db` for confirmed check-in records (`check_ins`) and pending drafts (`pending_recaps`).

---

## 4. Conversation Architecture & Lifecycle

The conversation lifecycle is strictly user-directed. The assistant is a supportive participant that responds and asks at most one clarifying question.

```
[1. User enters /conversation]
           │
           ├─ Checks sessionStorage for existing active sessionId
           │  ├─ Found & valid on server: Restores active session turns
           │  └─ Not found / expired: Calls POST /api/v1/sessions
           ▼
[2. Start New Session] ───► In-memory session initialized with past confirmed context
           │
           ▼
[3. User Inputs Message] ───► Voice populated to input box OR User types text
           │
           ▼
[4. Explicit User Submit] ───► User taps Send button
           │
           ▼
[5. Process Turn] ───► Assistant checks if follow-up already asked
           │           ├─ If not asked & topic warrants: Asks at most 1 follow-up
           │           └─ If already asked: Empathetic acknowledgement only
           │
           ▼
[6. Navigation Resilience]
           │
           ├─ If user navigates away (< Back) or refreshes:
           │  Session is preserved in server memory and client sessionStorage (NOT wiped)
           │
           ▼
[7. Explicit "Finish check-in" Action] ───► User taps Finish check-in button
           │
           ▼
[8. Check Meaningful Content]
           ├─ If empty/pleasantries only: Informative notice ("Nothing to save")
           │                               User can return or restart
           └─ If meaningful content:
                    │
                    ▼
           [9. Generate Pending Recap] ───► Structured parsing + 1 retry if needed
                    │                        Record inserted into SQLite `pending_recaps` ("needs_review")
                    ▼
           [10. User Review & Edit] ───► User modifies fields on /check-ins
                    │
                    ▼
           [11. Explicit "Confirm & Save"] ───► Atomic SQLite Transaction:
                                               1. INSERT into check_ins
                                               2. DELETE from pending_recaps
                                               3. Remove active sessionId from sessionStorage
```

### In-Memory vs. Persisted State Boundaries
- **Active Dialogue in Server Memory:** Raw message turns reside in server memory for the duration of the conversation. If the backend process restarts during an active uncompleted check-in, the active conversation turns will be lost. This is an explicit, intentional trade-off to prevent premature database writes and protect user privacy.
- **Client Session Anchor:** The frontend stores the active `sessionId` in browser `sessionStorage`. If the user navigates to `/` or `/privacy` and returns to `/conversation`, the client re-fetches the conversation turns via `GET /api/v1/sessions/:id` without loss of dialogue.
- **No Conversation Message Table:** There is no database table for conversation messages. Transcripts are **not** persisted to SQLite by default.

---

## 5. AI Provider Architecture & Extraction Failure Handling

The backend isolates natural language operations behind a unified provider interface:

```javascript
class AIProvider {
  // Generates empathetic response and optional single follow-up
  async generateResponse({ messages, historicalContext, hasAskedFollowUp }) {}

  // Extracts the 5 wellbeing dimensions from conversation text
  async extractRecap({ messages }) {}
}
```

### 5.1 Implementations

#### 1. Live AI Provider (`GeminiProvider.js`)
- Configured via environment variable `GEMINI_API_KEY`.
- Prompts use structured system instructions strictly enforcing the single follow-up limit, non-diagnostic boundaries, and JSON-schema output for extraction.

#### 2. Deterministic Mock Provider (`MockAIProvider.js`)
- Default active provider when `GEMINI_API_KEY` is absent or when `DEMO_MODE=true`.
- **Response Simulation:** Evaluates keywords in the user's message (e.g., "tired" $\to$ acknowledges fatigue; asks if they managed to eat properly if follow-up not yet used).
- **Extraction Simulation:** Deterministic keyword parser populating discussed fields, strictly setting unmentioned fields to `"Not mentioned."`.
- **Transparency:** When active, backend sets `"isDemoMode": true` in session responses, triggering the visible "Demo Mode" tag in the UI.

### 5.2 Extraction Failure Handling Strategy
To prevent hallucinated or corrupted wellbeing records, the extraction service avoids fragile regex guessing and enforces a strict 5-step protocol:
1. **Structured Parsing:** Attempts strict JSON parsing of the AI provider's output against the 5-dimension schema.
2. **Constrained Single Retry:** If parsing fails or output is malformed, the service issues **one** constrained retry prompt requesting the model to repair and re-emit strict JSON.
3. **Explicit Extraction Error on Failure:** If the retry fails, the backend returns a structured `502 Bad Gateway` error with code `RECAP_EXTRACTION_FAILED`.
4. **Preserve Conversation for Retry:** The in-memory conversation is strictly preserved. The user is presented with a friendly message and a "Retry recap generation" action.
5. **Never Fabricate Incomplete Recaps:** The system **never** creates an incomplete or partial recap with guessed data upon extraction failure.

### 5.3 Live Failure vs. Demo Mode Boundaries
- **Missing API Key on Boot:** App silently boots in Deterministic Mock Mode with the visible "Demo Mode" indicator. Zero application crashes.
- **Configured Live Provider Fails:** If a live key is present but the request fails (e.g. quota exhausted or network error), the backend returns a structured `502 Bad Gateway` error with code `AI_PROVIDER_ERROR`. The frontend displays a friendly message with a **Retry** button.
- **Prohibition of Silent Swapping:** The system **must never silently swap** an active live AI conversation to mock simulation mid-chat, preventing confusing behavioral shifts.

---

## 6. Voice & Audio Architecture

### 6.1 Speech Recognition (STT)
- **Browser-Native Implementation:** Leverages the client browser's `webkitSpeechRecognition` or `SpeechRecognition` API.
- **Transcript Buffering:** Spoken words stream directly into the local `draftText` state of the `TextMessageInput` component.
- **Mandatory User Review:** Spoken audio is never sent automatically to the backend. The user must visually inspect the transcription and explicitly tap the Send arrow.
- **Graceful Degradation:** If the browser lacks speech support or microphone permission is blocked:
  - UI updates `micState` to `'unsupported'` or `'denied'`.
  - Non-blocking notification directs user to the persistent text box.
  - Zero disruption to the core check-in flow.
- **Language Boundaries:** MVP testing targets English, Hindi, and regional code-switching (e.g., Hinglish, Telugu-English mix). The app explicitly avoids unverified universal language claims.

### 6.2 Text-to-Speech (TTS)
- Uses browser-native `window.speechSynthesis`.
- Invoked purely on-demand via the optional "Listen" pill beneath Seka's message bubbles.

---

## 7. Data Persistence Architecture & Duplicate Protection

### 7.1 SQLite Storage Schema
The database uses two tables in `seka.db`:

1. **`pending_recaps`:** Holds unconfirmed check-in drafts while the user is on the review screen.
2. **`check_ins`:** Holds permanent, confirmed check-in history records. Includes `source_pending_recap_id TEXT NOT NULL UNIQUE`.

### 7.2 Atomic Duplicate Confirmation Protection
To prevent duplicate records from rapid clicks, double-taps, or network retries:
1. **Single SQLite Transaction:** Confirming a recap is executed inside a single `db.transaction(...)`:
   - Inspects whether `check_ins` already contains a record with `source_pending_recap_id = :pendingRecapId`.
   - If already confirmed, immediately returns the existing confirmed check-in (idempotent success).
   - If not yet confirmed, inserts the new row into `check_ins` and deletes the corresponding row from `pending_recaps`.
2. **Database-Level Unique Constraint:** Even under concurrent asynchronous requests, `source_pending_recap_id UNIQUE` strictly prevents multiple confirmed rows from originating from the same recap draft.

### 7.3 Canonical Timestamps vs. Display Formatting
- **Storage:** All timestamps (`created_at`, `confirmed_at`, `updated_at`) are stored exclusively in canonical **UTC ISO 8601** format (`YYYY-MM-DDTHH:mm:ss.sssZ`).
- **Presentation:** Relative dates ("Today", "Yesterday") and formatted dates ("Wednesday, 25 November", "9:15 PM") are generated dynamically on the client based on the user's local device timezone. They are **not** stored as canonical database columns.

---

## 8. Backend API Architecture

All endpoints reside under `/api/v1`.

| HTTP Method | Route | Purpose | Key Request Fields | Key Response Fields | Error Codes |
|---|---|---|---|---|---|
| `GET` | `/health` | Backend readiness probe | — | `status: "ok", timestamp, isDemoMode` | — |
| `POST` | `/sessions` | Start new check-in conversation session | `{}` | `sessionId, greeting, isDemoMode, historicalContext` | `SESSION_INIT_FAILED` |
| `GET` | `/sessions/:id` | Retrieve active conversation state | — | `sessionId, messages, status, hasAskedFollowUp` | `SESSION_NOT_FOUND` |
| `POST` | `/sessions/:id/messages` | Submit user message (voice or text) | `text` | `reply, isFollowUp, hasAskedFollowUp` | `SESSION_NOT_FOUND, AI_PROVIDER_ERROR` |
| `POST` | `/sessions/:id/finish` | Finish check-in & trigger recap | — | `pendingRecapId, isMeaningful, summary, fields` | `SESSION_NOT_FOUND, RECAP_EXTRACTION_FAILED` |
| `GET` | `/pending-recaps/:id` | Get pending recap for review | — | `pendingRecapId, summary, fields, status` | `RECAP_NOT_FOUND` |
| `PATCH`| `/pending-recaps/:id` | Update pending recap fields during review | `fields` | `pendingRecapId, fields, updatedAt` | `RECAP_NOT_FOUND, VALIDATION_ERROR` |
| `POST` | `/pending-recaps/:id/confirm`| Confirm & commit check-in to history (Atomic) | `{}` | `checkInId, confirmedAt, status, summary` | `RECAP_NOT_FOUND, CONFIRMATION_FAILED` |
| `GET` | `/check-ins` | List confirmed check-ins history | `limit, offset` | `total, items: ConfirmedCheckInSummary[]` | — |
| `GET` | `/check-ins/:id` | Get full detail of a confirmed check-in | — | `checkIn: ConfirmedCheckInDetail` | `CHECKIN_NOT_FOUND` |
| `PATCH`| `/check-ins/:id` | Save changes to a confirmed check-in | `summary, fields` | `checkIn: ConfirmedCheckInDetail` | `CHECKIN_NOT_FOUND, VALIDATION_ERROR` |
| `DELETE`| `/data/all` | Purge all application-controlled data | `{ confirm: true }` | `success: true, purgedCount` | `PURGE_CONFIRMATION_REQUIRED` |

---

## 9. Security, Safety, and Privacy

1. **Zero Secret Leakage:** No API keys or credentials exist in source code. `.env.example` provides explicit template variables (`PORT`, `GEMINI_API_KEY`, `DEMO_MODE`).
2. **Payload Validation:** Strict schema validation on all incoming JSON payloads rejecting unexpected properties.
3. **Safe Error Responses:** Backend masks internal stack traces in production/demo mode, returning human-understandable JSON error objects.
4. **Data Deletion Scope:**  
   - `DELETE /api/v1/data/all` purges all rows from `check_ins` and `pending_recaps` in `seka.db`, and clears active server in-memory sessions.
   - `purgedCount` represents the sum of confirmed records and pending recaps deleted from the SQLite database.
   - Discloses honestly that local deletion clears application-controlled storage and cannot alter external third-party API logs.
5. **Single-User Local Architecture:** Designed strictly for single-user local evaluation and hackathon demonstration without authentication or account barriers.

---

## 10. Docker & Browser-to-Backend Connectivity

### 10.1 Communication Architecture
In Docker, browser-based applications run on the host client, not inside the container network. To ensure seamless communication:
- **API Base URL & CORS:** The backend enables Express `cors()` allowing requests from `http://localhost:3000` (the frontend host port).
- **Environment Variable:** The frontend is configured with `VITE_API_BASE_URL=http://localhost:3001/api/v1`.
- **Alternative Same-Origin Proxy:** For single-port deployment, Vite's dev server or an Nginx container can reverse-proxy `/api` requests directly to `http://backend:3001/api`.

### 10.2 Backend Readiness & Health Check
To prevent startup race conditions where the frontend attempts to query a booting backend:
- The backend exposes `GET /api/v1/health` returning `200 OK` once SQLite connections are verified.
- The Docker Compose configuration includes an explicit `healthcheck`:
  ```yaml
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - NODE_ENV=production
      - DEMO_MODE=true
      - DB_PATH=/data/seka.db
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/api/v1/health"]
      interval: 3s
      timeout: 2s
      retries: 5
    volumes:
      - seka-data:/data
  ```
- The frontend client implements an exponential backoff retry on initial route load, ensuring clean startup without relying solely on container `depends_on`.

---

## 11. Open Technical Decisions

| Decision Topic | Status | Impact on Hackathon MVP | Recommended Default |
|---|---|---|---|
| **1. Full Transcript Retention** | Open / Unresolved | Does not block core MVP flow. | **Default: Ephemeral.** Only store structured wellbeing notes and summaries. Do not persist raw transcripts unless user explicitly opts in. |
| **2. Unfinished Session Retention on Server Restart** | Resolved Limitation | Documented operational constraint. | In-memory active turns are lost on server crash/restart. Client handles 404 by offering a clean restart. |
| **3. External Provider Data Purge** | Resolved | Documented boundary. | Local delete purges application SQLite and client data; discloses third-party retention limits honestly. |
