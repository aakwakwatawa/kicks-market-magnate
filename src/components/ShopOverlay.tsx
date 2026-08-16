import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, TrendingUp, X, Crown, Sparkles, ArrowUp, Users, Check, Wallet } from 'lucide-react';
import { SHOES, SHOP_TIERS, UPGRADES, STORY_LEVELS } from '../constants';
import { playCoinSound, playPurchaseSound, playUpgradeSound, playLevelUpSound } from '../utils/audio';
import type { GameState } from '../types';

interface Props {
  open: boolean;
  mode: 'supplier' | 'shop' | 'upgrade' | 'story' | 'freeplay' | null;
  state: GameState;
  onClose: () => void;
  onUpdateState: (partial: Partial<GameState>) => void;
  onNextLevel: () => void;
}

export default function ShopOverlay({ open, mode, state, onClose, onUpdateState, onNextLevel }: Props) {
  const [tab, setTab] = useState<'shop' | 'upgrade'>('shop');
  const cap = 10 + state.capacityLevel * 5;
  const stock = Object.values(state.inventory).reduce((a, b) => a + b, 0);
  const nextTier = state.shopTier + 1 < SHOP_TIERS.length ? SHOP_TIERS[state.shopTier + 1] : null;

  const revenue = useMemo(() => SHOES.reduce((s, x) => s + (state.inventory[x.id] || 0) * x.sellPrice, 0), [state.inventory]);

  const buyShoe = (id: string, c: number) => {
    if (state.money < c || stock >= cap) return;
    onUpdateState({ money: state.money - c, inventory: { ...state.inventory, [id]: (state.inventory[id] || 0) + 1 } });
    playPurchaseSound();
  };

  const buyUpg = (u: typeof UPGRADES[0]) => {
    const cost = Math.floor(u.cost * Math.pow(1.5, u.level));
    const key = u.id === 'speed' ? 'speedLevel' : u.id === 'capacity' ? 'capacityLevel' : u.id === 'assistant' ? 'assistantCount' : 'marketingLevel';
    if (state.money < cost || u.level >= u.maxLevel) return;
    onUpdateState({ money: state.money - cost, [key]: (state[key as keyof GameState] as number) + 1 });
    playUpgradeSound();
  };

  const buyTier = () => {
    if (!nextTier || state.money < nextTier.cost) return;
    onUpdateState({ money: state.money - nextTier.cost, shopTier: state.shopTier + 1 });
    playLevelUpSound();
  };

  const level = STORY_LEVELS[state.currentLevel - 1];

  return (
    <AnimatePresence>
      {open && mode && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose} onTouchEnd={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <motion.div initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-md bg-gradient-to-t from-amber-50 to-white rounded-t-2xl sm:rounded-2xl p-5 max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                {mode === 'supplier' && <ShoppingCart className="w-5 h-5 text-emerald-600" />}
                {mode === 'shop' && <ShoppingCart className="w-5 h-5 text-amber-600" />}
                {mode === 'upgrade' && <TrendingUp className="w-5 h-5 text-indigo-600" />}
                {mode === 'story' && <Crown className="w-5 h-5 text-amber-500" />}
                {mode === 'freeplay' && <Sparkles className="w-5 h-5 text-purple-500" />}
                <h2 className="text-lg font-bold text-gray-800">
                  {mode === 'supplier' && 'Supplier - Buy Stock'}
                  {(mode === 'shop' || mode === 'upgrade') && 'Shop Management'}
                  {mode === 'story' && 'Story Progress'}
                  {mode === 'freeplay' && 'Free Play Stats'}
                </h2>
              </div>
              <button onClick={onClose} onTouchEnd={(e) => { e.preventDefault(); onClose(); }}
                className="p-1.5 rounded-full hover:bg-amber-100 active:scale-90 transition-transform"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="flex items-center justify-between bg-amber-100/70 rounded-xl px-4 py-2.5 mb-4">
              <div className="flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-amber-600" />
                <span className="font-bold text-amber-800">{state.money.toLocaleString()} Naira</span>
              </div>
              <div className="text-xs text-amber-600">Day {state.day} | Tier {state.shopTier + 1}</div>
            </div>

            {/* SUPPLIER */}
            {mode === 'supplier' && (
              <div className="space-y-3">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-500">Stock: {stock}/{cap}</span>
                  <span className="text-xs text-gray-400">Potential: {revenue.toLocaleString()}N</span>
                </div>
                {SHOES.map(shoe => {
                  const canBuy = state.money >= shoe.buyPrice && stock < cap;
                  return (
                    <div key={shoe.id} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-amber-100">
                      <div className="text-2xl">{shoe.emoji}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm">{shoe.name}</div>
                        <div className="text-xs text-gray-500">Buy: {shoe.buyPrice}N | Sell: {shoe.sellPrice}N</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-400 mb-1">{state.inventory[shoe.id] || 0}</div>
                        <button onClick={() => buyShoe(shoe.id, shoe.buyPrice)} disabled={!canBuy}
                          className="px-3 py-1.5 bg-emerald-500 text-white text-xs rounded-lg font-medium disabled:opacity-50">Buy</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* SHOP / UPGRADE */}
            {(mode === 'shop' || mode === 'upgrade') && (
              <div>
                <div className="flex gap-1 bg-amber-100 rounded-lg p-1 mb-4">
                  <button onClick={() => setTab('shop')}
                    className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${tab === 'shop' ? 'bg-white text-amber-800 shadow-sm' : 'text-amber-600'}`}>Shop Tier</button>
                  <button onClick={() => setTab('upgrade')}
                    className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${tab === 'upgrade' ? 'bg-white text-amber-800 shadow-sm' : 'text-amber-600'}`}>Upgrades</button>
                </div>
                {tab === 'shop' && (
                  <div className="space-y-3">
                    <div className="bg-amber-50 rounded-xl p-3 border border-amber-200">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-semibold">{SHOP_TIERS[state.shopTier].name}</div>
                          <div className="text-xs text-gray-500">{SHOP_TIERS[state.shopTier].description}</div>
                        </div>
                        <div className="text-right"><div className="text-xs text-gray-400">Tier</div><div className="font-bold text-lg text-amber-600">{state.shopTier + 1}</div></div>
                      </div>
                    </div>
                    {nextTier ? (
                      <div className="bg-white rounded-xl p-3 border border-amber-100">
                        <div className="flex justify-between mb-2">
                          <div>
                            <div className="font-semibold text-sm"><ArrowUp className="w-3.5 h-3.5 inline text-amber-500" /> {nextTier.name}</div>
                            <div className="text-xs text-gray-500">{nextTier.description}</div>
                          </div>
                          <div className="text-right"><div className="text-xs text-gray-400">Cost</div><div className="font-bold text-lg text-red-500">{nextTier.cost.toLocaleString()}N</div></div>
                        </div>
                        <button onClick={buyTier} disabled={state.money < nextTier.cost}
                          className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold text-sm disabled:opacity-50 shadow-lg">
                          {state.money >= nextTier.cost ? 'Upgrade Shop!' : 'Need ' + (nextTier.cost - state.money).toLocaleString() + ' more'}
                        </button>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-amber-600">
                        <Crown className="w-10 h-10 mx-auto mb-2 text-amber-400" />
                        <div className="font-bold">Grand Kano Plaza - Max Tier!</div>
                      </div>
                    )}
                  </div>
                )}
                {tab === 'upgrade' && (
                  <div className="space-y-3">
                    {UPGRADES.map(u => {
                      const lvl = u.id === 'speed' ? state.speedLevel : u.id === 'capacity' ? state.capacityLevel : u.id === 'assistant' ? state.assistantCount : state.marketingLevel;
                      const cost = Math.floor(u.cost * Math.pow(1.5, lvl));
                      const maxed = lvl >= u.maxLevel;
                      return (
                        <div key={u.id} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-amber-100">
                          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                            {u.id === 'speed' && <ArrowUp className="w-5 h-5 text-amber-600" />}
                            {u.id === 'capacity' && <ShoppingCart className="w-5 h-5 text-amber-600" />}
                            {u.id === 'assistant' && <Users className="w-5 h-5 text-amber-600" />}
                            {u.id === 'marketing' && <Sparkles className="w-5 h-5 text-amber-600" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm">{u.name}</div>
                            <div className="text-xs text-gray-500">Lvl {lvl}/{u.maxLevel}</div>
                          </div>
                          <div className="text-right">
                            {maxed ? <div className="text-xs text-green-600 font-medium">MAXED</div> : (
                              <button onClick={() => buyUpg(u)} disabled={state.money < cost}
                                className="px-3 py-1.5 bg-indigo-500 text-white text-xs rounded-lg font-medium disabled:opacity-50">{cost.toLocaleString()}N</button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* STORY */}
            {mode === 'story' && level && (
              <div className="space-y-3">
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-200">
                  <div className="flex justify-between mb-2">
                    <div className="font-bold"><Crown className="w-4 h-4 inline text-amber-500 mr-1" />Level {level.id}: {level.name}</div>
                    <div className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">{level.id}/5</div>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{level.description}</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Money: {state.money.toLocaleString()}/{level.targetMoney.toLocaleString()}</span>
                      <span className={state.money >= level.targetMoney ? 'text-green-600 font-bold' : 'text-gray-400'}>{Math.round((state.money / level.targetMoney) * 100)}%</span>
                    </div>
                    <div className="w-full h-2 bg-amber-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-400 to-green-500 rounded-full transition-all" style={{ width: Math.min(100, (state.money / level.targetMoney) * 100) + '%' }} />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Customers: {state.customersServed}/{level.targetCustomers}</span>
                      <span className={state.customersServed >= level.targetCustomers ? 'text-green-600 font-bold' : 'text-gray-400'}>{Math.round((state.customersServed / level.targetCustomers) * 100)}%</span>
                    </div>
                    <div className="w-full h-2 bg-amber-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-400 to-purple-500 rounded-full transition-all" style={{ width: Math.min(100, (state.customersServed / level.targetCustomers) * 100) + '%' }} />
                    </div>
                  </div>
                  {state.money >= level.targetMoney && state.customersServed >= level.targetCustomers && (
                    <motion.button initial={{ scale: 0.9 }} animate={{ scale: 1 }} whileTap={{ scale: 0.95 }}
                      onClick={onNextLevel}
                      className="w-full mt-3 py-3 bg-gradient-to-r from-amber-400 to-green-500 text-white rounded-xl font-bold shadow-lg">
                      <Crown className="w-4 h-4 inline mr-1" /> Advance to Next Level!
                    </motion.button>
                  )}
                </div>
                <div className="bg-white rounded-xl p-3 border border-amber-100">
                  <div className="font-semibold text-sm mb-2">Objectives</div>
                  <div className="flex items-center gap-2 text-sm"><Check className={`w-4 h-4 ${state.money >= level.targetMoney ? 'text-green-500' : 'text-gray-300'}`} /><span className="text-gray-600">Earn {level.targetMoney.toLocaleString()} Naira</span></div>
                  <div className="flex items-center gap-2 text-sm mt-1"><Check className={`w-4 h-4 ${state.customersServed >= level.targetCustomers ? 'text-green-500' : 'text-gray-300'}`} /><span className="text-gray-600">Serve {level.targetCustomers} customers</span></div>
                </div>
              </div>
            )}

            {/* FREE PLAY */}
            {mode === 'freeplay' && (
              <div className="space-y-3">
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                  <div className="flex items-center gap-2 mb-2"><Sparkles className="w-5 h-5 text-purple-500" /><div className="font-bold">Free Play Mode</div></div>
                  <p className="text-sm text-gray-600">No limits. Keep growing your shoe empire!</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white rounded-xl p-3 border text-center"><div className="text-2xl font-bold text-amber-600">{state.day}</div><div className="text-xs text-gray-500">Days</div></div>
                  <div className="bg-white rounded-xl p-3 border text-center"><div className="text-2xl font-bold text-green-600">{state.totalEarned.toLocaleString()}</div><div className="text-xs text-gray-500">Total Earned</div></div>
                  <div className="bg-white rounded-xl p-3 border text-center"><div className="text-2xl font-bold text-blue-600">{state.customersServed}</div><div className="text-xs text-gray-500">Customers</div></div>
                  <div className="bg-white rounded-xl p-3 border text-center"><div className="text-2xl font-bold text-purple-600">{SHOP_TIERS[state.shopTier].name}</div><div className="text-xs text-gray-500">Shop</div></div>
                </div>
              </div>
            )}

            <button onClick={onClose} onTouchEnd={(e) => { e.preventDefault(); onClose(); }}
              className="w-full mt-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-200 active:scale-[0.98] transition-transform">Close</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}