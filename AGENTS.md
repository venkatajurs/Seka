# SEKA Development Agent Rules & Guidelines

## 1. Project Context
SEKA is a voice-first daily wellbeing companion for women, designed for a hackathon. It converts everyday conversations into structured, editable, user-confirmed wellbeing notes while maintaining context for future conversations.

## 2. Rules of Engagement
- **Phase-Wise Execution:** Follow the five approved milestones defined in `docs/08-implementation-plan.md`. Never start a new milestone without explicit user approval.
- **Specification Source of Truth:** `docs/01-product-requirements.md` through `docs/07-data-contracts.md` and `design/` are the absolute authorities.
- **Strict Invariants:**
  1. Finishing a conversation (`Finish check-in`) and saving a check-in (`Confirm & Save`) are separate actions.
  2. Only explicit confirmation commits a record to permanent storage.
  3. Empty conversations must never generate fabricated recaps.
  4. Unmentioned information is strictly marked `"Not mentioned."` and never inferred as normal or negative.
  5. At most one follow-up question per session.
  6. Speech transcripts must be editable before submission.
  7. Text input remains available unconditionally.
  8. Missing API keys activate deterministic demo mode.
  9. Configured live provider failures show errors and retry options; never silently fall back to mock mode mid-chat.
  10. Transcripts are ephemeral by default and not stored in database tables.
  11. Local data deletion purges all application-controlled storage.
  12. Confirmation must be idempotent.
  13. No medical diagnosis or prescription recommendations.
