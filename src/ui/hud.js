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

    this.bagPanel = document.getElementById('bag-panel');
    this.bagDishName = document.getElementById('bag-dish-name');
    this.bagDishNote = document.getElementById('bag-dish-note');
    this.tempValue = document.getElementById('temp-value');
    this.tempBar = document.getElementById('temp-bar');
    this.packValue = document.getElementById('pack-value');
    this.packBar = document.getElementById('pack-bar');

    this.floatingPrompt = document.getElementById('floating-prompt');
    this.floatingPromptText = document.getElementById('floating-prompt-text');
    this.toastBanner = document.getElementById('toast-banner');
    this.audioIcon = document.getElementById('audio-icon');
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

  updateBag(scooter, order) {
    if (!scooter.carryingFood || !order) {
      this.bagPanel.classList.add('hidden');
      return;
    }
    this.bagPanel.classList.remove('hidden');
    this.bagDishName.textContent = order.dish;
    this.bagDishNote.textContent = order.trait;

    const temp = Math.round(scooter.foodTemp);
    const pack = Math.round(scooter.packaging);

    this.tempValue.textContent = `${temp}%`;
    this.tempBar.style.width = `${temp}%`;
    this.tempBar.style.background =
      temp >= 68
        ? 'linear-gradient(90deg, #e76f51, #ffbe55)'
        : temp >= 42
          ? 'linear-gradient(90deg, #d97a45, #f2b94b)'
          : 'linear-gradient(90deg, #6283b8, #9bb8e6)';

    this.packValue.textContent = `${pack}%`;
    this.packBar.style.width = `${pack}%`;
    this.packBar.style.background =
      pack >= 70
        ? 'linear-gradient(90deg, #4db884, #87e0b2)'
        : pack >= 45
          ? 'linear-gradient(90deg, #d8963e, #f2c15a)'
          : 'linear-gradient(90deg, #cf4f4f, #eb7872)';
  }

  triggerBagJolt() {
    this.bagPanel.classList.remove('jolt');
    void this.bagPanel.offsetWidth;
    this.bagPanel.classList.add('jolt');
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
        this.touchInteractLabel.textContent = 'Victor Check-In';
      } else if (interaction.type === 'encounter') {
        this.touchInteractIcon.textContent = '✨';
        this.touchInteractLabel.textContent = 'Help Neighbor';
      } else if (interaction.type === 'home') {
        this.touchInteractIcon.textContent = '🏡';
        this.touchInteractLabel.textContent = 'Home to Suman';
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
