# SEKA — Data Contracts Specification

**Document Version:** 1.1.0  
**Phase:** 1 (Product Specifications)  
**Status:** Approved Data Architecture & Contracts  
**Reference Documents:**  
- `docs/01-product-requirements.md` (v1.1.0)  
- `docs/02-acceptance-criteria.md` (v1.1.0)  
- `docs/03-screen-references.md` (v1.1.0)  
- `docs/04-design-system.md` (v1.0.0)  
- `docs/05-component-architecture.md` (v1.0.0)  
- `docs/06-technical-architecture.md` (v1.1.0)  
**Target:** Hackathon MVP  

---

## 1. Core Data Entities

All entities in the SEKA ecosystem use standard JSON data types and canonical UTC ISO 8601 timestamps (`YYYY-MM-DDTHH:mm:ss.sssZ`).

### 1.1 Conversation Session (`ConversationSession`)
Represents an active or completed dialogue session managed in server memory.

```typescript
interface ConversationSession {
  sessionId: string;             // UUID v4
  status: 'active' | 'completed' | 'abandoned';
  createdAt: string;             // UTC ISO 8601 timestamp
  updatedAt: string;             // UTC ISO 8601 timestamp
  turnCount: number;             // Total number of user + assistant turns
  hasAskedFollowUp: boolean;     // Enforces the ceiling of at most one follow-up question
  historicalContextUsed: string | null; // Summary of past confirmed check-in injected
  pendingRecapId: string | null; // Link to generated recap once completed
}
```

### 1.2 Conversation Message (`ConversationMessage`)
Represents a single conversational turn in an active dialogue.

> **Storage Boundary:** Conversational messages reside **strictly in server memory** during an active session and are **never** persisted to a database table by default. Active session IDs are mirrored in browser `sessionStorage` (`seka_active_session_id`) to allow recovery across client page navigation or refresh while the backend process remains running.

```typescript
interface ConversationMessage {
  messageId: string;             // UUID v4
  sessionId: string;             // References ConversationSession.sessionId
  role: 'user' | 'assistant';
  content: string;               // Message text
  timestamp: string;             // UTC ISO 8601 timestamp
  inputMethod: 'voice' | 'text'; // Method used by the user ('text' for assistant)
}
```

### 1.3 Pending Check-in (`PendingCheckIn`)
Represents an uncommitted draft synthesized after the user taps "Finish check-in". It is stored in the SQLite `pending_recaps` table with the sole status `needs_review`.

```typescript
interface PendingCheckIn {
  pendingRecapId: string;        // UUID v4
  sessionId: string;             // Associated conversation session
  createdAt: string;             // UTC ISO 8601 timestamp
  updatedAt: string;             // UTC ISO 8601 timestamp
  status: 'needs_review';        // Sole lifecycle state for pending drafts
  isMeaningful: boolean;         // False if conversation lacked wellbeing details
  summary: string;               // Synthesized narrative summary
  fields: WellbeingDimensions;   // Extracted 5 dimensions
  userEdits: Record<string, boolean>; // Tracks fields modified manually by user
}
```

### 1.4 Confirmed Check-in (`ConfirmedCheckIn`)
Represents a permanent, user-confirmed wellbeing record committed to the historical SQLite database (`check_ins`).

```typescript
interface ConfirmedCheckIn {
  id: string;                    // UUID v4
  sourcePendingRecapId: string;  // Unique reference to source recap (duplicate prevention)
  createdAt: string;             // UTC ISO 8601 creation timestamp
  confirmedAt: string;           // UTC ISO 8601 confirmation timestamp
  updatedAt: string;             // UTC ISO 8601 timestamp of last edit
  summary: string;               // User-confirmed narrative summary
  fields: WellbeingDimensions;   // Confirmed 5 structured dimensions
}
```

*Note on Formatted and Relative Dates:* Display strings such as `"Wednesday, 25 November"`, `"9:15 PM"`, and `"Yesterday"` are generated dynamically on the client using the browser's local timezone. They are **not** canonical stored database fields.

### 1.5 Wellbeing Dimensions (`WellbeingDimensions`)
The canonical data contract for the five approved wellbeing fields:

```typescript
interface WellbeingDimensions {
  sleep: WellbeingFieldState;
  energy: WellbeingFieldState;
  meals: WellbeingFieldState;
  mood: WellbeingFieldState;
  discomfort: WellbeingFieldState;
}

interface WellbeingFieldState {
  status: 'mentioned' | 'not_mentioned';
  value: string;                 // Extracted/edited text, or "Not mentioned."
  isUserEdited: boolean;         // True if user adjusted or cleared the field
}
```

#### Strict Non-Inference & Clearing Rules
- When a user **clears a field** during review or detail editing, the system strictly assigns:
  - `status: "not_mentioned"`
  - `value: "Not mentioned."`
  - `isUserEdited: true`
- If an automated extraction pass runs, existing fields with `isUserEdited: true` must **never** be overwritten.
- Unmentioned fields must **never** be populated with assumed "Normal" health, numerical ratings, or negative claims.

---

## 2. Session Lifecycle & State Transitions

The conversation session lifecycle and pending recap lifecycle are strictly decoupled:

```mermaid
stateDiagram-v2
    state "Conversation Session Lifecycle" as SessionFlow {
        [*] --> Active: POST /api/v1/sessions
        Active --> Active: Submit Message Turn
        Active --> Completed: POST /api/v1/sessions/:id/finish
        Active --> Abandoned: Explicit User Discard
        Completed --> [*]
        Abandoned --> [*]
    }

    state "Pending Recap Lifecycle" as RecapFlow {
        [*] --> NeedsReview: Created by "Finish check-in"
        NeedsReview --> NeedsReview: PATCH /api/v1/pending-recaps/:id
        NeedsReview --> Confirmed: POST /api/v1/pending-recaps/:id/confirm (Atomic SQLite Tx)
        NeedsReview --> Discarded: User Cancels Draft (Deleted from DB)
        Confirmed --> [*]: Inserted into check_ins
        Discarded --> [*]: Removed from pending_recaps
    }
```

### Invariants Enforced by State Engine
1. **Completion Does Not Equal Confirmation:** A session reaching `completed` status creates a pending recap with status `needs_review`. It does **not** create a confirmed check-in.
2. **Atomic Single-Transaction Confirmation:** Confirming a recap executes an atomic SQLite transaction:
   - Verifies whether `check_ins` already has `source_pending_recap_id = :pendingRecapId`.
   - If found, idempotently returns the existing confirmed record.
   - If not found, inserts the record into `check_ins` and deletes the draft from `pending_recaps`.
3. **No Empty Recap Fabrication:** If the conversation lacked meaningful wellbeing information (`isMeaningful: false`), no draft is created in `pending_recaps`, and the user is provided an informative guidance prompt.

---

## 3. API Request & Response Contracts

All endpoints reside under `/api/v1` and communicate via JSON.

### 3.1 Start Conversation Session
- **Endpoint:** `POST /api/v1/sessions`
- **Request Body:** `{}`
- **Success Response (201 Created):**
```json
{
  "sessionId": "4f9d3b10-6a1a-4c91-b3fa-09e86c1289a1",
  "status": "active",
  "createdAt": "2026-11-28T09:15:00.000Z",
  "greeting": "Hey Ananya! How has your day been?",
  "isDemoMode": true,
  "historicalContextUsed": "In your last check-in, you mentioned feeling tired and stressed."
}
```

---

### 3.2 Retrieve Active Session State
- **Endpoint:** `GET /api/v1/sessions/:id`
- **Success Response (200 OK):**
```json
{
  "sessionId": "4f9d3b10-6a1a-4c91-b3fa-09e86c1289a1",
  "status": "active",
  "createdAt": "2026-11-28T09:15:00.000Z",
  "updatedAt": "2026-11-28T09:16:30.000Z",
  "turnCount": 2,
  "hasAskedFollowUp": true,
  "messages": [
    {
      "messageId": "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
      "role": "assistant",
      "content": "Hey Ananya! How has your day been?",
      "timestamp": "2026-11-28T09:15:00.000Z",
      "inputMethod": "text"
    },
    {
      "messageId": "9b1c78e2-4521-4f11-872e-36c84119d5ef",
      "role": "user",
      "content": "Actually, chaala tired ga unna. Yesterday proper sleep kuda ledu.",
      "timestamp": "2026-11-28T09:16:15.000Z",
      "inputMethod": "voice"
    },
    {
      "messageId": "a2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
      "role": "assistant",
      "content": "Oh, sounds like you haven't been getting enough rest. Did you manage to eat properly today?",
      "timestamp": "2026-11-28T09:16:30.000Z",
      "inputMethod": "text"
    }
  ]
}
```
- **Error Response (404 Not Found):**
```json
{
  "error": {
    "code": "SESSION_NOT_FOUND",
    "message": "Conversation session does not exist or has expired from memory."
  }
}
```

---

### 3.3 Submit Message Turn
- **Endpoint:** `POST /api/v1/sessions/:id/messages`
- **Request Body:**
```json
{
  "text": "Skipped breakfast. Had rice and dal for lunch.",
  "inputMethod": "text"
}
```
- **Success Response (200 OK):**
```json
{
  "sessionId": "4f9d3b10-6a1a-4c91-b3fa-09e86c1289a1",
  "messageId": "c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f",
  "reply": "Thank you for sharing that with me. Whenever you're ready, tap Finish check-in to review your wellbeing notes.",
  "isFollowUp": false,
  "hasAskedFollowUp": true
}
```

---

### 3.4 Finish Check-in & Generate Recap
- **Endpoint:** `POST /api/v1/sessions/:id/finish`
- **Request Body:** `{}`
- **Success Response (200 OK — Meaningful Dialogue):**
```json
{
  "pendingRecapId": "a18e2194-c812-4f33-8a9d-5a9e34c11029",
  "sessionId": "4f9d3b10-6a1a-4c91-b3fa-09e86c1289a1",
  "status": "needs_review",
  "isMeaningful": true,
  "summary": "Felt tired after poor sleep last night; skipped breakfast and had rice with dal for lunch.",
  "fields": {
    "sleep": { "status": "mentioned", "value": "Didn't sleep well last night.", "isUserEdited": false },
    "energy": { "status": "mentioned", "value": "Feeling tired.", "isUserEdited": false },
    "meals": { "status": "mentioned", "value": "Skipped breakfast. Had rice and dal for lunch.", "isUserEdited": false },
    "mood": { "status": "not_mentioned", "value": "Not mentioned.", "isUserEdited": false },
    "discomfort": { "status": "not_mentioned", "value": "Not mentioned.", "isUserEdited": false }
  }
}
```

---

### 3.5 Retrieve Pending Recap
- **Endpoint:** `GET /api/v1/pending-recaps/:id`
- **Success Response (200 OK):**
```json
{
  "pendingRecapId": "a18e2194-c812-4f33-8a9d-5a9e34c11029",
  "sessionId": "4f9d3b10-6a1a-4c91-b3fa-09e86c1289a1",
  "createdAt": "2026-11-28T09:17:00.000Z",
  "updatedAt": "2026-11-28T09:17:00.000Z",
  "status": "needs_review",
  "isMeaningful": true,
  "summary": "Felt tired after poor sleep last night; skipped breakfast and had rice with dal for lunch.",
  "fields": {
    "sleep": { "status": "mentioned", "value": "Didn't sleep well last night.", "isUserEdited": false },
    "energy": { "status": "mentioned", "value": "Feeling tired.", "isUserEdited": false },
    "meals": { "status": "mentioned", "value": "Skipped breakfast. Had rice and dal for lunch.", "isUserEdited": false },
    "mood": { "status": "not_mentioned", "value": "Not mentioned.", "isUserEdited": false },
    "discomfort": { "status": "not_mentioned", "value": "Not mentioned.", "isUserEdited": false }
  }
}
```
- **Error Response (404 Not Found):**
```json
{
  "error": {
    "code": "RECAP_NOT_FOUND",
    "message": "Pending recap draft does not exist or has already been confirmed."
  }
}
```

---

### 3.6 Update Pending Recap Fields
- **Endpoint:** `PATCH /api/v1/pending-recaps/:id`
- **Request Body (Editing or Clearing a Field):**
```json
{
  "fields": {
    "mood": "Felt a bit stressed"
  }
}
```
- **Success Response (200 OK):**
```json
{
  "pendingRecapId": "a18e2194-c812-4f33-8a9d-5a9e34c11029",
  "status": "needs_review",
  "updatedAt": "2026-11-28T09:18:22.000Z",
  "summary": "Felt tired after poor sleep last night; skipped breakfast and had rice with dal for lunch. Felt a bit stressed.",
  "fields": {
    "sleep": { "status": "mentioned", "value": "Didn't sleep well last night.", "isUserEdited": false },
    "energy": { "status": "mentioned", "value": "Feeling tired.", "isUserEdited": false },
    "meals": { "status": "mentioned", "value": "Skipped breakfast. Had rice and dal for lunch.", "isUserEdited": false },
    "mood": { "status": "mentioned", "value": "Felt a bit stressed", "isUserEdited": true },
    "discomfort": { "status": "not_mentioned", "value": "Not mentioned.", "isUserEdited": false }
  }
}
```

---

### 3.7 Confirm & Save Check-in (Atomic Transaction)
- **Endpoint:** `POST /api/v1/pending-recaps/:id/confirm`
- **Request Body:** `{}`
- **Success Response (201 Created):**
```json
{
  "checkInId": "c71a3992-1204-4b55-9a88-28c9e4726001",
  "sourcePendingRecapId": "a18e2194-c812-4f33-8a9d-5a9e34c11029",
  "confirmedAt": "2026-11-28T09:19:00.000Z",
  "status": "confirmed",
  "summary": "Felt tired after poor sleep last night; skipped breakfast and had rice with dal for lunch. Felt a bit stressed."
}
```

---

### 3.8 List Confirmed Check-ins
- **Endpoint:** `GET /api/v1/check-ins?limit=10&offset=0`
- **Success Response (200 OK):**
```json
{
  "total": 2,
  "items": [
    {
      "id": "c71a3992-1204-4b55-9a88-28c9e4726001",
      "confirmedAt": "2026-11-28T09:19:00.000Z",
      "summary": "Felt tired after poor sleep last night; skipped breakfast and had rice with dal for lunch. Felt a bit stressed."
    },
    {
      "id": "e21b8830-4100-4b22-8110-18e472600009",
      "confirmedAt": "2026-11-27T21:15:00.000Z",
      "summary": "Felt calmer after an evening walk; slept a little earlier."
    }
  ]
}
```

---

### 3.9 Get Confirmed Check-in Detail
- **Endpoint:** `GET /api/v1/check-ins/:id`
- **Success Response (200 OK):**
```json
{
  "id": "c71a3992-1204-4b55-9a88-28c9e4726001",
  "sourcePendingRecapId": "a18e2194-c812-4f33-8a9d-5a9e34c11029",
  "createdAt": "2026-11-28T09:17:00.000Z",
  "confirmedAt": "2026-11-28T09:19:00.000Z",
  "updatedAt": "2026-11-28T09:19:00.000Z",
  "summary": "Felt tired after poor sleep last night; skipped breakfast and had rice with dal for lunch. Felt a bit stressed.",
  "fields": {
    "sleep": { "status": "mentioned", "value": "Didn't sleep well last night.", "isUserEdited": false },
    "energy": { "status": "mentioned", "value": "Feeling tired.", "isUserEdited": false },
    "meals": { "status": "mentioned", "value": "Skipped breakfast. Had rice and dal for lunch.", "isUserEdited": false },
    "mood": { "status": "mentioned", "value": "Felt a bit stressed", "isUserEdited": true },
    "discomfort": { "status": "not_mentioned", "value": "Not mentioned.", "isUserEdited": false }
  },
  "transcriptRetained": false
}
```

---

### 3.10 Edit Confirmed Check-in
- **Endpoint:** `PATCH /api/v1/check-ins/:id`
- **Request Body:**
```json
{
  "summary": "Felt tired initially but rested later; skipped breakfast.",
  "fields": {
    "sleep": "Slept earlier than usual."
  }
}
```
- **Success Response (200 OK):**
```json
{
  "id": "c71a3992-1204-4b55-9a88-28c9e4726001",
  "updatedAt": "2026-11-28T09:25:00.000Z",
  "summary": "Felt tired initially but rested later; skipped breakfast.",
  "fields": {
    "sleep": { "status": "mentioned", "value": "Slept earlier than usual.", "isUserEdited": true },
    "energy": { "status": "mentioned", "value": "Feeling tired.", "isUserEdited": false },
    "meals": { "status": "mentioned", "value": "Skipped breakfast. Had rice and dal for lunch.", "isUserEdited": false },
    "mood": { "status": "mentioned", "value": "Felt a bit stressed", "isUserEdited": true },
    "discomfort": { "status": "not_mentioned", "value": "Not mentioned.", "isUserEdited": false }
  }
}
```

---

### 3.11 Purge Application Data
- **Endpoint:** `DELETE /api/v1/data/all`
- **Request Body:**
```json
{
  "confirm": true
}
```
- **Success Response (200 OK):**
```json
{
  "success": true,
  "purgedCount": 2,
  "message": "All check-in records and pending drafts have been permanently cleared from this device and database."
}
```

---

## 4. SQLite Database Schema

The database schema is minimal, normalized, and protects against duplicate confirmations:

```sql
-- Confirmed historical check-ins
CREATE TABLE IF NOT EXISTS check_ins (
    id TEXT PRIMARY KEY,
    source_pending_recap_id TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    confirmed_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    summary TEXT NOT NULL,
    sleep_status TEXT NOT NULL DEFAULT 'not_mentioned',
    sleep_value TEXT NOT NULL DEFAULT 'Not mentioned.',
    energy_status TEXT NOT NULL DEFAULT 'not_mentioned',
    energy_value TEXT NOT NULL DEFAULT 'Not mentioned.',
    meals_status TEXT NOT NULL DEFAULT 'not_mentioned',
    meals_value TEXT NOT NULL DEFAULT 'Not mentioned.',
    mood_status TEXT NOT NULL DEFAULT 'not_mentioned',
    mood_value TEXT NOT NULL DEFAULT 'Not mentioned.',
    discomfort_status TEXT NOT NULL DEFAULT 'not_mentioned',
    discomfort_value TEXT NOT NULL DEFAULT 'Not mentioned.'
);

CREATE INDEX IF NOT EXISTS idx_check_ins_confirmed_at ON check_ins(confirmed_at DESC);
CREATE INDEX IF NOT EXISTS idx_check_ins_source_recap ON check_ins(source_pending_recap_id);

-- Pending unconfirmed recap drafts
CREATE TABLE IF NOT EXISTS pending_recaps (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'needs_review',
    is_meaningful INTEGER NOT NULL DEFAULT 1,
    summary TEXT NOT NULL,
    fields_json TEXT NOT NULL
);
```

---

## 5. Data Validation & Integrity Rules

1. **Strict Timestamp Format:** All database and API timestamps must be UTC ISO 8601 strings.
2. **Canonical Dimension Keys:** Field JSON keys are strictly constrained to: `sleep`, `energy`, `meals`, `mood`, `discomfort`.
3. **Atomic Confirmation Transaction:**
   ```javascript
   const confirmTransaction = db.transaction((recapId, checkInId, now) => {
     // 1. Idempotency check
     const existing = db.prepare('SELECT * FROM check_ins WHERE source_pending_recap_id = ?').get(recapId);
     if (existing) return existing;

     // 2. Fetch pending draft
     const draft = db.prepare('SELECT * FROM pending_recaps WHERE id = ?').get(recapId);
     if (!draft) throw new Error('RECAP_NOT_FOUND');

     // 3. Insert into check_ins
     const fields = JSON.parse(draft.fields_json);
     db.prepare(`
       INSERT INTO check_ins (
         id, source_pending_recap_id, created_at, confirmed_at, updated_at, summary,
         sleep_status, sleep_value, energy_status, energy_value,
         meals_status, meals_value, mood_status, mood_value,
         discomfort_status, discomfort_value
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     `).run(
       checkInId, recapId, draft.created_at, now, now, draft.summary,
       fields.sleep.status, fields.sleep.value,
       fields.energy.status, fields.energy.value,
       fields.meals.status, fields.meals.value,
       fields.mood.status, fields.mood.value,
       fields.discomfort.status, fields.discomfort.value
     );

     // 4. Delete pending recap
     db.prepare('DELETE FROM pending_recaps WHERE id = ?').run(recapId);

     return { id: checkInId, confirmedAt: now, summary: draft.summary };
   });
   ```
4. **Preservation of User Edits:** Once marked `isUserEdited: true`, automated routines must never overwrite the user's manual correction.

---

## 6. Data Deletion Scope

When the user confirms `"Clear all my data"`:

### 1. In Scope for Deletion
- All rows in `check_ins` table in `seka.db`.
- All rows in `pending_recaps` table in `seka.db`.
- All active server in-memory session instances.
- Client `sessionStorage.removeItem('seka_active_session_id')`.
- `purgedCount` returned by the API is the sum of rows deleted from `check_ins` and `pending_recaps`.

### 2. Disclosures
- Local deletion purges 100% of data controlled by the SEKA application on the device and server database.
- Does not promise or claim deletion of server logs held independently by external cloud AI or speech recognition providers.
