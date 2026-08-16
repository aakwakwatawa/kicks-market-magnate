import type { Player, Customer } from '../types';
import { SHOES, CANVAS_WIDTH, CANVAS_HEIGHT, STALL_X, STALL_Y, SUPPLIER_X } from '../constants';
import type { FloatingText, Particle } from './gameEngine';

/* ─── Terracotta floor tile pattern ─── */
function drawFloor(ctx: CanvasRenderingContext2D) {
  const tileW = 36, tileH = 18;
  const colors = ['#C4956A', '#B8875A', '#D4A574', '#BF8F5C'];
  for (let row = 0; row < Math.ceil(CANVAS_HEIGHT / tileH) + 1; row++) {
    const offsetX = (row % 2) * tileW / 2;
    for (let col = -1; col < Math.ceil(CANVAS_WIDTH / tileW) + 1; col++) {
      const colorIdx = (row * 7 + col * 13) % colors.length;
      ctx.fillStyle = colors[colorIdx];
      ctx.beginPath();
      ctx.moveTo(col * tileW + offsetX, row * tileH);
      ctx.lineTo(col * tileW + offsetX + tileW / 2, row * tileH + tileH / 2);
      ctx.lineTo(col * tileW + offsetX, row * tileH + tileH);
      ctx.lineTo(col * tileW + offsetX - tileW / 2, row * tileH + tileH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(139,90,43,0.15)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
  }
}

/* ─── Colorful market stalls with umbrellas ─── */
function drawStalls(ctx: CanvasRenderingContext2D) {
  const stallPositions = [
    { x: 40, y: 140 }, { x: 130, y: 130 }, { x: 270, y: 135 }, { x: 360, y: 140 },
    { x: 50, y: 260 }, { x: 150, y: 270 }, { x: 250, y: 265 }, { x: 350, y: 260 },
  ];

  stallPositions.forEach((pos, i) => {
    const hue = (i * 45 + 10) % 360;
    const umbrellaColor = `hsl(${hue}, 70%, 55%)`;
    const umbrellaLight = `hsl(${hue}, 70%, 65%)`;

    ctx.fillStyle = '#8B6914';
    ctx.fillRect(pos.x - 18, pos.y - 6, 36, 12);
    ctx.fillStyle = '#A0782C';
    ctx.fillRect(pos.x - 16, pos.y - 4, 32, 8);

    ctx.fillStyle = umbrellaColor;
    ctx.beginPath();
    ctx.moveTo(pos.x - 20, pos.y - 14);
    ctx.quadraticCurveTo(pos.x, pos.y - 34, pos.x + 20, pos.y - 14);
    ctx.fill();
    ctx.fillStyle = umbrellaLight;
    ctx.beginPath();
    ctx.moveTo(pos.x - 10, pos.y - 14);
    ctx.quadraticCurveTo(pos.x, pos.y - 28, pos.x + 10, pos.y - 14);
    ctx.fill();

    ctx.strokeStyle = '#5C4033';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y - 14);
    ctx.lineTo(pos.x, pos.y - 6);
    ctx.stroke();

    ctx.fillStyle = `hsla(${hue + 30}, 60%, 50%, 0.6)`;
    ctx.fillRect(pos.x - 16, pos.y - 2, 32, 3);

    if (i % 2 === 0) {
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(pos.x - 6, pos.y + 2, 12, 4);
      ctx.fillStyle = '#3D2B1F';
      ctx.fillRect(pos.x - 4, pos.y + 3, 8, 2);
    }
  });
}

/* ─── Player's main stall (shop) ─── */
function drawPlayerStall(ctx: CanvasRenderingContext2D, shopTier: number, day: number) {
  const stallW = 130 + shopTier * 15;
  const stallH = 90 + shopTier * 8;

  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(STALL_X, STALL_Y + stallH / 2 + 6, stallW / 2 + 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(STALL_X - stallW / 2, STALL_Y - stallH / 2, STALL_X + stallW / 2, STALL_Y + stallH / 2);
  const tierColor = shopTier >= 4 ? '#D4A574' : shopTier >= 2 ? '#C4956A' : '#B8875A';
  grad.addColorStop(0, tierColor);
  grad.addColorStop(1, '#8B6914');
  ctx.fillStyle = grad;
  ctx.fillRect(STALL_X - stallW / 2, STALL_Y - stallH / 2, stallW, stallH);
  ctx.strokeStyle = '#6B4F12';
  ctx.lineWidth = 2;
  ctx.strokeRect(STALL_X - stallW / 2, STALL_Y - stallH / 2, stallW, stallH);

  const canopyColors = ['#E74C3C', '#F1C40F', '#2ECC71', '#3498DB', '#9B59B6'];
  ctx.fillStyle = canopyColors[shopTier % canopyColors.length];
  ctx.beginPath();
  ctx.moveTo(STALL_X - stallW / 2 - 6, STALL_Y - stallH / 2);
  ctx.quadraticCurveTo(STALL_X, STALL_Y - stallH / 2 - 20, STALL_X + stallW / 2 + 6, STALL_Y - stallH / 2);
  ctx.fill();

  if (shopTier >= 3) {
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(STALL_X - stallW / 2 - 4, STALL_Y - stallH / 2 + 2);
    ctx.quadraticCurveTo(STALL_X, STALL_Y - stallH / 2 - 16, STALL_X + stallW / 2 + 4, STALL_Y - stallH / 2 + 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(STALL_X - 70, STALL_Y - stallH / 2 - 30, 140, 22);
  ctx.fillStyle = '#FFD700';
  ctx.font = `bold ${shopTier >= 2 ? 11 : 9}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KANO FOOTWEAR ' + (shopTier >= 4 ? 'PLAZA' : shopTier >= 2 ? 'BOUTIQUE' : 'CO.'), STALL_X, STALL_Y - stallH / 2 - 19);

  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath();
  ctx.roundRect(STALL_X + stallW / 2 - 48, STALL_Y - stallH / 2 - 30, 46, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#FFF';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Day ' + day, STALL_X + stallW / 2 - 25, STALL_Y - stallH / 2 - 19);

  for (let i = 0; i < Math.min(shopTier + 1, 5); i++) {
    ctx.fillStyle = '#FFD700';
    const starSize = 4;
    const starX = STALL_X - 20 + i * 10;
    const starY = STALL_Y + stallH / 2 + 10;
    ctx.beginPath();
    for (let j = 0; j < 5; j++) {
      const angle = (j * 4 * Math.PI) / 5 - Math.PI / 2;
      const sx = starX + starSize * Math.cos(angle);
      const sy = starY + starSize * Math.sin(angle);
      j === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
  }
}

/* ─── Supplier area ─── */
function drawSupplier(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = 'rgba(16,185,129,0.08)';
  ctx.beginPath();
  ctx.arc(SUPPLIER_X, 100, 70, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2ECC71';
  ctx.fillRect(SUPPLIER_X - 65, 75, 130, 50);
  ctx.fillStyle = '#27AE60';
  ctx.fillRect(SUPPLIER_X - 63, 77, 126, 46);
  ctx.strokeStyle = '#1E8449';
  ctx.lineWidth = 2;
  ctx.strokeRect(SUPPLIER_X - 65, 75, 130, 50);

  ctx.fillStyle = '#27AE60';
  ctx.beginPath();
  ctx.moveTo(SUPPLIER_X - 70, 75);
  ctx.quadraticCurveTo(SUPPLIER_X, 55, SUPPLIER_X + 70, 75);
  ctx.fill();

  ctx.fillStyle = '#FFF';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('\u{1F4E6} Supplier', SUPPLIER_X, 102);

  ctx.fillStyle = '#8B4513';
  ctx.fillRect(SUPPLIER_X - 40, 116, 18, 12);
  ctx.fillRect(SUPPLIER_X + 22, 116, 18, 12);
  ctx.fillStyle = '#A0722B';
  ctx.fillRect(SUPPLIER_X - 38, 118, 14, 8);
  ctx.fillRect(SUPPLIER_X + 24, 118, 14, 8);
}

export function drawMarket(ctx: CanvasRenderingContext2D, shopTier: number, day: number) {
  drawFloor(ctx);
  drawStalls(ctx);
  drawPlayerStall(ctx, shopTier, day);
  drawSupplier(ctx);
}

export function drawPlayer(ctx: CanvasRenderingContext2D, player: Player) {
  const px = player.x, py = player.y;

  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(px, py + 16, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(px - 9, py - 12, px + 9, py + 8);
  bodyGrad.addColorStop(0, '#FFD700');
  bodyGrad.addColorStop(1, '#E6BE00');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(px - 9, py - 12, 18, 22, 3);
  ctx.fill();

  ctx.fillStyle = '#8B5E3C';
  ctx.beginPath();
  ctx.arc(px, py - 18, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2ECC71';
  ctx.beginPath();
  ctx.arc(px, py - 24, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(px - 10, py - 24, 20, 4);
  ctx.fillStyle = '#FFF';
  ctx.fillRect(px - 2, py - 25, 4, 3);

  const eyeDir = player.direction === 'left' ? -1 : player.direction === 'right' ? 1 : 0;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(px - 3 + eyeDir * 1.5, py - 19, 1.5, 0, Math.PI * 2);
  ctx.arc(px + 3 + eyeDir * 1.5, py - 19, 1.5, 0, Math.PI * 2);
  ctx.fill();

  const dirMap: Record<string, number> = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };
  ctx.save();
  ctx.translate(px, py - 30);
  ctx.rotate(dirMap[player.direction] || 0);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(-4, 2);
  ctx.lineTo(4, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const footOffset = Math.sin(player.walkFrame * 0.4) * 4;
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(px - 6, py + 10, 5, 5 + footOffset);
  ctx.fillRect(px + 1, py + 10, 5, 5 - footOffset);

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.roundRect(px - 16, py - 40, 32, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#FFF';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('YOU', px, py - 33);
}

export function drawCustomers(ctx: CanvasRenderingContext2D, customers: Customer[]) {
  customers.forEach(c => {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 14, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyColor = c.isVIP ? '#9B59B6' : c.state === 'angry' ? '#E74C3C' : '#3498DB';
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(c.x - 8, c.y - 10, 16, 20, 3);
    ctx.fill();

    ctx.fillStyle = c.isVIP ? '#F1C40F' : '#8B5E3C';
    ctx.beginPath();
    ctx.arc(c.x, c.y - 14, 8, 0, Math.PI * 2);
    ctx.fill();

    if (c.isVIP) {
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(c.x - 6, c.y - 26, 12, 6);
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(c.x - 5 + i * 5, c.y - 30, 2, 6);
      }
    }

    if (c.desiredItem && c.state === 'waiting') {
      const shoe = SHOES.find(s => s.id === c.desiredItem);
      if (shoe) {
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.arc(c.x + 20, c.y - 24, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(200,200,200,0.8)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(shoe.emoji, c.x + 20, c.y - 20);
      }
    }

    if (c.state === 'waiting' || c.state === 'buying') {
      const barW = 24, barH = 3;
      const pct = c.patience / c.maxPatience;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath();
      ctx.roundRect(c.x - barW / 2, c.y - 36, barW, barH, 2);
      ctx.fill();
      ctx.fillStyle = pct > 0.5 ? '#2ECC71' : pct > 0.25 ? '#F1C40F' : '#E74C3C';
      ctx.beginPath();
      ctx.roundRect(c.x - barW / 2, c.y - 36, barW * pct, barH, 2);
      ctx.fill();
    }

    ctx.fillStyle = '#000';
    if (c.state === 'happy') {
      ctx.beginPath();
      ctx.arc(c.x - 3, c.y - 15, 1.5, 0, Math.PI * 2);
      ctx.arc(c.x + 3, c.y - 15, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(c.x, c.y - 11, 3, 0, Math.PI);
      ctx.stroke();
    } else if (c.state === 'angry') {
      ctx.fillRect(c.x - 4, c.y - 16, 2, 2);
      ctx.fillRect(c.x + 2, c.y - 16, 2, 2);
      ctx.beginPath();
      ctx.arc(c.x, c.y - 10, 3, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.fillRect(c.x - 4, c.y - 16, 2, 2);
      ctx.fillRect(c.x + 2, c.y - 16, 2, 2);
    }
  });
}

export function drawFloatingTextsFn(ctx: CanvasRenderingContext2D, floatingTexts: FloatingText[]) {
  floatingTexts.forEach(ft => {
    ctx.globalAlpha = ft.life / ft.maxLife;
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;
}

export function drawParticlesFn(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach(p => {
    ctx.globalAlpha = p.life / 30;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

export function drawDpad(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.arc(70, CANVAS_HEIGHT - 70, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲', 70, CANVAS_HEIGHT - 100);
  ctx.fillText('▼', 70, CANVAS_HEIGHT - 40);
  ctx.fillText('◀', 30, CANVAS_HEIGHT - 70);
  ctx.fillText('▶', 110, CANVAS_HEIGHT - 70);
}