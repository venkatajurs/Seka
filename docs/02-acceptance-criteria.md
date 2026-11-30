# SEKA — Acceptance Criteria Specification

**Document Version:** 1.1.0  
**Phase:** 1 (Product Specifications)  
**Status:** Approved for Technical Architecture & Implementation  
**Reference Document:** `docs/01-product-requirements.md` (v1.1.0)  
**Design Reference:** `design/` (`home.png`, `conversation.png`, `check-ins.png`, `check-in-detail.png`, `privacy-data.png`)  
**Target:** Hackathon MVP  

---

## 1. Purpose and Relationship to Product Requirements

This document translates the approved product specifications defined in `docs/01-product-requirements.md` into measurable, unambiguous, and testable acceptance criteria. Every criterion defines:
- A unique identifier (`AC-xxx`).
- A concise description and rationale.
- A priority tier:
  - **P0:** Essential for the primary hackathon demo and core flow.
  - **P1:** Important for a robust, complete MVP.
  - **P2:** Desirable polish, fallback resilience, or non-blocking enhancements.
- Concrete **Pass / Fail conditions**.
- The primary **Verification Method** (`Automated test`, `Manual test`, `Visual inspection`).
- Traceability mapping back to the corresponding sections of `docs/01-product-requirements.md`.

---

## 2. Acceptance Criteria by Functional Area

### 2.1 Application Startup, Configuration & Navigation

| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-001** | Zero-key application startup | **P0** | Automated test | PRD §10, §9.1 | **Pass:** Application starts cleanly via `docker-compose up` or local execution without external API keys in `.env`. UI loads and core features function in deterministic demo mode.<br>**Fail:** Application crashes, hangs, or renders a blank page on boot when API keys are absent. |
| **AC-002** | Complete screen route accessibility | **P0** | Automated test | PRD §6, §9.1 | **Pass:** All 5 approved screens (`/`, `/conversation`, `/check-ins`, `/check-ins/:id`, `/privacy`) can be loaded and navigated between without 404 or router exceptions.<br>**Fail:** Any screen route is unreachable or crashes the application router. |
| **AC-003** | Navigation state consistency | **P1** | Manual test | PRD §6 | **Pass:** Tapping back navigation controls or screen dismiss actions returns the user to the expected parent screen (`/conversation` $\to$ `/`, `/check-ins/:id` $\to$ `/check-ins`, `/privacy` $\to$ previous screen).<br>**Fail:** Back navigation breaks, loops, or triggers an unintended full-page reload. |
| **AC-004** | Screen layout fidelity at mobile viewports | **P0** | Visual inspection | PRD §6, §10 | **Pass:** At common mobile viewport widths (360px–430px), screens render with layout proportions, spacing, and element alignment matching the approved Stitch designs, with no horizontal clipping or unintended overflow.<br>**Fail:** Content clips horizontally, overlaps screen margins, or breaks viewport constraints. |

---

### 2.2 Home Screen (`home.png`)

| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-010** | Welcome greeting & prompt rendering | **P0** | Visual inspection | PRD §6 (Screen 1) | **Pass:** Displays welcoming greeting with persona name ("Good morning, Ananya") and subtext "Take a minute. Tell me how you're feeling." matching `home.png`.<br>**Fail:** Greeting missing, text illegible, or broken typography hierarchy. |
| **AC-011** | Primary "Talk to Seka" action | **P0** | Automated test | PRD §6 (Screen 1) | **Pass:** Clicking the prominent coral microphone button or "Talk to Seka" label immediately navigates to the Conversation screen (`/conversation`).<br>**Fail:** Button is unresponsive or fails to trigger route transition. |
| **AC-012** | Latest confirmed check-in card | **P0** | Automated test | PRD §6 (Screen 1), §7.3 | **Pass:** When at least one confirmed check-in exists, the Home screen displays the latest check-in card with timestamp (e.g., "Yesterday, 9:15 PM") and summary text.<br>**Fail:** Card does not reflect the most recent confirmed check-in or displays unconfirmed drafts. |
| **AC-013** | Home empty state | **P1** | Manual test | PRD §6 (Screen 1) | **Pass:** When zero confirmed check-ins exist (clean setup or after data purge), the "Last check-in" section shows an encouraging empty state prompt.<br>**Fail:** App displays blank container, `null`, or throws a rendering exception when check-in history is empty. |
| **AC-014** | Navigation to Past Check-ins | **P0** | Manual test | PRD §6 (Screen 1) | **Pass:** Clicking "Past check-ins" navigates directly to `/check-ins`.<br>**Fail:** Button is unresponsive or navigates to an incorrect route. |
| **AC-015** | Navigation to Privacy & Data | **P1** | Manual test | PRD §6 (Screen 1) | **Pass:** Clicking the lock icon in the top right header navigates to `/privacy`.<br>**Fail:** Lock icon missing, unresponsive, or routes incorrectly. |

---

### 2.3 Conversation Screen (`conversation.png`)

| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-020** | Persistent text input availability | **P0** | Automated test | PRD §4.2, §6 (Screen 2) | **Pass:** Text input field with placeholder ("Or type how you're feeling...") and send action are visible and active at all times, regardless of voice state.<br>**Fail:** Text input is disabled, hidden, or unavailable when voice is inactive or failed. |
| **AC-021** | Text message submission & display | **P0** | Automated test | PRD §6 (Screen 2) | **Pass:** Submitting typed text renders user message bubble on the right side in chronological sequence and clears the input field.<br>**Fail:** Message fails to post, does not appear in chat feed, or input field fails to reset. |
| **AC-022** | Speech recognition transcript review prior to submission | **P0** | Manual test | PRD §6 (Screen 2) | **Pass:** When microphone input is active, recognised speech populates into the visible text input field for user review and editing; it is NOT submitted until the user explicitly taps Send.<br>**Fail:** Recognised speech is automatically submitted as a message without user review or opportunity to edit. |
| **AC-023** | Microphone state indicators | **P1** | Visual inspection | PRD §6 (Screen 2) | **Pass:** Clear visual UI states for `Idle` ("Tap to start speaking"), `Listening` (active coral pulse), and `Processing` ("I'm listening whenever you're ready.").<br>**Fail:** User receives no visible feedback indicating microphone state or voice processing. |
| **AC-024** | Voice unsupported or permission denied fallback | **P1** | Manual test | PRD §6 (Screen 2), §10 | **Pass:** If microphone access is denied or browser lacks speech recognition, UI displays a clear, non-blocking notification ("Microphone unavailable; please type below") and text input remains fully functional.<br>**Fail:** Application blocks input, throws an uncaught error, or leaves the user stranded. |
| **AC-025** | Responsive conversational turn & feedback | **P0** | Automated test | PRD §6 (Screen 2) | **Pass:** System provides visible processing/loading feedback while generating a response, keeps UI responsive throughout, delivers an empathetic message acknowledging user input, and offers a retry option if generation fails.<br>**Fail:** UI freezes during processing, displays no loading feedback, or leaves user without an error/retry mechanism on failure. |
| **AC-026** | Single follow-up question ceiling | **P0** | Automated test | PRD §4.2, §6 (Screen 2) | **Pass:** Across an entire check-in conversation, the assistant asks at most one contextual follow-up question. Subsequent user turns receive supportive acknowledgements without additional questions.<br>**Fail:** Assistant asks 2 or more follow-up questions or engages in open-ended questioning. |
| **AC-027** | Distinguishable demo mode indicator | **P0** | Visual inspection | PRD §6 (Screen 2), §10 | **Pass:** When running without live API credentials or in demo mode, a distinct indicator (e.g., subtle "Demo Mode" tag or chip) informs evaluators that deterministic mock responses are active.<br>**Fail:** Demo responses are disguised as live AI or no indicator exists. |
| **AC-028** | Optional Text-to-Speech (TTS) | **P2** | Manual test | PRD §6 (Screen 2) | **Pass:** Clicking the "Listen" button beneath a Seka message plays audible TTS of the response text where supported; icon reflects playing state.<br>**Fail:** TTS button crashes browser, fails silently, or throws an unhandled error when audio is muted. |
| **AC-029** | Prohibition of auto-finish | **P0** | Automated test | PRD §5.2, §6 (Screen 2) | **Pass:** Conversation remains active indefinitely during pauses, silence, or multi-turn exchanges until the user explicitly taps "Finish check-in".<br>**Fail:** System auto-terminates session based on a timer, silence, or message count. |
| **AC-030** | Session message context retention | **P1** | Automated test | PRD §6 (Screen 2) | **Pass:** Multi-turn exchanges within an active session maintain chronological message history in the scrollable conversation feed.<br>**Fail:** Screen wipes previous turns upon sending a new message. |

---

### 2.4 Critical Lifecycle: Finish & Recap (Stages A, B, C, D)

This area verifies the four-stage lifecycle governing completion, draft generation, review, and permanent saving.

```
Stage A: Finish check-in  -->  Stage B: Generate pending recap  -->  Stage C: User review  -->  Stage D: Confirm & Save
```

#### Stage A — Finish Conversation
| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-040** | Explicit finish check-in trigger | **P0** | Automated test | PRD §5.1, §6 (Screen 2) | **Pass:** Tapping "Finish check-in" (header action on Conversation screen) halts dialogue input, transitions conversation status to `Completed`, and triggers recap evaluation.<br>**Fail:** Tapping "Finish check-in" has no effect or leaves conversation in an open dialogue state. |
| **AC-041** | Early finish permitted | **P0** | Manual test | PRD §5.2, §6 (Screen 2) | **Pass:** User can tap "Finish check-in" at any time (even after 1 message or before answering a follow-up); system processes available input without blocking.<br>**Fail:** App prevents user from finishing until all questions or fields are populated. |
| **AC-042** | No premature persistence | **P0** | Automated test | PRD §5.1, §6 | **Pass:** Upon tapping "Finish check-in", no record is inserted into permanent confirmed history or database storage.<br>**Fail:** Record is written to confirmed history immediately upon tapping "Finish check-in". |

#### Stage B — Generate Pending Recap
| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-043** | Five-dimension extraction schema | **P0** | Automated test | PRD §7.1 | **Pass:** Extracted recap evaluates strictly the 5 defined dimensions: `Sleep`, `Energy`, `Meals`, `Mood`, `Physical Discomfort`.<br>**Fail:** Extra fields are added, or any of the 5 required dimensions is omitted. |
| **AC-044** | Explicit distinction: Mentioned vs. Not Mentioned | **P0** | Automated test | PRD §7.2 | **Pass:** When user states "Tired today, didn't sleep", `Sleep` and `Energy` contain descriptive summaries, while unmentioned dimensions are marked as `"Not mentioned."`.<br>**Fail:** Unmentioned fields are filled with assumed "Normal" ratings or negative claims (e.g., claiming "No pain" when discomfort was never mentioned). |
| **AC-045** | Empty conversation handling without meaningful content | **P0** | Automated test | PRD §7.2 | **Pass:** If a conversation contains no meaningful wellbeing information (e.g., only "hi", "thanks", or immediate finish), the system does NOT create a 5-empty-field pending recap or confirmed record; it displays an informative message explaining there is nothing to save and provides options to return to conversation or start again.<br>**Fail:** System generates a meaningless draft with 5 blank/empty fields, creates a blank confirmed check-in, or hallucinates health facts. |
| **AC-046** | Recap generation retry resilience | **P1** | Automated test | PRD §6 (Screen 2), §10 | **Pass:** If recap generation encounters an unexpected error, the conversation transcript is preserved and the user is provided a "Retry recap generation" action.<br>**Fail:** Conversation transcript is lost on extraction failure. |
| **AC-047** | Idempotent recap generation | **P0** | Automated test | PRD §5.1 | **Pass:** Rapid multiple taps on "Finish check-in" trigger only a single extraction request; no duplicate pending drafts are created.<br>**Fail:** Multiple taps generate duplicate or competing pending drafts. |

#### Stage C — Review (`check-ins.png`)
| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-048** | Pending recap presentation & "Needs review" badge | **P0** | Visual inspection | PRD §5.1, §6 (Screen 3) | **Pass:** Pending recap is rendered at the top of `/check-ins` with header "Today's check-in" and badge `"Needs review"` matching `check-ins.png`.<br>**Fail:** Badge is missing or recap is rendered as an already saved record. |
| **AC-049** | Inline editing of extracted fields | **P0** | Automated test | PRD §6 (Screen 3) | **Pass:** Tapping the pencil edit icon next to any field opens an inline editor allowing the user to modify or replace extracted text.<br>**Fail:** Extracted fields are static read-only text with no editing mechanism. |
| **AC-050** | Value removal / clear to "Not mentioned" | **P1** | Manual test | PRD §6 (Screen 3) | **Pass:** Clearing field text and saving displays `"Not mentioned."` in italics, restoring unmentioned status.<br>**Fail:** Field cannot be cleared or saving blank text crashes the editor. |
| **AC-051** | Pending draft preservation across navigation | **P1** | Automated test | PRD §6 (Screen 3) | **Pass:** If user navigates away from `/check-ins` before confirming, the pending draft and user edits remain preserved upon returning to `/check-ins`.<br>**Fail:** Navigating away purges the draft, forcing the user to repeat the check-in. |

#### Stage D — Confirm and Save (`check-ins.png`)
| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-052** | Explicit "Confirm & Save" action | **P0** | Automated test | PRD §5.1, §6 (Screen 3) | **Pass:** Tapping coral "Confirm & Save" transitions record from `pending` to `confirmed`, commits it to permanent application storage with timestamp, and removes "Needs review" section.<br>**Fail:** Tapping button does not commit record or leaves pending badge active. |
| **AC-053** | User edits persisted in saved record | **P0** | Automated test | PRD §6 (Screen 3) | **Pass:** Any changes or additions made during Stage C review are saved in the committed record.<br>**Fail:** System reverts to raw unedited extraction, discarding user adjustments. |
| **AC-054** | Idempotent confirmation | **P0** | Automated test | PRD §5.1 | **Pass:** Repeatedly clicking "Confirm & Save" creates exactly one record in confirmed history.<br>**Fail:** Multiple clicks create duplicate historical entries with identical timestamps. |
| **AC-055** | Instant appearance in history | **P0** | Automated test | PRD §6 (Screen 3) | **Pass:** Immediately upon confirmation, the record renders at the top of "Previous check-ins" on the same screen.<br>**Fail:** User must manually refresh or reload the page to see the saved check-in. |

---

### 2.5 Check-in History & Detail View (`check-ins.png`, `check-in-detail.png`)

| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-060** | Confirmed-only history feed | **P0** | Automated test | PRD §6 (Screen 3), §7.3 | **Pass:** "Previous check-ins" list displays only records with `confirmed` status, ordered newest first.<br>**Fail:** Unconfirmed or cancelled drafts appear in the list. |
| **AC-061** | History card format | **P0** | Visual inspection | PRD §6 (Screen 3) | **Pass:** Each history item displays relative/formatted date (e.g., "Yesterday 9:15 PM" or "25 November 8:40 PM"), summary snippet, and navigation arrow `>` matching `check-ins.png`.<br>**Fail:** Missing date, missing summary, or broken layout. |
| **AC-062** | Navigation to Detail view | **P0** | Automated test | PRD §6 (Screen 3, 4) | **Pass:** Clicking any history card navigates to `/check-ins/:id` and loads matching record.<br>**Fail:** Card click is unresponsive or opens incorrect record. |
| **AC-063** | Detail view field rendering | **P0** | Visual inspection | PRD §6 (Screen 4) | **Pass:** Detail screen displays formatted date ("Wednesday, 25 November"), time ("9:15 PM"), summary paragraph, and structured "What you shared" list of all 5 dimensions matching `check-in-detail.png`.<br>**Fail:** Missing date header, broken summary, or missing dimensions. |
| **AC-064** | Edit details in Detail view | **P1** | Automated test | PRD §6 (Screen 4) | **Pass:** Clicking "Edit details" allows user to update field values; saving persists updates to the record immediately.<br>**Fail:** "Edit details" is non-functional or edits fail to persist. |
| **AC-065** | Conversation context inspection | **P1** | Manual test | PRD §6 (Screen 4) | **Pass:** Tapping "About this conversation" expands to display conversation context if retained; if transcripts are not retained by policy, the section indicates transcripts were not stored.<br>**Fail:** Accordion fails to toggle or throws an error. |
| **AC-066** | Return to check-ins navigation | **P0** | Manual test | PRD §6 (Screen 4) | **Pass:** Clicking "Back to check-ins" or header back arrow returns user to `/check-ins`.<br>**Fail:** Button unresponsive or routes incorrectly. |

---

### 2.6 Conversational Continuity & Historical Memory

| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-070** | Confirmed-only context injection | **P0** | Automated test | PRD §4.2, §7.3 | **Pass:** When starting a new conversation, the system prompt includes summaries from previous *confirmed* check-ins as historical reference (e.g., "In your last check-in, you mentioned feeling tired.").<br>**Fail:** System prompt includes text from pending, abandoned, or deleted check-ins. |
| **AC-071** | Non-presumption of current condition | **P1** | Automated test | PRD §7.3, §8 | **Pass:** Assistant references past context as background (e.g., "In your last check-in, you mentioned feeling tired. How are you feeling today?") without asserting that the symptom is still present.<br>**Fail:** Assistant asserts past symptoms as current medical facts without asking. |
| **AC-072** | No hallucinated historical memory | **P0** | Automated test | PRD §7.3, §8 | **Pass:** When user has no past check-ins, conversation prompt contains zero historical context; assistant begins with standard greeting without inventing previous interactions.<br>**Fail:** Assistant references non-existent prior conversations. |

---

### 2.7 Privacy & Data Controls (`privacy-data.png`)

| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-080** | Accurate storage disclosures | **P0** | Visual inspection | PRD §6 (Screen 5), §8 | **Pass:** Screen displays truthful disclosures distinguishing what is saved: "Conversations" (for understanding check-in), "Wellbeing notes" (structured details), and "Check-in history" (confirmed check-ins), matching `privacy-data.png`.<br>**Fail:** Vague disclosures or contradictory explanations. |
| **AC-081** | Third-party AI/Speech processing transparency | **P0** | Visual inspection | PRD §6 (Screen 5), §8 | **Pass:** Informational box accurately states: "Depending on the services enabled, parts of your conversation may be processed by external AI or speech services."<br>**Fail:** App falsely claims 100% offline or on-device processing when external APIs are configured. |
| **AC-082** | Manage check-ins shortcut | **P1** | Manual test | PRD §6 (Screen 5) | **Pass:** Clicking "Manage my check-ins" navigates directly to `/check-ins`.<br>**Fail:** Button unresponsive or broken link. |
| **AC-083** | Destructive deletion confirmation dialog | **P0** | Automated test | PRD §6 (Screen 5) | **Pass:** Clicking "Clear all my data" opens an explicit modal/dialog warning the user that this action permanently deletes all saved check-ins, requiring confirmation.<br>**Fail:** Data is deleted immediately on click without confirmation. |
| **AC-084** | Full application-controlled data purge execution | **P0** | Automated test | PRD §6 (Screen 5) | **Pass:** Confirming deletion clears all stored check-ins, pending recaps, and retained transcripts across all application-controlled storage (client storage and backend database where applicable); navigating to Home or Check-ins displays empty state.<br>**Fail:** Data remains in application storage or reappears after page refresh. |
| **AC-085** | Third-party deletion boundary disclosure | **P1** | Visual inspection | PRD §6 (Screen 5), §8 | **Pass:** UI notes that clearing data purges records stored by the application on this device and does not claim to alter logs or data held by external third-party providers.<br>**Fail:** App makes unverified claims of third-party external server deletion. |

---

### 2.8 Demo Mode, Zero-Key Bootstrapping & Provider Failures

| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-090** | Deterministic mock conversation generator | **P0** | Automated test | PRD §1, §6 (Screen 2), §10 | **Pass:** In demo mode or when API credentials are not configured, submitting a message returns a deterministic, supportive response and asks at most one contextual follow-up.<br>**Fail:** Returns 500 server error, null response, or crashes. |
| **AC-091** | Deterministic mock extraction engine | **P0** | Automated test | PRD §7, §10 | **Pass:** In demo mode or when API credentials are not configured, tapping "Finish check-in" runs a deterministic rule-based extractor categorizing keywords (e.g., "tired" $\to$ `Energy: Feeling tired`).<br>**Fail:** Returns empty fields for clearly stated inputs or throws an unhandled exception. |
| **AC-092** | Configured live provider failure handling | **P1** | Automated test | PRD §10 | **Pass:** When a live AI provider is configured but fails (e.g., 401 unauthorized, 429 rate limit, 503 service unavailable, or network drop), the system displays a clear, friendly error message with a retry option; it does NOT silently switch to mock responses during active conversation.<br>**Fail:** System silently replaces live responses with mock responses during active chat, crashes with an unhandled exception, or leaves user without feedback. |
| **AC-093** | No authentication or profile dependencies | **P0** | Automated test | PRD §4.3, §9.2 | **Pass:** User can launch the app, converse, review, save, and inspect history without encountering login, signup, password, or OAuth requirements.<br>**Fail:** Any screen requires login or displays non-functional authentication controls. |

---

### 2.9 Visual & Usability Acceptance (Design System Fidelity)

| ID | Description | Priority | Verification Method | Traceability | Pass / Fail Conditions |
|---|---|---|---|---|---|
| **AC-100** | Visual design token conformance | **P0** | Visual inspection | PRD §6, §10 | **Pass:** Visual styling faithfully adheres to approved Stitch references (`home.png`, `conversation.png`, `check-ins.png`, `check-in-detail.png`, `privacy-data.png`): coral primary interactive elements, warm cream background, white card surfaces, and charcoal text.<br>**Fail:** Uses clashing generic browser styles or unstyled components. |
| **AC-101** | Typography hierarchy | **P1** | Visual inspection | PRD §6 | **Pass:** Editorial serif styling for warm welcoming headers ("Good morning", "Today's check-in", "Privacy & Data") paired with clean sans-serif for body copy, badges, and input controls.<br>**Fail:** Monospace or unstyled system fonts used indiscriminately. |
| **AC-102** | Touch target dimensions | **P1** | Visual inspection | PRD §6 | **Pass:** Primary interactive targets (microphone button, "Confirm & Save", "Finish check-in") comply with standard mobile touch guidelines ($\ge 44 \times 44\text{px}$).<br>**Fail:** Unusually small, cramped touch targets. |
| **AC-103** | Accessible contrast ratio | **P1** | Automated test | PRD §6 | **Pass:** Text and primary interactive elements meet standard readable contrast against their container surfaces.<br>**Fail:** Faint, illegible text with low contrast against background. |

---

## 3. Priority Summary

| Priority Tier | Description | Count |
|---|---|:---:|
| **P0** | Essential for primary hackathon demo & core flow | **42** |
| **P1** | Important for complete, robust MVP | **18** |
| **P2** | Desirable polish / enhancements (Optional TTS) | **1** |
| **Total** | **Measurable, testable criteria** | **61** |

---

## 4. Critical End-to-End Acceptance Scenario

### Scenario E2E-01: Complete Voice-First Daily Check-In Journey

- **Goal:** Verify the full primary user journey from clean launch through permanent history inspection.
- **Preconditions:** Application running in zero-key demo mode; clean local database (zero existing check-ins).

| Step | Action | Expected System Response | Verifies |
|:---:|---|---|---|
| **1** | Navigate to `/` (Home) | Home screen loads with "Good morning, Ananya", "Talk to Seka" CTA, and empty history card. | AC-001, AC-010, AC-013 |
| **2** | Tap "Talk to Seka" | Transitions to `/conversation`. Conversation feed initializes with greeting: *"Hey Ananya! How has your day been?"*. Text input and mic button are ready. "Demo Mode" tag is visible. | AC-011, AC-020, AC-027 |
| **3** | Speak or type: *"Actually, chaala tired ga unna. Yesterday proper sleep kuda ledu."* | If spoken, text populates input field for review before user taps Send. Once sent, user message displays in bubble. Seka responds: *"Oh, sounds like you haven't been getting enough rest. Did you manage to eat properly today?"* (single follow-up). | AC-021, AC-022, AC-025, AC-026 |
| **4** | Speak or type reply: *"Skipped breakfast. Had rice and dal for lunch."* | User reviews input, taps Send. User message displays. Seka acknowledges with supportive tone without asking further questions. | AC-021, AC-022, AC-026, AC-030 |
| **5** | Tap "Finish check-in" (header action) | Dialogue input stops. System evaluates conversation. User transitions to `/check-ins`. No permanent record is created yet. | AC-040, AC-042, AC-043 |
| **6** | Inspect Pending Section | "Today's check-in" card displays with `"Needs review"` badge. Extracted values:<br>• **Sleep:** "Didn't sleep well last night."<br>• **Energy:** "Feeling tired."<br>• **Meals:** "Skipped breakfast. Had rice and dal for lunch."<br>• **Mood:** *"Not mentioned."*<br>• **Discomfort:** *"Not mentioned."* | AC-044, AC-048 |
| **7** | Tap pencil on "Mood" and enter *"Felt a bit stressed"* | Mood updates from "Not mentioned." to "Felt a bit stressed". | AC-049 |
| **8** | Tap "Confirm & Save" | Record committed to permanent storage. "Needs review" section disappears. Record renders immediately under "Previous check-ins" with timestamp. | AC-052, AC-053, AC-055 |
| **9** | Tap newly created history card | Navigates to `/check-ins/:id`. Displays complete breakdown including the updated Mood ("Felt a bit stressed"). | AC-062, AC-063 |
| **10** | Tap "Back to check-ins" $\to$ back navigation to Home | Home screen now shows "Last check-in" with current timestamp and summary. | AC-012, AC-066 |
| **11** | Tap "Talk to Seka" again | New conversation initializes; assistant greeting references past check-in without assuming current symptoms: *"In your last check-in, you mentioned feeling tired and stressed. How are you feeling today?"* | AC-070, AC-071 |

---

## 5. Failure Scenarios and Expected Behaviors

| Scenario ID | Failure Condition | Trigger | Expected System Behavior | Criteria |
|---|---|---|---|---|
| **FAIL-01** | Missing API Keys on Boot | No API keys configured in environment. | App starts cleanly in deterministic demo mode. "Demo Mode" tag is visible. Primary journey is fully demonstrable. Zero application crashes. | AC-001, AC-027, AC-090, AC-091 |
| **FAIL-02** | Configured Live Provider Fails During Chat | Live API key present, but external service returns 401, 429, 503, or network timeout. | System displays an understandable error message in the chat feed with a "Retry" button. It does NOT silently swap to mock responses during active conversation. UI remains responsive. | AC-025, AC-092 |
| **FAIL-03** | Microphone Permission Denied | User clicks "Block" on browser mic prompt. | App updates mic state to `Denied`, shows a non-blocking message ("Microphone unavailable; please type below"), and keeps text input fully active. | AC-020, AC-024 |
| **FAIL-04** | Speech Recognition Unavailable | Browser lacks Web Speech API support (e.g., Firefox). | Mic button reflects unsupported state with tooltip; text input remains available and primary. No runtime error. | AC-020, AC-024 |
| **FAIL-05** | Empty / Non-meaningful Conversation Finished | User enters conversation and immediately taps "Finish check-in" without sharing meaningful wellbeing information. | System does NOT generate a 5-empty-field recap or blank check-in. It displays an informative message that there is nothing to save, with options to return to conversation or start again. | AC-044, AC-045 |
| **FAIL-06** | Accidental Screen Navigation during Review | User is reviewing pending draft on `/check-ins` and accidentally navigates to `/` or `/privacy`. | Pending draft is preserved in state/session. When user returns to `/check-ins`, unconfirmed draft and edits remain intact. | AC-051 |
| **FAIL-07** | Data Deletion Execution | User opens `/privacy`, clicks "Clear all my data", and confirms in modal. | All saved records, pending drafts, and retained transcripts across all application-controlled storage are permanently wiped. User returns to Home with empty state. | AC-083, AC-084, AC-085 |

---

## 6. Traceability Matrix

| Product Requirements Section (`docs/01-product-requirements.md`) | Mapped Acceptance Criteria |
|---|---|
| **§1 Product Overview** | AC-001, AC-002, AC-090 |
| **§2 Problem Statement** | AC-011, AC-020, AC-040 |
| **§3 Target Users** | AC-010, AC-021, AC-022, AC-100 |
| **§4 Value Proposition & Boundaries** | AC-020, AC-026, AC-070, AC-093 |
| **§5 Primary User Journey & 4-Stage Lifecycle** | AC-011, AC-029, AC-040, AC-041, AC-042, AC-043, AC-044, AC-045, AC-048, AC-049, AC-052, AC-053, AC-054, AC-055 |
| **§6 Screen 1: Home** | AC-010, AC-011, AC-012, AC-013, AC-014, AC-015 |
| **§6 Screen 2: Conversation** | AC-020, AC-021, AC-022, AC-023, AC-024, AC-025, AC-026, AC-027, AC-028, AC-029, AC-030 |
| **§6 Screen 3: Your Check-ins** | AC-048, AC-049, AC-050, AC-051, AC-052, AC-053, AC-054, AC-055, AC-060, AC-061 |
| **§6 Screen 4: Previous Check-in Detail** | AC-062, AC-063, AC-064, AC-065, AC-066 |
| **§6 Screen 5: Privacy & Data** | AC-080, AC-081, AC-082, AC-083, AC-084, AC-085 |
| **§7 Wellbeing Information & Context** | AC-043, AC-044, AC-045, AC-070, AC-071, AC-072 |
| **§8 Privacy, Safety & Clinical Boundaries** | AC-071, AC-080, AC-081, AC-083, AC-084, AC-085 |
| **§9 MVP Scope Matrix** | AC-001, AC-020, AC-090, AC-093 |
| **§10 Product & Engineering Constraints** | AC-001, AC-024, AC-027, AC-090, AC-091, AC-092, AC-100, AC-102 |

---

## 7. Unresolved Product Decisions & Open Questions

The following item is flagged for architectural specification and user confirmation:

1. **Transcript Retention Policy:**  
   *Context:* `check-in-detail.png` includes an expandable accordion titled "About this conversation", and `privacy-data.png` lists "Conversations" under "What Seka saves". However, `docs/01-product-requirements.md` states: *"Show conversation context only if it was actually retained."*  
   *Open Decision:* In Phase 1 Step 5 (`docs/07-data-contracts.md` and `docs/06-technical-architecture.md`), determine whether raw multi-turn conversation messages are permanently persisted alongside the confirmed check-in record in the database, or if only the synthesized summary and structured fields are saved with transcripts discarded upon confirmation. For MVP acceptance testing (AC-065), the UI must display transcripts only if stored, and clearly state that transcripts were not retained if that policy is selected.
