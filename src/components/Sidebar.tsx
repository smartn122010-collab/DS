import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  LayoutDashboard,
  Search,
  Scan,
  FolderTree,
  FileDown,
  Database,
  User,
  LogOut,
  CloudLightning,
  Settings,
  ShieldAlert,
  Lock
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  profile: UserProfile | null;
  onLogout: () => void;
  onLock: () => void;
}

export default function Sidebar({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  profile,
  onLogout,
  onLock
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'search', label: 'Search Document', icon: Search },
    { id: 'scan', label: 'Scan Document', icon: Scan },
    { id: 'categories', label: 'Type of Document', icon: FolderTree },
    { id: 'download', label: 'Download PDF', icon: FileDown },
    { id: 'cloud-data', label: 'Cloud Storage Hub', icon: Database },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900 z-40 lg:hidden"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 20, stiffness: 120 }}
            className="fixed top-0 left-0 bottom-0 w-80 bg-white border-r border-slate-200 shadow-2xl z-50 flex flex-col justify-between font-sans"
          >
            <div>
              {/* Header drawer profile banner */}
              <div className="relative p-6 bg-linear-to-b from-blue-950 to-blue-900 text-white rounded-br-3xl flex flex-col gap-4 overflow-hidden shadow-md">
                {/* Close Button on Mobile */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all text-white border border-white/10 lg:hidden cursor-pointer"
                  id="close-sidebar-btn"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Floating graphic */}
                <div className="absolute top-[-30px] right-[-30px] w-32 h-32 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />

                {/* Profile Badge */}
                <div className="flex items-center gap-4.5 mt-2">
                  <div className="w-14 h-14 rounded-2xl bg-linear-to-tr from-blue-500 to-blue-650 border-2 border-white flex items-center justify-center font-display font-medium text-2xl shadow-3d-blue relative">
                    {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                    <div className="absolute top-1 left-1.5 w-3 h-1.5 bg-white/25 rounded-full blur-3xs" />
                  </div>
                  <div className="truncate max-w-[170px]">
                    <h4 className="font-display font-bold text-lg leading-tight truncate">
                      {profile?.name || 'Secure User'}
                    </h4>
                    <span className="text-blue-300 text-xs font-medium truncate block opacity-85">
                      {profile?.email || 'authenticated@ds.com'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="p-4.5 space-y-1 mt-4">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTabClick(item.id)}
                      id={`sidebar-tab-${item.id}`}
                      className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-display font-bold text-sm text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-500 shadow-3d-blue-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-l-4 border-transparent'
                      }`}
                    >
                      <div
                        className={`p-1.5 rounded-lg ${
                          active ? 'bg-blue-100 text-blue-700' : 'bg-slate-50 text-slate-400'
                        }`}
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sticky Actions and Status at Footer */}
            <div className="p-6 border-t border-slate-100 bg-linear-to-b from-transparent to-slate-50/70 space-y-4">
              {/* Cloud backup status label */}
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 flex items-center gap-3.5">
                <div className="w-8.5 h-8.5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <CloudLightning className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <div>
                  <h5 className="font-sans font-bold text-blue-950 text-xs">
                    {profile?.driveBackupEnabled ? 'Google Backup Active' : 'Offline Engine Safe'}
                  </h5>
                  <p className="text-blue-600/70 text-2xs font-semibold leading-tight">
                    {profile?.driveBackupEnabled ? 'Synced with G-Drive folder' : 'Stored locally in Secure DB'}
                  </p>
                </div>
              </div>

              <button
                onClick={onLock}
                id="sidebar-lock-btn"
                className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-sm rounded-xl transition-all cursor-pointer shadow-3d-blue hover:translate-y-0.5"
              >
                <Lock className="w-4 h-4 text-blue-200" />
                <span>Lock & Exit Vault</span>
              </button>

              <button
                onClick={onLogout}
                id="sidebar-logout-btn"
                className="w-full flex items-center justify-center gap-2.5 py-2.5 hover:bg-red-50 hover:text-red-650 text-slate-400 font-display font-bold text-xs rounded-xl border border-transparent hover:border-red-100 transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out Account</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
