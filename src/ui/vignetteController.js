import { getStrings } from '../data/i18n.js';
import { getMealInfo } from '../data/personalize.js';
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
    this.dinnerBowlTitle = document.getElementById('dinner-bowl-title');
    this.dinnerWarmthText = document.getElementById('dinner-warmth-text');
    this.dinnerBar = document.getElementById('dinner-bar');

    this.canvas = document.getElementById('vignette-canvas');
    this.renderer = new VignetteRenderer(this.canvas);

    this.active = false;
    this.scene = null;
    this.serenadeState = null;
    this.homecomingState = null;
    this.lang = 'en';
    this.riderColor = 'red';

    this.btnSerenadeStrum.addEventListener('click', () => this._handleSerenadeStrum());
    this.canvas.addEventListener('click', () => {
      if (this.serenadeState && !this.serenadeState.finished) {
        this._handleSerenadeStrum();
      } else if (this.homecomingState && !this.homecomingState.done) {
        this._handleHomecomingGive();
      }
    });
  }

  setContext({ lang = 'en', riderColor = 'red' }) {
    this.lang = lang;
    this.riderColor = riderColor;
    if (this.scene) {
      this.scene.riderColor = riderColor;
    }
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
    const s = getStrings(this.lang);
    this.audio.playOrderBell();
    const startTemp = onTime ? 100 : 88;
    this.scene = { type: 'chef', dishName: order.dish, riderColor: this.riderColor };

    this._openBase({
      eyebrow: s.chefEyebrow,
      title: s.chefTitle(order.dish),
      speaker: 'Martín & Diana',
      text: onTime ? order.chefLine : order.chefLateLine,
      badgeText: onTime ? s.chefOnTimeBadge : s.chefWarmBadge,
      pills: [
        s.chefStartTemp(startTemp),
        s.chefPack,
        `⚠️ ${order.trait}`,
      ],
    });

    this._setChoices([
      {
        label: s.chefPackBtn,
        primary: true,
        onClick: () => {
          this.close();
          onComplete({ startTemp, onTimeBonus: onTime ? 1 : 0 });
        },
      },
    ]);
  }

  showStreetEncounter(encounter, carryingFood, onDecision) {
    const s = getStrings(this.lang);
    this.scene = { type: encounter.sceneType, helped: false, riderColor: this.riderColor };
    const tradeNote = carryingFood ? s.kindnessTradeNote : '';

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
              label: s.kindnessBackBtn,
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
    const s = getStrings(this.lang);
    const { foodTemp, packaging, resistedTemptation = false } = metrics;
    const avgCare = Math.round((foodTemp + packaging) / 2);
    let careBonus = 0;
    let careLabel = s.careWarm;
    if (foodTemp >= 72 && packaging >= 78) {
      careBonus = 2;
      careLabel = s.carePristine;
    } else if (avgCare >= 60) {
      careBonus = 1;
      careLabel = s.careCozy;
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
      riderColor: this.riderColor,
    };

    const pills = [
      `🌡️ Temp: ${foodTemp}%`,
      `📦 Pack: ${packaging}%`,
      `✨ ${careLabel}`,
    ];
    if (shadowMovedBonus > 0) {
      pills.push(s.shadowMovedPill);
    }

    this._openBase({
      eyebrow: s.deliveryEyebrow(order.number),
      title: s.deliveryTitle(order.dish, order.customerName),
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
            label: s.petBartoBtn,
            primary: false,
            onClick: () => {
              this.scene.bartoPetted = true;
              earnedHearts += 1;
              this.audio.playPuppyBark();
              this.audio.playHeartChime(2);
              this.badge.textContent = `♥ +${earnedHearts}`;
              this.speaker.textContent = 'Isaac & Barto';
              this.text.textContent = s.bartoPettedLine;
              renderIsaacChoices();
            },
          });
        }
        btns.push({
          label: s.nextOrderBtn,
          primary: true,
          onClick: () => {
            const petted = Boolean(this.scene.bartoPetted);
            this.close();
            onComplete({ earnedHearts, avgCare, bountyHearts: 0, bountyDone: false, bartoPetted: petted });
          },
        });
        this._setChoices(btns);
      };
      renderIsaacChoices();
    } else if (order.superBounty) {
      const bountyBtnLabel =
        order.superBounty.type === 'serenade' ? s.bountySerenadeBtn : s.bountyDinnerBtn;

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
          label: s.bountySkipBtn,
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
          label: order.number === 4 ? s.finishShiftBtn : s.nextOrderBtn,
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
    const s = getStrings(this.lang);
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
      title: `"${bounty.songTitle}"`,
      speaker: `${order.customerName}`,
      text: s.serenadeHint,
    });

    this.serenadeHud.classList.remove('hidden');
    this.serenadeLyric.textContent = bounty.lyrics[0];
    this.serenadeScore.textContent = s.serenadeHarmony(0, notes.length);
    this.btnSerenadeStrum.textContent = s.serenadeStrumBtn;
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
    const s = getStrings(this.lang);

    this.scene.ringPulse = 1.0;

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
      this.serenadeScore.textContent = s.serenadeHarmony(st.hits, st.notes.length);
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
    const s = getStrings(this.lang);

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
        label: s.serenadeDoneBtn,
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
    const s = getStrings(this.lang);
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
      if (this.dinnerBowlTitle) {
        this.dinnerBowlTitle.textContent = s.dinnerBowlLabel;
      }
      this.dinnerBar.style.width = `${pct}%`;
      this.dinnerWarmthText.textContent =
        stepIndex === 0
          ? 'Steam rises between you...'
          : stepIndex === 1
            ? 'Warm conversation fills the room...'
            : 'Last warm spoonful of pozole...';

      this._setChoices(
        step.choices.map((ch) => ({
          label: ch.label,
          primary: false,
          onClick: () => {
            this.audio.playHeartChime(2);
            stepIndex += 1;
            const nextPct = Math.max(0, Math.round(((bounty.steps.length - stepIndex) / bounty.steps.length) * 100));
            this.scene.bowlFullness = nextPct / 100;
            this.dinnerBar.style.width = `${nextPct}%`;

            if (stepIndex < bounty.steps.length) {
              this.text.textContent = ch.reply;
              this._setChoices([
                {
                  label: 'Stay & Keep Chatting → [Enter]',
                  primary: true,
                  onClick: () => renderStep(),
                },
              ]);
            } else {
              const bonusHearts = bounty.maxBonusHearts;
              this.audio.playHeartChime(bonusHearts);
              this.dinnerWarmthText.textContent = 'Finished warm & happy ♥';
              this.badge.textContent = `Super Bounty ♥ +${bonusHearts}`;
              this.badge.classList.remove('hidden');
              this.text.textContent = ch.reply;
              this._setChoices([
                {
                  label: s.dinnerBackBtn,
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

  showPoliceCoffeeCheckIn(onComplete) {
    const s = getStrings(this.lang);
    this.audio.playPatrolChirp();
    this.scene = { type: 'police_coffee', shared: false };

    this._openBase({
      eyebrow: 'NIGHT-WATCH CHECK-IN • AGUASCALIENTES PATROL',
      title: s.carolinaTitle,
      speaker: 'Officer Carolina',
      text: s.carolinaIntro,
    });

    this._setChoices([
      {
        label: s.carolinaClinkBtn,
        primary: true,
        onClick: () => {
          this.scene.shared = true;
          this.audio.playHeartChime(4);
          this.badge.textContent = 'Night-Watch ♥ +4';
          this.badge.classList.remove('hidden');
          this.speaker.textContent = 'Officer Carolina';
          this.text.textContent = s.carolinaSharedLine;
          this._setChoices([
            {
              label: s.carolinaBackBtn,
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
        label: s.carolinaWaveBtn,
        primary: false,
        onClick: () => {
          this.close();
          onComplete(0);
        },
      },
    ]);
  }

  showHomecoming({ totalHearts, homeName, from, to, wish, mealId, riderColor }, onComplete) {
    const s = getStrings(this.lang);
    const meal = getMealInfo(mealId, this.lang);
    this.audio.setMusicMix('homecoming');
    this.audio.playHomecomingChord();
    const displayTotal = Math.max(1, totalHearts);

    this.scene = {
      type: 'homecoming',
      totalHearts: displayTotal,
      transferredHearts: 0,
      givenRatio: 0,
      toasted: false,
      homeName,
      mealId: meal.id,
      mealCaption: `${meal.icon} ${meal.label}`,
      riderColor: riderColor || this.riderColor,
    };

    const fromTo = s.fromToLine(from, to);
    const speakerLabel = fromTo || s.climaxSpeaker;
    const introWithWish = wish
      ? `${s.climaxIntro(homeName, meal.label)} "${wish}"`
      : s.climaxIntro(homeName, meal.label);

    this._openBase({
      eyebrow: s.climaxEyebrow(homeName),
      title: s.climaxTitle(homeName),
      speaker: speakerLabel,
      text: introWithWish,
      badgeText: s.climaxFireflyBadge(0, totalHearts),
    });

    this.homecomingState = {
      totalHearts,
      transferred: 0,
      done: false,
      homeName,
      from,
      to,
      wish,
      onComplete,
    };

    this._renderHomecomingButton();
  }

  _renderHomecomingButton() {
    const st = this.homecomingState;
    if (!st) return;
    const s = getStrings(this.lang);

    if (!st.done) {
      const remaining = Math.max(0, st.totalHearts - st.transferred);
      const label =
        st.totalHearts === 0 ? s.climaxToastZero : s.climaxToastMore(remaining);
      this._setChoices([
        {
          label,
          primary: true,
          onClick: () => this._handleHomecomingGive(),
        },
      ]);
    } else {
      const fromTo = s.fromToLine(st.from, st.to);
      this.speaker.textContent = fromTo || st.homeName;
      const parts = [s.climaxCaption];
      if (st.wish) parts.push(`"${st.wish}"`);
      this.text.textContent = parts.join(' ');
      this._setChoices([
        {
          label: s.climaxOpenPostcard,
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
    const s = getStrings(this.lang);

    if (st.totalHearts <= 0) {
      st.done = true;
      this.scene.transferredHearts = 16;
      this.scene.givenRatio = 1;
      this.scene.toasted = true;
      this.badge.textContent = s.climaxToastDoneBadge;
      this.audio.playHomecomingChord();
      this.audio.playHeartChime(5);
      this._renderHomecomingButton();
      return;
    }

    const chunk = Math.max(3, Math.ceil(st.totalHearts / 3));
    st.transferred = Math.min(st.totalHearts, st.transferred + chunk);
    this.scene.transferredHearts = st.transferred;
    this.scene.givenRatio = st.transferred / Math.max(1, st.totalHearts);
    this.badge.textContent = s.climaxFireflyBadge(st.transferred, st.totalHearts);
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

    if (this.serenadeState && !this.serenadeState.finished) {
      const st = this.serenadeState;
      st.songTime += dt;
      this.scene.songTime = st.songTime;
      this.scene.ringPulse = Math.max(0, (this.scene.ringPulse || 0) - dt * 4.5);
      this.scene.feedbackTimer = Math.max(0, (this.scene.feedbackTimer || 0) - dt * 1.4);

      const lyricIdx = Math.min(
        st.bounty.lyrics.length - 1,
        Math.floor((st.songTime / st.endTime) * st.bounty.lyrics.length)
      );
      this.serenadeLyric.textContent = st.bounty.lyrics[lyricIdx];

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
      const buttons = this.choicesEl.querySelectorAll('button');
      if (buttons.length === 1) {
        buttons[0].click();
      }
    }

    this.renderer.render(dt, this.scene);
  }
}
