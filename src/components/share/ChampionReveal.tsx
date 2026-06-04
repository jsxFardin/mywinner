'use client';

import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { TEAM_BY_ID } from '@/data/teams';

export function ChampionReveal({ championId }: { championId: string }) {
  const team = TEAM_BY_ID[championId];
  const reduce = useReducedMotion();
  const fired = useRef(false);

  useEffect(() => {
    if (reduce || fired.current || !team) return;
    fired.current = true;
    const end = Date.now() + 1200;
    const colors = ['#22c55e', '#fde047', '#ffffff'];
    (function frame() {
      confetti({ particleCount: 4, angle: 60, spread: 70, origin: { x: 0 }, colors });
      confetti({ particleCount: 4, angle: 120, spread: 70, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }, [reduce, team]);

  if (!team) return null;

  return (
    <div className="flex flex-col items-center text-center">
      <motion.div
        initial={reduce ? false : { scale: 0, rotate: -20, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 14 }}
        className="text-7xl drop-shadow-lg sm:text-8xl"
      >
        {team.flag}
      </motion.div>
      <motion.p
        initial={reduce ? false : { y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="mt-2 text-xs font-bold uppercase tracking-[0.3em] text-yellow-400"
      >
        🏆 Your Champion
      </motion.p>
      <motion.h2
        initial={reduce ? false : { y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 18 }}
        className="font-display text-4xl font-extrabold text-white sm:text-6xl"
      >
        {team.name}
      </motion.h2>
    </div>
  );
}
