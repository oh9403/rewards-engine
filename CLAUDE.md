# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Prototype

Dev server with live reload (Vite HMR — auto-refreshes on file save):

```
npm run dev
```

This starts Vite on `http://localhost:3000` and opens the prototype automatically.

Build for production:

```
npm run build
```

The state switcher dropdowns in the top-right corner let you test different cashback and gift card journey states independently.

## Architecture

The project is a Vite-based vanilla JS app split into modular files:

```
index.html              # HTML shell — pages, nav, static sections
src/
  main.js               # Entry point — imports CSS + boots app
  styles/
    tokens.css           # CSS custom properties (:root)
    base.css             # Reset, body, app-shell, state-switcher, utilities
    navigation.css       # Top navbar, bottom nav, menu pills
    hero.css             # Hero section, search bar, company chips
    sections.css         # Section headers, communication slot variants
    cards.css            # All card types (popular, featured, grid, list, coupon, alloffers, campaign-mini)
    layouts.css          # Quest banner, trending, favorites, categories, campaign sections
  js/
    data.js              # Brand data, logos, getLogo() helper
    state.js             # State management (setState, switchPage, getStateConfig)
    renderers.js         # 7 render*Card() functions
    render.js            # Main render() orchestrator
    webmcp.js            # WebMCP tool registration for AI agents
```

Legacy monolith preserved at `outputs/bonus-system-prototype.html` for reference.

## State System

Two independent activation journeys, each with 4 states:

| State | CB Journey | GC Journey |
|-------|-----------|-----------|
| `not-started` | No cashback purchases (0/3) | No gift card purchases (0/3) |
| `progress-1` | 1st milestone done (1/3) | 1st milestone done (1/3) |
| `progress-2` | 2nd milestone done (2/3) | 2nd milestone done (2/3) |
| `completed` | All 3 done (3/3) | All 3 done (3/3) |

`getStateConfig()` in `src/js/state.js` returns `{ cbJourney, gcJourney, badgeAmount, gcBadgeAmount }` consumed by render functions. `setCbJourneyState()`, `setGcJourneyState()`, `setState()`, and `switchPage()` are exposed globally for HTML handlers.

## Page & Navigation Model

Pages are switched by `switchPage(pageName)` which toggles the `active` class. Three pages: `home`, `cashback`, `giftcards`. Only `page-home` is active on load.

## Rendering Model

`render()` in `src/js/render.js` is the main orchestrator. It calls individual `render*Card()` functions from `src/js/renderers.js` that build `innerHTML` from the `brands` data object using template literals.

## WebMCP Integration

`src/js/webmcp.js` registers tools via `navigator.modelContext.registerTool()` (WebMCP spec). Available tools:
- `set_prototype_state` — switch between 6 states
- `switch_page` — navigate between pages
- `get_prototype_info` — get current state and brand counts
- `search_brands` — search brands by name

Gracefully no-ops if the browser doesn't support WebMCP.

## Design Tokens

CSS custom properties on `:root` in `src/styles/tokens.css` (dark navy `#141524`, accent green `#01d676`, gold `#ffd70d`, purple `#7443f1`, etc.). Font: Poppins via Google Fonts. Viewport: 390px mobile-only.
