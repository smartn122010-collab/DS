import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield } from 'lucide-react';

interface SplashViewProps {
  onComplete: () => void;
  key?: string;
}

export default function SplashView({ onComplete }: SplashViewProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2800);
    return () => clearTimeout(timer);
  }, [onComplete]);

  // Floating background bubbles
  const bubbleCount = 15;
  const bubbles = Array.from({ length: bubbleCount }).map((_, i) => ({
    id: i,
    size: Math.random() * 60 + 20,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 6 + 4,
    delay: Math.random() * 2,
  }));

  return (
    <div className="relative w-full h-screen bg-linear-to-b from-primary-950 via-emerald-900 to-primary-950 flex flex-col items-center justify-center overflow-hidden select-none select-none">
      {/* Floating Animated Bubbles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-45">
        {bubbles.map((b) => (
          <motion.div
            key={b.id}
            className="absolute rounded-full bg-linear-to-tr from-emerald-400/20 to-green-300/10 border border-emerald-300/20 backdrop-blur-xs"
            style={{
              width: b.size,
              height: b.size,
              left: `${b.x}%`,
              top: `${b.y}%`,
            }}
            animate={{
              y: [0, -40, 0],
              x: [0, 15, 0],
              scale: [1, 1.12, 1],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: b.duration,
              delay: b.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Main Jumping & Springing DS Logo Emblem */}
      <div className="relative flex flex-col items-center justify-center z-10">
        <motion.div
          initial={{ scale: 0.2, y: 120, opacity: 0 }}
          animate={{
            scale: 1,
            y: 0,
            opacity: 1,
          }}
          transition={{
            type: 'spring',
            stiffness: 140,
            damping: 12,
          }}
          className="relative w-44 h-44 rounded-full flex items-center justify-center bg-radial from-emerald-800 to-emerald-950 shadow-3d-emerald border-4 border-amber-400 cursor-pointer"
        >
          {/* Internal rotating glowing rings */}
          <motion.div
            className="absolute inset-1 rounded-full border border-amber-450/30"
            animate={{ rotate: 360 }}
            transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute inset-3 rounded-full border border-dashed border-white/20"
            animate={{ rotate: -360 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          />

          {/* Glow bubble effect on the emblem */}
          <div className="absolute top-2 left-6 w-10 h-6 bg-white/20 rounded-full blur-xs transform -rotate-12" />

          {/* Core DS Letters */}
          <span className="font-display font-black text-6xl text-amber-300 tracking-widest drop-shadow-lg">
            DS
          </span>
        </motion.div>

        {/* Text Details below Logo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="mt-8 text-center"
        >
          <h1 className="font-display text-3xl font-bold tracking-wider text-white">
            Document Store
          </h1>
          <p className="text-emerald-200/80 text-sm mt-2 tracking-wide font-medium">
            Secure · Store · Access Anytime
          </p>
        </motion.div>

        {/* Loading Ring */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 1.6 }}
          className="mt-12 flex flex-col items-center gap-3"
        >
          <div className="relative w-10 h-10">
            <svg className="w-full h-full animate-spin text-emerald-300" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <span className="text-emerald-300/60 font-mono text-xs tracking-widest animate-pulse">
            LOADING SECURE SYSTEM...
          </span>
        </motion.div>
      </div>

      {/* Safety Bottom Label */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="absolute bottom-6 flex items-center justify-center gap-2 text-emerald-300/50 text-xs font-medium"
      >
        <Shield className="w-3.5 h-3.5 text-emerald-400" />
        <span>Your security is 100% fortified</span>
      </motion.div>
    </div>
  );
}
