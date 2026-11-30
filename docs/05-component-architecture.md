# SEKA — Frontend Component Architecture

**Document Version:** 1.0.0  
**Phase:** 1 (Product Specifications)  
**Status:** Approved Architecture Baseline  
**Reference Documents:**  
- `docs/01-product-requirements.md` (v1.1.0)  
- `docs/02-acceptance-criteria.md` (v1.1.0)  
- `docs/03-screen-references.md` (v1.1.0)  
- `docs/04-design-system.md` (v1.0.0)  
**Target:** Hackathon MVP  

---

## 1. Architecture Principles

To ensure maintainability, rapid implementation, and strict adherence to the approved product requirements, the frontend architecture follows six core principles:

1. **Genuine Reuse Over Premature Abstraction:** Reusable components are extracted only where visual patterns, layout geometry, or behaviors repeat across multiple screens (e.g., headers, field rows, buttons).
2. **Small and Focused Components:** Each component owns a single visual or interaction responsibility.
3. **Strict Separation of Concerns:** Presentational UI components receive data and event callbacks via properties. They contain zero direct database calls, speech-recognition API instantiations, or AI client calls.
4. **Transparent Screen Composition:** Screen-level components act as thin orchestrators, binding application state hooks to presentational UI components.
5. **No Duplicate Implementations:** Shared UI patterns (e.g., the 5-field wellbeing list) are implemented once and configured for review mode vs. detail mode via props.
6. **Robust Hackathon Pragmatism:** Avoids convoluted state hierarchies or heavy boilerplate. Employs lightweight, idiomatic React state and custom hooks.

---

## 2. Application-Level Structure

```
┌────────────────────────────────────────────────────────┐
│                   Application Shell                    │
│      (Mobile Viewport Frame, Toast & Modal Host)       │
├────────────────────────────────────────────────────────┤
│                     Router View                        │
│  ┌────────────┬──────────────┬───────────┬──────────┐  │
│  │    Home    │ Conversation │ Check-ins │ Privacy  │  │
│  │   Screen   │    Screen    │  Screen   │  Screen  │  │
│  └────────────┴──────────────┴───────────┴──────────┘  │
├────────────────────────────────────────────────────────┤
│           Custom Hooks & State Managers                │
│  (useConversation, useCheckIns, useSpeechRecognition)  │
├────────────────────────────────────────────────────────┤
│           Client Storage & Service Adapters            │
│  (CheckInRepository, SpeechService, AiClientAdapter)   │
└────────────────────────────────────────────────────────┘
```

### Structural Layers
1. **Application Shell (`App.tsx`):** Provides the responsive mobile-viewport container (max-width 480px, centered), top safe-area padding, and mounts global dialog hosts (e.g. deletion confirmation modal).
2. **Client-Side Router:** Simple declarative routing supporting five primary routes:
   - `/` $\to$ `HomeScreen`
   - `/conversation` $\to$ `ConversationScreen`
   - `/check-ins` $\to$ `CheckInsScreen`
   - `/check-ins/:id` $\to$ `CheckInDetailScreen`
   - `/privacy` $\to$ `PrivacyDataScreen`
3. **Screen Orchestrators (`screens/`):** Retrieve state from custom hooks, map state to props, and pass callback triggers down to presentational components.
4. **Shared Presentational Components (`components/`):** Pure UI components defined by the Design System tokens.
5. **Application Services (`services/`):** Encapsulated client storage, deterministic mock handlers, and speech wrappers.

---

## 3. Shared Component Inventory

### 3.1 Global & Common Components

| Component Name | Purpose | Where Used | Key Props / Inputs | State Ownership |
|---|---|---|---|---|
| **`BrandLogo`** | Renders brand mark (terracotta dot icon + lowercase serif `seka`) | ScreenHeader, Home | `size?: 'sm' \| 'md'` | Pure / Stateless |
| **`ScreenHeader`** | Standardized screen navigation bar | Screens 1, 2, 3, 4, 5 | `title?: string`, `showBack?: boolean`, `onBack?: () => void`, `rightAction?: ReactNode` | Pure / Stateless |
| **`IconButton`** | Circular touch-friendly button for icons | ScreenHeader, Cards | `icon: ReactNode`, `ariaLabel: string`, `onClick: () => void`, `variant?: 'light' \| 'muted'` | Pure / Stateless |
| **`PrimaryButton`** | Full-width or large coral CTA | Screens 3, Modals | `label: string`, `onClick: () => void`, `disabled?: boolean`, `loading?: boolean` | Pure / Stateless |
| **`SecondaryButton`** | White pill/card button with border | Screens 1, 4 | `label: string`, `onClick: () => void`, `icon?: ReactNode`, `trailingIcon?: ReactNode` | Pure / Stateless |
| **`StatusBadge`** | Pill badge indicating review or demo state | Screens 2, 3 | `variant: 'review' \| 'demo'`, `label: string` | Pure / Stateless |
| **`Card`** | Elevated white container with 16px radius and border | Screens 1, 3, 4, 5 | `children: ReactNode`, `padding?: 'sm' \| 'md'`, `onClick?: () => void` | Pure / Stateless |
| **`ConfirmationModal`** | Accessible dialog overlay for destructive/critical confirmations | Screen 2, Screen 5 | `isOpen: boolean`, `title: string`, `message: string`, `confirmLabel: string`, `onConfirm: () => void`, `onCancel: () => void`, `isDestructive?: boolean` | Parent Props |
| **`EmptyState`** | Friendly illustration/text for zero-record states | Screens 1, 3 | `title: string`, `message: string`, `actionLabel?: string`, `onAction?: () => void` | Pure / Stateless |
| **`LoadingState`** | Centered spinner or pulsing skeleton indicator | Screen 2, Screen 3 | `message?: string` | Pure / Stateless |
| **`ErrorMessage`** | Non-blocking inline banner with retry action | Screens 2, 3 | `message: string`, `onRetry?: () => void` | Pure / Stateless |

---

### 3.2 Conversation Components

| Component Name | Purpose | Where Used | Key Props / Inputs | State Ownership |
|---|---|---|---|---|
| **`ConversationFeed`** | Scrollable container auto-scrolling to newest message | Screen 2 | `messages: Message[]`, `isThinking: boolean`, `onListen?: (text: string) => void` | Local scroll ref |
| **`ConversationMessage`**| Renders a single turn bubble (Seka vs. User) | Screen 2 (within feed) | `sender: 'assistant' \| 'user'`, `text: string`, `timestamp?: string`, `showListen?: boolean`, `onListen?: () => void` | Pure / Stateless |
| **`VoiceInputZone`** | Interactive microphone container with pulse rings and status copy | Screen 2 | `micState: 'idle' \| 'listening' \| 'processing' \| 'unsupported'`, `onToggleMic: () => void` | Parent Props |
| **`MicrophoneButton`** | 72 × 72 px coral circular button with ambient pulse rings | Screen 1, Screen 2 | `isActive: boolean`, `onClick: () => void`, `disabled?: boolean`, `ariaLabel: string` | Pure / Stateless |
| **`VoiceStatus`** | Text copy reflecting audio state ("I'm listening...", "Tap to start") | Screen 2 | `statusText: string`, `subText: string` | Pure / Stateless |
| **`TextMessageInput`** | Persistent bottom input capsule with send button | Screen 2 | `value: string`, `onChange: (val: string) => void`, `onSubmit: () => void`, `placeholder?: string`, `disabled?: boolean` | Controlled by parent / local draft |
| **`ListenButton`** | Small pill button triggering Text-to-Speech audio | Screen 2 (inside Seka bubble)| `isPlaying: boolean`, `onClick: () => void` | Parent Props |

---

### 3.3 Check-in & Review Components

| Component Name | Purpose | Where Used | Key Props / Inputs | State Ownership |
|---|---|---|---|---|
| **`CheckInReviewSection`**| Container for pending recap with "Needs review" badge and CTA | Screen 3 | `pendingCheckIn: PendingCheckIn`, `onFieldEdit: (field: FieldKey, val: string) => void`, `onConfirmSave: () => void`, `isSaving: boolean` | Parent Props |
| **`WellbeingFieldRow`** | Single row for Sleep, Energy, Meals, Mood, or Discomfort | Screens 3, 4 | `fieldKey: FieldKey`, `label: string`, `icon: ReactNode`, `value: string`, `isEditable: boolean`, `onEdit?: () => void` | Pure / Stateless |
| **`WellbeingFieldEditor`**| Inline editor or mini-modal allowing text modification or clearing | Screens 3, 4 | `fieldKey: FieldKey`, `initialValue: string`, `onSave: (val: string) => void`, `onCancel: () => void` | Local draft input state |
| **`CheckInSummaryCard`** | Renders overall narrative summary of a check-in | Screens 1, 4 | `summary: string`, `timestamp?: string`, `relativeDate?: string`, `onClick?: () => void` | Pure / Stateless |
| **`CheckInHistoryCard`** | Single history list item card with date, summary snippet, and chevron | Screen 3 | `checkIn: ConfirmedCheckIn`, `onClick: () => void` | Pure / Stateless |

---

### 3.4 Privacy & Data Components

| Component Name | Purpose | Where Used | Key Props / Inputs | State Ownership |
|---|---|---|---|---|
| **`PrivacyInformationCard`**| Grouped card detailing what Seka saves or how AI works | Screen 5 | `icon: ReactNode`, `title: string`, `description: string`, `items?: Array<{title: string, desc: string}>`, `noticeBox?: string` | Pure / Stateless |
| **`DataManagementAction`** | Tapable row for "Manage my check-ins" or "Clear all my data" | Screen 5 | `icon: ReactNode`, `title: string`, `description: string`, `isDestructive?: boolean`, `onClick: () => void` | Pure / Stateless |

---

## 4. Screen Composition

### Screen 1: Home (`HomeScreen.tsx`)
```tsx
<HomeScreen>
  <ScreenHeader rightAction={<IconButton icon={<LockIcon />} onClick={navToPrivacy} />} />
  <GreetingSection title={greetingText} subtitle="Take a minute. Tell me how you're feeling." />
  <VoiceCTA>
    <MicrophoneButton isActive={false} onClick={navToConversation} ariaLabel="Talk to Seka" />
    <Typography.PrimaryLabel>Talk to Seka</Typography.PrimaryLabel>
    <Typography.SubCaption>Speak naturally in English, Hindi, or any mix</Typography.SubCaption>
  </VoiceCTA>
  {latestCheckIn ? (
    <CheckInSummaryCard checkIn={latestCheckIn} onClick={navToDetail} />
  ) : (
    <EmptyState message="No check-ins yet. Take a moment to talk to Seka." />
  )}
  <SecondaryButton label="Past check-ins" icon={<ClockIcon />} trailingIcon={<ChevronRight />} onClick={navToCheckIns} />
</HomeScreen>
```

### Screen 2: Conversation (`ConversationScreen.tsx`)
```tsx
<ConversationScreen>
  <ScreenHeader
    showBack={true}
    onBack={handleBackNavigation}
    title="Your daily check-in"
    rightAction={<TextButton label="Finish check-in" onClick={handleFinishCheckIn} />}
  />
  {isDemoMode && <StatusBadge variant="demo" label="Demo Mode" />}
  <ConversationFeed messages={messages} isThinking={isGeneratingResponse} onListen={playTTS} />
  <VoiceInputZone micState={micState} onToggleMic={toggleListening} />
  <TextMessageInput value={draftText} onChange={setDraftText} onSubmit={sendMessage} />
  <ConfirmationModal
    isOpen={showExitPrompt}
    title="Exit check-in?"
    message="Your unfinished conversation will be kept as a draft."
    confirmLabel="Exit"
    onConfirm={confirmExit}
    onCancel={() => setShowExitPrompt(false)}
  />
</ConversationScreen>
```

### Screen 3: Your Check-ins (`CheckInsScreen.tsx`)
```tsx
<CheckInsScreen>
  <ScreenHeader showBack={true} onBack={navToHome} title="Your check-ins" />
  {pendingDraft && (
    <CheckInReviewSection
      pendingCheckIn={pendingDraft}
      onFieldEdit={updateDraftField}
      onConfirmSave={confirmAndSaveCheckIn}
      isSaving={isSaving}
    />
  )}
  <SectionHeading>Previous check-ins</SectionHeading>
  {historyList.length > 0 ? (
    historyList.map(item => (
      <CheckInHistoryCard key={item.id} checkIn={item} onClick={() => navToDetail(item.id)} />
    ))
  ) : (
    <EmptyState message="No past check-ins found." />
  )}
</CheckInsScreen>
```

### Screen 4: Previous Check-in Detail (`CheckInDetailScreen.tsx`)
```tsx
<CheckInDetailScreen>
  <ScreenHeader showBack={true} onBack={navToCheckIns} title="Check-in details" />
  <DateHeader formattedDate={record.formattedDate} timestamp={record.formattedTime} />
  <CheckInSummaryCard summary={record.summary} />
  <SectionHeaderWithAction
    title="What you shared"
    action={
      isEditing ? (
        <Group><Button onClick={saveEdits}>Save changes</Button><Button onClick={cancelEdits}>Cancel</Button></Group>
      ) : (
        <TextButton icon={<PencilIcon />} label="Edit details" onClick={startEditing} />
      )
    }
  />
  <WellbeingFieldsCard record={record} isEditing={isEditing} onChangeField={handleFieldChange} />
  <Accordion title="About this conversation">
    {record.transcript ? <TranscriptFeed turns={record.transcript} /> : <Notice>Transcripts not retained.</Notice>}
  </Accordion>
  <SecondaryButton label="Back to check-ins" onClick={navToCheckIns} />
</CheckInDetailScreen>
```

### Screen 5: Privacy & Data (`PrivacyDataScreen.tsx`)
```tsx
<PrivacyDataScreen>
  <ScreenHeader showClose={true} onClose={navToPrevious} title="Privacy & Data" />
  <SubHeader text="Your wellbeing conversations deserve care." />
  <PrivacyInformationCard
    icon={<LockIcon />}
    title="What Seka saves"
    items={[
      { title: "Conversations", desc: "Used to understand what you share during a check-in." },
      { title: "Wellbeing notes", desc: "Structured details such as sleep, energy, meals, and mood." },
      { title: "Check-in history", desc: "Your saved check-ins, available for future conversations." }
    ]}
  />
  <PrivacyInformationCard
    icon={<WaveformIcon />}
    title="How Seka understands you"
    description="Seka uses speech recognition and AI to understand your words and organise your check-in."
    noticeBox="Depending on the services enabled, parts of your conversation may be processed by external AI or speech services."
  />
  <SectionHeading>You're in control</SectionHeading>
  <DataManagementAction icon={<ClockIcon />} title="Manage my check-ins" description="Review or edit your saved wellbeing notes." onClick={navToCheckIns} />
  <DataManagementAction icon={<TrashIcon />} title="Clear all my data" description="Permanently delete your saved check-ins." isDestructive={true} onClick={openPurgeModal} />
  <ConfirmationModal
    isOpen={isPurgeModalOpen}
    title="Clear all saved data?"
    message="This will permanently delete all your check-ins and conversation history on this device and database. This action cannot be undone."
    confirmLabel="Delete All Data"
    isDestructive={true}
    onConfirm={executeFullPurge}
    onCancel={() => setIsPurgeModalOpen(false)}
  />
</PrivacyDataScreen>
```

---

## 5. Component Interaction Boundaries

To preserve architectural clarity, components adhere to strict boundaries:

```
[Presentational UI Components]
         ▲
         │ (Props, callbacks)
         ▼
[Screen Orchestrator Components]
         ▲
         │ (State hooks)
         ▼
[Application Services & Domain Stores]
  ├── ConversationStore (active chat, draft persistence)
  ├── CheckInRepository (confirmed history, SQLite/IndexedDB)
  └── SpeechRecognitionService (browser Web Speech API wrapper)
```

- **UI Components:** Responsible only for rendering HTML elements, styling via tokens, handling local visual feedback (e.g. pencil hover), and invoking passed callbacks.
- **Screen Orchestrators:** Responsible for managing route transitions, invoking service actions, and wiring error notifications.
- **Application Services:** Encapsulate all external communication (mock vs live AI API calls, local storage persistence, speech recognition event listeners). No UI component directly touches `localStorage` or `fetch`.

---

## 6. State Ownership Matrix

| State Domain | Owner / Location | Persistence Layer | Responsibilities |
|---|---|---|---|
| **Active Conversation** | `ConversationService` / Hook | Session Storage / In-Memory | Manages dialogue message history; preserved during back-navigation. |
| **Microphone / Voice State** | `SpeechRecognitionHook` | In-Memory (Ephemeral) | Tracks `idle`, `listening`, `processing`, or `denied` states. |
| **Transcript Input Draft** | `ConversationScreen` (Local) | In-Memory (Ephemeral) | Speech recognition streams text here; user reviews/edits before tapping Send. |
| **Assistant Generation State** | `ConversationService` | In-Memory (Ephemeral) | Controls loading indicators, single follow-up ceiling, error/retry states. |
| **Pending Recap Draft** | `CheckInReviewService` | Local Storage / Session | Holds synthesized 5-dimension draft with status `Needs review`. |
| **Field Editing State** | `WellbeingFieldEditor` | Local Component State | Buffers inline text edits until "Save changes" is clicked. |
| **Confirmed Check-in History** | `CheckInRepository` | Application Database / Local DB | Source of truth for saved records; powers Home card and History feed. |
| **Purge / Delete Modal State** | `PrivacyDataScreen` | Local Component State | Controls visibility of destructive confirmation dialog. |

---

## 7. Critical Interaction Rules

The component architecture is constructed to guarantee the 11 approved interaction rules:

1. **Transcript Review Prior to Send:** Speech recognition streams recognised text into the editable `TextMessageInput` field. The user reviews and can edit before tapping Send.
2. **No Automatic Speech Submission:** Raw speech recognition output is never submitted automatically to the assistant.
3. **Explicit Conversation Finish:** The user explicitly selects `"Finish check-in"`. Auto-finish based on silence or timers is strictly prevented.
4. **Decoupled Recap Generation:** Tapping "Finish check-in" synthesizes the pending recap and navigates to review. It does **not** commit data to permanent storage.
5. **Interactive Recap Review:** The pending card displays the `"Needs review"` badge; each field has an inline edit pencil icon.
6. **Exclusive Confirmation Action:** Only tapping `"Confirm & Save"` commits the pending check-in to permanent storage and inserts it into history.
7. **Confirmed-Only History:** Unconfirmed, abandoned, or cancelled conversations are never inserted into the confirmed history feed.
8. **Explicit History Editing:** On Screen 4, edits to a confirmed record require clicking `"Save changes"`, with a `"Cancel"` option to discard edits.
9. **No Fabricated Information:** An empty or non-meaningful conversation produces no 5-empty-field recap and no saved record; it displays an informative guidance notice.
10. **Voice Independence:** Text input is continuously active and usable even when microphone access is denied or unsupported.
11. **Draft Session Preservation:** Navigating away from an active conversation preserves the unfinished session state so the user can return without data loss.

---

## 8. Suggested Frontend Folder Organisation

```
frontend/
├── src/
│   ├── assets/               # Brand SVGs, icons, static illustrations
│   ├── components/           # Shared presentational UI components
│   │   ├── common/           # BrandLogo, ScreenHeader, IconButton, Button, Card, StatusBadge, Modal
│   │   ├── conversation/     # ConversationFeed, ConversationMessage, VoiceInputZone, TextMessageInput
│   │   ├── checkins/         # CheckInReviewSection, WellbeingFieldRow, CheckInHistoryCard
│   │   └── privacy/          # PrivacyInformationCard, DataManagementAction
│   ├── screens/              # Screen orchestrator components
│   │   ├── HomeScreen.tsx
│   │   ├── ConversationScreen.tsx
│   │   ├── CheckInsScreen.tsx
│   │   ├── CheckInDetailScreen.tsx
│   │   └── PrivacyDataScreen.tsx
│   ├── services/             # Application services & business logic
│   │   ├── aiService.ts      # Live AI vs deterministic mock extractor adapter
│   │   ├── speechService.ts  # Web Speech API wrapper
│   │   └── storageService.ts # Local database / check-in repository
│   ├── hooks/                # Custom hooks binding state to screens
│   │   ├── useConversation.ts
│   │   ├── useSpeech.ts
│   │   └── useCheckIns.ts
│   ├── styles/               # Design tokens & global CSS
│   │   ├── tokens.css        # Approved color, spacing, shape, typography tokens
│   │   └── global.css        # Base styling, mobile viewport shell constraints
│   ├── types/                # TypeScript data contracts & models
│   │   └── index.ts          # Message, ConfirmedCheckIn, PendingCheckIn, WellbeingDimensions
│   ├── App.tsx               # Root application shell & router configuration
│   └── main.tsx              # Entry point
```

---

## 9. Unresolved Architectural Decisions

The following items are documented as open decisions for Step 5 (`docs/06-technical-architecture.md` and `docs/07-data-contracts.md`):

1. **Transcript Retention Policy:** Whether the `transcript` array of messages is permanently saved inside `ConfirmedCheckIn` in the database, or discarded upon confirmation with only structured notes persisted. The component architecture conditionally renders transcripts if present.
2. **Client-Side vs. Backend Database Bridge:** Whether the MVP persists records in a browser-local store (IndexedDB/localStorage) with an optional lightweight backend API synchronization, or directly via REST endpoints to an SQLite backend. Both approaches plug directly into the defined `CheckInRepository` interface.
