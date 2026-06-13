import React from 'react';
import { motion } from 'motion/react';
import {
  IdCard,
  GraduationCap,
  Milestone,
  Award,
  Database,
  Image,
  FileText,
  Scan,
  Shield,
  Trash2,
  FileCheck2
} from 'lucide-react';
import { DocumentCategory, DocumentItem } from '../types';

interface CategoryViewProps {
  documents: DocumentItem[];
  selectedCategory: DocumentCategory;
  setSelectedCategory: (cat: DocumentCategory) => void;
  onScanWithCategory: (cat: DocumentCategory) => void;
  onDeleteDocument: (docId: string) => Promise<void>;
  onInspectDocument: (doc: DocumentItem) => void;
}

export default function CategoryView({
  documents,
  selectedCategory,
  setSelectedCategory,
  onScanWithCategory,
  onDeleteDocument,
  onInspectDocument
}: CategoryViewProps) {
  const categoryTabs: { label: string; cat: DocumentCategory; icon: any }[] = [
    { label: 'Aadhaar Card', cat: 'Aadhaar', icon: IdCard },
    { label: 'Community Cert', cat: 'Community', icon: FileCheck2 },
    { label: 'Mark Sheet', cat: 'Marksheet', icon: GraduationCap },
    { label: 'All License', cat: 'License', icon: Milestone },
    { label: 'Birth Cert.', cat: 'Birth Cert.', icon: Award },
    { label: 'Banking Book', cat: 'Banking', icon: Database },
    { label: 'Secure Photos', cat: 'Photos', icon: Image },
    { label: 'Other Papers', cat: 'Others', icon: FileText },
  ];

  const [deleteTargetId, setDeleteTargetId] = React.useState<string | null>(null);
  const filteredDocs = documents.filter((doc) => doc.documentType === selectedCategory);

  const handleDelete = async (e: React.MouseEvent | React.TouchEvent, docId: string) => {
    e.stopPropagation();
    if (e.cancelable) {
      e.preventDefault();
    }
    setDeleteTargetId(docId);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 font-sans select-none">
      {/* Custom secure deletion modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm bg-white rounded-3xl border border-slate-100 p-6 shadow-2xl text-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-red-650 mx-auto mb-4 animate-bounce">
              <Trash2 className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-display font-extrabold text-slate-800">
              Confirm Delete File
            </h4>
            <p className="text-slate-500 text-xs mt-2 leading-relaxed">
              Are you sure you want to permanently remove this secured backup? This cannot be restored.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-display font-bold text-xs shadow-3d-white active:scale-95 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deleteTargetId;
                  setDeleteTargetId(null);
                  await onDeleteDocument(id);
                }}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-display font-bold text-xs shadow-3d-red active:scale-95 transition-all cursor-pointer"
                id="modal-confirm-delete-btn"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Category Selection Tabs bar */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h3 className="text-2xl font-display font-extrabold text-slate-800">
            Vault Categories
          </h3>
          <p className="text-slate-400 text-xs mt-1 font-medium">
            Browse stored documents grouped by legal category.
          </p>
        </div>

        {/* Scan Button on Top relative to this Category as requested! */}
        <button
          onClick={() => onScanWithCategory(selectedCategory)}
          className="px-5 py-3 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-amber-300 border border-amber-550/30 font-display font-bold text-xs flex items-center gap-2 shadow-3d-emerald hover:translate-y-0.5 transition-all cursor-pointer"
          id="category-scan-header-btn"
        >
          <Scan className="w-4.5 h-4.5 text-amber-400 animate-pulse" />
          <span>Scan Secure {selectedCategory}</span>
        </button>
      </div>

      {/* Categories horizontal tabs row */}
      <div className="flex gap-2.5 overflow-x-auto pb-4.5 scrollbar-thin">
        {categoryTabs.map((item) => {
          const Icon = item.icon;
          const active = selectedCategory === item.cat;
          const count = documents.filter((d) => d.documentType === item.cat).length;

          return (
            <button
              key={item.cat}
              onClick={() => setSelectedCategory(item.cat)}
              className={`flex items-center gap-2.5 px-4.5 py-3 border rounded-2xl font-display font-bold text-xs shrink-0 whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'border-amber-400 bg-emerald-50 text-emerald-950 shadow-3d-emerald-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
              }`}
              id={`cat-tab-selector-${item.cat}`}
            >
              <Icon className={active ? 'w-4 h-4 shrink-0 text-emerald-750' : 'w-4 h-4 shrink-0'} />
              <span>{item.label}</span>
              <span className={`text-3xs font-mono font-bold py-0.5 px-1.5 rounded-full ${active ? 'bg-emerald-150 text-emerald-900 font-extrabold' : 'bg-slate-100 text-slate-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Target listings grid */}
      <div className="mt-6">
        {filteredDocs.length === 0 ? (
          <div className="text-center p-16 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/20 text-slate-400 text-xs font-semibold">
            No secure duplicates archived under the **{selectedCategory}** category.
            <button
              onClick={() => onScanWithCategory(selectedCategory)}
              className="mt-4 block mx-auto text-emerald-700 hover:text-emerald-850 hover:underline font-bold text-xs cursor-pointer"
            >
              Scan a {selectedCategory} document now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocs.map((doc, idx) => (
              <motion.div
                whileHover={{ y: -3 }}
                onClick={() => onInspectDocument(doc)}
                key={doc.id}
                className="group relative rounded-2xl border border-slate-250 bg-white p-5 cursor-pointer shadow-3d-white hover:border-amber-450 hover:shadow-3d-emerald/5 transition-all flex flex-col justify-between"
                id={`cat-doc-cell-${selectedCategory}-${idx}`}
              >
                <div>
                  {/* Miniature Image Preview Frame */}
                  <div className="relative aspect-video rounded-xl bg-slate-900 border border-slate-200/85 mb-4 p-1.5 flex items-center justify-center overflow-hidden">
                    <img
                      src={doc.fileData}
                      alt={doc.documentName}
                      style={{
                        filter:
                          doc.filterName === 'grayscale'
                            ? 'grayscale(100%)'
                            : doc.filterName === '4k'
                            ? 'saturate(165%) contrast(115%) brightness(105%)'
                            : doc.filterName === 'monoCode'
                            ? 'contrast(200%) grayscale(100%)'
                            : `brightness(${doc.brightness || 100}%) contrast(${doc.contrast || 100}%)`,
                        transform: `rotate(${doc.rotation || 0}deg)`,
                      }}
                      className="max-h-[64px] object-contain rounded-md filter shadow-xs group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-3xs text-amber-300 lg:font-display font-bold bg-emerald-950/95 py-1.5 px-3 rounded-md border border-amber-500/30 shadow-3d-emerald-sm">
                        VIEW SECURE CARD
                      </span>
                    </div>
                  </div>

                  <h4 className="font-display font-extrabold text-sm text-slate-700 truncate leading-snug">
                    {doc.documentName}
                  </h4>
                  <p className="text-slate-400 text-3xs font-medium tracking-wide mt-1 truncate">
                    HOLDER: {doc.personName}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-dashed border-slate-100 flex items-center justify-between">
                  <span className="text-slate-400 font-mono text-3xs font-bold">{doc.fileSize}</span>

                  {/* Actions column */}
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => handleDelete(e, doc.id)}
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      className="p-2 bg-red-50 hover:bg-red-100/90 border border-red-100 text-red-650 rounded-xl transition-all shadow-sm active:translate-y-0.5 cursor-pointer flex items-center justify-center"
                      title="Delete secured photocopy document"
                      id={`delete-doc-btn-${doc.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Safety Badge footer */}
      <div className="mt-12 p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl flex items-center gap-3">
        <Shield className="w-5 h-5 text-amber-600 shrink-0" />
        <p className="text-emerald-800 text-xs font-semibold">
          Cloud Isolation: These duplicate certificates are locked in personal Firestore vaults and backed with state-grade local sandboxing.
        </p>
      </div>
    </div>
  );
}
