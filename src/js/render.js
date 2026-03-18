// ═══════════════════════════════════════════════════
// MAIN RENDER ORCHESTRATOR
// ═══════════════════════════════════════════════════
import { brands, getChipLogo, topCashbackBrands, previouslyShoppedBrands, dontMissOut, myGiftCards } from './data.js';
import { getStateConfig } from './state.js';
import {
  renderPopularCard,
  renderFeaturedCard,
  renderGridCard,
  renderListCard,
  renderCouponCard,
  renderAllOffersCard,
  renderBoostedCard,
  renderTopCashbackCard,
  renderTodaysDealsFeatured,
  renderTimeLimitedCard,
  renderGiftCardHomeCard,
  renderDontMissOutSection,
  renderPreviouslyShoppedChip,
  renderJourneyTracker,
  renderGcJourneyTracker,
  renderHomeJourneyTeaser,
  renderGcSearchBar,
  renderGcMyCard,
  renderGcFeaturedSlide,
  renderGcPopularCard,
  renderGcAllCard,
  renderGcSearchOverlay,
} from './renderers.js';

export function render() {
  const stateConfig = getStateConfig();
  const badgeAmount = stateConfig.badgeAmount;
  const gcBadgeAmount = stateConfig.gcBadgeAmount;

  // ═══ JOURNEY TRACKERS ═══
  const cbTrackerEl = document.getElementById('cb-journey-tracker');
  if (cbTrackerEl) cbTrackerEl.innerHTML = renderJourneyTracker(stateConfig);

  const gcTrackerEl = document.getElementById('gc-journey-tracker');
  if (gcTrackerEl) gcTrackerEl.innerHTML = renderGcJourneyTracker(stateConfig);

  // ═══ HOME PAGE ═══

  // Journey Teaser (shows both CB + GC progress)
  const teaserEl = document.getElementById('home-journey-teaser');
  if (teaserEl) teaserEl.innerHTML = renderHomeJourneyTeaser(stateConfig);

  // Company chips with logos
  const chipData = [
    { name: 'Amazon', product: 'Samba Adidas II' },
    { name: 'Nike', product: 'Best Buy' },
    { name: 'eBay', product: 'Airpods Pro 2' },
    { name: 'Lieferando', product: 'Pizza Deal' },
  ];
  document.getElementById('home-chips').innerHTML = chipData.map(c =>
    `<div class="company-chip"><div class="chip-logo"><img src="${getChipLogo(c.name)}" alt="${c.name}"></div> ${c.product}</div>`
  ).join('');

  // S1: Popular Products — 4 cards, h-scroll
  document.getElementById('home-popular').innerHTML = brands.cashback.slice(0, 4).map(b =>
    renderPopularCard(b, false)).join('');

  // S2: Don't Miss Out — bonus card
  document.getElementById('home-dmo').innerHTML = renderDontMissOutSection(dontMissOut);

  // S3: Top Cashback — h-scroll small cards
  document.getElementById('home-top-cashback').innerHTML = topCashbackBrands.map(b =>
    renderTopCashbackCard(b)).join('');

  // S4: Today's Top Deals — 1 featured + 4 grid
  const todaysBrands = brands.cashback.slice(0, 5);
  document.getElementById('home-todays-featured').innerHTML = renderTodaysDealsFeatured(todaysBrands[0]);
  document.getElementById('home-todays-grid').innerHTML = todaysBrands.slice(1, 5).map(b =>
    renderGridCard(b, false)).join('');

  // S5: Time-Limited Deals — h-scroll gold-bordered
  document.getElementById('home-time-limited').innerHTML = brands.cashback.slice(0, 6).map(b =>
    renderTimeLimitedCard(b)).join('');

  // S6: Gift Cards — h-scroll blue accent
  document.getElementById('home-giftcards').innerHTML = brands.giftcards.slice(0, 6).map(b =>
    renderGiftCardHomeCard(b)).join('');

  // S7: Previously Shopped — logo chips
  document.getElementById('home-prev-shopped').innerHTML = previouslyShoppedBrands.map(b =>
    renderPreviouslyShoppedChip(b)).join('');

  // ═══ CASHBACK PAGE ═══

  // Featured Carousel — 5 gold cards
  document.getElementById('cb-featured-carousel').innerHTML = brands.cashback.slice(0, 5).map(b =>
    renderFeaturedCard(b, badgeAmount)).join('');

  // Limited Deals — 2-col, 8 cards + View More
  document.getElementById('cb-limited-deals').innerHTML =
    brands.cashback.slice(0, 8).map(b =>
      renderGridCard(b, true, badgeAmount)).join('') +
    `<div class="view-more-card"><div class="chest">\uD83C\uDF81</div>View More Limited Deals</div>`;

  // Boosted Deals — 2-col grid with boost badges
  const boostMultipliers = [3, 2, 4, 10, 3, 2];
  document.getElementById('cb-boosted-deals').innerHTML = brands.cashback.slice(0, 6).map((b, i) =>
    renderBoostedCard(b, boostMultipliers[i], badgeAmount)).join('');

  // Your Favorites — 2-col h-scroll (pairs of list cards)
  const cbFavBrands = brands.cashback.slice(0, 6);
  const cbCol1 = cbFavBrands.filter((_, i) => i % 2 === 0);
  const cbCol2 = cbFavBrands.filter((_, i) => i % 2 === 1);
  document.getElementById('cb-favorites').innerHTML =
    `<div class="favorites-col">${cbCol1.map((b, i) =>
      renderListCard(b, false, i === 0, badgeAmount)).join('')}</div>` +
    `<div class="favorites-col">${cbCol2.map(b =>
      renderListCard(b, false, false, badgeAmount)).join('')}</div>`;

  // Instant Cashback — 2-col wrap, 4 cards
  document.getElementById('cb-coupons').innerHTML = brands.cashback.slice(0, 4).map(b =>
    renderCouponCard(b, badgeAmount)).join('');

  // Trending Now — 2-row h-scroll
  const cbTrending = brands.cashback.slice(2, 10);
  document.getElementById('cb-trending-row1').innerHTML = cbTrending.slice(0, 4).map(b =>
    renderGridCard(b, false, badgeAmount)).join('');
  document.getElementById('cb-trending-row2').innerHTML = cbTrending.slice(4, 8).map(b =>
    renderGridCard(b, false, badgeAmount)).join('');

  // More Offers — h-scroll
  document.getElementById('cb-more-offers').innerHTML = brands.cashback.slice(4, 10).concat(brands.cashback.slice(0, 2)).map(b =>
    renderGridCard(b, false, badgeAmount)).join('');

  // All Offers — 3x3 grid
  document.getElementById('cb-alloffers').innerHTML = brands.cashback.slice(0, 9).map(b =>
    renderAllOffersCard(b, badgeAmount)).join('');

  // ═══ GIFT CARDS PAGE ═══

  // Search Bar
  document.getElementById('gc-search-container').innerHTML = renderGcSearchBar();

  // Search Overlay
  const overlayEl = document.getElementById('gc-overlay-container');
  if (overlayEl && !overlayEl.innerHTML) {
    overlayEl.innerHTML = renderGcSearchOverlay();
  }

  // My Gift Cards — h-scroll thumbnails
  document.getElementById('gc-my-cards').innerHTML =
    myGiftCards.map(b => renderGcMyCard(b)).join('') +
    `<div class="gc-my-card">
      <div class="gc-my-card-logo" style="display:flex;align-items:center;justify-content:center;font-size:24px">\uD83C\uDF81</div>
      <div class="gc-my-card-amount">Alle</div>
    </div>`;

  // Featured Carousel — boosted cards first
  const gcFeatured = brands.giftcards.filter(b => b.boosted).slice(0, 5);
  document.getElementById('gc-featured-carousel').innerHTML =
    gcFeatured.map(b => renderGcFeaturedSlide(b, gcBadgeAmount)).join('');

  // Dot indicators
  const dotsContainer = document.getElementById('gc-featured-dots');
  if (dotsContainer) {
    dotsContainer.innerHTML = gcFeatured.map((_, i) =>
      `<span class="gc-dot${i === 0 ? ' active' : ''}"></span>`
    ).join('');
  }

  // Popular Gift Cards — 3-col grid
  document.getElementById('gc-popular-grid').innerHTML =
    brands.giftcards.slice(0, 8).map(b => renderGcPopularCard(b, gcBadgeAmount)).join('') +
    `<div class="gc-popular-card gc-popular-view-all">
      <div class="gc-view-all-text">Alle<br>${brands.giftcards.length} Geschenkkarten</div>
    </div>`;

  // All Gift Cards count badge
  const gcCountEl = document.getElementById('gc-count');
  if (gcCountEl) gcCountEl.textContent = `${brands.giftcards.length} Geschenkkarten`;

  // All Gift Cards — full-width list
  document.getElementById('gc-all-list').innerHTML =
    brands.giftcards.map(b => renderGcAllCard(b, gcBadgeAmount)).join('');

  // Setup interactivity
  setupJourneyInfo();
  setupGcSearch();
  setupGcCarousel();
}

// ═══════════════════════════════════════════════════
// JOURNEY INFO POPUPS
// ═══════════════════════════════════════════════════

let journeyInfoBound = false;

function setupJourneyInfo() {
  if (journeyInfoBound) return;
  journeyInfoBound = true;

  document.addEventListener('click', (e) => {
    // CB Journey info
    if (e.target.closest('[data-journey-info]')) {
      const popup = document.getElementById('journey-info-popup');
      if (popup) popup.classList.add('active');
    }
    if (e.target.closest('[data-journey-info-close]')) {
      const popup = document.getElementById('journey-info-popup');
      if (popup) popup.classList.remove('active');
    }
    // GC Journey info
    if (e.target.closest('[data-gc-journey-info]')) {
      const popup = document.getElementById('gc-journey-info-popup');
      if (popup) popup.classList.add('active');
    }
    if (e.target.closest('[data-gc-journey-info-close]')) {
      const popup = document.getElementById('gc-journey-info-popup');
      if (popup) popup.classList.remove('active');
    }
  });
}

// ═══════════════════════════════════════════════════
// GIFT CARD PAGE INTERACTIVITY
// ═══════════════════════════════════════════════════

let gcSearchBound = false;

function setupGcSearch() {
  if (gcSearchBound) return;
  gcSearchBound = true;

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('#gc-search-trigger');
    if (trigger) {
      const overlay = document.getElementById('gc-search-overlay');
      const input = document.getElementById('gc-search-input');
      if (overlay) { overlay.classList.add('active'); input?.focus(); }
    }

    const closeBtn = e.target.closest('#gc-search-close');
    if (closeBtn) {
      const overlay = document.getElementById('gc-search-overlay');
      const input = document.getElementById('gc-search-input');
      const resultsEl = document.getElementById('gc-search-results');
      const recentEl = document.getElementById('gc-search-recent');
      if (overlay) overlay.classList.remove('active');
      if (input) input.value = '';
      if (resultsEl) resultsEl.innerHTML = '';
      if (recentEl) recentEl.style.display = '';
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id !== 'gc-search-input') return;
    const q = e.target.value.toLowerCase().trim();
    const resultsEl = document.getElementById('gc-search-results');
    const recentEl = document.getElementById('gc-search-recent');
    if (!q) {
      if (resultsEl) resultsEl.innerHTML = '';
      if (recentEl) recentEl.style.display = '';
      return;
    }
    if (recentEl) recentEl.style.display = 'none';
    const matches = brands.giftcards.filter(b =>
      b.name.toLowerCase().includes(q)
    );
    if (resultsEl) {
      resultsEl.innerHTML = matches.length
        ? matches.map(b => renderGcAllCard(b)).join('')
        : `<div class="gc-search-no-results">Keine Ergebnisse gefunden</div>`;
    }
  });
}

function setupGcCarousel() {
  const carousel = document.getElementById('gc-featured-carousel');
  const dotsEl = document.getElementById('gc-featured-dots');
  if (!carousel || !dotsEl) return;

  carousel.addEventListener('scroll', () => {
    const slideWidth = carousel.firstElementChild?.offsetWidth || 340;
    const gap = 12;
    const index = Math.round(carousel.scrollLeft / (slideWidth + gap));
    dotsEl.querySelectorAll('.gc-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  });
}
