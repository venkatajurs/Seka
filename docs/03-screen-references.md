# SEKA — Screen Reference Documentation

**Document Version:** 1.1.0  
**Phase:** 1 (Product Specifications)  
**Status:** Visual & Interaction Baseline  
**Reference Assets:** `design/` (`home.png`, `conversation.png`, `check-ins.png`, `check-in-detail.png`, `privacy-data.png`)  
**Product Specification:** `docs/01-product-requirements.md` (v1.1.0)  
**Acceptance Criteria:** `docs/02-acceptance-criteria.md` (v1.1.0)  

---

## 1. Overview and Design Principles

This document specifies the exact layout, visual components, interaction states, and navigation flows for the five approved SEKA screens based on the reference mockups in `design/`. It serves as the visual and interaction contract for implementation.

### Global Design Principles
- **Editorial Empathy:** Soft, welcoming color palette featuring warm cream page backgrounds, clean off-white card surfaces, charcoal typography, and the approved coral accent (`#FF5757`) for primary interactive actions.
- **Warm Typography:** Elegant serif styling for main headings ("Good morning", "Today's check-in", "Privacy & Data") paired with legible, friendly sans-serif for interactive controls, conversational bubbles, and structured metadata.
- **Voice-First with Guaranteed Text Fallback:** Centered around effortless spoken interaction, while maintaining persistent, unhindered text input.
- **Strict User Agency:** Clear visual separation between conversation completion, uncommitted pending review ("Needs review" badge), and permanent confirmation ("Confirm & Save").

---

## 2. Screen Specifications

---

### Screen 1: Home

- **Reference Asset:** `design/home.png` (250 × 586 px)
- **Route:** `/`

```
┌──────────────────────────────────────────┐
│  (o) seka                            [🔒]│
│                                          │
│  Good morning, Ananya                    │
│  Take a minute. Tell me how              │
│  you're feeling.                         │
│                                          │
│                   ┌─────┐                │
│                (( │  🎤 │ ))             │
│                   └─────┘                │
│                Talk to Seka              │
│      Speak naturally in English, Hindi,  │
│                  or any mix              │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ Last check-in    Yesterday, 9:15 PM│  │
│  │ Felt calmer after an evening walk; │  │
│  │ slept a little earlier.            │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ [🕐] Past check-ins              > │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

#### 1. Screen Purpose
Acts as the central entry point and daily anchor. Welcomes the user, provides immediate one-tap access to begin a check-in conversation, displays the most recent confirmed wellbeing summary, and provides direct access to historical records and privacy controls.

#### 2. Layout & Visual Hierarchy
1. **Header Bar:** Brand mark (`seka` with logo dot glyph) aligned left; Privacy & Data lock icon button aligned right.
2. **Greeting Section:** Warm personalized greeting ("Good morning, Ananya") in serif, followed by an empathetic prompt ("Take a minute. Tell me how you're feeling.").
   - *Sample Content Note:* "Ananya" represents sample persona content from the Stitch mockup. When a user name is unavailable, the interface defaults gracefully to a generic greeting fallback (e.g., "Good morning", "Good afternoon", or "Good evening").
3. **Primary Action Area:** Prominently centered circular coral microphone button enclosed by translucent pulse rings, with primary label "Talk to Seka" and sub-caption "Speak naturally in English, Hindi, or any mix".
4. **Latest Check-in Card:** Soft white rounded card displaying timestamp and narrative summary of the last confirmed record.
5. **History Shortcut Button:** Rounded pill button linking to historical check-ins.

#### 3. UI Components & Elements
- **Brand Mark:** Terracotta circular logo icon with lowercase serif text `seka`.
- **Privacy Lock Button:** Circular/rounded button container with dark lock icon (links to Privacy & Data).
- **Greeting Typography:** Display serif header; subtitle in neutral charcoal.
- **Microphone CTA Button:** Large circular button in approved coral (`#FF5757`), white microphone icon, with semi-transparent outer pulse halo.
- **Primary Labels:** Bold sans-serif "Talk to Seka"; secondary guidance caption in neutral gray.
- **Last Check-in Card:** 
  - Header: Left-aligned label "Last check-in" in muted brown/gray; right-aligned timestamp "Yesterday, 9:15 PM" in small sans-serif.
  - Body: Summary narrative ("Felt calmer after an evening walk; slept a little earlier.").
- **Past Check-ins Pill Button:** White card surface, clock/history icon on the left, label "Past check-ins", right navigation chevron `>`.

#### 4. Interactions
- **Tap Microphone CTA / "Talk to Seka":** Navigates immediately to `/conversation`.
- **Tap Privacy Lock Icon:** Navigates directly to `/privacy`.
- **Tap "Past check-ins" Pill:** Navigates directly to `/check-ins`.
- **Tap "Last check-in" Card:** Navigates to `/check-ins/:id` for the corresponding confirmed check-in.

#### 5. States
- **Populated State (Design Default):** Displays greeting, active mic button, latest confirmed summary card, and "Past check-ins" button.
- **Empty State (First-time user / Post data purge):** When zero confirmed records exist:
  - "Last check-in" card is replaced with a welcoming empty card: *"No check-ins yet. Take a moment to talk to Seka and start your wellbeing journey."*
  - "Past check-ins" button remains accessible (navigates to empty `/check-ins` feed).

#### 6. Navigation
- **Incoming:** Initial application entry; back navigation from `/conversation`, `/check-ins`, or `/privacy`.
- **Outgoing:**
  - $\to$ `/conversation` via "Talk to Seka".
  - $\to$ `/check-ins` via "Past check-ins".
  - $\to$ `/privacy` via top-right lock icon.
  - $\to$ `/check-ins/:id` via "Last check-in" card.

#### 7. Responsive Behaviour
- Content is centered in a single-column layout.
- Vertical spacing breathes smoothly across compact and tall mobile viewports (360px–430px wide). No horizontal scrolling.

---

### Screen 2: Conversation

- **Reference Asset:** `design/conversation.png` (256 × 591 px)
- **Route:** `/conversation`

```
┌──────────────────────────────────────────┐
│  [<]             (o) seka[Finish check-in│
│             Your daily check-in          │
│                                          │
│  Seka                                    │
│  Hey Ananya! How has your day been?      │
│                                          │
│              ┌────────────────────────┐  │
│              │ You                    │  │
│              │ Actually, chaala tired │  │
│              │ ga unna. Yesterday     │  │
│              │ proper sleep kuda ledu.│  │
│              └────────────────────────┘  │
│  Seka                                    │
│  Oh, sounds like you haven't been        │
│  getting enough rest. Did you manage     │
│  to eat properly today?                  │
│  ┌───────────┐                           │
│  │ [🔊] Listen│                           │
│  └───────────┘                           │
│                                          │
│                   ┌─────┐                │
│                (( │  🎤 │ ))             │
│                   └─────┘                │
│       I'm listening whenever you're ready│
│              Tap to start speaking       │
│                                          │
│  ┌───────────────────────────────────┬─┐ │
│  │ Or type how you're feeling...     │>│ │
│  └───────────────────────────────────┴─┘ │
└──────────────────────────────────────────┘
```

#### 1. Screen Purpose
Provides the conversational environment for voice or text daily check-ins. Supports spoken English, regional dialects, or code-switched phrases (e.g. Telugu/Hindi mix), generates empathetic responses, limits follow-ups to at most one, and allows the user to explicitly conclude the check-in at any time.

#### 2. Layout & Visual Hierarchy
1. **Header Bar:** Left back arrow button; centered `seka` logo with title "Your daily check-in"; right action button labeled "Finish check-in" (preserving the right-header action slot from `conversation.png`).
2. **Conversation Message Feed:** Scrollable vertical stream showing alternating turns:
   - Seka messages: Left-aligned text with coral "Seka" label; optional "Listen" TTS pill.
   - User messages: Right-aligned white rounded bubble with muted "You" label.
3. **Voice Recording Zone:** Centered coral microphone button with ambient pulse rings, accompanied by dynamic voice status text.
4. **Persistent Text Input Bar:** Anchored at the bottom with text placeholder and submit send arrow.

#### 3. UI Components & Elements
- **Back Navigation Button:** Circular soft-tinted button with left chevron `<`.
- **Finish Action ("Finish check-in"):** Header action button aligned top right. Initiates conversation completion and triggers recap generation.
- **Conversation Bubbles:**
  - *Seka Turn:* Plain text on cream surface, preceded by small coral name "Seka". Contains optional "Listen" pill (speaker icon + label).
  - *User Turn:* White rounded rectangle card with shadow, preceded by muted name "You".
- **Microphone Control:** Large circular coral button (`#FF5757`) with white mic icon.
- **Status Indicator Typography:** Bold status (e.g. "I'm listening whenever you're ready."); sub-label "Tap to start speaking".
- **Text Input Field:** White rounded capsule/bar with placeholder "Or type how you're feeling..." and right-pointing terracotta arrow send icon `>`.
- **Demo Mode Badge:** Non-intrusive status tag indicating deterministic mock mode when API keys are absent.

#### 4. Interactions
- **Tap Microphone Button:**
  - When idle: Activates microphone, enters `Listening` state (pulsing ring). Recognised speech populates the editable text input field for review prior to sending.
  - When listening: Tapping mic stops recording; recognized text remains in input box for user review and editing.
- **Type in Input Field:** User enters text via keyboard; text input remains fully functional even when mic is inactive or denied.
- **Tap Send Arrow:** Submits message from input bar to conversation feed, clears input, and requests assistant response.
- **Tap "Listen" Pill:** Plays Text-to-Speech audio of Seka's message where supported.
- **Tap "Finish check-in":** Halts dialogue input, triggers pending recap extraction, and navigates to `/check-ins`.
- **Tap Back Arrow (Unfinished Conversation Preservation):**
  - Tapping the back arrow `<` returns the user to Home (`/`) while **preserving the active unfinished conversation in session state**. The conversation is NOT discarded simply because the user navigated away.
  - If the user explicitly initiates a discard action (e.g., clicking "Start over" or "Discard check-in"), the application displays a confirmation dialog explaining the consequence ("Your active check-in conversation will be cleared") and requests confirmation before wiping the active draft.

#### 5. States
- **Idle / Ready (Design Default):** Voice status reads "I'm listening whenever you're ready. Tap to start speaking".
- **Listening:** Pulsing coral outer ring; real-time visual speech feedback.
- **Processing / Thinking:** Mic button dims or displays subtle spinner; text indicates "Understanding what you shared...".
- **Microphone Denied / Unsupported:** Toast notification informs user: *"Microphone access denied. You can continue typing below."* Mic button displays disabled/crossed-mic state.
- **Configured Live Provider Failure:** If live AI fails during chat, displays an in-feed error message with a "Retry" button. Does NOT silently swap to mock responses.
- **Empty Conversation Finish State:** If user taps "Finish check-in" without providing meaningful wellbeing information:
  - System does NOT generate a 5-empty-field pending recap or save a blank record.
  - System does NOT fabricate health details.
  - User is presented with an informative message explaining there is nothing to save, with options to return to the conversation or start again.

#### 6. Navigation
- **Incoming:** From Home (`/`) via "Talk to Seka".
- **Outgoing:**
  - $\to$ `/check-ins` upon tapping "Finish check-in".
  - $\to$ `/` upon tapping back arrow (session preserved in background).

#### 7. Responsive Behaviour
- Message feed auto-scrolls to the bottom upon each new message.
- When on-screen virtual keyboard opens, the input bar docks above the keyboard, preserving message visibility.

---

### Screen 3: Your Check-ins

- **Reference Asset:** `design/check-ins.png` (259 × 642 px)
- **Route:** `/check-ins`

```
┌──────────────────────────────────────────┐
│  [<]             (o) seka                │
│               Your check-ins             │
│                                          │
│  Today's check-in       [Needs review]   │
│  Here's what I understood from our       │
│  conversation.                           │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ (🌙) Sleep                       ✏️│  │
│  │      Didn't sleep well last night. │  │
│  │ ────────────────────────────────── │  │
│  │ (⚡) Energy                      ✏️│  │
│  │      Feeling tired.                │  │
│  │ ────────────────────────────────── │  │
│  │ (🍴) Meals                       ✏️│  │
│  │      Skipped breakfast. Had rice   │  │
│  │      and dal for lunch.            │  │
│  │ ────────────────────────────────── │  │
│  │ (🙂) Mood                        ✏️│  │
│  │      Not mentioned.                │  │
│  │ ────────────────────────────────── │  │
│  │ (🧘) Discomfort                  ✏️│  │
│  │      Not mentioned.                │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │           Confirm & Save           │  │
│  └────────────────────────────────────┘  │
│       Your check-in will be saved        │
│                privately.                │
│                                          │
│  Previous check-ins                      │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ Yesterday 9:15 PM                > │  │
│  │ Felt calmer after an evening walk  │  │
│  │ and slept a little earlier.        │  │
│  └────────────────────────────────────┘  │
│  ┌────────────────────────────────────┐  │
│  │ 25 November 8:40 PM              > │  │
│  │ Mentioned low energy and irregular │  │
│  │ sleep.                             │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

#### 1. Screen Purpose
Acts as the review desk and history archive. Houses the unconfirmed pending recap with a prominent `"Needs review"` badge, allowing users to edit or clear extracted dimensions before committing them to history via `"Confirm & Save"`. Below, it displays all previously confirmed records.

#### 2. Layout & Visual Hierarchy
1. **Header Bar:** Left back button; centered `seka` logo with title "Your check-ins".
2. **Review Section ("Today's check-in"):**
   - Title in serif; right-aligned peach/coral pill badge `"Needs review"`.
   - Explanatory subtext: "Here's what I understood from our conversation."
   - 5-field structured extraction card with dividing borders and edit icons.
   - Primary full-width coral CTA: `"Confirm & Save"`.
   - Privacy reassurance caption: "Your check-in will be saved privately."
3. **History Section ("Previous check-ins"):**
   - Section heading in serif.
   - Chronological list of confirmed check-in cards (date, time, summary, chevron).

#### 3. UI Components & Elements
- **Back Navigation Button:** Circular soft button `<`.
- **"Needs review" Badge:** Rounded rectangular chip with alert/bullet icon and text in coral/terracotta.
- **Extracted Fields Container:** White card with rounded corners and hairline dividers. Contains five distinct rows:
  - `Sleep`: Moon icon (`🌙`), label, extracted value, pencil edit icon (`✏️`).
  - `Energy`: Lightning icon (`⚡`), label, extracted value, pencil icon.
  - `Meals`: Fork & knife icon (`🍴`), label, extracted value, pencil icon.
  - `Mood`: Smile icon (`🙂`), label, extracted value (or italicized *"Not mentioned."*), pencil icon.
  - `Discomfort`: Body/figure icon (`🧘`), label, extracted value (or italicized *"Not mentioned."*), pencil icon.
- **Confirm & Save CTA:** Large coral button (`#FF5757`), white bold text, full card width.
- **Previous Check-in Cards:** White rounded cards featuring:
  - Header: Bold relative date ("Yesterday") + small gray time ("9:15 PM") + right chevron `>`.
  - Body: 1–2 line summary of the confirmed entry.

#### 4. Interactions
- **Tap Pencil Edit Icon (on any dimension):** Converts row into an inline input/modal allowing editing of extracted text or clearing to *"Not mentioned."*.
- **Tap "Confirm & Save":** Transitions record from pending to confirmed, commits to permanent application storage, removes the "Needs review" card, and inserts record at top of "Previous check-ins".
- **Tap Any Previous Check-in Card:** Navigates to `/check-ins/:id` to inspect the selected entry.
- **Tap Back Arrow:** Navigates back to Home (`/`).

#### 5. States
- **Pending Review Active (Design Default):** Displays "Today's check-in" card, "Needs review" badge, and "Confirm & Save" button above history.
- **No Pending Review:** When no active unconfirmed recap exists (e.g. entering from Home's "Past check-ins"), the top "Today's check-in" review block is hidden; only "Previous check-ins" is displayed.
- **Empty History State:** If zero past confirmed check-ins exist, "Previous check-ins" displays an encouraging empty message.
- **Empty Conversation Finish State:** If user finished conversation without meaningful content, displays notice: *"No wellbeing details were shared. Return to conversation to talk with Seka."* with a return button.

#### 6. Navigation
- **Incoming:**
  - From `/conversation` upon tapping "Finish check-in" (with pending recap active).
  - From Home (`/`) upon tapping "Past check-ins".
  - From Privacy & Data (`/privacy`) upon tapping "Manage my check-ins".
- **Outgoing:**
  - $\to$ `/check-ins/:id` upon selecting any history card.
  - $\to$ `/` upon tapping header back arrow.

#### 7. Responsive Behaviour
- Vertical scrolling accommodates lengthy history lists while keeping the pending review card pinned at the top until confirmed.

---

### Screen 4: Previous Check-in Detail

- **Reference Asset:** `design/check-in-detail.png` (262 × 607 px)
- **Route:** `/check-ins/:id`

```
┌──────────────────────────────────────────┐
│  [<]             (o) seka                │
│               Check-in details           │
│                                          │
│  Wednesday, 25 November                  │
│  Check-in • 9:15 PM                      │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ You mentioned feeling calmer after │  │
│  │ an evening walk and getting to bed │  │
│  │ a little earlier.                  │  │
│  └────────────────────────────────────┘  │
│                                          │
│  What you shared         ✏️ Edit details │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ (🌙) Sleep                         │  │
│  │      Slept earlier than usual.     │  │
│  │ ────────────────────────────────── │  │
│  │ (⚡) Energy                        │  │
│  │      Not mentioned.                │  │
│  │ ────────────────────────────────── │  │
│  │ (🍴) Meals                         │  │
│  │      Not mentioned.                │  │
│  │ ────────────────────────────────── │  │
│  │ (🙂) Mood                          │  │
│  │      Felt calmer.                  │  │
│  │ ────────────────────────────────── │  │
│  │ (🧘) Discomfort                    │  │
│  │      Not mentioned.                │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ About this conversation          v │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │          Back to check-ins         │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

#### 1. Screen Purpose
Provides a detailed, non-judgmental retrospective view of a specific confirmed check-in. Displays complete formatted date, timestamp, qualitative narrative summary, full 5-dimension breakdown, conversation context (if retained), and explicit controls for editing details.

#### 2. Layout & Visual Hierarchy
1. **Header Bar:** Back arrow `<`; centered `seka` logo with title "Check-in details".
2. **Date Header:** Prominent serif date (e.g. "Wednesday, 25 November") with subtext "Check-in • 9:15 PM".
3. **Narrative Summary Card:** White card with rounded corners presenting the overall synthesis of the day.
4. **"What you shared" Section:**
   - Section header in serif on the left; "Edit details" link with pencil icon on the right.
   - Structured 5-dimension list card matching the standard icons.
5. **Context Accordion:** Collapsible card "About this conversation" with chevron toggle.
6. **Bottom Action Button:** Secondary white pill button "Back to check-ins".

#### 3. UI Components & Elements
- **Back Navigation Button:** Circular soft button `<`.
- **Date & Time Typography:** Large editorial serif date header; subtitle in charcoal/gray.
- **Narrative Card:** Soft white rounded card with charcoal text.
- **"Edit details" Action:** Terracotta pencil icon and text link aligned right of "What you shared".
- **Structured Fields List:** Identical five icons and labels as Screen 3 (`Sleep`, `Energy`, `Meals`, `Mood`, `Discomfort`), displaying recorded values or italicized *"Not mentioned."*.
- **"About this conversation" Accordion:** Expandable card container with down chevron `v`. Displays conversational turns *only if transcripts are retained*.
- **"Back to check-ins" Button:** Full-width white rounded pill button with dark text.

#### 4. Interactions
- **Tap "Edit details":**
  - Converts structured fields into editable inputs.
  - Renders explicit **"Save changes"** button (commits updates to permanent storage) and **"Cancel"** button (discards unsaved modifications and restores original stored record).
  - *Hard Rule:* Edits are **never** persisted automatically without explicit user confirmation.
- **Tap "About this conversation":** Expands/collapses the accordion to inspect conversation turns if retained.
- **Tap "Back to check-ins" or Header Back Button:** Navigates back to `/check-ins`.

#### 5. States
- **Standard Populated View (Design Default):** Complete summary, populated fields, and collapsible context.
- **Edit Mode Active:** Input fields active with explicit "Save changes" and "Cancel" buttons.
- **Transcript Retention Notice (Unresolved Policy Handling):**
  - If full conversation transcripts are not retained under the privacy policy, the accordion displays: *"Conversation transcripts are not retained under current privacy settings. Only your confirmed wellbeing notes are stored."* It does not imply that transcripts are available when they are not stored.

#### 6. Navigation
- **Incoming:** From `/check-ins` or Home (`/`) by tapping a check-in card.
- **Outgoing:** Back to `/check-ins`.

#### 7. Responsive Behaviour
- Accordion smoothly expands without causing layout shifts or overlapping the bottom action button.

---

### Screen 5: Privacy & Data

- **Reference Asset:** `design/privacy-data.png` (258 × 697 px)
- **Route:** `/privacy`

```
┌──────────────────────────────────────────┐
│  [X]             (o) seka                │
│                                          │
│  Privacy & Data                          │
│  Your wellbeing conversations deserve    │
│  care.                                   │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ [🔒] What Seka saves               │  │
│  │ Your confirmed check-ins help Seka │  │
│  │ remember your wellbeing patterns   │  │
│  │ over time.                         │  │
│  │                                    │  │
│  │ Conversations                      │  │
│  │ Used to understand what you share  │  │
│  │ during a check-in.                 │  │
│  │                                    │  │
│  │ Wellbeing notes                    │  │
│  │ Structured details such as sleep,  │  │
│  │ energy, meals, and mood.           │  │
│  │                                    │  │
│  │ Check-in history                   │  │
│  │ Your saved check-ins, available for│  │
│  │ future conversations.              │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ [〰️] How Seka understands you       │  │
│  │ Seka uses speech recognition and AI│  │
│  │ to understand your words and       │  │
│  │ organise your check-in.            │  │
│  │                                    │  │
│  │ ┌────────────────────────────────┐ │  │
│  │ │ Depending on the services      │ │  │
│  │ │ enabled, parts of your         │ │  │
│  │ │ conversation may be processed  │ │  │
│  │ │ by external AI or speech       │ │  │
│  │ │ services.                      │ │  │
│  │ └────────────────────────────────┘ │  │
│  └────────────────────────────────────┘  │
│                                          │
│  You're in control                       │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ [🕐] Manage my check-ins         > │  │
│  │      Review or edit your saved     │  │
│  │      wellbeing notes.              │  │
│  └────────────────────────────────────┘  │
│  ┌────────────────────────────────────┐  │
│  │ [🗑️] Clear all my data           > │  │
│  │      Permanently delete your saved │  │
│  │      check-ins.                    │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

#### 1. Screen Purpose
Provides complete transparency and user ownership over personal data. Clearly explains what information is stored, discloses external speech/AI processing, links to check-in management, and provides an irreversible full-data wipe.

#### 2. Layout & Visual Hierarchy
1. **Header Bar:** Left dismiss button `X`; centered brand logo `seka`.
2. **Title Section:** Editorial serif heading "Privacy & Data" with empathetic sub-caption "Your wellbeing conversations deserve care."
3. **"What Seka saves" Card:** Lock icon badge, general overview, and three explicit item breakdowns:
   - *Conversations* (Used to understand what you share during a check-in; note that full transcript retention is subject to architecture policy)
   - *Wellbeing notes* (Structured details such as sleep, energy, meals, mood, discomfort)
   - *Check-in history* (Confirmed check-ins available for future conversations)
4. **"How Seka understands you" Card:** Waveform icon badge, speech/AI explanation, and an enclosed informational disclosure box.
5. **"You're in control" Section:**
   - Section header in serif.
   - Action Card 1: "Manage my check-ins" with clock icon.
   - Action Card 2: "Clear all my data" with red trash can icon.

#### 3. UI Components & Elements
- **Dismiss Button:** Circular soft-tinted button with close icon `X`.
- **Informational Disclosures:**
  - White card containers with generous inner padding.
  - Distinct iconography: Pink rounded badge with lock icon; soft beige badge with audio waveform icon.
  - Notice Box: Muted cream container with border, housing third-party service disclosure.
- **Management Action Cards:**
  - *Manage Card:* History icon, bold title "Manage my check-ins", description, right chevron `>`.
  - *Clear Data Card:* Terracotta/red trash icon, bold red/coral title "Clear all my data", warning description, right chevron `>`.

#### 4. Interactions
- **Tap Dismiss Button (`X`):** Returns to previous screen (typically Home `/`).
- **Tap "Manage my check-ins":** Navigates to `/check-ins`.
- **Tap "Clear all my data":**
  - Opens an explicit modal overlay with destructive warning copy: *"Are you sure you want to delete all saved check-ins? This action cannot be undone."*
  - Requires explicit confirmation via a primary destructive **"Delete All Data"** button or secondary **"Cancel"** button.
  - **Scope of Deletion:** Confirming permanently purges **all application-controlled storage** (both client storage and backend database records).
  - **Third-Party Disclosures:** Clearly discloses that local clearing removes data stored by SEKA on this device and application database, but does not claim or promise deletion of logs or data held by external third-party speech or AI service providers.

#### 5. States
- **Standard View (Design Default):** Complete disclosures and active action cards.
- **Confirmation Modal Active:** Semi-transparent background overlay with a centered alert dialog requiring explicit confirmation before data wipe.

#### 6. Navigation
- **Incoming:** Accessible from Home (`/`) via the top-right lock icon.
- **Outgoing:**
  - $\to$ `/` on dismiss (`X`).
  - $\to$ `/check-ins` via "Manage my check-ins".
  - $\to$ `/` (reset to empty state) upon confirming "Clear all my data".

#### 7. Responsive Behaviour
- Generous card padding and vertical rhythm ensure readability without cramped text on smaller phone displays.

---

## 3. Cross-Screen Consistency & Shared Patterns

### 3.1 Shared Navigation & Header Patterns
- **Brand Identity:** Every screen features the signature `(o) seka` mark centered or top-aligned.
- **Back Navigation:** Screens 2, 3, and 4 utilize an identical circular left chevron button `<` positioned on the top left. Screen 5 uses a circular `X` dismiss button.
- **Action Buttons:** Top-right actions are reserved for primary task completion ("Finish check-in" on Screen 2) or global utilities (Privacy lock on Screen 1).

### 3.2 Visual Component Language
- **Color Palette Tokens:**
  - Primary Accent Coral: `#FF5757` (buttons, primary badges, active recording rings).
  - Page Background Cream: `#FBF9F5` (warm, calming canvas).
  - Card Surface: `#FFFFFF` (crisp, elevated card containers).
  - Typography Primary: `#1A1A1A` (charcoal for high-contrast legibility).
  - Typography Muted: `#706E6B` (sub-captions, timestamps, secondary labels).
- **Cards:** Rounded rectangles (border radius ~16px) with clean off-white background (`#FFFFFF`), subtle soft elevation, and 1px hairline dividers between sub-items.
- **Icons:** Standardized icon set across screens:
  - `Sleep`: Crescent moon (`🌙`)
  - `Energy`: Lightning bolt (`⚡`)
  - `Meals`: Fork & knife (`🍴`)
  - `Mood`: Smiling outline face (`🙂`)
  - `Discomfort`: Body/figure pose (`🧘`)
  - `History/Time`: Clock with counter-clockwise arrow (`🕐`)
  - `Privacy`: Padlock (`🔒`)
  - `Delete`: Trash can (`🗑️`)
  - `Edit`: Pencil (`✏️`)
- **Primary Buttons:** High-contrast coral accent button (`#FF5757`) with rounded geometry (pill or 12px radius), bold white text, minimum 48px height.

### 3.3 Core Terminology Alignment
| Approved Term | UI Location | Strict Meaning |
|---|---|---|
| **"Talk to Seka"** | Screen 1 CTA | Initiates a new check-in conversation |
| **"Finish check-in"** | Screen 2 Header | Halts conversation; triggers pending recap generation |
| **"Needs review"** | Screen 3 Badge | Designates an unconfirmed, editable pending recap |
| **"Confirm & Save"** | Screen 3 CTA | Sole action that commits a check-in to permanent history |
| **"Not mentioned."** | Screens 3 & 4 Fields | Explicit marker for unmentioned dimensions; never defaulted |
| **"Save changes"** | Screen 4 Action | Explicit action required to commit user edits on saved check-ins |
| **"Clear all my data"** | Screen 5 Action | Destructive action purging all application-controlled storage |

---

## 4. End-to-End Screen Flow Diagram

```
[Screen 1: Home]
       │
       ├──────────────────────────┐
       │ (Tap "Talk to Seka")     │ (Tap Lock Icon)
       ▼                          ▼
[Screen 2: Conversation]    [Screen 5: Privacy & Data]
       │                          │
       │ (Tap "Finish check-in")  │ (Tap "Manage my check-ins")
       ▼                          │
[Screen 3: Your Check-ins] ◄──────┘
  (Pending "Needs review")
       │
       ├──────────────────────────┐
       │ (Tap "Confirm & Save")   │ (Tap any past card)
       ▼                          ▼
[Saved to History Feed]    [Screen 4: Check-in Details]
```

---

## 5. Unspecified Design Details & Implementation Clarifications

The following nuances are not explicitly rendered in the static mockups and are documented here as implementation clarifications:

1. **Unfinished Conversation Preservation:**
   - *Design Observation:* `conversation.png` shows a back button `<` in the header.
   - *Implementation Clarification:* Back navigation from Screen 2 returns to Home while preserving the active dialogue session in memory. The user can resume their conversation by re-entering. If the user explicitly opts to discard, a confirmation prompt ensures that active draft input is not accidentally lost.
2. **Inline Field Editing Mechanism on Screen 3 vs. Screen 4:**
   - *Design Observation:* The mockups show pencil icons (`✏️`) beside each extracted dimension on Screen 3 and an "Edit details" link on Screen 4.
   - *Implementation Clarification:* On Screen 3, tapping a pencil icon toggles inline text editing for that row. On Screen 4, clicking "Edit details" enables editing with explicit **"Save changes"** and **"Cancel"** actions; changes are never persisted automatically.
3. **Transcript Retention Policy Status:**
   - *Design Observation:* Screen 4 includes "About this conversation" and Screen 5 lists "Conversations" under "What Seka saves".
   - *Implementation Clarification:* Permanent transcript storage remains an unresolved architectural decision. If transcripts are not permanently persisted, Screen 4's accordion will state that full transcripts were not retained, rather than implying unavailable data.
4. **Empty State Visuals for Screens 1 & 3:**
   - *Design Observation:* The Stitch mockups show populated states with sample data for Ananya.
   - *Implementation Clarification:* When no data exists, the card surface uses the same white rounded styling with an encouraging text prompt and guidance, avoiding blank screens or broken layouts.
5. **Destructive Deletion Confirmation Modal:**
   - *Design Observation:* `privacy-data.png` shows the "Clear all my data" entry point but does not depict the open dialog state.
   - *Implementation Clarification:* Clicking "Clear all my data" triggers a centered modal overlay with clear warning copy, a secondary "Cancel" button, and a primary destructive "Delete All Data" action purging all application-controlled storage.
