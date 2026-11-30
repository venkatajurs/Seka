<div align="center">

# SEKA

**Your daily wellbeing check-in, in your own words.**

*A voice-first daily wellbeing companion designed to make personal check-ins feel natural, conversational, and judgment-free.*

[![Hackathon MVP](https://img.shields.io/badge/Hackathon-MVP%20Submission-FF5757?style=flat-square)](docs/01-product-requirements.md)
[![License](https://img.shields.io/badge/Status-Complete-923122?style=flat-square)](docs/08-implementation-plan.md)
[![Node.js](https://img.shields.io/badge/Node.js-v22+-292321?style=flat-square&logo=node.js)](backend/)
[![React](https://img.shields.io/badge/React-18-292321?style=flat-square&logo=react)](frontend/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v3-292321?style=flat-square&logo=tailwind-css)](frontend/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL%20Mode-292321?style=flat-square&logo=sqlite)](backend/src/services/db.js)
[![Docker](https://img.shields.io/badge/Docker-Compose%20Ready-292321?style=flat-square&logo=docker)](docker-compose.yml)

</div>

---

## Why SEKA Exists

Traditional health trackers often ask people to manually tap through sliders, ratings, and form fields across multiple rigid categories. When you are feeling exhausted, stressed, or drained, filling out forms is the last thing you want to do.

SEKA explores a more natural alternative: **talking about how your day feels.**

> *"Not another tracker. Not another chatbot. A companion that listens."*

SEKA is designed to feel like a caring friend who listens without judgment, extracts what matters into clear structured notes, and lets you review and confirm everything before it is saved.

---

## Product Experience

```mermaid
flowchart LR
    A[Start Check-in] --> B[Speak or Type Naturally]
    B --> C[Empathetic Response & Contextual Follow-up]
    C --> D[Review Structured Wellbeing Recap]
    D --> E[User-Confirmed Save]
    E --> F[Persistent History & Context for Future Days]
```

### The Core Flow
1. **Start a daily check-in:** Tap the microphone or text input on the home screen.
2. **Talk naturally:** Speak or type in English, Hindi, Telugu, or conversational code-switching (*"Actually, chaala tired ga unna. Yesterday proper sleep kuda ledu."*).
3. **Conversational listening:** SEKA offers a calm, validating response and asks **at most one** relevant follow-up question per session.
4. **Structured wellbeing recap:** When you tap **Finish check-in**, SEKA summarizes your dialogue across five key wellbeing dimensions:
   - 🌙 **Sleep** — Duration, restfulness, disruptions
   - ⚡ **Energy** — Vitality, fatigue, afternoon dips
   - 🥗 **Meals** — Nourishment, appetite, skipped meals
   - 🌿 **Mood** — Emotional headspace, stress, calm
   - 🌸 **Discomfort** — Cramps, headaches, bloating, tension
5. **Full user sovereignty:** Review the extracted draft. Edit any field, clear inaccurate points, and tap **Confirm & Save** to permanently store it.
6. **Past check-ins:** Revisit previous reflections with timeline context and data deletion controls.

---

## Screenshots

<div align="center">

| Home Screen | Voice Conversation |
|:---:|:---:|
| <img src="docs/assets/screenshots/home.png" width="340" alt="Home Screen" /> | <img src="docs/assets/screenshots/conversation.png" width="340" alt="Conversation Screen" /> |

| Check-ins Review & History | Previous Check-in Detail |
|:---:|:---:|
| <img src="docs/assets/screenshots/check-ins.png" width="340" alt="Check-ins Screen" /> | <img src="docs/assets/screenshots/check-in-detail.png" width="340" alt="Check-in Detail" /> |

| Privacy & Data Sovereign Controls |
|:---:|
| <img src="docs/assets/screenshots/privacy-data.png" width="340" alt="Privacy & Data Screen" /> |

</div>

---

## Features & Highlights

- **Voice-First & Unconditional Text:** Browser-based speech-to-text via the Web Speech API with editable transcripts before sending, plus persistent keyboard text input.
- **Strict Non-Inference Invariant:** SEKA only records what you explicitly mention. Unmentioned areas remain strictly `"Not mentioned."` rather than assuming normal or negative findings.
- **Decoupled Review & Confirmation:** Finishing a check-in synthesizes a draft; only an explicit **Confirm & Save** action writes to SQLite storage.
- **Single Follow-Up Ceiling:** Enforced backend safeguard guaranteeing at most one follow-up question per session so check-ins remain brief and gentle.
- **Future Check-in Context:** Subsequent conversations naturally acknowledge your previous confirmed check-in without assuming fixed date intervals.
- **Complete Privacy Purge:** A dedicated "Clear all my data" flow deletes 100% of SQLite database records and temporary server memory.
- **Deterministic Demo Mode:** Runs entirely offline without requiring external API keys.

---

## Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) with Docker Compose
- Or [Node.js](https://nodejs.org/) (v22+) & npm

### Option 1: Run with Docker Compose (Recommended)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/seka.git
   cd seka
   ```

2. **Start the application:**
   ```bash
   docker compose up --build
   ```

3. **Open the app:**
   - Frontend UI: [http://localhost:3000](http://localhost:3000)
   - Backend API Health: [http://localhost:3001/api/v1/health](http://localhost:3001/api/v1/health)

4. **Stop the application:**
   ```bash
   docker compose down
   ```

> **Note on Data Persistence:** Docker Compose mounts a persistent named volume `seka-data:/app/data` to ensure your confirmed check-ins survive container restarts.

---

### Option 2: Run Locally with Node.js

1. **Backend:**
   ```bash
   cd backend
   npm install
   npm start
   ```
   *Runs on port 3001.*

2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *Runs on port 3000 with automatic backend proxying.*

---

## Deterministic Demo Mode vs Live AI

By default, SEKA runs in **Deterministic Demo Mode** (`DEMO_MODE=true` in `.env.example`). This allows hackathon evaluators to run and test the complete application instantly without needing external API keys or facing third-party rate limits.

### Testing the Interactive Demonstration
In Demo Mode, you can test the canonical conversation flow:
1. **Turn 1:** *"I didn't sleep well last night. I think I slept only five hours, and I've been feeling tired since morning."*
2. **Turn 2:** *"Yes, actually. I've also been skipping breakfast recently because my mornings are quite hectic."*
3. **Turn 3:** *"I've also felt a little bloated today, but otherwise my mood is okay."*
4. **Finish check-in:** Tap **Finish check-in** to see all 5 dimensions cleanly extracted for review!

### Optional Live AI Configuration (OpenRouter)
To test with live cloud AI:
1. Set `DEMO_MODE=false` in `.env`
2. Provide your key: `OPENROUTER_API_KEY=your_key_here`
3. Restart the backend. SEKA will use `google/gemma-4-26b-a4b-it:free` via OpenRouter with native `fetch`.

---

## Technology Stack

| Layer | Technology | Purpose |
|:---|:---|:---|
| **Frontend** | React 18, Vite | High-performance mobile-first responsive web client |
| **Styling** | Tailwind CSS, Lucide Icons | Warm health-tech design system and accessible icons |
| **Speech** | Web Speech API | Client-side Speech Recognition (STT) & Speech Synthesis (TTS) |
| **Backend** | Node.js (v22+), Express | Modular REST service, session state engine, error diagnostics |
| **Database** | SQLite via `better-sqlite3` | Zero-dependency local persistence with WAL mode & atomic transactions |
| **Containerization** | Docker, Docker Compose | Isolated multi-container deployment with named volumes |

---

## Project Structure

```text
seka/
├── backend/                  # Express REST backend
│   ├── src/
│   │   ├── routes/          # API route definitions (/sessions, /check-ins, /data)
│   │   ├── services/
│   │   │   ├── ai/          # AI provider interface (Mock & OpenRouter)
│   │   │   ├── checkInService.js   # SQLite CRUD & atomic confirmation
│   │   │   ├── conversationService.js # In-memory turn management & lifecycle
│   │   │   └── db.js        # SQLite schema initialization (WAL mode)
│   │   └── server.js        # Express app entry point
│   ├── Dockerfile           # Node 22 Bookworm Slim with native build tools
│   └── package.json
│
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components (Headers, Logo, Cards)
│   │   ├── screens/         # 5 Core Application Screens
│   │   │   ├── HomeScreen.jsx
│   │   │   ├── ConversationScreen.jsx
│   │   │   ├── CheckInsScreen.jsx
│   │   │   ├── CheckInDetailScreen.jsx
│   │   │   └── PrivacyDataScreen.jsx
│   │   ├── services/api.js  # Frontend API client
│   │   └── index.css        # Design tokens & typography
│   ├── Dockerfile           # Node 22 build + Nginx static serving
│   └── package.json
│
├── design/                   # Approved UI stitch designs & visual references
├── docs/                     # Full technical specifications (Architecture, Contracts)
│   └── assets/screenshots/  # Application UI screenshots
├── docker-compose.yml        # Orchestration with named persistent volumes
├── .env.example              # Environment variables template
└── README.md
```

---

## Privacy & Ethical Boundaries

- **Not a Medical Device:** SEKA is a daily wellbeing reflection companion built for a hackathon. It does not provide medical diagnosis, clinical evaluation, or treatment prescriptions.
- **Ephemeral Dialogue Transcripts:** Active conversation turn exchanges exist only in server memory during an active check-in. Full conversational transcripts are not stored in database tables.
- **Confirmed Notes Only:** Only the structured recap explicitly verified and confirmed by the user is stored in the local SQLite database.
- **Data Sovereignty:** The user can review, edit, clear individual fields, or permanently delete all stored application data at any time via the Privacy & Data screen.

---

<div align="center">

*SEKA is built around a simple belief: feeling heard should be easier than filling out a form.*

**Created for the Scaler × Wispr Flow Hackathon**

</div>
