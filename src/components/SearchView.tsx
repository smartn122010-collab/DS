import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  User,
  FileText,
  Calendar,
  X,
  Plus,
  ArrowRight,
  Sparkles,
  Download,
  Notebook,
  Trash2
} from 'lucide-react';
import { DocumentItem } from '../types';

interface SearchViewProps {
  documents: DocumentItem[];
  onTriggerNewScanForUser: (personName: string) => void;
  onDeleteDocument: (docId: string) => Promise<void>;
}

export default function SearchView({ documents, onTriggerNewScanForUser, onDeleteDocument }: SearchViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleDelete = async (e: React.MouseEvent | React.TouchEvent, docId: string) => {
    e.stopPropagation();
    if (e.cancelable) {
      e.preventDefault();
    }
    setDeleteConfirmId(docId);
  };

  // Auto suggestions of matching document names/person
  const getSuggestions = () => {
    if (!searchQuery) return [];
    const query = searchQuery.toLowerCase();
    const suggestionsSet = new Set<string>();

    documents.forEach((doc) => {
      if (doc.documentName.toLowerCase().includes(query)) {
        suggestionsSet.add(doc.documentName);
      }
      if (doc.personName.toLowerCase().includes(query)) {
        suggestionsSet.add(doc.personName);
      }
    });

    return Array.from(suggestionsSet).slice(0, 5);
  };

  const filteredDocs = documents.filter((doc) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      doc.documentName.toLowerCase().includes(query) ||
      doc.personName.toLowerCase().includes(query) ||
      doc.documentType.toLowerCase().includes(query) ||
      (doc.notes && doc.notes.toLowerCase().includes(query))
    );
  });

  // Unique list of people holding documents in this secure index
  const getPeopleList = () => {
    const list: { name: string; count: number; docs: DocumentItem[] }[] = [];
    documents.forEach((doc) => {
      const idx = list.findIndex((p) => p.name.toLowerCase() === doc.personName.toLowerCase());
      if (idx > -1) {
        list[idx].count += 1;
        list[idx].docs.push(doc);
      } else {
        list.push({ name: doc.personName, count: 1, docs: [doc] });
      }
    });
    return list;
  };

  const suggestions = getSuggestions();
  const people = getPeopleList();

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 font-sans select-none">
      {/* Search Header Info */}
      <div className="mb-6">
        <h3 className="text-2xl font-display font-extrabold text-slate-800">
          Search Document Vault
        </h3>
        <p className="text-slate-400 text-xs mt-1.5 font-medium">
          Enter any saved document tag, holder name, or notes parameter to locate duplicates instantly.
        </p>
      </div>

      {/* Styled 3D Search box input */}
      <div className="relative group max-w-xl mb-8">
        {/* Outer 3D Shadow Box */}
        <div className="absolute inset-0 bg-emerald-800 rounded-2xl translate-y-1.5 transition-transform" />
        <div className="relative flex items-center bg-white border-2 border-slate-200 focus-within:border-amber-505 py-3.5 px-4.5 rounded-2xl translate-y-0 active:translate-y-1 hover:border-slate-350 transition-all shadow-md group-focus-within:translate-y-1">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by label name, category or holder name..."
            className="w-full focus:outline-hidden font-display font-semibold text-slate-700 text-sm placeholder:text-slate-400 bg-transparent"
            id="search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-slate-400 hover:text-slate-600 focus:outline-hidden p-1 bg-slate-100 rounded-full cursor-pointer"
              id="clear-search-btn"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Suggestion list overlay wrapper */}
        <AnimatePresence>
          {suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute left-0 right-0 top-full mt-2.5 bg-white border border-slate-200 rounded-2xl shadow-xl z-20 p-2"
            >
              <span className="text-slate-400 text-4xs font-black uppercase tracking-widest pl-3 py-1.5 block">
                Auto suggestions
              </span>
              {suggestions.map((sug, i) => (
                <button
                  key={i}
                  onClick={() => setSearchQuery(sug)}
                  className="w-full text-left px-3 py-2 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 font-display font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-between"
                  id={`search-suggestion-${i}`}
                >
                  <span>{sug}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-40 text-emerald-800" />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main query results column */}
        <div className="md:col-span-2">
          <h4 className="font-display font-extrabold text-base text-slate-700 mb-4">
            {searchQuery ? 'Matching Search Results' : 'All Encrypted Documents'}
          </h4>

          {filteredDocs.length === 0 ? (
            <div className="text-center p-12 border-2 border-dashed border-slate-205 rounded-2xl text-slate-400 text-xs font-semibold">
              No matching files found. Expand your parameters or update the spell check search query.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredDocs.map((doc, idx) => (
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedDoc(doc)}
                  key={doc.id}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-white shadow-3d-white hover:border-amber-400 hover:shadow-3d-emerald/5 cursor-pointer flex flex-col justify-between transition-all"
                  id={`search-doc-cell-${idx}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <FileText className="w-4.5 h-4.5" />
                    </div>
                    <div className="truncate flex-1">
                      <h5 className="font-display font-bold text-sm text-slate-700 truncate">{doc.documentName}</h5>
                      <span className="font-display font-black text-emerald-850 text-3xs uppercase tracking-wider block bg-emerald-50 py-0.5 px-2 rounded-md w-fit mt-1 border border-emerald-100">
                        {doc.documentType}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-dashed border-slate-100 flex items-center justify-between text-slate-405 font-sans text-3xs font-medium">
                    <span className="truncate">Holder: {doc.personName} · {doc.fileSize}</span>
                    <button
                      onClick={(e) => handleDelete(e, doc.id)}
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      className="p-1 px-2.5 bg-red-50 hover:bg-red-100 text-red-650 font-semibold text-3xs rounded-xl border border-red-100 active:translate-y-0.5 shadow-sm transition-all focus:outline-hidden cursor-pointer flex items-center gap-1 shrink-0"
                      title="Delete secured photocopy document"
                      id={`delete-search-btn-${doc.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Directory Side Panel (Screen 6 People listing) */}
        <div>
          <h4 className="font-display font-extrabold text-base text-slate-700 mb-4 flex items-center gap-1.5">
            <User className="w-5 h-5 text-emerald-700" />
            <span>Holder Directories</span>
          </h4>

          {people.length === 0 ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center text-slate-400 text-2xs font-semibold">
              Indices empty
            </div>
          ) : (
            <div className="space-y-3">
              {people.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => setSearchQuery(p.name)}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-white hover:border-amber-400 hover:bg-emerald-50/5 cursor-pointer flex items-center justify-between transition-all shadow-3d-white"
                  id={`search-person-${idx}`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <div className="w-9 h-9 rounded-xl bg-slate-105 border border-slate-200 text-slate-600 flex items-center justify-center font-display font-extrabold text-sm uppercase shrink-0">
                      {p.name.charAt(0)}
                    </div>
                    <div className="truncate">
                      <h5 className="font-display font-bold text-xs text-slate-700 truncate">{p.name}</h5>
                      <span className="text-slate-400 font-mono text-3xs font-bold leading-none block">
                        {p.count} {p.count === 1 ? 'document' : 'documents'}
                      </span>
                    </div>
                  </div>

                  {/* Add document quickly under this person */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTriggerNewScanForUser(p.name);
                    }}
                    className="p-1.5 px-3 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-950 rounded-xl text-2xs font-bold transition-all border border-emerald-100 shadow-3d-emerald-sm hover:translate-y-0.5 cursor-pointer flex items-center gap-1 shrink-0"
                    title={`Add more documents for ${p.name}`}
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-600" />
                    <span>Scan</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Details Inspector Modal of Selected Card */}
      <AnimatePresence>
        {selectedDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full flex flex-col overflow-hidden relative"
              id="document-inspect-modal"
            >
              {/* Header */}
              <div className="p-5.5 border-b border-slate-100 flex justify-between items-center bg-linear-to-b from-slate-50 to-transparent">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-50 rounded-lg text-emerald-750">
                    <Sparkles className="w-5 h-5 text-amber-505" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm text-slate-800 tracking-tight">
                      {selectedDoc.documentName}
                    </h4>
                    <span className="text-slate-400 font-mono text-xs font-bold leading-tight uppercase block">
                      {selectedDoc.documentType} · HOLDER: {selectedDoc.personName}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer animate-pulse"
                  id="inspect-modal-close-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto max-h-[480px] space-y-6">
                {/* Visual Image Screen */}
                <div className="relative border border-slate-250 rounded-2xl overflow-hidden bg-slate-900 aspect-video flex items-center justify-center p-3 select-none">
                  {/* Dynamic CSS styles applied directly from stored metadata */}
                  <img
                    src={selectedDoc.fileData}
                    alt={selectedDoc.documentName}
                    style={{
                      filter:
                        selectedDoc.filterName === 'grayscale'
                          ? 'grayscale(100%)'
                          : selectedDoc.filterName === '4k'
                          ? 'saturate(165%) contrast(115%) brightness(105%)'
                          : selectedDoc.filterName === 'monoCode'
                          ? 'contrast(200%) grayscale(100%)'
                          : `brightness(${selectedDoc.brightness || 100}%) contrast(${selectedDoc.contrast || 100}%)`,
                      transform: `rotate(${selectedDoc.rotation || 0}deg)`,
                      transition: 'all 0.1s ease',
                    }}
                    className="max-h-[220px] object-contain rounded-lg filter shadow-lg"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2.5 right-2.5 px-3 py-1 rounded-xl bg-emerald-805 text-amber-300 border border-amber-500/20 font-mono text-3xs font-black tracking-wider shadow-3d-emerald">
                    FHD 1080P ORIGINAL
                  </div>
                </div>

                {/* Index Info grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-3xs font-extrabold uppercase block leading-none mb-1">Holder Name</span>
                    <span className="font-display font-medium text-slate-700 text-xs">{selectedDoc.personName}</span>
                  </div>
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-3xs font-extrabold uppercase block leading-none mb-1">Document Type</span>
                    <span className="font-display font-extrabold text-emerald-850 text-xs">{selectedDoc.documentType}</span>
                  </div>
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-3xs font-extrabold uppercase block leading-none mb-1">Indexed File Size</span>
                    <span className="font-mono text-slate-700 text-xs font-bold">{selectedDoc.fileSize}</span>
                  </div>
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-3xs font-extrabold uppercase block leading-none mb-1">Creation Date</span>
                    <span className="font-mono text-slate-700 text-xs">
                      {new Date(selectedDoc.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                {/* Notes and properties */}
                {selectedDoc.notes && (
                  <div className="p-4 bg-emerald-50/25 border border-emerald-100 rounded-xl">
                    <span className="text-emerald-950 font-display font-bold text-2xs block flex items-center gap-1.5 leading-none mb-2">
                      <Notebook className="w-3.5 h-3.5 text-amber-600" />
                      <span>Security Vault Annotations</span>
                    </span>
                    <p className="text-slate-600 text-xs leading-relaxed font-sans">{selectedDoc.notes}</p>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => handleDelete(e, selectedDoc.id)}
                  className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-650 border border-red-100 rounded-xl font-display font-bold text-xs shadow-sm active:translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5"
                  id="inspect-delete-btn"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDoc(null)}
                  className="px-5 py-2.5 hover:bg-slate-200 rounded-xl text-slate-600 font-display font-bold text-xs transition-all shadow-3d-white cursor-pointer"
                  id="inspect-close-footer"
                >
                  Close Vault Card
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom secure deletion modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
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
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-display font-bold text-xs shadow-3d-white active:scale-95 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deleteConfirmId;
                  setDeleteConfirmId(null);
                  await onDeleteDocument(id);
                  if (selectedDoc?.id === id) {
                    setSelectedDoc(null);
                  }
                }}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-display font-bold text-xs shadow-3d-red active:scale-95 transition-all cursor-pointer"
                id="search-confirm-delete-btn"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
