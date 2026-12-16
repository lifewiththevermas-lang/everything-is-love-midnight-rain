import { VignetteRenderer } from '../render/vignetteRenderer.js';

export class VignetteController {
  constructor(audio) {
    this.audio = audio;
    this.overlay = document.getElementById('vignette-overlay');
    this.eyebrow = document.getElementById('vignette-eyebrow');
    this.title = document.getElementById('vignette-title');
    this.badge = document.getElementById('vignette-badge');
    this.speaker = document.getElementById('vignette-speaker');
    this.text = document.getElementById('vignette-text');
    this.summaryPills = document.getElementById('vignette-summary-pills');
    this.choicesEl = document.getElementById('vignette-choices');

    this.serenadeHud = document.getElementById('serenade-hud');
    this.serenadeLyric = document.getElementById('serenade-lyric');
    this.serenadeScore = document.getElementById('serenade-score');
    this.btnSerenadeStrum = document.getElementById('btn-serenade-strum');

    this.dinnerHud = document.getElementById('dinner-hud');
    this.dinnerWarmthText = document.getElementById('dinner-warmth-text');
    this.dinnerBar = document.getElementById('dinner-bar');

    this.canvas = document.getElementById('vignette-canvas');
    this.renderer = new VignetteRenderer(this.canvas);

    this.active = false;
    this.scene = null;
    this.serenadeState = null;
    this.homecomingState = null;

    this.btnSerenadeStrum.addEventListener('click', () => this._handleSerenadeStrum());
    this.canvas.addEventListener('click', () => {
      if (this.serenadeState && !this.serenadeState.finished) {
        this._handleSerenadeStrum();
      } else if (this.homecomingState && !this.homecomingState.done) {
        this._handleHomecomingGive();
      }
    });
  }

  _openBase({ eyebrow, title, speaker, text, badgeText = null, pills = [] }) {
    this.active = true;
    this.serenadeState = null;
    this.homecomingState = null;

    this.overlay.classList.remove('hidden');
    this.serenadeHud.classList.add('hidden');
    this.dinnerHud.classList.add('hidden');

    this.eyebrow.textContent = eyebrow;
    this.title.textContent = title;
    this.speaker.textContent = speaker;
    this.text.textContent = text;

    if (badgeText) {
      this.badge.textContent = badgeText;
      this.badge.classList.remove('hidden');
    } else {
      this.badge.classList.add('hidden');
    }

    this.summaryPills.innerHTML = '';
    if (pills.length > 0) {
      this.summaryPills.classList.remove('hidden');
      for (const p of pills) {
        const span = document.createElement('span');
        span.className = 'summary-pill';
        span.textContent = p;
        this.summaryPills.appendChild(span);
      }
    } else {
      this.summaryPills.classList.add('hidden');
    }
  }

  _setChoices(choices) {
    this.choicesEl.innerHTML = '';
    choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.className = `choice-btn${choice.primary ? ' primary' : ''}`;
      btn.textContent = choice.label;
      btn.addEventListener('click', () => choice.onClick());
      this.choicesEl.appendChild(btn);
    });
  }

  close() {
    this.active = false;
    this.scene = null;
    this.serenadeState = null;
    this.homecomingState = null;
    this.overlay.classList.add('hidden');
  }

  showChefPickup(order, onTime, onComplete) {
    this.audio.playOrderBell();
    const startTemp = onTime ? 100 : 88;
    this.scene = { type: 'chef', dishName: order.dish };

    this._openBase({
      eyebrow: 'TACOS GAMA • DE MARTÍN & CUQUITA (DESDE 1995)',
      title: `Fresh ${order.dish}`,
      speaker: 'Martín & Cuquita',
      text: onTime ? order.chefLine : order.chefLateLine,
      badgeText: onTime ? 'On-Time Pickup! +1 ♥' : 'Warm & Ready',
      pills: [
        `🌡️ Starting Temp: ${startTemp}%`,
        `📦 Packaging: 100%`,
        `⚠️ ${order.trait}`,
      ],
    });

    this._setChoices([
      {
        label: 'Pack Into Delivery Box & Ride → [Enter]',
        primary: true,
        onClick: () => {
          this.close();
          onComplete({ startTemp, onTimeBonus: onTime ? 1 : 0 });
        },
      },
    ]);
  }

  showStreetEncounter(encounter, carryingFood, onDecision) {
    this.scene = { type: encounter.sceneType, helped: false };
    const tradeNote = carryingFood
      ? ' (Pausing cools your delivery slightly, but warms the street.)'
      : '';

    this._openBase({
      eyebrow: encounter.eyebrow,
      title: encounter.title,
      speaker: encounter.speaker,
      text: encounter.introText + tradeNote,
    });

    this._setChoices([
      {
        label: encounter.helpLabel,
        primary: true,
        onClick: () => {
          this.scene.helped = true;
          this.audio.playHeartChime(encounter.hearts);
          this.speaker.textContent = encounter.helpedSpeaker;
          this.text.textContent = encounter.helpedText;
          this.badge.textContent = `♥ +${encounter.hearts}`;
          this.badge.classList.remove('hidden');
          this._setChoices([
            {
              label: 'Back to the Scooter [Enter]',
              primary: true,
              onClick: () => {
                this.close();
                onDecision(true);
              },
            },
          ]);
        },
      },
      {
        label: encounter.skipLabel,
        primary: false,
        onClick: () => {
          this.close();
          onDecision(false);
        },
      },
    ]);
  }

  showDelivery(order, metrics, onComplete) {
    const { foodTemp, packaging, resistedTemptation = false } = metrics;
    const avgCare = Math.round((foodTemp + packaging) / 2);
    let careBonus = 0;
    let careLabel = 'Warm Delivery';
    if (foodTemp >= 72 && packaging >= 78) {
      careBonus = 2;
      careLabel = 'Piping Hot & Pristine! (+2 ♥)';
    } else if (avgCare >= 60) {
      careBonus = 1;
      careLabel = 'Cozy & Thoughtful (+1 ♥)';
    }
    const shadowMovedBonus = resistedTemptation && avgCare >= 72 ? 1 : 0;
    let earnedHearts = Math.max(2, order.baseHearts + careBonus + shadowMovedBonus);

    this.audio.setMusicMix('ducked');
    this.audio.playHeartChime(earnedHearts);
    this.scene = {
      type: 'delivery',
      customerName: order.customerName,
      hasBarto: Boolean(order.hasBarto),
      bartoPetted: false,
    };

    const pills = [
      `🌡️ Temp: ${foodTemp}%`,
      `📦 Packaging: ${packaging}%`,
      `✨ ${careLabel}`,
    ];
    if (shadowMovedBonus > 0) {
      pills.push('😈✨ Shadows Moved by Love (+1 ♥)');
    }

    this._openBase({
      eyebrow: `ORDER #${order.number} DELIVERED`,
      title: `${order.dish} for ${order.customerName}`,
      speaker: order.customerName,
      text: order.deliveryGreeting,
      badgeText: `♥ +${earnedHearts}`,
      pills,
    });

    if (order.hasBarto) {
      const renderIsaacChoices = () => {
        const btns = [];
        if (!this.scene.bartoPetted) {
          btns.push({
            label: '🐾 Greet & Pet Puppy Barto (+1\u00A0♥)',
            primary: false,
            onClick: () => {
              this.scene.bartoPetted = true;
              earnedHearts += 1;
              this.audio.playPuppyBark();
              this.audio.playHeartChime(2);
              this.badge.textContent = `♥ +${earnedHearts}`;
              this.speaker.textContent = 'Isaac & Barto';
              this.text.textContent =
                '"Haha, Barto loves you almost as much as he loves Tacos Gama! Look at that holiday scarf go—extra Heart from Barto!"';
              renderIsaacChoices();
            },
          });
        }
        btns.push({
          label: 'Next Order → [Enter]',
          primary: true,
          onClick: () => {
            this.close();
            onComplete({ earnedHearts, avgCare, bountyHearts: 0, bountyDone: false });
          },
        });
        this._setChoices(btns);
      };
      renderIsaacChoices();
    } else if (order.superBounty) {
      const bountyBtnLabel =
        order.superBounty.type === 'serenade'
          ? '🎸 Accept Super Bounty: Sing a Midnight Bolero (+♥)'
          : '🕯️ Accept Super Bounty: Stay Until He Finishes Dinner (+♥)';

      this._setChoices([
        {
          label: bountyBtnLabel,
          primary: true,
          onClick: () => {
            if (order.superBounty.type === 'serenade') {
              this.showSerenadeBounty(order, (bonusHearts) => {
                onComplete({ earnedHearts, avgCare, bountyHearts: bonusHearts, bountyDone: true });
              });
            } else {
              this.showDinnerBounty(order, (bonusHearts) => {
                onComplete({ earnedHearts, avgCare, bountyHearts: bonusHearts, bountyDone: true });
              });
            }
          },
        },
        {
          label: 'Smile warmly & continue shift',
          primary: false,
          onClick: () => {
            this.close();
            onComplete({ earnedHearts, avgCare, bountyHearts: 0, bountyDone: false });
          },
        },
      ]);
    } else {
      this._setChoices([
        {
          label: order.number === 4 ? 'Finish Shift & Head Home → [Enter]' : 'Next Order → [Enter]',
          primary: true,
          onClick: () => {
            this.close();
            onComplete({ earnedHearts, avgCare, bountyHearts: 0, bountyDone: false });
          },
        },
      ]);
    }
  }

  showSerenadeBounty(order, onComplete) {
    this.audio.setMusicMix('serenade');
    const bounty = order.superBounty;
    const notes = bounty.notes.map((n) => ({ ...n, hit: false, missed: false }));

    this.scene = {
      type: 'serenade',
      notes,
      songTime: 0,
      hits: 0,
      ringPulse: 0,
      feedback: '',
      feedbackTimer: 0,
    };

    this._openBase({
      eyebrow: bounty.eyebrow,
      title: `Singing "${bounty.songTitle}"`,
      speaker: `${order.customerName} on the Balcony`,
      text: 'Press SPACE / J / K or click the glowing button as each golden lantern-note drifts into the ring.',
    });

    this.serenadeHud.classList.remove('hidden');
    this.serenadeLyric.textContent = bounty.lyrics[0];
    this.serenadeScore.textContent = `Harmony: 0 / ${notes.length}`;
    this._setChoices([]);

    this.serenadeState = {
      bounty,
      notes,
      songTime: 0,
      endTime: notes[notes.length - 1].time + 1.4,
      hits: 0,
      finished: false,
      onComplete,
    };
  }

  _handleSerenadeStrum() {
    const st = this.serenadeState;
    if (!st || st.finished) return;

    this.scene.ringPulse = 1.0;

    // Find closest unhit note within generous cozy window (±0.34s)
    let bestNote = null;
    let bestDiff = Infinity;
    for (const n of st.notes) {
      if (n.hit || n.missed) continue;
      const diff = Math.abs(n.time - st.songTime);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestNote = n;
      }
    }

    if (bestNote && bestDiff <= 0.34) {
      bestNote.hit = true;
      st.hits += 1;
      this.scene.hits = st.hits;
      this.scene.feedback = bestDiff <= 0.14 ? 'Warm Harmony ♥' : 'Sweet Note ♪';
      this.scene.feedbackTimer = 1.0;
      this.audio.playSerenadeNote(bestNote.pitch, true);
      this.serenadeScore.textContent = `Harmony: ${st.hits} / ${st.notes.length}`;
    } else {
      this.audio.playSerenadeNote(261.63, false);
      this.scene.feedback = 'Soft Hum...';
      this.scene.feedbackTimer = 0.7;
    }
  }

  _finishSerenade() {
    const st = this.serenadeState;
    if (!st || st.finished) return;
    st.finished = true;

    const ratio = st.hits / st.notes.length;
    const bonusHearts = Math.max(4, Math.min(st.bounty.maxBonusHearts, Math.round(3 + ratio * 4.2)));
    this.audio.playHeartChime(bonusHearts);

    this.serenadeHud.classList.add('hidden');
    this.badge.textContent = `Super Bounty ♥ +${bonusHearts}`;
    this.badge.classList.remove('hidden');
    this.speaker.textContent = 'Alejandra';
    this.text.textContent =
      ratio >= 0.75
        ? '"That sounded just like my abuelo... My heart feels completely calm now. Thank you, Mr. Homemaker!"'
        : '"Your warm voice made the rain feel like a lullaby. Thank you for staying a moment, Mr. Homemaker!"';

    this._setChoices([
      {
        label: 'Wave Goodbye & Continue Shift → [Enter]',
        primary: true,
        onClick: () => {
          const doneCb = st.onComplete;
          this.close();
          doneCb(bonusHearts);
        },
      },
    ]);
  }

  showDinnerBounty(order, onComplete) {
    this.audio.setMusicMix('ducked');
    const bounty = order.superBounty;
    let stepIndex = 0;

    this.scene = {
      type: 'dinner',
      bowlFullness: 1.0,
    };

    const renderStep = () => {
      const step = bounty.steps[stepIndex];
      const pct = Math.round(((bounty.steps.length - stepIndex) / bounty.steps.length) * 100);
      this.scene.bowlFullness = pct / 100;

      this._openBase({
        eyebrow: bounty.eyebrow,
        title: bounty.title,
        speaker: step.speaker,
        text: step.text,
      });

      this.dinnerHud.classList.remove('hidden');
      this.dinnerBar.style.width = `${pct}%`;
      this.dinnerWarmthText.textContent =
        stepIndex === 0
          ? 'Steam rises between you...'
          : stepIndex === 1
            ? 'Halfway through a warm dinner...'
            : 'Almost finished — the room feels bright';

      this._setChoices(
        step.choices.map((ch) => ({
          label: ch.label,
          primary: false,
          onClick: () => {
            this.audio.playHeartChime(2);
            stepIndex += 1;
            const nextPct = Math.round(((bounty.steps.length - stepIndex) / bounty.steps.length) * 100);
            this.scene.bowlFullness = nextPct / 100;
            this.dinnerBar.style.width = `${nextPct}%`;
            this.speaker.textContent = 'Diana';
            this.text.textContent = ch.reply;

            if (stepIndex < bounty.steps.length) {
              this._setChoices([
                {
                  label: 'Stay a little longer... [Enter]',
                  primary: true,
                  onClick: () => renderStep(),
                },
              ]);
            } else {
              const bonusHearts = bounty.maxBonusHearts;
              this.audio.playHeartChime(5);
              this.dinnerWarmthText.textContent = 'Empty bowl & full heart ♥';
              this.badge.textContent = `Super Bounty ♥ +${bonusHearts}`;
              this.badge.classList.remove('hidden');
              this._setChoices([
                {
                  label: 'Step Back Into the Midnight Rain → [Enter]',
                  primary: true,
                  onClick: () => {
                    this.close();
                    onComplete(bonusHearts);
                  },
                },
              ]);
            }
          },
        }))
      );
    };

    renderStep();
  }

  showPostDeliveryChoice(completedCount, totalOrders, onChoice) {
    this.audio.setMusicMix('ducked');
    this.scene = {
      type: 'homecoming',
      totalHearts: Math.max(4, completedCount * 4),
      transferredHearts: 4,
      givenRatio: 0.35,
      toasted: false,
    };

    this._openBase({
      eyebrow: `DELIVERY #${completedCount} COMPLETE • FLEXIBLE SHIFT`,
      title: 'Keep Riding or Head to Christmas Dinner?',
      speaker: "Casa Verma's",
      text: `You've finished ${completedCount} of ${totalOrders} midnight deliveries. Ready for another warm order from Tacos Gama, or would you like to ride straight to Casa Verma's for Butter Chicken & Special Naan with Sandeep & Suman?`,
    });

    this._setChoices([
      {
        label: '🛵 Take Next Delivery → [Enter]',
        primary: true,
        onClick: () => {
          this.close();
          onChoice('next');
        },
      },
      {
        label: "🍛 Join the Vermas for Dinner at Casa Verma's",
        primary: false,
        onClick: () => {
          this.close();
          onChoice('dinner');
        },
      },
    ]);
  }

  showPoliceCoffeeCheckIn(onComplete) {
    this.audio.playPatrolChirp();
    this.scene = { type: 'police_coffee', shared: false };

    this._openBase({
      eyebrow: 'NIGHT-WATCH CHECK-IN • AGUASCALIENTES PATROL',
      title: "Officer Carolina's Coffee Break",
      speaker: 'Officer Carolina',
      text: '"¡Buenas noches, Mr. Homemaker! Saw your Santa hat and fairy lights shining through the rain. Pull up beside the patrol van—I\'ve got a fresh thermos of hot café de olla!"',
    });

    this._setChoices([
      {
        label: '☕ Clink warm coffee mugs & chat (+4\u00A0♥)',
        primary: true,
        onClick: () => {
          this.scene.shared = true;
          this.audio.playHeartChime(4);
          this.badge.textContent = 'Night-Watch ♥ +4';
          this.badge.classList.remove('hidden');
          this.speaker.textContent = 'Officer Carolina';
          this.text.textContent =
            '"Nothing beats hot coffee on a rainy Aguascalientes Christmas shift! Keep those Tacos Gama orders warm—and tell Sandeep & Suman at Casa Verma\'s ¡Feliz Navidad!"';
          this._setChoices([
            {
              label: 'Wave & Roll Back Onto the Avenue → [Enter]',
              primary: true,
              onClick: () => {
                this.close();
                onComplete(4);
              },
            },
          ]);
        },
      },
      {
        label: 'Give a friendly wave & keep rolling',
        primary: false,
        onClick: () => {
          this.close();
          onComplete(0);
        },
      },
    ]);
  }

  showHomecoming(totalHearts, onComplete) {
    this.audio.setMusicMix('homecoming');
    this.audio.playHomecomingChord();
    const displayTotal = Math.max(1, totalHearts);
    this.scene = {
      type: 'homecoming',
      totalHearts: displayTotal,
      transferredHearts: 0,
      givenRatio: 0,
      toasted: false,
    };

    this._openBase({
      eyebrow: "CASA VERMA'S • CHRISTMAS DINNER FEAST",
      title: "Christmas Feast at Casa Verma's",
      speaker: 'Sandeep & Suman',
      text: '"Welcome home to Casa Verma\'s! Pull up a chair beneath the fairy lights and star lantern—we made steaming copper bowls of rich Butter Chicken and fresh Special Garlic & Butter Naan just for tonight!"',
      badgeText: `0 / ${totalHearts} ♥ Fireflies`,
    });

    this.homecomingState = {
      totalHearts,
      transferred: 0,
      done: false,
      onComplete,
    };

    this._renderHomecomingButton();
  }

  _renderHomecomingButton() {
    const st = this.homecomingState;
    if (!st) return;

    if (!st.done) {
      const remaining = Math.max(0, st.totalHearts - st.transferred);
      const label =
        st.totalHearts === 0
          ? "🥂 Toast the Night & Light the Christmas Fireflies [Space / Enter]"
          : `🥂 Share Hearts into Golden Fireflies (${remaining} left) [Space / Enter]`;
      this._setChoices([
        {
          label,
          primary: true,
          onClick: () => this._handleHomecomingGive(),
        },
      ]);
    } else {
      this.speaker.textContent = 'Sandeep & Suman';
      this.text.textContent =
        '"¡Feliz Navidad from Casa Verma\'s! As the rain softens and the golden fireflies dance over our Butter Chicken & Special Naan, here is to warmth, kindness, and love all year long."';
      this._setChoices([
        {
          label: '🎄 Open "Feliz Navidad from Casa Verma\'s" Postcard [Enter]',
          primary: true,
          onClick: () => {
            const cb = st.onComplete;
            this.close();
            cb();
          },
        },
      ]);
    }
  }

  _handleHomecomingGive() {
    const st = this.homecomingState;
    if (!st || st.done) return;

    if (st.totalHearts <= 0) {
      st.done = true;
      this.scene.transferredHearts = 16;
      this.scene.givenRatio = 1;
      this.scene.toasted = true;
      this.badge.textContent = '✨ Christmas Toast ♥';
      this.audio.playHomecomingChord();
      this.audio.playHeartChime(5);
      this._renderHomecomingButton();
      return;
    }

    const chunk = Math.max(3, Math.ceil(st.totalHearts / 3));
    st.transferred = Math.min(st.totalHearts, st.transferred + chunk);
    this.scene.transferredHearts = st.transferred;
    this.scene.givenRatio = st.transferred / Math.max(1, st.totalHearts);
    this.badge.textContent = `${st.transferred} / ${st.totalHearts} ♥ Fireflies`;
    this.audio.playHomecomingChord();

    if (st.transferred >= st.totalHearts) {
      st.done = true;
      this.scene.toasted = true;
      this.audio.playHeartChime(5);
    }
    this._renderHomecomingButton();
  }

  update(dt, input) {
    if (!this.active) return;

    // Rhythm Serenade tick
    if (this.serenadeState && !this.serenadeState.finished) {
      const st = this.serenadeState;
      st.songTime += dt;
      this.scene.songTime = st.songTime;
      this.scene.ringPulse = Math.max(0, (this.scene.ringPulse || 0) - dt * 4.5);
      this.scene.feedbackTimer = Math.max(0, (this.scene.feedbackTimer || 0) - dt * 1.4);

      // Update floating lyric line
      const lyricIdx = Math.min(
        st.bounty.lyrics.length - 1,
        Math.floor((st.songTime / st.endTime) * st.bounty.lyrics.length)
      );
      this.serenadeLyric.textContent = st.bounty.lyrics[lyricIdx];

      // Mark passed notes gently
      for (const n of st.notes) {
        if (!n.hit && !n.missed && st.songTime - n.time > 0.34) {
          n.missed = true;
        }
      }

      if (input.consumeStrum()) {
        this._handleSerenadeStrum();
      }

      if (st.songTime >= st.endTime) {
        this._finishSerenade();
      }
    } else if (this.homecomingState && !this.homecomingState.done) {
      if (input.consumeStrum() || input.consumeInteract()) {
        this._handleHomecomingGive();
      }
    } else if (input.consumeInteract()) {
      // Allow Enter/E to activate the primary button when only 1 choice exists
      const buttons = this.choicesEl.querySelectorAll('button');
      if (buttons.length === 1) {
        buttons[0].click();
      }
    }

    this.renderer.render(dt, this.scene);
  }
}
