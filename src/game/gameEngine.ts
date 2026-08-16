import type { Player, Customer, GameState } from '../types';
import { SHOES, CUSTOMER_NAMES, MAX_CUSTOMERS, CUSTOMER_SPAWN_INTERVAL, CANVAS_WIDTH, CANVAS_HEIGHT, STALL_X, STALL_Y, SUPPLIER_X } from '../constants';
import { playCoinSound, playCustomerArriveSound, playCustomerLeaveSound, playStepSound, playErrorSound } from '../utils/audio';
import { drawMarket, drawPlayer, drawCustomers, drawFloatingTextsFn, drawParticlesFn, drawDpad } from './renderer';

export interface FloatingText {
  text: string;
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

let customerIdCounter = 0;
export let customers: Customer[] = [];
export let floatingTexts: FloatingText[] = [];
export let particles: Particle[] = [];
let spawnTimer = 0;
export let keys = { up: false, down: false, left: false, right: false };
export let dpadActive = { up: false, down: false, left: false, right: false };
export let lastTime = 0;

const ANGRY_EMOJI = '\u{1F624}';
const CROWN_EMOJI = '\u{1F451}';
const MONEY_EMOJI = '\u{1F4B0}';

export function resetEngine() {
  customerIdCounter = 0;
  customers = [];
  floatingTexts = [];
  particles = [];
  spawnTimer = 0;
  keys = { up: false, down: false, left: false, right: false };
  dpadActive = { up: false, down: false, left: false, right: false };
  lastTime = 0;
}

export function spawnCustomer(level: number) {
  if (customers.length >= MAX_CUSTOMERS) return;
  const side = Math.random() > 0.5 ? 'left' : 'right';
  const x = side === 'left' ? -20 : CANVAS_WIDTH + 20;
  const y = 150 + Math.random() * 200;
  const desiredId = SHOES[Math.floor(Math.random() * Math.min(level + 1, SHOES.length))].id;
  const name = CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)];
  const isVIP = Math.random() < 0.1;
  customers.push({
    id: customerIdCounter++, x, y,
    targetX: STALL_X + (Math.random() - 0.5) * 80,
    targetY: STALL_Y - 30 + (Math.random() - 0.5) * 40,
    speed: 30 + Math.random() * 20,
    desiredItem: desiredId,
    patience: 8000 + Math.random() * 4000,
    maxPatience: 12000,
    state: 'entering',
    thoughtBubble: name,
    walkFrame: 0, walkTimer: 0,
    tip: isVIP ? 200 : 50 + Math.floor(Math.random() * 100),
    isVIP,
  });
  playCustomerArriveSound();
}

export function handleSale(
  player: Player,
  customer: Customer,
  inventory: Record<string, number>,
  eventMultiplier: number,
  onUpdateState: (partial: Partial<GameState>) => void
) {
  const item = customer.desiredItem;
  if (!inventory[item] || inventory[item] <= 0) {
    playErrorSound();
    customer.state = 'angry';
    customer.patience = 0;
    floatingTexts.push({ text: ANGRY_EMOJI + ' Out of Stock!', x: customer.x, y: customer.y - 40, color: '#E74C3C', life: 60, maxLife: 60 });
    return;
  }

  const shoe = SHOES.find(s => s.id === item);
  if (!shoe) return;

  const price = Math.floor(shoe.sellPrice * eventMultiplier);
  const tip = customer.isVIP ? customer.tip : 0;
  const total = price + tip;
  const newInv = { ...inventory, [item]: (inventory[item] || 0) - 1 };

  customer.state = 'happy';
  customer.patience = 3000;
  playCoinSound();

  const emoji = customer.isVIP ? CROWN_EMOJI : MONEY_EMOJI;
  floatingTexts.push({ text: emoji + ' +' + total, x: customer.x, y: customer.y - 40, color: customer.isVIP ? '#9B59B6' : '#2ECC71', life: 60, maxLife: 60 });

  for (let i = 0; i < 6; i++) {
    particles.push({
      x: customer.x, y: customer.y,
      vx: (Math.random() - 0.5) * 4,
      vy: -Math.random() * 5 - 2,
      life: 30, color: '#FFD700', size: 3 + Math.random() * 3,
    });
  }

  customer.targetX = Math.random() > 0.5 ? -30 : CANVAS_WIDTH + 30;
  customer.targetY = 100 + Math.random() * 300;
  customer.state = 'leaving';

  onUpdateState({ money: total, customersServed: 1, inventory: newInv });
}

export function updateGame(
  dt: number, isPaused: boolean, playerRef: Player,
  shopTier: number, currentLevel: number, eventMultiplier: number,
  onUpdateState: (partial: Partial<GameState>) => void,
  onOpenShop: () => void, onOpenSupplier: () => void,
  inventory: Record<string, number>
) {
  if (isPaused) return;
  const speed = playerRef.speed * (1 + shopTier * 0.05);

  let dx = 0, dy = 0;
  if (keys.up || dpadActive.up) dy = -1;
  if (keys.down || dpadActive.down) dy = 1;
  if (keys.left || dpadActive.left) dx = -1;
  if (keys.right || dpadActive.right) dx = 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.sqrt(dx * dx + dy * dy);
    playerRef.x += (dx / len) * speed * dt;
    playerRef.y += (dy / len) * speed * dt;
    playerRef.walkTimer += dt;
    if (playerRef.walkTimer > 0.15) {
      playerRef.walkFrame = (playerRef.walkFrame + 1) % 4;
      playerRef.walkTimer = 0;
      playStepSound();
    }
    if (dx > 0) playerRef.direction = 'right';
    else if (dx < 0) playerRef.direction = 'left';
    if (dy > 0) playerRef.direction = 'down';
    else if (dy < 0) playerRef.direction = 'up';
  } else playerRef.walkFrame = 0;

  playerRef.x = Math.max(15, Math.min(CANVAS_WIDTH - 15, playerRef.x));
  playerRef.y = Math.max(70, Math.min(CANVAS_HEIGHT - 20, playerRef.y));

  const dSup = Math.sqrt((playerRef.x - SUPPLIER_X) ** 2 + (playerRef.y - 100) ** 2);
  if (dSup < 40) onOpenSupplier();
  const dStall = Math.sqrt((playerRef.x - STALL_X) ** 2 + (playerRef.y - STALL_Y) ** 2);
  if (dStall < 50) onOpenShop();

  spawnTimer += dt * 1000;
  if (spawnTimer > CUSTOMER_SPAWN_INTERVAL) {
    spawnTimer = 0;
    spawnCustomer(Math.min(currentLevel, 4));
  }

  customers = customers.filter(c => {
    const dtMs = dt * 1000;
    const tx = c.targetX - c.x;
    const ty = c.targetY - c.y;
    const dist = Math.sqrt(tx * tx + ty * ty);

    if (dist > 5) {
      c.x += (tx / dist) * c.speed * dt;
      c.y += (ty / dist) * c.speed * dt;
      c.walkTimer += dt;
      if (c.walkTimer > 0.2) { c.walkFrame = (c.walkFrame + 1) % 4; c.walkTimer = 0; }
    }

    if (c.state === 'entering' && dist < 10) { c.state = 'waiting'; c.patience = c.maxPatience; }

    if (c.state === 'waiting') {
      c.patience -= dtMs;
      const pDist = Math.sqrt((playerRef.x - c.x) ** 2 + (playerRef.y - c.y) ** 2);
      if (pDist < 35) handleSale(playerRef, c, inventory, eventMultiplier, onUpdateState);
      if (c.patience <= 0) {
        c.state = 'angry';
        c.targetX = c.x > CANVAS_WIDTH / 2 ? CANVAS_WIDTH + 30 : -30;
        c.targetY = 100 + Math.random() * 200;
        floatingTexts.push({ text: ANGRY_EMOJI + ' Missed!', x: c.x, y: c.y - 40, color: '#E74C3C', life: 50, maxLife: 50 });
      }
    }

    if (c.state === 'happy') {
      c.patience -= dtMs;
      if (c.patience <= 0) {
        c.state = 'leaving';
        c.targetX = c.x > CANVAS_WIDTH / 2 ? CANVAS_WIDTH + 30 : -30;
        c.targetY = 100 + Math.random() * 200;
        playCustomerLeaveSound();
      }
    }

    if (c.state === 'leaving' && (c.x < -30 || c.x > CANVAS_WIDTH + 30)) return false;
    return true;
  });

  floatingTexts = floatingTexts.filter(ft => { ft.y -= 0.5; ft.life -= 1; return ft.life > 0; });
  particles = particles.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= 1; return p.life > 0; });
}

/* Re-export draw functions for GameCanvas */
export { drawMarket, drawPlayer, drawCustomers, drawFloatingTextsFn, drawParticlesFn, drawDpad } from './renderer';