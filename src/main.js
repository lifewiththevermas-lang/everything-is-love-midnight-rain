import {
  LANDMARKS,
  NEIGHBORHOOD_SPOTS,
  OBSTACLES,
  ORDERS,
  ROAD_Y,
  SHADOW_ALCOVE,
  STREET_ENCOUNTERS,
} from './data/shiftData.js';
import { getStrings } from './data/i18n.js';
import {
  buildShareUrl,
  computeArchetype,
  detectInitialLang,
  getEffectiveHomeName,
  getMealInfo,
  MEALS,
  parsePersonalization,
  sanitizeText,
} from './data/personalize.js';
import { AudioEngine } from './engine/audio.js';
import { InputManager } from './engine/input.js';
import { PoliceVan } from './engine/policeVan.js';
import { Scooter } from './engine/scooter.js';
import { TelemetryEngine } from './engine/telemetry.js';
import { TrafficManager } from './engine/traffic.js';
import { MapRenderer } from './render/mapRenderer.js';
import { WorldRenderer } from './render/worldRenderer.js';
import { HudManager } from './ui/hud.js';
import { downloadPostcardPng } from './ui/postcardExporter.js';
import { VignetteController } from './ui/vignetteController.js';

const YT_PLAYLIST = [
  {
    id: '4gA5iaZ11lU',
    shortEn: 'La Chona',
    shortEs: 'La Chona',
    title: 'La Chona',
    artist: 'Los Tucanes de Tijuana',
  },
  {
    id: 'N8NcQzMQN_U',
    shortEn: 'Christmas',
    shortEs: 'Navidad',
    title: 'Feliz Navidad',
    artist: 'José Feliciano',
  },
  {
    id: 'oafxkMv4xnc',
    shortEn: 'Bairan',
    shortEs: 'Bairan',
    title: 'Bairan — Animated Love Story',
    artist: 'Banjaare',
  },
];

class MidnightRainGame {
  constructor() {
    this.canvas = document.getElementById('world-canvas');
    this.audio = new AudioEngine();
    this.input = new InputManager();
    this.scooter = new Scooter();
    this.policeVan = new PoliceVan();
    this.telemetry = new TelemetryEngine();
    this.traffic = new TrafficManager();
    this.world = new WorldRenderer(this.canvas);
    this.hud = new HudManager();
    this.vignette = new VignetteController(this.audio);
    this.mapRenderer = new MapRenderer(
      document.getElementById('minimap-canvas'),
      document.getElementById('town-map-canvas')
    );

    // Language & Zero-Backend Personalization from URLSearchParams
    this.lang = detectInitialLang();
    this.config = parsePersonalization();

    // Overlays & Buttons
    this.titleOverlay = document.getElementById('title-overlay');
    this.orderSlipOverlay = document.getElementById('order-slip-overlay');
    this.townMapOverlay = document.getElementById('town-map-overlay');
    this.finaleOverlay = document.getElementById('finale-overlay');
    this.personalizeOverlay = document.getElementById('personalize-overlay');
    this.infoOverlay = document.getElementById('info-overlay');
    this.adminOverlay = document.getElementById('admin-telemetry-overlay');
    this.adminAuthGate = document.getElementById('admin-auth-gate');
    this.adminGateTitle = document.getElementById('admin-gate-title');
    this.adminGateDesc = document.getElementById('admin-gate-desc');
    this.adminMetricsBody = document.getElementById('admin-metrics-body');

    this.btnStart = document.getElementById('btn-start-game');
    this.btnAcceptOrder = document.getElementById('btn-accept-order');
    this.btnSlipDinner = document.getElementById('btn-slip-dinner');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnSavePostcard = document.getElementById('btn-save-postcard');
    this.btnAudio = document.getElementById('btn-audio');
    this.btnEndTrip = document.getElementById('btn-end-trip');
    this.btnMap = document.getElementById('btn-map');
    this.btnCloseMap = document.getElementById('btn-close-map');
    this.minimapPanel = document.getElementById('minimap-panel');
    this.floatingPromptBtn = document.getElementById('floating-prompt');

    // Language & Info / Personalize Buttons
    this.btnLangHud = document.getElementById('btn-lang-hud');
    this.btnLangTitle = document.getElementById('btn-lang-title');
    this.btnOpenInfo = document.getElementById('btn-open-info');
    this.btnCloseInfo = document.getElementById('btn-close-info');
    this.btnOpenPersTitle = document.getElementById('btn-open-personalize-title');
    this.btnOpenPersFinale = document.getElementById('btn-open-personalize-finale');
    this.btnClosePers = document.getElementById('btn-close-personalize');
    this.persForm = document.getElementById('personalize-form');
    this.inputHome = document.getElementById('input-home');
    this.inputMeal = document.getElementById('input-meal');
    this.inputFrom = document.getElementById('input-from');
    this.inputTo = document.getElementById('input-to');
    this.inputTheme = document.getElementById('input-theme');
    this.inputColor = document.getElementById('input-color');
    this.inputWish = document.getElementById('input-wish');
    this.wishCounter = document.getElementById('wish-counter');
    this.persUrlPreview = document.getElementById('pers-url-preview');
    this.persStatusMsg = document.getElementById('pers-status-msg');
    this.btnCopyGiftLink = document.getElementById('btn-copy-gift-link');
    this.btnWhatsappShare = document.getElementById('btn-whatsapp-share');
    this.btnNativeShare = document.getElementById('btn-native-share');

    // On-Screen Touch Controls Elements
    this.btnTouchToggle = document.getElementById('btn-touch-toggle');
    this.touchToggleLabel = document.getElementById('touch-toggle-label');
    this.touchDrivePad = document.getElementById('touch-drive-pad');
    this.touchActionPad = document.getElementById('touch-action-pad');
    this.btnTouchLeft = document.getElementById('btn-touch-left');
    this.btnTouchRight = document.getElementById('btn-touch-right');
    this.btnTouchHop = document.getElementById('btn-touch-hop');
    this.btnTouchBrake = document.getElementById('btn-touch-brake');
    this.btnTouchHonk = document.getElementById('btn-touch-honk');
    this.btnTouchMap = document.getElementById('btn-touch-map');
    this.btnTouchInteract = document.getElementById('btn-touch-interact');
    this.touchControlsUserOverride = null;
    this.touchControlsEnabled = false;

    // Custom Audio File Picker & Mini YouTube Widget
    this.customSongInput = document.getElementById('custom-song-input');
    this.customSongStatus = document.getElementById('custom-song-status');
    this.customSongName = document.getElementById('custom-song-name');
    this.btnClearSong = document.getElementById('btn-clear-song');

    this.btnYtMusic = document.getElementById('btn-yt-music');
    this.ytBtnLabel = document.getElementById('yt-btn-label');
    this.ytPopover = document.getElementById('yt-player-popover');
    this.ytIframeHost = document.getElementById('yt-iframe-host');
    this.ytTrackBadge = document.getElementById('yt-track-badge');
    this.ytTrackTitle = document.getElementById('yt-track-title');
    this.ytTrackSub = document.getElementById('yt-track-sub');
    this.ytExtLink = document.getElementById('yt-ext-link');
    this.ytQueueDots = document.getElementById('yt-queue-dots');
    this.btnYtPrev = document.getElementById('btn-yt-prev');
    this.btnYtNext = document.getElementById('btn-yt-next');
    this.btnYtMin = document.getElementById('btn-yt-min');
    this.btnYtStop = document.getElementById('btn-yt-stop');
    this.ytIframe = null;
    this.ytPlayer = null;
    this.ytPlayerReady = false;
    this.ytApiPromise = null;
    this.ytTrackIndex = 0; // Strictly ordered: 0 = La Chona, 1 = Christmas, 2 = Bairan
    this.ytErrorSkipCount = 0;
    this.ytStatusHint = '';
    this.ytUserPaused = false;
    this.ytSessionToken = 0;
    this.ytOpen = false;
    this.ytLoaded = false;

    // Game State
    this.mode = 'TITLE'; // TITLE | ORDER_SLIP | RIDING | VIGNETTE | MAP | FINALE
    this.modeBeforeMap = 'RIDING';
    this.phase = 'TO_CHEF'; // TO_CHEF | TO_CUSTOMER | RIDE_HOME
    this.orderIndex = 0;
    this.ordersCompleted = 0;
    this.pickupTimer = 0;
    this.hearts = 0;
    this.helpedEncounters = new Set();
    this.careScores = [];
    this.bountiesCompleted = 0;
    this.guitarPassbyCooldown = 0;
    this.churchBellCooldown = 0;
    this.truckSplashCooldown = 0;
    this.honkCooldown = 0;
    this.bartoJumpTimer = 0;
    this.bartoPetted = false;
    this.bartoHonked = false;
    this.coachGreeted = false;
    this.coachBubbleTimer = 0;
    this.hoodSpotToasted = new Set();
    this.landmarkMomentToasted = new Set();
    this.devilTemptedOrder = false;
    this.shadowDevil = {
      peek: 0,
      duck: 0,
      holdTimer: 0,
      duckTimer: 0,
      whisperTimer: 0,
      discovered: false,
      cooldown: 0,
    };
    this.activeInteraction = null;
    this.lastFinaleData = null;
    this.lastTime = performance.now();

    this._bindEvents();
    this._bindPersonalizeEvents();
    this._bindAdminTelemetry();
    this._bindTouchControls();
    this._syncTouchControlsAuto();
    this._applyLanguageAndPersonalization();
    this._syncAdminHash();
    this._loop(this.lastTime);
  }

  get homeName() {
    return getEffectiveHomeName(this.config, this.lang);
  }

  get s() {
    return getStrings(this.lang);
  }

  _telemetryProps() {
    return {
      langMode: this.lang,
      customHomeUsed: Boolean(this.config && this.config.customHome),
    };
  }

  _isAnySubModalOpen() {
    const persOpen = this.personalizeOverlay && !this.personalizeOverlay.classList.contains('hidden');
    const infoOpen = this.infoOverlay && !this.infoOverlay.classList.contains('hidden');
    const adminOpen = this.adminOverlay && !this.adminOverlay.classList.contains('hidden');
    return Boolean(persOpen || infoOpen || adminOpen);
  }

  _clearAdminMetricDisplays() {
    const ids = ['adm-shifts', 'adm-deliveries', 'adm-finale-rate'];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = '—';
    });
    const splitEl = document.getElementById('adm-lang-split');
    if (splitEl) splitEl.textContent = 'EN —% · ES —%';
    const updatedEl = document.getElementById('adm-last-updated');
    if (updatedEl) updatedEl.textContent = 'Last Updated: —';
  }

  _bindAdminTelemetry() {
    const closeBtns = [
      document.getElementById('btn-close-admin'),
      document.getElementById('btn-admin-dismiss'),
      document.getElementById('btn-admin-close-ok'),
    ];
    closeBtns.forEach((btn) => {
      if (btn) btn.addEventListener('click', () => this._closeAdminTelemetry());
    });

    if (this.adminOverlay) {
      this.adminOverlay.addEventListener('click', (e) => {
        if (e.target === this.adminOverlay) this._closeAdminTelemetry();
      });
    }

    const retryBtn = document.getElementById('btn-admin-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => this._loadAdminTelemetry());
    }
    const refreshBtn = document.getElementById('btn-admin-refresh');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => this._loadAdminTelemetry());
    }

    window.addEventListener('hashchange', () => this._syncAdminHash());
  }

  _isAdminUrlActive() {
    if (window.location.hash === '#admin') return true;
    try {
      return new URLSearchParams(window.location.search).get('admin') === '1';
    } catch {
      return false;
    }
  }

  _syncAdminHash() {
    if (this._isAdminUrlActive()) {
      this._openAdminTelemetry();
    } else if (this.adminOverlay && !this.adminOverlay.classList.contains('hidden')) {
      this.adminOverlay.classList.add('hidden');
      this.adminOverlay.setAttribute('aria-hidden', 'true');
      this._clearAdminMetricDisplays();
    }
  }

  _openAdminTelemetry() {
    if (!this.adminOverlay) return;
    this.scooter.vx = 0;
    this.input.releaseAllVirtual();
    this.adminOverlay.classList.remove('hidden');
    this.adminOverlay.setAttribute('aria-hidden', 'false');
    this._loadAdminTelemetry();
  }

  _closeAdminTelemetry() {
    if (this.adminOverlay) {
      this.adminOverlay.classList.add('hidden');
      this.adminOverlay.setAttribute('aria-hidden', 'true');
    }
    this._clearAdminMetricDisplays();
    if (this.adminMetricsBody) this.adminMetricsBody.classList.add('hidden');
    if (this.adminAuthGate) this.adminAuthGate.classList.remove('hidden');
    if (this._isAdminUrlActive()) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('admin');
        url.hash = '';
        window.history.replaceState(null, '', url.pathname + url.search);
      } catch {
        // Ignore history restriction
      }
    }
    this.input.clearPressed();
  }

  async _loadAdminTelemetry() {
    // Always reset to locked state and clear metric displays before checking server-side admin cookie
    this._clearAdminMetricDisplays();
    if (this.adminMetricsBody) this.adminMetricsBody.classList.add('hidden');
    if (this.adminAuthGate) this.adminAuthGate.classList.remove('hidden');
    if (this.adminGateTitle) this.adminGateTitle.textContent = 'Checking Admin Session…';
    if (this.adminGateDesc) {
      this.adminGateDesc.textContent =
        'Verifying server-side admin cookie before displaying aggregate telemetry counters.';
    }

    const res = await this.telemetry.fetchAdminSummary();
    if (!this.adminOverlay || this.adminOverlay.classList.contains('hidden')) return;

    if (!res.authorized || !res.summary) {
      if (this.adminGateTitle) this.adminGateTitle.textContent = 'Admin Session Required';
      if (this.adminGateDesc) {
        this.adminGateDesc.textContent =
          'No verified server-side admin session cookie was found. Telemetry counts stay hidden unless authenticated.';
      }
      return;
    }

    const sum = res.summary;
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText('adm-shifts', String(sum.totalShiftsStarted));
    setText('adm-deliveries', String(sum.completedDeliveries));
    setText('adm-finale-rate', `${sum.finaleRate}%`);
    setText('adm-lang-split', `EN ${sum.langSplit.enPct}% · ES ${sum.langSplit.esPct}%`);

    const enBar = document.getElementById('adm-lang-en-bar');
    const esBar = document.getElementById('adm-lang-es-bar');
    if (enBar) enBar.style.width = `${sum.langSplit.enPct}%`;
    if (esBar) esBar.style.width = `${sum.langSplit.esPct}%`;

    let formattedTime = sum.lastUpdated || '—';
    try {
      const d = new Date(sum.lastUpdated);
      if (!Number.isNaN(d.getTime())) {
        formattedTime = d.toLocaleString();
      }
    } catch {
      // Keep ISO timestamp fallback
    }
    setText('adm-last-updated', `Last Updated: ${formattedTime}`);
    const sourceLabel =
      sum.source === 'server'
        ? 'Server Aggregate'
        : sum.source === 'live-counter'
          ? 'Live Play Counter'
          : 'Local Dev Fallback';
    setText('adm-source-badge', sourceLabel);

    if (this.adminAuthGate) this.adminAuthGate.classList.add('hidden');
    if (this.adminMetricsBody) this.adminMetricsBody.classList.remove('hidden');
  }

  _applyLanguageAndPersonalization() {
    const s = this.s;
    const home = this.homeName;
    const meal = getMealInfo(this.config.meal, this.lang);

    document.documentElement.lang = this.lang === 'es' ? 'es-MX' : 'en';
    document.title = s.docTitle;

    // Sync HUD & Vignette context
    this.hud.setContext({ lang: this.lang, homeName: home });
    this.vignette.setContext({ lang: this.lang, riderColor: this.config.color });
    this.hud.setAudioMuted(this.audio.muted);

    // Sync both EN | ES toggle pills
    [this.btnLangHud, this.btnLangTitle].forEach((btn) => {
      if (!btn) return;
      btn.querySelectorAll('.lang-opt').forEach((span) => {
        span.classList.toggle('active', span.dataset.lang === this.lang);
      });
    });

    // Title Screen localized text
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText('title-kicker', s.titleKicker);
    setText('game-title', s.gameTitle);
    setText('game-subtitle', s.gameSubtitle);
    setText('title-desc', s.titleDesc);
    setText('chip-tacos', s.chipTacos);
    setText('chip-gym', s.chipGym);
    setText('chip-lights', s.chipLights);
    setText('chip-feast', s.chipFeast);
    setText('start-btn-text', s.startBtn);
    setText('btn-load-song', s.loadSongBtn);
    setText('btn-open-personalize-title', s.personalizeBtn);
    setText('title-hint', s.titleHint);
    setText('title-disclaimer', `${s.disclaimerLines[0]} · ${s.creditLine}`);

    // Show personalized gift banner on Title Screen when URL params customize home/from/to/wish
    const giftBanner = document.getElementById('title-gift-banner');
    if (giftBanner) {
      const hasCustom = Boolean(this.config.customHome || this.config.from || this.config.to || this.config.wish);
      if (hasCustom) {
        const fromTo = s.fromToLine(this.config.from, this.config.to);
        giftBanner.textContent = fromTo
          ? `🎁 ${home} · ${fromTo} · ${meal.icon} ${meal.label}`
          : `🎁 ${home} · ${meal.icon} ${meal.label}`;
        giftBanner.classList.remove('hidden');
      } else {
        giftBanner.classList.add('hidden');
      }
    }

    // HUD Labels
    setText('hearts-label', s.heartsLabel);
    setText('end-trip-label', s.endTripBtn);
    if (this.btnEndTrip) this.btnEndTrip.title = s.endTripTitle(home);
    setText('yt-prev-label', s.ytPrev);
    setText('yt-next-label', s.ytNext);
    this._syncYoutubeTrackUI();
    if (this.touchToggleLabel) {
      this.touchToggleLabel.textContent = this.touchControlsEnabled ? s.controlsOn : s.controlsOff;
    }
    setText('map-btn-text', s.mapBtn);
    setText('minimap-title', s.minimapTitle);
    setText('ctrl-ride', s.ctrlRide);
    setText('ctrl-hop', s.ctrlHop);
    setText('ctrl-brake', s.ctrlBrake);
    setText('ctrl-act', s.ctrlAct);
    setText('ctrl-map', s.ctrlMap);
    setText('ctrl-honk', s.ctrlHonk);
    setText('touch-hop-label', s.touchHop);
    setText('touch-left-label', s.touchLeft);
    setText('touch-ride-label', s.touchRide);
    setText('touch-honk-label', s.touchHonk);
    setText('touch-map-label', s.touchMap);
    setText('touch-brake-label', s.touchBrake);

    // Map Modal Labels
    setText('map-eyebrow', s.mapEyebrow);
    setText('map-title', s.mapTitle);
    setText('map-close-label', s.mapClose);
    setText('legend-rider', s.legendRider);
    setText('legend-home', home);
    setText('legend-gym', s.legendGym);
    setText('legend-chef', s.legendChef);
    setText('legend-church', s.legendChurch);
    setText('legend-police', s.legendPolice);
    setText('legend-devil', s.legendDevil);
    setText('legend-customers', s.legendCustomers);
    setText('legend-kindness', s.legendKindness);
    setText('legend-spots', s.legendSpots);
    setText('legend-done', s.legendDone);

    // Order Slip Static Labels
    setText('slip-stat-window-lbl', s.slipPickupWindow);
    setText('slip-stat-trait-lbl', s.slipDishTrait);
    setText('slip-stat-reward-lbl', s.slipReward);
    if (this.btnSlipDinner) {
      this.btnSlipDinner.textContent = s.slipJoinDinner(home);
    }
    if (this.mode === 'ORDER_SLIP' && this.currentOrder) {
      this._refreshOrderSlipLabels();
    }

    // Personalize Modal Labels
    setText('pers-eyebrow', s.personalizeEyebrow);
    setText('pers-title', s.personalizeTitle);
    setText('pers-desc', s.personalizeDesc);
    setText('lbl-home', s.fieldHome);
    setText('lbl-theme', s.fieldTheme);
    setText('lbl-from', s.fieldFrom);
    setText('lbl-to', s.fieldTo);
    setText('lbl-wish', s.fieldWish);
    setText('lbl-meal', s.fieldMeal);
    setText('lbl-color', s.fieldColor);
    setText('btn-apply-personalize', s.btnApplyPreview);
    setText('btn-copy-gift-link', s.btnCopyLink);
    setText('btn-whatsapp-share', s.btnWhatsapp);
    setText('btn-native-share', s.btnNativeShare);
    if (this.inputHome) this.inputHome.placeholder = s.fieldHomePlaceholder;
    if (this.inputFrom) this.inputFrom.placeholder = s.fieldFromPlaceholder;
    if (this.inputTo) this.inputTo.placeholder = s.fieldToPlaceholder;
    if (this.inputWish) this.inputWish.placeholder = s.fieldWishPlaceholder;
    if (this.inputMeal) {
      Array.from(this.inputMeal.options).forEach((opt) => {
        const mi = MEALS[opt.value];
        if (mi) opt.textContent = `${mi.icon} ${this.lang === 'es' ? mi.es : mi.en}`;
      });
    }
    if (this.inputTheme) {
      const tMap = { terracotta: s.themeTerracotta, cream: s.themeCream, pine: s.themePine };
      Array.from(this.inputTheme.options).forEach((opt) => {
        if (tMap[opt.value]) opt.textContent = tMap[opt.value];
      });
    }
    if (this.inputColor) {
      const cMap = { red: s.colorRed, emerald: s.colorEmerald, gold: s.colorGold };
      Array.from(this.inputColor.options).forEach((opt) => {
        if (cMap[opt.value]) opt.textContent = cMap[opt.value];
      });
    }

    // Info & Disclaimers Modal
    setText('info-eyebrow', s.disclaimerEyebrow);
    setText('info-title', s.disclaimerTitle);
    setText('info-credit', s.creditLine);
    const infoList = document.getElementById('info-disclaimer-list');
    if (infoList) {
      infoList.innerHTML = '';
      s.disclaimerLines.forEach((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        infoList.appendChild(li);
      });
    }

    // Postcard Static Labels
    setText('postcard-eyebrow', s.postcardEyebrow);
    setText('stamp-top', s.postcardStampTop);
    setText('stamp-bottom', s.postcardStampBottom);
    setText('finale-hearts-label', s.postcardHeartsLabel);
    setText('stat-lbl-orders', s.postcardStatOrders);
    setText('stat-lbl-care', s.postcardStatCare);
    setText('stat-lbl-kindness', s.postcardStatKindness);
    setText('stat-lbl-bounties', s.postcardStatBounties);
    setText('btn-save-postcard', s.postcardSavePng);
    setText('btn-open-personalize-finale', s.personalizeBtn);
    setText('btn-play-again', s.postcardPlayAgain);
    setText('postcard-credit', s.creditLine);

    if (this.mode === 'FINALE') {
      this._renderFinalePostcardContents();
    }
  }

  toggleLanguage() {
    this.audio.unlock();
    this.lang = this.lang === 'es' ? 'en' : 'es';
    this.telemetry.track('lang_mode', this._telemetryProps());
    this._applyLanguageAndPersonalization();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  _openPersonalizeModal() {
    this.audio.unlock();
    this.input.releaseAllVirtual();
    if (this.inputHome) this.inputHome.value = this.config.customHome || '';
    if (this.inputFrom) this.inputFrom.value = this.config.from || '';
    if (this.inputTo) this.inputTo.value = this.config.to || '';
    if (this.inputWish) this.inputWish.value = this.config.wish || '';
    if (this.inputTheme) this.inputTheme.value = this.config.theme || 'terracotta';
    if (this.inputMeal) this.inputMeal.value = this.config.meal || 'tamales';
    if (this.inputColor) this.inputColor.value = this.config.color || 'red';
    if (this.persStatusMsg) this.persStatusMsg.classList.add('hidden');
    if (this.btnNativeShare) {
      this.btnNativeShare.classList.toggle('hidden', typeof navigator.share !== 'function');
    }
    this._updatePersonalizePreview();
    if (this.personalizeOverlay) this.personalizeOverlay.classList.remove('hidden');
  }

  _closePersonalizeModal() {
    if (this.personalizeOverlay) this.personalizeOverlay.classList.add('hidden');
    this.input.clearPressed();
  }

  _readPersonalizeForm() {
    return {
      customHome: sanitizeText(this.inputHome ? this.inputHome.value : '', 36),
      from: sanitizeText(this.inputFrom ? this.inputFrom.value : '', 32),
      to: sanitizeText(this.inputTo ? this.inputTo.value : '', 32),
      wish: sanitizeText(this.inputWish ? this.inputWish.value : '', 90),
      theme: this.inputTheme ? this.inputTheme.value : 'terracotta',
      meal: this.inputMeal ? this.inputMeal.value : 'tamales',
      color: this.inputColor ? this.inputColor.value : 'red',
    };
  }

  _updatePersonalizePreview() {
    const draft = this._readPersonalizeForm();
    if (this.wishCounter) {
      this.wishCounter.textContent = `${draft.wish.length} / 90`;
    }
    const url = buildShareUrl(draft, this.lang);
    if (this.persUrlPreview) {
      this.persUrlPreview.textContent = url;
    }
    if (this.btnWhatsappShare) {
      const home = getEffectiveHomeName(draft, this.lang);
      const text = this.s.whatsappText(home, url);
      this.btnWhatsappShare.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
    }
    return url;
  }

  _showPersStatus(msg) {
    if (!this.persStatusMsg) return;
    this.persStatusMsg.textContent = msg;
    this.persStatusMsg.classList.remove('hidden');
  }

  _bindPersonalizeEvents() {
    if (this.btnOpenPersTitle) {
      this.btnOpenPersTitle.addEventListener('click', () => this._openPersonalizeModal());
    }
    if (this.btnOpenPersFinale) {
      this.btnOpenPersFinale.addEventListener('click', () => this._openPersonalizeModal());
    }
    if (this.btnClosePers) {
      this.btnClosePers.addEventListener('click', () => this._closePersonalizeModal());
    }
    if (this.personalizeOverlay) {
      this.personalizeOverlay.addEventListener('click', (e) => {
        if (e.target === this.personalizeOverlay) this._closePersonalizeModal();
      });
    }

    const inputs = [
      this.inputHome,
      this.inputFrom,
      this.inputTo,
      this.inputWish,
      this.inputTheme,
      this.inputMeal,
      this.inputColor,
    ];
    inputs.forEach((el) => {
      if (!el) return;
      el.addEventListener('input', () => this._updatePersonalizePreview());
      el.addEventListener('change', () => this._updatePersonalizePreview());
    });

    if (this.persForm) {
      this.persForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.config = this._readPersonalizeForm();
        const url = buildShareUrl(this.config, this.lang);
        try {
          window.history.replaceState(null, '', url);
        } catch {
          // Ignore if sandboxed history restricts replaceState
        }
        this._applyLanguageAndPersonalization();
        this._showPersStatus(this.s.appliedToast(this.homeName));
      });
    }

    if (this.btnCopyGiftLink) {
      this.btnCopyGiftLink.addEventListener('click', async () => {
        const url = this._updatePersonalizePreview();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(url);
          } else {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          this._showPersStatus(this.s.copiedToast);
        } catch {
          this._showPersStatus(url);
        }
      });
    }

    if (this.btnNativeShare) {
      this.btnNativeShare.addEventListener('click', async () => {
        const draft = this._readPersonalizeForm();
        const url = this._updatePersonalizePreview();
        const home = getEffectiveHomeName(draft, this.lang);
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share({
              title: this.s.docTitle,
              text: this.s.whatsappText(home, ''),
              url,
            });
          } catch {
            // User cancelled share sheet
          }
        }
      });
    }

    // Info & Disclaimers Modal
    if (this.btnOpenInfo) {
      this.btnOpenInfo.addEventListener('click', () => {
        this.audio.unlock();
        if (this.infoOverlay) this.infoOverlay.classList.remove('hidden');
      });
    }
    if (this.btnCloseInfo) {
      this.btnCloseInfo.addEventListener('click', () => {
        if (this.infoOverlay) this.infoOverlay.classList.add('hidden');
      });
    }
    if (this.infoOverlay) {
      this.infoOverlay.addEventListener('click', (e) => {
        if (e.target === this.infoOverlay) this.infoOverlay.classList.add('hidden');
      });
    }
  }

  _isMobileOrTouchViewport() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return window.innerWidth <= 920 || (coarse && window.innerWidth <= 1180);
  }

  _setTouchControlsEnabled(enabled) {
    this.touchControlsEnabled = Boolean(enabled);
    document.body.classList.toggle('touch-controls-on', this.touchControlsEnabled);
    if (this.touchDrivePad) {
      this.touchDrivePad.classList.toggle('hidden', !this.touchControlsEnabled);
    }
    if (this.touchActionPad) {
      this.touchActionPad.classList.toggle('hidden', !this.touchControlsEnabled);
    }
    if (this.btnTouchToggle) {
      this.btnTouchToggle.classList.toggle('active', this.touchControlsEnabled);
    }
    if (this.touchToggleLabel) {
      this.touchToggleLabel.textContent = this.touchControlsEnabled ? this.s.controlsOn : this.s.controlsOff;
    }
    if (!this.touchControlsEnabled) {
      this.input.releaseAllVirtual();
    }
  }

  _syncTouchControlsAuto() {
    if (this.touchControlsUserOverride !== null) {
      this._setTouchControlsEnabled(this.touchControlsUserOverride);
      return;
    }
    this._setTouchControlsEnabled(this._isMobileOrTouchViewport());
  }

  _bindHoldPedal(el, code) {
    if (!el) return;
    let activePointerId = null;

    const release = (e) => {
      if (activePointerId === null) return;
      if (e && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      activePointerId = null;
      el.classList.remove('pressed');
      this.input.setVirtualDown(code, false);
    };

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.audio.unlock();
      activePointerId = e.pointerId;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic events without pointer capture support
      }
      el.classList.add('pressed');
      this.input.setVirtualDown(code, true);
    });

    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _bindTapButton(el, onTap) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.audio.unlock();
      el.classList.add('pressed');
      onTap();
    });
    const clear = () => el.classList.remove('pressed');
    el.addEventListener('pointerup', clear);
    el.addEventListener('pointercancel', clear);
    el.addEventListener('pointerleave', clear);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _bindTouchControls() {
    const unlockOnce = () => {
      this.audio.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    window.addEventListener('resize', () => this._syncTouchControlsAuto());

    if (this.btnTouchToggle) {
      this.btnTouchToggle.addEventListener('click', () => {
        this.audio.unlock();
        this.touchControlsUserOverride = !this.touchControlsEnabled;
        this._setTouchControlsEnabled(this.touchControlsUserOverride);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      });
    }

    // Holdable pedals (Left / Right / Soft Brake)
    this._bindHoldPedal(this.btnTouchLeft, 'ArrowLeft');
    this._bindHoldPedal(this.btnTouchRight, 'ArrowRight');
    this._bindHoldPedal(this.btnTouchBrake, 'Space');

    // Action tap buttons (Hop / Honk / Map / Collect Bounty & Interact)
    this._bindTapButton(this.btnTouchHop, () => {
      if (this.mode === 'RIDING') {
        this.input.triggerVirtualPress('ArrowUp');
      }
    });

    this._bindTapButton(this.btnTouchHonk, () => {
      this.triggerHonk();
    });

    this._bindTapButton(this.btnTouchMap, () => {
      if (this.mode === 'RIDING' || this.mode === 'MAP') {
        this.toggleTownMap();
      }
    });

    this._bindTapButton(this.btnTouchInteract, () => {
      if (this.mode === 'RIDING' && this.activeInteraction) {
        this._triggerInteraction(this.activeInteraction);
      } else {
        this.input.triggerVirtualPress('KeyE');
      }
    });

    if (this.floatingPromptBtn) {
      this.floatingPromptBtn.addEventListener('click', () => {
        this.audio.unlock();
        if (this.mode === 'RIDING' && this.activeInteraction) {
          this._triggerInteraction(this.activeInteraction);
        }
      });
    }
  }

  _bindEvents() {
    this.btnStart.addEventListener('click', () => this.startShift());
    this.btnAcceptOrder.addEventListener('click', () => this.acceptCurrentOrder());
    if (this.btnSlipDinner) {
      this.btnSlipDinner.addEventListener('click', () => this.endTripForDinner());
    }
    this.btnPlayAgain.addEventListener('click', () => this.startShift());
    if (this.btnSavePostcard) {
      this.btnSavePostcard.addEventListener('click', async () => {
        if (!this.lastFinaleData) return;
        const ok = await downloadPostcardPng(this.lastFinaleData);
        if (ok) {
          this.btnSavePostcard.textContent = `✓ ${this.s.postcardSavedToast}`;
          setTimeout(() => {
            if (this.btnSavePostcard) this.btnSavePostcard.textContent = this.s.postcardSavePng;
          }, 2400);
        }
      });
    }
    if (this.btnLangHud) {
      this.btnLangHud.addEventListener('click', () => this.toggleLanguage());
    }
    if (this.btnLangTitle) {
      this.btnLangTitle.addEventListener('click', () => this.toggleLanguage());
    }
    this.btnAudio.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.hud.setAudioMuted(muted);
      this._syncYoutubeMute(muted);
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    });
    this.btnMap.addEventListener('click', () => this.toggleTownMap());
    if (this.btnEndTrip) {
      this.btnEndTrip.addEventListener('click', () => this.endTripForDinner());
    }
    this.minimapPanel.addEventListener('click', () => this.toggleTownMap());
    this.btnCloseMap.addEventListener('click', () => this.closeTownMap());
    this.townMapOverlay.addEventListener('click', (e) => {
      if (e.target === this.townMapOverlay) {
        this.closeTownMap();
      }
    });

    // Unified physical keyboard Honk ('H' key) guarded against Ctrl/Meta/Alt and form inputs
    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) {
        return;
      }
      if (e.key === 'Escape' && this._isAnySubModalOpen()) {
        this._closePersonalizeModal();
        this._closeAdminTelemetry();
        if (this.infoOverlay) this.infoOverlay.classList.add('hidden');
        return;
      }
      if (e.key && e.key.toLowerCase() === 'h') {
        this.triggerHonk();
      }
    });

    // Local MP3 / M4A Custom Song File Picker (Bairan / Banjaare support)
    this.customSongInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const loadedName = this.audio.loadCustomTrack(file);
      if (loadedName) {
        this.customSongName.textContent = `♪ Loaded: ${loadedName}`;
        this.customSongStatus.classList.remove('hidden');
        this.audio.unlock();
        if (this.audio.muted) {
          this.audio.setMuted(false);
          this.hud.setAudioMuted(false);
        }
        this.audio.startCustomTrackPlayback();
      }
    });

    this.btnClearSong.addEventListener('click', () => {
      this.audio.clearCustomTrack();
      this.customSongInput.value = '';
      this.customSongStatus.classList.add('hidden');
    });

    // Mini YouTube 3-Track Playlist Controls (1. La Chona -> 2. Christmas -> 3. Bairan)
    this.btnYtMusic.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleYoutubeWidget();
    });
    if (this.ytPopover) {
      this.ytPopover.addEventListener('click', (e) => e.stopPropagation());
    }
    if (this.btnYtPrev) {
      this.btnYtPrev.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.stepYoutubeTrack(-1);
      });
    }
    if (this.btnYtNext) {
      this.btnYtNext.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.stepYoutubeTrack(1);
      });
    }
    if (this.btnYtMin) {
      this.btnYtMin.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.minimizeYoutubeWidget();
      });
    }
    this.btnYtStop.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.stopYoutubeWidget();
    });
  }

  _getCurrentYoutubeTrack() {
    return YT_PLAYLIST[this.ytTrackIndex] || YT_PLAYLIST[0];
  }

  _formatYoutubeBadge(idx = this.ytTrackIndex) {
    const track = YT_PLAYLIST[idx] || YT_PLAYLIST[0];
    const shortName = this.lang === 'es' ? track.shortEs : track.shortEn;
    return `${idx + 1}/${YT_PLAYLIST.length} • ${shortName}`;
  }

  _syncYoutubeTrackUI() {
    const track = this._getCurrentYoutubeTrack();
    const badge = this._formatYoutubeBadge(this.ytTrackIndex);
    if (this.ytBtnLabel) {
      this.ytBtnLabel.textContent = badge;
    }
    if (this.ytTrackBadge) {
      this.ytTrackBadge.textContent = badge;
    }
    if (this.ytTrackTitle) {
      this.ytTrackTitle.textContent = track.title;
    }
    if (this.ytTrackSub) {
      this.ytTrackSub.textContent = this.ytStatusHint || `${track.artist} · ${this.s.ytSub}`;
    }
    if (this.ytExtLink) {
      this.ytExtLink.href = `https://www.youtube.com/watch?v=${track.id}`;
    }
    if (this.ytQueueDots) {
      this.ytQueueDots.querySelectorAll('.yt-queue-dot').forEach((dot) => {
        dot.classList.toggle('active', Number(dot.dataset.idx) === this.ytTrackIndex);
      });
    }
  }

  _syncYoutubeMute(muted) {
    if (this.ytPlayer) {
      try {
        if (muted && typeof this.ytPlayer.mute === 'function') {
          this.ytPlayer.mute();
          return;
        }
        if (!muted && typeof this.ytPlayer.unMute === 'function') {
          this.ytPlayer.unMute();
          return;
        }
      } catch {
        // Fall through to postMessage fallback
      }
    }
    if (!this.ytIframe || !this.ytIframe.contentWindow) return;
    try {
      const func = muted ? 'mute' : 'unMute';
      this.ytIframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args: [] }),
        '*'
      );
    } catch {
      // Ignore cross-origin frame postMessage issues
    }
  }

  _ensureYoutubeApi() {
    if (window.YT && typeof window.YT.Player === 'function') {
      return Promise.resolve(window.YT);
    }
    if (this.ytApiPromise) {
      return this.ytApiPromise;
    }
    this.ytApiPromise = new Promise((resolve) => {
      let settled = false;
      const finish = (ytObj) => {
        if (settled) return;
        settled = true;
        resolve(ytObj);
      };

      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') {
          try {
            prevReady();
          } catch {
            // Ignore prior callback errors
          }
        }
        finish(window.YT && typeof window.YT.Player === 'function' ? window.YT : null);
      };

      const existing = document.querySelector('script[data-yt-iframe-api="1"]');
      if (!existing) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.dataset.ytIframeApi = '1';
        script.onerror = () => finish(null);
        document.head.appendChild(script);
      }

      setTimeout(() => {
        finish(window.YT && typeof window.YT.Player === 'function' ? window.YT : null);
      }, 4500);
    });
    return this.ytApiPromise;
  }

  _destroyYoutubePlayerInstance() {
    this.ytPlayerReady = false;
    if (this.ytPlayer) {
      try {
        if (typeof this.ytPlayer.destroy === 'function') {
          this.ytPlayer.destroy();
        }
      } catch {
        // Ignore teardown issues
      }
      this.ytPlayer = null;
    }
    this.ytIframe = null;
    if (this.ytIframeHost) {
      this.ytIframeHost.innerHTML = '';
    }
  }

  _mountFallbackYoutubeIframe(track) {
    this._destroyYoutubePlayerInstance();
    const iframe = document.createElement('iframe');
    const muteFlag = this.audio.muted ? 1 : 0;
    const originParam =
      window.location && /^https?:/.test(window.location.origin)
        ? `&origin=${encodeURIComponent(window.location.origin)}`
        : '';
    iframe.src = `https://www.youtube.com/embed/${track.id}?autoplay=1&playsinline=1&mute=${muteFlag}&rel=0&modestbranding=1&enablejsapi=1${originParam}`;
    iframe.title = `${track.title} — ${track.artist}`;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    this.ytIframeHost.appendChild(iframe);
    this.ytIframe = iframe;
  }

  async _startYoutubePlayback(resetToFirst = false) {
    if (resetToFirst) {
      this.ytTrackIndex = 0;
    }
    this.ytErrorSkipCount = 0;
    this.ytStatusHint = '';
    this.ytUserPaused = false;
    this.ytSessionToken += 1;
    const token = this.ytSessionToken;

    const track = this._getCurrentYoutubeTrack();
    this._syncYoutubeTrackUI();

    const YT = await this._ensureYoutubeApi();
    if (token !== this.ytSessionToken || !this.ytLoaded) return;

    if (!YT || typeof YT.Player !== 'function') {
      this._mountFallbackYoutubeIframe(track);
      return;
    }

    this._destroyYoutubePlayerInstance();
    const mountEl = document.createElement('div');
    mountEl.id = `yt-player-mount-${token}`;
    this.ytIframeHost.appendChild(mountEl);

    const playerVars = {
      autoplay: 1,
      playsinline: 1,
      rel: 0,
      modestbranding: 1,
      enablejsapi: 1,
      mute: this.audio.muted ? 1 : 0,
    };
    if (window.location && /^https?:/.test(window.location.origin)) {
      playerVars.origin = window.location.origin;
    }

    try {
      this.ytPlayer = new YT.Player(mountEl.id, {
        width: '100%',
        height: '152',
        videoId: track.id,
        playerVars,
        events: {
          onReady: (ev) => {
            if (token !== this.ytSessionToken || !this.ytLoaded) return;
            this.ytPlayerReady = true;
            try {
              this.ytIframe = typeof ev.target.getIframe === 'function' ? ev.target.getIframe() : null;
              if (this.audio.muted) {
                ev.target.mute();
              } else {
                ev.target.unMute();
              }
              if (!this.ytUserPaused && typeof ev.target.playVideo === 'function') {
                ev.target.playVideo();
              }
            } catch {
              // Respect browser autoplay policies gracefully
            }
          },
          onStateChange: (ev) => {
            if (token !== this.ytSessionToken || !this.ytLoaded) return;
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (ev.data === 1) {
              this.ytErrorSkipCount = 0;
              this.ytStatusHint = '';
              this.ytUserPaused = false;
              this._syncYoutubeTrackUI();
            } else if (ev.data === 2) {
              this.ytUserPaused = true;
            } else if (ev.data === 0) {
              this.ytUserPaused = false;
              this._advanceYoutubeTrack(1, false);
            }
          },
          onError: () => {
            if (token !== this.ytSessionToken || !this.ytLoaded) return;
            this.ytErrorSkipCount += 1;
            if (this.ytErrorSkipCount < YT_PLAYLIST.length) {
              this.ytStatusHint = this.s.ytSkippedHint;
              this._advanceYoutubeTrack(1, true);
            } else {
              // Full 3-track cycle failed — stop auto-skipping to prevent infinite loops
              this.ytStatusHint = this.s.ytAllFailedHint;
              this._syncYoutubeTrackUI();
            }
          },
        },
      });
    } catch {
      this._mountFallbackYoutubeIframe(track);
    }
  }

  _advanceYoutubeTrack(delta, fromError = false) {
    this.ytTrackIndex = (this.ytTrackIndex + delta + YT_PLAYLIST.length) % YT_PLAYLIST.length;
    if (!fromError) {
      this.ytErrorSkipCount = 0;
      this.ytStatusHint = '';
    }
    this.ytUserPaused = false;
    const track = this._getCurrentYoutubeTrack();
    this._syncYoutubeTrackUI();

    if (!this.ytLoaded) return;

    if (this.ytPlayerReady && this.ytPlayer && typeof this.ytPlayer.loadVideoById === 'function') {
      try {
        this.ytPlayer.loadVideoById(track.id);
        this._syncYoutubeMute(this.audio.muted);
        return;
      } catch {
        // Fall through to clean remount
      }
    }
    this._startYoutubePlayback(false);
  }

  stepYoutubeTrack(delta) {
    this.audio.unlock();
    if (!this.ytLoaded) {
      this.ytTrackIndex = (this.ytTrackIndex + delta + YT_PLAYLIST.length) % YT_PLAYLIST.length;
      this._syncYoutubeTrackUI();
      return;
    }
    this._advanceYoutubeTrack(delta, false);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  triggerHonk() {
    if (this.mode !== 'RIDING' || this.honkCooldown > 0 || this._isAnySubModalOpen()) return;
    this.honkCooldown = 0.16;

    // 1. Unlock Web Audio & play warm two-tone scooter horn
    this.audio.unlock();
    this.audio.playHorn();

    // 2. Visual cue: crisp "BEEP!" + scooter headlight flash
    this.scooter.triggerHonk();
    this.world.spawnFloatingText(this.scooter.x, ROAD_Y - 94, this.s.honkBeep, '#FFE89E');

    // 3. Honking near Puppy Barto makes him bark and hop happily!
    if (Math.abs(this.scooter.x - LANDMARKS.isaac.x) < 340) {
      this.bartoJumpTimer = 1.7;
      this.bartoHonked = true;
      this.audio.playPuppyBark();
      this.world.spawnFloatingText(LANDMARKS.isaac.x + 28, ROAD_Y - 72, this.s.bartoBark, '#FFD8A8');
    }

    // 4. Honking near the Shadowy Alcove startles the little devil so he ducks behind his stone archway!
    if (Math.abs(this.scooter.x - SHADOW_ALCOVE.x) < 320) {
      this.shadowDevil.duckTimer = 2.4;
      this.shadowDevil.holdTimer = 0;
      this.shadowDevil.whisperTimer = 0;
      this.audio.playShadowWhisper();
    }

    // 5. Honking near Officer Carolina's roaming police van triggers a friendly headlight flash & coffee check-in!
    if (Math.abs(this.scooter.x - this.policeVan.x) < 340) {
      this.audio.playPatrolChirp();
      this.policeVan.triggerGreeting();
      if (!this.policeVan.coffeeCheckedIn) {
        this._openCarolinaCoffeeCheckIn();
        return;
      }
      this.world.spawnFloatingText(
        this.policeVan.x,
        ROAD_Y - 96,
        this.lang === 'es' ? '☕ *destella faros* ¡Cuídate!' : '☕ *flashes headlights* Stay safe!',
        '#BEE6FF'
      );
    }

    // 6. Honking near passing local cars or trucks makes them flash headlights & tap a friendly horn back!
    const nearbyCar = this.traffic.triggerHonkNear(this.scooter.x);
    if (nearbyCar) {
      this.audio.playTrafficHorn(nearbyCar.type);
    }
  }

  toggleYoutubeWidget() {
    this.audio.unlock();
    if (!this.ytLoaded) {
      if (this.audio.muted) {
        this.audio.setMuted(false);
        this.hud.setAudioMuted(false);
      }
      this.ytLoaded = true;
      this.ytOpen = true;
      this.ytPopover.classList.remove('hidden');
      this.btnYtMusic.classList.add('playing');
      this.btnYtMusic.setAttribute('aria-pressed', 'true');
      this.audio.setYoutubeActive(true);
      this._startYoutubePlayback(true);
    } else if (!this.ytOpen) {
      this.ytOpen = true;
      this.ytPopover.classList.remove('hidden');
      this._syncYoutubeTrackUI();
    } else {
      this.stopYoutubeWidget();
      return;
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  minimizeYoutubeWidget() {
    if (!this.ytLoaded) return;
    this.ytOpen = false;
    this.ytPopover.classList.add('hidden');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  stopYoutubeWidget() {
    this.ytSessionToken += 1;
    this.ytLoaded = false;
    this.ytOpen = false;
    this.ytUserPaused = false;
    this.ytErrorSkipCount = 0;
    this.ytStatusHint = '';
    this._destroyYoutubePlayerInstance();
    this.ytPopover.classList.add('hidden');
    this.btnYtMusic.classList.remove('playing');
    this.btnYtMusic.setAttribute('aria-pressed', 'false');
    this._syncYoutubeTrackUI();
    this.audio.setYoutubeActive(false);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  toggleTownMap() {
    if (this._isAnySubModalOpen()) return;
    if (this.mode === 'MAP') {
      this.closeTownMap();
    } else if (this.mode === 'RIDING') {
      this.modeBeforeMap = this.mode;
      this.mode = 'MAP';
      this.scooter.vx = 0;
      this.input.releaseAllVirtual();
      this.townMapOverlay.classList.remove('hidden');
      this.audio.setRainIntensity(this.currentRainIntensity, true);
      this.input.clearPressed();
    }
  }

  closeTownMap() {
    if (this.mode !== 'MAP') return;
    this.townMapOverlay.classList.add('hidden');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.mode = this.modeBeforeMap || 'RIDING';
    this.audio.setRainIntensity(this.currentRainIntensity, false);
    this.input.clearPressed();
  }

  startShift() {
    this.audio.unlock();
    this.audio.playOrderBell();
    this.audio.setMusicMix('riding');
    this.audio.startCustomTrackPlayback();
    this.hud.setAudioMuted(this.audio.muted);
    this.telemetry.track('shift_start', this._telemetryProps());

    this.scooter.reset();
    this.policeVan.reset();
    this.traffic.reset();
    this.orderIndex = 0;
    this.ordersCompleted = 0;
    this.hearts = 0;
    this.helpedEncounters.clear();
    this.careScores = [];
    this.bountiesCompleted = 0;
    this.churchBellCooldown = 0;
    this.guitarPassbyCooldown = 0;
    this.truckSplashCooldown = 0;
    this.honkCooldown = 0;
    this.bartoJumpTimer = 0;
    this.bartoPetted = false;
    this.bartoHonked = false;
    this.coachGreeted = false;
    this.coachBubbleTimer = 0;
    this.hoodSpotToasted.clear();
    this.landmarkMomentToasted.clear();
    this.devilTemptedOrder = false;
    this.shadowDevil = {
      peek: 0,
      duck: 0,
      holdTimer: 0,
      duckTimer: 0,
      whisperTimer: 0,
      discovered: false,
      cooldown: 0,
    };
    this.phase = 'TO_CHEF';
    this.activeInteraction = null;

    this.titleOverlay.classList.add('hidden');
    this.townMapOverlay.classList.add('hidden');
    this.finaleOverlay.classList.add('hidden');
    this._closePersonalizeModal();
    if (this.infoOverlay) this.infoOverlay.classList.add('hidden');
    this.hud.setVisible(true);
    if (this.btnEndTrip) this.btnEndTrip.classList.remove('hidden');
    this.hud.setHearts(0, false);
    this.hud.updateBag(this.scooter, null);

    this._presentOrderSlip();
  }

  get currentOrder() {
    return ORDERS[this.orderIndex] || null;
  }

  get currentRainIntensity() {
    if (this.phase === 'RIDE_HOME') {
      const distHome = Math.abs(this.scooter.x - LANDMARKS.home.x);
      return 0.18 + Math.min(0.42, (distHome / 4200) * 0.42);
    }
    return this.currentOrder ? this.currentOrder.rainIntensity : 0.72;
  }

  get targetLandmarkId() {
    if (this.phase === 'RIDE_HOME') return 'home';
    if (this.phase === 'TO_CHEF') return 'chef';
    return this.currentOrder ? this.currentOrder.landmarkId : 'home';
  }

  _refreshOrderSlipLabels() {
    const order = this.currentOrder;
    if (!order) return;
    const s = this.s;
    const dest = LANDMARKS[order.landmarkId];
    document.getElementById('slip-order-num').textContent = s.slipEyebrow(order.number, ORDERS.length);
    document.getElementById('slip-dish-name').textContent = order.dish;
    document.getElementById('slip-customer-line').textContent = s.slipForCustomer(order.customerName, dest.name);
    document.getElementById('slip-note').textContent = order.note;
    document.getElementById('slip-pickup-time').textContent = `${order.pickupSeconds}s`;
    document.getElementById('slip-trait').textContent = order.trait;
    document.getElementById('slip-reward').textContent = s.slipHeartsUnit(order.baseHearts);

    const bountyTag = document.getElementById('slip-bounty-tag');
    if (order.superBounty) {
      bountyTag.textContent =
        order.superBounty.type === 'serenade' ? s.slipBountySerenade : s.slipBountyDinner;
      bountyTag.classList.remove('hidden');
    } else {
      bountyTag.classList.add('hidden');
    }

    const isNextDelivery = this.ordersCompleted > 0;
    if (this.btnAcceptOrder) {
      const label = isNextDelivery ? s.slipAcceptNext : s.slipAcceptFirst;
      this.btnAcceptOrder.innerHTML = `${label} <span class="btn-key">[E / Enter]</span>`;
    }
    if (this.btnSlipDinner) {
      this.btnSlipDinner.textContent = s.slipJoinDinner(this.homeName);
      this.btnSlipDinner.classList.toggle('hidden', !isNextDelivery);
    }
  }

  _presentOrderSlip() {
    const order = this.currentOrder;
    if (!order) {
      this._beginRideHome();
      return;
    }

    this.mode = 'ORDER_SLIP';
    this.phase = 'TO_CHEF';
    this.devilTemptedOrder = false;
    this.audio.setMusicMix('ducked');
    this.audio.setRainIntensity(order.rainIntensity, true);
    this.audio.playOrderBell();

    this._refreshOrderSlipLabels();
    this.hud.setShiftMeta(this.s.orderProgress(order.number, ORDERS.length), order.clockTime);
    this.hud.updateSignpost({
      objective: this.s.objIncoming(order.number, order.dish),
      deltaX: LANDMARKS.chef.x - this.scooter.x,
      targetName: LANDMARKS.chef.shortName,
      pickupTimer: null,
    });
    this.orderSlipOverlay.classList.remove('hidden');
    this.input.clearPressed();
  }

  acceptCurrentOrder() {
    if (this.mode !== 'ORDER_SLIP') return;
    const order = this.currentOrder;
    this.orderSlipOverlay.classList.add('hidden');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.mode = 'RIDING';
    this.phase = 'TO_CHEF';
    this.pickupTimer = order.pickupSeconds;
    this.audio.setMusicMix('riding');
    this.audio.setRainIntensity(order.rainIntensity, false);
    this.hud.showToast(this.s.toastRideToChef(order.dish), 2.8);
    this.input.clearPressed();
  }

  endTripForDinner() {
    if (this.phase === 'RIDE_HOME' || this.mode === 'TITLE' || this.mode === 'FINALE') return;
    this.audio.unlock();
    if (this.mode === 'MAP') {
      this.closeTownMap();
    }
    this.orderSlipOverlay.classList.add('hidden');
    if (this.vignette.active) {
      this.vignette.close();
    }
    if (this.scooter.carryingFood) {
      this.scooter.unloadFood();
    }
    this.input.releaseAllVirtual();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this._beginRideHome(true);
  }

  _beginRideHome(early = false) {
    const s = this.s;
    const meal = getMealInfo(this.config.meal, this.lang);
    this.phase = 'RIDE_HOME';
    this.mode = 'RIDING';
    if (this.btnEndTrip) this.btnEndTrip.classList.add('hidden');
    this.audio.setMusicMix('homecoming');
    this.audio.setRainIntensity(this.currentRainIntensity, false);
    this.audio.playHomecomingChord();
    this.hud.setShiftMeta(early ? s.headingToDinner : s.shiftComplete, '12:14 AM');
    this.hud.updateBag(this.scooter, null);
    this.hud.showToast(s.toastRideHome(this.homeName, `${meal.icon} ${meal.label}`), 4.4);
  }

  _addHearts(amount, worldX = this.scooter.x) {
    if (amount <= 0) return;
    this.hearts += amount;
    this.hud.setHearts(this.hearts, true);
    this.world.spawnHearts(worldX, ROAD_Y - 72, Math.min(10, amount + 2));
    this.world.spawnFloatingText(worldX, ROAD_Y - 102, `♥ +${amount}`, '#FF8A98');
  }

  _detectNearbyInteraction() {
    const x = this.scooter.x;
    const s = this.s;
    const meal = getMealInfo(this.config.meal, this.lang);

    // 1. Primary objective interaction takes priority if within door range
    const targetLm = LANDMARKS[this.targetLandmarkId];
    if (targetLm && Math.abs(x - targetLm.x) < 92) {
      if (this.phase === 'TO_CHEF') {
        return { type: 'chef', prompt: s.promptChef(this.currentOrder.dish) };
      }
      if (this.phase === 'TO_CUSTOMER') {
        return {
          type: 'deliver',
          prompt: s.promptDeliver(this.currentOrder.dish, this.currentOrder.customerName),
        };
      }
      if (this.phase === 'RIDE_HOME') {
        return { type: 'home', prompt: s.promptHome(this.homeName, meal.icon) };
      }
    }

    // 2. Pull up beside Officer Carolina's roaming patrol van for a warm night-watch coffee check-in
    if (Math.abs(x - this.policeVan.x) < 120) {
      return {
        type: 'police_van',
        prompt: this.policeVan.coffeeCheckedIn ? s.carolinaPromptWave : s.carolinaPromptNew,
      };
    }

    // 3. Nearby unhelped Street Kindness encounter
    for (const enc of STREET_ENCOUNTERS) {
      if (!this.helpedEncounters.has(enc.id) && Math.abs(x - enc.x) < 78) {
        return { type: 'encounter', encounter: enc, prompt: enc.prompt };
      }
    }

    return null;
  }

  _openCarolinaCoffeeCheckIn() {
    this.scooter.vx = 0;
    this.input.releaseAllVirtual();
    this.mode = 'VIGNETTE';
    this.hud.setPrompt(null, null);
    this.audio.setMusicMix('ducked');
    this.audio.setRainIntensity(this.currentRainIntensity, true);
    this.vignette.showPoliceCoffeeCheckIn((bonusHearts) => {
      if (bonusHearts > 0) {
        this.policeVan.coffeeCheckedIn = true;
        this.policeVan.triggerGreeting();
        this._addHearts(bonusHearts, this.policeVan.x);
        this.hud.showToast(this.s.carolinaToast(bonusHearts), 3.4);
      }
      this.mode = 'RIDING';
      this.audio.setMusicMix(this.phase === 'RIDE_HOME' ? 'homecoming' : 'riding');
      this.audio.setRainIntensity(this.currentRainIntensity, false);
    });
  }

  _triggerInteraction(interaction) {
    if (!interaction) return;
    const s = this.s;

    if (interaction.type === 'police_van') {
      this.audio.playPatrolChirp();
      this.policeVan.triggerGreeting();
      if (!this.policeVan.coffeeCheckedIn) {
        this._openCarolinaCoffeeCheckIn();
      } else {
        this.world.spawnFloatingText(
          this.policeVan.x,
          ROAD_Y - 96,
          this.lang === 'es' ? '☕ ¡Buenas noches, amigo!' : '☕ Stay warm out there!',
          '#BEE6FF'
        );
      }
      return;
    }

    this.scooter.vx = 0;
    this.input.releaseAllVirtual();
    this.mode = 'VIGNETTE';
    this.hud.setPrompt(null, null);
    this.audio.setMusicMix(interaction.type === 'home' ? 'homecoming' : 'ducked');
    this.audio.setRainIntensity(this.currentRainIntensity, true);

    if (interaction.type === 'chef') {
      const order = this.currentOrder;
      const onTime = this.pickupTimer > 0;
      this.vignette.showChefPickup(order, onTime, ({ startTemp, onTimeBonus }) => {
        if (onTimeBonus > 0) this._addHearts(onTimeBonus, LANDMARKS.chef.x);
        this.telemetry.track('order_pickup', this._telemetryProps());
        this.scooter.loadFood({
          temp: startTemp,
          coolRate: order.coolRate,
          fragility: order.fragility,
          dishType: order.dishType || 'wrapped',
          puddleSensitivity: order.puddleSensitivity || 1.0,
        });
        this.phase = 'TO_CUSTOMER';
        this.mode = 'RIDING';
        this.audio.setMusicMix('riding');
        this.audio.setRainIntensity(order.rainIntensity, false);
        const toastMsg =
          order.dishType === 'liquid'
            ? this.s.toastLoadedLiquid(order.dish)
            : this.s.toastLoadedGeneral(order.dish, order.customerName);
        this.hud.showToast(toastMsg, 3.2);
      });
    } else if (interaction.type === 'encounter') {
      const enc = interaction.encounter;
      this.vignette.showStreetEncounter(enc, this.scooter.carryingFood, (helped) => {
        if (helped) {
          this.helpedEncounters.add(enc.id);
          this.scooter.applyStreetPauseCooling(2.6);
          this._addHearts(enc.hearts, enc.x);
          this.hud.showToast(this.s.toastHelped(enc.name, enc.hearts), 2.8);
        }
        this.mode = 'RIDING';
        this.audio.setMusicMix(this.phase === 'RIDE_HOME' ? 'homecoming' : 'riding');
        this.audio.setRainIntensity(this.currentRainIntensity, false);
      });
    } else if (interaction.type === 'deliver') {
      const order = this.currentOrder;
      const metrics = {
        ...this.scooter.unloadFood(),
        resistedTemptation: this.devilTemptedOrder,
      };
      this.devilTemptedOrder = false;
      this.hud.updateBag(this.scooter, null);

      this.vignette.showDelivery(order, metrics, ({ earnedHearts, avgCare, bountyHearts, bountyDone, bartoPetted }) => {
        this.careScores.push(avgCare);
        this.ordersCompleted += 1;
        this.telemetry.track('order_delivered', this._telemetryProps());
        if (bartoPetted) this.bartoPetted = true;
        this._addHearts(earnedHearts + bountyHearts, LANDMARKS[order.landmarkId].x);
        if (bountyDone) this.bountiesCompleted += 1;

        this.orderIndex += 1;
        if (this.orderIndex < ORDERS.length) {
          // Single consolidated Next Delivery Order popup (contains both Accept & Dinner!)
          this._presentOrderSlip();
        } else {
          this._beginRideHome(false);
        }
      });
    } else if (interaction.type === 'home') {
      this.vignette.showHomecoming(
        {
          totalHearts: this.hearts,
          homeName: this.homeName,
          from: this.config.from,
          to: this.config.to,
          wish: this.config.wish,
          mealId: this.config.meal,
          riderColor: this.config.color,
        },
        () => {
          this._showFinalePostcard();
        }
      );
    }
  }

  _renderFinalePostcardContents() {
    const s = this.s;
    const home = this.homeName;
    const meal = getMealInfo(this.config.meal, this.lang);
    const avgCare =
      this.careScores.length > 0
        ? Math.round(this.careScores.reduce((a, b) => a + b, 0) / this.careScores.length)
        : 100;

    const archKey = computeArchetype({
      helpedCount: this.helpedEncounters.size,
      bountiesCompleted: this.bountiesCompleted,
      ordersCompleted: this.ordersCompleted,
      avgCare,
      bartoPetted: this.bartoPetted,
      bartoHonked: this.bartoHonked,
      shadowDiscovered: this.shadowDevil.discovered,
    });
    const archetype = s.archetypes[archKey] || s.archetypes.smooth;

    const ordersText = `${this.ordersCompleted} / ${ORDERS.length}`;
    const careText = `${avgCare}%`;
    const kindnessText = `${this.helpedEncounters.size} / ${STREET_ENCOUNTERS.length}`;
    const bountiesText = `${this.bountiesCompleted} / 2`;

    document.getElementById('finale-home-title').textContent = home;
    const fromTo = s.fromToLine(this.config.from, this.config.to);
    document.getElementById('finale-gift-banner').textContent = fromTo
      ? `🎄 ${fromTo} · ${meal.icon} ${meal.label} 🎄`
      : `🎄 ${meal.icon} ${meal.label} 🎄`;

    document.getElementById('finale-quote').textContent = this.config.wish
      ? `"${this.config.wish}"`
      : `"${s.climaxCaption}"`;

    document.getElementById('finale-hearts-num').textContent = String(this.hearts);
    document.getElementById('finale-arch-icon').textContent = archetype.icon;
    document.getElementById('finale-arch-name').textContent = archetype.name;
    document.getElementById('finale-arch-desc').textContent = archetype.desc;
    document.getElementById('finale-orders').textContent = ordersText;
    document.getElementById('finale-care').textContent = careText;
    document.getElementById('finale-kindness').textContent = kindnessText;
    document.getElementById('finale-bounties').textContent = bountiesText;

    this.lastFinaleData = {
      homeName: home,
      from: this.config.from,
      to: this.config.to,
      wish: this.config.wish,
      mealIcon: meal.icon,
      mealLabel: meal.label,
      hearts: this.hearts,
      ordersText,
      careText,
      kindnessText,
      bountiesText,
      archetype,
      shareUrl: buildShareUrl(this.config, this.lang),
      lang: this.lang,
    };
  }

  _showFinalePostcard() {
    this.mode = 'FINALE';
    this.audio.setMusicMix('homecoming');
    this.hud.setVisible(false);
    this.telemetry.track('finale_reached', this._telemetryProps());
    this._renderFinalePostcardContents();
    this.finaleOverlay.classList.remove('hidden');
  }

  _getMapState() {
    return {
      scooter: this.scooter,
      policeVan: this.policeVan,
      traffic: this.traffic.vehicles,
      shadowDevil: this.shadowDevil,
      phase: this.phase,
      orderIndex: this.orderIndex,
      targetLandmarkId: this.targetLandmarkId,
      helpedEncounters: this.helpedEncounters,
      homeName: this.homeName,
      lang: this.lang,
    };
  }

  _updateTraffic(dt) {
    const sprays = this.traffic.update(dt, this.policeVan);
    for (const sp of sprays) {
      this.world.spawnTireSpray(sp.x, sp.vx, sp.heavy);
    }
  }

  _triggerShadowDevilPeek() {
    this.shadowDevil.holdTimer = 4.2;
    this.shadowDevil.cooldown = 7.0;
    if (!this.shadowDevil.discovered) {
      this.shadowDevil.discovered = true;
      this.audio.playShadowWhisper();
      this._addHearts(2, SHADOW_ALCOVE.x);
      this.hud.showToast(this.s.toastDevilEgg(SHADOW_ALCOVE.easterEggTitle), 4.0);
      this.world.spawnFloatingText(
        SHADOW_ALCOVE.x,
        ROAD_Y - 145,
        `✨ ${SHADOW_ALCOVE.easterEggTitle}`,
        '#E2C2FF'
      );
    } else {
      this.audio.playShadowWhisper();
    }
  }

  _checkAguascalientesPassbys() {
    const x = this.scooter.x;
    const moving = Math.abs(this.scooter.vx) > 22;
    if (!moving) return;
    const moments = this.s.moments;

    // First-pass greeting past Gym Coach Noé: loud cheerful "¡Hola, Coach!" speech bubble + bounce + chime!
    if (!this.coachGreeted && Math.abs(x - LANDMARKS.gym.x) < 125) {
      this.coachGreeted = true;
      this.coachBubbleTimer = 3.0;
      this.scooter.bagBounceVy = -68;
      this.scooter.honkPulse = 0.72;
      this.audio.playCoachGreeting();
      this.hud.showSubtleToast(moments.gym, 3.2);
    }

    // Key landmark Aguascalientes Moments (non-blocking, once per shift)
    if (!this.landmarkMomentToasted.has('parroquia') && Math.abs(x - LANDMARKS.church.x) < 140) {
      this.landmarkMomentToasted.add('parroquia');
      this.hud.showSubtleToast(moments.parroquia, 3.2);
    }
    if (!this.landmarkMomentToasted.has('tacos') && Math.abs(x - LANDMARKS.chef.x) < 140) {
      this.landmarkMomentToasted.add('tacos');
      this.hud.showSubtleToast(moments.tacos, 3.2);
    }

    // Neighborhood spots passby toasts (OXXO, Agua Pura El Manantial, Parque del Barrio, Farmacia La Esperanza)
    for (const spot of NEIGHBORHOOD_SPOTS) {
      if (!this.hoodSpotToasted.has(spot.id) && Math.abs(x - spot.x) < 110) {
        this.hoodSpotToasted.add(spot.id);
        const msg = moments[spot.momentKey];
        if (msg) this.hud.showSubtleToast(msg, 3.0);
      }
    }
  }

  _update(dt) {
    if (this.input.consumeMute()) {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.hud.setAudioMuted(muted);
      this._syncYoutubeMute(muted);
    }

    this.honkCooldown = Math.max(0, this.honkCooldown - dt);
    this.bartoJumpTimer = Math.max(0, this.bartoJumpTimer - dt);
    this.coachBubbleTimer = Math.max(0, this.coachBubbleTimer - dt);

    if (this._isAnySubModalOpen()) {
      this.policeVan.update(dt, this.scooter.x);
      this._updateTraffic(dt);
      this.world.update(dt, this.scooter, this.currentRainIntensity);
      this.audio.update(dt, 0, false, this.phase === 'RIDE_HOME');
      return;
    }

    if (this.mode === 'TITLE') {
      if (this.input.consumeInteract()) {
        this.startShift();
      }
      this.policeVan.update(dt, this.scooter.x);
      this._updateTraffic(dt);
      this.world.update(dt, this.scooter, 0.72);
      this.audio.update(dt, 0, false, false);
      return;
    }

    if (this.mode === 'MAP') {
      if (this.input.consumeMap() || this.input.consumeEscape()) {
        this.closeTownMap();
      }
      this.policeVan.update(dt, this.scooter.x);
      this._updateTraffic(dt);
      this.world.update(dt, this.scooter, this.currentRainIntensity);
      this.audio.update(dt, 0, false, this.phase === 'RIDE_HOME');
      const mapState = this._getMapState();
      this.mapRenderer.renderMinimap(dt, mapState);
      this.mapRenderer.renderTownMap(dt, mapState);
      return;
    }

    if (this.mode === 'ORDER_SLIP') {
      if (this.input.consumeInteract()) {
        this.acceptCurrentOrder();
      }
      this.policeVan.update(dt, this.scooter.x);
      this._updateTraffic(dt);
      this.world.update(dt, this.scooter, this.currentRainIntensity);
      this.audio.update(dt, 0, false, false);
      this.mapRenderer.renderMinimap(dt, this._getMapState());
      return;
    }

    if (this.mode === 'VIGNETTE') {
      this.vignette.update(dt, this.input);
      this.world.update(dt, this.scooter, this.currentRainIntensity);
      this.audio.update(dt, 0, false, this.phase === 'RIDE_HOME');
      this.mapRenderer.renderMinimap(dt, this._getMapState());
      return;
    }

    if (this.mode === 'FINALE') {
      this.policeVan.update(dt, this.scooter.x);
      this._updateTraffic(dt);
      this.world.update(dt, this.scooter, 0.22);
      this.audio.update(dt, 0, false, true);
      return;
    }

    // RIDING state
    if (this.input.consumeMap()) {
      this.toggleTownMap();
      return;
    }

    const rain = this.currentRainIntensity;
    if (this.phase === 'RIDE_HOME') {
      this.audio.setRainIntensity(rain, false);
    }
    if (this.phase === 'TO_CHEF' && this.pickupTimer > 0) {
      this.pickupTimer = Math.max(0, this.pickupTimer - dt);
    }

    this.policeVan.update(dt, this.scooter.x);
    this._updateTraffic(dt);
    const events = this.scooter.update(dt, this.input, rain);
    const s = this.s;
    for (const ev of events) {
      if (ev.type === 'hop') {
        this.audio.playHop();
      } else if (ev.type === 'splash') {
        this.audio.playSplash();
        this.world.spawnSplash(ev.x, 16);
        this.hud.triggerBagJolt();
        const localizedSplash = !this.scooter.carryingFood
          ? s.splashPlain
          : this.scooter.dishType === 'liquid'
            ? s.splashHot
            : this.scooter.dishType === 'wrapped'
              ? s.splashSnug
              : s.splashSauce;
        this.world.spawnFloatingText(ev.x, ROAD_Y - 92, localizedSplash, '#9FD2FF');
      } else if (ev.type === 'bump') {
        this.audio.playBump();
        this.world.triggerShake(7, 0.24);
        this.hud.triggerBagJolt();
        this.world.spawnFloatingText(ev.x, ROAD_Y - 92, this.scooter.carryingFood ? s.hardBump : 'Bump!', '#FF9B8F');
      } else if (ev.type === 'jolt') {
        this.audio.playBump();
        this.hud.triggerBagJolt();
        this.world.spawnFloatingText(ev.x, ROAD_Y - 92, s.easyBrake, '#FFD08A');
      } else if (ev.type === 'clean_hop') {
        this.world.spawnFloatingText(ev.x, ROAD_Y - 96, s.cleanHop, '#8EF0B8');
      }
    }

    // Cozy truck-through-puddle spray check (gentle -4% Packaging nudge, never an unfair crash!)
    this.truckSplashCooldown = Math.max(0, this.truckSplashCooldown - dt);
    if (this.truckSplashCooldown <= 0 && Math.abs(this.scooter.vx) > 150) {
      const truck = this.traffic.vehicles.find((v) => v.type === 'truck');
      if (truck && Math.abs(this.scooter.x - truck.x) < 120) {
        const nearPuddle = OBSTACLES.some(
          (obs) =>
            obs.type === 'puddle' &&
            (Math.abs(truck.x - obs.x) < obs.width * 0.5 + 95 ||
              Math.abs(this.scooter.x - obs.x) < obs.width * 0.5 + 75)
        );
        if (nearPuddle) {
          this.truckSplashCooldown = 2.6;
          this.audio.playSplash();
          this.world.spawnSplash((this.scooter.x + truck.x) * 0.5, 18);
          if (this.scooter.carryingFood) {
            this.scooter.packaging = Math.max(12, this.scooter.packaging - 4);
            this.scooter.bagBounceVy = -68;
            this.scooter.triggerBagFlash(0.5);
            this.hud.triggerBagJolt();
            this.world.spawnFloatingText(this.scooter.x, ROAD_Y - 94, s.truckSprayPack, '#9FD2FF');
          } else {
            this.world.spawnFloatingText(this.scooter.x, ROAD_Y - 94, s.truckSprayPlain, '#9FD2FF');
          }
        }
      }
    }

    // Aguascalientes landmark & neighborhood spot passby moments (including first-pass "¡Hola, Coach!")
    this._checkAguascalientesPassbys();

    // Update Hiding Devil in the Shadowy Alcove
    this.shadowDevil.cooldown = Math.max(0, this.shadowDevil.cooldown - dt);
    this.shadowDevil.holdTimer = Math.max(0, this.shadowDevil.holdTimer - dt);
    this.shadowDevil.duckTimer = Math.max(0, this.shadowDevil.duckTimer - dt);
    this.shadowDevil.whisperTimer = Math.max(0, this.shadowDevil.whisperTimer - dt);

    const distToAlcove = Math.abs(this.scooter.x - SHADOW_ALCOVE.x);
    if (this.shadowDevil.duckTimer <= 0) {
      if (this.scooter.carryingFood && distToAlcove < 210 && !this.devilTemptedOrder) {
        this.devilTemptedOrder = true;
        this.shadowDevil.whisperTimer = 4.6;
        this.shadowDevil.holdTimer = 4.6;
        this.audio.playShadowWhisper();
        this.hud.showToast(s.toastDevilTempt, 4.0);
      }

      const shiningHeadlight =
        distToAlcove < 230 &&
        ((this.scooter.x < SHADOW_ALCOVE.x && this.scooter.facing === 1) ||
          (this.scooter.x > SHADOW_ALCOVE.x && this.scooter.facing === -1));
      const slowedNearAlcove = distToAlcove < 155 && Math.abs(this.scooter.vx) < 95;
      if ((shiningHeadlight || slowedNearAlcove) && this.shadowDevil.cooldown <= 0) {
        this._triggerShadowDevilPeek();
      }
    }

    const targetPeek = this.shadowDevil.duckTimer > 0 ? 0 : this.shadowDevil.holdTimer > 0 ? 1 : 0;
    const targetDuck = this.shadowDevil.duckTimer > 0 ? 1 : 0;
    this.shadowDevil.peek += (targetPeek - this.shadowDevil.peek) * Math.min(1, dt * 3.5);
    this.shadowDevil.duck += (targetDuck - this.shadowDevil.duck) * Math.min(1, dt * 7.5);

    // Gentle resonant bell chime when riding past Parroquia de Aguascalientes
    this.churchBellCooldown = Math.max(0, this.churchBellCooldown - dt);
    if (
      Math.abs(this.scooter.x - LANDMARKS.church.x) < 120 &&
      Math.abs(this.scooter.vx) > 25 &&
      this.churchBellCooldown <= 0
    ) {
      this.churchBellCooldown = 16;
      this.audio.playChurchBell();
      this.world.spawnFloatingText(LANDMARKS.church.x, ROAD_Y - 120, '🔔 Parroquia de Aguascalientes', '#FFE8B0');
    }

    // Easter egg: if Mateo was helped, passing his spot (x = 3640, aligned with STREET_ENCOUNTERS) plays a warm guitar riff!
    this.guitarPassbyCooldown = Math.max(0, this.guitarPassbyCooldown - dt);
    if (
      this.helpedEncounters.has('guitarist') &&
      Math.abs(this.scooter.x - 3640) < 95 &&
      this.guitarPassbyCooldown <= 0
    ) {
      this.guitarPassbyCooldown = 10;
      this.audio.playGuitarPassby();
      this.world.spawnFloatingText(3640, ROAD_Y - 90, '♪ Gracias, amigo! ♪', '#FFE29E');
    }

    // Update signpost, live minimap & delivery bag HUD
    const targetLm = LANDMARKS[this.targetLandmarkId];
    const meal = getMealInfo(this.config.meal, this.lang);
    const objectiveText =
      this.phase === 'TO_CHEF'
        ? s.objChef(targetLm.name)
        : this.phase === 'TO_CUSTOMER'
          ? s.objDeliver(this.currentOrder.customerName, targetLm.name)
          : s.objHome(this.homeName, meal.icon);

    this.hud.updateSignpost({
      objective: objectiveText,
      deltaX: targetLm.x - this.scooter.x,
      targetName: this.phase === 'RIDE_HOME' ? this.homeName : targetLm.shortName || targetLm.name,
      pickupTimer: this.phase === 'TO_CHEF' ? this.pickupTimer : null,
    });
    this.hud.updateBag(this.scooter, this.currentOrder);
    this.hud.update(dt);
    this.mapRenderer.renderMinimap(dt, this._getMapState());

    // Proximity interaction
    this.activeInteraction = this._detectNearbyInteraction();
    this.hud.setPrompt(
      this.activeInteraction ? this.activeInteraction.prompt : null,
      this.activeInteraction
    );

    if (this.activeInteraction && this.input.consumeInteract()) {
      this._triggerInteraction(this.activeInteraction);
    }

    this.world.update(dt, this.scooter, rain);
    this.audio.update(dt, this.scooter.speedRatio, true, this.phase === 'RIDE_HOME');
  }

  _loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this._update(dt);
    this.world.render({
      scooter: this.scooter,
      policeVan: this.policeVan,
      traffic: this.traffic.vehicles,
      shadowDevil: this.shadowDevil,
      bartoJumpTimer: this.bartoJumpTimer,
      coachBubbleTimer: this.coachBubbleTimer,
      coachBubbleText: this.s.coachGreetingBubble,
      homeName: this.homeName,
      homeTheme: this.config.theme,
      riderColor: this.config.color,
      targetLandmarkId: this.mode === 'TITLE' ? null : this.targetLandmarkId,
      helpedEncounters: this.helpedEncounters,
      rainIntensity: this.currentRainIntensity,
      isRideHome: this.phase === 'RIDE_HOME',
    });

    requestAnimationFrame((t) => this._loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new MidnightRainGame();
});
