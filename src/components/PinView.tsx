import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Delete, CheckCircle2, RefreshCw } from 'lucide-react';

interface PinViewProps {
  existingPin: string | null;
  onSuccess: (pin: string) => void;
  onResetUser?: () => void;
  key?: string;
}

export default function PinView({ existingPin, onSuccess, onResetUser }: PinViewProps) {
  const [pinLength, setPinLength] = useState<4 | 6>(existingPin ? (existingPin.length as 4 | 6) : 4);
  const [pin, setPin] = useState<string>('');
  const [confirmMode, setConfirmMode] = useState(false);
  const [pincodeToVerify, setPincodeToVerify] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [hasError, setHasError] = useState(false);
  const [showTick, setShowTick] = useState(false);

  // Auto transition PinLength based on existing pin config
  useEffect(() => {
    if (existingPin) {
      setPinLength(existingPin.length as 4 | 6);
    }
  }, [existingPin]);

  const handleNumClick = (num: number) => {
    if (pin.length < pinLength) {
      const newPin = pin + num;
      setPin(newPin);
      setHasError(false);
      setStatusMessage('');

      // Auto check passcode in unlock mode or confirmation
      if (newPin.length === pinLength) {
        if (existingPin) {
          // Unlock mode
          if (newPin === existingPin) {
            triggerSuccessAnimation(newPin);
          } else {
            setHasError(true);
            setStatusMessage('Invalid PIN code. Please try again.');
            // shake trigger: empty pin
            setTimeout(() => setPin(''), 1000);
          }
        } else {
          // Setup Mode
          if (!confirmMode) {
            // First entry complete
            setPincodeToVerify(newPin);
            setConfirmMode(true);
            setPin('');
            setStatusMessage('Please confirm your security PIN');
          } else {
            // Confirm entry complete
            if (newPin === pincodeToVerify) {
              triggerSuccessAnimation(newPin);
            } else {
              setHasError(true);
              setStatusMessage('PIN mismatch! Try creating again.');
              setConfirmMode(false);
              setPin('');
              setPincodeToVerify('');
            }
          }
        }
      }
    }
  };

  const handleDelete = () => {
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
      setHasError(false);
    }
  };

  const triggerSuccessAnimation = (validatedPin: string) => {
    setShowTick(true);
    setTimeout(() => {
      setShowTick(false);
      onSuccess(validatedPin);
    }, 1500);
  };

  const handleSwapLength = () => {
    if (existingPin) return; // Prevent changing length when unlocking
    setPinLength(pinLength === 4 ? 6 : 4);
    setPin('');
    setConfirmMode(false);
    setPincodeToVerify('');
    setStatusMessage('Create a new ' + (pinLength === 4 ? '6' : '4') + '-Digit security PIN');
  };

  return (
    <div className="relative w-full h-screen bg-slate-50 flex items-center justify-center font-sans">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-100/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-100/20 rounded-full blur-3xl pointer-events-none" />

      <AnimatePresence>
        {showTick ? (
          <motion.div
            key="tick-screen"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center justify-center p-8 bg-white border-2 border-amber-100 shadow-3d-emerald rounded-3xl z-30 max-w-sm mx-4 aspect-square"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 11 }}
              className="w-24 h-24 bg-emerald-805 rounded-full flex items-center justify-center text-amber-300 shadow-3d-emerald border-4 border-white mb-6 relative"
            >
              {/* Floating gold decorative bubbles */}
              <div className="absolute -top-3 -right-3 w-4 h-4 rounded-full bg-amber-400 blur-2xs" />
              <div className="absolute -bottom-2 -left-3 w-5 h-5 rounded-full bg-emerald-600 opacity-60" />
              <CheckCircle2 className="w-14 h-14 stroke-[2.5] text-amber-400" />
            </motion.div>
            <h2 className="text-2xl font-display font-black text-slate-800 text-center">
              Access Granted
            </h2>
            <p className="text-slate-500 text-xs mt-2 font-medium tracking-wide">
              {existingPin ? "Secure vault unlocked successfully" : "Your security PIN has been set"}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="pin-keypad"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md mx-4 p-8 glass-card rounded-3xl border border-slate-200/80 shadow-3d-white flex flex-col items-center justify-between text-center relative z-10"
          >
            {/* Lock Header */}
            <div className="mb-6">
              <div className="w-14 h-14 bg-emerald-50 hover:bg-emerald-100 text-emerald-850 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100 animate-float shadow-3d-white">
                <CheckCircle2 className="w-6 h-6 stroke-[2] text-emerald-700" />
              </div>
              <h3 className="text-2xl font-display font-black text-slate-800">
                {existingPin
                  ? "Enter Security PIN"
                  : confirmMode
                  ? "Confirm PIN Code"
                  : "Create PIN Code"}
              </h3>
              <p className="text-slate-400 text-xs mt-1.5 font-medium max-w-xs mx-auto">
                {statusMessage ||
                  (existingPin
                    ? `Input your ${pinLength}-digit password to authenticate`
                    : `Secure your premium digital locker with a ${pinLength}-Digit PIN`)}
              </p>
            </div>

            {/* Bubble Dots Indicators */}
            <div className="flex items-center justify-center gap-4 my-6">
              {Array.from({ length: pinLength }).map((_, idx) => {
                const filled = idx < pin.length;
                return (
                  <motion.div
                    key={idx}
                    animate={filled ? { scale: 1.15, backgroundColor: '#064e3b' } : { scale: 1, backgroundColor: '#e2e8f0' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                    className={`w-6 h-6 rounded-full border-2 ${
                      filled ? 'border-emerald-700' : 'border-slate-200'
                    } shadow-inner transition-colors duration-100 flex items-center justify-center`}
                  >
                    {filled && (
                       <div className="w-2.5 h-2.5 rounded-full bg-amber-400 opacity-95 filter drop-shadow-md" />
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Error Message */}
            {hasError && (
              <motion.div
                initial={{ y: -5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex items-center gap-2 mb-4 bg-red-50 text-red-700 text-xs px-3 py-2 rounded-lg border border-red-100 font-medium"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{statusMessage}</span>
              </motion.div>
            )}

            {/* Premium 3D Bubble Keypad Grid */}
            <div className="grid grid-cols-3 gap-y-4 gap-x-6 justify-items-center w-full max-w-xs mb-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  id={`keypad-${num}`}
                  onClick={() => handleNumClick(num)}
                  key={num}
                  className="w-16 h-16 rounded-full bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-805 border border-slate-250 shadow-3d-white active:bg-slate-100 hover:border-amber-400 font-display font-black text-xl flex items-center justify-center transition-all cursor-pointer select-none"
                >
                  {num}
                </motion.button>
              ))}

              {/* Back / Option swap */}
              <button
                onClick={handleSwapLength}
                disabled={existingPin !== null}
                className="w-16 h-16 rounded-full flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 disabled:opacity-20 cursor-pointer select-none text-2xs font-bold leading-tight"
                id="keypad-option"
              >
                {!existingPin && <RefreshCw className="w-4 h-4 mb-0.5 text-emerald-800" />}
                <span>{existingPin ? "" : `${pinLength === 4 ? 6 : 4} PIN`}</span>
              </button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleNumClick(0)}
                id="keypad-0"
                className="w-16 h-16 rounded-full bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-805 border border-slate-250 shadow-3d-white active:bg-slate-100 hover:border-amber-400 font-display font-black text-xl flex items-center justify-center transition-all cursor-pointer select-none"
              >
                0
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDelete}
                id="keypad-delete"
                className="w-16 h-16 rounded-full bg-slate-100/80 hover:bg-red-50 text-slate-500 hover:text-red-500 hover:border-red-200 border border-transparent shadow-inner flex items-center justify-center cursor-pointer select-none"
              >
                <Delete className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Trigger change Google auth config fallback */}
            {onResetUser && (
              <button
                onClick={onResetUser}
                className="text-2xs text-slate-400 hover:text-emerald-700 underline font-semibold cursor-pointer py-1"
                id="reset-user-link"
              >
                Sign in with another account
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
