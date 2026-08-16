import { useEffect, useRef, useCallback } from 'react';
import type { Player, GameState } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';
import {
  resetEngine, customers, floatingTexts, particles, keys, dpadActive, lastTime,
  drawMarket, drawPlayer, drawCustomers, drawFloatingTextsFn, drawParticlesFn, drawDpad, updateGame,
} from '../game/gameEngine';

interface GameCanvasProps {
  state: GameState;
  onUpdateState: (partial: Partial<GameState>) => void;
  onOpenShop: () => void;
  onOpenSupplier: () => void;
  isPaused: boolean;
  eventMultiplier: number;
}

export default function GameCanvas({ state, onUpdateState, onOpenShop, onOpenSupplier, isPaused, eventMultiplier }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const playerRef = useRef<Player>({ ...state.player });
  const shopTierRef = useRef(state.shopTier);
  const dayRef = useRef(state.day);
  const invRef = useRef(state.inventory);
  const lvlRef = useRef(state.currentLevel);

  useEffect(() => { playerRef.current = { ...state.player }; }, [state.player]);
  useEffect(() => { shopTierRef.current = state.shopTier; }, [state.shopTier]);
  useEffect(() => { dayRef.current = state.day; }, [state.day]);
  useEffect(() => { invRef.current = { ...state.inventory }; }, [state.inventory]);
  useEffect(() => { lvlRef.current = state.currentLevel; }, [state.currentLevel]);

  useEffect(() => {
    resetEngine();
    playerRef.current = { ...state.player };
  }, []);

  const gameLoop = useCallback((dt: number) => {
    updateGame(dt, isPaused, playerRef.current, shopTierRef.current, lvlRef.current, eventMultiplier, onUpdateState, onOpenShop, onOpenSupplier, invRef.current);
  }, [isPaused, eventMultiplier, onUpdateState, onOpenShop, onOpenSupplier]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_WIDTH / rect.width;
      const scaleY = CANVAS_HEIGHT / rect.height;
      const tx = (touch.clientX - rect.left) * scaleX;
      const ty = (touch.clientY - rect.top) * scaleY;
      if (ty > CANVAS_HEIGHT * 0.7) touchStartRef.current = { x: tx, y: ty };
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (!touchStartRef.current) return;
      const touch = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_WIDTH / rect.width;
      const scaleY = CANVAS_HEIGHT / rect.height;
      const tx = (touch.clientX - rect.left) * scaleX;
      const ty = (touch.clientY - rect.top) * scaleY;
      const dx = tx - touchStartRef.current.x;
      const dy = ty - touchStartRef.current.y;
      const threshold = 20;
      dpadActive.up = dy < -threshold;
      dpadActive.down = dy > threshold;
      dpadActive.left = dx < -threshold;
      dpadActive.right = dx > threshold;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      touchStartRef.current = null;
      dpadActive.up = false; dpadActive.down = false; dpadActive.left = false; dpadActive.right = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': keys.up = true; break;
        case 'ArrowDown': case 's': keys.down = true; break;
        case 'ArrowLeft': case 'a': keys.left = true; break;
        case 'ArrowRight': case 'd': keys.right = true; break;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': keys.up = false; break;
        case 'ArrowDown': case 's': keys.down = false; break;
        case 'ArrowLeft': case 'a': keys.left = false; break;
        case 'ArrowRight': case 'd': keys.right = false; break;
      }
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let lt = 0;
    let animId: number;
    const loop = (time: number) => {
      const dt = lt ? Math.min((time - lt) / 1000, 0.05) : 0.016;
      lt = time;

      gameLoop(dt);

      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      drawMarket(ctx, shopTierRef.current, dayRef.current);
      drawCustomers(ctx, customers);
      drawPlayer(ctx, playerRef.current);
      drawFloatingTextsFn(ctx, floatingTexts);
      drawParticlesFn(ctx, particles);
      drawDpad(ctx);

      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameLoop]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="w-full max-w-[400px] mx-auto rounded-lg shadow-xl border-2 border-amber-700/50 touch-none"
      style={{ imageRendering: 'pixelated', aspectRatio: '2/3' }}
    />
  );
}