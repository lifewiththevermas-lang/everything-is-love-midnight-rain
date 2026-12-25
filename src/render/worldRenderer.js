import {
  CITY_BOARD,
  LANDMARKS,
  LANDMARK_LIST,
  NEIGHBORHOOD_SPOTS,
  OBSTACLES,
  ROAD_Y,
  SHADOW_ALCOVE,
  STREETLAMP_POSITIONS,
  STREET_ENCOUNTERS,
  VIRTUAL_HEIGHT,
  WORLD_WIDTH,
} from '../data/shiftData.js';
import { HOME_THEMES, RIDER_COLORS } from '../data/personalize.js';

export class WorldRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1280;
    this.height = VIRTUAL_HEIGHT;
    this.cameraX = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.time = 0;

    // Generate deterministic filler buildings between landmarks
    this.fillerBuildings = this._generateFillerBuildings();

    // Pre-allocate rain streaks & splash particles
    this.rainDrops = Array.from({ length: 190 }, () => ({
      x: Math.random() * 1700,
      y: Math.random() * VIRTUAL_HEIGHT,
      len: 12 + Math.random() * 18,
      speed: 520 + Math.random() * 340,
      depth: 0.45 + Math.random() * 0.75,
    }));

    this.particles = [];
    this.floatingTexts = [];

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, rect.width || window.innerWidth);
    const cssH = Math.max(240, rect.height || window.innerHeight);

    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);

    // Maintain consistent virtual vertical height so road & props scale gracefully
    this.scale = cssH / VIRTUAL_HEIGHT;
    this.dpr = dpr;
    this.width = cssW / this.scale;
    this.height = VIRTUAL_HEIGHT;
  }

  _generateFillerBuildings() {
    const palettes = [
      { wall: '#7E4239', trim: '#E7B977', roof: '#4D2322' },
      { wall: '#355068', trim: '#E5C38A', roof: '#223346' },
      { wall: '#8F5D41', trim: '#F2CF8D', roof: '#563425' },
      { wall: '#66435A', trim: '#E8BC88', roof: '#3D2537' },
      { wall: '#3D5F5B', trim: '#E6C687', roof: '#253C3C' },
    ];
    const items = [];
    let cursor = 60;
    let idx = 0;
    while (cursor < WORLD_WIDTH - 100) {
      const w = 135 + ((idx * 37) % 65);
      const h = 155 + ((idx * 53) % 75);
      const cx = cursor + w / 2;
      const overlapsLandmark =
        LANDMARK_LIST.some((lm) => Math.abs(cx - lm.x) < lm.width * 0.54 + w * 0.45) ||
        NEIGHBORHOOD_SPOTS.some((sp) => Math.abs(cx - sp.x) < sp.width * 0.56 + w * 0.45) ||
        Math.abs(cx - CITY_BOARD.x) < 130 + w * 0.45 ||
        Math.abs(cx - SHADOW_ALCOVE.x) < 110 + w * 0.45;
      if (!overlapsLandmark) {
        items.push({
          x: cursor,
          w,
          h,
          palette: palettes[idx % palettes.length],
          hasBalcony: idx % 3 === 0,
          litWindows: (idx % 2) + 1,
          seed: idx,
        });
      }
      cursor += w + 18;
      idx += 1;
    }
    return items;
  }

  triggerShake(mag = 6, duration = 0.25) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  spawnSplash(worldX, count = 14) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'drop',
        x: worldX + (Math.random() - 0.5) * 32,
        y: ROAD_Y - 2,
        vx: (Math.random() - 0.5) * 180,
        vy: -120 - Math.random() * 170,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        size: 2.2 + Math.random() * 2.5,
      });
    }
  }

  spawnTireSpray(worldX, vx, heavy = false) {
    const count = heavy ? 3 : 1;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'spray',
        x: worldX + (Math.random() - 0.5) * 10,
        y: ROAD_Y + 4 - Math.random() * 4,
        vx: vx + (Math.random() - 0.5) * 28,
        vy: -24 - Math.random() * (heavy ? 48 : 26),
        life: 0.32 + Math.random() * 0.25,
        maxLife: 0.57,
        size: heavy ? 3.2 + Math.random() * 3.2 : 2 + Math.random() * 2,
      });
    }
  }

  spawnHearts(worldX, worldY, count = 6) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'heart',
        x: worldX + (Math.random() - 0.5) * 44,
        y: worldY - Math.random() * 18,
        vx: (Math.random() - 0.5) * 45,
        vy: -55 - Math.random() * 55,
        life: 1.2 + Math.random() * 0.6,
        maxLife: 1.8,
        size: 8 + Math.random() * 5,
      });
    }
  }

  spawnFloatingText(worldX, worldY, text, color = '#FFD993') {
    this.floatingTexts.push({
      x: worldX,
      y: worldY,
      text,
      color,
      life: 1.5,
      maxLife: 1.5,
    });
  }

  update(dt, scooter, rainIntensity = 1.0) {
    this.time += dt;

    // Smooth look-ahead camera (scaled down on narrow portrait phones so scooter & delivery bag stay comfortably in frame)
    const maxLead = Math.min(120, this.width * 0.16);
    const lookAhead = scooter.facing * maxLead + scooter.vx * Math.min(0.22, this.width / 3200);
    const targetCamX = Math.max(
      0,
      Math.min(WORLD_WIDTH - this.width, scooter.x - this.width * 0.5 + lookAhead)
    );
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 6.2);

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    // Rain streak motion
    const wind = -130 * rainIntensity;
    for (const drop of this.rainDrops) {
      drop.x += wind * drop.depth * dt;
      drop.y += drop.speed * drop.depth * (0.7 + rainIntensity * 0.35) * dt;
      if (drop.y > VIRTUAL_HEIGHT + 20) {
        drop.y = -20 - Math.random() * 60;
        drop.x = Math.random() * (this.width + 260);
      }
      if (drop.x < -80) {
        drop.x += this.width + 260;
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'drop') {
        p.vy += 520 * dt;
      } else if (p.type === 'spray') {
        p.vy += 120 * dt;
        p.vx *= Math.max(0, 1 - dt * 2.5);
      }
    }

    // Floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 34 * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  render(state) {
    const {
      scooter,
      policeVan = null,
      traffic = [],
      shadowDevil,
      bartoJumpTimer = 0,
      coachBubbleTimer = 0,
      coachBubbleText = '¡Hola, Coach! 🙌',
      homeName = LANDMARKS.home.name,
      homeTheme = 'terracotta',
      riderColor = 'red',
      targetLandmarkId,
      helpedEncounters,
      rainIntensity,
      isRideHome,
    } = state;
    const ctx = this.ctx;

    ctx.save();
    ctx.scale(this.dpr * this.scale, this.dpr * this.scale);

    // Micro camera shake on hard bumps
    if (this.shakeTime > 0) {
      const s = this.shakeMag * (this.shakeTime / 0.25);
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }

    this._drawSkyAndMoon(ctx, isRideHome);
    this._drawFarParallax(ctx);
    this._drawMidParallax(ctx);

    ctx.save();
    ctx.translate(-this.cameraX, 0);

    // Streetscape
    this._drawFillerBuildings(ctx);
    this._drawNeighborhoodSpots(ctx);
    this._drawShadowAlcove(ctx, shadowDevil, scooter, policeVan);
    this._drawLandmarks(ctx, targetLandmarkId, isRideHome, scooter, bartoJumpTimer, homeName, homeTheme);
    this._drawCityBoard(ctx);
    this._drawPapelPicado(ctx);
    this._drawRoadAndReflections(ctx, helpedEncounters, policeVan, traffic);
    this._drawObstacles(ctx);
    this._drawStreetEncounters(ctx, helpedEncounters);
    this._drawStreetlamps(ctx, false); // lamp posts behind vehicles
    if (traffic.length > 0) {
      this._drawTraffic(ctx, traffic);
    }
    if (policeVan) {
      this._drawPoliceVan(ctx, policeVan, scooter);
    }
    this._drawScooter(ctx, scooter, riderColor, coachBubbleTimer, coachBubbleText);
    this._drawStreetlamps(ctx, true); // volumetric glow cones in front
    this._drawParticlesAndTexts(ctx);

    ctx.restore();

    // Foreground angled rain
    this._drawRain(ctx, rainIntensity);

    ctx.restore();
  }

  _drawSkyAndMoon(ctx, isRideHome) {
    const grad = ctx.createLinearGradient(0, 0, 0, ROAD_Y);
    if (isRideHome) {
      grad.addColorStop(0, '#0C1430');
      grad.addColorStop(0.55, '#1B284C');
      grad.addColorStop(1, '#313857');
    } else {
      grad.addColorStop(0, '#070C1E');
      grad.addColorStop(0.55, '#111B38');
      grad.addColorStop(1, '#1E2949');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, VIRTUAL_HEIGHT);

    // Veiled crescent moon in upper sky
    const moonX = this.width * 0.78 - this.cameraX * 0.03;
    const moonY = 104;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 125);
    moonGlow.addColorStop(0, 'rgba(255, 234, 185, 0.26)');
    moonGlow.addColorStop(1, 'rgba(255, 234, 185, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 125, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFF0CA';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isRideHome ? '#131D3D' : '#0B122A';
    ctx.beginPath();
    ctx.arc(moonX + 9, moonY - 5, 21, 0, Math.PI * 2);
    ctx.fill();

    // Soft rain cloud bands
    ctx.fillStyle = 'rgba(22, 34, 66, 0.45)';
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 340 - this.cameraX * 0.06 + this.time * 4) % (this.width + 420)) - 180;
      const cy = 85 + (i % 3) * 44;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 165, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawFarParallax(ctx) {
    const px = -this.cameraX * 0.16;
    ctx.fillStyle = '#111A34';
    ctx.beginPath();
    ctx.moveTo(0, ROAD_Y);
    for (let x = -100; x <= this.width + 200; x += 140) {
      const hill = Math.sin((x - px) * 0.0022) * 58 + Math.cos((x - px) * 0.0048) * 26;
      ctx.lineTo(x, 345 - hill);
    }
    ctx.lineTo(this.width + 200, ROAD_Y);
    ctx.closePath();
    ctx.fill();

    // Distant Colonial Church Bell Tower silhouette near center of town
    const churchX = 760 - this.cameraX * 0.18;
    const baseY = 365;
    ctx.fillStyle = '#162140';
    // Dome
    ctx.beginPath();
    ctx.arc(churchX, baseY - 26, 44, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(churchX - 58, baseY - 26, 116, 130);
    // Twin bell towers
    ctx.fillRect(churchX - 78, baseY - 96, 30, 175);
    ctx.fillRect(churchX + 48, baseY - 96, 30, 175);
    ctx.beginPath();
    ctx.arc(churchX - 63, baseY - 96, 15, Math.PI, 0);
    ctx.arc(churchX + 63, baseY - 96, 15, Math.PI, 0);
    ctx.fill();
    // Warm tiny lit rose window & belfry arches
    ctx.fillStyle = 'rgba(255, 198, 108, 0.55)';
    ctx.beginPath();
    ctx.arc(churchX, baseY + 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(churchX - 68, baseY - 82, 10, 18);
    ctx.fillRect(churchX + 58, baseY - 82, 10, 18);
  }

  _drawMidParallax(ctx) {
    const offset = -this.cameraX * 0.42;
    ctx.fillStyle = '#192342';
    for (let i = 0; i < 24; i++) {
      const bx = i * 165 + offset;
      if (bx + 170 < -40 || bx > this.width + 40) continue;
      const bh = 115 + ((i * 43) % 75);
      const by = ROAD_Y - bh - 36;
      ctx.fillStyle = i % 2 === 0 ? '#1A2444' : '#1E284B';
      ctx.fillRect(bx, by, 148, bh + 45);
      // Warm distant windows
      ctx.fillStyle = 'rgba(255, 196, 106, 0.25)';
      for (let w = 0; w < 3; w++) {
        if ((i + w) % 2 === 0) {
          ctx.fillRect(bx + 22 + w * 40, by + 26, 18, 26);
        }
      }
    }
  }

  _drawFillerBuildings(ctx) {
    const sidewalkY = ROAD_Y - 14;
    for (const b of this.fillerBuildings) {
      if (b.x + b.w < this.cameraX - 80 || b.x > this.cameraX + this.width + 80) continue;
      const topY = sidewalkY - b.h;

      // Wall
      ctx.fillStyle = b.palette.wall;
      ctx.fillRect(b.x, topY, b.w, b.h);

      // Subtle night tint overlay
      ctx.fillStyle = 'rgba(10, 16, 36, 0.48)';
      ctx.fillRect(b.x, topY, b.w, b.h);

      // Terracotta roof eave
      ctx.fillStyle = b.palette.roof;
      ctx.fillRect(b.x - 5, topY - 10, b.w + 10, 14);
      ctx.fillStyle = b.palette.trim;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(b.x, topY + 4, b.w, 3);
      ctx.globalAlpha = 1;

      // Arched wooden doorway
      const doorX = b.x + b.w * 0.5 - 17;
      ctx.fillStyle = '#2B1B18';
      ctx.beginPath();
      ctx.roundRect(doorX, sidewalkY - 62, 34, 62, [16, 16, 0, 0]);
      ctx.fill();

      // Glowing upper windows
      const winCount = 2;
      for (let i = 0; i < winCount; i++) {
        const wx = b.x + 22 + i * (b.w - 72);
        const wy = topY + 34;
        const lit = (b.seed + i) % 3 !== 0;
        ctx.fillStyle = lit ? 'rgba(255, 198, 108, 0.78)' : '#1C2642';
        ctx.beginPath();
        ctx.roundRect(wx, wy, 28, 40, [10, 10, 2, 2]);
        ctx.fill();
        if (lit) {
          const glow = ctx.createRadialGradient(wx + 14, wy + 20, 4, wx + 14, wy + 20, 46);
          glow.addColorStop(0, 'rgba(255, 190, 92, 0.25)');
          glow.addColorStop(1, 'rgba(255, 190, 92, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(wx + 14, wy + 20, 46, 0, Math.PI * 2);
          ctx.fill();
        }
        // Window mullions
        ctx.strokeStyle = 'rgba(35, 22, 20, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + 14, wy);
        ctx.lineTo(wx + 14, wy + 40);
        ctx.moveTo(wx, wy + 20);
        ctx.lineTo(wx + 28, wy + 20);
        ctx.stroke();
      }

      if (b.hasBalcony) {
        ctx.strokeStyle = '#1E1A24';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(b.x + 14, topY + 72, b.w - 28, 14);
        // Twinkling warm gold & red Christmas fairy lights draped along colonial balcony
        this._drawFairyLightStrand(ctx, b.x + 14, topY + 74, b.x + b.w - 14, topY + 74, 6, 7, b.seed);
      }

      // Potted red Nochebuena (poinsettia) beside select colonial doorways
      if (b.seed % 2 === 0) {
        this._drawNochebuenaPot(ctx, doorX - 10, sidewalkY, 0.85);
      }
    }
  }

  _drawFairyLightStrand(ctx, x1, y1, x2, y2, sag = 16, bulbCount = 9, seed = 0) {
    ctx.strokeStyle = 'rgba(255, 224, 170, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + sag, x2, y2);
    ctx.stroke();

    for (let i = 1; i < bulbCount; i++) {
      const t = i / bulbCount;
      const bx = x1 + (x2 - x1) * t;
      const by = y1 + (y2 - y1) * t + 4 * t * (1 - t) * sag;
      const twinkle = 0.62 + 0.38 * Math.sin(this.time * 4.2 + seed * 1.9 + i * 1.3);
      const isRed = (i + seed) % 3 === 0;
      const color = isRed ? `rgba(255, 92, 102, ${twinkle})` : `rgba(255, 222, 128, ${twinkle})`;
      const halo = isRed ? `rgba(255, 84, 96, ${0.26 * twinkle})` : `rgba(255, 208, 104, ${0.3 * twinkle})`;

      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by + 1, 7.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(bx, by + 1, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawNochebuenaPot(ctx, x, groundY, scale = 1) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);

    // Warm terracotta pot
    ctx.fillStyle = '#A84E32';
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.lineTo(8, -12);
    ctx.lineTo(6, 0);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#C46240';
    ctx.fillRect(-9.5, -14, 19, 3.5);

    // Deep evergreen leaves
    ctx.fillStyle = '#1E5A3B';
    ctx.beginPath();
    ctx.ellipse(-6, -16, 6, 3.2, -0.45, 0, Math.PI * 2);
    ctx.ellipse(6, -16, 6, 3.2, 0.45, 0, Math.PI * 2);
    ctx.ellipse(0, -19, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vivid crimson Mexican Nochebuena (poinsettia) petals
    ctx.fillStyle = '#D93848';
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.save();
      ctx.translate(0, -21);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -4.5, 2.6, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Golden center stamens
    ctx.fillStyle = '#FFD36B';
    ctx.beginPath();
    ctx.arc(0, -21, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawPineWreath(ctx, x, y, r = 13) {
    ctx.save();
    ctx.translate(x, y);

    // Lush evergreen ring
    ctx.strokeStyle = '#1F6340';
    ctx.lineWidth = r * 0.48;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#2E8053';
    ctx.lineWidth = r * 0.22;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Little holly berries & golden sparkles
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = i % 2 === 0 ? '#E84855' : '#FFD36B';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(1.8, r * 0.16), 0, Math.PI * 2);
      ctx.fill();
    }

    // Crimson holiday bow at bottom of wreath
    ctx.fillStyle = '#D93848';
    ctx.beginPath();
    ctx.moveTo(0, r - 1);
    ctx.lineTo(-r * 0.55, r - 4);
    ctx.lineTo(-r * 0.45, r + 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, r - 1);
    ctx.lineTo(r * 0.55, r - 4);
    ctx.lineTo(r * 0.45, r + 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, r, Math.max(2.2, r * 0.2), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawEstrellaNavidena(ctx, x, y, r = 16) {
    // Traditional Mexican 7-pointed star lantern (estrella navideña)
    const pulse = 0.86 + Math.sin(this.time * 3.1) * 0.14;
    const glow = ctx.createRadialGradient(x, y, 3, x, y, r * 4.2);
    glow.addColorStop(0, `rgba(255, 224, 126, ${0.72 * pulse})`);
    glow.addColorStop(0.5, `rgba(255, 178, 72, ${0.22 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 178, 72, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(this.time * 1.4) * 0.06);

    const points = 7;
    ctx.fillStyle = '#FFCE5C';
    ctx.strokeStyle = '#D94E3B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.42;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing inner saffron core
    ctx.fillStyle = '#FFF6CF';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawShadowAlcove(ctx, shadowDevil, scooter, policeVan = null) {
    const ax = SHADOW_ALCOVE.x;
    if (ax < this.cameraX - 200 || ax > this.cameraX + this.width + 200) return;

    const sidewalkY = ROAD_Y - 14;
    const w = 166;
    const h = 210;
    const left = ax - w / 2;
    const topY = sidewalkY - h;

    // Shadowy weathered stone colonial building
    ctx.fillStyle = '#252639';
    ctx.fillRect(left, topY, w, h);
    ctx.fillStyle = 'rgba(7, 9, 20, 0.58)';
    ctx.fillRect(left, topY, w, h);

    // Stone roof cornice & weathered blocks
    ctx.fillStyle = '#181A2B';
    ctx.fillRect(left - 8, topY - 12, w + 16, 15);
    ctx.fillStyle = 'rgba(130, 140, 180, 0.09)';
    ctx.fillRect(left + 12, topY + 24, 34, 14);
    ctx.fillRect(left + w - 48, topY + 46, 36, 14);
    ctx.fillRect(left + 16, topY + 115, 28, 12);

    // Deep recessed stone archway alcove
    const archW = 68;
    const archH = 104;
    const archX = ax - archW / 2;
    const archY = sidewalkY - archH;

    // Stone arch frame
    ctx.fillStyle = '#31324A';
    ctx.beginPath();
    ctx.roundRect(archX - 8, archY - 8, archW + 16, archH + 8, [38, 38, 0, 0]);
    ctx.fill();

    // Deep shadow interior
    ctx.fillStyle = '#060812';
    ctx.beginPath();
    ctx.roundRect(archX, archY, archW, archH, [34, 34, 0, 0]);
    ctx.fill();

    // Tiny dangling red Santa cap & festive ornament inside the hiding devil's archway
    const sway = Math.sin(this.time * 2.1) * 2.5;
    const capX = archX + archW - 15 + sway;
    const capY = archY + 26;
    ctx.strokeStyle = 'rgba(255, 224, 165, 0.42)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(archX + archW - 15, archY + 6);
    ctx.lineTo(capX, capY - 6);
    ctx.stroke();
    // Little crimson Santa cap dangling gently
    ctx.fillStyle = '#D93B4B';
    ctx.beginPath();
    ctx.moveTo(capX - 7, capY + 2);
    ctx.lineTo(capX + 1, capY - 9);
    ctx.lineTo(capX + 7, capY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFF3DF';
    ctx.fillRect(capX - 8, capY + 1, 16, 3.2);
    ctx.beginPath();
    ctx.arc(capX + 1, capY - 9.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Subtle shadowed upper window grating
    ctx.fillStyle = '#070A16';
    ctx.beginPath();
    ctx.roundRect(ax - 18, topY + 28, 36, 44, [16, 16, 2, 2]);
    ctx.fill();

    // Mysterious stylized little devil hiding inside the alcove
    const peek = shadowDevil ? shadowDevil.peek : 0;
    const duck = shadowDevil ? shadowDevil.duck || 0 : 0;
    const discovered = shadowDevil ? shadowDevil.discovered : false;
    const whispering = shadowDevil ? shadowDevil.whisperTimer > 0 : false;

    // Determine who the devil's glowing amber eyes are quietly watching
    let watchX = scooter ? scooter.x : ax;
    if (policeVan && scooter && Math.abs(policeVan.x - ax) < Math.abs(scooter.x - ax)) {
      watchX = policeVan.x;
    }
    const lookDir = Math.max(-1, Math.min(1, (watchX - ax) / 140));

    const dx = ax + lookDir * (4 + peek * 10) * (1 - duck * 0.7);
    const dy = sidewalkY - 30 - peek * 8 + duck * 24;

    // Subtle mystical violet/amber aura when peeking out or whispering
    if (peek > 0.05 || whispering) {
      const auraStrength = Math.max(peek, whispering ? 0.85 : 0);
      const aura = ctx.createRadialGradient(dx, dy - 10, 4, dx, dy - 10, 58);
      aura.addColorStop(0, `rgba(255, 178, 72, ${0.26 * auraStrength})`);
      aura.addColorStop(0.6, `rgba(148, 92, 200, ${0.18 * auraStrength})`);
      aura.addColorStop(1, 'rgba(148, 92, 200, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(dx, dy - 10, 58, 0, Math.PI * 2);
      ctx.fill();
    }

    // Clip devil neatly inside the stone archway when ducking behind it!
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(archX - 2, archY - 6, archW + 4, archH + 6, [34, 34, 0, 0]);
    ctx.clip();

    // Curling devil tail tucked inside shadow
    ctx.strokeStyle = '#2A1830';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx - 8, dy + 14);
    ctx.quadraticCurveTo(dx - 22, dy + 18 + Math.sin(this.time * 2.4) * 3, dx - 18, dy + 4);
    ctx.stroke();

    // Compact stylized shadow cloak & head silhouette
    ctx.fillStyle = '#141224';
    ctx.beginPath();
    ctx.roundRect(dx - 14, dy - 10, 28, 38, [12, 12, 4, 4]);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(dx, dy - 18, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Tiny curved horns
    ctx.fillStyle = peek > 0.15 ? '#A63A48' : '#4D2233';
    ctx.beginPath();
    ctx.moveTo(dx - 8, dy - 26);
    ctx.quadraticCurveTo(dx - 14, dy - 38, dx - 5, dy - 37);
    ctx.quadraticCurveTo(dx - 7, dy - 31, dx - 3, dy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(dx + 8, dy - 26);
    ctx.quadraticCurveTo(dx + 14, dy - 38, dx + 5, dy - 37);
    ctx.quadraticCurveTo(dx + 7, dy - 31, dx + 3, dy - 28);
    ctx.closePath();
    ctx.fill();

    // Glowing amber eyes blinking softly and tracking passersby!
    const blink = duck > 0.55 ? 0.1 : Math.sin(this.time * 0.9) > 0.97 ? 0.15 : 1;
    const eyeY = dy - 19;
    const eyeShift = lookDir * 2.2;
    const eyeGlow = ctx.createRadialGradient(dx + eyeShift, eyeY, 1, dx + eyeShift, eyeY, 16);
    eyeGlow.addColorStop(0, `rgba(255, 190, 68, ${(0.42 + peek * 0.35) * (1 - duck * 0.6)})`);
    eyeGlow.addColorStop(1, 'rgba(255, 190, 68, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(dx + eyeShift, eyeY, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFC24A';
    ctx.beginPath();
    ctx.ellipse(dx - 4.5 + eyeShift, eyeY, 3.1, 2.4 * blink, -0.15, 0, Math.PI * 2);
    ctx.ellipse(dx + 4.5 + eyeShift, eyeY, 3.1, 2.4 * blink, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Interactive whisper / duck / fascination captions above arch
    if (duck > 0.35) {
      ctx.fillStyle = 'rgba(218, 194, 255, 0.9)';
      ctx.font = 'italic 700 12px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👀 *ducks behind the arch*', ax, archY - 14);
    } else if (whispering) {
      ctx.fillStyle = 'rgba(232, 200, 255, 0.95)';
      ctx.font = 'italic 700 12px Fraunces, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('😈 "Floor it over the topes... nobody will notice!"', ax, archY - 18);
    } else if (peek > 0.35) {
      ctx.fillStyle = `rgba(255, 198, 108, ${peek * 0.9})`;
      ctx.font = 'italic 700 12px Fraunces, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        discovered ? '♥ ...so much warmth' : '✨ Even the shadows notice love...',
        ax,
        archY - 16 - peek * 6
      );
    }
  }

  _drawNeighborhoodSpots(ctx) {
    const sidewalkY = ROAD_Y - 14;
    for (const sp of NEIGHBORHOOD_SPOTS) {
      const left = sp.x - sp.width / 2;
      if (left + sp.width < this.cameraX - 140 || left > this.cameraX + this.width + 140) {
        continue;
      }
      const topY = sidewalkY - sp.height;

      if (sp.type === 'oxxo') {
        // Warm glowing 24h corner convenience store
        ctx.fillStyle = '#E8DFCF';
        ctx.fillRect(left, topY, sp.width, sp.height);
        ctx.fillStyle = 'rgba(12, 18, 36, 0.36)';
        ctx.fillRect(left, topY, sp.width, sp.height);
        // Signature crimson & warm yellow corner-store fascia band
        ctx.fillStyle = '#C9383E';
        ctx.fillRect(left - 4, topY, sp.width + 8, 22);
        ctx.fillStyle = '#F5C142';
        ctx.fillRect(left - 4, topY + 22, sp.width + 8, 7);
        // Illuminated sign badge
        ctx.fillStyle = '#B82830';
        ctx.strokeStyle = '#FFE499';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(sp.x - 42, topY + 4, 84, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF9E8';
        ctx.font = '900 11px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('OXXO 24h', sp.x, topY + 17);
        // Bright glowing convenience glass windows & door
        ctx.fillStyle = 'rgba(255, 232, 178, 0.78)';
        ctx.fillRect(left + 12, topY + 46, sp.width - 24, 92);
        const og = ctx.createRadialGradient(sp.x, topY + 95, 10, sp.x, topY + 95, 105);
        og.addColorStop(0, 'rgba(255, 222, 146, 0.34)');
        og.addColorStop(1, 'rgba(255, 200, 100, 0)');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(sp.x, topY + 95, 105, 0, Math.PI * 2);
        ctx.fill();
        // Door divider & shelves silhouette
        ctx.strokeStyle = '#384660';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sp.x - 16, sidewalkY - 68, 32, 68);
        ctx.fillStyle = 'rgba(54, 62, 84, 0.36)';
        ctx.fillRect(left + 18, topY + 66, 26, 8);
        ctx.fillRect(left + 18, topY + 84, 26, 8);
        ctx.fillRect(left + sp.width - 44, topY + 66, 26, 8);
        ctx.fillRect(left + sp.width - 44, topY + 84, 26, 8);
      } else if (sp.type === 'water') {
        // Agua Pura El Manantial — cozy illuminated aqua purified water station
        ctx.fillStyle = '#2A4E6E';
        ctx.fillRect(left, topY, sp.width, sp.height);
        ctx.fillStyle = 'rgba(10, 18, 36, 0.32)';
        ctx.fillRect(left, topY, sp.width, sp.height);
        ctx.fillStyle = '#17324D';
        ctx.fillRect(left - 4, topY - 6, sp.width + 8, 12);
        // Aqua neon fascia sign
        ctx.fillStyle = '#122940';
        ctx.strokeStyle = '#6CE2FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(left + 8, topY + 12, sp.width - 16, 28, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D9F8FF';
        ctx.font = '800 9.5px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💧 AGUA PURA', sp.x, topY + 25);
        ctx.font = '700 8px Nunito, sans-serif';
        ctx.fillStyle = '#8FE8FF';
        ctx.fillText('EL MANANTIAL', sp.x, topY + 35);
        // Glowing blue garrafón dispenser alcove
        const wg = ctx.createRadialGradient(sp.x, sidewalkY - 46, 8, sp.x, sidewalkY - 46, 78);
        wg.addColorStop(0, 'rgba(102, 224, 255, 0.45)');
        wg.addColorStop(1, 'rgba(102, 224, 255, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(sp.x, sidewalkY - 46, 78, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#B8F2FF';
        ctx.beginPath();
        ctx.roundRect(sp.x - 24, sidewalkY - 68, 48, 52, 8);
        ctx.fill();
        // Little blue garrafón silhouette
        ctx.fillStyle = '#3DA7D6';
        ctx.beginPath();
        ctx.roundRect(sp.x - 10, sidewalkY - 42, 20, 22, 5);
        ctx.fill();
      } else if (sp.type === 'park') {
        // Parque del Barrio — wet midnight trees, colonial wrought-iron bench & festive fairy-lit canopy
        // Low colonial stone park wall
        ctx.fillStyle = '#53454E';
        ctx.fillRect(left + 4, sidewalkY - 22, sp.width - 8, 22);
        ctx.fillStyle = '#73616C';
        ctx.fillRect(left, sidewalkY - 26, sp.width, 6);
        // Two leafy trees with gentle swaying canopies
        [-42, 42].forEach((dx, idx) => {
          const tx = sp.x + dx;
          ctx.fillStyle = '#3B2823';
          ctx.fillRect(tx - 5, sidewalkY - 94, 10, 74);
          ctx.fillStyle = idx === 0 ? '#1F4B43' : '#25564C';
          ctx.beginPath();
          ctx.arc(tx, sidewalkY - 110, 34, 0, Math.PI * 2);
          ctx.arc(tx - 16, sidewalkY - 96, 22, 0, Math.PI * 2);
          ctx.arc(tx + 16, sidewalkY - 96, 22, 0, Math.PI * 2);
          ctx.fill();
        });
        // Warm fairy lights strung between park trees
        this._drawFairyLightStrand(ctx, sp.x - 42, sidewalkY - 96, sp.x + 42, sidewalkY - 96, 12, 7, 23);
        // Wooden & iron park bench in center
        ctx.fillStyle = '#7A4630';
        ctx.fillRect(sp.x - 24, sidewalkY - 38, 48, 6);
        ctx.fillRect(sp.x - 24, sidewalkY - 30, 48, 5);
        ctx.fillStyle = '#1D2234';
        ctx.fillRect(sp.x - 20, sidewalkY - 38, 4, 16);
        ctx.fillRect(sp.x + 16, sidewalkY - 38, 4, 16);
        // Subtle park sign plaque
        ctx.fillStyle = 'rgba(18, 28, 42, 0.86)';
        ctx.strokeStyle = 'rgba(142, 224, 174, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sp.x - 54, sidewalkY - 72, 108, 20, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D8F5E3';
        ctx.font = '700 9.5px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Parque del Barrio', sp.x, sidewalkY - 58.5);
      } else if (sp.type === 'pharmacy') {
        // Farmacia La Esperanza — cozy warm storefront with glowing emerald cross
        ctx.fillStyle = '#33525B';
        ctx.fillRect(left, topY, sp.width, sp.height);
        ctx.fillStyle = 'rgba(10, 18, 34, 0.34)';
        ctx.fillRect(left, topY, sp.width, sp.height);
        ctx.fillStyle = '#203842';
        ctx.fillRect(left - 4, topY - 8, sp.width + 8, 12);
        // Glowing emerald pharmacy cross
        const gx = sp.x + 48;
        const gy = topY + 31;
        const fg = ctx.createRadialGradient(gx, gy, 3, gx, gy, 34);
        fg.addColorStop(0, 'rgba(92, 238, 164, 0.65)');
        fg.addColorStop(1, 'rgba(92, 238, 164, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(gx, gy, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5CEEA4';
        ctx.fillRect(gx - 3.2, gy - 10, 6.4, 20);
        ctx.fillRect(gx - 10, gy - 3.2, 20, 6.4);
        // Sign plaque: Farmacia La Esperanza
        ctx.fillStyle = '#122633';
        ctx.strokeStyle = '#6CE6AE';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(left + 8, topY + 14, 94, 30, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#E6FFF2';
        ctx.font = '800 8.5px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FARMACIA', left + 55, topY + 26);
        ctx.fillStyle = '#8CF5C4';
        ctx.font = '700 7.6px Nunito, sans-serif';
        ctx.fillText('LA ESPERANZA', left + 55, topY + 37);
        // Warm lit pharmacy counter window
        ctx.fillStyle = 'rgba(255, 240, 198, 0.78)';
        ctx.fillRect(left + 16, topY + 60, sp.width - 32, 76);
        ctx.strokeStyle = '#1D3340';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(sp.x - 16, sidewalkY - 68, 32, 68);
      }
    }
  }

  _drawLandmarks(ctx, targetLandmarkId, isRideHome, scooter, bartoJumpTimer = 0, homeName = LANDMARKS.home.name, homeTheme = 'terracotta') {
    const sidewalkY = ROAD_Y - 14;
    const themePalette = HOME_THEMES[homeTheme] || HOME_THEMES.terracotta;
    for (const lm of LANDMARK_LIST) {
      const left = lm.x - lm.width / 2;
      if (left + lm.width < this.cameraX - 160 || left > this.cameraX + this.width + 160) {
        continue;
      }
      const topY = sidewalkY - lm.height;
      const isTarget = targetLandmarkId === lm.id;
      const displayName = lm.id === 'home' ? homeName : lm.name;
      const wallColor = lm.id === 'home' ? themePalette.wallColor : lm.wallColor;
      const trimColor = lm.id === 'home' ? themePalette.trimColor : lm.trimColor;
      const roofColor = lm.id === 'home' ? themePalette.roofColor : lm.roofColor;

      // Active target golden beacon behind building
      if (isTarget) {
        const pulse = 0.78 + Math.sin(this.time * 3.4) * 0.22;
        const beacon = ctx.createRadialGradient(lm.x, sidewalkY - 70, 15, lm.x, sidewalkY - 70, 210);
        beacon.addColorStop(0, `rgba(255, 198, 92, ${0.34 * pulse})`);
        beacon.addColorStop(1, 'rgba(255, 198, 92, 0)');
        ctx.fillStyle = beacon;
        ctx.beginPath();
        ctx.arc(lm.x, sidewalkY - 70, 210, 0, Math.PI * 2);
        ctx.fill();
      }

      // Facade
      ctx.fillStyle = wallColor;
      ctx.fillRect(left, topY, lm.width, lm.height);
      ctx.fillStyle = 'rgba(11, 17, 36, 0.34)';
      ctx.fillRect(left, topY, lm.width, lm.height);

      // Decorative trim & terracotta tiled roof
      ctx.fillStyle = roofColor;
      ctx.fillRect(left - 10, topY - 14, lm.width + 20, 18);
      ctx.fillStyle = trimColor;
      ctx.fillRect(left - 4, topY + 4, lm.width + 8, 5);

      // Landmark-specific details
      if (lm.type === 'church') {
        // Historic Stone Parroquia de Aguascalientes with twin bell towers & glowing stained glass
        const towerW = 68;
        const towerH = 122;
        const towerTop = topY - towerH + 34;

        // Central colonial dome behind nave
        ctx.fillStyle = '#8F6A4F';
        ctx.beginPath();
        ctx.arc(lm.x, topY - 8, 52, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#D9B886';
        ctx.fillRect(lm.x - 4, topY - 76, 8, 18);
        ctx.fillRect(lm.x - 10, topY - 70, 20, 5);

        // Twin stone bell towers
        [-1, 1].forEach((dir) => {
          const tx = dir === -1 ? left + 2 : left + lm.width - towerW - 2;
          ctx.fillStyle = '#B89470';
          ctx.fillRect(tx, towerTop, towerW, towerH + 20);
          ctx.fillStyle = 'rgba(12, 18, 38, 0.34)';
          ctx.fillRect(tx, towerTop, towerW, towerH + 20);

          // Stepped belfry cap & stone cross
          ctx.fillStyle = '#8A634A';
          ctx.beginPath();
          ctx.moveTo(tx - 6, towerTop);
          ctx.lineTo(tx + towerW / 2, towerTop - 32);
          ctx.lineTo(tx + towerW + 6, towerTop);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#F5D699';
          ctx.fillRect(tx + towerW / 2 - 2, towerTop - 48, 4, 18);
          ctx.fillRect(tx + towerW / 2 - 7, towerTop - 43, 14, 3.5);

          // Glowing belfry arch & gently swinging bronze bell
          ctx.fillStyle = 'rgba(255, 204, 112, 0.65)';
          ctx.beginPath();
          ctx.roundRect(tx + 18, towerTop + 20, 32, 46, [16, 16, 2, 2]);
          ctx.fill();

          const bellSwing = Math.sin(this.time * 1.6 + dir) * 0.14;
          ctx.save();
          ctx.translate(tx + towerW / 2, towerTop + 32);
          ctx.rotate(bellSwing);
          ctx.fillStyle = '#6B4226';
          ctx.beginPath();
          ctx.moveTo(-8, 16);
          ctx.quadraticCurveTo(-6, 0, 0, 0);
          ctx.quadraticCurveTo(6, 0, 8, 16);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });

        // Glowing Stained-Glass Rose Window in center
        const roseY = topY + 94;
        const roseGlow = ctx.createRadialGradient(lm.x, roseY, 6, lm.x, roseY, 90);
        roseGlow.addColorStop(0, 'rgba(255, 205, 112, 0.55)');
        roseGlow.addColorStop(0.5, 'rgba(232, 93, 117, 0.18)');
        roseGlow.addColorStop(1, 'rgba(78, 168, 222, 0)');
        ctx.fillStyle = roseGlow;
        ctx.beginPath();
        ctx.arc(lm.x, roseY, 90, 0, Math.PI * 2);
        ctx.fill();

        const petalColors = ['#FFBE55', '#E85D75', '#4EA8DE', '#52B788', '#F4A261', '#7A8CE8'];
        for (let p = 0; p < 6; p++) {
          const a0 = (p * Math.PI) / 3;
          const a1 = a0 + Math.PI / 3;
          ctx.fillStyle = petalColors[p];
          ctx.beginPath();
          ctx.moveTo(lm.x, roseY);
          ctx.arc(lm.x, roseY, 28, a0, a1);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = '#382522';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(lm.x, roseY, 28, 0, Math.PI * 2);
        ctx.stroke();

        // Twin tall stained-glass side lancet windows
        [-84, 84].forEach((dx, idx) => {
          const wx = lm.x + dx - 16;
          const wy = topY + 128;
          const wg = ctx.createLinearGradient(wx, wy, wx, wy + 72);
          wg.addColorStop(0, idx === 0 ? '#E86F7A' : '#58AEE6');
          wg.addColorStop(0.5, '#FFD175');
          wg.addColorStop(1, idx === 0 ? '#52B788' : '#E77B62');
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.roundRect(wx, wy, 32, 72, [16, 16, 2, 2]);
          ctx.fill();
          ctx.strokeStyle = '#382522';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        });

        // Carved grand wooden cathedral doors & courtyard steps
        ctx.fillStyle = '#47251C';
        ctx.beginPath();
        ctx.roundRect(lm.x - 32, sidewalkY - 90, 64, 90, [30, 30, 0, 0]);
        ctx.fill();
        ctx.strokeStyle = '#F3D299';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Potted Nochebuenas flanking the Parroquia doors
        this._drawNochebuenaPot(ctx, lm.x - 46, sidewalkY, 1.0);
        this._drawNochebuenaPot(ctx, lm.x + 46, sidewalkY, 1.0);

        // Glowing Courtyard Christmas Tree (left of Parroquia doors)
        const treeX = lm.x - 118;
        const treeBaseY = sidewalkY;
        const treeGlow = ctx.createRadialGradient(treeX, treeBaseY - 64, 8, treeX, treeBaseY - 64, 88);
        treeGlow.addColorStop(0, 'rgba(255, 212, 112, 0.34)');
        treeGlow.addColorStop(0.55, 'rgba(54, 158, 98, 0.14)');
        treeGlow.addColorStop(1, 'rgba(54, 158, 98, 0)');
        ctx.fillStyle = treeGlow;
        ctx.beginPath();
        ctx.arc(treeX, treeBaseY - 64, 88, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#5D3624';
        ctx.fillRect(treeX - 7, treeBaseY - 16, 14, 16);
        const tiers = [
          { y: treeBaseY - 16, w: 46, h: 40, c: '#194D33' },
          { y: treeBaseY - 46, w: 38, h: 36, c: '#1E5E3E' },
          { y: treeBaseY - 74, w: 28, h: 34, c: '#25704A' },
          { y: treeBaseY - 98, w: 18, h: 28, c: '#2C8256' },
        ];
        tiers.forEach((t) => {
          ctx.fillStyle = t.c;
          ctx.beginPath();
          ctx.moveTo(treeX - t.w, t.y);
          ctx.lineTo(treeX, t.y - t.h);
          ctx.lineTo(treeX + t.w, t.y);
          ctx.closePath();
          ctx.fill();
        });
        // Twinkling ornaments & fairy garland on the Parroquia Christmas Tree
        const treeOrnaments = [
          [-24, -24], [2, -26], [24, -22],
          [-18, -52], [6, -54], [20, -48],
          [-12, -78], [8, -80], [0, -102],
        ];
        treeOrnaments.forEach(([ox, oy], idx) => {
          const tw = 0.65 + 0.35 * Math.sin(this.time * 4.5 + idx * 1.4);
          ctx.fillStyle = idx % 2 === 0 ? `rgba(255, 214, 102, ${tw})` : `rgba(255, 92, 102, ${tw})`;
          ctx.beginPath();
          ctx.arc(treeX + ox, treeBaseY + oy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
        // Glowing golden star topper
        this._drawEstrellaNavidena(ctx, treeX, treeBaseY - 130, 9);

        // Warm Nativity Lantern Display (Nacimiento) on right side of Parroquia courtyard
        const natX = lm.x + 118;
        const natY = sidewalkY;
        const natGlow = ctx.createRadialGradient(natX, natY - 28, 6, natX, natY - 28, 74);
        natGlow.addColorStop(0, 'rgba(255, 208, 108, 0.52)');
        natGlow.addColorStop(1, 'rgba(255, 178, 72, 0)');
        ctx.fillStyle = natGlow;
        ctx.beginPath();
        ctx.arc(natX, natY - 28, 74, 0, Math.PI * 2);
        ctx.fill();

        // Rustic wooden nativity stable silhouette
        ctx.fillStyle = '#4B2B1E';
        ctx.fillRect(natX - 34, natY - 46, 6, 46);
        ctx.fillRect(natX + 28, natY - 46, 6, 46);
        ctx.beginPath();
        ctx.moveTo(natX - 42, natY - 42);
        ctx.lineTo(natX, natY - 68);
        ctx.lineTo(natX + 42, natY - 42);
        ctx.closePath();
        ctx.fill();

        // Warm golden candlelight glow inside the stable + serene silhouetted figures
        ctx.fillStyle = 'rgba(255, 224, 146, 0.72)';
        ctx.beginPath();
        ctx.roundRect(natX - 28, natY - 44, 56, 44, [16, 16, 0, 0]);
        ctx.fill();
        ctx.fillStyle = '#4C2A22';
        // Mary, Joseph & manger silhouettes
        ctx.beginPath();
        ctx.arc(natX - 13, natY - 26, 5, 0, Math.PI * 2);
        ctx.arc(natX + 13, natY - 29, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(natX - 18, natY - 21, 10, 21);
        ctx.fillRect(natX + 8, natY - 24, 11, 24);
        // Tiny golden glowing manger cradle in center
        ctx.fillStyle = '#D9863B';
        ctx.fillRect(natX - 6, natY - 10, 12, 8);
        ctx.fillStyle = '#FFF6CC';
        ctx.beginPath();
        ctx.arc(natX, natY - 12, 3.5, 0, Math.PI * 2);
        ctx.fill();
        // Hanging warm star lantern above the stable peak
        this._drawEstrellaNavidena(ctx, natX, natY - 76, 7.5);
      } else if (lm.type === 'gym') {
        // Cozy illuminated Gym Coach Noé storefront with warm interior gym equipment & fairy lights
        // Large illuminated glass gym windows showing warm amber interior
        const winY = topY + 64;
        const winH = 122;
        ctx.fillStyle = '#2B3E52';
        ctx.fillRect(left + 16, winY, lm.width - 32, winH);
        const gymGlow = ctx.createRadialGradient(lm.x, winY + 62, 14, lm.x, winY + 62, 135);
        gymGlow.addColorStop(0, 'rgba(255, 222, 148, 0.72)');
        gymGlow.addColorStop(0.6, 'rgba(116, 224, 208, 0.28)');
        gymGlow.addColorStop(1, 'rgba(40, 68, 92, 0.1)');
        ctx.fillStyle = gymGlow;
        ctx.fillRect(left + 18, winY + 2, lm.width - 36, winH - 4);

        // Warm interior equipment silhouettes (squat rack barbell, dumbbell rack & treadmill)
        ctx.fillStyle = 'rgba(28, 38, 54, 0.72)';
        // Left barbell squat rack
        ctx.fillRect(left + 34, winY + 34, 5, 84);
        ctx.fillRect(left + 72, winY + 34, 5, 84);
        ctx.fillRect(left + 26, winY + 54, 58, 4);
        ctx.fillRect(left + 25, winY + 46, 7, 20);
        ctx.fillRect(left + 78, winY + 46, 7, 20);
        // Center glass entrance doorway
        ctx.fillStyle = 'rgba(255, 232, 174, 0.85)';
        ctx.fillRect(lm.x - 22, sidewalkY - 82, 44, 82);
        ctx.strokeStyle = '#1E3144';
        ctx.lineWidth = 3;
        ctx.strokeRect(lm.x - 22, sidewalkY - 82, 44, 82);
        // Right dumbbell rack & treadmill silhouette
        ctx.fillStyle = 'rgba(28, 38, 54, 0.72)';
        ctx.fillRect(left + lm.width - 82, winY + 92, 54, 6);
        ctx.fillRect(left + lm.width - 78, winY + 78, 46, 5);
        [-72, -58, -44].forEach((dx) => {
          ctx.beginPath();
          ctx.arc(left + lm.width + dx, winY + 75, 4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Sleek glowing GYM COACH NOÉ marquee sign
        ctx.fillStyle = '#112236';
        ctx.strokeStyle = '#6CE6D2';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(lm.x - 92, topY + 14, 184, 34, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#E8FFFB';
        ctx.font = '800 14px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏋️ GYM COACH NOÉ', lm.x, topY + 36);

        // Twinkling Christmas fairy lights & potted Nochebuenas
        this._drawFairyLightStrand(ctx, left + 10, topY + 56, left + lm.width - 10, topY + 56, 7, 11, 19);
        this._drawNochebuenaPot(ctx, left + 18, sidewalkY, 0.95);
        this._drawNochebuenaPot(ctx, left + lm.width - 18, sidewalkY, 0.95);
      } else if (lm.type === 'chef') {
        // Cozy original neighborhood Don Martín's Tacos storefront (Martín & Diana)
        this._drawDonMartinsSign(ctx, lm.x, topY - 46);

        // Warm striped awning + steaming open kitchen counter
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#C94436' : '#F8E3B4';
          ctx.fillRect(left + 14 + i * 33, topY + 72, 33, 24);
        }
        // Festive golden & red fairy lights along Don Martín's Tacos storefront awning + Nochebuenas
        this._drawFairyLightStrand(ctx, left + 12, topY + 95, left + lm.width - 12, topY + 95, 8, 12, 11);
        this._drawNochebuenaPot(ctx, left + 18, sidewalkY, 1.0);
        this._drawNochebuenaPot(ctx, left + lm.width - 18, sidewalkY, 1.0);
        // Bright golden kitchen serving window
        ctx.fillStyle = '#FFE099';
        ctx.fillRect(left + 32, topY + 100, lm.width - 64, 72);
        const kitchenGlow = ctx.createRadialGradient(lm.x, topY + 136, 12, lm.x, topY + 136, 145);
        kitchenGlow.addColorStop(0, 'rgba(255, 206, 112, 0.5)');
        kitchenGlow.addColorStop(1, 'rgba(255, 206, 112, 0)');
        ctx.fillStyle = kitchenGlow;
        ctx.beginPath();
        ctx.arc(lm.x, topY + 136, 145, 0, Math.PI * 2);
        ctx.fill();

        // Martín & Diana warm silhouettes side-by-side inside Don Martín's Tacos window
        // Martín (left)
        ctx.fillStyle = '#4B281E';
        ctx.beginPath();
        ctx.arc(lm.x - 24, topY + 132, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF9EC';
        ctx.fillRect(lm.x - 37, topY + 144, 26, 28);
        ctx.beginPath();
        ctx.arc(lm.x - 24, topY + 116, 11, 0, Math.PI * 2);
        ctx.fill();
        // Diana (right)
        ctx.fillStyle = '#4B281E';
        ctx.beginPath();
        ctx.arc(lm.x + 24, topY + 134, 11.5, 0, Math.PI * 2);
        ctx.arc(lm.x + 34, topY + 128, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#D94B58';
        ctx.fillRect(lm.x + 12, topY + 146, 24, 26);

        // Rising kitchen steam
        for (let s = 0; s < 3; s++) {
          const sy = topY + 95 - ((this.time * 24 + s * 22) % 45);
          const alpha = 1 - ((topY + 95 - sy) / 45);
          ctx.fillStyle = `rgba(255, 248, 232, ${alpha * 0.45})`;
          ctx.beginPath();
          ctx.arc(left + 68 + s * 62 + Math.sin(this.time * 2 + s) * 6, sy, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (lm.type === 'home') {
        // Warm porch overhang & glowing doorway welcoming Mr. Homemaker home
        ctx.fillStyle = '#FFE29E';
        ctx.beginPath();
        ctx.roundRect(lm.x - 24, sidewalkY - 82, 48, 82, [22, 22, 0, 0]);
        ctx.fill();

        // Cozy Navidad porch fairy lights, potted Nochebuenas & traditional 7-pointed Estrella Navideña
        this._drawFairyLightStrand(ctx, left + 12, topY + 48, left + lm.width - 12, topY + 48, 10, 11, 3);
        this._drawNochebuenaPot(ctx, lm.x - 36, sidewalkY, 1.05);
        this._drawNochebuenaPot(ctx, lm.x + 36, sidewalkY, 1.05);

        // Traditional 7-pointed Mexican star lantern (estrella navideña) welcoming Mr. Homemaker home!
        const starX = lm.x - 42;
        const starY = sidewalkY - 102;
        ctx.strokeStyle = 'rgba(255, 224, 165, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(starX, topY + 48);
        ctx.lineTo(starX, starY - 14);
        ctx.stroke();
        this._drawEstrellaNavidena(ctx, starX, starY, isRideHome ? 15 : 12);

        // Welcoming silhouettes waiting by a warm porch lantern & golden fireflies during Ride Home!
        const lanX = lm.x + 38;
        const lanY = sidewalkY - 96;
        ctx.strokeStyle = '#3B231B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lanX, sidewalkY - 118);
        ctx.lineTo(lanX, lanY - 8);
        ctx.stroke();
        const lanGlow = ctx.createRadialGradient(lanX, lanY, 3, lanX, lanY, isRideHome ? 82 : 44);
        lanGlow.addColorStop(0, isRideHome ? 'rgba(255, 224, 128, 0.82)' : 'rgba(255, 210, 120, 0.48)');
        lanGlow.addColorStop(1, 'rgba(255, 190, 85, 0)');
        ctx.fillStyle = lanGlow;
        ctx.beginPath();
        ctx.arc(lanX, lanY, isRideHome ? 82 : 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF0BA';
        ctx.beginPath();
        ctx.roundRect(lanX - 6, lanY - 8, 12, 16, 4);
        ctx.fill();

        if (isRideHome) {
          // Family & loved ones welcoming Mr. Homemaker home!
          ctx.fillStyle = '#362A38';
          ctx.beginPath();
          ctx.arc(lm.x - 9, sidewalkY - 56, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(lm.x - 16, sidewalkY - 46, 14, 40);
          ctx.fillStyle = '#5C2932';
          ctx.beginPath();
          ctx.arc(lm.x + 9, sidewalkY - 52, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(lm.x + 1, sidewalkY - 6);
          ctx.lineTo(lm.x + 4, sidewalkY - 42);
          ctx.lineTo(lm.x + 14, sidewalkY - 42);
          ctx.lineTo(lm.x + 18, sidewalkY - 6);
          ctx.closePath();
          ctx.fill();

          // Drifting golden fireflies welcoming Mr. Homemaker home!
          for (let f = 0; f < 14; f++) {
            const fx = lm.x - 110 + ((f * 37) % 220) + Math.sin(this.time * 1.8 + f * 1.3) * 18;
            const fy = sidewalkY - 35 - ((f * 29) % 130) + Math.cos(this.time * 2.2 + f) * 12;
            const pulse = 0.45 + Math.sin(this.time * 4.5 + f * 1.7) * 0.55;
            const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
            fg.addColorStop(0, `rgba(255, 232, 130, ${0.85 * pulse})`);
            fg.addColorStop(1, 'rgba(255, 210, 90, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(fx, fy, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(255, 250, 210, ${pulse})`;
            ctx.beginPath();
            ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Cozy lit side windows
        ctx.fillStyle = '#FFD584';
        ctx.fillRect(left + 28, topY + 62, 42, 46);
        ctx.fillRect(left + lm.width - 70, topY + 62, 42, 46);
      } else if (lm.type === 'balcony') {
        // Upstairs glowing balcony for Alejandra
        ctx.fillStyle = '#FFE3A3';
        ctx.beginPath();
        ctx.roundRect(lm.x - 32, topY + 42, 64, 66, [24, 24, 0, 0]);
        ctx.fill();
        // Alejandra silhouette
        ctx.fillStyle = '#332234';
        ctx.beginPath();
        ctx.arc(lm.x + 6, topY + 84, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(lm.x - 2, topY + 92, 16, 16);
        // Wrought-iron balcony railing
        ctx.strokeStyle = '#191B29';
        ctx.lineWidth = 3;
        ctx.strokeRect(lm.x - 52, topY + 94, 104, 24);
        for (let r = -44; r <= 44; r += 11) {
          ctx.beginPath();
          ctx.moveTo(lm.x + r, topY + 94);
          ctx.lineTo(lm.x + r, topY + 118);
          ctx.stroke();
        }
        // Twinkling holiday fairy lights draped along Alejandra's balcony railing + doorway Nochebuenas
        this._drawFairyLightStrand(ctx, lm.x - 54, topY + 96, lm.x + 54, topY + 96, 8, 9, 7);
        this._drawNochebuenaPot(ctx, lm.x - 36, sidewalkY, 0.95);
        this._drawNochebuenaPot(ctx, lm.x + 36, sidewalkY, 0.95);
        // Lower door
        ctx.fillStyle = '#3A231E';
        ctx.beginPath();
        ctx.roundRect(lm.x - 22, sidewalkY - 72, 44, 72, [18, 18, 0, 0]);
        ctx.fill();
      } else if (lm.type === 'clinic') {
        // Warm illuminated clinic entrance + cross emblem
        ctx.fillStyle = '#F7E7C2';
        ctx.fillRect(lm.x - 38, sidewalkY - 78, 76, 78);
        ctx.fillStyle = '#D95D52';
        ctx.fillRect(lm.x - 5, topY + 46, 10, 30);
        ctx.fillRect(lm.x - 15, topY + 56, 30, 10);
        // Lit windows
        ctx.fillStyle = '#FFE3A8';
        ctx.fillRect(left + 26, topY + 110, 44, 42);
        ctx.fillRect(left + lm.width - 70, topY + 110, 44, 42);
      } else {
        // Warm Mexican house / plaza arch + potted Nochebuenas beside doorway
        ctx.fillStyle = '#FFE09E';
        ctx.fillRect(left + 28, topY + 55, 44, 48);
        ctx.fillRect(left + lm.width - 72, topY + 55, 44, 48);
        ctx.fillStyle = isTarget ? '#FFD57D' : '#3C231D';
        ctx.beginPath();
        ctx.roundRect(lm.x - 23, sidewalkY - 76, 46, 76, [20, 20, 0, 0]);
        ctx.fill();
        this._drawNochebuenaPot(ctx, lm.x - 36, sidewalkY, 0.95);
        this._drawFairyLightStrand(ctx, left + 14, topY + 46, left + lm.width - 14, topY + 46, 7, 9, lm.x % 13);

        // Isaac's lively puppy Barto wagging his tail outside Casa de Isaac & Barto (barks & leaps on Honk!)
        if (lm.id === 'isaac') {
          const bx = lm.x + 48;
          const distToRider = scooter ? Math.abs(scooter.x - lm.x) : 999;
          const excited = distToRider < 240 || bartoJumpTimer > 0;
          const jumping = bartoJumpTimer > 0;
          const hop = jumping
            ? Math.abs(Math.sin(this.time * 16)) * 18
            : excited
              ? Math.abs(Math.sin(this.time * 10)) * 5
              : Math.abs(Math.sin(this.time * 4)) * 1.5;
          const tailWag = Math.sin(this.time * (jumping ? 32 : excited ? 22 : 11)) * 8;

          // Wagging tail
          ctx.strokeStyle = '#D98E4B';
          ctx.lineWidth = 3.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bx + 10, sidewalkY - 11 - hop);
          ctx.lineTo(bx + 17, sidewalkY - 18 - hop + tailWag * 0.4);
          ctx.stroke();

          // Barto body (warm honey-caramel with cute cream spot)
          ctx.fillStyle = '#DF9550';
          ctx.beginPath();
          ctx.ellipse(bx, sidewalkY - 10 - hop, 12, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF0D4';
          ctx.beginPath();
          ctx.ellipse(bx - 3, sidewalkY - 9 - hop, 5, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cozy red-and-white striped holiday scarf on Puppy Barto!
          ctx.fillStyle = '#D93848';
          ctx.beginPath();
          ctx.roundRect(bx - 12, sidewalkY - 15 - hop, 11, 5, 2.5);
          ctx.fill();
          ctx.fillStyle = '#FFF4DF';
          ctx.fillRect(bx - 9, sidewalkY - 15 - hop, 2.5, 5);
          // Fluttering little scarf tail
          ctx.fillStyle = '#D93848';
          ctx.beginPath();
          ctx.moveTo(bx - 4, sidewalkY - 11 - hop);
          ctx.lineTo(bx + 2, sidewalkY - 5 - hop + tailWag * 0.15);
          ctx.lineTo(bx - 2, sidewalkY - 4 - hop + tailWag * 0.15);
          ctx.closePath();
          ctx.fill();

          // Barto head & floppy ears
          ctx.fillStyle = '#DF9550';
          ctx.beginPath();
          ctx.arc(bx - 9, sidewalkY - 19 - hop, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#9C5728';
          ctx.beginPath();
          ctx.ellipse(bx - 4, sidewalkY - 19 - hop, 3, 5.5, -0.25, 0, Math.PI * 2);
          ctx.fill();
          // Tiny nose & bright eye
          ctx.fillStyle = '#1E1410';
          ctx.beginPath();
          ctx.arc(bx - 12, sidewalkY - 20 - hop, 1.4, 0, Math.PI * 2);
          ctx.arc(bx - 16, sidewalkY - 18 - hop, 1.8, 0, Math.PI * 2);
          ctx.fill();

          if (jumping) {
            ctx.fillStyle = '#FFE8A6';
            ctx.font = '800 12px Nunito, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🐾 Woof! Woof!', bx, sidewalkY - 36 - hop);
          } else if (excited) {
            ctx.fillStyle = '#FFE3A3';
            ctx.font = '800 11px Nunito, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🐾 Barto!', bx, sidewalkY - 34 - hop);
          }
        }
      }

      // Signboard plaque (skip redundant bar on Gym Coach Noé which has its own glowing marquee)
      if (lm.type !== 'gym') {
        const plaqueW = Math.max(188, displayName.length * 7.8 + 28);
        ctx.fillStyle = 'rgba(20, 24, 42, 0.85)';
        ctx.strokeStyle = isTarget ? '#FFBE55' : 'rgba(255, 209, 130, 0.45)';
        ctx.lineWidth = isTarget ? 2 : 1;
        ctx.beginPath();
        ctx.roundRect(lm.x - plaqueW / 2, topY + 14, plaqueW, 25, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isTarget ? '#FFE3A4' : '#E8DFC8';
        ctx.font = '700 12px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(displayName, lm.x, topY + 31);
      }

      // Floating glowing chevron marker when active target
      if (isTarget) {
        const bob = Math.sin(this.time * 4.5) * 7;
        const my = (lm.type === 'chef' ? topY - 102 : topY - 40) + bob;
        ctx.fillStyle = '#FFBE55';
        ctx.beginPath();
        ctx.moveTo(lm.x, my + 16);
        ctx.lineTo(lm.x - 12, my);
        ctx.lineTo(lm.x + 12, my);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  _drawDonMartinsSign(ctx, cx, cy) {
    // Cozy original neighborhood marquee sign for Don Martín's Tacos (Martín & Diana)
    // Warm vintage white / deep navy / gold styling with a glowing taco crest
    ctx.save();
    ctx.translate(cx, cy);

    const w = 166;
    const h = 68;
    const navy = '#162852';
    const gold = '#D99B2B';

    // Mounting brackets down into the roof eave
    ctx.fillStyle = '#2B242B';
    ctx.fillRect(-44, h / 2 - 2, 6, 16);
    ctx.fillRect(38, h / 2 - 2, 6, 16);

    // Warm golden outer halo
    const glow = ctx.createRadialGradient(0, 0, 22, 0, 0, 108);
    glow.addColorStop(0, 'rgba(255, 245, 214, 0.62)');
    glow.addColorStop(0.55, 'rgba(255, 218, 132, 0.22)');
    glow.addColorStop(1, 'rgba(255, 200, 105, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.fill();

    // Vintage illuminated cream-white scalloped signboard
    ctx.fillStyle = '#FFFDF4';
    ctx.strokeStyle = navy;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 16);
    ctx.fill();
    ctx.stroke();

    // Inner delicate gold marquee frame
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 12);
    ctx.stroke();

    // Corner decorative gold diamond studs
    [[-w / 2 + 12, -h / 2 + 12], [w / 2 - 12, -h / 2 + 12], [-w / 2 + 12, h / 2 - 12], [w / 2 - 12, h / 2 - 12]].forEach(([dx, dy]) => {
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Stylized golden taco crest at top center
    ctx.save();
    ctx.translate(0, -18);
    ctx.fillStyle = '#2E8B57';
    ctx.beginPath();
    ctx.arc(-4.5, -2.5, 2.8, 0, Math.PI * 2);
    ctx.arc(4, -3, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#D93B48';
    ctx.beginPath();
    ctx.arc(0, -4, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F2B944';
    ctx.strokeStyle = navy;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 2, 10.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Bold vintage "DON MARTÍN'S TACOS" lettering with soft gold shadow
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 16px Fraunces, Georgia, serif';
    ctx.fillStyle = gold;
    ctx.fillText("DON MARTÍN'S", 1.2, 2.2);
    ctx.fillStyle = navy;
    ctx.fillText("DON MARTÍN'S", 0, 1);

    // Subtitle line: • TACOS • MARTÍN & DIANA •
    ctx.fillStyle = '#A8482F';
    ctx.font = '800 8px Nunito, sans-serif';
    ctx.fillText('• TACOS • MARTÍN & DIANA •', 0, 18.5);

    ctx.restore();
  }

  _drawPapelPicado(ctx) {
    const colors = ['#E76F51', '#F4A261', '#E9C46A', '#2A9D8F', '#D95D78'];
    for (let i = 0; i < STREETLAMP_POSITIONS.length - 1; i++) {
      const x1 = STREETLAMP_POSITIONS[i];
      const x2 = STREETLAMP_POSITIONS[i + 1];
      if (x2 < this.cameraX - 60 || x1 > this.cameraX + this.width + 60) continue;

      // Drape warm golden & red twinkling fairy lights between streetlamps across the rainy avenue
      const lightY = 338;
      this._drawFairyLightStrand(ctx, x1, lightY, x2, lightY, 26, 10, i);

      if (i % 2 === 1) continue;

      const yBase = 328;
      ctx.strokeStyle = 'rgba(255, 224, 178, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, yBase);
      ctx.quadraticCurveTo((x1 + x2) / 2, yBase + 46, x2, yBase);
      ctx.stroke();

      const count = 9;
      for (let k = 1; k < count; k++) {
        const t = k / count;
        const bx = x1 + (x2 - x1) * t;
        const sag = 4 * t * (1 - t) * 46;
        const sway = Math.sin(this.time * 2.5 + i + k * 0.7) * 3;
        const by = yBase + sag;
        ctx.fillStyle = colors[(i + k) % colors.length];
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(bx - 10, by);
        ctx.lineTo(bx + 10, by);
        ctx.lineTo(bx + 8 + sway, by + 18);
        ctx.lineTo(bx + sway, by + 14);
        ctx.lineTo(bx - 8 + sway, by + 18);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  _drawCityBoard(ctx) {
    const bx = CITY_BOARD.x;
    if (bx < this.cameraX - 240 || bx > this.cameraX + this.width + 240) return;

    const sidewalkY = ROAD_Y - 14;
    const boardW = 216;
    const boardH = 66;
    const boardY = sidewalkY - 126;

    // Warm golden backlight glow under the dedicated Aguascalientes streetlamp
    const glow = ctx.createRadialGradient(bx, boardY + 32, 16, bx, boardY + 32, 145);
    glow.addColorStop(0, 'rgba(255, 208, 112, 0.45)');
    glow.addColorStop(1, 'rgba(255, 190, 85, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, boardY + 32, 145, 0, Math.PI * 2);
    ctx.fill();

    // Colonial sandstone support pillars
    ctx.fillStyle = '#6D4838';
    ctx.fillRect(bx - boardW / 2 + 12, boardY + boardH - 4, 14, sidewalkY - (boardY + boardH) + 6);
    ctx.fillRect(bx + boardW / 2 - 26, boardY + boardH - 4, 14, sidewalkY - (boardY + boardH) + 6);
    // Stone base plinths
    ctx.fillStyle = '#8B624D';
    ctx.fillRect(bx - boardW / 2 + 8, sidewalkY - 16, 22, 16);
    ctx.fillRect(bx + boardW / 2 - 30, sidewalkY - 16, 22, 16);

    // Illuminated sign plaque (deep colonial teal/indigo with gilded amber border)
    ctx.fillStyle = '#182442';
    ctx.strokeStyle = '#FFCA6B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(bx - boardW / 2, boardY, boardW, boardH, 12);
    ctx.fill();
    ctx.stroke();

    // Inner decorative hairline border
    ctx.strokeStyle = 'rgba(255, 224, 158, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx - boardW / 2 + 6, boardY + 6, boardW - 12, boardH - 12, 8);
    ctx.stroke();

    // Warm twinkling holiday border bulbs framing the Aguascalientes welcome board
    const borderBulbs = 12;
    for (let i = 0; i < borderBulbs; i++) {
      const bxBulb = bx - boardW / 2 + 12 + (i * (boardW - 24)) / (borderBulbs - 1);
      const tw = 0.65 + 0.35 * Math.sin(this.time * 4.5 + i * 1.2);
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 224, 128, ${tw})` : `rgba(255, 92, 102, ${tw})`;
      ctx.beginPath();
      ctx.arc(bxBulb, boardY + 2, 3, 0, Math.PI * 2);
      ctx.arc(bxBulb, boardY + boardH - 2, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Festive evergreen pine wreath crowned atop the Aguascalientes entrance board!
    this._drawPineWreath(ctx, bx, boardY - 2, 13);

    // Potted Nochebuenas at the base of the welcome sign pillars
    this._drawNochebuenaPot(ctx, bx - boardW / 2 + 18, sidewalkY, 0.9);
    this._drawNochebuenaPot(ctx, bx + boardW / 2 - 18, sidewalkY, 0.9);

    // Crisp gilded lettering: BIENVENIDOS A AGUASCALIENTES
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD68A';
    ctx.font = '800 11px Nunito, sans-serif';
    ctx.fillText(CITY_BOARD.title, bx, boardY + 25);

    ctx.fillStyle = '#FFF6DF';
    ctx.font = '700 17px Fraunces, Georgia, serif';
    ctx.fillText(CITY_BOARD.city, bx, boardY + 49);
  }

  _drawPoliceVan(ctx, policeVan, scooter) {
    const vx = policeVan.x;
    if (vx < this.cameraX - 240 || vx > this.cameraX + this.width + 240) return;

    const baseY = ROAD_Y + 5;
    const redOn = Math.sin(policeVan.lightTime * 8.5) > 0;

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(5, 9, 22, 0.46)';
    ctx.beginPath();
    ctx.ellipse(vx, baseY + 4, 62, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(vx, baseY);
    ctx.scale(policeVan.facing, 1);

    // Warm headlights illuminating the rainy street ahead (bright friendly double-flash when greeting!)
    const flashBoost =
      policeVan.headlightFlash > 0 && Math.sin(policeVan.headlightFlash * 22) > -0.1 ? 0.42 : 0;
    const headBeam = ctx.createLinearGradient(56, -24, 215 + flashBoost * 90, -4);
    headBeam.addColorStop(0, `rgba(255, 240, 185, ${0.34 + flashBoost})`);
    headBeam.addColorStop(1, 'rgba(255, 215, 130, 0)');
    ctx.fillStyle = headBeam;
    ctx.beginPath();
    ctx.moveTo(56, -30);
    ctx.lineTo(220 + flashBoost * 95, -56);
    ctx.lineTo(220 + flashBoost * 95, 14);
    ctx.lineTo(56, -12);
    ctx.closePath();
    ctx.fill();

    // Municipal Van body (navy lower + crisp cream upper)
    ctx.fillStyle = '#203354';
    ctx.beginPath();
    ctx.roundRect(-58, -56, 114, 46, [12, 18, 6, 6]);
    ctx.fill();
    ctx.fillStyle = '#ECE4D2';
    ctx.beginPath();
    ctx.roundRect(-56, -54, 104, 20, [10, 14, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#E6B34B';
    ctx.fillRect(-57, -33, 112, 4);

    // Warm lit cab window with Officer Carolina inside
    ctx.fillStyle = '#FFE4A8';
    ctx.beginPath();
    ctx.roundRect(10, -50, 32, 18, [4, 10, 2, 2]);
    ctx.fill();

    // Officer Carolina silhouette, hair bun & police cap inside lit cab window
    ctx.fillStyle = '#2B1B1A';
    ctx.beginPath();
    ctx.arc(17, -41, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E0AA82';
    ctx.beginPath();
    ctx.arc(24, -40, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1B2A47';
    ctx.fillRect(17, -48, 15, 4);
    ctx.fillRect(25, -45, 7, 2);

    ctx.fillStyle = 'rgba(130, 168, 210, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-48, -50, 44, 16, 4);
    ctx.fill();

    // "POLICÍA" side lettering
    ctx.save();
    ctx.scale(policeVan.facing, 1);
    ctx.fillStyle = '#F7E7C4';
    ctx.font = '800 9.5px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POLICÍA', 0, -18);
    ctx.restore();

    // Subtle roof lightbar (soft red & blue alternating)
    ctx.fillStyle = '#141B2B';
    ctx.fillRect(-10, -61, 24, 5);
    ctx.fillStyle = redOn ? '#FF5E6C' : '#58A8FF';
    ctx.beginPath();
    ctx.roundRect(-9, -65, 11, 5, 2);
    ctx.fill();
    ctx.fillStyle = redOn ? '#58A8FF' : '#FF5E6C';
    ctx.beginPath();
    ctx.roundRect(3, -65, 11, 5, 2);
    ctx.fill();

    const lGlow = ctx.createRadialGradient(2, -63, 2, 2, -63, 44);
    lGlow.addColorStop(0, redOn ? 'rgba(255, 96, 114, 0.42)' : 'rgba(92, 172, 255, 0.42)');
    lGlow.addColorStop(1, 'rgba(92, 172, 255, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(2, -63, 44, 0, Math.PI * 2);
    ctx.fill();

    // Festive pine wreath mounted on front grille of Officer Carolina's patrol van
    this._drawPineWreath(ctx, 54, -22, 7.5);

    [-34, 34].forEach((wx) => {
      ctx.save();
      ctx.translate(wx, -10);
      ctx.fillStyle = '#121622';
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#C4CEE2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();

    // Friendly floating badge above Officer Carolina's van when nearby
    const dist = Math.abs(vx - scooter.x);
    if (policeVan.waveTimer > 0) {
      ctx.fillStyle = '#FFE8B0';
      ctx.font = '800 13px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('☕ ¡Buenas noches, amigo!', vx, baseY - 78);
    } else if (!policeVan.coffeeCheckedIn && dist < 340) {
      const bob = Math.sin(this.time * 4) * 3;
      ctx.fillStyle = 'rgba(18, 28, 52, 0.88)';
      ctx.strokeStyle = 'rgba(126, 200, 255, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(vx - 88, baseY - 94 + bob, 176, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D8EEFF';
      ctx.font = '800 10.5px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('☕ Officer Carolina • [H / E]', vx, baseY - 79 + bob);
    }
  }

  _drawTraffic(ctx, traffic) {
    const baseY = ROAD_Y + 3;

    for (const v of traffic) {
      if (v.x < this.cameraX - 240 || v.x > this.cameraX + this.width + 240) continue;

      const flashBoost =
        v.headlightFlash > 0 && Math.sin(v.headlightFlash * 24) > -0.15 ? 0.38 : 0;

      // Ground shadow
      ctx.fillStyle = 'rgba(5, 8, 20, 0.44)';
      ctx.beginPath();
      ctx.ellipse(v.x, baseY + 4, v.width * 0.52, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(v.x, baseY);
      ctx.scale(v.facing, 1);

      const frontX = v.width * 0.48;
      const rearX = -v.width * 0.48;

      // Warm headlight beam cutting through the midnight mist
      const headBeam = ctx.createLinearGradient(frontX, -22, frontX + 145 + flashBoost * 80, -4);
      headBeam.addColorStop(0, `rgba(255, 236, 174, ${0.32 + flashBoost})`);
      headBeam.addColorStop(1, 'rgba(255, 210, 120, 0)');
      ctx.fillStyle = headBeam;
      ctx.beginPath();
      ctx.moveTo(frontX, -28);
      ctx.lineTo(frontX + 150 + flashBoost * 85, -48);
      ctx.lineTo(frontX + 150 + flashBoost * 85, 12);
      ctx.lineTo(frontX, -12);
      ctx.closePath();
      ctx.fill();

      // Subtle glowing crimson taillight trail
      const tailGlow = ctx.createRadialGradient(rearX - 2, -22, 2, rearX - 2, -22, 26);
      tailGlow.addColorStop(0, 'rgba(255, 76, 92, 0.55)');
      tailGlow.addColorStop(1, 'rgba(255, 76, 92, 0)');
      ctx.fillStyle = tailGlow;
      ctx.beginPath();
      ctx.arc(rearX - 2, -22, 26, 0, Math.PI * 2);
      ctx.fill();

      if (v.type === 'taxi') {
        // Classic Aguascalientes white-and-crimson local taxi
        ctx.fillStyle = '#EAE4D8';
        ctx.beginPath();
        ctx.roundRect(-48, -32, 96, 22, [8, 12, 5, 5]);
        ctx.fill();
        // Iconic Mexican taxi crimson lower band
        ctx.fillStyle = '#C93842';
        ctx.fillRect(-47, -20, 94, 9);
        // Cabin roof
        ctx.fillStyle = '#F2ECE1';
        ctx.beginPath();
        ctx.moveTo(-26, -32);
        ctx.lineTo(-16, -48);
        ctx.lineTo(18, -48);
        ctx.lineTo(30, -32);
        ctx.closePath();
        ctx.fill();
        // Warm illuminated windows
        ctx.fillStyle = 'rgba(255, 224, 158, 0.72)';
        ctx.beginPath();
        ctx.moveTo(-21, -33);
        ctx.lineTo(-13, -45);
        ctx.lineTo(15, -45);
        ctx.lineTo(24, -33);
        ctx.closePath();
        ctx.fill();
        // Glowing amber TAXI roof light
        const taxiGlow = ctx.createRadialGradient(2, -52, 2, 2, -52, 22);
        taxiGlow.addColorStop(0, 'rgba(255, 206, 92, 0.65)');
        taxiGlow.addColorStop(1, 'rgba(255, 206, 92, 0)');
        ctx.fillStyle = taxiGlow;
        ctx.beginPath();
        ctx.arc(2, -52, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFCA57';
        ctx.beginPath();
        ctx.roundRect(-9, -56, 20, 8, 3);
        ctx.fill();
        // Headlight & crimson taillight
        ctx.fillStyle = '#FFF5CE';
        ctx.beginPath();
        ctx.arc(46, -22, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF4D5E';
        ctx.fillRect(-48, -26, 4, 8);
      } else if (v.type === 'truck') {
        // Boxy local produce / delivery truck with amber roof clearance lights
        // Rear cargo box
        ctx.fillStyle = '#D9CBB4';
        ctx.beginPath();
        ctx.roundRect(-68, -68, 90, 56, [6, 6, 3, 3]);
        ctx.fill();
        // Warm terracotta & sage market trim bands
        ctx.fillStyle = '#B8543F';
        ctx.fillRect(-68, -26, 90, 8);
        ctx.fillStyle = '#4B7768';
        ctx.fillRect(-68, -62, 90, 6);
        // 3 glowing amber roof clearance lights along top of box
        [-58, -24, 12].forEach((cx) => {
          const cg = ctx.createRadialGradient(cx, -70, 1, cx, -70, 14);
          cg.addColorStop(0, 'rgba(255, 192, 72, 0.72)');
          cg.addColorStop(1, 'rgba(255, 192, 72, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, -70, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFC64F';
          ctx.beginPath();
          ctx.arc(cx, -70, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
        // Forward cab
        ctx.fillStyle = '#C6533D';
        ctx.beginPath();
        ctx.roundRect(22, -52, 46, 40, [6, 14, 5, 4]);
        ctx.fill();
        // Warm cab window
        ctx.fillStyle = 'rgba(255, 224, 158, 0.75)';
        ctx.beginPath();
        ctx.roundRect(36, -46, 26, 18, [3, 9, 2, 2]);
        ctx.fill();
        // Headlight & red taillights
        ctx.fillStyle = '#FFF5CE';
        ctx.beginPath();
        ctx.arc(66, -21, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF4D5E';
        ctx.fillRect(-69, -24, 4, 10);
      } else if (v.type === 'suv') {
        // Sporty compact midnight hatchback / SUV
        ctx.fillStyle = '#2B5368';
        ctx.beginPath();
        ctx.roundRect(-52, -35, 104, 24, [10, 14, 5, 5]);
        ctx.fill();
        ctx.fillStyle = '#36657D';
        ctx.beginPath();
        ctx.moveTo(-42, -34);
        ctx.lineTo(-30, -52);
        ctx.lineTo(18, -52);
        ctx.lineTo(34, -34);
        ctx.closePath();
        ctx.fill();
        // Tinted warm-lit cabin windows
        ctx.fillStyle = 'rgba(255, 222, 162, 0.6)';
        ctx.beginPath();
        ctx.moveTo(-36, -36);
        ctx.lineTo(-26, -48);
        ctx.lineTo(14, -48);
        ctx.lineTo(26, -36);
        ctx.closePath();
        ctx.fill();
        // Roof rack rails
        ctx.strokeStyle = '#90A8BA';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-26, -54);
        ctx.lineTo(14, -54);
        ctx.stroke();
        // Sleek projector headlight & LED crimson tailbar
        ctx.fillStyle = '#FFF6D8';
        ctx.fillRect(46, -27, 6, 6);
        ctx.fillStyle = '#FF4B62';
        ctx.fillRect(-52, -30, 5, 9);
      } else {
        // Cozy local compact sedan
        ctx.fillStyle = '#7D414A';
        ctx.beginPath();
        ctx.roundRect(-47, -30, 94, 20, [8, 12, 5, 5]);
        ctx.fill();
        ctx.fillStyle = '#914E58';
        ctx.beginPath();
        ctx.moveTo(-28, -30);
        ctx.lineTo(-16, -46);
        ctx.lineTo(16, -46);
        ctx.lineTo(28, -30);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 222, 162, 0.65)';
        ctx.beginPath();
        ctx.moveTo(-22, -31);
        ctx.lineTo(-13, -43);
        ctx.lineTo(13, -43);
        ctx.lineTo(22, -31);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFF5CE';
        ctx.beginPath();
        ctx.arc(45, -21, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF4D5E';
        ctx.fillRect(-47, -25, 4, 7);
      }

      // Rotating spoked wheels
      const wheelOffsets = v.type === 'truck' ? [-44, 42] : [-28, 30];
      const wheelR = v.type === 'truck' ? 14 : 11.5;
      wheelOffsets.forEach((wx) => {
        ctx.save();
        ctx.translate(wx, -wheelR + 2);
        ctx.fillStyle = '#121622';
        ctx.beginPath();
        ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#BCC7DC';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, wheelR * 0.52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(v.wheelAngle * v.facing);
        ctx.beginPath();
        ctx.moveTo(-wheelR * 0.48, 0);
        ctx.lineTo(wheelR * 0.48, 0);
        ctx.stroke();
        ctx.restore();
      });

      ctx.restore();

      // Friendly honk / headlight-flash reply bubble
      if (v.honkTextTimer > 0) {
        const bubbleY = baseY - (v.type === 'truck' ? 84 : 68);
        ctx.fillStyle = '#FFE8B0';
        ctx.font = '800 12px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(v.honkLabel, v.x, bubbleY);
      }
    }
  }

  _drawRoadAndReflections(ctx, helpedEncounters, policeVan = null, traffic = []) {
    // Sidewalk curb
    ctx.fillStyle = '#2A304A';
    ctx.fillRect(0, ROAD_Y - 14, WORLD_WIDTH, 16);
    ctx.fillStyle = 'rgba(255, 211, 138, 0.14)';
    ctx.fillRect(0, ROAD_Y - 14, WORLD_WIDTH, 2);

    // Wet cobblestone road
    const roadGrad = ctx.createLinearGradient(0, ROAD_Y, 0, VIRTUAL_HEIGHT);
    roadGrad.addColorStop(0, '#1B2239');
    roadGrad.addColorStop(0.45, '#13182B');
    roadGrad.addColorStop(1, '#0B0F1D');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, ROAD_Y, WORLD_WIDTH, VIRTUAL_HEIGHT - ROAD_Y);

    // Subtle cobblestone rows
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    const startX = Math.floor(this.cameraX / 48) * 48;
    for (let x = startX; x < this.cameraX + this.width + 64; x += 48) {
      ctx.fillRect(x + 4, ROAD_Y + 12, 34, 6);
      ctx.fillRect(x + 22, ROAD_Y + 28, 34, 6);
      ctx.fillRect(x + 8, ROAD_Y + 48, 36, 7);
    }

    // Golden streetlamp reflections shimmering on wet pavement
    for (const lx of STREETLAMP_POSITIONS) {
      if (lx < this.cameraX - 180 || lx > this.cameraX + this.width + 180) continue;
      const shimmer = 0.85 + Math.sin(this.time * 4 + lx * 0.03) * 0.15;
      const refGrad = ctx.createRadialGradient(lx, ROAD_Y + 22, 8, lx, ROAD_Y + 52, 115);
      refGrad.addColorStop(0, `rgba(255, 194, 92, ${0.26 * shimmer})`);
      refGrad.addColorStop(0.55, `rgba(255, 174, 72, ${0.09 * shimmer})`);
      refGrad.addColorStop(1, 'rgba(255, 174, 72, 0)');
      ctx.fillStyle = refGrad;
      ctx.beginPath();
      ctx.ellipse(lx, ROAD_Y + 42, 105, 42, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wet courtyard stained-glass, Christmas tree & nativity lantern reflections in front of Parroquia de Aguascalientes
    const cx = LANDMARKS.church.x;
    if (cx > this.cameraX - 280 && cx < this.cameraX + this.width + 280) {
      const shimmer = 0.82 + Math.sin(this.time * 3.2) * 0.18;
      [
        { dx: -118, color: `rgba(62, 186, 114, ${0.24 * shimmer})` }, // Christmas tree emerald & gold shimmer
        { dx: -82, color: `rgba(232, 93, 117, ${0.22 * shimmer})` },
        { dx: 0, color: `rgba(255, 205, 112, ${0.28 * shimmer})` },
        { dx: 82, color: `rgba(78, 168, 222, ${0.22 * shimmer})` },
        { dx: 118, color: `rgba(255, 198, 92, ${0.3 * shimmer})` }, // Warm nativity lantern reflection
      ].forEach((pool) => {
        const g = ctx.createRadialGradient(cx + pool.dx, ROAD_Y + 34, 8, cx + pool.dx, ROAD_Y + 34, 72);
        g.addColorStop(0, pool.color);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx + pool.dx, ROAD_Y + 36, 70, 26, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Subtle red-and-blue wet-puddle reflections beneath Officer Carolina's roaming police van
    if (policeVan && policeVan.x > this.cameraX - 240 && policeVan.x < this.cameraX + this.width + 240) {
      const redPhase = Math.sin(policeVan.lightTime * 8.5) > 0;
      const col = redPhase ? 'rgba(255, 84, 102, 0.28)' : 'rgba(84, 166, 255, 0.28)';
      const pRef = ctx.createRadialGradient(policeVan.x, ROAD_Y + 30, 8, policeVan.x, ROAD_Y + 32, 92);
      pRef.addColorStop(0, col);
      pRef.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pRef;
      ctx.beginPath();
      ctx.ellipse(policeVan.x, ROAD_Y + 32, 86, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm headlight & glowing red taillight reflections for ambient passing traffic
    for (const v of traffic) {
      if (v.x < this.cameraX - 240 || v.x > this.cameraX + this.width + 240) continue;
      const headX = v.x + v.facing * (v.width * 0.58);
      const tailX = v.x - v.facing * (v.width * 0.52);

      const hRef = ctx.createRadialGradient(headX, ROAD_Y + 26, 4, headX, ROAD_Y + 28, 72);
      hRef.addColorStop(0, 'rgba(255, 224, 146, 0.24)');
      hRef.addColorStop(1, 'rgba(255, 200, 100, 0)');
      ctx.fillStyle = hRef;
      ctx.beginPath();
      ctx.ellipse(headX, ROAD_Y + 28, 70, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      const tRef = ctx.createRadialGradient(tailX, ROAD_Y + 24, 3, tailX, ROAD_Y + 26, 46);
      tRef.addColorStop(0, 'rgba(255, 76, 94, 0.26)');
      tRef.addColorStop(1, 'rgba(255, 76, 94, 0)');
      ctx.fillStyle = tRef;
      ctx.beginPath();
      ctx.ellipse(tailX, ROAD_Y + 26, 44, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Extra warm reflection if player re-hung the fallen lantern
    if (helpedEncounters.has('lantern')) {
      const lx = 4175;
      const glow = ctx.createRadialGradient(lx, ROAD_Y - 120, 10, lx, ROAD_Y - 120, 170);
      glow.addColorStop(0, 'rgba(255, 196, 86, 0.45)');
      glow.addColorStop(1, 'rgba(255, 196, 86, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ROAD_Y - 120, 170, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawObstacles(ctx) {
    for (const obs of OBSTACLES) {
      if (obs.x + obs.width < this.cameraX - 100 || obs.x - obs.width > this.cameraX + this.width + 100) {
        continue;
      }

      if (obs.type === 'puddle') {
        const rx = obs.width * 0.5;
        ctx.fillStyle = 'rgba(72, 116, 172, 0.36)';
        ctx.beginPath();
        ctx.ellipse(obs.x, ROAD_Y + 18, rx, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm golden puddle rim & animated rain ripple
        ctx.strokeStyle = 'rgba(255, 214, 134, 0.38)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(obs.x, ROAD_Y + 18, rx - 4, 8.5, 0, 0, Math.PI * 2);
        ctx.stroke();

        const ripplePhase = (this.time * 1.4 + obs.x * 0.01) % 1;
        ctx.strokeStyle = `rgba(200, 228, 255, ${(1 - ripplePhase) * 0.55})`;
        ctx.beginPath();
        ctx.ellipse(obs.x - 10, ROAD_Y + 18, 6 + ripplePhase * 22, 2 + ripplePhase * 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (obs.type === 'tope') {
        // Classic Mexican speed bump (tope) with yellow caution stripes
        const half = obs.width * 0.5;
        ctx.fillStyle = '#3B3F54';
        ctx.beginPath();
        ctx.moveTo(obs.x - half, ROAD_Y + 16);
        ctx.quadraticCurveTo(obs.x, ROAD_Y - 8, obs.x + half, ROAD_Y + 16);
        ctx.closePath();
        ctx.fill();

        // Faded amber caution bands
        ctx.strokeStyle = '#F2B84B';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(obs.x - 12, ROAD_Y + 12);
        ctx.lineTo(obs.x - 6, ROAD_Y + 4);
        ctx.moveTo(obs.x + 6, ROAD_Y + 12);
        ctx.lineTo(obs.x + 12, ROAD_Y + 4);
        ctx.stroke();

        // Small roadside diamond TOPE sign on sidewalk so players always see it coming
        ctx.strokeStyle = '#5B627A';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(obs.x, ROAD_Y - 14);
        ctx.lineTo(obs.x, ROAD_Y - 48);
        ctx.stroke();

        ctx.save();
        ctx.translate(obs.x, ROAD_Y - 56);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#F4BA49';
        ctx.fillRect(-8, -8, 16, 16);
        ctx.strokeStyle = '#2B2014';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-7, -7, 14, 14);
        ctx.restore();
      } else if (obs.type === 'cobble') {
        // Textured uneven cobblestone patch
        const half = obs.width * 0.5;
        ctx.fillStyle = 'rgba(255, 208, 130, 0.14)';
        for (let cx = obs.x - half; cx < obs.x + half; cx += 18) {
          ctx.beginPath();
          ctx.ellipse(cx + 8, ROAD_Y + 14 + ((cx % 3) * 3), 7, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  _drawStreetEncounters(ctx, helpedEncounters) {
    const baseY = ROAD_Y - 14;
    for (const enc of STREET_ENCOUNTERS) {
      if (enc.x < this.cameraX - 120 || enc.x > this.cameraX + this.width + 120) continue;
      const helped = helpedEncounters.has(enc.id);

      // Soft warm halo if still waiting for help
      if (!helped) {
        const pulse = 0.72 + Math.sin(this.time * 4) * 0.28;
        const g = ctx.createRadialGradient(enc.x, baseY - 26, 6, enc.x, baseY - 26, 54);
        g.addColorStop(0, `rgba(255, 198, 102, ${0.32 * pulse})`);
        g.addColorStop(1, 'rgba(255, 198, 102, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(enc.x, baseY - 26, 54, 0, Math.PI * 2);
        ctx.fill();

        // Floating little amber heart-quest icon
        ctx.fillStyle = '#FFD37D';
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♥ ?', enc.x, baseY - 72 + Math.sin(this.time * 3.8) * 4);
      }

      if (enc.id === 'puppy') {
        // Canelita the cinnamon puppy
        if (helped) {
          ctx.fillStyle = '#F2C14E';
          ctx.beginPath();
          ctx.ellipse(enc.x, baseY - 5, 18, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        const shiver = helped ? 0 : Math.sin(this.time * 28) * 1.4;
        ctx.fillStyle = '#C97A4A';
        ctx.beginPath();
        ctx.ellipse(enc.x + shiver, baseY - 12, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(enc.x + 9 + shiver, baseY - 20, 7, 0, Math.PI * 2);
        ctx.fill();
        // Floppy ear
        ctx.fillStyle = '#8F4E2B';
        ctx.beginPath();
        ctx.ellipse(enc.x + 6 + shiver, baseY - 19, 3, 5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (enc.id === 'gym_coach_noe_member') {
        // Late-night Gym Coach Noé member outside the entrance with gym duffel / towel
        ctx.fillStyle = helped ? '#48C7B2' : '#3C5E78';
        ctx.beginPath();
        ctx.roundRect(enc.x - 11, baseY - 42, 22, 42, [10, 10, 2, 2]);
        ctx.fill();
        ctx.fillStyle = '#E6B48F';
        ctx.beginPath();
        ctx.arc(enc.x, baseY - 50, 8.5, 0, Math.PI * 2);
        ctx.fill();
        // Little gym bag / warm thermos
        ctx.fillStyle = helped ? '#FFBE55' : '#25394D';
        ctx.beginPath();
        ctx.roundRect(enc.x + 12, baseY - 14, 16, 12, 4);
        ctx.fill();
      } else if (enc.id === 'oranges') {
        // Neighbor Alma
        ctx.fillStyle = helped ? '#F2BE4B' : '#6A5B7B';
        ctx.beginPath();
        ctx.roundRect(enc.x - 11, baseY - 42, 22, 42, [10, 10, 2, 2]);
        ctx.fill();
        ctx.fillStyle = '#E8B897';
        ctx.beginPath();
        ctx.arc(enc.x, baseY - 50, 9, 0, Math.PI * 2);
        ctx.fill();
        // Scattered bright oranges if not yet helped
        if (!helped) {
          ctx.fillStyle = '#F78C2B';
          [-26, -16, 18, 28, 36].forEach((ox, idx) => {
            ctx.beginPath();
            ctx.arc(enc.x + ox, baseY - 4 + (idx % 2) * 2, 4.5, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      } else if (enc.id === 'guitarist') {
        // Mateo seated with guitar
        ctx.fillStyle = '#4B5E78';
        ctx.fillRect(enc.x - 12, baseY - 38, 24, 38);
        ctx.fillStyle = '#E0B290';
        ctx.beginPath();
        ctx.arc(enc.x, baseY - 46, 9, 0, Math.PI * 2);
        ctx.fill();
        // Sombrero / hat
        ctx.fillStyle = '#3B2820';
        ctx.fillRect(enc.x - 15, baseY - 54, 30, 4);
        ctx.fillRect(enc.x - 8, baseY - 61, 16, 8);
        // Cedar guitar
        ctx.fillStyle = '#B86B35';
        ctx.beginPath();
        ctx.ellipse(enc.x + 8, baseY - 22, 10, 7, -0.35, 0, Math.PI * 2);
        ctx.fill();
        if (helped) {
          // Floating music notes
          const ny = baseY - 68 - ((this.time * 18) % 24);
          ctx.fillStyle = '#FFD786';
          ctx.font = 'bold 16px Nunito, sans-serif';
          ctx.fillText('♪', enc.x + 14, ny);
        }
      } else if (enc.id === 'lantern') {
        const ly = helped ? baseY - 110 : baseY - 12;
        if (helped) {
          ctx.strokeStyle = 'rgba(255, 224, 160, 0.5)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(enc.x, baseY - 155);
          ctx.lineTo(enc.x, ly - 14);
          ctx.stroke();
        }
        ctx.fillStyle = '#FFB84D';
        ctx.beginPath();
        ctx.ellipse(enc.x, ly, 11, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF2C2';
        ctx.beginPath();
        ctx.ellipse(enc.x, ly, 5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawStreetlamps(ctx, glowPass) {
    const sidewalkY = ROAD_Y - 14;
    for (const lx of STREETLAMP_POSITIONS) {
      if (lx < this.cameraX - 200 || lx > this.cameraX + this.width + 200) continue;
      const topY = sidewalkY - 222;

      if (!glowPass) {
        // Ornate dark iron post
        ctx.strokeStyle = '#181E30';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(lx, sidewalkY);
        ctx.lineTo(lx, topY);
        ctx.stroke();

        // Decorative base & arm
        ctx.fillStyle = '#181E30';
        ctx.fillRect(lx - 8, sidewalkY - 18, 16, 18);
        ctx.fillRect(lx - 14, topY - 4, 28, 6);

        // Glowing warm amber lantern bulb
        ctx.fillStyle = '#FFF1C2';
        ctx.beginPath();
        ctx.roundRect(lx - 9, topY + 2, 18, 22, 6);
        ctx.fill();
      } else {
        // Volumetric warm yellow halo & downward cone
        const halo = ctx.createRadialGradient(lx, topY + 12, 8, lx, topY + 12, 128);
        halo.addColorStop(0, 'rgba(255, 208, 112, 0.42)');
        halo.addColorStop(0.45, 'rgba(255, 184, 77, 0.14)');
        halo.addColorStop(1, 'rgba(255, 184, 77, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lx, topY + 12, 128, 0, Math.PI * 2);
        ctx.fill();

        const cone = ctx.createLinearGradient(lx, topY + 14, lx, ROAD_Y + 34);
        cone.addColorStop(0, 'rgba(255, 206, 110, 0.16)');
        cone.addColorStop(1, 'rgba(255, 190, 85, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lx - 10, topY + 20);
        ctx.lineTo(lx + 10, topY + 20);
        ctx.lineTo(lx + 108, ROAD_Y + 34);
        ctx.lineTo(lx - 108, ROAD_Y + 34);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  _drawScooter(ctx, scooter, riderColor = 'red', coachBubbleTimer = 0, coachBubbleText = '¡Hola, Coach! 🙌') {
    const sx = scooter.x;
    const groundY = ROAD_Y + 14;
    const sy = groundY - scooter.hopY;
    const riderPalette = RIDER_COLORS[riderColor] || RIDER_COLORS.red;

    // Ground shadow
    const shadowScale = Math.max(0.55, 1 - scooter.hopY / 95);
    ctx.fillStyle = 'rgba(5, 8, 20, 0.52)';
    ctx.beginPath();
    ctx.ellipse(sx, groundY + 3, 42 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(scooter.facing, 1);
    ctx.rotate(scooter.leanAngle);

    // Multi-layered volumetric golden headlight cone cutting through the midnight rain mist
    const headFlashActive = scooter.headlightFlash > 0 && Math.sin(scooter.headlightFlash * 26) > -0.2;
    const headFlashBoost = headFlashActive ? 0.34 : 0;
    const coneReach = headFlashActive ? 410 : 345;
    const outerCone = ctx.createLinearGradient(28, -36, coneReach, -6);
    outerCone.addColorStop(0, `rgba(255, 232, 148, ${0.34 + headFlashBoost})`);
    outerCone.addColorStop(0.45, `rgba(255, 204, 102, ${0.16 + headFlashBoost * 0.55})`);
    outerCone.addColorStop(1, 'rgba(255, 184, 72, 0)');
    ctx.fillStyle = outerCone;
    ctx.beginPath();
    ctx.moveTo(27, -40);
    ctx.lineTo(coneReach, -94 - (headFlashActive ? 16 : 0));
    ctx.lineTo(coneReach, 28 + (headFlashActive ? 12 : 0));
    ctx.lineTo(27, -26);
    ctx.closePath();
    ctx.fill();

    // Bright inner warm-white headlight core beam
    const coreBeam = ctx.createLinearGradient(28, -35, 240 + (headFlashActive ? 65 : 0), -10);
    coreBeam.addColorStop(0, `rgba(255, 250, 220, ${0.56 + headFlashBoost * 0.85})`);
    coreBeam.addColorStop(0.55, `rgba(255, 226, 148, ${0.22 + headFlashBoost * 0.55})`);
    coreBeam.addColorStop(1, 'rgba(255, 206, 108, 0)');
    ctx.fillStyle = coreBeam;
    ctx.beginPath();
    ctx.moveTo(28, -38);
    ctx.lineTo(245 + (headFlashActive ? 65 : 0), -60 - (headFlashActive ? 10 : 0));
    ctx.lineTo(245 + (headFlashActive ? 65 : 0), 10 + (headFlashActive ? 8 : 0));
    ctx.lineTo(28, -28);
    ctx.closePath();
    ctx.fill();

    // Crisp headlamp flash starburst when honking
    if (headFlashActive) {
      const flare = ctx.createRadialGradient(29, -33, 2, 29, -33, 30);
      flare.addColorStop(0, 'rgba(255, 252, 230, 0.92)');
      flare.addColorStop(0.45, 'rgba(255, 218, 120, 0.45)');
      flare.addColorStop(1, 'rgba(255, 198, 90, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(29, -33, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft illuminated mist/rain motes sparkling inside the golden headlight cone
    for (let m = 0; m < 7; m++) {
      const mx = 52 + ((m * 43 + this.time * 95) % 210);
      const my = -36 + Math.sin(this.time * 5 + m * 1.9) * (10 + (mx / 260) * 26);
      const alpha = (1 - mx / 280) * 0.42;
      ctx.fillStyle = `rgba(255, 245, 208, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wheels
    const drawWheel = (wx) => {
      ctx.save();
      ctx.translate(wx, -11);
      ctx.fillStyle = '#141926';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#C9D3E6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      // Rotating spoke
      ctx.rotate(scooter.wheelAngle * scooter.facing);
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      ctx.restore();
    };
    drawWheel(-24);
    drawWheel(24);

    // Scooter chassis (vintage cream & teal)
    ctx.fillStyle = '#2F7A78';
    ctx.beginPath();
    ctx.roundRect(-34, -30, 56, 17, 9);
    ctx.fill();

    // Front shield & handlebars
    ctx.fillStyle = '#F5E7C8';
    ctx.beginPath();
    ctx.moveTo(14, -14);
    ctx.quadraticCurveTo(28, -20, 26, -44);
    ctx.lineTo(18, -44);
    ctx.quadraticCurveTo(18, -22, 8, -14);
    ctx.closePath();
    ctx.fill();

    // Headlight housing
    ctx.fillStyle = '#FFF5CE';
    ctx.beginPath();
    ctx.arc(27, -38, 6, 0, Math.PI * 2);
    ctx.fill();

    // Rear tail light
    ctx.fillStyle = '#FF5E6C';
    ctx.beginPath();
    ctx.arc(-34, -24, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm fairy light strand wrapped along Mr. Homemaker's scooter chassis
    for (let f = 0; f < 5; f++) {
      const fx = -28 + f * 12;
      const fy = -22 + Math.sin(f * 1.4) * 2;
      const tw = 0.62 + 0.38 * Math.sin(this.time * 5 + f * 1.5);
      ctx.fillStyle = f % 2 === 0 ? `rgba(255, 224, 128, ${tw})` : `rgba(255, 96, 108, ${tw})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Insulated Delivery Bag (bounces & wobbles on bumps, with diegetic Temp & Packaging gauges!)
    const bagY = -58 + scooter.bagBounceY * 0.16;
    const bagWobble =
      scooter.bagFlashTimer > 0
        ? Math.sin(this.time * 48) * 0.14 * (scooter.bagFlashTimer / 0.5)
        : 0;
    const flashActive = scooter.bagFlashTimer > 0 && Math.sin(this.time * 36) > -0.15;

    ctx.save();
    ctx.translate(-33, bagY + 14);
    ctx.rotate(bagWobble);

    // Subtle flash halo on bump/splash
    if (scooter.bagFlashTimer > 0) {
      const fGlow = ctx.createRadialGradient(0, 0, 6, 0, 0, 32);
      fGlow.addColorStop(0, `rgba(255, 108, 96, ${0.55 * (scooter.bagFlashTimer / 0.5)})`);
      fGlow.addColorStop(1, 'rgba(255, 108, 96, 0)');
      ctx.fillStyle = fGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delivery box shell
    ctx.fillStyle = flashActive ? '#E85A4F' : '#C44536';
    ctx.strokeStyle = flashActive ? '#FFF4D4' : '#F5DFB8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-16, -15, 32, 29, 6);
    ctx.fill();
    ctx.stroke();

    // Subtle twinkling fairy lights strung across top rim of the insulated delivery bag
    [-12, -4, 4, 12].forEach((bx, idx) => {
      const tw = 0.65 + 0.35 * Math.sin(this.time * 5.2 + idx * 1.7);
      ctx.fillStyle = idx % 2 === 0 ? `rgba(255, 228, 132, ${tw})` : `rgba(255, 102, 112, ${tw})`;
      ctx.beginPath();
      ctx.arc(bx, -15, 2.1, 0, Math.PI * 2);
      ctx.fill();
    });

    if (scooter.carryingFood) {
      // Two crisp integrated mini gauges drawn directly onto the insulated delivery box
      const tempRatio = Math.max(0, Math.min(1, scooter.foodTemp / 100));
      const packRatio = Math.max(0, Math.min(1, scooter.packaging / 100));

      // Dark recessed gauge plate on box panel
      ctx.fillStyle = 'rgba(13, 18, 34, 0.86)';
      ctx.beginPath();
      ctx.roundRect(-13, -11, 26, 21, 4);
      ctx.fill();

      // Top mini-bar: Food Temp (warm orange/red)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(-10.5, -7, 21, 5);
      ctx.fillStyle = tempRatio >= 0.65 ? '#FF9A3C' : tempRatio >= 0.4 ? '#F2B94B' : '#7CA8E8';
      ctx.fillRect(-10.5, -7, 21 * tempRatio, 5);

      // Bottom mini-bar: Packaging Integrity (green/teal)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(-10.5, 2, 21, 5);
      ctx.fillStyle = packRatio >= 0.7 ? '#4CE0A8' : packRatio >= 0.45 ? '#F2C15A' : '#FF6B6B';
      ctx.fillRect(-10.5, 2, 21 * packRatio, 5);
    } else {
      // Little heart emblem when box is empty
      ctx.fillStyle = '#FFE3A3';
      ctx.font = 'bold 13px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♥', 0, 4);
    }
    ctx.restore();

    // Rising gentle steam wisps from delivery box when Food Temp is warm/high
    if (scooter.carryingFood && scooter.foodTemp > 38) {
      const wispCount = scooter.foodTemp >= 72 ? 4 : 2;
      const steamAlpha = Math.min(0.82, scooter.foodTemp / 115);
      for (let s = 0; s < wispCount; s++) {
        const phase = (this.time * 1.55 + s * (1 / wispCount)) % 1;
        const stx = -34 - phase * 10 + Math.sin(this.time * 5 + s * 1.7) * 4;
        const sty = bagY - 4 - phase * 26;
        ctx.fillStyle = `rgba(255, 248, 232, ${(1 - phase) * steamAlpha})`;
        ctx.beginPath();
        ctx.arc(stx, sty, 2.8 + phase * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Compact, high-contrast live percentage badge (Temp% • Bag%) floating upright right above the bag!
    if (scooter.carryingFood) {
      const tempPct = Math.round(scooter.foodTemp);
      const packPct = Math.round(scooter.packaging);
      const tempRatio = Math.max(0, Math.min(1, tempPct / 100));
      const packRatio = Math.max(0, Math.min(1, packPct / 100));

      ctx.save();
      // Clamp badge X neatly inside visible viewport so both percentages never clip on narrow phones
      const rawWorldX = sx + scooter.facing * -33;
      const clampedWorldX = Math.max(
        this.cameraX + 58,
        Math.min(this.cameraX + this.width - 58, rawWorldX)
      );
      const localBadgeX = (clampedWorldX - sx) * scooter.facing;
      ctx.translate(localBadgeX, bagY - 26);
      ctx.scale(scooter.facing, 1); // Un-mirror so text always reads crisply left-to-right!

      const pillW = 104;
      const pillH = 26;
      ctx.fillStyle = flashActive ? 'rgba(92, 24, 24, 0.94)' : 'rgba(12, 18, 38, 0.9)';
      ctx.strokeStyle = flashActive ? '#FF7B73' : 'rgba(255, 206, 118, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
      ctx.fill();
      ctx.stroke();

      // Crisp Temp% • Bag% text
      ctx.font = '800 10.5px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = tempPct >= 65 ? '#FFC06E' : '#A6C8FF';
      ctx.fillText(`🌡${tempPct}%`, -25, -3);
      ctx.fillStyle = 'rgba(255, 232, 190, 0.5)';
      ctx.fillText('•', 0, -3);
      ctx.fillStyle = packPct >= 70 ? '#7EF2C1' : packPct >= 45 ? '#FFD16B' : '#FF8A80';
      ctx.fillText(`📦${packPct}%`, 25, -3);

      // Tiny twin live bars under the percentages for instant visual scan
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(-44, 6, 40, 3.5);
      ctx.fillRect(4, 6, 40, 3.5);
      ctx.fillStyle = tempPct >= 65 ? '#FF9442' : '#7CA8E8';
      ctx.fillRect(-44, 6, 40 * tempRatio, 3.5);
      ctx.fillStyle = packPct >= 70 ? '#4CE0A8' : packPct >= 45 ? '#F2C15A' : '#FF6B6B';
      ctx.fillRect(4, 6, 40 * packRatio, 3.5);

      ctx.restore();
    }

    // Mr. Homemaker (warm mustard raincoat, personalized scarf, round helmet & Santa hat)
    const scarfWave = Math.sin(this.time * 9) * (3 + scooter.speedRatio * 5);
    ctx.strokeStyle = riderPalette.scarf;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -52);
    ctx.quadraticCurveTo(-14, -52 + scarfWave * 0.4, -22, -46 + scarfWave);
    ctx.stroke();

    // Yellow raincoat body
    ctx.fillStyle = '#F2B93B';
    ctx.beginPath();
    ctx.roundRect(-12, -56, 22, 30, 9);
    ctx.fill();

    // Arm holding handlebar
    ctx.strokeStyle = '#E0A42B';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(4, -48);
    ctx.lineTo(19, -43);
    ctx.stroke();

    // Head & cozy helmet
    ctx.fillStyle = '#E6B48F';
    ctx.beginPath();
    ctx.arc(2, -65, 10, 0, Math.PI * 2);
    ctx.fill();
    // Friendly mustache
    ctx.fillStyle = '#3B251B';
    ctx.fillRect(6, -63, 6, 2.5);
    // Warm cream helmet topped with Mr. Homemaker's festive Santa hat!
    ctx.fillStyle = '#F7EAD2';
    ctx.beginPath();
    ctx.arc(1, -67, 11.5, Math.PI * 0.95, Math.PI * 2.08);
    ctx.fill();
    // Festive Santa hat leaning slightly back with speed (reflects personalized color!)
    const hatTipX = -13 - scooter.speedRatio * 5;
    const hatTipY = -78 + Math.sin(this.time * 7) * 1.5;
    ctx.fillStyle = riderPalette.hat;
    ctx.beginPath();
    ctx.moveTo(-10, -72);
    ctx.quadraticCurveTo(2, -88, 11, -72);
    ctx.lineTo(1, -76);
    ctx.quadraticCurveTo(-5, -82, hatTipX, hatTipY);
    ctx.quadraticCurveTo(-11, -76, -10, -72);
    ctx.closePath();
    ctx.fill();
    // Fluffy white Santa trim & pom-pom
    ctx.fillStyle = '#FFF9EE';
    ctx.beginPath();
    ctx.roundRect(-11, -74, 23, 4.5, 2.5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hatTipX, hatTipY, 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Honk ring animation
    if (scooter.honkPulse > 0) {
      const r = 10 + (1 - scooter.honkPulse) * 34;
      ctx.strokeStyle = `rgba(255, 224, 148, ${scooter.honkPulse})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(34, -42, r, -0.7, 0.7);
      ctx.stroke();
    }

    ctx.restore();

    // Celebratory loud speech bubble when passing Gym Coach Noé for the first time!
    if (coachBubbleTimer > 0) {
      const fade = Math.min(1, coachBubbleTimer * 2.2);
      const bob = Math.sin(this.time * 10) * 3;
      const bx = sx;
      const by = sy - 114 + bob;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.font = '800 13.5px Nunito, sans-serif';
      const tw = ctx.measureText(coachBubbleText).width;
      const bw = Math.max(122, tw + 26);
      ctx.fillStyle = 'rgba(255, 250, 236, 0.96)';
      ctx.strokeStyle = '#48C7B2';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(bx - bw / 2, by - 16, bw, 30, 14);
      ctx.fill();
      ctx.stroke();
      // Speech tail
      ctx.fillStyle = 'rgba(255, 250, 236, 0.96)';
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 13);
      ctx.lineTo(bx + 6, by + 13);
      ctx.lineTo(bx, by + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#142A3A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(coachBubbleText, bx, by - 1);
      ctx.restore();
    }
  }

  _drawParticlesAndTexts(ctx) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      if (p.type === 'drop') {
        ctx.fillStyle = `rgba(182, 218, 255, ${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'spray') {
        ctx.fillStyle = `rgba(195, 220, 248, ${alpha * 0.42})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'heart') {
        ctx.fillStyle = `rgba(255, 115, 132, ${alpha})`;
        ctx.font = `bold ${Math.round(p.size + 6)}px Nunito, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('♥', p.x, p.y);
      }
    }

    for (const ft of this.floatingTexts) {
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 15px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(10, 14, 28, 0.75)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  _drawRain(ctx, rainIntensity) {
    const clamped = Math.max(0.16, rainIntensity);
    const activeCount = Math.min(this.rainDrops.length, Math.floor(this.rainDrops.length * Math.min(1.5, clamped)));
    ctx.strokeStyle = `rgba(196, 218, 255, ${Math.min(0.36, 0.14 + clamped * 0.13)})`;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const d = this.rainDrops[i];
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 4.5 * d.depth * clamped, d.y + d.len * d.depth);
    }
    ctx.lineWidth = clamped > 1.35 ? 1.55 : 1.25;
    ctx.stroke();

    // Subtle heavy rain mist veil during intense Order 3-4 downpours
    if (clamped > 1.25) {
      ctx.fillStyle = `rgba(18, 28, 56, ${(clamped - 1.25) * 0.16})`;
      ctx.fillRect(0, 0, this.width, VIRTUAL_HEIGHT);
    }
  }
}
