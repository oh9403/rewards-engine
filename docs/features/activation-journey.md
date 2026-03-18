# Activation Journey — Cashback & Gift Cards

> 3-milestone bonus progression that rewards users for their first 3 purchases in each category.

**Status:** Complete (Iteration 1 + 2)
**Created:** 2026-03-17
**Skill session:** `/refine activation-journey`

## Feature Summary

- **Feature:** Activation Journey (Cashback + Gift Cards)
- **Location:** Top of Cashback page, top of Gift Cards page, Home page teaser
- **Layout:** Option B — Dual Treatment (hero card for not-started, compact tracker for in-progress)
- **States:** 4 per journey (not-started, progress-1, progress-2, completed)
- **CB Milestones:** 1st Buy +€5, 2nd Buy +€3, 3rd Buy +€2 (€10 total) — gold theme
- **GC Milestones:** 1st Buy +€4, 2nd Buy +€3, 3rd Buy +€2 (€9 total) — purple theme
- **Badges:** Gold on all CB cards, purple on all GC cards during active journeys
- **Home Teaser:** Compact dual-card summary of both journeys with CTAs to each page
- **Info Popup:** "How it works" modal on each tracker with milestone breakdown and timer rules
- **Timer:** 7 days between purchases; lose current step on expiry
- **Edge cases:** Tracker hidden when completed, no badges when completed, teaser hidden when both complete

## Scope

### Iteration 1 (Cashback)
- State system foundation (4 CB journey states)
- `getStateConfig()` returning milestone info and badge amounts
- Journey tracker on Cashback page (Option B: Dual Treatment)
- Golden bonus badge on all cashback card types
- State switcher dropdown (prototype control)
- Info popup modal
- 7-day timer mechanic

### Iteration 2 (Gift Cards + Home)
- Gift Card activation journey (€4/€3/€2 = €9 total, purple theme)
- GC journey tracker on Gift Cards page (same dual treatment pattern)
- Purple bonus badge on all GC card types (featured, popular, all)
- GC info popup with GC-specific content
- GC state dropdown in switcher
- Home page journey teaser (shows both CB + GC progress at a glance)
- `setGcJourneyState()` + `gcJourney` in state config

## Mock Data

```js
export const cashbackJourney = {
  milestones: [
    { step: 1, label: '1st Buy', bonus: '€5' },
    { step: 2, label: '2nd Buy', bonus: '€3' },
    { step: 3, label: '3rd Buy', bonus: '€2' },
  ],
  totalBonus: '€10',
};

export const giftcardJourney = {
  milestones: [
    { step: 1, label: '1st Buy', bonus: '€4' },
    { step: 2, label: '2nd Buy', bonus: '€3' },
    { step: 3, label: '3rd Buy', bonus: '€2' },
  ],
  totalBonus: '€9',
};
```

## Design Decision

**Option B — Dual Treatment** (Rakuten-inspired)
- NOT STARTED: Large hero card with themed border (gold for CB, purple for GC), total amount prominent, 3-step preview, CTA button, timer
- IN PROGRESS: Compact tracker with earned/remaining, dot stepper, next milestone text, timer
- COMPLETED: Section hidden entirely, no badges

**Home Teaser:** Compact card showing both journeys side-by-side with progress, timers, and CTAs that navigate to respective pages. Hidden when both journeys are completed.

## Implementation Notes

### Files Modified

| File | Change |
|------|--------|
| `src/js/data.js` | Added `cashbackJourney` + `giftcardJourney` data objects |
| `src/js/state.js` | Journey states for CB + GC, `getStateConfig()` returns both, `setCbJourneyState()` + `setGcJourneyState()` |
| `src/js/renderers.js` | `renderJourneyTracker()`, `renderGcJourneyTracker()`, `renderHomeJourneyTeaser()`, `goldenBadgeHTML()`, `gcBadgeHTML()`, info popups, modified 6 CB + 3 GC card renderers for badges |
| `src/js/render.js` | Wired both journey trackers + home teaser, passes badge amounts to all card renderers, GC info popup handlers |
| `src/styles/sections.css` | CB hero/compact tracker styles, GC purple theme overrides, Home journey teaser styles, info popup styles |
| `src/styles/cards.css` | Gold CB badge + purple GC badge styles with per-card-type positioning |
| `src/styles/base.css` | State switcher with two-row layout (CB + GC dropdowns) |
| `index.html` | CB + GC journey tracker containers, home teaser container, dual state switcher |
| `src/main.js` | Exposed `setCbJourneyState` + `setGcJourneyState` globally |

### Manual Test Script

1. Open localhost:3000 (or 3001)
2. **Home page:** Journey teaser visible with both CB (gold) and GC (purple) cards showing status + timers
3. Navigate to **Cashback** page — use CB Journey dropdown:
   - **Not Started (0/3):** Gold hero card, "€10", milestone steps, CTA, timer. All cards show "+€5" gold badge
   - **Progress 1/3:** Compact tracker, "€5 earned — €5 more to go", badges "+€3"
   - **Progress 2/3:** Compact tracker, "€8 earned — €2 more to go", badges "+€2"
   - **Completed (3/3):** Tracker hidden, no gold badges
4. Navigate to **Gift Cards** page — use GC Journey dropdown:
   - **Not Started (0/3):** Purple hero card, "€9", milestone steps, CTA, timer. All GC cards show "+€4" purple badge
   - **Progress 1/3:** Purple compact tracker, "€4 earned — €5 more to go", badges "+€3"
   - **Progress 2/3:** Purple compact tracker, "€7 earned — €2 more to go", badges "+€2"
   - **Completed (3/3):** Tracker hidden, no purple badges
5. Click info (ℹ) button on either tracker — popup shows "How it works" with correct milestones
6. Set both to **Completed** — Home teaser disappears entirely
7. Mixed states (e.g. CB progress-1 + GC not-started) — Home teaser reflects each journey's individual status
