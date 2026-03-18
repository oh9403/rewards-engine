// ═══════════════════════════════════════════════════
// CARD RENDER FUNCTIONS
// ═══════════════════════════════════════════════════
import { getLogo, cashbackJourney, giftcardJourney } from './data.js';

// ─── Golden Badge Helper (CB = gold, GC = purple) ───
function goldenBadgeHTML(badgeAmount) {
  if (!badgeAmount) return '';
  return `<div class="golden-bonus-badge">${badgeAmount}</div>`;
}

function gcBadgeHTML(badgeAmount) {
  if (!badgeAmount) return '';
  return `<div class="gc-bonus-badge">${badgeAmount}</div>`;
}

// ─── Journey Info Popup ───
function journeyInfoPopupHTML() {
  return `<div class="journey-info-popup" id="journey-info-popup">
    <div class="journey-info-popup-backdrop" data-journey-info-close></div>
    <div class="journey-info-popup-card">
      <div class="journey-info-popup-header">
        <span>How it works</span>
        <button class="journey-info-popup-close" data-journey-info-close>&times;</button>
      </div>
      <div class="journey-info-popup-body">
        <div class="journey-info-popup-row"><span class="jipr-icon">🎯</span><span>Complete <strong>3 cashback purchases</strong> to earn up to <strong>${cashbackJourney.totalBonus}</strong> in bonus rewards.</span></div>
        <div class="journey-info-popup-row"><span class="jipr-icon">💰</span><span>Bonuses are added <strong>on top</strong> of your regular cashback.</span></div>
        <div class="journey-info-popup-row"><span class="jipr-icon">⏰</span><span>You have <strong>7 days</strong> between each purchase to keep your streak alive.</span></div>
        <div class="journey-info-popup-row"><span class="jipr-icon">⚠️</span><span>If the timer runs out, you <strong>lose the current step</strong> and drop back one milestone.</span></div>
        <div class="journey-info-popup-milestones">
          <div class="jipm-item"><span class="jipm-step">1st</span><span class="jipm-bonus">+${cashbackJourney.milestones[0].bonus}</span></div>
          <div class="jipm-arrow">&rarr;</div>
          <div class="jipm-item"><span class="jipm-step">2nd</span><span class="jipm-bonus">+${cashbackJourney.milestones[1].bonus}</span></div>
          <div class="jipm-arrow">&rarr;</div>
          <div class="jipm-item"><span class="jipm-step">3rd</span><span class="jipm-bonus">+${cashbackJourney.milestones[2].bonus}</span></div>
          <div class="jipm-arrow">=</div>
          <div class="jipm-item total"><span class="jipm-step">Total</span><span class="jipm-bonus">${cashbackJourney.totalBonus}</span></div>
        </div>
      </div>
    </div>
  </div>`;
}

// ─── Journey Tracker (Option B: Dual Treatment) ───
export function renderJourneyTracker(stateConfig) {
  const { cbJourney } = stateConfig;
  if (cbJourney.completed) return '';

  const milestones = cashbackJourney.milestones;

  let tracker;

  if (cbJourney.step === 0) {
    // NOT STARTED — Big Hero Card
    const steps = milestones.map((m, i) => {
      const arrow = i < milestones.length - 1 ? '<span class="hero-journey-arrow">&rarr;</span>' : '';
      return `<div class="hero-journey-step">
        <div class="hero-journey-step-amount">+${m.bonus}</div>
        <div class="hero-journey-step-label">${m.label}</div>
      </div>${arrow}`;
    }).join('');

    tracker = `<div class="journey-hero-card">
      <div class="journey-hero-pill">&#9733; BONUS REWARD</div>
      <div class="journey-hero-amount">${cashbackJourney.totalBonus}</div>
      <div class="journey-hero-subtitle">in cashback bonuses waiting for you</div>
      <div class="journey-hero-timer"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> ${cbJourney.timeRemaining} left to claim</div>
      <div class="journey-hero-steps">${steps}</div>
      <button class="journey-hero-cta">Claim your first ${milestones[0].bonus} bonus &rarr;</button>
      <button class="journey-info-btn" data-journey-info>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
      </button>
    </div>`;
  } else {
    // IN PROGRESS — Compact Tracker
    const remaining = milestones.reduce((sum, m) => sum + parseFloat(m.bonus.replace('€', '')), 0)
      - milestones.slice(0, cbJourney.step).reduce((sum, m) => sum + parseFloat(m.bonus.replace('€', '')), 0);

    const dots = milestones.map((m, i) => {
      if (i < cbJourney.step) {
        return `<div class="compact-journey-dot done">&#10003;</div>`;
      } else if (i === cbJourney.step) {
        return `<div class="compact-journey-dot current">€${m.bonus.replace('€', '')}</div>`;
      }
      return `<div class="compact-journey-dot">€${m.bonus.replace('€', '')}</div>`;
    });

    const lines = milestones.slice(0, -1).map((_, i) => {
      return `<div class="compact-journey-line${i < cbJourney.step ? ' done' : ''}"></div>`;
    });

    const stepper = [];
    dots.forEach((dot, i) => {
      stepper.push(dot);
      if (lines[i]) stepper.push(lines[i]);
    });

    const isLast = cbJourney.step === 2;
    const nextText = isLast
      ? `Last one! <strong>+${cbJourney.currentBonus} bonus</strong> &mdash; almost there!`
      : `Next: <strong>+${cbJourney.currentBonus} bonus</strong> on your next purchase`;

    tracker = `<div class="journey-compact-tracker">
      <div class="compact-journey-top">
        <div class="compact-journey-label"><span class="green">${cbJourney.totalEarned}</span> earned &mdash; €${remaining} more to go</div>
        <div class="compact-journey-step-tag">${cbJourney.step}/3</div>
      </div>
      <div class="compact-journey-stepper">${stepper.join('')}</div>
      <div class="compact-journey-bottom">
        <div class="compact-journey-next">${nextText}</div>
        <div class="compact-journey-timer"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> ${cbJourney.timeRemaining}</div>
      </div>
      <button class="journey-info-btn compact" data-journey-info>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
      </button>
    </div>`;
  }

  return tracker + journeyInfoPopupHTML();
}

// ─── GC Journey Info Popup ───
function gcJourneyInfoPopupHTML() {
  return `<div class="journey-info-popup gc-journey-info-popup" id="gc-journey-info-popup">
    <div class="journey-info-popup-backdrop" data-gc-journey-info-close></div>
    <div class="journey-info-popup-card gc-popup-card">
      <div class="journey-info-popup-header">
        <span>How it works</span>
        <button class="journey-info-popup-close" data-gc-journey-info-close>&times;</button>
      </div>
      <div class="journey-info-popup-body">
        <div class="journey-info-popup-row"><span class="jipr-icon">\uD83C\uDFAF</span><span>Complete <strong>3 gift card purchases</strong> to earn up to <strong>${giftcardJourney.totalBonus}</strong> in bonus rewards.</span></div>
        <div class="journey-info-popup-row"><span class="jipr-icon">\uD83D\uDCB0</span><span>Bonuses are added <strong>on top</strong> of your regular cashback.</span></div>
        <div class="journey-info-popup-row"><span class="jipr-icon">\u23F0</span><span>You have <strong>7 days</strong> between each purchase to keep your streak alive.</span></div>
        <div class="journey-info-popup-row"><span class="jipr-icon">\u26A0\uFE0F</span><span>If the timer runs out, you <strong>lose the current step</strong> and drop back one milestone.</span></div>
        <div class="journey-info-popup-milestones gc-milestones">
          <div class="jipm-item"><span class="jipm-step">1st</span><span class="jipm-bonus">+${giftcardJourney.milestones[0].bonus}</span></div>
          <div class="jipm-arrow">&rarr;</div>
          <div class="jipm-item"><span class="jipm-step">2nd</span><span class="jipm-bonus">+${giftcardJourney.milestones[1].bonus}</span></div>
          <div class="jipm-arrow">&rarr;</div>
          <div class="jipm-item"><span class="jipm-step">3rd</span><span class="jipm-bonus">+${giftcardJourney.milestones[2].bonus}</span></div>
          <div class="jipm-arrow">=</div>
          <div class="jipm-item total"><span class="jipm-step">Total</span><span class="jipm-bonus">${giftcardJourney.totalBonus}</span></div>
        </div>
      </div>
    </div>
  </div>`;
}

// ─── GC Journey Tracker (Option B: Dual Treatment — purple accent) ───
export function renderGcJourneyTracker(stateConfig) {
  const { gcJourney } = stateConfig;
  if (gcJourney.completed) return '';

  const milestones = giftcardJourney.milestones;

  let tracker;

  if (gcJourney.step === 0) {
    // NOT STARTED — Big Hero Card (purple theme)
    const steps = milestones.map((m, i) => {
      const arrow = i < milestones.length - 1 ? '<span class="hero-journey-arrow">&rarr;</span>' : '';
      return `<div class="hero-journey-step">
        <div class="hero-journey-step-amount">+${m.bonus}</div>
        <div class="hero-journey-step-label">${m.label}</div>
      </div>${arrow}`;
    }).join('');

    tracker = `<div class="journey-hero-card gc-journey-hero">
      <div class="journey-hero-pill gc-hero-pill">\uD83C\uDF81 GIFT CARD BONUS</div>
      <div class="journey-hero-amount">${giftcardJourney.totalBonus}</div>
      <div class="journey-hero-subtitle">in gift card bonuses waiting for you</div>
      <div class="journey-hero-timer"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> ${gcJourney.timeRemaining} left to claim</div>
      <div class="journey-hero-steps">${steps}</div>
      <button class="journey-hero-cta gc-hero-cta">Claim your first ${milestones[0].bonus} bonus &rarr;</button>
      <button class="journey-info-btn" data-gc-journey-info>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
      </button>
    </div>`;
  } else {
    // IN PROGRESS — Compact Tracker (purple theme)
    const remaining = milestones.reduce((sum, m) => sum + parseFloat(m.bonus.replace('\u20AC', '')), 0)
      - milestones.slice(0, gcJourney.step).reduce((sum, m) => sum + parseFloat(m.bonus.replace('\u20AC', '')), 0);

    const dots = milestones.map((m, i) => {
      if (i < gcJourney.step) {
        return `<div class="compact-journey-dot done gc-dot-done">&#10003;</div>`;
      } else if (i === gcJourney.step) {
        return `<div class="compact-journey-dot current gc-dot-current">\u20AC${m.bonus.replace('\u20AC', '')}</div>`;
      }
      return `<div class="compact-journey-dot">\u20AC${m.bonus.replace('\u20AC', '')}</div>`;
    });

    const lines = milestones.slice(0, -1).map((_, i) => {
      return `<div class="compact-journey-line${i < gcJourney.step ? ' done gc-line-done' : ''}"></div>`;
    });

    const stepper = [];
    dots.forEach((dot, i) => {
      stepper.push(dot);
      if (lines[i]) stepper.push(lines[i]);
    });

    const isLast = gcJourney.step === 2;
    const nextText = isLast
      ? `Last one! <strong>+${gcJourney.currentBonus} bonus</strong> &mdash; almost there!`
      : `Next: <strong>+${gcJourney.currentBonus} bonus</strong> on your next gift card`;

    tracker = `<div class="journey-compact-tracker gc-compact-tracker">
      <div class="compact-journey-top">
        <div class="compact-journey-label"><span class="purple">${gcJourney.totalEarned}</span> earned &mdash; \u20AC${remaining} more to go</div>
        <div class="compact-journey-step-tag gc-step-tag">${gcJourney.step}/3</div>
      </div>
      <div class="compact-journey-stepper">${stepper.join('')}</div>
      <div class="compact-journey-bottom">
        <div class="compact-journey-next">${nextText}</div>
        <div class="compact-journey-timer"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> ${gcJourney.timeRemaining}</div>
      </div>
      <button class="journey-info-btn compact" data-gc-journey-info>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
      </button>
    </div>`;
  }

  return tracker + gcJourneyInfoPopupHTML();
}

// ─── Quest Card Illustration: Cashback (real photo — coins with plant) ───
function questMoneyImg() {
  return `<img class="quest-illust-img" src="https://images.unsplash.com/photo-1579621970795-87facc2f976d?w=240&h=240&fit=crop&crop=center" alt="Cashback" loading="lazy">`;
}

// ─── Quest Card Illustration: Gift Card (real photo — gift boxes) ───
function questGiftCardImg() {
  return `<img class="quest-illust-img" src="https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=240&h=240&fit=crop&crop=center" alt="Gift Card" loading="lazy">`;
}

// ─── Quest Card Builder (shared by CB and GC) — Two render paths ───
function renderQuestCard(theme, journey, journeyData, brandNames, title, page) {
  const milestones = journeyData.milestones;
  const totalNum = parseFloat(journeyData.totalBonus.replace('\u20AC', ''));
  const earnedNum = parseFloat(journey.totalEarned.replace('\u20AC', ''));
  const remaining = totalNum - earnedNum;
  const illustration = theme === 'cb' ? questMoneyImg() : questGiftCardImg();

  // Stepper with milestone labels — each dot+label in a flex-column container
  const stepCols = milestones.map((m, i) => {
    let dotClass = 'quest-step-dot';
    let dotContent = m.bonus;
    if (i < journey.step) {
      dotClass += ' done';
      dotContent = '\u2713';
    } else if (i === journey.step) {
      dotClass += ' current';
    }
    const label = m.label.replace(' Buy', '');
    return `<div class="quest-step-col">
      <div class="${dotClass}">${dotContent}</div>
      <div class="quest-step-label">${label}</div>
    </div>`;
  });

  const lines = milestones.slice(0, -1).map((_, i) =>
    `<div class="quest-step-line${i < journey.step ? ' done' : ''}"></div>`
  );
  const stepper = [];
  stepCols.forEach((col, i) => { stepper.push(col); if (lines[i]) stepper.push(lines[i]); });

  // Watch-style timer
  const timer = journey.timeRemaining
    ? `<div class="quest-watch-timer"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="2" width="12" height="3" rx="1"/><circle cx="12" cy="14" r="8"/><path d="M12 10v4l2.5 1.5"/><line x1="6" y1="5" x2="8" y2="7"/><line x1="18" y1="5" x2="16" y2="7"/></svg>${journey.timeRemaining}</div>`
    : '';

  if (journey.step === 0) {
    // ─── FULL CARD (not started) ───
    const logos = brandNames.map(name =>
      `<img class="quest-brand-logo" src="${getLogo(name)}" alt="${name}">`
    ).join('');

    return `<div class="quest-card quest-${theme}" onclick="switchPage('${page}')">
      <div class="quest-card-inner">
        <div class="quest-illustration">${illustration}</div>
        <div class="quest-info">
          ${timer}
          <div class="quest-label">${title.toUpperCase()}</div>
          <div class="quest-amount">Earn up to ${journeyData.totalBonus}</div>
          <div class="quest-step-stepper">${stepper.join('')}</div>
          <div class="quest-brands-row">${logos}</div>
          <button class="quest-cta-btn">Start shopping <span class="quest-cta-bonus">+${journey.currentBonus}</span> \u2192</button>
        </div>
      </div>
    </div>`;
  } else {
    // ─── COMPACT CARD (in progress) ───
    const isLast = journey.step === 2;
    const ctaPillText = isLast
      ? `Last one! +${journey.currentBonus} \u2192`
      : `Next +${journey.currentBonus} \u2192`;

    return `<div class="quest-card quest-${theme} compact" onclick="switchPage('${page}')">
      <div class="quest-card-inner">
        <div class="quest-illustration">${illustration}</div>
        <div class="quest-info">
          ${timer}
          <div class="quest-label">${title.toUpperCase()}</div>
          <div class="quest-amount">\u20AC${earnedNum} earned \u00b7 \u20AC${remaining} to go</div>
          <div class="quest-step-stepper">${stepper.join('')}</div>
          <div class="quest-cta-row">
            <span class="quest-earned-text">\u20AC${earnedNum} earned</span>
            <button class="quest-cta-pill">${ctaPillText}</button>
          </div>
        </div>
      </div>
    </div>`;
  }
}

// ═══════════════════════════════════════════════════
// QUEST CARD VARIANT A: "Milestone Row" (Peloton + Atoms light)
// ═══════════════════════════════════════════════════
function renderQuestVariantA(theme, journey, journeyData, title, page) {
  const milestones = journeyData.milestones;
  const totalNum = parseFloat(journeyData.totalBonus.replace('\u20AC', ''));
  const earnedNum = parseFloat(journey.totalEarned.replace('\u20AC', ''));
  const accentVar = theme === 'cb' ? 'var(--gold)' : 'var(--purple)';

  const badges = milestones.map((m, i) => {
    let cls = 'quest-va-badge';
    let content = m.bonus;
    let sublabel = m.label.replace(' Buy', '');
    if (i < journey.step) {
      cls += ' done';
      content = '\u2713';
    } else if (i === journey.step) {
      cls += ' current';
    } else {
      cls += ' locked';
    }
    return `<div class="quest-va-badge-col">
      <div class="${cls}" data-theme="${theme}">${content}</div>
      <div class="quest-va-badge-label">${sublabel}</div>
    </div>`;
  }).join('');

  const ctaText = journey.step === 0
    ? `Start shopping <span class="quest-va-cta-bonus">+${journey.currentBonus}</span> \u2192`
    : journey.step === 2
      ? `Last one! <span class="quest-va-cta-bonus">+${journey.currentBonus}</span> \u2192`
      : `Continue <span class="quest-va-cta-bonus">+${journey.currentBonus}</span> \u2192`;

  return `<div class="quest-va-card quest-va-${theme}" onclick="switchPage('${page}')">
    <div class="quest-va-header">
      <div class="quest-va-title">${title.toUpperCase()}</div>
      <div class="quest-va-earn">Earn ${journeyData.totalBonus}</div>
    </div>
    <div class="quest-va-badges">${badges}</div>
    ${journey.step > 0 ? `<div class="quest-va-progress-text">\u20AC${earnedNum} earned \u00b7 \u20AC${totalNum - earnedNum} to go</div>` : ''}
    <button class="quest-va-cta" data-theme="${theme}">${ctaText}</button>
  </div>`;
}

// ═══════════════════════════════════════════════════
// QUEST CARD VARIANT B: "Progress Ring" (Atoms dark + Bing)
// ═══════════════════════════════════════════════════
function renderQuestVariantB(theme, journey, journeyData, title, page) {
  const milestones = journeyData.milestones;
  const totalNum = parseFloat(journeyData.totalBonus.replace('\u20AC', ''));
  const earnedNum = parseFloat(journey.totalEarned.replace('\u20AC', ''));
  const remaining = totalNum - earnedNum;
  const progress = journey.step / 3;

  // SVG ring — 3 segments
  const r = 42;
  const cx = 50, cy = 50;
  const circumference = 2 * Math.PI * r;
  const accentColor = theme === 'cb' ? '#ffd70d' : '#7443f1';
  const bgColor = 'rgba(255,255,255,0.08)';

  const ringSvg = `<svg class="quest-vb-ring-svg" viewBox="0 0 100 100">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${bgColor}" stroke-width="6"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${accentColor}" stroke-width="6"
      stroke-dasharray="${circumference}" stroke-dashoffset="${circumference * (1 - progress)}"
      stroke-linecap="round" transform="rotate(-90 ${cx} ${cy})" style="transition: stroke-dashoffset 0.5s ease"/>
  </svg>`;

  const dots = milestones.map((m, i) => {
    let cls = 'quest-vb-dot';
    if (i < journey.step) cls += ' done';
    else if (i === journey.step) cls += ' current';
    const label = m.label.replace(' Buy', '');
    return `<div class="quest-vb-dot-col">
      <div class="${cls}" data-theme="${theme}"></div>
      <span class="quest-vb-dot-label">${label} +${m.bonus}</span>
    </div>`;
  }).join('');

  const ctaText = journey.step === 0
    ? `Start <span class="quest-vb-cta-bonus">+${journey.currentBonus}</span> \u2192`
    : journey.step === 2
      ? `Last one! <span class="quest-vb-cta-bonus">+${journey.currentBonus}</span> \u2192`
      : `Continue <span class="quest-vb-cta-bonus">+${journey.currentBonus}</span> \u2192`;

  return `<div class="quest-vb-card quest-vb-${theme}" onclick="switchPage('${page}')">
    <div class="quest-vb-title">${title.toUpperCase()}</div>
    <div class="quest-vb-ring-wrap">
      ${ringSvg}
      <div class="quest-vb-ring-center">
        <div class="quest-vb-ring-step">${journey.step} / 3</div>
        ${earnedNum > 0 ? `<div class="quest-vb-ring-earned">\u20AC${earnedNum} \u2713</div>` : ''}
      </div>
    </div>
    <div class="quest-vb-summary">\u20AC${earnedNum} earned \u00b7 \u20AC${remaining} to go</div>
    <div class="quest-vb-dots">${dots}</div>
    <button class="quest-vb-cta" data-theme="${theme}">${ctaText}</button>
  </div>`;
}

// ═══════════════════════════════════════════════════
// QUEST CARD VARIANT C: "Vertical Timeline" (Piper full)
// ═══════════════════════════════════════════════════
function renderQuestVariantC(theme, journey, journeyData, title, page) {
  const milestones = journeyData.milestones;
  const totalNum = parseFloat(journeyData.totalBonus.replace('\u20AC', ''));
  const earnedNum = parseFloat(journey.totalEarned.replace('\u20AC', ''));
  const remaining = totalNum - earnedNum;

  const rows = milestones.map((m, i) => {
    let circleClass = 'quest-vc-circle';
    let status = '';
    if (i < journey.step) {
      circleClass += ' done';
      status = `<span class="quest-vc-status done">\u2713 done</span>`;
    } else if (i === journey.step) {
      circleClass += ' current';
      status = `<button class="quest-vc-go-btn" data-theme="${theme}" onclick="event.stopPropagation(); switchPage('${page}')">Go \u2192</button>`;
    } else {
      circleClass += ' locked';
      status = `<span class="quest-vc-status locked">locked</span>`;
    }
    const isLast = i === milestones.length - 1;
    return `<div class="quest-vc-row">
      <div class="quest-vc-rail">
        <div class="${circleClass}" data-theme="${theme}"></div>
        ${!isLast ? `<div class="quest-vc-line${i < journey.step ? ' done' : ''}" data-theme="${theme}"></div>` : ''}
      </div>
      <div class="quest-vc-row-info">
        <span class="quest-vc-row-label">${m.label}</span>
        <span class="quest-vc-row-bonus" data-theme="${theme}">+${m.bonus}</span>
      </div>
      <div class="quest-vc-row-status">${status}</div>
    </div>`;
  }).join('');

  const timer = journey.timeRemaining
    ? `<div class="quest-vc-timer"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>${journey.timeRemaining} left</div>`
    : '';

  return `<div class="quest-vc-card quest-vc-${theme}" onclick="switchPage('${page}')">
    <div class="quest-vc-header">
      <div class="quest-vc-title">${title.toUpperCase()}</div>
      ${timer}
    </div>
    <div class="quest-vc-timeline">${rows}</div>
    <div class="quest-vc-footer">\u20AC${earnedNum} earned \u00b7 \u20AC${remaining} to go</div>
  </div>`;
}

// ═══════════════════════════════════════════════════
// QUEST CARD VARIANT D: "Quest Task List" (Bing Rewards)
// ═══════════════════════════════════════════════════
function renderQuestVariantD(theme, journey, journeyData, title, page) {
  const milestones = journeyData.milestones;

  const taskRows = milestones.map((m, i) => {
    let cls = 'quest-vd-task';
    let icon, rightContent;
    if (i < journey.step) {
      cls += ' done';
      icon = '\u2705';
      rightContent = `<span class="quest-vd-done-label">+${m.bonus} done</span>`;
    } else if (i === journey.step) {
      cls += ' current';
      icon = '\uD83C\uDFAF';
      rightContent = `<button class="quest-vd-earn-btn" data-theme="${theme}" onclick="event.stopPropagation(); switchPage('${page}')">Earn +${m.bonus}</button>`;
    } else {
      cls += ' locked';
      icon = '\uD83D\uDD12';
      rightContent = `<span class="quest-vd-locked-label">+${m.bonus}</span>`;
    }
    return `<div class="${cls}" data-theme="${theme}">
      <span class="quest-vd-task-icon">${icon}</span>
      <span class="quest-vd-task-label">${m.label}</span>
      <span class="quest-vd-task-right">${rightContent}</span>
    </div>`;
  }).join('');

  const timer = journey.timeRemaining
    ? `<div class="quest-vd-timer"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>${journey.timeRemaining}</div>`
    : '';

  const themeIcon = theme === 'cb' ? '\uD83D\uDCB0' : '\uD83C\uDF81';

  return `<div class="quest-vd-card quest-vd-${theme}" onclick="switchPage('${page}')">
    <div class="quest-vd-header">
      <div class="quest-vd-header-left">
        <span class="quest-vd-icon">${themeIcon}</span>
        <span class="quest-vd-title">${title.toUpperCase()}</span>
      </div>
      <span class="quest-vd-progress">${journey.step}/3 complete</span>
    </div>
    <div class="quest-vd-tasks">${taskRows}</div>
    <div class="quest-vd-footer">
      <div class="quest-vd-footer-text">Earn up to ${journeyData.totalBonus}</div>
      ${timer}
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════
// QUEST CARD VARIANT E: "Compact Inline Bar" (Bing daily)
// ═══════════════════════════════════════════════════
function renderQuestVariantE(theme, journey, journeyData, title, page) {
  const progress = (journey.step / 3) * 100;
  const themeIcon = theme === 'cb' ? '\uD83E\uDE99' : '\uD83C\uDF81';

  const ctaText = journey.step === 0
    ? `Start +${journey.currentBonus} \u2192`
    : journey.step === 2
      ? `+${journey.currentBonus} \u2192`
      : `+${journey.currentBonus} \u2192`;

  return `<div class="quest-ve-card quest-ve-${theme}" onclick="switchPage('${page}')">
    <span class="quest-ve-icon">${themeIcon}</span>
    <div class="quest-ve-content">
      <div class="quest-ve-top-row">
        <span class="quest-ve-name">${title}</span>
        <span class="quest-ve-step">${journey.step}/3</span>
      </div>
      <div class="quest-ve-bar">
        <div class="quest-ve-bar-fill" data-theme="${theme}" style="width:${progress}%"></div>
        ${[0,1,2].map(i => `<div class="quest-ve-bar-dot${i < journey.step ? ' done' : ''}" style="left:${((i + 1) / 3) * 100}%"></div>`).join('')}
      </div>
    </div>
    <button class="quest-ve-cta" data-theme="${theme}">${ctaText}</button>
  </div>`;
}

// ─── Home Page Journey Teaser — Game-UI Quest Cards ───
import { currentQuestVariant } from './state.js';

export function renderHomeJourneyTeaser(stateConfig) {
  const { cbJourney, gcJourney } = stateConfig;
  const cbDone = cbJourney.completed;
  const gcDone = gcJourney.completed;

  if (cbDone && gcDone) return '';

  const variant = currentQuestVariant;
  const renderFn = {
    'A': renderQuestVariantA,
    'B': renderQuestVariantB,
    'C': renderQuestVariantC,
    'D': renderQuestVariantD,
    'E': renderQuestVariantE,
  }[variant] || renderQuestVariantA;

  let cards = '';

  if (!cbDone) {
    if (variant === 'F') {
      cards += renderQuestCard('cb', cbJourney, cashbackJourney,
        ['Nike', 'Zalando', 'Amazon DE', 'MediaMarkt'],
        'Cashback Bonus', 'cashback');
    } else {
      cards += renderFn('cb', cbJourney, cashbackJourney, 'Cashback Bonus', 'cashback');
    }
  }

  if (!gcDone) {
    if (variant === 'F') {
      cards += renderQuestCard('gc', gcJourney, giftcardJourney,
        ['Amazon Gift Card', 'Steam Gift Card', 'Netflix Gift Card', 'Spotify Gift Card'],
        'Gift Card Bonus', 'giftcards');
    } else {
      cards += renderFn('gc', gcJourney, giftcardJourney, 'Gift Card Bonus', 'giftcards');
    }
  }

  return `<div class="quest-scroll">${cards}</div>`;
}

// S1: Popular Products — 173x228 with logo, product name, price
export function renderPopularCard(brand) {
  const logo = getLogo(brand.name);
  return `<div class="popular-card">
    <img class="popular-card-img" src="${brand.img}" alt="${brand.product || brand.name}" loading="lazy">
    <div class="popular-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="popular-card-overlay">
      <div class="popular-card-name">${brand.product || brand.name}</div>
      <div class="popular-card-price-row">
        <span class="popular-card-price">${brand.price || brand.reward}</span>
        ${brand.oldPrice ? `<span class="popular-card-old-price">${brand.oldPrice}</span>` : ''}
      </div>
      ${brand.save ? `<div class="popular-card-save">Save ${brand.save}</div>` : ''}
    </div>
  </div>`;
}

// S2: Featured Carousel — 326x258, gold border, timer tag
export function renderFeaturedCard(brand, badgeAmount) {
  const logo = getLogo(brand.name);
  const rewardVal = brand.reward.replace('up to ', '');
  return `<div class="featured-card">
    <img class="featured-card-img" src="${brand.img}" alt="${brand.name}" loading="lazy">
    <div class="featured-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="featured-card-tag">\u23F0 23:14:02</div>
    ${goldenBadgeHTML(badgeAmount)}
    <div class="featured-card-bottom">
      <div class="featured-card-brand">${brand.name}</div>
      <div class="featured-card-reward-row">
        <div style="display:flex;align-items:center;gap:6px">
          <span class="featured-card-reward"><span style="font-size:10px;font-weight:400">up to</span> ${rewardVal}</span>
          ${brand.oldPrice ? `<span class="featured-card-old-price">${brand.oldPrice}</span>` : ''}
        </div>
        ${brand.code ? `<span class="featured-card-code-tag">+Code: ${brand.code}</span>` : ''}
      </div>
      <div class="featured-card-desc">${rewardVal} cashback + exclusive deals</div>
      <button class="featured-card-cta">Get up to ${rewardVal} Cashback</button>
    </div>
  </div>`;
}

// S4: Grid card — 2-col on Home, 3-col on subpages
export function renderGridCard(brand, isGold, badgeAmount) {
  const logo = getLogo(brand.name);
  const code = brand.code ? `<div class="grid-card-code">+Code: ${brand.code}</div>` : '';
  const goldClass = isGold ? ' gold-border' : '';
  const timer = isGold ? `<div class="grid-card-timer">23:14:02</div>` : '';
  return `<div class="grid-card${goldClass}">
    ${timer}
    ${goldenBadgeHTML(badgeAmount)}
    <img class="grid-card-img" src="${brand.img}" alt="${brand.name}" loading="lazy">
    <div class="grid-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="grid-card-overlay">${code}<div class="grid-card-name">${brand.name}</div>
    <div class="grid-card-reward"><span style="font-size:10px">up to</span> <strong>${brand.reward.replace('up to ', '')}</strong></div></div></div>`;
}

// S6: List card — 330x74 for favorites
export function renderListCard(brand, showBonus, isGold, badgeAmount) {
  const logo = getLogo(brand.name);
  const tag = brand.code ? `<div class="list-card-tag">+Code: ${brand.code}</div>` : '';
  const goldClass = isGold ? ' gold-border' : '';
  const specialTag = isGold ? `<div class="list-card-special-tag">\u23F0 23:14:02</div>` : '';
  return `<div class="list-card${goldClass}">${specialTag}${goldenBadgeHTML(badgeAmount)}
    <div class="list-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="list-card-details">
      <div class="list-card-name">${brand.name}</div>
      <div class="list-card-reward"><span class="list-card-reward-label">up to</span><span class="list-card-reward-val">${brand.reward.replace('up to ', '')}</span></div>
      ${tag}
    </div>
    <img class="list-card-img" src="${brand.img}" alt="${brand.name}" loading="lazy"></div>`;
}

// S7: Coupon/Instant Cashback card
export function renderCouponCard(brand, badgeAmount) {
  const logo = getLogo(brand.name);
  return `<div class="coupon-card">
    ${goldenBadgeHTML(badgeAmount)}
    <div class="coupon-card-img"><img src="${logo}" alt="${brand.name}"></div>
    <div class="coupon-card-title">${brand.name}</div>
    <div class="coupon-card-sub">${brand.code ? 'Online' : 'In-Store'}</div>
    <div class="coupon-card-cashback">
      <div class="lightning">\u26A1</div>
      <div class="pill">${brand.reward.replace('up to ', '')} Cashback</div>
    </div></div>`;
}

// S10: All Offers card — 111x175
export function renderAllOffersCard(brand, badgeAmount) {
  const logo = getLogo(brand.name);
  const code = brand.code ? `<div class="alloffers-card-code">+Code: ${brand.code}</div>` : '';
  return `<div class="alloffers-card">
    ${goldenBadgeHTML(badgeAmount)}
    <div class="alloffers-card-img">
      <img src="${brand.img}" alt="${brand.name}" style="width:100%;height:100%;object-fit:cover" loading="lazy">
      <div class="alloffers-card-logo"><img src="${logo}" alt="${brand.name}"></div>
      ${code}
      <div class="alloffers-card-gradient"></div>
    </div>
    <div class="alloffers-card-info">
      <div class="alloffers-card-name">${brand.name}</div>
      <div class="alloffers-card-reward"><span style="font-size:10px">up to</span> <strong>${brand.reward.replace('up to ', '')}</strong></div>
    </div></div>`;
}

// Boosted Deals card — like grid card but with green boost badge
export function renderBoostedCard(brand, multiplier, badgeAmount) {
  const logo = getLogo(brand.name);
  const code = brand.code ? `<div class="grid-card-code">+Code: ${brand.code}</div>` : '';
  return `<div class="grid-card">
    <div class="boost-badge">x${multiplier} BOOST</div>
    ${goldenBadgeHTML(badgeAmount)}
    <img class="grid-card-img" src="${brand.img}" alt="${brand.name}" loading="lazy">
    <div class="grid-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="grid-card-overlay">${code}<div class="grid-card-name">${brand.name}</div>
    <div class="grid-card-reward"><span style="font-size:10px">up to</span> <strong>${brand.reward.replace('up to ', '')}</strong></div></div></div>`;
}

// ═══════════════════════════════════════════════════
// HOME PAGE CARD RENDERERS
// ═══════════════════════════════════════════════════

// Top Cashback — 165x130 small card with logo + brand + cashback
export function renderTopCashbackCard(brand) {
  const logo = getLogo(brand.name);
  return `<div class="top-cashback-card">
    <div class="top-cashback-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="top-cashback-card-name">${brand.name}</div>
    <div class="top-cashback-card-reward">${brand.reward}</div>
  </div>`;
}

// Today's Top Deals — full-width 358x258 featured deal
export function renderTodaysDealsFeatured(brand) {
  const logo = getLogo(brand.name);
  const rewardVal = brand.reward.replace('up to ', '');
  return `<div class="todays-deals-featured">
    <img class="todays-deals-featured-img" src="${brand.img}" alt="${brand.name}" loading="lazy">
    <div class="todays-deals-featured-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="todays-deals-featured-overlay">
      <div class="todays-deals-featured-name">${brand.name}</div>
      <div class="todays-deals-featured-reward">
        <span class="reward-val">up to ${rewardVal} Cashback</span>
        ${brand.oldPrice ? `<span class="reward-old">${brand.oldPrice}</span>` : ''}
        ${brand.code ? `<span class="reward-code">+Code: ${brand.code}</span>` : ''}
      </div>
    </div>
  </div>`;
}

// Time-Limited Deals — 173x228, gold border, full-width timer banner
export function renderTimeLimitedCard(brand) {
  const logo = getLogo(brand.name);
  const rewardVal = brand.reward.replace('up to ', '');
  return `<div class="time-limited-card">
    <img class="time-limited-card-img" src="${brand.img}" alt="${brand.name}" loading="lazy">
    <div class="time-limited-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="time-limited-card-overlay">
      <div class="time-limited-card-info">
        <div class="time-limited-card-name">${brand.name}</div>
        <div class="time-limited-card-reward"><span style="font-size:10px">up to</span> <strong>${rewardVal}</strong></div>
      </div>
      <div class="time-limited-card-timer">\u23F0 23:14:02</div>
    </div>
  </div>`;
}

// Gift Cards (Home) — 165x128 blue accent card
export function renderGiftCardHomeCard(brand) {
  const logo = getLogo(brand.name);
  return `<div class="giftcard-home-card">
    <div class="giftcard-home-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="giftcard-home-card-name">${brand.name}</div>
    <div class="giftcard-home-card-reward">${brand.reward}</div>
  </div>`;
}

// Don't Miss Out — bonus card (static, no state variants)
export function renderDontMissOutSection(dmoData) {
  const milestones = dmoData.bonus.milestones.map(m =>
    `<div class="dmo-milestone-box"><div class="ms-label">${m.label}</div><div class="ms-value">${m.value}</div></div>`
  ).join('');

  return `<div class="dmo-bonus-card">
    <div class="dmo-bonus-pill">\u2B50 ${dmoData.bonus.pill}</div>
    <div class="dmo-title">${dmoData.bonus.title}</div>
    <div class="dmo-sub">${dmoData.bonus.subtitle}</div>
    <div class="dmo-milestones">${milestones}</div>
    <button class="dmo-cta-btn">${dmoData.bonus.ctaText}</button>
  </div>`;
}

// Previously Shopped — 36px logo chip
export function renderPreviouslyShoppedChip(brand) {
  const logo = getLogo(brand.name);
  return `<div class="prev-shopped-chip">
    <div class="ps-logo"><img src="${logo}" alt="${brand.name}"></div>
    <span>${brand.name}</span>
  </div>`;
}

// ═══════════════════════════════════════════════════
// GIFT CARDS PAGE RENDERERS
// ═══════════════════════════════════════════════════

// GC Search Bar trigger
export function renderGcSearchBar() {
  return `<div class="gc-search-bar" id="gc-search-trigger">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
    <span class="gc-search-placeholder">Shops mit Cashback finden</span>
  </div>`;
}

// GC My Card — 70x70 thumbnail with amount
export function renderGcMyCard(brand) {
  const logo = getLogo(brand.name);
  return `<div class="gc-my-card">
    <div class="gc-my-card-logo"><img src="${logo}" alt="${brand.name}"></div>
    <div class="gc-my-card-amount">${brand.amount}</div>
  </div>`;
}

// GC Featured Carousel slide — full-width card
export function renderGcFeaturedSlide(brand, gcBadgeAmount) {
  const logo = getLogo(brand.name);
  const displayName = brand.name.replace(' Gift Card', '');
  const boosted = brand.boosted ? `<div class="gc-featured-boosted"><span class="gc-boosted-dot"></span> Boosted</div>` : '';
  return `<div class="gc-featured-slide">
    <div class="gc-featured-slide-bg"><img src="${logo}" alt="${displayName}"></div>
    ${boosted}
    ${gcBadgeHTML(gcBadgeAmount)}
    <div class="gc-featured-slide-info">
      <div class="gc-featured-slide-logo"><img src="${logo}" alt="${displayName}"></div>
      <div class="gc-featured-slide-text">
        <div class="gc-featured-slide-name">${displayName}</div>
        <div class="gc-featured-slide-location">${brand.location || 'Online'}</div>
      </div>
    </div>
    <div class="gc-featured-slide-cashback">
      <span class="gc-lightning-icon">\u26A1</span>
      <span>${brand.reward} Cashback</span>
    </div>
  </div>`;
}

// GC Popular Card — 3-col grid item
export function renderGcPopularCard(brand, gcBadgeAmount) {
  const logo = getLogo(brand.name);
  const displayName = brand.name.replace(' Gift Card', '');
  const boosted = brand.boosted ? `<div class="gc-popular-boosted"><span class="gc-boosted-dot"></span> Boosted</div>` : '';
  return `<div class="gc-popular-card">
    ${gcBadgeHTML(gcBadgeAmount)}
    <div class="gc-popular-card-img">
      <img src="${logo}" alt="${displayName}">
      ${boosted}
    </div>
    <div class="gc-popular-card-info">
      <div class="gc-popular-card-name">${displayName}</div>
      <div class="gc-popular-card-location">${brand.location || 'Online'}</div>
      <div class="gc-popular-card-cashback">
        <span class="gc-lightning-icon">\u26A1</span>
        <span>${brand.reward} Cashback</span>
      </div>
    </div>
  </div>`;
}

// GC All Card — full-width list row
export function renderGcAllCard(brand, gcBadgeAmount) {
  const logo = getLogo(brand.name);
  const displayName = brand.name.replace(' Gift Card', '');
  return `<div class="gc-all-card">
    ${gcBadgeHTML(gcBadgeAmount)}
    <div class="gc-all-card-logo"><img src="${logo}" alt="${displayName}"></div>
    <div class="gc-all-card-info">
      <div class="gc-all-card-name">${displayName}</div>
      <div class="gc-all-card-location">${brand.location || 'Online'}</div>
      <div class="gc-all-card-cashback">
        <span class="gc-lightning-icon">\u26A1</span>
        <span>${brand.reward} Cashback</span>
      </div>
    </div>
  </div>`;
}

// GC Search Overlay — full-screen search modal
export function renderGcSearchOverlay() {
  return `<div class="gc-search-overlay" id="gc-search-overlay">
    <div class="gc-search-overlay-header">
      <div class="gc-search-input-row">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <input type="text" id="gc-search-input" placeholder="Shops mit Cashback finden" autocomplete="off">
        <button class="gc-search-close" id="gc-search-close">Abbrechen</button>
      </div>
    </div>
    <div class="gc-search-body">
      <div class="gc-search-recent" id="gc-search-recent">
        <div class="gc-search-recent-title">K\u00FCrzlich besucht</div>
      </div>
      <div class="gc-search-results" id="gc-search-results"></div>
    </div>
  </div>`;
}
