// ═══════════════════════════════════════════════════
// ENTRY POINT — imports CSS modules + boots the app
// ═══════════════════════════════════════════════════
import './styles/tokens.css';
import './styles/base.css';
import './styles/navigation.css';
import './styles/hero.css';
import './styles/sections.css';
import './styles/cards.css';
import './styles/layouts.css';

import { render } from './js/render.js';
import { switchPage, setCbJourneyState, setGcJourneyState, setQuestVariant } from './js/state.js';
import { initWebMCP } from './js/webmcp.js';

// Expose to inline onclick handlers in HTML
window.switchPage = switchPage;
window.setCbJourneyState = setCbJourneyState;
window.setGcJourneyState = setGcJourneyState;
window.setQuestVariant = setQuestVariant;

// Initial render
render();

// Register WebMCP tools (no-op if browser doesn't support it)
initWebMCP();
