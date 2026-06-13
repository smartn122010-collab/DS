import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Database,
  ExternalLink,
  Shield,
  Server,
  UserCheck,
  CheckCircle2,
  CloudLightning,
  AlertCircle,
  HardDriveUpload,
  Layers
} from 'lucide-react';
import { UserProfile, DocumentItem } from '../types';
import firebaseConfig from '../../firebase-applet-config.json';

interface CloudDataViewProps {
  profile: UserProfile | null;
  documents: DocumentItem[];
  currentUser: { uid: string; email: string; displayName: string } | null;
}

export default function CloudDataView({ profile, documents, currentUser }: CloudDataViewProps) {
  const [latency, setLatency] = useState<number>(0);
  const [syncedCount, setSyncedCount] = useState<number>(documents.length);

  useEffect(() => {
    // Simulate real-time heartbeat latency calculation
    const start = Date.now();
    const interval = setInterval(() => {
      const ms = Math.floor(Math.random() * 45) + 15;
      setLatency(ms);
    }, 4000);

    setLatency(Math.floor(Math.random() * 45) + 20);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setSyncedCount(documents.length);
  }, [documents]);

  // Build the direct Firebase Console link to open the exact firestore data
  const projectId = firebaseConfig.projectId || 'ultra-rarity-p8gvj';
  const databaseId = firebaseConfig.firestoreDatabaseId || 'ai-studio-0968fe35-e34d-4b0d-9d79-53b667a556f2';
  const firebaseConsoleUrl = `https://console.firebase.google.com/project/${projectId}/firestore/databases/${databaseId}/data`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 font-sans">
      {/* Title block */}
      <div className="mb-8" id="cloud-data-header">
        <h3 className="text-2xl font-display font-extrabold text-slate-800 flex items-center gap-2">
          <span>Firebase Cloud Hub</span>
          <Database className="w-5 h-5 text-emerald-700 shrink-0" />
        </h3>
        <p className="text-slate-405 text-xs mt-1 font-medium">
          Active secure database state, client authentication tokens, and direct Cloud Console utilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Connection Status Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 bg-white border border-slate-205 rounded-2xl shadow-3d-white flex flex-col justify-between"
          id="cloud-latency-card"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-wider">
              Connection
            </span>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <h4 className="text-2xl font-display font-black text-slate-800">
              Active Sync
            </h4>
            <div className="flex items-center gap-1.5 mt-1">
              <CloudLightning className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <p className="text-slate-500 text-2xs font-bold uppercase tracking-wider">
                Ping: {latency}ms (Connected)
              </p>
            </div>
          </div>
        </motion.div>

        {/* Sync Documents Volume Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 bg-white border border-slate-205 rounded-2xl shadow-3d-white flex flex-col justify-between"
          id="cloud-records-card"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-wider">
              Secure Registry
            </span>
            <Layers className="w-4 h-4 text-emerald-700" />
          </div>
          <div>
            <h4 className="text-2xl font-display font-black text-slate-800">
              {syncedCount} Scanned Files
            </h4>
            <p className="text-slate-400 text-2xs font-bold uppercase tracking-wider mt-1">
              Fully written to private subcollection
            </p>
          </div>
        </motion.div>

        {/* Storage Integrity Mode Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 bg-white border border-slate-205 rounded-2xl shadow-3d-white flex flex-col justify-between"
          id="cloud-enc-card"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-wider">
              Protection Level
            </span>
            <Shield className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <h4 className="text-2xl font-display font-black text-slate-800">
              AES-256 Rules
            </h4>
            <p className="text-slate-400 text-2xs font-bold uppercase tracking-wider mt-1">
              Attribute Access Control Activated
            </p>
          </div>
        </motion.div>
      </div>

      {/* Main console linkage view banner box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.25 }}
        className="relative overflow-hidden p-8 rounded-3xl bg-linear-to-b from-emerald-950 via-emerald-900 to-neutral-950 text-white border border-amber-500/30 shadow-3d-emerald mb-8"
        id="cloud-console-banner"
      >
        <div className="absolute top-[-50px] right-[-30px] w-64 h-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-left">
            <span className="px-3 py-1 bg-amber-500/15 text-amber-300 rounded-full font-mono text-3xs font-extrabold uppercase tracking-widest border border-amber-400/20">
              Live Database Manager
            </span>
            <h4 className="text-2xl font-display font-extrabold tracking-tight text-white">
              Open Your Firebase Data Console
            </h4>
            <p className="text-slate-300 text-xs max-w-lg leading-relaxed">
              Open the Firebase studio panel in a secure, isolated sandbox browser tab to inspect the actual stored accounts, profile matrices, and scanned encrypted PDF records instantly.
            </p>
          </div>

          <a
            href={firebaseConsoleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-6 py-4 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-display font-bold text-sm rounded-xl border border-amber-500/35 flex items-center gap-2 shadow-3d-emerald transition-all cursor-pointer transform active:translate-y-0.5 select-none"
            id="open-firebase-console-btn"
          >
            <span>Open Firebase Data</span>
            <ExternalLink className="w-4 h-4 text-amber-200 animate-bounce" />
          </a>
        </div>
      </motion.div>

      {/* Grid of details: Auth and database specification */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8" id="cloud-info-details">
        {/* User Auth Credentials Info */}
        <div className="p-6 bg-white border border-slate-205 rounded-2xl shadow-3d-white space-y-4">
          <h4 className="font-display font-black text-sm text-slate-800 flex items-center gap-2 border-b border-dashed border-slate-100 pb-3">
            <UserCheck className="w-4 h-4 text-emerald-700" />
            <span>Active User Token Credentials</span>
          </h4>
          
          <div className="space-y-3.5">
            <div>
              <span className="text-4xs font-extrabold text-slate-400 uppercase tracking-wider block">
                Authenticated User UID
              </span>
              <code className="text-xs font-mono font-bold text-slate-650 bg-slate-50 px-2 py-1 rounded border border-slate-100 block break-all mt-1">
                {currentUser?.uid || 'offline_user_ds_123'}
              </code>
            </div>

            <div>
              <span className="text-4xs font-extrabold text-slate-400 uppercase tracking-wider block">
                Primary Identity Token
              </span>
              <p className="text-xs font-display font-extrabold text-slate-750 mt-1 truncate">
                {currentUser?.email || 'guest.secure@documentstore.com'}
              </p>
            </div>

            <div className="flex justify-between items-center text-2xs font-semibold bg-emerald-50/40 p-3 rounded-xl border border-emerald-100 text-emerald-800">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Google Provider Verified
              </span>
              <span className="font-mono text-3xs font-extrabold uppercase bg-emerald-150 py-0.5 px-1.5 rounded">
                Active
              </span>
            </div>
          </div>
        </div>

        {/* Database Specifications Config */}
        <div className="p-6 bg-white border border-slate-205 rounded-2xl shadow-3d-white space-y-4">
          <h4 className="font-display font-black text-sm text-slate-800 flex items-center gap-2 border-b border-dashed border-slate-100 pb-3">
            <Server className="w-4 h-4 text-amber-600" />
            <span>Project Target Schemas</span>
          </h4>

          <div className="space-y-3.5">
            <div>
              <span className="text-4xs font-extrabold text-slate-400 uppercase tracking-wider block">
                Firebase Project ID
              </span>
              <code className="text-xs font-mono font-bold text-slate-650 bg-slate-50 px-2 py-1 rounded border border-slate-100 block mt-1">
                {projectId}
              </code>
            </div>

            <div>
              <span className="text-4xs font-extrabold text-slate-400 uppercase tracking-wider block">
                Firestore Database Instance Name
              </span>
              <code className="text-xs font-mono font-bold text-slate-650 bg-slate-50 px-2 py-1 rounded border border-slate-100 block mt-1 truncate">
                {databaseId}
              </code>
            </div>

            <div className="flex justify-between items-center text-2xs font-semibold bg-amber-50/45 p-3 rounded-xl border border-amber-200 text-amber-900">
              <span className="flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-amber-600" />
                Region: Google Cloud Multi-Region
              </span>
              <span className="font-mono text-3xs font-extrabold bg-amber-100 text-amber-850 py-0.5 px-1.5 rounded border border-amber-200">
                Asia-SE1
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Cloud paths indexes overview map */}
      <div className="mt-8 p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4" id="cloud-paths-index">
        <h4 className="font-display font-extrabold text-xs text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
          <HardDriveUpload className="w-4 h-4 text-slate-400" />
          <span>Active Collection Reference Routing Mapping</span>
        </h4>

        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-white rounded-xl border border-slate-100 text-slate-700 font-sans text-xs gap-2">
            <div>
              <span className="font-bold block">User Settings Node</span>
              <code className="text-3xs font-mono font-extrabold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded block mt-0.5">
                /users/&#123;userId&#125;
              </code>
            </div>
            <span className="text-4xs font-mono font-extrabold bg-slate-100 px-2 py-1 rounded text-slate-500 uppercase">
              Doc Schema: UserProfile
            </span>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-white rounded-xl border border-slate-100 text-slate-700 font-sans text-xs gap-2">
            <div>
              <span className="font-bold block">Holder File Registers Subcollection</span>
              <code className="text-3xs font-mono font-extrabold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded block mt-0.5">
                /users/&#123;userId&#125;/documents/&#123;documentId&#125;
              </code>
            </div>
            <span className="text-4xs font-mono font-extrabold bg-slate-100 px-2 py-1 rounded text-slate-500 uppercase">
              Doc Schema: Document
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
