// ═══════════════════════════════════════════════════
// STATE MANAGEMENT
// ═══════════════════════════════════════════════════
import { render } from './render.js';

export let currentState = 'default';
export let currentPage = 'home';
export let currentCbJourneyState = 'not-started'; // 'not-started' | 'progress-1' | 'progress-2' | 'completed'
export let currentGcJourneyState = 'not-started';  // 'not-started' | 'progress-1' | 'progress-2' | 'completed'
export let currentQuestVariant = 'A'; // 'A' | 'B' | 'C' | 'D' | 'E'

export function setState(state) {
  currentState = state;
  render();
}

export function switchPage(page) {
  currentPage = page;
  document.querySelectorAll('.horiz-menu .menu-pill').forEach((p, i) => {
    p.classList.toggle('active', ['home', 'cashback', 'giftcards'][i] === page);
  });
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  render();
}

export function setCbJourneyState(state) {
  currentCbJourneyState = state;
  const select = document.querySelector('.state-switcher-select[data-journey="cb"]');
  if (select) select.value = state;
  render();
}

export function setGcJourneyState(state) {
  currentGcJourneyState = state;
  const select = document.querySelector('.state-switcher-select[data-journey="gc"]');
  if (select) select.value = state;
  render();
}

export function setQuestVariant(variant) {
  currentQuestVariant = variant;
  const select = document.querySelector('.state-switcher-select[data-quest-variant]');
  if (select) select.value = variant;
  render();
}

export function getStateConfig() {
  const cbSteps = {
    'not-started': { step: 0, currentBonus: '\u20AC5', totalEarned: '\u20AC0', completed: false, timeRemaining: '7d 0h' },
    'progress-1':  { step: 1, currentBonus: '\u20AC3', totalEarned: '\u20AC5', completed: false, timeRemaining: '5d 14h' },
    'progress-2':  { step: 2, currentBonus: '\u20AC2', totalEarned: '\u20AC8', completed: false, timeRemaining: '2d 8h' },
    'completed':   { step: 3, currentBonus: null, totalEarned: '\u20AC10', completed: true, timeRemaining: null },
  };

  const gcSteps = {
    'not-started': { step: 0, currentBonus: '\u20AC4', totalEarned: '\u20AC0', completed: false, timeRemaining: '7d 0h' },
    'progress-1':  { step: 1, currentBonus: '\u20AC3', totalEarned: '\u20AC4', completed: false, timeRemaining: '6d 2h' },
    'progress-2':  { step: 2, currentBonus: '\u20AC2', totalEarned: '\u20AC7', completed: false, timeRemaining: '3d 10h' },
    'completed':   { step: 3, currentBonus: null, totalEarned: '\u20AC9', completed: true, timeRemaining: null },
  };

  const cbJourney = cbSteps[currentCbJourneyState] || cbSteps['not-started'];
  const gcJourney = gcSteps[currentGcJourneyState] || gcSteps['not-started'];

  return {
    cbJourney,
    gcJourney,
    badgeAmount: cbJourney.completed ? null : `+${cbJourney.currentBonus}`,
    gcBadgeAmount: gcJourney.completed ? null : `+${gcJourney.currentBonus}`,
  };
}
