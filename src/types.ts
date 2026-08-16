export interface ShoeItem {
  id: string;
  name: string;
  description: string;
  buyPrice: number;
  sellPrice: number;
  emoji: string;
  color: string;
  tier: number;
}

export interface Customer {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  desiredItem: string;
  patience: number;
  maxPatience: number;
  state: 'entering' | 'waiting' | 'buying' | 'leaving' | 'happy' | 'angry';
  thoughtBubble: string | null;
  walkFrame: number;
  walkTimer: number;
  tip: number;
  isVIP: boolean;
}

export interface Player {
  x: number;
  y: number;
  speed: number;
  carrying: boolean;
  direction: 'down' | 'up' | 'left' | 'right';
  walkFrame: number;
  walkTimer: number;
}

export interface ShopUpgrade {
  id: string;
  name: string;
  description: string;
  cost: number;
  level: number;
  maxLevel: number;
  effect: string;
  category: 'tier' | 'speed' | 'capacity' | 'assistant' | 'marketing';
}

export interface StoryLevel {
  id: number;
  name: string;
  description: string;
  targetMoney: number;
  targetCustomers: number;
  requiredUpgrades: string[];
  dialogue: DialogueLine[];
  unlockMessage: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  avatar?: string;
}

export interface MarketEvent {
  id: string;
  name: string;
  description: string;
  duration: number;
  effect: 'price_surge' | 'customer_boom' | 'rainstorm' | 'vip_frenzy';
  multiplier: number;
  color: string;
  icon: string;
}

export interface GameState {
  player: Player;
  money: number;
  day: number;
  reputation: number;
  experience: number;
  inventory: Record<string, number>;
  shopTier: number;
  speedLevel: number;
  capacityLevel: number;
  assistantCount: number;
  marketingLevel: number;
  customersServed: number;
  totalEarned: number;
  gameMode: 'story' | 'freeplay';
  currentLevel: number;
  levelObjectives: { targetMoney: number; targetCustomers: number };
  activeEvent: MarketEvent | null;
  eventTimer: number;
  tutorialStep: number;
}

export const SAVE_KEY = 'kano_market_tycoon_save';

export function getDefaultGameState(): GameState {
  return {
    player: {
      x: 200,
      y: 300,
      speed: 120,
      carrying: false,
      direction: 'down',
      walkFrame: 0,
      walkTimer: 0,
    },
    money: 500,
    day: 1,
    reputation: 10,
    experience: 0,
    inventory: { sandals: 0, slippers: 0, boots: 0, luxury: 0 },
    shopTier: 0,
    speedLevel: 0,
    capacityLevel: 0,
    assistantCount: 0,
    marketingLevel: 0,
    customersServed: 0,
    totalEarned: 0,
    gameMode: 'story',
    currentLevel: 1,
    levelObjectives: { targetMoney: 2000, targetCustomers: 5 },
    activeEvent: null,
    eventTimer: 0,
    tutorialStep: 0,
  };
}