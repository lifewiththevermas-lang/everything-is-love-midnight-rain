export class HudManager {
  constructor() {
    this.hudLayer = document.getElementById('hud-layer');
    this.heartsBadge = document.getElementById('hearts-badge');
    this.heartsCount = document.getElementById('hearts-count');
    this.shiftOrderLabel = document.getElementById('shift-order-label');
    this.shiftClock = document.getElementById('shift-clock');

    this.signpostArrow = document.getElementById('signpost-arrow');
    this.signpostObjective = document.getElementById('signpost-objective');
    this.signpostDistance = document.getElementById('signpost-distance');
    this.pickupTimerPill = document.getElementById('pickup-timer-pill');
    this.pickupTimerVal = document.getElementById('pickup-timer-val');

    this.floatingPrompt = document.getElementById('floating-prompt');
    this.floatingPromptText = document.getElementById('floating-prompt-text');
    this.toastBanner = document.getElementById('toast-banner');
    this.btnAudio = document.getElementById('btn-audio');
    this.audioIcon = document.getElementById('audio-icon');
    this.audioLabel = document.getElementById('audio-label');
    this.minimapRouteDist = document.getElementById('minimap-route-dist');
    this.mapStatusLine = document.getElementById('map-status-line');

    this.touchInteractBtn = document.getElementById('btn-touch-interact');
    this.touchInteractIcon = document.getElementById('touch-interact-icon');
    this.touchInteractLabel = document.getElementById('touch-interact-label');

    this.toastTimer = 0;
  }

  setVisible(visible) {
    this.hudLayer.classList.toggle('hidden', !visible);
  }

  setAudioMuted(muted) {
    this.audioIcon.textContent = muted ? '🔇' : '🔊';
    if (this.audioLabel) {
      this.audioLabel.textContent = muted ? 'OFF' : 'ON';
    }
    if (this.btnAudio) {
      this.btnAudio.classList.toggle('muted', Boolean(muted));
      this.btnAudio.setAttribute('aria-pressed', String(!muted));
    }
  }

  setHearts(count, animate = false) {
    this.heartsCount.textContent = String(count);
    if (animate) {
      this.heartsBadge.classList.remove('pulse');
      void this.heartsBadge.offsetWidth;
      this.heartsBadge.classList.add('pulse');
      setTimeout(() => this.heartsBadge.classList.remove('pulse'), 280);
    }
  }

  setShiftMeta(orderText, clockText) {
    this.shiftOrderLabel.textContent = orderText;
    this.shiftClock.textContent = clockText;
  }

  updateSignpost({ objective, deltaX, targetName = '', pickupTimer = null }) {
    this.signpostObjective.textContent = objective;
    const distMeters = Math.max(0, Math.round(Math.abs(deltaX) / 14));
    let shortDir = 'Here ★';
    if (distMeters <= 4) {
      this.signpostArrow.textContent = '★';
      this.signpostDistance.textContent = 'Here!';
    } else if (deltaX > 0) {
      this.signpostArrow.textContent = '→';
      this.signpostDistance.textContent = `${distMeters} m East`;
      shortDir = `${distMeters} m →`;
    } else {
      this.signpostArrow.textContent = '←';
      this.signpostDistance.textContent = `${distMeters} m West`;
      shortDir = `← ${distMeters} m`;
    }

    if (this.minimapRouteDist) {
      this.minimapRouteDist.textContent = targetName
        ? `${targetName} · ${shortDir}`
        : shortDir;
    }

    if (this.mapStatusLine) {
      this.mapStatusLine.textContent = `Active Route: ${objective} (${this.signpostDistance.textContent})`;
    }

    if (pickupTimer !== null) {
      this.pickupTimerPill.classList.remove('hidden');
      const sec = Math.max(0, Math.ceil(pickupTimer));
      this.pickupTimerVal.textContent = sec > 0 ? `${sec}s` : 'Late';
      this.pickupTimerPill.classList.toggle('urgent', sec <= 8);
    } else {
      this.pickupTimerPill.classList.add('hidden');
    }
  }

  updateBag() {
    // Food Temp & Packaging gauges are rendered diegetically on Mr. Homemaker's scooter delivery bag
  }

  triggerBagJolt() {
    // Visual wobble & flash happen directly on the scooter's delivery bag
  }

  setPrompt(text, interaction = null) {
    if (!text) {
      this.floatingPrompt.classList.add('hidden');
    } else {
      this.floatingPromptText.textContent = text;
      this.floatingPrompt.classList.remove('hidden');
    }

    if (this.touchInteractBtn) {
      const ready = Boolean(interaction);
      this.touchInteractBtn.classList.toggle('ready', ready);
      if (!ready) {
        this.touchInteractIcon.textContent = '♥';
        this.touchInteractLabel.textContent = 'Collect Bounty';
      } else if (interaction.type === 'chef') {
        this.touchInteractIcon.textContent = '🍲';
        this.touchInteractLabel.textContent = 'Pick Up';
      } else if (interaction.type === 'deliver') {
        this.touchInteractIcon.textContent = '♥';
        this.touchInteractLabel.textContent = 'Deliver / Bounty';
      } else if (interaction.type === 'police_van') {
        this.touchInteractIcon.textContent = '☕';
        this.touchInteractLabel.textContent = 'Officer Carolina';
      } else if (interaction.type === 'encounter') {
        this.touchInteractIcon.textContent = '✨';
        this.touchInteractLabel.textContent = 'Help Neighbor';
      } else if (interaction.type === 'home') {
        this.touchInteractIcon.textContent = '🍛';
        this.touchInteractLabel.textContent = "Casa Verma's";
      }
    }
  }

  showToast(message, duration = 2.6) {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.remove('hidden');
    this.toastTimer = duration;
  }

  update(dt) {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastBanner.classList.add('hidden');
      }
    }
  }
}
