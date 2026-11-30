# SEKA — Product Requirements Specification

**Document Version:** 1.1.0  
**Phase:** 1 (Product Specifications)  
**Status:** Approved for Implementation Planning  
**Target:** Hackathon MVP  

---

## 1. Product Overview

- **Product Name:** SEKA
- **Category:** Voice-first daily wellbeing companion.
- **Product Definition:**  
  SEKA helps women record their everyday wellbeing experiences through natural voice or text conversations. It converts these unstructured conversations into structured, editable, user-confirmed wellbeing notes and maintains an accessible history of confirmed check-ins that provides context for future conversations.

---

## 2. Problem Statement

Women who want to understand and maintain a record of their daily wellbeing frequently struggle to sustain consistent tracking habits because conventional health-tracking applications rely heavily on repetitive, fragmented manual form-filling.

To document a single day, users are often asked to navigate multiple sub-menus and tap through separate input fields for sleep duration, energy level, meal quality, mood rating, and physical discomfort. This turns daily tracking into a chore.

SEKA eliminates this manual interaction friction by allowing users to speak or write naturally about their day, converting colloquial language into structured records while keeping the user in full control of what gets saved.

---

## 3. Target Users

### 3.1 Primary Audience
- **Demographic:** Women aged approximately 18–30.
- **Geographic & Cultural Context:** Indian users, spanning both urban metro areas and Tier 2 / Tier 3 towns.
- **Health & Lifestyle Context:** Women experiencing irregular periods, hormonal fluctuations, or PCOS-related wellbeing concerns seeking low-friction tracking.
- **Behavioral Preferences:** Users who prefer natural, empathetic conversation over rigid questionnaires or multi-field forms.
- **Language Habits:** Users who communicate in English, regional Indian languages, or mixed-language phrasing (e.g., code-switching like Hinglish) where supported.

*Note:* This target profile defines the core product tone, conversational empathy, and accessibility needs. It is an intentional design focus, not a restriction that bars other users from using the application.

---

## 4. Value Proposition & Boundaries

### 4.1 Value Proposition
> *"SEKA turns a short conversation in your own words into useful, structured wellbeing notes."*

### 4.2 Core Differentiators
1. **Voice-First Daily Check-Ins:** Speak naturally instead of tapping through dozens of form inputs.
2. **Text Always Available:** Text input is a co-equal, fully supported mode available at all times.
3. **Flexible Communication:** Understands colloquial, casual, and mixed-language expressions where speech-to-text / LLM support is active.
4. **Focused Contextual Follow-Up:** Limited strictly to at most one gentle follow-up question per check-in session to maintain a lightweight, focused experience.
5. **Automated Structured Extraction:** Automatically extracts key wellbeing indicators without rigid user input structures.
6. **Strict Lifecycle Separation:** Complete decoupling between finishing a conversation, generating a pending recap, reviewing data, and permanent saving.
7. **Confirmed-Only Continuity:** Only previously *confirmed* check-ins are used as historical context in future conversations.

### 4.3 Explicit Product Boundaries (What SEKA Is NOT)
- **NOT an Unrestricted Chatbot:** SEKA is a focused, task-oriented wellbeing check-in companion. It does not engage in general open-domain chit-chat or generic assistant tasks.
- **NOT a Medical Diagnostic Tool:** SEKA does not diagnose PCOS, endocrine disorders, mental health conditions, or any medical condition.
- **NOT a Treatment or Prescriptive Engine:** SEKA never prescribes medications, supplements, or medical therapies.
- **NOT a Conventional Period Calendar / Cycle Predictor:** It does not calculate ovulation dates, fertile windows, or next-period estimates.
- **NOT a Questionnaire Form:** It does not force users down rigid multi-step survey paths.
- **NOT an Account/Profile Management System:** No user registration, authentication, login screens, or profile configuration.

---

## 5. Primary User Journey & State Lifecycle

### 5.1 The Four Distinct Lifecycle Stages
To guarantee user agency and prevent erroneous data persistence, the system strictly enforces four distinct stages:

```
┌─────────────────────────────────┐
│ 1. Conversation Completion      │ User actively converses, then explicitly taps "Finish check-in"
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ 2. Pending Recap Generation     │ System synthesizes draft with status "Needs review" (NOT saved)
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ 3. User Review                  │ User reviews, edits, or deletes extracted field values
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ 4. Explicit Confirmation & Save │ User explicitly taps "Confirm & Save" -> committed to permanent history
└─────────────────────────────────┘
```

### 5.2 Step-by-Step Flow

1. **Open Home:** User opens the application on the Home screen.
2. **Initiate:** User selects `"Talk to Seka"`.
3. **Enter Conversation:** User enters the Conversation screen.
4. **Input Wellbeing Experience:** User speaks via microphone or types via the persistent text input.
5. **Speech Processing:** Where browser speech recognition is supported and permitted, spoken audio is converted to visible text. Text input remains available throughout.
6. **Contextual Processing:** SEKA processes the message and responds contextually.
7. **Single Follow-up Question:** SEKA may ask **at most one** relevant contextual follow-up question during the session (e.g., clarifying fatigue if poor sleep was mentioned).
8. **Explicit Conversation Completion:** The user can end the check-in at any time by explicitly tapping `"Finish check-in"`.
   - *Invariant:* The system must never auto-finish a conversation based on silence, timers, or AI inference.
9. **Pending Recap Generation:** The conversation ends, and SEKA synthesizes a structured wellbeing recap.
10. **Navigate to Review:** The user is transitioned to the `"Your Check-ins"` screen.
11. **Display Pending Recap:** The generated recap is displayed at the top with a prominent `"Needs review"` status badge. It is **not** yet saved to history.
12. **User Review & Editing:** The user inspects the extracted fields (Sleep, Energy, Meals, Mood, Discomfort) and can modify, correct, or delete any value.
13. **Explicit Confirmation & Save:** The user taps `"Confirm & Save"`.
14. **Permanent Persistence:** The record is permanently saved and moves into historical check-in storage.
15. **Historical Context Availability:** The newly confirmed check-in becomes eligible to provide context for future check-in conversations.

---

## 6. Screen-Level Product Requirements

SEKA consists of five core screens based on the approved design references:

### Screen 1: Home
- **Welcoming Greeting:** Empathic greeting appropriate to the time of day.
- **Primary Action (CTA):** Prominent `"Talk to Seka"` button to initiate a new check-in.
- **Latest Confirmed Check-in:** Displays a summary card of the most recent confirmed check-in (date, summary, extracted highlights).
  - *Rule:* Only displays records that have undergone explicit user confirmation.
- **Navigation Links:** Direct access to:
  - Check-in history (`Your Check-ins`).
  - Privacy and data management (`Privacy & Data`).
- **Empty State:** When no confirmed check-ins exist, shows an empty state encouraging the user to complete their first conversation.
- **No Profile/Account UI:** No login widgets, avatar editors, or account management controls.

### Screen 2: Conversation
- **Message Feed:** Chronological display of user and assistant messages.
- **Voice Input (Optional / Conditional):**
  - Microphone toggle for speech input.
  - Browser speech recognition depends entirely on client browser support and microphone permissions.
  - *No Offline Voice Claim:* The application must never claim that speech recognition operates offline or locally.
  - Clear visual indicators for microphone status: `Idle`, `Listening`, `Processing`, or `Unsupported / Permission Denied`.
- **Text Input (Always Available):** A persistent text input field and send button must always be accessible, even when voice is enabled or active.
- **Focused Conversation Boundaries:**
  - AI responses must be concise, supportive, and strictly focused on daily wellbeing.
  - SEKA may ask **at most one** relevant follow-up question per check-in session.
- **Zero-Key & Demo Mode Behavior:**
  - When live AI credentials (e.g., API keys) are not configured, the system must run deterministic mock conversation and extraction behaviors.
  - Demo/Mock mode must be visually distinguishable from live AI mode (e.g., a subtle `Demo Mode` indicator banner or chip) so evaluators clearly understand system state.
- **Explicit Finish Action:**
  - Persistent, accessible `"Finish check-in"` action button.
  - The user can finish the conversation at any moment (they do not need to wait for a follow-up or provide answers to every question).
  - Tapping `"Finish check-in"` concludes the conversation and triggers pending recap generation. It does **not** commit data to persistent storage.
- **Text-to-Speech (Optional):** Optional audio playback of assistant responses where supported.

### Screen 3: Your Check-ins (Review & History)
- **Pending Recap Section:**
  - Prominently showcases the newly generated check-in awaiting confirmation.
  - Marked with an explicit `"Needs review"` status badge.
  - Displays extracted wellbeing fields (Sleep, Energy, Meals, Mood, Physical Discomfort).
  - Allows inline editing, value adjustments, or removal of incorrectly extracted items.
- **Explicit Confirmation CTA:**
  - `"Confirm & Save"` button to commit the review into permanent storage.
- **Draft Preservation:**
  - If the user leaves the screen before tapping `"Confirm & Save"`, the pending draft is preserved in session memory so they can return and finalize it.
- **Confirmed History Section:**
  - Displayed directly below the pending section.
  - Reverse chronological list of previously confirmed check-ins.
  - Tapping a past record opens the Previous Check-in Detail screen.

### Screen 4: Previous Check-in Detail
- **Detailed Inspection:** Full view of a selected confirmed check-in.
- **Metadata & Fields:** Displays date, time, overall summary, and structured field details.
- **Explicit Editing:** Allows users to modify existing records with an explicit `"Save Changes"` action.
- **Conversation Transcript Boundary:**
  - Associated conversational transcripts are displayed *only* if transcripts were retained and stored during that session.
  - If transcripts were not retained, the screen displays only the confirmed structured fields and summary.

### Screen 5: Privacy & Data
- **Storage Transparency:**
  - Explicitly states what information is saved locally (confirmed check-in notes, timestamps, extracted fields).
  - Clearly explains whether external AI or speech recognition services were used to process the conversation.
  - *No False Claims:* Does not claim local-only or offline processing unless technically verified and implemented.
- **External Provider Boundaries:**
  - Accurately informs the user that clearing local data removes records stored by SEKA on the device, but cannot guarantee deletion of data handled by third-party API providers unless an explicit deletion API is verified and integrated.
- **Data Erasure:**
  - Provides a prominent `"Clear all saved data"` action.
  - Requires explicit confirmation via a modal/dialog before wiping records.
  - Clears all confirmed check-ins and pending drafts from local storage.

---

## 7. Wellbeing Information & Context Management

### 7.1 Extraction Dimensions
SEKA extracts information strictly across five defined dimensions:

1. **Sleep:** Duration, quality, disturbances, or insomnia.
2. **Energy:** Vitality, fatigue, exhaustion, sluggishness.
3. **Meals:** Appetite, regular meals, missed food, cravings.
4. **Mood:** Emotional state, stress, anxiety, calm.
5. **Physical Discomfort:** Pain, cramps, bloating, headaches, body ache.

### 7.2 Strict Non-Inference Rules
The extraction engine must categorize every dimension into one of three states:
1. **Explicitly Mentioned:** Stated directly by the user or affirmed during follow-up.
2. **Requires Clarification:** Vaguely hinted at or ambiguous.
3. **Not Mentioned:** Absent from dialogue.

> **Absolute Invariant:** If a field is `Not mentioned`, it must remain blank or explicitly marked as `Not mentioned`. The system must **never** infer default values, assume "normal" health, or interpret an unmentioned field as a negative finding (e.g., absence of mentioning cramps does NOT mean "no cramps").

### 7.3 Historical Context Rules
To preserve privacy and prevent hallucinated memory loops:
1. **Confirmed Records Only:** Only previously confirmed check-ins may be supplied as historical context to future conversations.
2. **No Unconfirmed Leakage:** Pending, abandoned, cancelled, or unconfirmed conversations must **never** be injected into historical context or memory.
3. **Factual Grounding:** Historical memory injected into prompts must consist solely of confirmed summaries and fields, never inferred data.

---

## 8. Privacy, Safety, and Clinical Boundaries

1. **No Medical Diagnosis:** SEKA will not diagnose PCOS, endometriosis, hormonal disorders, or any clinical condition.
2. **No Treatment / Prescriptions:** SEKA will never advise medication names, hormonal supplements, dosages, or clinical treatments.
3. **No Fabricated Records:** The system must never synthesize or fabricate entries that the user did not express.
4. **Mandatory User Confirmation:** No data is committed to history without explicit user review and confirmation.
5. **Accurate Architecture Disclosures:** The app must never claim local-only or offline processing without technical implementation evidence.
6. **Third-Party Service Boundaries:** Disclosures must clarify that deleting data in SEKA purges local application storage and does not claim to alter third-party provider logs.
7. **Synthetic Demo Data:** All sample profiles, initial demonstrations, and test suites must use purely synthetic user information.

---

## 9. MVP Scope Matrix

### 9.1 In Scope
- **5 Approved Screens:** Home, Conversation, Your Check-ins, Previous Check-in Detail, Privacy & Data.
- **Multimodal Interaction:** Text input always available; browser microphone input conditional on browser support and user permissions.
- **Zero-Key / Offline Demo Mode:** Built-in deterministic mock conversation and extraction enabling full primary journey demonstration without paid API keys, with distinguishable demo UI indicators.
- **Focused Check-in Boundaries:** Empathetic dialogue limited to daily wellbeing with at most one contextual follow-up question.
- **User-Directed Finish:** User can tap `"Finish check-in"` at any time.
- **Four-Stage State Machine:** Conversation completion $\to$ Pending recap generation $\to$ User review $\to$ Explicit confirmation and permanent saving.
- **Historical Continuity:** Injection of past confirmed check-in summaries into new conversation prompts.
- **Local Data Management:** Local persistence of confirmed records and explicit full-data deletion flow.

### 9.2 Out of Scope
- **No Authentication or Profiles:** No user registration, passwords, OAuth, multi-factor authentication, or profile management.
- **No Cycle Calculators:** No period calendar, ovulation predictions, or cycle estimation algorithms.
- **No Clinical Diagnostics:** No risk calculators, clinical questionnaires, or medical advice.
- **No Prescriptions or Interventions:** No diet plans, medical prescriptions, or therapy recommendations.
- **No Doctor Reports / Export:** No PDF generation or EHR integration.
- **No Push Notifications:** No scheduled reminders, alarms, or background notifications.
- **No Complex Analytics:** No correlation engines, charts, or longitudinal health graphing.
- **No Social Features:** No community forums, sharing, or peer feeds.

---

## 10. Product & Engineering Constraints

- **Hackathon MVP Priority:** Complete, robust, and demonstrable primary user journey with high visual consistency matching the approved Stitch designs.
- **Zero-Key Bootstrapping:** The application must boot cleanly and be fully demonstrable out-of-the-box (e.g., via `docker-compose up`) without mandatory paid API keys.
- **Distinguishable Demo Mode:** When running in mock/zero-key mode, a clear visual indicator distinguishes deterministic mock behavior from live AI services.
- **Single-Device / Single-User Scope:** Operates locally on a single device/browser instance without user account barriers.
- **Resilient Degradation:** Text input is guaranteed; voice recognition gracefully falls back if unsupported or denied without blocking the user journey.
