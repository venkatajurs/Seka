# SEKA — Design System Specification

**Document Version:** 1.0.0  
**Phase:** 1 (Product Specifications)  
**Status:** Approved Design Baseline  
**Reference Assets:** `design/` (`home.png`, `conversation.png`, `check-ins.png`, `check-in-detail.png`, `privacy-data.png`)  
**Target:** Hackathon MVP  

---

## 1. Design Philosophy

SEKA is designed as an intimate, daily wellbeing companion. Its visual language eliminates clinical coldness, medical anxiety, and cognitive overload. The interface adheres to five core tenets:

1. **Warm and Welcoming:** Soft cream canvases, editorial serif headings, and gentle card surfaces create an approachable, soothing sanctuary rather than an analytical clinical tool.
2. **Calm and Reassuring:** Restrained, intentional color accents guide user attention without visual alarmism. Secondary elements recede smoothly into warm neutrals.
3. **Personal and Conversational:** Prominent, friendly voice elements and natural message bubbles frame tracking as a natural check-in between friends, not an administrative form.
4. **Trustworthy and Non-Judgmental:** Uncluttered layouts, clear disclosures, transparent controls, and the deliberate absence of diagnostic warnings or scorecards reinforce safety and autonomy.
5. **Simple with Minimal Clutter:** High signal-to-noise ratio. Every screen presents a focused primary task, generous breathing room, and predictable touch targets.

---

## 2. Color Tokens

All interface surfaces, text styles, and interaction states strictly utilize the following approved tokens. No alternative brand hex values are permitted.

| Token Name | Hex Code | Role & Usage |
|---|---|---|
| `color-bg-cream` | `#F8F3ED` | Global screen background canvas across all 5 screens. |
| `color-primary-coral` | `#FF5757` | Primary call-to-action button, active microphone pulse, brand accents. |
| `color-deep-terracotta` | `#923122` | Brand icon tint, "Seka" sender name, review badge borders. |
| `color-text-charcoal` | `#292321` | Primary headings, message text, values, high-contrast readable body. |
| `color-text-secondary` | `#786F6A` | Sub-captions, timestamps, field labels, placeholder text, guidance copy. |
| `color-surface-white` | `#FFFFFF` | Card containers, input capsules, dialogue bubble surfaces. |
| `color-soft-coral` | `#FFE5E3` | Ambient microphone halo/pulse rings, "Needs review" badge background. |
| `color-border` | `#EDE4DC` | Subtle hairline dividers between rows, card borders, input borders. |
| `color-bg-muted` | `#F1EAE3` | Informational disclosure boxes, circular icon button backgrounds. |
| `color-success` | `#367A58` | Positive confirmations, saved feedback toasts. |
| `color-error` | `#C43F3F` | Destructive actions ("Clear all my data"), critical failure alerts. |

### Semantic Application Rules
- **Canvas:** Always `color-bg-cream` (`#F8F3ED`). Screens must not use pure `#FFFFFF` as the page background.
- **Card Surfaces:** Always `color-surface-white` (`#FFFFFF`) with a 1px border of `color-border` (`#EDE4DC`) or soft ambient shadow.
- **Interactive Focus:** Coral (`#FF5757`) is reserved strictly for primary progression actions ("Talk to Seka", "Confirm & Save", Microphone activation).
- **Secondary Actions:** White cards or subtle muted pills with charcoal text (`#292321`).
- **Destructive Actions:** Error red (`#C43F3F`) is reserved exclusively for irreversible actions ("Clear all my data").

---

## 3. Typography

SEKA combines a literary, warm serif for editorial headings with a clean, highly legible modern sans-serif for interactive components, body content, and metadata.

### 3.1 Font Families
- **Display & Headings:** `font-serif` (Georgia, Charter, or editorial serif fallback).
- **Interface, Inputs & Body:** `font-sans` (Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif).

### 3.2 Type Hierarchy

| Level | Font Family | Size | Weight | Line Height | Usage |
|---|---|---:|:---:|---:|---|
| **Display Heading** | Serif | 28 px | Medium (500) | 34 px | Screen 1 Greeting ("Good morning, Ananya") |
| **Screen Heading** | Serif | 24 px | Medium (500) | 30 px | "Today's check-in", "Check-in details", "Privacy & Data" |
| **Card Heading** | Sans | 16 px | Semi-Bold (600) | 22 px | "Last check-in", "What Seka saves", "What you shared" |
| **Body Text** | Sans | 15 px | Regular (400) | 22 px | Conversational messages, narrative summaries, card body |
| **Supporting Text** | Sans | 13 px | Regular (400) | 18 px | Sub-captions ("Take a minute..."), guidance notes, status labels |
| **Metadata & Badges** | Sans | 12 px | Medium (500) | 16 px | Timestamps ("Yesterday, 9:15 PM"), "Needs review" chip |
| **Button Text** | Sans | 15 px | Semi-Bold (600) | 20 px | "Confirm & Save", "Talk to Seka", "Back to check-ins" |

### 3.3 Text Styles & Italics
- **Unstated Fields:** The phrase *"Not mentioned."* across review and detail screens is rendered in `color-text-secondary` (`#786F6A`) with `font-style: italic`.
- **Sender Labels:** Small 12px semi-bold labels ("Seka" in deep terracotta `#923122`, "You" in secondary `#786F6A`) above chat bubbles.

---

## 4. Spacing and Layout

SEKA enforces a rigorous **4px baseline spacing scale**:  
`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`.

### 4.1 Mobile Layout Dimensions
- **Mobile Container Width:** Responsive single-column fluid container optimized for 360px–430px viewports (max container width 480px on desktop, horizontally centered).
- **Horizontal Screen Margins:** `20px` (compact mobile) to `24px` (standard mobile).
- **Vertical Screen Padding:** `16px` top (safe area), `24px` bottom.
- **Section Spacing:** `24px` to `32px` between major logical screen blocks.
- **Card Internal Padding:** `16px` standard, `20px` for large standalone cards.
- **Row Separation:** `12px` to `16px` vertical gaps within grouped card items.

---

## 5. Shape and Elevation

### 5.1 Corner Radii (`border-radius`)
- **Small Controls / Badges:** `10px` ("Needs review" chip, "Listen" pill).
- **Text Inputs & Capsules:** `12px` (persistent bottom text input, search bars).
- **Standard Cards:** `16px` (wellbeing field cards, history item cards, info boxes).
- **Large Cards & Modals:** `20px` ("What Seka saves" container, deletion confirmation modal).
- **Full Rounded / Circular:** `9999px` / `50%` (microphone button, navigation icon buttons, pill buttons).

### 5.2 Borders and Shadows
- **Card Borders:** `1px solid #EDE4DC` (`color-border`). Hairline dividers between extracted rows also use `1px solid #EDE4DC`.
- **Soft Ambient Elevation:** `box-shadow: 0 2px 8px rgba(41, 35, 33, 0.04)`.
- **Modal Backdrop:** `rgba(41, 35, 33, 0.45)` with soft backdrop blur (`4px`).
- **Pulsing Halo Rings:** Translucent outer concentric ring: `box-shadow: 0 0 0 16px rgba(255, 87, 87, 0.15), 0 0 0 32px rgba(255, 87, 87, 0.08)`.

---

## 6. Buttons and Interactive States

| Button Type | Background | Text Color | Border | Usage |
|---|---|---|---|---|
| **Primary CTA** | `#FF5757` | `#FFFFFF` | None | "Confirm & Save", Primary Modal actions |
| **Secondary Button** | `#FFFFFF` | `#292321` | `1px solid #EDE4DC` | "Back to check-ins", "Past check-ins" |
| **Microphone Button** | `#FF5757` | `#FFFFFF` | Ambient Halo | Central audio recording trigger (72 × 72 px) |
| **Text Action** | Transparent | `#FF5757` / `#923122` | None | "Finish check-in", "Edit details" |
| **Circular Icon Button**| `#FFFFFF` / `#F1EAE3`| `#292321` | `1px solid #EDE4DC` | Back button `<`, Close `X`, Lock `🔒` |
| **Destructive Button** | `#C43F3F` | `#FFFFFF` | None | "Delete All Data" inside confirmation modal |

### Interactive States
- **Hover / Press:** Primary buttons darken slightly (`#E84848`). White cards dim to `#F8F3ED`.
- **Focus:** Visible 2px outline in `#FF5757` with 2px offset for keyboard navigation.
- **Disabled State:** Opacity `0.45`, `cursor: not-allowed`, no hover transforms.
- **Loading State:** Text replaced with centered spinner or pulse; button disabled to prevent duplicate submissions.

---

## 7. Form and Information Patterns

### 7.1 Text Inputs & Inputs
- **Container:** Rounded pill or 12px radius, `#FFFFFF` background, `1px solid #EDE4DC`.
- **Placeholder:** `#786F6A` (e.g. "Or type how you're feeling...").
- **Focused Input:** Border highlights to `#FF5757`, subtle ring glow.

### 7.2 Extracted Wellbeing Fields
- Rendered in a grouped card with hairline dividers.
- **Leading Icon:** 20 × 20 px SVG/emoji (`🌙` Sleep, `⚡` Energy, `🍴` Meals, `🙂` Mood, `🧘` Discomfort).
- **Field Name:** 13px bold charcoal (`#292321`).
- **Value Text:** 14px regular charcoal, or italicized `#786F6A` if *"Not mentioned."*.
- **Trailing Action:** 16 × 16 px pencil icon (`✏️`) for inline editing.

### 7.3 Status Badges
- **"Needs review":** Pill with `background: #FFE5E3`, text `#923122`, 12px bold, 1px border in `rgba(146, 49, 34, 0.2)`.
- **"Demo Mode":** Subtle amber/neutral pill badge (`background: #F1EAE3`, text `#786F6A`) informing evaluators of deterministic mock mode.

### 7.4 Information Notice Boxes
- Muted background container (`#F1EAE3`), 12px radius, 12px internal padding. Used for third-party processing notices and empty conversation guidance.

---

## 8. Accessibility and Responsive Behavior

1. **Touch Targets:** All interactive elements maintain a minimum target area of **44 × 44 px** (primary CTA height $\ge 48\text{px}$, mic button $\ge 72\text{px}$, icon buttons $\ge 44\text{px}$ touch area).
2. **Color Contrast:** All body text (`#292321` on `#F8F3ED` and `#FFFFFF`) exceeds WCAG AA standard ($\ge 7:1$). Primary button text (`#FFFFFF` on `#FF5757`) achieves standard contrast.
3. **Screen Reader Semantics:** Icon-only buttons (Back, Close, Lock, Send, Mic) require explicit `aria-label` attributes.
4. **Keyboard Accessibility:** Logical tab sequence across all input elements, modal focus trap on destructive deletion dialog, Escape key dismisses modals.
5. **No Horizontal Scroll:** Content wraps cleanly; fluid responsive widths maintain 100% viewport containment between 360px and 430px.
6. **Voice Independence:** Text input remains active and accessible at all times without microphone prerequisites.

---

## 9. Design Consistency Rules

- **Header Uniformity:** Screens 2, 3, and 4 must use identical circular back buttons (`<`) in the top left and centered `seka` brand marks.
- **Card Language:** Every screen uses consistent 16px radius white card surfaces with identical 1px dividers.
- **Terminology:** Only approved product terms ("Talk to Seka", "Finish check-in", "Needs review", "Confirm & Save", "Save changes", "Clear all my data", "Not mentioned.") may appear.
