import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Mail,
  Moon,
  Sun,
  Lock,
  CloudLightning,
  LogOut,
  Save,
  CheckCircle2,
  LockKeyhole,
  Check,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileViewProps {
  profile: UserProfile | null;
  onUpdateProfile: (updatedData: Partial<UserProfile>) => Promise<void>;
  onLogout: () => void;
  onLock: () => void;
  themeMode: 'light' | 'dark';
  setThemeMode: (theme: 'light' | 'dark') => void;
}

export default function ProfileView({
  profile,
  onUpdateProfile,
  onLogout,
  onLock,
  themeMode,
  setThemeMode
}: ProfileViewProps) {
  const [name, setName] = useState(profile?.name || '');
  const [driveSync, setDriveSync] = useState(profile?.driveBackupEnabled || false);

  // Pin Reset fields
  const [pinLength, setPinLength] = useState<4 | 6>(4);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinStatusMessage, setPinStatusMessage] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  // Show a gorgeous green bubble check stamp overlay when pin is confirmed
  const [pinSuccessOverlay, setPinSuccessOverlay] = useState(false);

  const handleProfileSave = async () => {
    if (!name.trim()) return;
    setSaveLoading(true);
    try {
      await onUpdateProfile({
        name,
        driveBackupEnabled: driveSync,
      });
      alert("Profile updated successfully!");
    } catch (e) {
      console.error(e);
      alert("Failed updating profile. Retry.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handlePinUpdateSubmit = async () => {
    if (newPin.length !== pinLength) {
      setPinStatusMessage(`PIN code must be exactly ${pinLength} digits.`);
      return;
    }
    if (newPin !== confirmPin) {
      setPinStatusMessage("PIN verification mismatch.");
      return;
    }

    setSaveLoading(true);
    try {
      await onUpdateProfile({
        pinCode: newPin,
      });

      // Show requested green bubble tick overlay animation
      setShowPinModal(false);
      setPinSuccessOverlay(true);
      setNewPin('');
      setConfirmPin('');
      setPinStatusMessage('');

      setTimeout(() => {
        setPinSuccessOverlay(false);
      }, 2000);
    } catch (e) {
      console.error(e);
      setPinStatusMessage("Locker database error. Try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleThemeChange = () => {
    const nextTheme = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(nextTheme);
    onUpdateProfile({ theme: nextTheme });
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 md:p-6 font-sans select-none relative">
      {/* Profile Header banner */}
      <h3 className="text-2xl font-display font-extrabold text-slate-800 mb-6">
        Secure Profile & Preferences
      </h3>

      {/* Main card */}
      <div className="space-y-6">
        {/* Profile Card Header Info */}
        <div className="p-6 bg-linear-to-b from-slate-900 to-emerald-950 text-white rounded-3xl border border-white/10 shadow-3d-emerald relative overflow-hidden">
          <div className="absolute right-[-20px] top-[-20px] w-28 h-28 rounded-full bg-emerald-500/10 blur-xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="w-18 h-18 rounded-2xl bg-linear-to-tr from-emerald-600 to-emerald-800 border-2 border-amber-400 flex items-center justify-center font-display font-black text-3xl text-amber-300 shadow-3d-emerald relative">
              {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
              <div className="absolute top-1 left-2 w-4 h-2 bg-white/30 rounded-full blur-2xs" />
            </div>

            <div className="text-center sm:text-left truncate w-full">
              <span className="text-amber-300 text-3xs font-extrabold pb-1 tracking-wider block">
                AUTHENTICATED VAULT PASS
              </span>
              <h4 className="font-display font-black text-xl leading-snug truncate">
                {profile?.name || 'Secure User'}
              </h4>
              <p className="text-emerald-200 text-xs truncate opacity-85 mt-0.5">
                {profile?.email || 'authenticated@ds.com'}
              </p>
            </div>
          </div>
        </div>

        {/* Edit details form */}
        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-3d-white space-y-4">
          <span className="text-slate-400 text-3xs font-extrabold uppercase tracking-wider block">
            Profile metadata
          </span>

          <div>
            <label className="text-2xs font-extrabold uppercase tracking-wide text-slate-550 block mb-1">
              Holder Name / Display Name
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Edit your display name"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-amber-450 focus:ring-2 focus:ring-emerald-50 bg-white font-display font-bold text-sm transition-all"
                id="profile-name-input"
              />
              <button
                onClick={handleProfileSave}
                disabled={saveLoading}
                className="p-3 bg-emerald-805 border border-amber-550/30 text-amber-300 hover:bg-emerald-900 rounded-xl shadow-3d-emerald-sm hover:translate-y-0 active:translate-y-1 transition-all cursor-pointer flex items-center justify-center"
                title="Save profile display changes"
                id="profile-name-save-btn"
              >
                <Save className="w-5 h-5 text-amber-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Premium Lock passcode setting options */}
        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-3d-white space-y-4.5">
          <span className="text-slate-400 text-3xs font-extrabold uppercase tracking-wider block">
            System Security settings
          </span>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display font-bold text-sm text-slate-700">Four-Digit / Six-Digit PIN Lock</h4>
              <p className="text-slate-400 text-2xs mt-0.5 font-medium leading-normal">
                Secure access entry when loading index files or expanding individual directories.
              </p>
            </div>
            <button
              onClick={() => setShowPinModal(true)}
              className="px-4 py-2 bg-slate-100 border border-slate-250 hover:bg-emerald-50 hover:text-emerald-805 hover:border-amber-400 rounded-xl text-slate-600 font-display font-bold text-xs shadow-3d-white cursor-pointer select-none transition-all active:translate-y-0.5"
              id="set-pin-trigger-btn"
            >
              Modify PIN Lock
            </button>
          </div>

          <div className="border-t border-dashed border-slate-150 pt-4.5 flex items-center justify-between">
            <div>
              <h4 className="font-display font-bold text-sm text-slate-700">Google Drive Cloud Replication</h4>
              <p className="text-slate-405 text-2xs mt-0.5 font-medium leading-normal">
                Replicate documents into custom 'Document Store' folders inside your G-Drive accounts.
              </p>
            </div>
            <button
              onClick={() => setDriveSync(!driveSync)}
              className="text-emerald-700 focus:outline-hidden cursor-pointer"
              id="drive-sync-toggle"
            >
              {driveSync ? <ToggleRight className="w-10 h-10 text-emerald-805 animate-pulse" /> : <ToggleLeft className="w-10 h-10 text-slate-400" />}
            </button>
          </div>

          {/* 3D Theme Switch controller */}
          <div className="border-t border-dashed border-slate-150 pt-4.5 flex items-center justify-between">
            <div>
              <h4 className="font-display font-bold text-sm text-slate-700">Theme Aesthetic Modes</h4>
              <p className="text-slate-405 text-2xs mt-0.5 font-medium leading-normal">
                Toggle between Crystal Mint Light or Warm Twilight Dark.
              </p>
            </div>
            <button
              onClick={handleThemeChange}
              className="flex items-center gap-2 px-4.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-display font-extrabold text-xs shadow-3d-white border border-slate-200 cursor-pointer"
              id="theme-mode-switch"
            >
              {themeMode === 'light' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>Crystal Mint</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                  <span>Twilight Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Global actions logout */}
        <div className="p-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onLock}
            className="w-full sm:w-auto px-6 py-3 bg-slate-900 border border-slate-800 text-white hover:bg-emerald-800 hover:border-emerald-700 hover:text-amber-300 font-display font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
            id="profile-lock-btn"
          >
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Lock & Exit Vault</span>
          </button>

          <button
            onClick={onLogout}
            className="w-full sm:w-auto px-6 py-3 border border-dashed border-red-200 hover:border-red-400 text-red-650 bg-red-50/40 hover:bg-red-50/80 font-display font-black text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-3d-white hover:text-red-700"
            id="profile-logout-btn"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Secure Account</span>
          </button>
        </div>
      </div>

      {/* Pin Reset Modal Layout */}
      <AnimatePresence>
        {showPinModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-5"
              id="set-pin-dialog"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-display font-extrabold text-slate-800 text-lg flex items-center gap-2">
                  <LockKeyhole className="w-5 h-5 text-emerald-600" />
                  <span>Config PIN Locker</span>
                </h4>
                <button
                  onClick={() => setShowPinModal(false)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
                  id="pin-dialog-close-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Pin Length selection slider */}
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  onClick={() => {
                    setPinLength(4);
                    setNewPin('');
                    setConfirmPin('');
                  }}
                  className={`flex-1 py-1.5 font-display font-bold text-2xs rounded-lg transition-all cursor-pointer ${
                    pinLength === 4 ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'
                  }`}
                  id="pin-length-4-btn"
                >
                  Use 4 Digit PIN
                </button>
                <button
                  onClick={() => {
                    setPinLength(6);
                    setNewPin('');
                    setConfirmPin('');
                  }}
                  className={`flex-1 py-1.5 font-display font-bold text-2xs rounded-lg transition-all cursor-pointer ${
                    pinLength === 6 ? 'bg-white text-emerald-805 shadow-xs' : 'text-slate-500'
                  }`}
                  id="pin-length-6-btn"
                >
                  Use 6 Digit PIN
                </button>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="text-4xs font-black uppercase text-slate-450 block mb-1">
                    NEW {pinLength}-DIGIT PIN
                  </label>
                  <input
                    type="password"
                    maxLength={pinLength}
                    value={newPin}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setNewPin(val);
                      setPinStatusMessage('');
                    }}
                    placeholder={`Enter ${pinLength} digit code`}
                    className="w-full text-center tracking-widest px-4 py-2.5 rounded-xl border border-slate-200 focus:border-amber-450 focus:ring-2 focus:ring-emerald-50 bg-slate-50/50 font-display font-bold text-lg"
                    id="new-pin-input"
                  />
                </div>

                <div>
                  <label className="text-4xs font-black uppercase text-slate-450 block mb-1">
                    CONFIRM PIN
                  </label>
                  <input
                    type="password"
                    maxLength={pinLength}
                    value={confirmPin}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setConfirmPin(val);
                      setPinStatusMessage('');
                    }}
                    placeholder="Re-enter to confirm"
                    className="w-full text-center tracking-widest px-4 py-2.5 rounded-xl border border-slate-200 focus:border-amber-450 focus:ring-2 focus:ring-emerald-50 bg-slate-50/50 font-display font-bold text-lg"
                    id="confirm-pin-input"
                  />
                </div>
              </div>

              {pinStatusMessage && (
                <div className="p-2 text-3xs rounded-lg bg-red-50 text-red-700 font-semibold border border-red-100">
                  {pinStatusMessage}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-550 font-display font-bold text-xs cursor-pointer"
                  id="pin-dialog-cancel-btn"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePinUpdateSubmit}
                  className="flex-1 py-2 rounded-xl bg-emerald-805 border border-amber-550/30 text-amber-300 font-display font-bold text-xs shadow-3d-emerald-sm cursor-pointer"
                  id="pin-dialog-submit-btn"
                >
                  Confirm PIN
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bubble green check overlay ticks */}
      <AnimatePresence>
        {pinSuccessOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 220, damping: 14 }}
              className="bg-white p-7 rounded-3xl border border-amber-100 shadow-3d-emerald max-w-xs text-center flex flex-col items-center"
            >
              <div className="w-14 h-14 bg-emerald-805 rounded-full flex items-center justify-center text-amber-300 border-4 border-white shadow-3d-emerald relative mb-4">
                <Check className="w-8 h-8 stroke-[3]" />
                <div className="absolute top-1 left-2 w-3 h-1.5 bg-white/20 rounded-full blur-2xs" />
              </div>
              <h4 className="font-display font-extrabold text-slate-800 text-lg">
                PIN Match Confirmed!
              </h4>
              <p className="text-slate-400 text-2xs mt-1.5 leading-normal">
                Your secure passcode settings have been refreshed. Custom emerald premium locks activated.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple X icon inline fallback
function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
