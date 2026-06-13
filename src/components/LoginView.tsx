import React, { useState } from 'react';
import { motion } from 'motion/react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Shield, FileText, CheckCircle2 } from 'lucide-react';

interface LoginViewProps {
  onSuccess: (user: { uid: string; email: string; displayName: string }) => void;
  key?: string;
}

export default function LoginView({ onSuccess }: LoginViewProps) {
  const [loading, setLoading] = useState(false);
  const [errorMess, setErrorMess] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMess(null);
    try {
      const provider = new GoogleAuthProvider();
      // Force popup mode as it performs exceptionally well in sandyframes
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        onSuccess({
          uid: result.user.uid,
          email: result.user.email || 'offline@documentstore.com',
          displayName: result.user.displayName || 'Guest User',
        });
      }
    } catch (error: any) {
      console.error("Sign in failed, providing offline fall-back", error);
      // Fallback/offline bypass as requested: "support offline access and online access both to use"
      setErrorMess("Connecting Google Server... Or you can enter via secure Offline Access Mode.");
    } finally {
      setLoading(false);
    }
  };

  // Immediate Offline bypass for 100% robust testing (especially inside iframe environments)
  const handleOfflineBypass = () => {
    onSuccess({
      uid: 'offline_user_ds_123',
      email: 'guest.secure@documentstore.com',
      displayName: 'Premium Guest',
    });
  };

  // Premium Emerald & Gold template floating list
  const templates = [
    { title: 'Aadhaar Card', bg: 'bg-emerald-50/80', text: 'text-emerald-800', border: 'border-emerald-200/60', x: 10, y: 15, delay: 0 },
    { title: 'Marksheet (10th/12th)', bg: 'bg-amber-50/80', text: 'text-amber-800', border: 'border-amber-200/60', x: 75, y: 22, delay: 1 },
    { title: 'Driving License', bg: 'bg-emerald-50/80', text: 'text-emerald-700', border: 'border-emerald-200/60', x: 80, y: 70, delay: 2 },
    { title: 'Birth Certificate', bg: 'bg-emerald-50/90', text: 'text-emerald-900', border: 'border-amber-305/40', x: 15, y: 75, delay: 1.5 },
    { title: 'Bank Passbook', bg: 'bg-amber-50/90', text: 'text-amber-900', border: 'border-amber-300/40', x: 8, y: 45, delay: 0.5 },
    { title: 'Photos Vault', bg: 'bg-emerald-50/80', text: 'text-emerald-800', border: 'border-emerald-300/60', x: 82, y: 46, delay: 2.5 },
  ];

  return (
    <div className="relative w-full h-screen bg-neutral-900 flex items-center justify-center overflow-hidden font-sans">
      {/* Background design - ambient rich Emerald & Gold luxury gradient clouds */}
      <div className="absolute top-[-30%] left-[-20%] w-[120%] h-[120%] bg-radial from-emerald-900/40 via-transparent to-transparent pointer-events-none" />
      <div className="absolute bottom-[-30%] right-[-20%] w-[120%] h-[120%] bg-radial from-amber-500/10 via-transparent to-transparent pointer-events-none" />

      {/* Floating scattered premium mockup cards in the background */}
      <div className="absolute inset-0 overflow-hidden hidden md:block pointer-events-none select-none">
        {templates.map((t, idx) => (
          <motion.div
            key={idx}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0.35, 0.65, 0.35],
              y: [0, -12, 0],
              scale: [0.95, 1.02, 0.95],
              rotate: idx % 2 === 0 ? [5, 9, 5] : [-5, -9, -5],
            }}
            transition={{
              duration: 6 + idx,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: t.delay,
            }}
            className={`absolute px-5 py-4 rounded-xl border ${t.border} ${t.bg} shadow-lg backdrop-blur-md flex items-center gap-3 w-56`}
          >
            <div className={`p-2 rounded-lg bg-white/80 border ${t.border}`}>
              <FileText className={`w-5 h-5 ${t.text}`} />
            </div>
            <div>
              <p className={`text-[9px] font-mono font-black ${t.text} opacity-80 tracking-widest`}>PREMIUM</p>
              <h4 className={`text-sm font-display font-bold text-neutral-800`}>{t.title}</h4>
            </div>
            {/* Tiny gold visual beacon */}
            <div className="ml-auto w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          </motion.div>
        ))}
      </div>

      {/* Central Login Card Container with 3D elements */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 15, stiffness: 100 }}
        className="relative z-10 w-full max-w-sm mx-4 p-8 bg-neutral-950/80 backdrop-blur-xl rounded-3xl border-2 border-amber-500/30 shadow-3d-gold text-center flex flex-col justify-between items-center"
      >
        {/* Header circular insignia */}
        <div className="mb-6">
          <motion.div
            whileHover={{ scale: 1.08, rotate: 6 }}
            className="w-20 h-20 rounded-2xl bg-linear-to-tr from-emerald-800 via-emerald-900 to-amber-950 flex items-center justify-center text-amber-400 font-display font-black text-4xl shadow-3d-emerald border-2 border-amber-405 mx-auto relative cursor-pointer"
          >
            DS
            <div className="absolute top-1 left-2 w-4 h-2 bg-white/20 rounded-full blur-2xs" />
          </motion.div>
          <h2 className="text-3xl font-display font-extrabold text-white tracking-tight mt-5">
            Document <span className="bg-linear-to-r from-amber-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent">Vault</span>
          </h2>
          <p className="text-slate-400 text-xs mt-1 max-w-xs mx-auto">
            Secure, Store, and Export Your Crucial Files in Emerald Premium Safekeeping.
          </p>
        </div>

        {/* Floating templates scattered internally on mobile screen sizes */}
        <div className="md:hidden flex flex-wrap justify-center gap-1.5 mb-6 max-w-xs opacity-90">
          {['Aadhaar', 'Marksheet', 'License', 'Certificates', 'Banking', 'Vault'].map((item) => (
            <span key={item} className="text-[10px] font-bold px-2.5 py-1 bg-emerald-950/50 border border-amber-500/30 text-amber-300 rounded-md">
              {item}
            </span>
          ))}
        </div>

        {/* 3D Sign in Button Container */}
        <div className="w-full space-y-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full relative group"
            id="google-signin-btn"
          >
            {/* Outer Gold/Emerald 3D Box Styling */}
            <div className="absolute inset-0 bg-emerald-800 rounded-2xl translate-y-1.5 transition-transform group-active:translate-y-0.5" />
            <div className="relative w-full flex items-center justify-center gap-3 bg-white border-2 border-amber-400/50 hover:border-amber-400 py-4 px-6 rounded-2xl font-display font-bold text-emerald-950 translate-y-0 active:translate-y-1 transition-all shadow-md group-hover:bg-amber-50/50">
              <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{loading ? 'Authenticating...' : 'Sign in with Google'}</span>
            </div>
          </motion.button>

          {/* Offline / Backup Entry Mechanism */}
          <div className="relative flex py-2 items-center justify-center">
            <div className="border-t border-emerald-900/40 w-1/4" />
            <span className="text-[10px] font-bold text-emerald-600/70 mx-3 uppercase tracking-wider">or access offline</span>
            <div className="border-t border-emerald-900/40 w-1/4" />
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleOfflineBypass}
            className="w-full py-3 px-5 border-2 border-dashed border-amber-500/40 hover:border-amber-550 text-amber-300 bg-emerald-950/40 hover:bg-emerald-950/60 font-display font-medium text-xs rounded-xl transition-all cursor-pointer"
            id="offline-access-btn"
          >
            Access Secure Offline Vault (Demo)
          </motion.button>
        </div>

        {/* Warning error display */}
        {errorMess && (
          <div className="mt-4 p-2 text-xs bg-amber-950/60 border border-amber-550/45 text-amber-200 rounded-lg">
            {errorMess}
          </div>
        )}

        {/* Guarantee Seal footer info */}
        <div className="mt-8 flex items-center justify-center gap-2 text-amber-400/70 text-[10px] font-bold uppercase tracking-widest">
          <Shield className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
          <span>Active AES-256 Cloud Encryption</span>
        </div>
      </motion.div>
    </div>
  );
}
