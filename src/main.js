import { LANDMARKS, NEIGHBORHOOD_SPOTS, OBSTACLES, ORDERS, ROAD_Y, SHADOW_ALCOVE, STREET_ENCOUNTERS } from './data/shiftData.js';
import { AudioEngine } from './engine/audio.js';
import { InputManager } from './engine/input.js';
import { PoliceVan } from './engine/policeVan.js';
import { Scooter } from './engine/scooter.js';
import { TrafficManager } from './engine/traffic.js';
import { MapRenderer } from './render/mapRenderer.js';
import { WorldRenderer } from './render/worldRenderer.js';
import { HudManager } from './ui/hud.js';
import { VignetteController } from './ui/vignetteController.js';

const BAIRAN_YOUTUBE_ID = 'oafxkMv4xnc';

class MidnightRainGame {
  constructor() {
    this.canvas = document.getElementById('world-canvas');
    this.audio = new AudioEngine();
    this.input = new InputManager();
    this.scooter = new Scooter();
    this.policeVan = new PoliceVan();
    this.traffic = new TrafficManager();
    this.world = new WorldRenderer(this.canvas);
    this.hud = new HudManager();
    this.vignette = new VignetteController(this.audio);
    this.mapRenderer = new MapRenderer(
      document.getElementById('minimap-canvas'),
      document.getElementById('town-map-canvas')
    );

    // Overlays & Buttons
    this.titleOverlay = document.getElementById('title-overlay');
    this.orderSlipOverlay = document.getElementById('order-slip-overlay');
    this.townMapOverlay = document.getElementById('town-map-overlay');
    this.finaleOverlay = document.getElementById('finale-overlay');

    this.btnStart = document.getElementById('btn-start-game');
    this.btnAcceptOrder = document.getElementById('btn-accept-order');
    this.btnSlipDinner = document.getElementById('btn-slip-dinner');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnAudio = document.getElementById('btn-audio');
    this.btnEndTrip = document.getElementById('btn-end-trip');
    this.btnMap = document.getElementById('btn-map');
    this.btnCloseMap = document.getElementById('btn-close-map');
    this.minimapPanel = document.getElementById('minimap-panel');
    this.floatingPromptBtn = document.getElementById('floating-prompt');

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
    this.btnYtMin = document.getElementById('btn-yt-min');
    this.btnYtStop = document.getElementById('btn-yt-stop');
    this.ytIframe = null;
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
    const _params = new URLSearchParams(window.location.search);
    const _cleanParam = (key, maxLen) =>
      (_params.get(key) || '')
        .replace(/[\u0000-\u001F\u007F<>]/g, '')
        .trim()
        .slice(0, maxLen);
    const _customHome = _cleanParam('home', 28);
    this.customFrom = _cleanParam('from', 36);
    this.customTo = _cleanParam('to', 28);
    this.customWish = _cleanParam('wish', 180);
    this.lang = _cleanParam('lang', 5).toLowerCase() === 'es' ? 'es' : 'en';
    if (_customHome) {
      LANDMARKS.home.name = _customHome;
      LANDMARKS.home.shortName = _customHome;
      const legendHome = document.getElementById('legend-home-name');
      if (legendHome) legendHome.textContent = _customHome;
      const titleHome = document.getElementById('title-home-name');
      if (titleHome) titleHome.textContent = _customHome;
      const slipDinnerHome = document.getElementById('slip-dinner-home-name');
      if (slipDinnerHome) slipDinnerHome.textContent = _customHome;
      const finaleHeartsLabel = document.getElementById('finale-hearts-home-label');
      if (finaleHeartsLabel) finaleHeartsLabel.textContent = `Hearts Brought Home to ${_customHome}`;
    }
    this.guitaristX = STREET_ENCOUNTERS.find((e) => e.id === 'guitarist')?.x ?? 3640;
    this.coachGreeted = false;
    this.hoodSpotToasted = new Set();
    this.lastTime = performance.now();

    this._bindEvents();
    this._bindTouchControls();
    this._syncTouchControlsAuto();
    this._loop(this.lastTime);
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
      this.touchToggleLabel.textContent = this.touchControlsEnabled ? 'Controls: ON' : 'Controls: OFF';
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
    // Unlock Web Audio cleanly on first user tap/key for mobile Safari & Chrome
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

    // Tapping the floating on-screen interaction prompt directly triggers the interaction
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

    // Unified physical keyboard Honk ('H' key) wired directly to triggerHonk()
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.key && e.key.toLowerCase() === 'h') || e.code === 'KeyH') {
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

    // Mini YouTube Audio Widget Toggle (Bairan - Animated Love Story | Banjaare)
    this.btnYtMusic.addEventListener('click', () => this.toggleYoutubeWidget());
    if (this.btnYtMin) {
      this.btnYtMin.addEventListener('click', () => this.minimizeYoutubeWidget());
    }
    this.btnYtStop.addEventListener('click', () => this.stopYoutubeWidget());
  }

  _syncYoutubeMute(muted) {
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

  triggerHonk() {
    if (this.mode !== 'RIDING' || this.honkCooldown > 0) return;
    this.honkCooldown = 0.16;

    // 1. Unlock Web Audio & play warm two-tone scooter horn
    this.audio.unlock();
    this.audio.playHorn();

    // 2. Visual cue: crisp "BEEP!" + scooter headlight flash
    this.scooter.triggerHonk();
    this.world.spawnFloatingText(this.scooter.x, ROAD_Y - 94, 'BEEP! 🛵', '#FFE89E');

    // 3. Honking near Puppy Barto makes him bark and hop happily!
    if (Math.abs(this.scooter.x - LANDMARKS.isaac.x) < 340) {
      this.bartoJumpTimer = 1.7;
      this.audio.playPuppyBark();
      this.world.spawnFloatingText(LANDMARKS.isaac.x + 28, ROAD_Y - 72, 'Woof! 🐾', '#FFD8A8');
    }

    // 4. Honking near the Shadowy Alcove startles the little devil so he ducks behind his stone archway!
    if (Math.abs(this.scooter.x - SHADOW_ALCOVE.x) < 320) {
      this.shadowDevil.duckTimer = 2.4;
      this.shadowDevil.holdTimer = 0;
      this.shadowDevil.whisperTimer = 0;
      this.audio.playShadowWhisper();
    }

    // 5. Honking near Officer Carolina's roaming van makes her flash headlights & greet you!
    if (Math.abs(this.scooter.x - this.policeVan.x) < 340) {
      this.audio.playPatrolChirp();
      this.policeVan.triggerGreeting();
      if (!this.policeVan.coffeeCheckedIn) {
        this._openCarolinaCoffeeCheckIn();
        return;
      }
      this.world.spawnFloatingText(this.policeVan.x, ROAD_Y - 96, '☕ *flashes headlights* Stay safe!', '#BEE6FF');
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
      // Ensure sound is unmuted when user explicitly turns Bairan music ON
      if (this.audio.muted) {
        this.audio.setMuted(false);
        this.hud.setAudioMuted(false);
      }
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${BAIRAN_YOUTUBE_ID}?autoplay=1&playsinline=1&mute=0&loop=1&playlist=${BAIRAN_YOUTUBE_ID}&rel=0&modestbranding=1&enablejsapi=1`;
      iframe.title = 'Bairan - Animated Love Story | Banjaare';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      this.ytIframeHost.innerHTML = '';
      this.ytIframeHost.appendChild(iframe);
      this.ytIframe = iframe;
      this.ytLoaded = true;
      this.ytOpen = true;
      this.ytPopover.classList.remove('hidden');
      this.btnYtMusic.classList.add('playing');
      this.btnYtMusic.setAttribute('aria-pressed', 'true');
      this.ytBtnLabel.textContent = 'Bairan · ON';
      this.audio.setYoutubeActive(true);
    } else if (!this.ytOpen) {
      // Re-open minimized player so user can see/control playback
      this.ytOpen = true;
      this.ytPopover.classList.remove('hidden');
    } else {
      // Clicking again while open stops & toggles OFF cleanly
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
    this.ytLoaded = false;
    this.ytOpen = false;
    this.ytIframe = null;
    this.ytIframeHost.innerHTML = '';
    this.ytPopover.classList.add('hidden');
    this.btnYtMusic.classList.remove('playing');
    this.btnYtMusic.setAttribute('aria-pressed', 'false');
    this.ytBtnLabel.textContent = 'Bairan · YT';
    this.audio.setYoutubeActive(false);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  toggleTownMap() {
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
    this.truckSplashCooldown = 0;
    this.honkCooldown = 0;
    this.bartoJumpTimer = 0;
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
      // Calm the rain smoothly into hushed silver mist as Mr. Homemaker approaches Suman's warm porch lantern!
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

    const dest = LANDMARKS[order.landmarkId];
    document.getElementById('slip-order-num').textContent = `NEW ORDER • #${order.number} OF ${ORDERS.length}`;
    document.getElementById('slip-dish-name').textContent = order.dish;
    document.getElementById('slip-customer-line').textContent = `For ${order.customerName} — ${dest.name}`;
    document.getElementById('slip-note').textContent = order.note;
    document.getElementById('slip-pickup-time').textContent = `${order.pickupSeconds}s`;
    document.getElementById('slip-trait').textContent = order.trait;
    document.getElementById('slip-reward').textContent = `♥ ${order.baseHearts}+ Hearts`;

    const bountyTag = document.getElementById('slip-bounty-tag');
    if (order.superBounty) {
      bountyTag.textContent =
        order.superBounty.type === 'serenade'
          ? '🎸 Special Super Bounty: Balcony Serenade with Alejandra'
          : '🕯️ Special Super Bounty: Dinner Company with Diana';
      bountyTag.classList.remove('hidden');
    } else {
      bountyTag.classList.add('hidden');
    }

    // Consolidate Dinner choice directly inside the Next Delivery Order popup (no extra popup!)
    const isNextDelivery = this.ordersCompleted > 0;
    if (this.btnAcceptOrder) {
      this.btnAcceptOrder.innerHTML = isNextDelivery
        ? 'Accept Next Delivery <span class="btn-key">[E / Enter]</span>'
        : 'Accept Order &amp; Ride <span class="btn-key">[E / Enter]</span>';
    }
    if (this.btnSlipDinner) {
      this.btnSlipDinner.classList.toggle('hidden', !isNextDelivery);
    }

    this.hud.setShiftMeta(`Order ${order.number} / ${ORDERS.length}`, order.clockTime);
    this.hud.updateSignpost({
      objective: `Incoming Order #${order.number}: ${order.dish}`,
      deltaX: LANDMARKS.chef.x - this.scooter.x,
      targetName: LANDMARKS.chef.name,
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
    this.hud.showToast(`Ride to Don Martín's Tacos for ${order.dish}!`, 2.8);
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
    this.phase = 'RIDE_HOME';
    this.mode = 'RIDING';
    if (this.btnEndTrip) this.btnEndTrip.classList.add('hidden');
    this.audio.setMusicMix('homecoming');
    this.audio.setRainIntensity(this.currentRainIntensity, false);
    this.audio.playHomecomingChord();
    this.hud.setShiftMeta(early ? 'Heading to Dinner' : 'Shift Complete', '12:14 AM');
    this.hud.updateBag(this.scooter, null);
    this.hud.showToast(
      "The rain calms... Ride west to Home Sweet Home for Butter Chicken & Special Naan! 🍛",
      4.4
    );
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

    // 1. Primary objective interaction takes priority if within door range
    const targetLm = LANDMARKS[this.targetLandmarkId];
    if (targetLm && Math.abs(x - targetLm.x) < 92) {
      if (this.phase === 'TO_CHEF') {
        return { type: 'chef', prompt: `Pick up ${this.currentOrder.dish} from Martín & Cuquita at Don Martín's Tacos` };
      }
      if (this.phase === 'TO_CUSTOMER') {
        return {
          type: 'deliver',
          prompt: `Deliver ${this.currentOrder.dish} to ${this.currentOrder.customerName}`,
        };
      }
      if (this.phase === 'RIDE_HOME') {
        return { type: 'home', prompt: "Join Sandeep & Suman for Christmas Dinner at Home Sweet Home 🍛" };
      }
    }

    // 2. Officer Carolina's Roaming Police Van check-in when pulled up alongside
    if (Math.abs(x - this.policeVan.x) < 120) {
      return {
        type: 'police_van',
        prompt: this.policeVan.coffeeCheckedIn
          ? 'Wave & greet Officer Carolina ☕'
          : 'Night-watch coffee check-in with Officer Carolina (+4 ♥)',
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
    this.policeVan.triggerGreeting();
    this.mode = 'VIGNETTE';
    this.hud.setPrompt(null, null);
    this.audio.setMusicMix('ducked');
    this.audio.setRainIntensity(this.currentRainIntensity, true);

    this.vignette.showPoliceCoffeeCheckIn((bonusHearts) => {
      if (bonusHearts > 0) {
        this.policeVan.coffeeCheckedIn = true;
        this._addHearts(bonusHearts, this.policeVan.x);
        this.hud.showToast(`Night-watch coffee with Officer Carolina! +${bonusHearts} Hearts ♥`, 3.0);
      }
      this.mode = 'RIDING';
      this.audio.setMusicMix(this.phase === 'RIDE_HOME' ? 'homecoming' : 'riding');
      this.audio.setRainIntensity(this.currentRainIntensity, false);
    });
  }

  _triggerInteraction(interaction) {
    if (!interaction) return;

    if (interaction.type === 'police_van') {
      if (!this.policeVan.coffeeCheckedIn) {
        this._openCarolinaCoffeeCheckIn();
      } else {
        this.audio.playPatrolChirp();
        this.policeVan.triggerGreeting();
        this.world.spawnFloatingText(this.policeVan.x, ROAD_Y - 96, '☕ Stay safe, amigo!', '#BEE6FF');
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
        const liquidTip =
          order.dishType === 'liquid'
            ? 'Hot liquid inside—watch puddles & topes closely!'
            : `Watch puddles & topes on the way to ${order.customerName}.`;
        this.hud.showToast(`Hot ${order.dish} loaded! ${liquidTip}`, 3.2);
      });
    } else if (interaction.type === 'encounter') {
      const enc = interaction.encounter;
      this.vignette.showStreetEncounter(enc, this.scooter.carryingFood, (helped) => {
        if (helped) {
          this.helpedEncounters.add(enc.id);
          this.scooter.applyStreetPauseCooling(2.6);
          this._addHearts(enc.hearts, enc.x);
          this.hud.showToast(`Helped ${enc.name}! +${enc.hearts} Hearts ♥`, 2.8);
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

      this.vignette.showDelivery(order, metrics, ({ earnedHearts, avgCare, bountyHearts, bountyDone }) => {
        this.careScores.push(avgCare);
        this.ordersCompleted += 1;
        this._addHearts(earnedHearts + bountyHearts, LANDMARKS[order.landmarkId].x);
        if (bountyDone) this.bountiesCompleted += 1;

        this.orderIndex += 1;
        if (this.orderIndex < ORDERS.length) {
          // Go straight to the single consolidated Next Delivery Order popup (contains both Accept & Dinner!)
          this._presentOrderSlip();
        } else {
          this._beginRideHome(false);
        }
      });
    } else if (interaction.type === 'home') {
      this.vignette.showHomecoming(this.hearts, () => {
        this._showFinalePostcard();
      });
    }
  }

  _showFinalePostcard() {
    this.mode = 'FINALE';
    this.audio.setMusicMix('homecoming');
    this.hud.setVisible(false);

    const avgCare =
      this.careScores.length > 0
        ? Math.round(this.careScores.reduce((a, b) => a + b, 0) / this.careScores.length)
        : 100;

    document.getElementById('finale-hearts-num').textContent = String(this.hearts);
    document.getElementById('finale-orders').textContent = `${this.ordersCompleted} / ${ORDERS.length}`;
    document.getElementById('finale-care').textContent = `${avgCare}%`;
    document.getElementById('finale-kindness').textContent = `${this.helpedEncounters.size} / ${STREET_ENCOUNTERS.length}`;
    document.getElementById('finale-bounties').textContent = `${this.bountiesCompleted} / 2`;

    const quoteEl = document.getElementById('finale-quote');
    if (this.helpedEncounters.size === STREET_ENCOUNTERS.length && this.bountiesCompleted === 2) {
      quoteEl.textContent =
        '"Not a single soul in Aguascalientes felt alone in the Christmas rain tonight. Raising a warm toast over Butter Chicken & Special Naan—Feliz Navidad from Casa Verma\'s!"';
    } else if (this.bountiesCompleted >= 1) {
      quoteEl.textContent =
        '"Warm Don Martín\'s Tacos meals from Martín & Cuquita, music, kindness, and Butter Chicken & Special Naan under the fireflies—Feliz Navidad from Casa Verma\'s!"';
    } else {
      quoteEl.textContent =
        '"The midnight Christmas rain in Aguascalientes turned into golden fireflies over steaming Butter Chicken & Special Naan—Feliz Navidad from Casa Verma\'s!"';
    }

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
      this.hud.showToast(`✨ Easter Egg: "${SHADOW_ALCOVE.easterEggTitle}" (+2 ♥)`, 4.0);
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

  _update(dt) {
    if (this.input.consumeMute()) {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.hud.setAudioMuted(muted);
      this._syncYoutubeMute(muted);
    }

    this.honkCooldown = Math.max(0, this.honkCooldown - dt);
    this.bartoJumpTimer = Math.max(0, this.bartoJumpTimer - dt);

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
    for (const ev of events) {
      if (ev.type === 'hop') {
        this.audio.playHop();
      } else if (ev.type === 'splash') {
        this.audio.playSplash();
        this.world.spawnSplash(ev.x, 16);
        this.hud.triggerBagJolt();
        this.world.spawnFloatingText(ev.x, ROAD_Y - 92, ev.text, '#9FD2FF');
      } else if (ev.type === 'bump') {
        this.audio.playBump();
        this.world.triggerShake(7, 0.24);
        this.hud.triggerBagJolt();
        this.world.spawnFloatingText(ev.x, ROAD_Y - 92, ev.text, '#FF9B8F');
      } else if (ev.type === 'jolt') {
        this.audio.playBump();
        this.hud.triggerBagJolt();
        this.world.spawnFloatingText(ev.x, ROAD_Y - 92, ev.text, '#FFD08A');
      } else if (ev.type === 'clean_hop') {
        this.world.spawnFloatingText(ev.x, ROAD_Y - 96, ev.text, '#8EF0B8');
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
            this.world.spawnFloatingText(this.scooter.x, ROAD_Y - 94, 'Truck puddle spray! -4% Pack', '#9FD2FF');
          } else {
            this.world.spawnFloatingText(this.scooter.x, ROAD_Y - 94, 'Truck puddle spray! 💦', '#9FD2FF');
          }
        }
      }
    }

    // Update Hiding Devil in the Shadowy Alcove (ducking on honk, temptation whisper while carrying food, and easter egg peek!)
    this.shadowDevil.cooldown = Math.max(0, this.shadowDevil.cooldown - dt);
    this.shadowDevil.holdTimer = Math.max(0, this.shadowDevil.holdTimer - dt);
    this.shadowDevil.duckTimer = Math.max(0, this.shadowDevil.duckTimer - dt);
    this.shadowDevil.whisperTimer = Math.max(0, this.shadowDevil.whisperTimer - dt);

    const distToAlcove = Math.abs(this.scooter.x - SHADOW_ALCOVE.x);
    if (this.shadowDevil.duckTimer <= 0) {
      // Interactive Devil Temptation when carrying hot food past the shadowy stretch
      if (this.scooter.carryingFood && distToAlcove < 210 && !this.devilTemptedOrder) {
        this.devilTemptedOrder = true;
        this.shadowDevil.whisperTimer = 4.6;
        this.shadowDevil.holdTimer = 4.6;
        this.audio.playShadowWhisper();
        this.hud.showToast(
          '😈 Shadowy Temptation: "Floor it over the topes!" — Ride with care for a bonus Heart!',
          4.0
        );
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

    // First-pass greeting for Gym Coach Noé
    if (!this.coachGreeted && Math.abs(this.scooter.x - LANDMARKS.gym.x) < 130) {
      this.coachGreeted = true;
      this.world.spawnFloatingText(this.scooter.x, ROAD_Y - 100, '¡Hola, Coach!', '#6CE6D2');
    }

    // Subtle 1-line toasts when passing the 4 fictionalized neighborhood spots
    for (const spot of NEIGHBORHOOD_SPOTS) {
      if (!this.hoodSpotToasted.has(spot.id) && Math.abs(this.scooter.x - spot.x) < 85) {
        this.hoodSpotToasted.add(spot.id);
        this.hud.showToast(spot.toastEn, 2.8);
      }
    }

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

    // Easter egg: if Mateo was helped, passing his spot plays a warm guitar riff!
    this.guitarPassbyCooldown = Math.max(0, this.guitarPassbyCooldown - dt);
    if (
      this.helpedEncounters.has('guitarist') &&
      Math.abs(this.scooter.x - this.guitaristX) < 90 &&
      this.guitarPassbyCooldown <= 0
    ) {
      this.guitarPassbyCooldown = 10;
      this.audio.playGuitarPassby();
      this.world.spawnFloatingText(this.guitaristX, ROAD_Y - 90, '♪ Gracias, amigo! ♪', '#FFE29E');
    }

    // Update signpost, live minimap & delivery bag HUD
    const targetLm = LANDMARKS[this.targetLandmarkId];
    const objectiveText =
      this.phase === 'TO_CHEF'
        ? `Pick up at ${targetLm.name}`
        : this.phase === 'TO_CUSTOMER'
          ? `Deliver to ${this.currentOrder.customerName} (${targetLm.name})`
          : "Ride Home to Home Sweet Home for Christmas Dinner 🍛";

    this.hud.updateSignpost({
      objective: objectiveText,
      deltaX: targetLm.x - this.scooter.x,
      targetName: targetLm.shortName || targetLm.name,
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
