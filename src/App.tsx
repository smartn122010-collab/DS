/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  onSnapshot,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, handleFirestoreError } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

import { DocumentCategory, DocumentItem, UserProfile, OperationType } from './types';
import SplashView from './components/SplashView';
import LoginView from './components/LoginView';
import PinView from './components/PinView';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import ScanView from './components/ScanView';
import SearchView from './components/SearchView';
import CategoryView from './components/CategoryView';
import DownloadView from './components/DownloadView';
import ProfileView from './components/ProfileView';
import CloudDataView from './components/CloudDataView';

import { Menu, Info, CloudLightning, Shield, Lock } from 'lucide-react';

export default function App() {
  // Navigation Routing States
  const [appState, setAppState] = useState<'splash' | 'login' | 'pin-setup' | 'pin-enter' | 'main'>('splash');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Authentication & Profile Database State
  const [currentUser, setCurrentUser] = useState<{ uid: string; email: string; displayName: string } | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);

  // Category view filter state
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>('Aadhaar');
  const [forcedPersonName, setForcedPersonName] = useState<string>('');

  // Device parameters indicators
  const [onlineStatus, setOnlineStatus] = useState<boolean>(navigator.onLine);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');

  // Monitor network status dynamically
  useEffect(() => {
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync design theme class to body elements
  useEffect(() => {
    const root = window.document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
      root.style.backgroundColor = '#052e16'; // deep dark primary bg
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#f8fafc'; // light slate neutral bg
    }
  }, [themeMode]);

  // Subscribe to Authentication state natively
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Authenticated! Now pull user profile configuration
        const userPayload = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || 'guest.secure@documentstore.com',
          displayName: firebaseUser.displayName || 'Locker Owner',
        };
        setCurrentUser(userPayload);
        await loginProfileFetch(userPayload);
      } else {
        // Fallback or guest user bypass check
        if (!currentUser && appState === 'splash') {
          // Keep splash loader
        } else {
          setAppState('login');
        }
      }
    });

    return () => unsubscribe();
  }, [appState]);

  // Active documents real-time snapshot pull from Firestore
  useEffect(() => {
    if (appState !== 'main' || !currentUser) {
      // Don't subscribe unless unlocked
      return;
    }

    const docColRef = collection(db, 'users', currentUser.uid, 'documents');

    const unsubscribeDocs = onSnapshot(docColRef, {
      next: (snapshot) => {
        const list: DocumentItem[] = [];
        snapshot.forEach((snapDoc) => {
          const rawData = snapDoc.data();
          // Extract formatted timestamp safely across database/local differences
          const createdAtStr = rawData.createdAt && rawData.createdAt.toDate 
            ? rawData.createdAt.toDate().toISOString() 
            : rawData.createdAt || new Date().toISOString();

          const updatedAtStr = rawData.updatedAt && rawData.updatedAt.toDate 
            ? rawData.updatedAt.toDate().toISOString() 
            : rawData.updatedAt || new Date().toISOString();

          list.push({
            id: snapDoc.id,
            userId: rawData.userId,
            personName: rawData.personName,
            documentType: rawData.documentType,
            documentName: rawData.documentName || '',
            fileData: rawData.fileData || '',
            fileSize: rawData.fileSize || '1.0 MB',
            notes: rawData.notes || '',
            brightness: rawData.brightness ?? 100,
            contrast: rawData.contrast ?? 100,
            rotation: rawData.rotation ?? 0,
            filterName: rawData.filterName || 'original',
            createdAt: createdAtStr,
            updatedAt: updatedAtStr,
          });
        });

        setDocuments(list);
        // Backup list to local storage for robust offline mode
        localStorage.setItem(`ds_backup_docs_${currentUser.uid}`, JSON.stringify(list));
      },
      error: (err) => {
        console.warn("Permission lockout detected, pulling offline LocalStorage replica backups.", err);
        // Offline lookup fallback
        const localBackup = localStorage.getItem(`ds_backup_docs_${currentUser.uid}`);
        if (localBackup) {
          try {
            setDocuments(JSON.parse(localBackup));
          } catch (e) {
            console.error("Failed unpacking LocalStorage backups.", e);
          }
        }
      }
    });

    return () => unsubscribeDocs();
  }, [appState, currentUser]);

  const loginProfileFetch = async (userRef: { uid: string; email: string; displayName: string }) => {
    try {
      const uDocRef = doc(db, 'users', userRef.uid);
      const snapshot = await getDoc(uDocRef);

      if (snapshot.exists()) {
        const pData = snapshot.data() as UserProfile;
        setUserProfile(pData);
        setThemeMode(pData.theme || 'light');

        if (pData.pinCode) {
          // Check if already unlocked in this browser session
          const isUnlocked = sessionStorage.getItem(`ds_unlocked_${userRef.uid}`) === 'true';
          if (isUnlocked) {
            setAppState('main');
          } else {
            // User already set their passcode entry lock PIN!
            setAppState('pin-enter');
          }
        } else {
          // Needs PIN setup config registration
          setAppState('pin-setup');
        }
      } else {
        // First-time user, create and register initial parameters!
        const newProfile: UserProfile = {
          uid: userRef.uid,
          name: userRef.displayName,
          email: userRef.email,
          pinCode: null,
          theme: 'light',
          driveBackupEnabled: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setUserProfile(newProfile);

        // Save immediately to Firestore to register the user schema
        try {
          await setDoc(uDocRef, {
            uid: userRef.uid,
            name: userRef.displayName,
            email: userRef.email,
            pinCode: null,
            theme: 'light',
            driveBackupEnabled: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (dbErr) {
          console.warn("Could not write initial Firestore profile schema. Working offline.", dbErr);
        }

        setAppState('pin-setup');
      }
    } catch (error) {
      console.warn("Database lookup offline. Falling back into Simulated LocalStorage configurations.", error);
      // fallback LocalStorage profile indexing for offline resilience
      const offlineProfileKey = `ds_local_profile_${userRef.uid}`;
      const cached = localStorage.getItem(offlineProfileKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached) as UserProfile;
          setUserProfile(parsed);
          setThemeMode(parsed.theme || 'light');
          if (parsed.pinCode) {
            const isUnlocked = sessionStorage.getItem(`ds_unlocked_${userRef.uid}`) === 'true';
            if (isUnlocked) {
              setAppState('main');
            } else {
              setAppState('pin-enter');
            }
          } else {
            setAppState('pin-setup');
          }
        } catch (e) {
          setupNewOfflineProfile(userRef);
        }
      } else {
        setupNewOfflineProfile(userRef);
      }
    }
  };

  const setupNewOfflineProfile = (userRef: { uid: string; email: string; displayName: string }) => {
    const newProfile: UserProfile = {
      uid: userRef.uid,
      name: userRef.displayName,
      email: userRef.email,
      pinCode: null,
      theme: 'light',
      driveBackupEnabled: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setUserProfile(newProfile);
    localStorage.setItem(`ds_local_profile_${userRef.uid}`, JSON.stringify(newProfile));
    setAppState('pin-setup');
  };

  const handleUpdateProfile = async (updatedData: Partial<UserProfile>) => {
    if (!currentUser || !userProfile) return;

    const merged = { ...userProfile, ...updatedData, updatedAt: new Date().toISOString() };
    setUserProfile(merged);

    // Save offline registry first
    localStorage.setItem(`ds_local_profile_${currentUser.uid}`, JSON.stringify(merged));

    try {
      const uDocRef = doc(db, 'users', currentUser.uid);
      const firestoreUpdate: any = {
        uid: currentUser.uid,
        name: merged.name,
        email: merged.email,
        theme: merged.theme || 'light',
        driveBackupEnabled: !!merged.driveBackupEnabled,
        updatedAt: serverTimestamp(),
      };

      if (merged.pinCode !== undefined) {
        firestoreUpdate.pinCode = merged.pinCode;
      }

      await setDoc(uDocRef, firestoreUpdate, { merge: true });
    } catch (e: any) {
      console.warn("Firebase writing offline mode, successfully cached metadata configuration updates locally.", e);
      handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.uid}`);
    }
  };

  // Create or Delete Document
  const handleAddNewDocument = async (
    docMeta: Omit<DocumentItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!currentUser) return;

    const newDocId = `doc_id_${Date.now()}_ds`;
    const fullNewDoc: DocumentItem = {
      ...docMeta,
      id: newDocId,
      userId: currentUser.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Keep locally
    const cachedList = [...documents, fullNewDoc];
    setDocuments(cachedList);
    localStorage.setItem(`ds_backup_docs_${currentUser.uid}`, JSON.stringify(cachedList));

    try {
      const docRef = doc(db, 'users', currentUser.uid, 'documents', newDocId);
      // Write to Firestore with proper type validations matching firestore.rules
      await setDoc(docRef, {
        ...fullNewDoc,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.warn("Firebase offline or database permissions restrict stream. Cached document locally for offline vault.", error);
    } finally {
      // Reset any folder addition lock state
      setForcedPersonName('');
      setActiveTab('dashboard');
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!currentUser) return;

    const filtered = documents.filter((d) => d.id !== docId);
    setDocuments(filtered);
    localStorage.setItem(`ds_backup_docs_${currentUser.uid}`, JSON.stringify(filtered));

    try {
      const docRef = doc(db, 'users', currentUser.uid, 'documents', docId);
      await deleteDoc(docRef);
    } catch (error) {
      console.warn("Unlink error in firebase server, deleted locally first in offline sandbox.", error);
    }
  };

  const handleLogout = async () => {
    if (currentUser) {
      sessionStorage.removeItem(`ds_unlocked_${currentUser.uid}`);
    }
    try {
      await signOut(auth);
    } catch (e) {
      console.warn(e);
    }
    // Deep state clear
    setCurrentUser(null);
    setUserProfile(null);
    setDocuments([]);
    setAppState('login');
    setActiveTab('dashboard');
  };

  const handleLockVault = () => {
    if (currentUser) {
      sessionStorage.removeItem(`ds_unlocked_${currentUser.uid}`);
    }
    setAppState('pin-enter');
    setSidebarOpen(false);
  };

  // Nav actions
  const onQuickScanTrigger = () => {
    setForcedPersonName('');
    setActiveTab('scan');
  };

  const onTriggerAddToPerson = (personName: string) => {
    setForcedPersonName(personName);
    setActiveTab('scan');
  };

  const onScanWithCategory = (cat: DocumentCategory) => {
    setSelectedCategory(cat);
    setForcedPersonName('');
    setActiveTab('scan');
  };

  return (
    <div className={`min-h-screen ${themeMode === 'dark' ? 'dark bg-emerald-950 text-emerald-100' : 'bg-slate-50 text-slate-800'} transition-colors duration-200`}>
      <AnimatePresence mode="wait">
        {/* View 1: Splash Transition */}
        {appState === 'splash' && (
          <SplashView key="splash" onComplete={() => setAppState('login')} />
        )}

        {/* View 2: Authentication Login */}
        {appState === 'login' && (
          <LoginView key="login" onSuccess={(usr) => loginProfileFetch(usr)} />
        )}

        {/* View 3: Keypad Pin Setup */}
        {appState === 'pin-setup' && (
          <PinView
            key="pin-setup"
            existingPin={null}
            onSuccess={(pCode) => {
              if (currentUser) {
                sessionStorage.setItem(`ds_unlocked_${currentUser.uid}`, 'true');
              }
              handleUpdateProfile({ pinCode: pCode });
              setAppState('main');
            }}
            onResetUser={handleLogout}
          />
        )}

        {/* View 4: Unlock PIN screen */}
        {appState === 'pin-enter' && (
          <PinView
            key="pin-enter"
            existingPin={userProfile?.pinCode || null}
            onSuccess={() => {
              if (currentUser) {
                sessionStorage.setItem(`ds_unlocked_${currentUser.uid}`, 'true');
              }
              setAppState('main');
            }}
            onResetUser={handleLogout}
          />
        )}

        {/* View 5: App Core dashboard & inner routes */}
        {appState === 'main' && (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col min-h-screen"
          >
            {/* Top Fixed Ribbon Navigation Menu */}
            <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3.5 bg-white dark:bg-emerald-900 border-b border-slate-200 dark:border-emerald-800 shadow-3d-white transition-colors">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 cursor-pointer rounded-xl hover:bg-slate-100 dark:hover:bg-emerald-800 text-slate-650 dark:text-emerald-100 border border-slate-200 dark:border-emerald-800"
                  id="navbar-menu-btn"
                >
                  <Menu className="w-5 h-5" />
                </button>

                {/* branding mini logo */}
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-display font-medium text-lg shadow-3d-green-sm relative">
                    DS
                    <div className="absolute top-0.5 left-1 w-2.5 h-1 bg-white/25 rounded-full blur-3xs" />
                  </div>
                  <span className="font-display font-extrabold text-sm tracking-tight text-slate-800 dark:text-white hidden sm:inline">
                    Document Store
                  </span>
                </div>
              </div>

              {/* Status Ribbon bar */}
              <div className="flex items-center gap-3">
                {/* Cloud sync indicator */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-800/80 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-display font-bold text-3xs">
                  <CloudLightning className="w-3.5 h-3.5 animate-pulse" />
                  <span className="hidden sm:inline">VAULT LOCK ACTIVE</span>
                </div>

                {/* Quick Lock Button */}
                <button
                  onClick={handleLockVault}
                  className="p-2 cursor-pointer rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-500 dark:bg-emerald-800 dark:hover:bg-red-950 dark:hover:text-red-300 text-slate-600 dark:text-emerald-100 border border-slate-200 dark:border-emerald-750 flex items-center justify-center transition-all"
                  title="Lock Vault & Exit"
                  id="navbar-lock-btn"
                >
                  <Lock className="w-4 h-4" />
                </button>

                {/* Profile Badge Indicator */}
                <button
                  onClick={() => setActiveTab('profile')}
                  className="w-9.5 h-9.5 rounded-xl bg-slate-100 dark:bg-emerald-800 flex items-center justify-center font-display font-black text-xs text-slate-700 dark:text-emerald-100 border border-slate-250 dark:border-emerald-750 cursor-pointer"
                  title="View Secure Profile Options"
                  id="navbar-profile-btn"
                >
                  {userProfile?.name ? userProfile.name.charAt(0).toUpperCase() : 'U'}
                </button>
              </div>
            </header>

            {/* Sidebar Slide-Drawer menu drawer */}
            <Sidebar
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              profile={userProfile}
              onLogout={handleLogout}
              onLock={handleLockVault}
            />

            {/* Main view container area */}
            <main className="flex-1 bg-slate-50 dark:bg-emerald-950/30 pb-20 transition-colors">
              <AnimatePresence mode="wait">
                {activeTab === 'dashboard' && (
                  <motion.div key="dash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <DashboardView
                      documents={documents}
                      setActiveTab={setActiveTab}
                      setSelectedCategory={setSelectedCategory}
                      onQuickScanTrigger={onQuickScanTrigger}
                      onlineStatus={onlineStatus}
                    />
                  </motion.div>
                )}

                {activeTab === 'scan' && (
                  <motion.div key="scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <ScanView
                      onSave={handleAddNewDocument}
                      preselectedCategory={selectedCategory}
                      forcedPersonName={forcedPersonName}
                    />
                  </motion.div>
                )}

                {activeTab === 'search' && (
                  <motion.div key="search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <SearchView
                      documents={documents}
                      onTriggerNewScanForUser={onTriggerAddToPerson}
                      onDeleteDocument={handleDeleteDocument}
                    />
                  </motion.div>
                )}

                {activeTab === 'categories' && (
                  <motion.div key="cat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <CategoryView
                      documents={documents}
                      selectedCategory={selectedCategory}
                      setSelectedCategory={setSelectedCategory}
                      onScanWithCategory={onScanWithCategory}
                      onDeleteDocument={handleDeleteDocument}
                      onInspectDocument={(doc) => {
                        // Redirect inspect to search modal drawer safely
                        setSelectedCategory(doc.documentType);
                        setActiveTab('search');
                      }}
                    />
                  </motion.div>
                )}

                {activeTab === 'download' && (
                  <motion.div key="download" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <DownloadView
                      documents={documents}
                      onTriggerAddToPerson={onTriggerAddToPerson}
                    />
                  </motion.div>
                )}

                {activeTab === 'cloud-data' && (
                  <motion.div key="cloud-data" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <CloudDataView
                      profile={userProfile}
                      documents={documents}
                      currentUser={currentUser}
                    />
                  </motion.div>
                )}

                {activeTab === 'profile' && (
                  <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <ProfileView
                      profile={userProfile}
                      onUpdateProfile={handleUpdateProfile}
                      onLogout={handleLogout}
                      onLock={handleLockVault}
                      themeMode={themeMode}
                      setThemeMode={setThemeMode}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
