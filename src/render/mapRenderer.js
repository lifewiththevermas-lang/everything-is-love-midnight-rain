import {
  CITY_BOARD,
  LANDMARKS,
  LANDMARK_LIST,
  NEIGHBORHOOD_SPOTS,
  ORDERS,
  SHADOW_ALCOVE,
  STREETLAMP_POSITIONS,
  STREET_ENCOUNTERS,
  WORLD_WIDTH,
} from '../data/shiftData.js';
import { getStrings } from '../data/i18n.js';

export class MapRenderer {
  constructor(minimapCanvas, townMapCanvas) {
    this.minimapCanvas = minimapCanvas;
    this.minimapCtx = minimapCanvas.getContext('2d');
    this.townMapCanvas = townMapCanvas;
    this.townMapCtx = townMapCanvas.getContext('2d');
    this.time = 0;
  }

  _worldToX(worldX, padL, padR, width) {
    const t = Math.max(0, Math.min(1, (worldX - 160) / (WORLD_WIDTH - 320)));
    return padL + t * (width - padL - padR);
  }

  _drawSparkle(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.22, y - r * 0.22, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.22, y + r * 0.22, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.22, y + r * 0.22, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.22, y - r * 0.22, x, y - r);
    ctx.closePath();
    ctx.fill();
  }

  _drawHouseIcon(ctx, x, y, scale, fill, glowColor = null) {
    if (glowColor) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 16 * scale);
      g.addColorStop(0, glowColor);
      g.addColorStop(1, 'rgba(255, 200, 110, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 16 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(9, 0);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-6.5, 0, 13, 8);
    ctx.fillStyle = '#3B1F16';
    ctx.fillRect(-2, 3, 4, 5);
    ctx.restore();
  }

  _drawCityBoardIcon(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#203159';
    ctx.strokeStyle = '#FFD37A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-8, -6, 16, 10, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFD37A';
    ctx.fillRect(-5, 4, 2, 4);
    ctx.fillRect(3, 4, 2, 4);
    ctx.fillStyle = '#FFF5D6';
    ctx.fillRect(-5, -2, 10, 2);
    ctx.restore();
  }

  _drawChurchIcon(ctx, x, y, scale) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 15 * scale);
    g.addColorStop(0, 'rgba(255, 214, 132, 0.5)');
    g.addColorStop(1, 'rgba(255, 214, 132, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 15 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#E8C696';
    ctx.fillRect(-8, -7, 4, 14);
    ctx.fillRect(4, -7, 4, 14);
    ctx.fillRect(-4, -3, 8, 10);
    ctx.fillStyle = '#FFF2C8';
    ctx.fillRect(-6.5, -10, 1.2, 3);
    ctx.fillRect(5.5, -10, 1.2, 3);
    ctx.fillStyle = '#E85D75';
    ctx.beginPath();
    ctx.arc(0, 1, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawGymIcon(ctx, x, y, scale) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 14 * scale);
    g.addColorStop(0, 'rgba(100, 226, 207, 0.58)');
    g.addColorStop(1, 'rgba(100, 226, 207, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 14 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#142B3D';
    ctx.strokeStyle = '#6CE6D2';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E8FFFB';
    ctx.fillRect(-4.6, -1, 9.2, 2);
    ctx.fillRect(-5.4, -3.2, 2.2, 6.4);
    ctx.fillRect(3.2, -3.2, 2.2, 6.4);
    ctx.restore();
  }

  _drawDevilIcon(ctx, x, y, scale, discovered = false) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, 13 * scale);
    g.addColorStop(0, discovered ? 'rgba(255, 190, 85, 0.55)' : 'rgba(176, 108, 224, 0.45)');
    g.addColorStop(1, 'rgba(176, 108, 224, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 13 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#1E152E';
    ctx.strokeStyle = discovered ? '#FFCA68' : '#C98BFF';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 1, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C94B5C';
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.lineTo(-7, -8.5);
    ctx.lineTo(-1.5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -3);
    ctx.lineTo(7, -8.5);
    ctx.lineTo(1.5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFC24A';
    ctx.beginPath();
    ctx.arc(-2.2, 0.5, 1.3, 0, Math.PI * 2);
    ctx.arc(2.2, 0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawPoliceVanIcon(ctx, x, y, scale, facing = 1, lightTime = 0) {
    const redOn = Math.sin(lightTime * 8.5) > 0;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 16 * scale);
    g.addColorStop(0, redOn ? 'rgba(255, 94, 114, 0.65)' : 'rgba(92, 174, 255, 0.65)');
    g.addColorStop(1, 'rgba(92, 174, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 16 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);
    ctx.fillStyle = '#254273';
    ctx.strokeStyle = '#EAF2FF';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-8, -4.5, 16, 9, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = redOn ? '#FF5E6C' : '#66B8FF';
    ctx.beginPath();
    ctx.arc(0, -5.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawSpotDot(ctx, x, y, type, scale = 1) {
    const colors = {
      oxxo: 'rgba(244, 179, 80, 0.72)',
      water: 'rgba(104, 208, 242, 0.72)',
      park: 'rgba(104, 196, 138, 0.72)',
      pharmacy: 'rgba(116, 224, 166, 0.72)',
    };
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(16, 24, 44, 0.85)';
    ctx.strokeStyle = colors[type] || 'rgba(196, 206, 224, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors[type] || 'rgba(196, 206, 224, 0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawChefPin(ctx, x, y, scale, active) {
    const pulse = active ? 1 + Math.sin(this.time * 5) * 0.16 : 1;
    const g = ctx.createRadialGradient(x, y, 2, x, y, (active ? 20 : 12) * scale * pulse);
    g.addColorStop(0, active ? 'rgba(255, 190, 85, 0.72)' : 'rgba(255, 190, 85, 0.3)');
    g.addColorStop(1, 'rgba(255, 190, 85, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, (active ? 20 : 12) * scale * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = active ? '#FFBE55' : '#D9944A';
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFF3D4';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#2A160B';
    ctx.beginPath();
    ctx.arc(-2, -1.5, 2.3, 0, Math.PI * 2);
    ctx.arc(2, -1.5, 2.3, 0, Math.PI * 2);
    ctx.arc(0, -3, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-3.5, 0, 7, 3.2);
    ctx.restore();
  }

  _drawHeartPin(ctx, x, y, scale, active, isBounty = false, completed = false) {
    if (completed) {
      ctx.fillStyle = '#66D19E';
      ctx.beginPath();
      ctx.arc(x, y, 5.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#102420';
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.moveTo(x - 2.4 * scale, y);
      ctx.lineTo(x - 0.4 * scale, y + 2.2 * scale);
      ctx.lineTo(x + 3 * scale, y - 2.2 * scale);
      ctx.stroke();
      return;
    }

    const pulse = active ? 1 + Math.sin(this.time * 5.2) * 0.18 : 1;
    if (active || isBounty) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, (active ? 22 : 12) * scale * pulse);
      g.addColorStop(0, active ? 'rgba(255, 107, 122, 0.78)' : 'rgba(255, 130, 145, 0.25)');
      g.addColorStop(1, 'rgba(255, 107, 122, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, (active ? 22 : 12) * scale * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = active ? '#FF6B7A' : 'rgba(255, 132, 146, 0.58)';
    ctx.font = `bold ${Math.round(14 * scale * (active ? 1.15 : 0.92))}px Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♥', x, y + 0.5);

    if (isBounty && active) {
      ctx.strokeStyle = 'rgba(255, 218, 128, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, 10 * scale * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  renderMinimap(dt, state) {
    this.time += dt;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const homeLabel = state.homeName || LANDMARKS.home.shortName;
    const cssWidth = this.minimapCanvas.getBoundingClientRect().width || w;
    const compact = cssWidth < 245;
    const padL = compact ? 18 : 24;
    const padR = compact ? 18 : 24;
    const roadY = compact ? Math.round(h * 0.56) : 21;
    const iconScale = compact ? 1.15 : 0.92;

    // Soft cobblestone street track
    ctx.strokeStyle = 'rgba(255, 224, 178, 0.18)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(padL, roadY);
    ctx.lineTo(w - padR, roadY);
    ctx.stroke();

    // Subtle streetlamp amber dots along road
    ctx.fillStyle = 'rgba(255, 198, 102, 0.32)';
    for (const lx of STREETLAMP_POSITIONS) {
      const mx = this._worldToX(lx, padL, padR, w);
      ctx.beginPath();
      ctx.arc(mx, roadY, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Muted neighborhood spot markers (OXXO, Agua Pura, Parque, Farmacia)
    for (const spot of NEIGHBORHOOD_SPOTS) {
      const sx = this._worldToX(spot.x, padL, padR, w);
      this._drawSpotDot(ctx, sx, roadY + 7, spot.type, compact ? 0.85 : 0.72);
    }

    // Active glowing route highlight between scooter & target landmark
    const riderX = this._worldToX(state.scooter.x, padL, padR, w);
    const targetLm = LANDMARKS[state.targetLandmarkId];
    if (targetLm) {
      const targetX = this._worldToX(targetLm.x, padL, padR, w);
      const routeGrad = ctx.createLinearGradient(riderX, roadY, targetX, roadY);
      routeGrad.addColorStop(0, '#FFE3A3');
      routeGrad.addColorStop(
        1,
        state.phase === 'TO_CHEF'
          ? '#FFBE55'
          : state.phase === 'RIDE_HOME'
            ? '#FFD166'
            : '#FF6B7A'
      );
      ctx.strokeStyle = routeGrad;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(riderX, roadY);
      ctx.lineTo(targetX, roadY);
      ctx.stroke();
    }

    // Street Kindness Encounter sparkles (soft cyan / gold)
    for (const enc of STREET_ENCOUNTERS) {
      const ex = this._worldToX(enc.x, padL, padR, w);
      const helped = state.helpedEncounters.has(enc.id);
      if (helped) {
        ctx.fillStyle = 'rgba(102, 209, 158, 0.55)';
        ctx.beginPath();
        ctx.arc(ex, roadY - 10, 2.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const pulse = 4.6 + Math.sin(this.time * 4.2 + enc.x) * 1.2;
        this._drawSparkle(ctx, ex, roadY - 11, pulse, '#7BE8FF');
        this._drawSparkle(ctx, ex, roadY - 11, pulse * 0.52, '#FFF2B8');
      }
    }

    // Aguascalientes City Welcome Board icon
    const boardX = this._worldToX(CITY_BOARD.x, padL, padR, w);
    this._drawCityBoardIcon(ctx, boardX, roadY - 10, compact ? 0.85 : 0.72);

    // Shadowy Devil's Archway icon
    const devilX = this._worldToX(SHADOW_ALCOVE.x, padL, padR, w);
    this._drawDevilIcon(ctx, devilX, roadY - 11, compact ? 0.92 : 0.78, Boolean(state.shadowDevil?.discovered));

    // Destination Home (far west)
    const homeX = this._worldToX(LANDMARKS.home.x, padL, padR, w);
    const homeActive = state.phase === 'RIDE_HOME';
    this._drawHouseIcon(
      ctx,
      homeX,
      roadY - 2,
      homeActive ? iconScale * 1.2 : iconScale,
      homeActive ? '#FFE08A' : '#E8B26B',
      homeActive ? 'rgba(255, 206, 102, 0.78)' : 'rgba(255, 198, 102, 0.22)'
    );

    // Gym Coach Noé icon
    const gymX = this._worldToX(LANDMARKS.gym.x, padL, padR, w);
    this._drawGymIcon(ctx, gymX, roadY - 1, iconScale * 0.9);

    // Don Martín's Tacos (Martín & Diana) Kitchen pin
    const chefX = this._worldToX(LANDMARKS.chef.x, padL, padR, w);
    this._drawChefPin(ctx, chefX, roadY - 1, iconScale, state.phase === 'TO_CHEF');

    // Parroquia Colonial Church icon
    const churchX = this._worldToX(LANDMARKS.church.x, padL, padR, w);
    this._drawChurchIcon(ctx, churchX, roadY - 3, iconScale);

    // Customer / Super Bounty doors (Isaac, Alejandra, Lucía, Sofía)
    ORDERS.forEach((ord, idx) => {
      const lm = LANDMARKS[ord.landmarkId];
      const cx = this._worldToX(lm.x, padL, padR, w);
      const completed = idx < state.orderIndex;
      const active = state.phase === 'TO_CUSTOMER' && idx === state.orderIndex;
      this._drawHeartPin(ctx, cx, roadY - 1, iconScale, active, Boolean(ord.superBounty), completed);
    });

    // Subtle muted dots for ambient cars & trucks along the street
    if (state.traffic && state.traffic.length > 0) {
      for (const v of state.traffic) {
        if (v.x < 160 || v.x > WORLD_WIDTH - 160) continue;
        const tx = this._worldToX(v.x, padL, padR, w);
        ctx.fillStyle = v.type === 'truck' ? 'rgba(218, 200, 172, 0.52)' : 'rgba(186, 202, 228, 0.46)';
        ctx.beginPath();
        ctx.arc(tx, roadY + 2, v.type === 'truck' ? 2.6 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Officer Carolina's live moving police patrol van beacon
    if (state.policeVan) {
      const vanX = this._worldToX(state.policeVan.x, padL, padR, w);
      this._drawPoliceVanIcon(
        ctx,
        vanX,
        roadY - 9,
        compact ? 0.96 : 0.74,
        state.policeVan.facing,
        state.policeVan.lightTime
      );
    }

    // Mr. Homemaker's live scooter beacon
    const riderGlow = ctx.createRadialGradient(riderX, roadY, 2, riderX, roadY, compact ? 18 : 14);
    riderGlow.addColorStop(0, 'rgba(255, 240, 178, 0.92)');
    riderGlow.addColorStop(1, 'rgba(255, 210, 110, 0)');
    ctx.fillStyle = riderGlow;
    ctx.beginPath();
    ctx.arc(riderX, roadY, compact ? 18 : 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(riderX, roadY);
    ctx.scale(state.scooter.facing * (compact ? 1.25 : 1), compact ? 1.25 : 1);
    ctx.fillStyle = '#F7C948';
    ctx.strokeStyle = '#FFFDF5';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-5, -5.5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-5, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Clean landmark scale along bottom edge when minimap has room
    if (!compact) {
      const shortHome = homeLabel.length > 15 ? `${homeLabel.slice(0, 14)}…` : homeLabel;
      ctx.fillStyle = 'rgba(210, 218, 238, 0.56)';
      ctx.font = '700 9px Nunito, sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.fillText(shortHome, padL - 10, h - 2);
      ctx.textAlign = 'center';
      ctx.fillText('Coach Noé', gymX - 4, h - 2);
      ctx.fillText("Don Martín's", chefX + 2, h - 2);
      ctx.fillText('Parroquia', churchX + 4, h - 2);
      ctx.textAlign = 'right';
      ctx.fillText('Clínica (360m)', w - padR + 10, h - 2);
    }
  }

  renderTownMap(dt, state) {
    this.time += dt;
    const ctx = this.townMapCtx;
    const w = this.townMapCanvas.width;
    const h = this.townMapCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const s = getStrings(state.lang || 'en');
    const homeLabel = state.homeName || LANDMARKS.home.shortName;

    // Illustrated Aguascalientes twilight atlas sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0B132B');
    sky.addColorStop(0.55, '#162344');
    sky.addColorStop(1, '#10182E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle map grid lines
    ctx.strokeStyle = 'rgba(255, 214, 145, 0.055)';
    ctx.lineWidth = 1;
    for (let gx = 40; gx < w; gx += 65) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 40; gy < h; gy += 65) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Crescent moon & Cerro del Muerto (Aguascalientes hills) backdrop
    ctx.fillStyle = 'rgba(255, 236, 188, 0.85)';
    ctx.beginPath();
    ctx.arc(w - 76, 46, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0D1631';
    ctx.beginPath();
    ctx.arc(w - 69, 42, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(28, 41, 74, 0.6)';
    ctx.beginPath();
    ctx.moveTo(0, 150);
    for (let x = 0; x <= w; x += 65) {
      const y = 112 - Math.sin(x * 0.011) * 24 - Math.cos(x * 0.022) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, 175);
    ctx.lineTo(0, 175);
    ctx.closePath();
    ctx.fill();

    // Soft falling rain shimmer
    ctx.strokeStyle = 'rgba(186, 214, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 71 - this.time * 45) % (w + 40) + (w + 40)) % (w + 40) - 20;
      const ry = (i * 49 + this.time * 165) % h;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
    }
    ctx.stroke();

    const padL = 60;
    const padR = 60;
    const roadYAt = (x) => 222 + Math.sin((x - padL) * 0.0085) * 16;

    // Cobblestone Avenida de Aguascalientes ribbon
    ctx.strokeStyle = '#27314E';
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = padL - 16; x <= w - padR + 16; x += 12) {
      const y = roadYAt(x);
      if (x === padL - 16) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 206, 122, 0.25)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 10]);
    ctx.beginPath();
    for (let x = padL - 10; x <= w - padR + 10; x += 12) {
      const y = roadYAt(x);
      if (x === padL - 10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Golden streetlamp pools along the avenue
    for (const lx of STREETLAMP_POSITIONS) {
      const mx = this._worldToX(lx, padL, padR, w);
      const my = roadYAt(mx);
      const glow = ctx.createRadialGradient(mx, my, 1, mx, my, 20);
      glow.addColorStop(0, 'rgba(255, 198, 96, 0.34)');
      glow.addColorStop(1, 'rgba(255, 198, 96, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animated Active Route Curve from Mr. Homemaker to active target
    const riderX = this._worldToX(state.scooter.x, padL, padR, w);
    const riderY = roadYAt(riderX);
    const targetLm = LANDMARKS[state.targetLandmarkId];
    if (targetLm) {
      const targetX = this._worldToX(targetLm.x, padL, padR, w);
      const startX = Math.min(riderX, targetX);
      const endX = Math.max(riderX, targetX);

      ctx.strokeStyle = state.phase === 'TO_CHEF' ? '#FFBE55' : '#FF7B89';
      ctx.lineWidth = 4.5;
      ctx.setLineDash([10, 7]);
      ctx.lineDashOffset = (riderX < targetX ? -1 : 1) * this.time * 28;
      ctx.beginPath();
      for (let x = startX; x <= endX; x += 6) {
        const y = roadYAt(x);
        if (x === startX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(targetX, roadYAt(targetX));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Muted Neighborhood Spots pinned cleanly below the avenue
    for (const spot of NEIGHBORHOOD_SPOTS) {
      const sx = this._worldToX(spot.x, padL, padR, w);
      const sy = roadYAt(sx) + (spot.id === 'park' ? 92 : 66);
      ctx.strokeStyle = 'rgba(182, 198, 224, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, roadYAt(sx) + 12);
      ctx.lineTo(sx, sy - 6);
      ctx.stroke();
      this._drawSpotDot(ctx, sx, sy, spot.type, 1.25);
      ctx.fillStyle = 'rgba(198, 212, 236, 0.78)';
      ctx.font = '700 9.5px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spot.shortName, sx, sy + 15);
    }

    // Aguascalientes City Welcome Board pinned cleanly below the Parroquia courtyard mid-town
    const boardX = this._worldToX(CITY_BOARD.x, padL, padR, w);
    const boardY = roadYAt(boardX) + 74;
    ctx.strokeStyle = 'rgba(255, 211, 122, 0.48)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(boardX, roadYAt(boardX) + 12);
    ctx.lineTo(boardX, boardY - 12);
    ctx.stroke();
    this._drawCityBoardIcon(ctx, boardX, boardY - 2, 1.25);
    ctx.fillStyle = '#FFE3A3';
    ctx.font = '800 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Bienvenidos a', boardX, boardY + 17);
    ctx.fillText('Aguascalientes', boardX, boardY + 29);

    // Shadowy Devil's Archway pinned cleanly below the mid-avenue
    const devilX = this._worldToX(SHADOW_ALCOVE.x, padL, padR, w);
    const devilY = roadYAt(devilX) + 74;
    const devilFound = Boolean(state.shadowDevil?.discovered);
    ctx.strokeStyle = devilFound ? 'rgba(255, 202, 104, 0.55)' : 'rgba(201, 139, 255, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(devilX, roadYAt(devilX) + 12);
    ctx.lineTo(devilX, devilY - 10);
    ctx.stroke();
    this._drawDevilIcon(ctx, devilX, devilY, 1.25, devilFound);
    ctx.fillStyle = devilFound ? '#FFE29E' : '#DFC2FF';
    ctx.font = '800 10.5px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.legendDevil, devilX, devilY + 20);
    ctx.font = '700 9.5px Nunito, sans-serif';
    ctx.fillText(devilFound ? s.mapShadowsFound : s.mapShadowsWatch, devilX, devilY + 32);

    // Street Kindness Encounters pinned below the avenue (Gym Coach Noé has its own landmark pin above)
    for (const enc of STREET_ENCOUNTERS) {
      if (enc.id === 'gym_coach_noe_member') continue;
      const ex = this._worldToX(enc.x, padL, padR, w);
      const ey = roadYAt(ex) + 38;
      const helped = state.helpedEncounters.has(enc.id);

      ctx.strokeStyle = helped ? 'rgba(102, 209, 158, 0.45)' : 'rgba(123, 232, 255, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ex, roadYAt(ex) + 12);
      ctx.lineTo(ex, ey - 8);
      ctx.stroke();

      if (helped) {
        ctx.fillStyle = '#66D19E';
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sp = 8 + Math.sin(this.time * 4 + enc.x) * 1.6;
        this._drawSparkle(ctx, ex, ey, sp, '#7BE8FF');
        this._drawSparkle(ctx, ex, ey, sp * 0.5, '#FFF4C2');
      }

      ctx.fillStyle = helped ? 'rgba(155, 226, 191, 0.8)' : '#BEEFFF';
      ctx.font = '700 11px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(helped ? `${enc.shortName} ✓` : enc.shortName, ex, ey + 19);
    }

    // All 8 Landmarks with clear staggered labels above the avenue
    LANDMARK_LIST.forEach((lm, idx) => {
      const lx = this._worldToX(lm.x, padL, padR, w);
      const roadY = roadYAt(lx);
      const pinY = roadY - 26;
      const isTarget = state.targetLandmarkId === lm.id;

      ctx.strokeStyle = isTarget ? 'rgba(255, 210, 118, 0.85)' : 'rgba(255, 224, 178, 0.32)';
      ctx.lineWidth = isTarget ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(lx, roadY - 11);
      ctx.lineTo(lx, pinY + 10);
      ctx.stroke();

      let tagText = '';
      if (lm.id === 'home') {
        this._drawHouseIcon(
          ctx,
          lx,
          pinY,
          1.4,
          '#FFE08A',
          isTarget ? 'rgba(255, 206, 102, 0.8)' : 'rgba(255, 198, 102, 0.3)'
        );
        tagText = s.mapHomeTag;
      } else if (lm.id === 'gym') {
        this._drawGymIcon(ctx, lx, pinY, 1.38);
        tagText = state.helpedEncounters.has('gym_coach_noe_member') ? s.mapBoostShared : s.mapBoostOffer;
      } else if (lm.id === 'chef') {
        this._drawChefPin(ctx, lx, pinY, 1.35, isTarget);
        tagText = 'Martín & Diana';
      } else if (lm.id === 'church') {
        this._drawChurchIcon(ctx, lx, pinY, 1.45);
        tagText = s.mapBellsTag;
      } else {
        const orderIdx = ORDERS.findIndex((o) => o.landmarkId === lm.id);
        const order = ORDERS[orderIdx];
        const completed = orderIdx >= 0 && orderIdx < state.orderIndex;
        const active = isTarget && state.phase === 'TO_CUSTOMER';
        this._drawHeartPin(ctx, lx, pinY, 1.35, active, Boolean(order?.superBounty), completed);
        if (completed) {
          tagText = s.mapDeliveredTag;
        } else if (order?.superBounty?.type === 'serenade') {
          tagText = s.mapSerenadeTag;
        } else if (order?.superBounty?.type === 'dinner') {
          tagText = s.mapDinnerTag;
        } else if (order) {
          tagText = `#${order.number} · ${order.customerName.split(' ')[0]}`;
        }
      }

      // Staggered pill label above pin so zero names collide across all 8 landmarks
      const labelY = idx % 2 === 0 ? pinY - 30 : pinY - 76;
      ctx.strokeStyle = 'rgba(255, 224, 178, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx, pinY - 12);
      ctx.lineTo(lx, labelY + 16);
      ctx.stroke();

      const rawTitle = lm.id === 'home' ? homeLabel : lm.shortName || lm.name;
      const title = rawTitle.length > 18 ? `${rawTitle.slice(0, 17)}…` : rawTitle;
      ctx.font = '800 11.5px Nunito, sans-serif';
      const pillW = Math.max(106, Math.min(164, ctx.measureText(title).width + 20));
      ctx.fillStyle = isTarget ? 'rgba(42, 29, 20, 0.94)' : 'rgba(15, 22, 42, 0.88)';
      ctx.strokeStyle = isTarget ? '#FFBE55' : 'rgba(255, 206, 122, 0.32)';
      ctx.lineWidth = isTarget ? 1.8 : 1;
      ctx.beginPath();
      ctx.roundRect(lx - pillW / 2, labelY - 14, pillW, 30, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isTarget ? '#FFE8AF' : '#F4EBD7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(title, lx, labelY - 1);

      if (tagText) {
        ctx.fillStyle = tagText.startsWith('✓')
          ? '#7DE0AE'
          : isTarget
            ? '#FFBE55'
            : '#C5CEE4';
        ctx.font = '700 9.5px Nunito, sans-serif';
        ctx.fillText(tagText, lx, labelY + 11);
      }
    });

    // Officer Carolina's LIVE roaming police van on the illustrated map!
    if (state.policeVan) {
      const vanX = this._worldToX(state.policeVan.x, padL, padR, w);
      const vanY = roadYAt(vanX) - 6;
      this._drawPoliceVanIcon(ctx, vanX, vanY, 1.25, state.policeVan.facing, state.policeVan.lightTime);

      ctx.fillStyle = 'rgba(20, 36, 68, 0.94)';
      ctx.strokeStyle = 'rgba(116, 192, 255, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(vanX - 64, vanY + 14, 128, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D7EEFF';
      ctx.font = '800 9px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚔 OFFICER CAROLINA', vanX, vanY + 26.5);
    }

    // Mr. Homemaker's live pulsing scooter pin on the road
    const pulse = 1 + Math.sin(this.time * 5) * 0.22;
    const rg = ctx.createRadialGradient(riderX, riderY, 2, riderX, riderY, 26 * pulse);
    rg.addColorStop(0, 'rgba(255, 232, 150, 0.92)');
    rg.addColorStop(1, 'rgba(255, 198, 92, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(riderX, riderY, 26 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(riderX, riderY);
    ctx.scale(state.scooter.facing, 1);
    ctx.fillStyle = '#F7C948';
    ctx.strokeStyle = '#FFFDF5';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-7, -7.5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-7, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // "YOU • SCOOTER" pill badge cleanly offset below rider
    const riderBadgeY = riderY + 16;
    ctx.fillStyle = '#FFBE55';
    ctx.beginPath();
    ctx.roundRect(riderX - 44, riderBadgeY, 88, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#24130B';
    ctx.font = '800 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.mapYouBadge, riderX, riderBadgeY + 12.5);

    // Compass rose in bottom-right corner of map
    ctx.fillStyle = 'rgba(255, 224, 178, 0.58)';
    ctx.font = '800 11px Fraunces, Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(s.mapCompass(homeLabel), w - 20, h - 13);
  }
}
