import { motion } from 'motion/react';
import {
  FileText,
  Scan,
  TrendingUp,
  Share2,
  Lock,
  Plus,
  ArrowRight,
  ChevronRight,
  Shield,
  Award,
  IdCard,
  GraduationCap,
  Sparkles,
  Milestone,
  FileCheck2,
  Image,
  Database,
  CloudLightning
} from 'lucide-react';
import { DocumentCategory, DocumentItem } from '../types';

interface DashboardViewProps {
  documents: DocumentItem[];
  setActiveTab: (tab: string) => void;
  setSelectedCategory: (cat: DocumentCategory) => void;
  onQuickScanTrigger: () => void;
  onlineStatus: boolean;
}

export default function DashboardView({
  documents,
  setActiveTab,
  setSelectedCategory,
  onQuickScanTrigger,
  onlineStatus
}: DashboardViewProps) {
  // Compute counts for categories
  const getCategoryCount = (type: DocumentCategory) => {
    return documents.filter((d) => d.documentType === type).length;
  };

  const categories: { type: DocumentCategory; label: string; icon: any; color: string; bg: string }[] = [
    { type: 'Aadhaar', label: 'Aadhaar Card', icon: IdCard, color: 'text-emerald-800', bg: 'bg-emerald-50' },
    { type: 'License', label: 'All Licenses', icon: Milestone, color: 'text-amber-800', bg: 'bg-amber-50' },
    { type: 'Marksheet', label: 'Mark Sheets', icon: GraduationCap, color: 'text-emerald-900', bg: 'bg-emerald-100/70' },
    { type: 'Birth Cert.', label: 'Birth Cert.', icon: Award, color: 'text-amber-900', bg: 'bg-amber-50' },
    { type: 'Banking', label: 'Banking Books', icon: Database, color: 'text-emerald-800', bg: 'bg-emerald-50/50' },
    { type: 'Photos', label: 'Secure Photos', icon: Image, color: 'text-amber-800', bg: 'bg-amber-50/50' },
    { type: 'Community', label: 'Community Cert', icon: FileCheck2, color: 'text-emerald-700', bg: 'bg-emerald-50' },
    { type: 'Others', label: 'Other Papers', icon: FileText, color: 'text-slate-600', bg: 'bg-slate-100' },
  ];

  const recentDocs = [...documents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  const handleCategoryClick = (cat: DocumentCategory) => {
    setSelectedCategory(cat);
    setActiveTab('categories');
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-6 font-sans relative select-none">
      {/* Top Banner section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-display font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span>DS Document Store</span>
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
          </h2>
          <p className="text-slate-500 text-xs mt-1.5 font-medium">
            Welcome back! Securely upload, categorize, and download high-contrast paper duplicates with beautiful gold filters.
          </p>
        </div>

        {/* Sync Status Badge */}
        <div className="flex items-center gap-2 py-2 px-3.5 bg-white rounded-2xl border border-slate-200 shadow-3d-white text-xs">
          <div className={`w-2.5 h-2.5 rounded-full ${onlineStatus ? 'bg-emerald-600 animate-pulse' : 'bg-slate-305'}`} />
          <span className="font-display font-bold text-slate-700">
            {onlineStatus ? 'Cloud Pipeline Online' : 'Local Offline Safe Mode'}
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Documents 3D Card */}
        <div className="md:col-span-1 min-h-[160px] bg-linear-to-br from-emerald-950 via-emerald-900 to-neutral-950 rounded-3xl p-6 text-white shadow-3d-emerald border-2 border-amber-500/30 flex flex-col justify-between relative overflow-hidden">
          {/* Decorative gold gradient bubble */}
          <div className="absolute right-[-20px] bottom-[-20px] w-36 h-36 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

          <div className="flex items-start justify-between">
            <div>
              <span className="text-amber-300 text-3xs font-extrabold tracking-widest uppercase">
                TOTAL SECURE STORAGE
              </span>
              <h3 className="text-5xl font-display font-extrabold tracking-normal mt-2.5 text-amber-100">
                {documents.length}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-200 backdrop-blur-xs shadow-inner">
              <FileText className="w-6 h-6 stroke-[2]" />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 text-emerald-100 text-xs font-semibold bg-white/5 py-1.5 px-3 rounded-xl border border-white/5 w-fit">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span>Premium Gold Safekeeping Valid</span>
          </div>
        </div>

        {/* Document Quick Action bento */}
        <div className="md:col-span-2 glass-card rounded-3xl border border-slate-200/80 p-6 shadow-3d-white flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-3xs font-extrabold uppercase tracking-wider block mb-1">
              manual scanner engine
            </span>
            <h4 className="font-display font-extrabold text-base text-slate-700">
              Upload & Enhance Instantly
            </h4>
            <p className="text-slate-405 text-2xs font-semibold mt-1">
              Select pictures of Aadhaar, Marksheets, Licenses, and perform auto-contrast alignment inside our private vault sandbox.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <button
              onClick={onQuickScanTrigger}
              className="flex-1 py-3.5 px-6 rounded-2xl bg-emerald-800 hover:bg-emerald-950 text-amber-300 border border-amber-550/30 font-display font-bold text-xs flex items-center justify-center gap-2.5 shadow-3d-emerald cursor-pointer transition-all active:translate-y-0.5"
              id="dash-scan-quick"
            >
              <Scan className="w-4.5 h-4.5 text-amber-400 animate-pulse" />
              <span>Begin Camera Scan</span>
            </button>
            <button
              onClick={() => setActiveTab('download')}
              className="flex-1 py-3.5 px-6 rounded-2xl bg-white hover:bg-slate-50 text-slate-705 border border-slate-250 hover:border-emerald-300 font-display font-bold text-xs flex items-center justify-center gap-2 shadow-3d-white cursor-pointer"
              id="dash-download-quick"
            >
              <span>Download PDF folders</span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Categories Grid (Bento style) */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-display font-extrabold text-base text-slate-700 flex items-center gap-2">
            <IdCard className="w-5 h-5 text-emerald-700" />
            <span>Document Categories</span>
          </h4>
          <span className="text-amber-600 font-mono text-xs font-black uppercase tracking-wider">
            ⭐ 3D LUXURY VAULT
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            const count = getCategoryCount(cat.type);
            return (
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                onClick={() => handleCategoryClick(cat.type)}
                key={idx}
                className="p-4 rounded-2xl border border-slate-200/80 bg-white shadow-3d-white hover:border-amber-400 hover:shadow-3d-emerald/5 cursor-pointer flex flex-col justify-between min-h-[110px] group transition-all"
                id={`dash-category-cell-${idx}`}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl ${cat.bg} ${cat.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5 stroke-[2]" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-350 transform group-hover:translate-x-1 transition-transform" />
                </div>
                <div>
                  <h5 className="font-display font-bold text-sm text-slate-700 mt-3 truncate">{cat.label}</h5>
                  <span className="text-slate-400 font-mono text-3xs font-bold leading-none block">
                    {count} {count === 1 ? 'document' : 'documents'}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Recent activity uploads */}
      <div className="mt-8 mb-12">
        <h4 className="font-display font-extrabold text-base text-slate-700 flex items-center gap-2 mb-4">
          <Database className="w-4.5 h-4.5 text-emerald-700" />
          <span>Recent Upload Activity</span>
        </h4>

        {recentDocs.length === 0 ? (
          <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-semibold">
            No secure duplicates found. Launch the scan trigger above to back up your first document!
          </div>
        ) : (
          <div className="space-y-3">
            {recentDocs.map((doc, idx) => (
              <div
                key={doc.id}
                onClick={() => handleCategoryClick(doc.documentType)}
                className="p-4 rounded-2xl border border-slate-250 bg-white shadow-3d-white hover:border-amber-400 hover:shadow-3d-emerald/5 cursor-pointer flex items-center justify-between gap-4 group transition-all"
                id={`dash-recent-item-${idx}`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100/50 flex items-center justify-center text-emerald-700 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="truncate max-w-[150px] sm:max-w-xs block">
                    <h5 className="font-display font-bold text-sm text-slate-700 truncate leading-snug">
                      {doc.documentName}
                    </h5>
                    <span className="text-slate-400 font-sans text-2xs truncate block font-medium">
                      Holder: {doc.personName} · {doc.documentType}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right shrink-0">
                  <span className="text-slate-400 font-mono text-3xs font-bold hidden sm:inline">
                    {doc.fileSize}
                  </span>
                  <div className="py-1 px-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-2xs font-extrabold uppercase font-mono border border-emerald-100 shadow-sm">
                    COMPLETED
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Float Camera/Scanner Action Trigger Bottom Center (matches exact mockup design!) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.92 }}
          onClick={onQuickScanTrigger}
          className="w-16 h-16 rounded-full bg-linear-to-tr from-emerald-600 via-emerald-700 to-amber-700 border-4 border-amber-400 text-white flex items-center justify-center shadow-3d-emerald cursor-pointer relative"
          id="dash-float-scan"
        >
          {/* Inner details to mock bubble glowing */}
          <div className="absolute top-1 left-2.5 w-4 h-2 bg-white/30 rounded-full blur-2xs" />
          <Plus className="w-8 h-8 stroke-[3.2] text-amber-200" />
        </motion.button>
      </div>
    </div>
  );
}
