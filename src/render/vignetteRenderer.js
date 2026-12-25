import { RIDER_COLORS } from '../data/personalize.js';

export class VignetteRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
  }

  render(dt, scene) {
    this.time += dt;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!scene) return;

    switch (scene.type) {
      case 'chef':
        this._drawChefScene(ctx, w, h, scene);
        break;
      case 'puppy':
        this._drawPuppyScene(ctx, w, h, scene);
        break;
      case 'gym':
        this._drawGymScene(ctx, w, h, scene);
        break;
      case 'oranges':
        this._drawOrangesScene(ctx, w, h, scene);
        break;
      case 'guitarist':
        this._drawGuitaristScene(ctx, w, h, scene);
        break;
      case 'lantern':
        this._drawLanternScene(ctx, w, h, scene);
        break;
      case 'delivery':
        this._drawDeliveryScene(ctx, w, h, scene);
        break;
      case 'serenade':
        this._drawSerenadeScene(ctx, w, h, scene);
        break;
      case 'dinner':
        this._drawDinnerScene(ctx, w, h, scene);
        break;
      case 'police_coffee':
        this._drawPoliceCoffeeScene(ctx, w, h, scene);
        break;
      case 'homecoming':
        this._drawHomecomingScene(ctx, w, h, scene);
        break;
      default:
        this._drawDeliveryScene(ctx, w, h, scene);
    }
  }

  _drawNightBackdrop(ctx, w, h, warmth = 0.25) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0C142B');
    g.addColorStop(1, '#1B2748');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, w * 0.52);
    glow.addColorStop(0, `rgba(255, 198, 102, ${warmth})`);
    glow.addColorStop(1, 'rgba(255, 198, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  _drawRainOverlay(ctx, w, h, count = 48, alpha = 0.25) {
    ctx.strokeStyle = `rgba(195, 220, 255, ${alpha})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const rx = ((i * 89 + this.time * -75) % (w + 60) + (w + 60)) % (w + 60) - 30;
      const ry = ((i * 53 + this.time * 360) % (h + 40));
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 16);
    }
    ctx.stroke();
  }

  _drawChefScene(ctx, w, h, scene) {
    // Cozy warm terracotta kitchen interior framed by rainy night arch
    this._drawNightBackdrop(ctx, w, h, 0.38);

    // Kitchen wall & golden light
    ctx.fillStyle = '#3C1F1B';
    ctx.fillRect(65, 20, w - 130, h - 40);
    const kGlow = ctx.createRadialGradient(w * 0.5, h * 0.42, 16, w * 0.5, h * 0.42, 300);
    kGlow.addColorStop(0, 'rgba(255, 214, 126, 0.55)');
    kGlow.addColorStop(1, 'rgba(255, 162, 72, 0)');
    ctx.fillStyle = kGlow;
    ctx.fillRect(65, 20, w - 130, h - 40);

    // Hanging copper pots
    for (let i = 0; i < 4; i++) {
      const px = 175 + i * 135;
      ctx.strokeStyle = '#754634';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, 20);
      ctx.lineTo(px, 68);
      ctx.stroke();
      ctx.fillStyle = '#C97040';
      ctx.beginPath();
      ctx.arc(px, 82, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 232, 178, 0.4)';
      ctx.beginPath();
      ctx.arc(px - 6, 77, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cozy vintage Don Martín's Tacos illuminated marquee emblem on the back kitchen wall
    ctx.save();
    ctx.translate(w * 0.5, 64);
    ctx.fillStyle = '#FFFDF4';
    ctx.strokeStyle = '#162852';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-74, -30, 148, 60, 14);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#D99B2B';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-69, -25, 138, 50, 10);
    ctx.stroke();
    ctx.fillStyle = '#F2B944';
    ctx.beginPath();
    ctx.arc(0, -14, 7, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#162852';
    ctx.font = '900 13px Fraunces, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText("DON MARTÍN'S", 0, 4);
    ctx.fillStyle = '#A8482F';
    ctx.font = '800 7px Nunito, sans-serif';
    ctx.fillText('• TACOS • MARTÍN & DIANA •', 0, 18);
    ctx.restore();

    // Martín (left) & Diana (right) welcoming Mr. Homemaker at Don Martín's Tacos!
    // Martín
    const mx = w * 0.3;
    const cy = 176;
    ctx.fillStyle = '#FFF4DF';
    ctx.beginPath();
    ctx.roundRect(mx - 40, cy + 16, 80, 92, 22);
    ctx.fill();
    ctx.fillStyle = '#C94436';
    ctx.beginPath();
    ctx.moveTo(mx - 20, cy + 20);
    ctx.lineTo(mx + 20, cy + 20);
    ctx.lineTo(mx, cy + 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#E0A880';
    ctx.beginPath();
    ctx.arc(mx, cy - 8, 27, 0, Math.PI * 2);
    ctx.fill();
    // Martín's warm mustache & cheerful eyes
    ctx.fillStyle = '#3B241A';
    ctx.beginPath();
    ctx.ellipse(mx - 9, cy + 2, 11, 4.5, -0.15, 0, Math.PI * 2);
    ctx.ellipse(mx + 9, cy + 2, 11, 4.5, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2B1912';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(mx - 10, cy - 12, 4.5, Math.PI, 0);
    ctx.arc(mx + 10, cy - 12, 4.5, Math.PI, 0);
    ctx.stroke();
    // Chef toque hat
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.roundRect(mx - 24, cy - 54, 48, 24, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx - 12, cy - 54, 14, 0, Math.PI * 2);
    ctx.arc(mx, cy - 59, 16, 0, Math.PI * 2);
    ctx.arc(mx + 12, cy - 54, 14, 0, Math.PI * 2);
    ctx.fill();

    // Diana alongside Martín in the Don Martín's Tacos kitchen
    const qx = w * 0.48;
    ctx.fillStyle = '#D94B58';
    ctx.beginPath();
    ctx.roundRect(qx - 36, cy + 20, 72, 88, 22);
    ctx.fill();
    ctx.fillStyle = '#FFF6E6';
    ctx.fillRect(qx - 24, cy + 36, 48, 72); // crisp kitchen apron
    // Diana's hair bun & crimson holiday ribbon
    ctx.fillStyle = '#36211B';
    ctx.beginPath();
    ctx.arc(qx + 24, cy - 18, 12, 0, Math.PI * 2);
    ctx.arc(qx, cy - 10, 29, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    ctx.fillStyle = '#E84855';
    ctx.beginPath();
    ctx.arc(qx + 18, cy - 26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E5B18C';
    ctx.beginPath();
    ctx.arc(qx, cy - 4, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3B2017';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(qx - 9, cy - 8, 4.2, Math.PI, 0);
    ctx.arc(qx + 9, cy - 8, 4.2, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(qx, cy + 1, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Wooden counter & steaming Don Martín's Tacos meal
    ctx.fillStyle = '#733D28';
    ctx.fillRect(50, h - 74, w - 100, 74);
    ctx.fillStyle = '#96563A';
    ctx.fillRect(50, h - 74, w - 100, 12);

    // Hot food parcel on counter
    const fx = w * 0.69;
    const fy = h - 108;
    ctx.fillStyle = '#F6DFB3';
    ctx.strokeStyle = '#C94E3B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(fx - 44, fy, 88, 38, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C94E3B';
    ctx.font = '800 13px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT & FRESH', fx, fy + 24);

    // Rising aromatic steam
    for (let s = 0; s < 4; s++) {
      const p = (this.time * 0.8 + s * 0.25) % 1;
      const sx = fx - 24 + s * 16 + Math.sin(this.time * 3 + s) * 8;
      const sy = fy - 8 - p * 68;
      ctx.fillStyle = `rgba(255, 248, 232, ${(1 - p) * 0.55})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 7 + p * 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rain framing edges
    this._drawRainOverlay(ctx, 68, h, 14, 0.35);
    ctx.save();
    ctx.translate(w - 68, 0);
    this._drawRainOverlay(ctx, 68, h, 14, 0.35);
    ctx.restore();

    if (scene.dishName) {
      ctx.fillStyle = 'rgba(255, 224, 158, 0.9)';
      ctx.font = 'italic 600 15px Fraunces, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(scene.dishName, fx, h - 32);
    }
  }

  _drawPuppyScene(ctx, w, h, scene) {
    this._drawNightBackdrop(ctx, w, h, scene.helped ? 0.42 : 0.22);
    // Cobblestone floor & terracotta awning shadow
    ctx.fillStyle = '#202840';
    ctx.fillRect(0, h - 80, w, 80);
    ctx.fillStyle = '#6E322A';
    ctx.fillRect(0, 0, w, 46);

    const cx = w * 0.5;
    const cy = h - 102;
    const shiver = scene.helped ? 0 : Math.sin(this.time * 26) * 2.5;

    if (scene.helped) {
      // Cozy mustard dry towel nest
      ctx.fillStyle = '#F2BC46';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 28, 86, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Canelita body & adorable face
    ctx.fillStyle = '#C97B4B';
    ctx.beginPath();
    ctx.ellipse(cx + shiver, cy + 8, 46, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 28 + shiver, cy - 22, 28, 0, Math.PI * 2);
    ctx.fill();
    // Floppy ears
    ctx.fillStyle = '#8B4A28';
    ctx.beginPath();
    ctx.ellipse(cx + 6 + shiver, cy - 22, 11, 20, 0.35, 0, Math.PI * 2);
    ctx.ellipse(cx + 49 + shiver, cy - 19, 10, 18, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eyes & nose
    ctx.fillStyle = '#1E1512';
    ctx.beginPath();
    ctx.arc(cx + 22 + shiver, cy - 25, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 39 + shiver, cy - 25, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 31 + shiver, cy - 14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(cx + 23.5 + shiver, cy - 26.5, 1.5, 0, Math.PI * 2);
    ctx.arc(cx + 40.5 + shiver, cy - 26.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    if (scene.helped) {
      for (let i = 0; i < 4; i++) {
        const hy = cy - 66 - ((this.time * 24 + i * 26) % 60);
        ctx.fillStyle = '#FF7B89';
        ctx.font = 'bold 20px Nunito, sans-serif';
        ctx.fillText('♥', cx - 30 + i * 32, hy);
      }
    } else {
      this._drawRainOverlay(ctx, w, h, 60, 0.32);
    }
  }

  _drawGymScene(ctx, w, h, scene) {
    // Cozy midnight entrance of Gym Coach Noé with warm illuminated fitness glass & fairy lights
    this._drawNightBackdrop(ctx, w, h, scene.helped ? 0.44 : 0.28);

    // Warm Gym Coach Noé building & glowing window interior
    ctx.fillStyle = '#1E3347';
    ctx.fillRect(70, 22, w - 140, h - 76);
    const gGlow = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, 260);
    gGlow.addColorStop(0, 'rgba(255, 224, 148, 0.52)');
    gGlow.addColorStop(0.6, 'rgba(100, 226, 207, 0.24)');
    gGlow.addColorStop(1, 'rgba(30, 51, 71, 0)');
    ctx.fillStyle = gGlow;
    ctx.fillRect(92, 84, w - 184, h - 148);

    // Sleek glowing GYM COACH NOÉ sign
    ctx.fillStyle = '#102236';
    ctx.strokeStyle = '#6CE6D2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 150, 32, 300, 42, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E8FFFB';
    ctx.font = '800 20px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏋️ GYM COACH NOÉ', w * 0.5, 60);

    // Silhouette dumbbells & barbell rack inside window
    ctx.fillStyle = 'rgba(22, 34, 52, 0.65)';
    ctx.fillRect(145, 130, 8, 108);
    ctx.fillRect(225, 130, 8, 108);
    ctx.fillRect(130, 164, 118, 7);
    ctx.fillRect(128, 148, 12, 38);
    ctx.fillRect(238, 148, 12, 38);

    // Late-night Gym Member warming up outside
    const px = w * 0.54;
    ctx.fillStyle = scene.helped ? '#48C7B2' : '#3C5E78';
    ctx.beginPath();
    ctx.roundRect(px - 36, 152, 72, 120, 24);
    ctx.fill();
    ctx.fillStyle = '#E6B48F';
    ctx.beginPath();
    ctx.arc(px, 122, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#332018';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, 126, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Steaming thermos & cozy towel once helped
    if (scene.helped) {
      ctx.fillStyle = '#FFBE55';
      ctx.beginPath();
      ctx.roundRect(px + 34, 174, 24, 34, 7);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const hy = 132 - ((this.time * 24 + i * 26) % 72);
        ctx.fillStyle = '#FF7B89';
        ctx.font = 'bold 20px Nunito, sans-serif';
        ctx.fillText('♥', px - 28 + i * 28, hy);
      }
    }

    this._drawRainOverlay(ctx, w, h, 38, 0.24);
  }

  _drawOrangesScene(ctx, w, h, scene) {
    this._drawNightBackdrop(ctx, w, h, 0.34);
    ctx.fillStyle = '#1F263D';
    ctx.fillRect(0, h - 78, w, 78);

    // Streetlamp glow beam from left
    const cone = ctx.createRadialGradient(w * 0.25, 30, 12, w * 0.45, h * 0.65, 330);
    cone.addColorStop(0, 'rgba(255, 206, 110, 0.45)');
    cone.addColorStop(1, 'rgba(255, 206, 110, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, w, h);

    // Neighbor Alma
    const ex = w * 0.44;
    const ey = h - 142;
    ctx.fillStyle = scene.helped ? '#F2BE4B' : '#6A5B7B';
    ctx.beginPath();
    ctx.roundRect(ex - 36, ey, 72, 92, 26);
    ctx.fill();
    ctx.fillStyle = '#E4B18D';
    ctx.beginPath();
    ctx.arc(ex, ey - 22, 24, 0, Math.PI * 2);
    ctx.fill();
    // Silver hair bun
    ctx.fillStyle = '#E8E3D9';
    ctx.beginPath();
    ctx.arc(ex - 20, ey - 32, 12, 0, Math.PI * 2);
    ctx.fill();

    // Basket & bright oranges
    const bx = w * 0.64;
    ctx.fillStyle = '#A86E3E';
    ctx.beginPath();
    ctx.roundRect(bx - 42, h - 110, 84, 42, 12);
    ctx.fill();

    const positions = scene.helped
      ? [[bx - 18, h - 114], [bx, h - 118], [bx + 18, h - 114], [bx - 8, h - 106], [bx + 10, h - 106]]
      : [[180, h - 52], [250, h - 42], [430, h - 46], [540, h - 55], [610, h - 42]];

    for (const [ox, oy] of positions) {
      ctx.fillStyle = '#F78A28';
      ctx.beginPath();
      ctx.arc(ox, oy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 232, 165, 0.5)';
      ctx.beginPath();
      ctx.arc(ox - 4, oy - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    this._drawRainOverlay(ctx, w, h, 42, 0.25);
  }

  _drawGuitaristScene(ctx, w, h, scene) {
    this._drawNightBackdrop(ctx, w, h, scene.helped ? 0.42 : 0.24);
    // Plaza archway
    ctx.strokeStyle = '#6B4236';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(w * 0.5, h + 10, 290, Math.PI, 0);
    ctx.stroke();

    // Awning tarp overhead (flapping if not helped, taut if helped)
    const flap = scene.helped ? 0 : Math.sin(this.time * 8) * 14;
    ctx.fillStyle = '#B84A39';
    ctx.beginPath();
    ctx.moveTo(110, 26);
    ctx.lineTo(w - 110, 26);
    ctx.lineTo(w - 135, 76 + flap);
    ctx.lineTo(135, 76);
    ctx.closePath();
    ctx.fill();

    // Mateo & warm cedar guitar
    const gx = w * 0.48;
    const gy = 186;
    ctx.fillStyle = '#3B4F6B';
    ctx.beginPath();
    ctx.roundRect(gx - 42, gy, 84, 110, 24);
    ctx.fill();
    ctx.fillStyle = '#DDA983';
    ctx.beginPath();
    ctx.arc(gx, gy - 24, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#36231B';
    ctx.fillRect(gx - 38, gy - 44, 76, 8);
    ctx.beginPath();
    ctx.roundRect(gx - 22, gy - 66, 44, 24, 8);
    ctx.fill();

    // Acoustic guitar
    ctx.save();
    ctx.translate(gx + 16, gy + 52);
    ctx.rotate(-0.28);
    ctx.fillStyle = '#C47438';
    ctx.beginPath();
    ctx.ellipse(-18, 0, 32, 24, 0, 0, Math.PI * 2);
    ctx.ellipse(16, 0, 24, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2E1A12';
    ctx.beginPath();
    ctx.arc(4, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6B3D22';
    ctx.fillRect(36, -5, 72, 10);
    ctx.restore();

    if (scene.helped) {
      const notes = ['♪', '♫', '♥', '♪'];
      notes.forEach((n, i) => {
        const ny = 155 - ((this.time * 28 + i * 32) % 85);
        ctx.fillStyle = n === '♥' ? '#FF7D8C' : '#FFE099';
        ctx.font = 'bold 22px Nunito, sans-serif';
        ctx.fillText(n, gx + 75 + i * 34, ny);
      });
    }
    this._drawRainOverlay(ctx, w, h, 34, 0.24);
  }

  _drawLanternScene(ctx, w, h, scene) {
    this._drawNightBackdrop(ctx, w, h, scene.helped ? 0.52 : 0.22);
    const lx = w * 0.5;
    const ly = scene.helped ? 132 : 232;

    if (scene.helped) {
      ctx.strokeStyle = 'rgba(255, 224, 165, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 60);
      ctx.quadraticCurveTo(lx, 96, w, 60);
      ctx.stroke();
    }

    const glow = ctx.createRadialGradient(lx, ly, 12, lx, ly, scene.helped ? 210 : 95);
    glow.addColorStop(0, 'rgba(255, 206, 98, 0.8)');
    glow.addColorStop(1, 'rgba(255, 178, 66, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, scene.helped ? 210 : 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFAE42';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 42, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#A6412A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 20, 50, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FFF5CC';
    ctx.beginPath();
    ctx.arc(lx, ly, 14, 0, Math.PI * 2);
    ctx.fill();

    this._drawRainOverlay(ctx, w, h, 42, 0.22);
  }

  _drawDeliveryScene(ctx, w, h, scene) {
    this._drawNightBackdrop(ctx, w, h, 0.42);

    // Open warm doorway on right
    ctx.fillStyle = '#FFE29E';
    ctx.beginPath();
    ctx.roundRect(w * 0.52, 34, 210, h - 34, [90, 90, 0, 0]);
    ctx.fill();

    // Mr. Homemaker on left handing over hot food (wearing cozy Santa hat!)
    const mx = w * 0.34;
    ctx.fillStyle = '#F2B93B';
    ctx.beginPath();
    ctx.roundRect(mx - 36, 152, 72, 130, 24);
    ctx.fill();
    ctx.fillStyle = '#E6B48F';
    ctx.beginPath();
    ctx.arc(mx, 122, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F7EAD2';
    ctx.beginPath();
    ctx.arc(mx, 114, 28, Math.PI, 0);
    ctx.fill();
    // Cozy Santa hat on Mr. Homemaker (reflects personalized scarf/hat color!)
    const riderPalette = RIDER_COLORS[scene.riderColor] || RIDER_COLORS.red;
    ctx.fillStyle = riderPalette.hat;
    ctx.beginPath();
    ctx.moveTo(mx - 24, 102);
    ctx.quadraticCurveTo(mx - 4, 62, mx + 24, 102);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFF9EE';
    ctx.beginPath();
    ctx.roundRect(mx - 28, 96, 56, 10, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx - 26, 86, 7, 0, Math.PI * 2);
    ctx.fill();

    // Smiling customer in doorway
    const cx = w * 0.65;
    ctx.fillStyle = '#6A4154';
    ctx.beginPath();
    ctx.roundRect(cx - 34, 154, 68, 130, 24);
    ctx.fill();
    ctx.fillStyle = '#E2AF8A';
    ctx.beginPath();
    ctx.arc(cx, 124, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#332018';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, 128, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Warm food box passed between them
    ctx.fillStyle = '#F6DFB3';
    ctx.strokeStyle = '#C94E3B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(w * 0.46, 178, 74, 34, 8);
    ctx.fill();
    ctx.stroke();

    // Isaac's lively puppy Barto sniffing the warm delivery bag & wagging his tail!
    if (scene.hasBarto) {
      const bx = w * 0.51;
      const petted = Boolean(scene.bartoPetted);
      const bounce = petted ? Math.abs(Math.sin(this.time * 11)) * 12 : Math.abs(Math.sin(this.time * 5.5)) * 4;
      const by = h - 42 - bounce;
      const wag = Math.sin(this.time * (petted ? 26 : 16)) * 11;

      // Wagging tail
      ctx.strokeStyle = '#DF9550';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx + 22, by - 4);
      ctx.lineTo(bx + 38, by - 22 + wag * 0.55);
      ctx.stroke();

      // Puppy body & cream belly patch
      ctx.fillStyle = '#DF9550';
      ctx.beginPath();
      ctx.ellipse(bx, by, 28, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF0D4';
      ctx.beginPath();
      ctx.ellipse(bx - 6, by + 3, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Festive red-and-white striped holiday scarf on Puppy Barto!
      ctx.fillStyle = '#D93848';
      ctx.beginPath();
      ctx.roundRect(bx - 25, by - 12, 22, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#FFF4DF';
      ctx.fillRect(bx - 18, by - 12, 5, 9);
      ctx.fillStyle = '#D93848';
      ctx.beginPath();
      ctx.moveTo(bx - 9, by - 4);
      ctx.lineTo(bx + 2, by + 10);
      ctx.lineTo(bx - 6, by + 12);
      ctx.closePath();
      ctx.fill();

      // Head tilted eagerly up sniffing the warm bag
      ctx.fillStyle = '#DF9550';
      ctx.beginPath();
      ctx.arc(bx - 18, by - 22, 17, 0, Math.PI * 2);
      ctx.fill();
      // Floppy ear
      ctx.fillStyle = '#9C5728';
      ctx.beginPath();
      ctx.ellipse(bx - 6, by - 20, 7, 13, -0.35, 0, Math.PI * 2);
      ctx.fill();
      // Bright eyes & wet nose
      ctx.fillStyle = '#1E1410';
      ctx.beginPath();
      ctx.arc(bx - 24, by - 25, 3, 0, Math.PI * 2);
      ctx.arc(bx - 33, by - 20, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(bx - 25, by - 26, 1.1, 0, Math.PI * 2);
      ctx.fill();

      if (petted) {
        ctx.fillStyle = 'rgba(20, 26, 48, 0.88)';
        ctx.strokeStyle = '#FFBE55';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx - 64, by - 66, 108, 24, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFE8B0';
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🐾 Woof! +1 ♥', bx - 10, by - 49);
      }
    }

    // Floating hearts
    for (let i = 0; i < 4; i++) {
      const hy = 135 - ((this.time * 24 + i * 28) % 80);
      ctx.fillStyle = '#FF7688';
      ctx.font = 'bold 20px Nunito, sans-serif';
      ctx.fillText('♥', w * 0.46 + i * 26, hy);
    }

    this._drawRainOverlay(ctx, w * 0.48, h, 26, 0.25);
  }

  _drawSerenadeScene(ctx, w, h, scene) {
    // Balcony above, Mr. Homemaker humming below, lantern rhythm lane across lower-mid
    this._drawNightBackdrop(ctx, w, h, 0.35);

    // Warm balcony window (Alejandra smiling above)
    ctx.fillStyle = '#2B4B63';
    ctx.fillRect(0, 0, w, 172);
    ctx.fillStyle = '#FFE2A1';
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 64, 18, 128, 122, [58, 58, 0, 0]);
    ctx.fill();

    // Alejandra leaning happily
    const sway = Math.sin(this.time * 2.8) * 3;
    ctx.fillStyle = '#4B3252';
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 24 + sway, 84, 48, 56, 16);
    ctx.fill();
    ctx.fillStyle = '#E5B490';
    ctx.beginPath();
    ctx.arc(w * 0.5 + sway, 68, 18, 0, Math.PI * 2);
    ctx.fill();

    // Wrought-iron balcony bars
    ctx.strokeStyle = '#181C2E';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(w * 0.5 - 112, 114, 224, 38);
    for (let x = -96; x <= 96; x += 24) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + x, 114);
      ctx.lineTo(w * 0.5 + x, 152);
      ctx.stroke();
    }

    // Glowing Rhythm Track Stave
    const trackY = 205;
    const hitX = 158;
    ctx.fillStyle = 'rgba(12, 18, 36, 0.72)';
    ctx.beginPath();
    ctx.roundRect(42, trackY - 36, w - 84, 72, 36);
    ctx.fill();

    // Musical stave lines
    ctx.strokeStyle = 'rgba(255, 217, 147, 0.28)';
    ctx.lineWidth = 1.5;
    [-14, 0, 14].forEach((dy) => {
      ctx.beginPath();
      ctx.moveTo(76, trackY + dy);
      ctx.lineTo(w - 76, trackY + dy);
      ctx.stroke();
    });

    // Golden target strum ring
    const ringPulse = scene.ringPulse || 0;
    const ringRadius = 24 + ringPulse * 9;
    ctx.strokeStyle = ringPulse > 0.1 ? '#FFF2B8' : '#FFBE55';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(hitX, trackY, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 190, 85, ${0.18 + ringPulse * 0.32})`;
    ctx.beginPath();
    ctx.arc(hitX, trackY, ringRadius - 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFE4A8';
    ctx.font = '800 16px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪', hitX, trackY + 6);

    // Drifting lantern-notes
    const songTime = scene.songTime || 0;
    const speed = 235; // px per second
    const notes = scene.notes || [];
    for (const n of notes) {
      if (n.hit) continue;
      const nx = hitX + (n.time - songTime) * speed;
      if (nx < 55 || nx > w - 55) continue;

      const glow = ctx.createRadialGradient(nx, trackY, 4, nx, trackY, 28);
      glow.addColorStop(0, n.missed ? 'rgba(180, 190, 210, 0.3)' : 'rgba(255, 206, 102, 0.7)');
      glow.addColorStop(1, 'rgba(255, 190, 85, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(nx, trackY, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = n.missed ? '#6D768F' : '#FFB94E';
      ctx.beginPath();
      ctx.arc(nx, trackY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2A160B';
      ctx.font = '800 13px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♪', nx, trackY + 5);
    }

    // Sparkles & feedback text on hit
    if (scene.feedback && scene.feedbackTimer > 0) {
      ctx.fillStyle = '#FFE6A8';
      ctx.font = '800 18px Fraunces, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(scene.feedback, hitX, trackY - 44 - (1 - scene.feedbackTimer) * 14);
    }

    // Floating balcony hearts based on hits
    const hits = scene.hits || 0;
    for (let i = 0; i < Math.min(hits, 6); i++) {
      const hx = w * 0.5 - 80 + i * 32;
      const hy = 95 - ((this.time * 20 + i * 19) % 55);
      ctx.fillStyle = '#FF7688';
      ctx.font = 'bold 17px Nunito, sans-serif';
      ctx.fillText('♥', hx, hy);
    }

    this._drawRainOverlay(ctx, w, 165, 36, 0.22);
  }

  _drawDinnerScene(ctx, w, h, scene) {
    // Cozy candlelit kitchen interior with rainy window in back
    ctx.fillStyle = '#2A1A1A';
    ctx.fillRect(0, 0, w, h);

    // Rainy night window behind the table
    const wx = w * 0.5 - 115;
    const wy = 24;
    ctx.fillStyle = '#121D3B';
    ctx.fillRect(wx, wy, 230, 128);
    // Distant streetlamp outside window
    const lamp = ctx.createRadialGradient(wx + 172, wy + 54, 6, wx + 172, wy + 54, 65);
    lamp.addColorStop(0, 'rgba(255, 206, 108, 0.72)');
    lamp.addColorStop(1, 'rgba(255, 206, 108, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(wx, wy, 230, 128);
    // Raindrops on glass
    ctx.strokeStyle = 'rgba(200, 224, 255, 0.35)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 16; i++) {
      const rx = wx + 15 + ((i * 31) % 200);
      const ry = wy + ((i * 23 + this.time * 42) % 116);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 2, ry + 10);
      ctx.stroke();
    }
    // Window wooden cross frame
    ctx.strokeStyle = '#5D3525';
    ctx.lineWidth = 8;
    ctx.strokeRect(wx, wy, 230, 128);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, wy);
    ctx.lineTo(w * 0.5, wy + 128);
    ctx.moveTo(wx, wy + 64);
    ctx.lineTo(wx + 230, wy + 64);
    ctx.stroke();

    // Warm candlelight glow
    const flicker = 0.92 + Math.sin(this.time * 9) * 0.08;
    const candleGlow = ctx.createRadialGradient(w * 0.5, 198, 12, w * 0.5, 198, 280);
    candleGlow.addColorStop(0, `rgba(255, 198, 98, ${0.44 * flicker})`);
    candleGlow.addColorStop(1, 'rgba(255, 160, 62, 0)');
    ctx.fillStyle = candleGlow;
    ctx.fillRect(0, 0, w, h);

    // Lucía at her cozy residence (left) & Mr. Homemaker (right)
    const ax = w * 0.25;
    ctx.fillStyle = '#7D3B4D'; // Cozy warm wine-colored holiday knit sweater
    ctx.beginPath();
    ctx.roundRect(ax - 40, 164, 80, 95, 24);
    ctx.fill();
    ctx.fillStyle = '#2B1B1A';
    ctx.beginPath();
    ctx.arc(ax - 24, 128, 13, 0, Math.PI * 2);
    ctx.arc(ax, 126, 28, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    ctx.fillStyle = '#E4B18C';
    ctx.beginPath();
    ctx.arc(ax, 134, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3B2218';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ax, 139, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Mr. Homemaker seated warmly (raincoat unzipped)
    const mx = w * 0.75;
    ctx.fillStyle = '#EAB139';
    ctx.beginPath();
    ctx.roundRect(mx - 40, 164, 80, 95, 24);
    ctx.fill();
    ctx.fillStyle = '#E5B48E';
    ctx.beginPath();
    ctx.arc(mx, 134, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3B251B';
    ctx.fillRect(mx - 10, 142, 20, 4);

    // Rustic dinner table
    ctx.fillStyle = '#6B3926';
    ctx.fillRect(40, 224, w - 80, 110);
    ctx.fillStyle = '#894D33';
    ctx.fillRect(40, 224, w - 80, 14);

    // Flickering candle in center
    ctx.fillStyle = '#FFF3D4';
    ctx.fillRect(w * 0.5 - 6, 186, 12, 38);
    ctx.fillStyle = '#FFD36B';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, 178, 6 * flicker, 11 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hand-painted bowl of Pozole Rojo (broth level drops as dinner progresses!)
    const bx = w * 0.37;
    const by = 224;
    ctx.fillStyle = '#D97B4A';
    ctx.beginPath();
    ctx.arc(bx, by - 4, 34, 0, Math.PI);
    ctx.fill();
    const fullness = Math.max(0, Math.min(1, scene.bowlFullness ?? 1));
    if (fullness > 0.05) {
      ctx.fillStyle = '#B8362B';
      ctx.beginPath();
      ctx.ellipse(bx, by - 5, 30 * (0.65 + 0.35 * fullness), 9 * fullness, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rising steam
      const sp = (this.time * 0.9) % 1;
      ctx.fillStyle = `rgba(255, 246, 230, ${(1 - sp) * 0.5 * fullness})`;
      ctx.beginPath();
      ctx.arc(bx + Math.sin(this.time * 3) * 6, by - 18 - sp * 35, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two clay mugs of café de olla
    [w * 0.58, w * 0.65].forEach((cx) => {
      ctx.fillStyle = '#A84E32';
      ctx.beginPath();
      ctx.roundRect(cx - 10, 204, 20, 22, 5);
      ctx.fill();
    });
  }

  _drawPoliceCoffeeScene(ctx, w, h, scene) {
    // Cozy midnight patrol coffee check-in beside Officer Carolina's municipal van
    this._drawNightBackdrop(ctx, w, h, 0.34);

    const redPhase = Math.sin(this.time * 6) > 0;
    const pGlow = ctx.createRadialGradient(w * 0.68, 48, 10, w * 0.68, 48, 190);
    pGlow.addColorStop(0, redPhase ? 'rgba(255, 96, 114, 0.36)' : 'rgba(92, 174, 255, 0.36)');
    pGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pGlow;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#203354';
    ctx.beginPath();
    ctx.roundRect(w * 0.44, 62, 330, 240, [24, 0, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#ECE4D2';
    ctx.fillRect(w * 0.44, 62, 330, 105);
    ctx.fillStyle = '#E6B34B';
    ctx.fillRect(w * 0.44, 166, 330, 10);

    ctx.fillStyle = '#2E3D5C';
    ctx.beginPath();
    ctx.roundRect(w * 0.49, 82, 162, 82, 14);
    ctx.fill();
    const cabWarmth = ctx.createRadialGradient(w * 0.6, 128, 8, w * 0.6, 128, 95);
    cabWarmth.addColorStop(0, 'rgba(255, 214, 128, 0.55)');
    cabWarmth.addColorStop(1, 'rgba(255, 214, 128, 0)');
    ctx.fillStyle = cabWarmth;
    ctx.fillRect(w * 0.49, 82, 162, 82);

    // Officer Carolina smiling warmly from the municipal patrol van window
    const vx = w * 0.6;
    ctx.fillStyle = '#1E3254';
    ctx.beginPath();
    ctx.roundRect(vx - 34, 134, 68, 52, 16);
    ctx.fill();
    ctx.fillStyle = '#2B1B1A';
    ctx.beginPath();
    ctx.arc(vx + 22, 118, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E4B18C';
    ctx.beginPath();
    ctx.arc(vx, 116, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3B2218';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(vx, 120, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#16243E';
    ctx.beginPath();
    ctx.roundRect(vx - 26, 86, 52, 16, 6);
    ctx.fill();
    ctx.fillRect(vx - 30, 99, 60, 5);
    ctx.fillStyle = '#FFCA60';
    ctx.beginPath();
    ctx.arc(vx, 93, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Mr. Homemaker on left holding a steaming mug
    const mx = w * 0.27;
    ctx.fillStyle = '#F2B93B';
    ctx.beginPath();
    ctx.roundRect(mx - 36, 152, 72, 136, 24);
    ctx.fill();
    ctx.fillStyle = '#E6B48F';
    ctx.beginPath();
    ctx.arc(mx, 122, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F7EAD2';
    ctx.beginPath();
    ctx.arc(mx, 114, 27, Math.PI, 0);
    ctx.fill();

    [w * 0.41, w * 0.47].forEach((cx, i) => {
      const cy = 186 + Math.sin(this.time * 3 + i) * 2;
      ctx.fillStyle = i === 0 ? '#C95A3A' : '#ECE4D2';
      ctx.beginPath();
      ctx.roundRect(cx - 12, cy, 24, 28, 6);
      ctx.fill();
      const sp = (this.time * 0.85 + i * 0.4) % 1;
      ctx.fillStyle = `rgba(255, 246, 229, ${(1 - sp) * 0.65})`;
      ctx.beginPath();
      ctx.arc(cx, cy - 8 - sp * 32, 5 + sp * 5, 0, Math.PI * 2);
      ctx.fill();
    });

    if (scene.shared) {
      for (let i = 0; i < 4; i++) {
        const hy = 150 - ((this.time * 24 + i * 26) % 75);
        ctx.fillStyle = '#FF7B89';
        ctx.font = 'bold 20px Nunito, sans-serif';
        ctx.fillText('♥', w * 0.39 + i * 24, hy);
      }
    }

    this._drawRainOverlay(ctx, w * 0.45, h, 26, 0.24);
  }

  _drawFeastCenterpiece(ctx, w, h, tableY, mealId = 'tamales', mealCaption = '') {
    if (mealId === 'butter-chicken') {
      // Gleaming Copper Handi Bowl of Rich Butter Chicken + Special Garlic & Butter Naan Platter
      const bcX = w * 0.42;
      const bcY = tableY + 26;
      const copperGrad = ctx.createLinearGradient(bcX - 48, bcY - 12, bcX + 48, bcY + 22);
      copperGrad.addColorStop(0, '#9E4D2B');
      copperGrad.addColorStop(0.5, '#DC814C');
      copperGrad.addColorStop(1, '#8C3F22');
      ctx.fillStyle = copperGrad;
      ctx.beginPath();
      ctx.ellipse(bcX, bcY + 12, 46, 22, 0, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#F6C78E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(bcX, bcY + 2, 47, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#DF6528';
      ctx.beginPath();
      ctx.ellipse(bcX, bcY + 2, 43, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF5DF';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bcX, bcY + 2, 14, 0.2, Math.PI * 1.4);
      ctx.stroke();
      ctx.fillStyle = '#3DA35D';
      [[-14, 1], [12, 3], [2, -2], [-4, 5]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(bcX + dx, bcY + dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      for (let s = 0; s < 4; s++) {
        const sp = (this.time * 0.72 + s * 0.25) % 1;
        ctx.fillStyle = `rgba(255, 248, 232, ${(1 - sp) * 0.52})`;
        ctx.beginPath();
        ctx.arc(bcX - 18 + s * 12 + Math.sin(this.time * 2.8 + s) * 7, bcY - 12 - sp * 46, 5 + sp * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      const naanX = w * 0.59;
      const naanY = tableY + 24;
      ctx.fillStyle = '#5B2E1E';
      ctx.beginPath();
      ctx.ellipse(naanX, naanY + 12, 54, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#D49A5E';
      ctx.lineWidth = 2;
      ctx.stroke();
      [{ dx: -12, dy: 4, rot: -0.22 }, { dx: 12, dy: 3, rot: 0.2 }, { dx: 0, dy: -2, rot: -0.04 }].forEach((n) => {
        ctx.save();
        ctx.translate(naanX + n.dx, naanY + n.dy);
        ctx.rotate(n.rot);
        ctx.fillStyle = '#F2C97D';
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9E582B';
        [[-14, -2], [8, 3], [16, -3], [-2, 4]].forEach(([bx, by]) => {
          ctx.beginPath();
          ctx.ellipse(bx, by, 4, 2, 0.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#3B9E5B';
        [[-8, 2], [4, -2], [11, 2], [-1, 0]].forEach(([gx, gy]) => {
          ctx.beginPath();
          ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      });
    } else if (mealId === 'pizza') {
      const px = w * 0.44;
      const py = tableY + 28;
      ctx.fillStyle = '#8C5230';
      ctx.beginPath();
      ctx.ellipse(px, py + 8, 62, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EAB866';
      ctx.beginPath();
      ctx.ellipse(px, py + 4, 54, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D94B38';
      ctx.beginPath();
      ctx.ellipse(px, py + 4, 46, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FBE28A';
      ctx.beginPath();
      ctx.ellipse(px, py + 4, 42, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B82C28';
      [[-20, 2], [-4, -2], [14, 5], [24, 1], [-10, 8], [8, -4]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.ellipse(px + dx, py + dy, 6, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#2E8B57';
      [[-12, 0], [4, 4], [18, -1]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(px + dx, py + dy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      [w * 0.59, w * 0.65].forEach((cx, i) => {
        ctx.fillStyle = i === 0 ? '#C9444B' : '#2C6E5B';
        ctx.beginPath();
        ctx.roundRect(cx - 12, tableY + 6, 24, 26, 6);
        ctx.fill();
        ctx.fillStyle = '#522C1C';
        ctx.beginPath();
        ctx.ellipse(cx, tableY + 8, 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF9EE';
        ctx.beginPath();
        ctx.arc(cx - 3, tableY + 7, 2.8, 0, Math.PI * 2);
        ctx.arc(cx + 3, tableY + 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (mealId === 'ramen') {
      [w * 0.42, w * 0.58].forEach((rx) => {
        const ry = tableY + 28;
        ctx.fillStyle = '#1D2940';
        ctx.beginPath();
        ctx.ellipse(rx, ry + 10, 44, 21, 0, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#E8A84C';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 44, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#D98E38';
        ctx.beginPath();
        ctx.ellipse(rx, ry, 40, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#192E22';
        ctx.fillRect(rx - 28, ry - 14, 14, 14);
        ctx.fillStyle = '#FFF8EB';
        ctx.beginPath();
        ctx.ellipse(rx + 12, ry - 1, 10, 6, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F59B23';
        ctx.beginPath();
        ctx.arc(rx + 12, ry - 1, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#C98A52';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rx - 22, ry + 5);
        ctx.lineTo(rx + 36, ry - 10);
        ctx.stroke();
        const sp = (this.time * 0.8 + rx * 0.01) % 1;
        ctx.fillStyle = `rgba(255, 248, 232, ${(1 - sp) * 0.5})`;
        ctx.beginPath();
        ctx.arc(rx + Math.sin(this.time * 3) * 6, ry - 16 - sp * 42, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (mealId === 'roast') {
      const rx = w * 0.42;
      const ry = tableY + 26;
      ctx.fillStyle = '#ECE4D2';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 10, 56, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#A64D24';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 38, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D97B38';
      ctx.beginPath();
      ctx.ellipse(rx - 8, ry - 3, 20, 9, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2E8B57';
      [[-32, 10], [30, 8], [16, 14]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(rx + dx, ry + dy, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      const px = w * 0.6;
      const py = tableY + 28;
      ctx.fillStyle = '#D48C46';
      ctx.beginPath();
      ctx.ellipse(px, py + 8, 44, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F2C16E';
      ctx.beginPath();
      ctx.ellipse(px, py + 4, 38, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B86B2B';
      ctx.lineWidth = 2;
      for (let k = -24; k <= 24; k += 12) {
        ctx.beginPath();
        ctx.moveTo(px + k, py - 6);
        ctx.lineTo(px + k + 6, py + 12);
        ctx.stroke();
      }
    } else {
      // Default: Cozy Mexican Navidad Tamales in Corn Husks & Warm Ponche Navideño Mugs
      const tx = w * 0.42;
      const ty = tableY + 26;
      ctx.fillStyle = '#9C4C30';
      ctx.beginPath();
      ctx.ellipse(tx, ty + 10, 56, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F2C572';
      ctx.lineWidth = 2;
      ctx.stroke();
      [{ dx: -16, dy: 4, rot: -0.18 }, { dx: 14, dy: 5, rot: 0.16 }, { dx: 0, dy: -3, rot: -0.04 }].forEach((tm) => {
        ctx.save();
        ctx.translate(tx + tm.dx, ty + tm.dy);
        ctx.rotate(tm.rot);
        ctx.fillStyle = '#E8C57B';
        ctx.beginPath();
        ctx.roundRect(-24, -9, 48, 18, 8);
        ctx.fill();
        ctx.strokeStyle = '#B88438';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#C94436';
        ctx.fillRect(-3, -9, 6, 18);
        ctx.restore();
      });
      for (let s = 0; s < 4; s++) {
        const sp = (this.time * 0.72 + s * 0.25) % 1;
        ctx.fillStyle = `rgba(255, 248, 232, ${(1 - sp) * 0.52})`;
        ctx.beginPath();
        ctx.arc(tx - 16 + s * 11 + Math.sin(this.time * 2.8 + s) * 6, ty - 14 - sp * 42, 5 + sp * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      [w * 0.57, w * 0.64].forEach((cx) => {
        ctx.fillStyle = '#B85032';
        ctx.beginPath();
        ctx.roundRect(cx - 13, tableY + 6, 26, 28, 8);
        ctx.fill();
        ctx.fillStyle = '#9E2A2B';
        ctx.beginPath();
        ctx.ellipse(cx, tableY + 8, 11, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#D99B52';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx + 3, tableY + 8);
        ctx.lineTo(cx + 12, tableY - 6);
        ctx.stroke();
      });
    }

    if (mealCaption) {
      ctx.fillStyle = 'rgba(255, 240, 196, 0.92)';
      ctx.font = '700 11.5px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(mealCaption, w * 0.5, h - 14);
    }
  }

  _drawHomecomingScene(ctx, w, h, scene) {
    // Climax: "Bringing the Love Home" — open delivery bag releases Hearts as golden Christmas fireflies over the chosen feast!
    const warmth = 0.48 + (scene.givenRatio || 0) * 0.42;
    const riderPalette = RIDER_COLORS[scene.riderColor] || RIDER_COLORS.red;
    const homeName = scene.homeName || 'Home Sweet Home';
    this._drawNightBackdrop(ctx, w, h, warmth);

    const patioGlow = ctx.createRadialGradient(w * 0.5, h * 0.54, 25, w * 0.5, h * 0.54, 360);
    patioGlow.addColorStop(0, `rgba(255, 222, 140, ${0.62 + (scene.givenRatio || 0) * 0.3})`);
    patioGlow.addColorStop(1, 'rgba(255, 170, 78, 0)');
    ctx.fillStyle = patioGlow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#6B3629';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.roundRect(78, 12, w - 156, h + 24, [100, 100, 0, 0]);
    ctx.stroke();

    for (let i = 0; i < 17; i++) {
      const t = i / 16;
      const fx = 112 + t * (w - 224);
      const fy = 22 + Math.sin(t * Math.PI) * 10 + Math.sin(i * 1.4) * 2.5;
      const tw = 0.65 + 0.35 * Math.sin(this.time * 4.5 + i * 1.3);
      const isRed = i % 3 === 0;
      ctx.fillStyle = isRed ? `rgba(255, 92, 102, ${0.32 * tw})` : `rgba(255, 224, 128, ${0.36 * tw})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isRed ? `rgba(255, 98, 108, ${tw})` : `rgba(255, 232, 146, ${tw})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing 7-pointed Mexican Christmas star lantern (estrella navideña) overhead
    const lanX = w * 0.5;
    const lanY = 66;
    ctx.strokeStyle = '#3B231B';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(lanX, 14);
    ctx.lineTo(lanX, lanY - 22);
    ctx.stroke();
    const lanGlow = ctx.createRadialGradient(lanX, lanY, 8, lanX, lanY, 132);
    lanGlow.addColorStop(0, 'rgba(255, 234, 146, 0.86)');
    lanGlow.addColorStop(0.5, 'rgba(255, 194, 88, 0.28)');
    lanGlow.addColorStop(1, 'rgba(255, 190, 85, 0)');
    ctx.fillStyle = lanGlow;
    ctx.beginPath();
    ctx.arc(lanX, lanY, 132, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(lanX, lanY);
    ctx.rotate(Math.sin(this.time * 1.3) * 0.05);
    ctx.fillStyle = '#FFCE5C';
    ctx.strokeStyle = '#D94E3B';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7 - Math.PI / 2;
      const rad = i % 2 === 0 ? 23 : 9.5;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF7D4';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Welcoming family & invited guests gathered around the Holiday Feast table
    const sx = w * 0.28;
    ctx.fillStyle = '#2A6D5B';
    ctx.beginPath();
    ctx.roundRect(sx - 34, 152, 68, 92, 22);
    ctx.fill();
    ctx.fillStyle = '#D99E76';
    ctx.beginPath();
    ctx.arc(sx, 124, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241818';
    ctx.beginPath();
    ctx.arc(sx, 117, 24, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill();
    ctx.strokeStyle = '#3B2016';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sx, 129, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    const sux = w * 0.5;
    ctx.fillStyle = '#C84E5A';
    ctx.beginPath();
    ctx.roundRect(sux - 34, 154, 68, 90, 22);
    ctx.fill();
    ctx.fillStyle = '#F4C674';
    ctx.fillRect(sux - 28, 166, 56, 4);
    ctx.fillStyle = '#2E1B1A';
    ctx.beginPath();
    ctx.arc(sux + 21, 130, 11, 0, Math.PI * 2);
    ctx.arc(sux, 120, 25, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.fillStyle = '#E8B894';
    ctx.beginPath();
    ctx.arc(sux, 126, 22.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3B2016';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sux, 131, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    const mx = w * 0.72;
    ctx.fillStyle = '#F2B93B';
    ctx.beginPath();
    ctx.roundRect(mx - 34, 152, 68, 92, 22);
    ctx.fill();
    ctx.fillStyle = '#E5B48E';
    ctx.beginPath();
    ctx.arc(mx, 124, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3B251B';
    ctx.beginPath();
    ctx.arc(mx, 117, 23, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(mx - 8, 131, 13, 3.2);
    ctx.fillStyle = riderPalette.hat;
    ctx.beginPath();
    ctx.moveTo(mx - 21, 108);
    ctx.quadraticCurveTo(mx, 72, mx + 22, 108);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFF9EE';
    ctx.beginPath();
    ctx.roundRect(mx - 24, 102, 48, 8.5, 4.5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx + 22, 92, 6, 0, Math.PI * 2);
    ctx.fill();

    // Festive Candlelit Wooden Dining Table
    const tableY = 224;
    ctx.fillStyle = '#6B3724';
    ctx.fillRect(62, tableY, w - 124, h - tableY);
    ctx.fillStyle = '#8F5036';
    ctx.fillRect(62, tableY, w - 124, 13);
    ctx.fillStyle = '#A82F3C';
    ctx.fillRect(w * 0.5 - 120, tableY, 240, h - tableY);
    ctx.fillStyle = '#F2C15A';
    ctx.fillRect(w * 0.5 - 120, tableY, 4, h - tableY);
    ctx.fillRect(w * 0.5 + 116, tableY, 4, h - tableY);

    // Mr. Homemaker's open insulated delivery bag releasing collected Hearts as fireflies
    const bagX = w * 0.76;
    const bagY = tableY + 20;
    const bagGlow = ctx.createRadialGradient(bagX, bagY - 10, 4, bagX, bagY - 10, 56);
    bagGlow.addColorStop(0, 'rgba(255, 224, 128, 0.72)');
    bagGlow.addColorStop(1, 'rgba(255, 190, 85, 0)');
    ctx.fillStyle = bagGlow;
    ctx.beginPath();
    ctx.arc(bagX, bagY - 10, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9E3228';
    ctx.beginPath();
    ctx.moveTo(bagX - 24, bagY - 12);
    ctx.lineTo(bagX + 24, bagY - 12);
    ctx.lineTo(bagX + 32, bagY - 30);
    ctx.lineTo(bagX - 16, bagY - 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFE499';
    ctx.beginPath();
    ctx.ellipse(bagX, bagY - 12, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C44536';
    ctx.strokeStyle = '#F5DFB8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bagX - 24, bagY - 12, 48, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE3A3';
    ctx.font = 'bold 14px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♥', bagX, bagY + 9);

    // Flickering Warm Brass Dinner Candles flanking the feast
    const flicker = 0.88 + Math.sin(this.time * 10) * 0.12;
    [w * 0.19, w * 0.85].forEach((cx) => {
      ctx.fillStyle = '#D49A3A';
      ctx.fillRect(cx - 10, tableY - 4, 20, 6);
      ctx.fillStyle = '#FFF3D4';
      ctx.fillRect(cx - 5, tableY - 34, 10, 30);
      const cg = ctx.createRadialGradient(cx, tableY - 40, 2, cx, tableY - 40, 34);
      cg.addColorStop(0, `rgba(255, 222, 120, ${0.7 * flicker})`);
      cg.addColorStop(1, 'rgba(255, 190, 72, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, tableY - 40, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFD76B';
      ctx.beginPath();
      ctx.ellipse(cx, tableY - 40, 4.5 * flicker, 9 * flicker, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    this._drawFeastCenterpiece(ctx, w, h, tableY, scene.mealId || 'tamales', scene.mealCaption || '');

    // === HEARTS RISING FROM THE OPEN DELIVERY BAG & TABLE INTO GOLDEN CHRISTMAS FIREFLIES! ===
    const transferred = scene.transferredHearts || 0;
    const total = Math.max(1, scene.totalHearts || 1);
    const streamCount = Math.min(16, Math.max(4, Math.ceil((transferred / total) * 16)));
    for (let i = 0; i < streamCount; i++) {
      const p = (this.time * 0.55 + i / streamCount) % 1;
      const startX = i % 2 === 0 ? bagX + Math.sin(i * 2.1) * 14 : w * 0.36 + ((i * 53) % (w * 0.3));
      const hx = startX + (w * 0.5 - startX) * p * 0.55 + Math.sin(this.time * 2.5 + i) * 16;
      const hy = tableY - 8 - p * 178;
      if (p < 0.42) {
        ctx.fillStyle = `rgba(255, 107, 122, ${0.92 - p * 0.4})`;
        ctx.font = `bold ${Math.round(14 + p * 8)}px Nunito, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('♥', hx, hy);
      } else {
        const fg = ctx.createRadialGradient(hx, hy, 1, hx, hy, 14);
        fg.addColorStop(0, 'rgba(255, 242, 154, 0.95)');
        fg.addColorStop(1, 'rgba(255, 200, 72, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(hx, hy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFCE0';
        ctx.beginPath();
        ctx.arc(hx, hy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Orbiting cloud of dancing golden Christmas fireflies around family, guests & Mr. Homemaker
    const fireflyCount = Math.min(54, Math.max(8, transferred + 4));
    for (let f = 0; f < fireflyCount; f++) {
      const angle = this.time * (0.45 + (f % 5) * 0.12) + f * 1.37;
      const orbitR = 78 + (f % 7) * 32;
      const fx = w * 0.5 + Math.cos(angle) * orbitR * 1.45;
      const fy = 148 + Math.sin(angle * 1.3 + f) * (54 + (f % 4) * 18);
      const blink = 0.4 + Math.sin(this.time * 3.8 + f * 2.1) * 0.6;

      const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 15);
      glow.addColorStop(0, `rgba(255, 234, 130, ${0.88 * blink})`);
      glow.addColorStop(0.5, `rgba(255, 196, 76, ${0.32 * blink})`);
      glow.addColorStop(1, 'rgba(255, 196, 76, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 252, 215, ${0.65 + 0.35 * blink})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.3 + (f % 2) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (scene.toasted) {
      ctx.fillStyle = 'rgba(255, 240, 186, 0.96)';
      ctx.font = 'italic 700 15px Fraunces, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`✨ ¡Feliz Navidad — ${homeName}! ✨`, w * 0.5, 102);
    }

    this._drawRainOverlay(ctx, 84, h, 8, 0.12);
    ctx.save();
    ctx.translate(w - 84, 0);
    this._drawRainOverlay(ctx, 84, h, 8, 0.12);
    ctx.restore();
  }
}
