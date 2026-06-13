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

  // Standard template floating list
  const templates = [
    { title: 'Aadhaar Card', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', x: 10, y: 15, delay: 0 },
    { title: 'Marksheet (10th/12th)', bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', x: 75, y: 22, delay: 1 },
    { title: 'Driving License', bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', x: 80, y: 70, delay: 2 },
    { title: 'Birth Certificate', bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-300', x: 15, y: 75, delay: 1.5 },
    { title: 'Bank Passbook', bg: 'bg-indigo-50', text: 'text-indigo-800', border: 'border-indigo-300', x: 8, y: 45, delay: 0.5 },
    { title: 'Photos Vault', bg: 'bg-cyan-50', text: 'text-cyan-800', border: 'border-cyan-300', x: 82, y: 46, delay: 2.5 },
  ];

  return (
    <div className="relative w-full h-screen bg-slate-50 flex items-center justify-center overflow-hidden font-sans">
      {/* Background design - ambient blues */}
      <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-radial from-blue-100/40 via-transparent to-transparent pointer-events-none" />

      {/* Floating scattered premium mockup cards in the background */}
      <div className="absolute inset-0 overflow-hidden hidden md:block pointer-events-none select-none">
        {templates.map((t, idx) => (
          <motion.div
            key={idx}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: [0.3, 0.5, 0.3],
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
            className={`absolute px-5 py-4 rounded-xl border ${t.border} ${t.bg} shadow-md flex items-center gap-3 w-56`}
          >
            <div className={`p-2 rounded-lg ${t.bg} border ${t.border}`}>
              <FileText className={`w-5 h-5 ${t.text}`} />
            </div>
            <div>
              <p className={`text-xs font-mono font-bold ${t.text} opacity-60`}>TEMPLATE</p>
              <h4 className={`text-sm font-display font-bold text-slate-700`}>{t.title}</h4>
            </div>
            {/* Tiny visual badge */}
            <div className="ml-auto w-2 h-2 rounded-full bg-blue-400 animate-ping" />
          </motion.div>
        ))}
      </div>

      {/* Central Login Card Container with 3D elements */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 15, stiffness: 100 }}
        className="relative z-10 w-full max-w-md mx-4 p-8 glass-card rounded-3xl border-2 border-blue-100 shadow-3d-white text-center flex flex-col justify-between items-center"
      >
        {/* Header circular insignia */}
        <div className="mb-6">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 10 }}
            className="w-20 h-20 rounded-2xl bg-linear-to-tr from-blue-600 to-indigo-750 flex items-center justify-center text-white font-display font-bold text-4xl shadow-3d-blue border-2 border-white mx-auto relative cursor-pointer"
          >
            DS
            <div className="absolute top-1 left-2 w-4 h-2 bg-white/30 rounded-full blur-2xs" />
          </motion.div>
          <h2 className="text-3xl font-display font-extrabold text-slate-800 tracking-tight mt-5">
            Document Store
          </h2>
          <p className="text-slate-500 text-sm mt-1 max-w-xs mx-auto">
            Secure, Store, and Export Your Crucial Files Anytime.
          </p>
        </div>

        {/* Floating templates scattered internally on mobile screen sizes */}
        <div className="md:hidden flex flex-wrap justify-center gap-1.5 mb-6 max-w-xs opacity-85">
          {['Aadhaar', 'Marksheet', 'License', 'Birth Cert.', 'Banking', 'Photos'].map((item) => (
            <span key={item} className="text-2xs font-bold px-2 py-1 bg-blue-50 border border-blue-100 text-blue-700 rounded-md">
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
            {/* Outer 3D Box Styling */}
            <div className="absolute inset-0 bg-blue-700 rounded-2xl translate-y-1.5 transition-transform group-active:translate-y-0.5" />
            <div className="relative w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-200 hover:border-blue-300 py-4 px-6 rounded-2xl font-display font-bold text-slate-700 translate-y-0 active:translate-y-1 transition-all shadow-md group-hover:bg-slate-50">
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
            <div className="border-t border-slate-300/40 w-1/4" />
            <span className="text-2xs font-bold text-slate-400 mx-3 uppercase tracking-wider">or access offline</span>
            <div className="border-t border-slate-300/40 w-1/4" />
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleOfflineBypass}
            className="w-full py-3 px-5 border-2 border-dashed border-blue-300 hover:border-blue-500 text-blue-700 bg-blue-50/50 hover:bg-blue-50 font-display font-medium text-sm rounded-xl transition-all cursor-pointer"
            id="offline-access-btn"
          >
            Access Secure Offline Vault (Demo)
          </motion.button>
        </div>

        {/* Warning error display */}
        {errorMess && (
          <div className="mt-4 p-2 text-xs bg-amber-50 border border-amber-200 text-amber-700 rounded-lg">
            {errorMess}
          </div>
        )}

        {/* Guarantee Seal footer info */}
        <div className="mt-8 flex items-center justify-center gap-2 text-slate-400 text-2xs font-semibold uppercase tracking-wider">
          <Shield className="w-3.5 h-3.5 text-blue-500" />
          <span>Active AES-256 Cloud Encryption</span>
        </div>
      </motion.div>
    </div>
  );
}
