// HTML5 Canvas .toBlob() Holiday Keepsake Postcard PNG generator

import { getStrings } from '../data/i18n.js';

function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

export function downloadPostcardPng({
  homeName,
  from,
  to,
  wish,
  mealIcon,
  mealLabel,
  hearts,
  ordersText,
  careText,
  kindnessText,
  bountiesText,
  archetype,
  shareUrl,
  lang = 'en',
}) {
  const s = getStrings(lang);
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  // Deep midnight frame behind vintage cream postcard
  const bg = ctx.createLinearGradient(0, 0, 1200, 800);
  bg.addColorStop(0, '#0B132B');
  bg.addColorStop(1, '#1B2848');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 800);

  // Subtle golden fireflies around the outer midnight frame
  for (let i = 0; i < 28; i++) {
    const fx = (i * 173 + 47) % 1200;
    const fy = (i * 97 + 31) % 800;
    const r = 10 + (i % 4) * 6;
    const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, r);
    g.addColorStop(0, 'rgba(255, 224, 128, 0.72)');
    g.addColorStop(1, 'rgba(255, 190, 85, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cream postcard card with gilded festive double border
  const pad = 42;
  const cw = 1200 - pad * 2;
  const ch = 800 - pad * 2;
  ctx.fillStyle = '#FBF1DC';
  ctx.beginPath();
  ctx.roundRect(pad, pad, cw, ch, 28);
  ctx.fill();

  ctx.strokeStyle = '#D99B38';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(pad + 12, pad + 12, cw - 24, ch - 24, 20);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(200, 75, 68, 0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.roundRect(pad + 22, pad + 22, cw - 44, ch - 44, 15);
  ctx.stroke();
  ctx.setLineDash([]);

  // 7-pointed Estrella Navideña emblem on top-left
  ctx.save();
  ctx.translate(pad + 86, pad + 88);
  ctx.fillStyle = '#F5BC42';
  ctx.strokeStyle = '#C94E3B';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7 - Math.PI / 2;
    const rad = i % 2 === 0 ? 28 : 12;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF8DC';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Holiday Postage Stamp on top-right
  ctx.save();
  ctx.translate(1200 - pad - 96, pad + 92);
  ctx.rotate(0.08);
  ctx.fillStyle = '#FFF7E6';
  ctx.strokeStyle = '#C84B44';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.roundRect(-50, -50, 100, 100, 10);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#D98C2B';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 0, -10);
  ctx.fillStyle = '#B83738';
  ctx.font = '800 13px Nunito, sans-serif';
  ctx.fillText(s.postcardStampTop, 0, 15);
  ctx.fillText(s.postcardStampBottom, 0, 33);
  ctx.restore();

  // Header & House Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#A8482F';
  ctx.font = '800 17px Nunito, sans-serif';
  ctx.fillText(s.postcardEyebrow, 600, 108);

  ctx.fillStyle = '#2A1810';
  ctx.font = '700 48px Fraunces, Georgia, serif';
  ctx.fillText(homeName, 600, 166);

  // From / To & Feast Pill Banner
  const fromTo = s.fromToLine(from, to);
  const bannerText = fromTo ? `🎄 ${fromTo}  •  ${mealIcon} ${mealLabel} 🎄` : `🎄 ${mealIcon} ${mealLabel} 🎄`;
  ctx.font = '800 20px Nunito, sans-serif';
  const bannerW = Math.min(920, Math.max(360, ctx.measureText(bannerText).width + 52));
  ctx.fillStyle = '#FCE0C6';
  ctx.strokeStyle = '#D97C62';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(600 - bannerW / 2, 186, bannerW, 40, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7C241D';
  ctx.fillText(bannerText, 600, 213);

  // Wish or Climax Quote
  const quoteRaw = wish ? `"${wish}"` : `"${s.climaxCaption}"`;
  ctx.fillStyle = '#5D3927';
  ctx.font = 'italic 600 22px Fraunces, Georgia, serif';
  const lines = wrapLines(ctx, quoteRaw, 880, 2);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 600, 266 + idx * 30);
  });

  // Hearts Total Centerpiece + Archetype Badge Side-by-Side
  const rowY = 330;
  // Left Box: Hearts Total
  ctx.fillStyle = '#FDE5D4';
  ctx.strokeStyle = '#E79678';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(140, rowY, 440, 118, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#D94B5A';
  ctx.font = 'bold 54px Nunito, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('♥', 174, rowY + 78);
  ctx.fillStyle = '#2C170F';
  ctx.font = '700 46px Fraunces, Georgia, serif';
  ctx.fillText(String(hearts), 236, rowY + 62);
  ctx.fillStyle = '#7C4632';
  ctx.font = '700 18px Nunito, sans-serif';
  ctx.fillText(s.postcardHeartsLabel, 236, rowY + 92);

  // Right Box: Archetype Badge
  ctx.fillStyle = '#FFF5D8';
  ctx.strokeStyle = '#D99B38';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(610, rowY, 450, 118, 20);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = '38px Nunito, sans-serif';
  ctx.fillText(archetype.icon, 636, rowY + 66);
  ctx.fillStyle = '#8F461B';
  ctx.font = '800 22px Fraunces, Georgia, serif';
  ctx.fillText(archetype.name, 694, rowY + 52);
  ctx.fillStyle = '#6B4532';
  ctx.font = '600 15px Nunito, sans-serif';
  const badgeDescLines = wrapLines(ctx, archetype.desc, 340, 2);
  badgeDescLines.forEach((bl, idx) => {
    ctx.fillText(bl, 694, rowY + 78 + idx * 20);
  });

  // 4 Stat Tiles
  const stats = [
    { label: s.postcardStatOrders, val: ordersText },
    { label: s.postcardStatCare, val: careText },
    { label: s.postcardStatKindness, val: kindnessText },
    { label: s.postcardStatBounties, val: bountiesText },
  ];
  const statW = 216;
  const statGap = 20;
  const startX = 600 - (statW * 4 + statGap * 3) / 2;
  const statY = 482;
  stats.forEach((st, idx) => {
    const sx = startX + idx * (statW + statGap);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.strokeStyle = 'rgba(130, 84, 52, 0.28)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(sx, statY, statW, 92, 16);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7C5440';
    ctx.font = '700 15px Nunito, sans-serif';
    ctx.fillText(st.label, sx + statW / 2, statY + 34);
    ctx.fillStyle = '#2F1B11';
    ctx.font = '800 26px Fraunces, Georgia, serif';
    ctx.fillText(st.val, sx + statW / 2, statY + 68);
  });

  // Footer credit & shareable game URL
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8F4D34';
  ctx.font = '800 17px Nunito, sans-serif';
  ctx.fillText(`Everything is Love: Midnight Rain  •  ${s.creditLine}`, 600, 646);

  const cleanDisplayUrl = (shareUrl || 'https://lifewiththevermas-lang.github.io/everything-is-love-midnight-rain/').slice(0, 96);
  ctx.fillStyle = '#7A5B47';
  ctx.font = '600 14px Nunito, sans-serif';
  ctx.fillText(cleanDisplayUrl, 600, 678);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = (homeName || 'holiday-keepsake')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'keepsake';
      a.href = url;
      a.download = `everything-is-love-${slug}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      resolve(true);
    }, 'image/png');
  });
}
