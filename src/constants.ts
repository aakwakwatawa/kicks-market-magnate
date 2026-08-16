import type { ShoeItem, ShopUpgrade, StoryLevel, MarketEvent } from './types';

export const SHOES: ShoeItem[] = [
  { id: 'sandals', name: 'Leather Sandals', description: 'Simple handcrafted leather sandals', buyPrice: 150, sellPrice: 300, emoji: '🩴', color: '#8B6914', tier: 1 },
  { id: 'slippers', name: 'Embroidered Slippers', description: 'Beautiful Nigerian embroidered slippers', buyPrice: 350, sellPrice: 700, emoji: '👡', color: '#4A0080', tier: 2 },
  { id: 'boots', name: 'Kano Royal Boots', description: 'Premium Kano leather boots with gold trim', buyPrice: 800, sellPrice: 1600, emoji: '👢', color: '#8B0000', tier: 3 },
  { id: 'luxury', name: 'Luxury Leather Shoes', description: 'Exquisite handcrafted luxury footwear', buyPrice: 2000, sellPrice: 4000, emoji: '👞', color: '#1A1A2E', tier: 4 },
];

export const SHOP_TIERS: { name: string; description: string; cost: number; displayCapacity: number }[] = [
  { name: 'Street Tray', description: 'A humble wooden tray on the roadside', cost: 0, displayCapacity: 3 },
  { name: 'Market Kiosk', description: 'A small wooden stall in Kantin Kwari', cost: 5000, displayCapacity: 6 },
  { name: 'Covered Stall', description: 'A covered shop with colorful umbrellas', cost: 15000, displayCapacity: 10 },
  { name: 'Two-Story Boutique', description: 'A two-story boutique with prime location', cost: 50000, displayCapacity: 15 },
  { name: 'Grand Kano Plaza', description: 'The grandest footwear plaza in all Kano', cost: 150000, displayCapacity: 25 },
];

export const UPGRADES: ShopUpgrade[] = [
  { id: 'speed', name: 'Nike Feet', description: 'Move faster around the market', cost: 1000, level: 0, maxLevel: 5, effect: '+20% movement speed', category: 'speed' },
  { id: 'capacity', name: 'Bigger Bag', description: 'Carry more inventory at once', cost: 1500, level: 0, maxLevel: 5, effect: '+5 inventory slots', category: 'capacity' },
  { id: 'assistant', name: 'Dan Kwari Apprentice', description: 'Hire an assistant to help restock', cost: 8000, level: 0, maxLevel: 3, effect: 'Auto-restock every 30s', category: 'assistant' },
  { id: 'marketing', name: 'Market Advertising', description: 'Attract more customers', cost: 5000, level: 0, maxLevel: 5, effect: '+15% customer traffic', category: 'marketing' },
];

export const STORY_LEVELS: StoryLevel[] = [
  {
    id: 1,
    name: 'First Steps in Kantin Kwari',
    description: 'Start with a tray on the famous Kano shoe market street. Earn enough to buy a proper kiosk!',
    targetMoney: 2000,
    targetCustomers: 5,
    requiredUpgrades: [],
    dialogue: [
      { speaker: "Alhaji Musa", text: "Sannu! Welcome to Kantin Kwari, the heart of Kano's shoe trade!" },
      { speaker: "Alhaji Musa", text: "I'm Alhaji Musa. I've been selling shoes here for 30 years. Start with this tray and these sandals." },
      { speaker: "Alhaji Musa", text: "Walk up to customers, show them your shoes, and make sales. Earn 2000 Naira and serve 5 customers to advance!" },
    ],
    unlockMessage: "You've earned your first kiosk! Welcome to the market!",
  },
  {
    id: 2,
    name: 'The Kiosk Years',
    description: 'You now have a small wooden kiosk. Expand your inventory and build your reputation.',
    targetMoney: 8000,
    targetCustomers: 15,
    requiredUpgrades: ['speed'],
    dialogue: [
      { speaker: "Alhaji Musa", text: "Kai! You're a natural! Now that you have a kiosk, you need to stock more variety." },
      { speaker: "Binta", text: "Assalamu Alaikum! I'm Binta, one of your first customers. The embroidered slippers are very popular this season!" },
      { speaker: "Alhaji Musa", text: "Upgrade your speed and buy some embroidered slippers from the supplier. Earn 8000 Naira!" },
    ],
    unlockMessage: "Your kiosk is thriving! Time for a covered stall!",
  },
  {
    id: 3,
    name: 'Covered Stall Empire',
    description: 'With a covered stall, you attract more customers. Master the art of the sale!',
    targetMoney: 30000,
    targetCustomers: 30,
    requiredUpgrades: ['capacity', 'marketing'],
    dialogue: [
      { speaker: "Binta", text: "Masha Allah! Your stall is the talk of the market!" },
      { speaker: "Alhaji Musa", text: "Now you need a bigger bag to carry more shoes, and some marketing to draw in the crowds." },
      { speaker: "Binta", text: "The Kano Royal Boots are what the wealthy merchants want. Stock up!" },
    ],
    unlockMessage: "Your covered stall is a landmark! Now for the big leagues!",
  },
  {
    id: 4,
    name: 'Boutique on the Rise',
    description: 'You own a two-story boutique. Hire assistants and manage a growing empire.',
    targetMoney: 100000,
    targetCustomers: 50,
    requiredUpgrades: ['assistant'],
    dialogue: [
      { speaker: "Alhaji Musa", text: "Alhamdulillah! Look at you now! Two stories!" },
      { speaker: "Binta", text: "The luxury leather shoes are selling like hot cakes. But you need help managing it all." },
      { speaker: "Alhaji Musa", text: "Hire a Dan Kwari apprentice. They'll help restock when you're busy serving customers." },
    ],
    unlockMessage: "Your boutique is a Kano landmark! The grand plaza awaits!",
  },
  {
    id: 5,
    name: 'Grand Kano Footwear Plaza',
    description: 'The ultimate goal! Own the Grand Kano Footwear Plaza and become the shoe king of Kano!',
    targetMoney: 500000,
    targetCustomers: 100,
    requiredUpgrades: ['assistant', 'marketing', 'speed', 'capacity'],
    dialogue: [
      { speaker: "Alhaji Musa", text: "This is it! The Grand Kano Footwear Plaza! I knew you had it in you!" },
      { speaker: "Binta", text: "The entire city comes to you for shoes now. You're a legend!" },
      { speaker: "Alhaji Musa", text: "One final challenge: earn 500,000 Naira and serve 100 customers. Show Kano who's the boss!" },
    ],
    unlockMessage: "Congratulations! You are the Shoe King of Kano! Free Play mode now unlocked!",
  },
];

export const MARKET_EVENTS: MarketEvent[] = [
  { id: 'price_surge', name: 'Price Surge!', description: 'Shoe prices are up! Double profits!', duration: 15000, effect: 'price_surge', multiplier: 2, color: '#FFD700', icon: '📈' },
  { id: 'customer_boom', name: 'Market Festival!', description: 'The market is packed with shoppers!', duration: 20000, effect: 'customer_boom', multiplier: 3, color: '#FF6B35', icon: '🎉' },
  { id: 'rainstorm', name: 'Sudden Rainstorm!', description: 'Customers are scarce. Wait it out.', duration: 12000, effect: 'rainstorm', multiplier: 0.3, color: '#4A90D9', icon: '🌧️' },
  { id: 'vip_frenzy', name: 'VIP Shoppers!', description: 'Wealthy customers are here! Big tips!', duration: 18000, effect: 'vip_frenzy', multiplier: 5, color: '#9B59B6', icon: '👑' },
];

export const CUSTOMER_NAMES = [
  'Amina', 'Chidi', 'Fatima', 'Gambo', 'Hauwa', 'Ibrahim', 'Jumai', 'Kelechi',
  'Lami', 'Musa', 'Ngozi', 'Obinna', 'Patience', 'Rashida', 'Sadiq', 'Tunde',
  'Umar', 'Zainab', 'Abdul', 'Blessing',
];

export const MAX_CUSTOMERS = 6;
export const CUSTOMER_SPAWN_INTERVAL = 4000;
export const CANVAS_WIDTH = 400;
export const CANVAS_HEIGHT = 600;
export const STALL_X = 200;
export const STALL_Y = 400;
export const SUPPLIER_X = 200;
export const SUPPLIER_Y = 100;

export function getUpgradeCost(upgrade: ShopUpgrade): number {
  return Math.floor(upgrade.cost * Math.pow(1.5, upgrade.level));
}

export function getShopTierCost(tier: number): number {
  return SHOP_TIERS[tier]?.cost ?? Infinity;
}