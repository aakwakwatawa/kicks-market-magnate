import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Sparkles, Play, RefreshCw, Volume2, VolumeX, ShoppingCart, Users, DollarSign, Star, Trophy, Wallet, Info } from 'lucide-react';
import GameCanvas from './components/GameCanvas';
import ShopOverlay from './components/ShopOverlay';
import { getDefaultGameState, SAVE_KEY } from './types';
import type { GameState } from './types';
import { STORY_LEVELS, MARKET_EVENTS } from './constants';
import { initAudio, startAmbientHum, stopAmbientHum, setMuted, getMuted, playLevelUpSound, playEventSound } from './utils/audio';
import { resetEngine } from './game/gameEngine';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(getDefaultGameState);
  const [screen, setScreen] = useState<'menu' | 'dialogue' | 'playing' | 'levelComplete'>('menu');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [overlay, setOverlay] = useState<{ open: boolean; mode: 'supplier' | 'shop' | 'upgrade' | 'story' | 'freeplay' | null }>({ open: false, mode: null });
  const [isPaused, setIsPaused] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [eventMultiplier, setEventMultiplier] = useState(1);
  const [eventNotification, setEventNotification] = useState<{ name: string; desc: string; icon: string; color: string } | null>(null);
  const [showTutorial, setShowTutorial] = useState(true);
  const dayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const eventTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const assistantTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load save
  useEffect(() => {
    initAudio();
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GameState;
        setGameState(parsed);
        if (parsed.gameMode === 'story') {
          setScreen('dialogue');
          setDialogueIndex(0);
        } else {
          setScreen('playing');
        }
      }
    } catch {}
  }, []);

  // Save game
  useEffect(() => {
    if (screen === 'playing') {
      localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
    }
  }, [gameState, screen]);

  // Day timer
  useEffect(() => {
    if (screen !== 'playing') return;
    dayTimerRef.current = setInterval(() => {
      setGameState(prev => ({ ...prev, day: prev.day + 1 }));
    }, 60000);
    return () => { if (dayTimerRef.current) clearInterval(dayTimerRef.current); };
  }, [screen]);

  // Random market events
  useEffect(() => {
    if (screen !== 'playing') return;
    const scheduleEvent = () => {
      const delay = 20000 + Math.random() * 30000;
      eventTimerRef.current = setTimeout(() => {
        const evt = MARKET_EVENTS[Math.floor(Math.random() * MARKET_EVENTS.length)];
        setEventNotification({ name: evt.name, desc: evt.description, icon: evt.icon, color: evt.color });
        setEventMultiplier(evt.multiplier);
        playEventSound();
        setTimeout(() => {
          setEventNotification(null);
          setEventMultiplier(1);
          scheduleEvent();
        }, evt.duration);
      }, delay);
    };
    scheduleEvent();
    return () => { if (eventTimerRef.current) clearTimeout(eventTimerRef.current); };
  }, [screen]);

  // Assistant auto-restock
  useEffect(() => {
    if (screen !== 'playing' || gameState.assistantCount <= 0) return;
    assistantTimerRef.current = setInterval(() => {
      const restockAmt = gameState.assistantCount;
      const newInv = { ...gameState.inventory };
      SHOES_FOR_RESTOCK.forEach(s => {
        newInv[s.id] = (newInv[s.id] || 0) + restockAmt;
      });
      setGameState(prev => ({ ...prev, inventory: newInv }));
    }, 30000);
    return () => { if (assistantTimerRef.current) clearInterval(assistantTimerRef.current); };
  }, [screen, gameState.assistantCount]);

  const updateState = useCallback((partial: Partial<GameState>) => {
    setGameState(prev => {
      const next = { ...prev };
      (Object.keys(partial) as (keyof GameState)[]).forEach(k => {
        const v = partial[k];
        if (v !== undefined) {
          if (k === 'inventory' && typeof v === 'object') {
            (next as any)[k] = { ...(prev.inventory), ...(v as Record<string, number>) };
          } else if (k === 'player' && typeof v === 'object') {
            (next as any)[k] = { ...(prev.player), ...(v as any) };
          } else if (k === 'money' || k === 'customersServed') {
            (next as any)[k] = (prev as any)[k] + (v as number);
          } else {
            (next as any)[k] = v;
          }
        }
      });
      return next;
    });
  }, []);

  const startGame = useCallback((mode: 'story' | 'freeplay') => {
    const fresh = getDefaultGameState();
    fresh.gameMode = mode;
    if (mode === 'freeplay') {
      fresh.currentLevel = 5;
      fresh.money = 10000;
    }
    setGameState(fresh);
    resetEngine();
    startAmbientHum();
    if (mode === 'story') {
      setScreen('dialogue');
      setDialogueIndex(0);
    } else {
      setScreen('playing');
    }
  }, []);

  const nextDialogue = useCallback(() => {
    const level = STORY_LEVELS[gameState.currentLevel - 1];
    if (!level) return;
    if (dialogueIndex < level.dialogue.length - 1) {
      setDialogueIndex(d => d + 1);
    } else {
      setScreen('playing');
    }
  }, [gameState.currentLevel, dialogueIndex]);

  const nextLevel = useCallback(() => {
    if (gameState.currentLevel >= 5) {
      // Game complete - unlock free play
      const fresh = getDefaultGameState();
      fresh.gameMode = 'freeplay';
      fresh.money = gameState.money;
      fresh.shopTier = gameState.shopTier;
      fresh.day = gameState.day;
      fresh.customersServed = gameState.customersServed;
      fresh.totalEarned = gameState.totalEarned;
      fresh.inventory = gameState.inventory;
      setGameState(fresh);
      setScreen('menu');
      playLevelUpSound();
      return;
    }
    const nextLvl = gameState.currentLevel + 1;
    const level = STORY_LEVELS[nextLvl - 1];
    if (!level) return;
    const fresh = getDefaultGameState();
    fresh.gameMode = 'story';
    fresh.currentLevel = nextLvl;
    fresh.money = gameState.money;
    fresh.shopTier = gameState.shopTier;
    fresh.speedLevel = gameState.speedLevel;
    fresh.capacityLevel = gameState.capacityLevel;
    fresh.assistantCount = gameState.assistantCount;
    fresh.marketingLevel = gameState.marketingLevel;
    fresh.inventory = gameState.inventory;
    fresh.day = gameState.day;
    fresh.totalEarned = gameState.totalEarned;
    fresh.reputation = gameState.reputation;
    setGameState(fresh);
    setDialogueIndex(0);
    setScreen('dialogue');
    playLevelUpSound();
  }, [gameState]);

  const toggleMute = () => {
    const newMuted = !muted;
    setMutedState(newMuted);
    setMuted(newMuted);
  };

  const resetGame = () => {
    setGameState(getDefaultGameState());
    setScreen('menu');
    resetEngine();
    stopAmbientHum();
    localStorage.removeItem(SAVE_KEY);
  };

  const openOverlay = (mode: 'supplier' | 'shop' | 'upgrade' | 'story' | 'freeplay') => {
    setOverlay({ open: true, mode });
    setIsPaused(true);
  };

  const closeOverlay = () => {
    setOverlay({ open: false, mode: null });
    setIsPaused(false);
  };

  const currentLevel = STORY_LEVELS[gameState.currentLevel - 1];

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-orange-900 flex flex-col items-center justify-center p-2 sm:p-4">
      {/* Title bar */}
      <div className="w-full max-w-md flex items-center justify-between mb-2">
        {screen === 'playing' && (
          <>
            <div className="flex items-center gap-2">
              <button onClick={() => openOverlay('story')} className="px-3 py-1.5 bg-amber-600/40 text-amber-200 rounded-lg text-xs font-medium hover:bg-amber-600/60">
                <Info className="w-3 h-3 inline mr-1" />{gameState.gameMode === 'story' ? 'Lv.' + gameState.currentLevel : 'Free'}
              </button>
              <button onClick={() => openOverlay('shop')} className="px-3 py-1.5 bg-amber-600/40 text-amber-200 rounded-lg text-xs font-medium hover:bg-amber-600/60">
                <ShoppingCart className="w-3 h-3 inline mr-1" />Shop
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-2 py-1 bg-amber-600/40 text-amber-200 rounded-lg text-xs font-bold">
                <Wallet className="w-3 h-3 inline mr-1" />{gameState.money.toLocaleString()}N
              </div>
              <button onClick={toggleMute} className="p-1.5 bg-amber-600/40 text-amber-200 rounded-lg hover:bg-amber-600/60">
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Main content */}
      <AnimatePresence mode="wait">
        {screen === 'menu' && (
          <motion.div key="menu" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-md text-center">
            <div className="mb-6">
              <motion.div initial={{ y: -20 }} animate={{ y: 0 }} className="text-6xl mb-3">👞</motion.div>
              <h1 className="text-3xl sm:text-4xl font-bold text-amber-300 drop-shadow-lg">Kano Market</h1>
              <h1 className="text-3xl sm:text-4xl font-bold text-yellow-300 drop-shadow-lg">Tycoon</h1>
              <p className="text-amber-200/70 text-sm mt-2">Build your shoe empire in the heart of Kano</p>
            </div>

            <div className="space-y-3 px-4">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => startGame('story')}
                className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl font-bold text-lg shadow-xl flex items-center justify-center gap-2">
                <Crown className="w-5 h-5" /> Story Mode
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => startGame('freeplay')}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl font-bold text-lg shadow-xl flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5" /> Free Play
              </motion.button>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 px-4">
              <div className="bg-amber-700/30 rounded-xl p-2 text-center">
                <div className="text-lg">👞</div>
                <div className="text-[10px] text-amber-200/70">Buy & Sell Shoes</div>
              </div>
              <div className="bg-amber-700/30 rounded-xl p-2 text-center">
                <div className="text-lg">📈</div>
                <div className="text-[10px] text-amber-200/70">Upgrade Shop</div>
              </div>
              <div className="bg-amber-700/30 rounded-xl p-2 text-center">
                <div className="text-lg">👑</div>
                <div className="text-[10px] text-amber-200/70">Grow Empire</div>
              </div>
            </div>

            {localStorage.getItem(SAVE_KEY) && (
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }}
                onClick={() => {
                  try {
                    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
                    setGameState(saved);
                    setScreen('playing');
                    startAmbientHum();
                  } catch {}
                }}
                className="mt-4 px-6 py-2 bg-amber-600/40 text-amber-200 rounded-xl text-sm font-medium hover:bg-amber-600/60">
                <Play className="w-3.5 h-3.5 inline mr-1" /> Continue Saved Game
              </motion.button>
            )}
          </motion.div>
        )}

        {screen === 'dialogue' && currentLevel && (
          <motion.div key="dialogue" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="w-full max-w-md">
            <div className="bg-gradient-to-b from-amber-800 to-amber-700 rounded-2xl p-6 shadow-2xl border border-amber-600/50">
              <div className="text-center mb-4">
                <div className="text-4xl mb-2">👞</div>
                <div className="text-amber-300 font-bold text-lg">Level {currentLevel.id}</div>
                <div className="text-amber-100 text-sm">{currentLevel.name}</div>
              </div>
              <div className="bg-amber-900/50 rounded-xl p-4 mb-4 min-h-[120px]">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">{currentLevel.dialogue[dialogueIndex]?.speaker === 'Alhaji Musa' ? '👨‍🦳' : '👩'}</div>
                  <div>
                    <div className="text-amber-300 font-bold text-xs mb-1">{currentLevel.dialogue[dialogueIndex]?.speaker}</div>
                    <p className="text-amber-100 text-sm leading-relaxed">{currentLevel.dialogue[dialogueIndex]?.text}</p>
                  </div>
                </div>
              </div>
              <motion.button whileTap={{ scale: 0.95 }}
                onClick={nextDialogue}
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-orange-400 text-white rounded-xl font-bold shadow-lg">
                {dialogueIndex < currentLevel.dialogue.length - 1 ? 'Continue ▶' : 'Start Playing! 🎮'}
              </motion.button>
            </div>
          </motion.div>
        )}

        {screen === 'playing' && (
          <motion.div key="game" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="w-full max-w-md relative">
            {/* Tutorial */}
            {showTutorial && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="absolute top-2 left-2 right-2 z-10 bg-amber-900/90 backdrop-blur-sm rounded-xl p-3 border border-amber-500/50">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
                  <div className="text-xs text-amber-100">
                    <strong className="text-amber-300">How to play:</strong> Walk to the <strong className="text-green-300">Supplier</strong> (top) to buy shoes, then walk to customers to sell them! Upgrade your shop to earn more.
                  </div>
                  <button onClick={() => setShowTutorial(false)} className="text-amber-300 hover:text-amber-100 shrink-0"><Sparkles className="w-4 h-4" /></button>
                </div>
              </motion.div>
            )}

            {/* Event notification */}
            <AnimatePresence>
              {eventNotification && (
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                  className="absolute top-16 left-2 right-2 z-10 bg-gradient-to-r from-purple-900/90 to-amber-900/90 backdrop-blur-sm rounded-xl p-3 border border-purple-500/50 text-center">
                  <div className="text-2xl mb-1">{eventNotification.icon}</div>
                  <div className="text-sm font-bold text-white">{eventNotification.name}</div>
                  <div className="text-xs text-amber-200">{eventNotification.desc}</div>
                </motion.div>
              )}
            </AnimatePresence>

            <GameCanvas
              state={gameState}
              onUpdateState={updateState}
              onOpenShop={() => openOverlay('shop')}
              onOpenSupplier={() => openOverlay('supplier')}
              isPaused={isPaused}
              eventMultiplier={eventMultiplier}
            />

            {/* Bottom action bar */}
            <div className="flex gap-2 mt-2">
              <button onClick={() => openOverlay('supplier')}
                className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-xl text-xs font-bold shadow-lg flex items-center justify-center gap-1">
                <ShoppingCart className="w-3.5 h-3.5" /> Buy Stock
              </button>
              <button onClick={() => openOverlay('upgrade')}
                className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-xs font-bold shadow-lg flex items-center justify-center gap-1">
                <Star className="w-3.5 h-3.5" /> Upgrade
              </button>
            </div>

            <div className="flex items-center justify-between mt-2 px-1">
              <div className="flex items-center gap-2 text-xs text-amber-300/70">
                <Users className="w-3 h-3" /> {gameState.customersServed}
                <DollarSign className="w-3 h-3 ml-1" /> {gameState.totalEarned.toLocaleString()}
              </div>
              <button onClick={resetGame}
                className="text-xs text-amber-400/60 hover:text-amber-300 flex items-center gap-1">
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlays */}
      <ShopOverlay
        open={overlay.open}
        mode={overlay.mode}
        state={gameState}
        onClose={closeOverlay}
        onUpdateState={updateState}
        onNextLevel={nextLevel}
      />

      {/* Footer */}
      <motion.div className="mt-4 text-[10px] text-amber-400/40 text-center">
        Kantin Kwari Market, Kano, Nigeria
      </motion.div>
    </div>
  );
}

const SHOES_FOR_RESTOCK = [
  { id: 'sandals' }, { id: 'slippers' }, { id: 'boots' }, { id: 'luxury' },
];