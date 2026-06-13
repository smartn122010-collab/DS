import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import {
  FileDown,
  FolderOpen,
  Plus,
  ArrowUpRight,
  User,
  ExternalLink,
  CheckCircle2,
  Lock,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';
import { DocumentItem } from '../types';

interface DownloadViewProps {
  documents: DocumentItem[];
  onTriggerAddToPerson: (personName: string) => void;
}

export default function DownloadView({ documents, onTriggerAddToPerson }: DownloadViewProps) {
  const [expandedPerson, setExpandedPerson] = useState<string | null>(null);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  // Grouping documents by person name
  const groupDocsByPerson = () => {
    const map: { [key: string]: DocumentItem[] } = {};
    documents.forEach((doc) => {
      const name = doc.personName.trim();
      const key = name.toLowerCase();
      // Match key but store the original formatted name
      const displayKey = Object.keys(map).find((k) => k.toLowerCase() === key) || name;
      if (map[displayKey]) {
        map[displayKey].push(doc);
      } else {
        map[displayKey] = [doc];
      }
    });
    return map;
  };

  const groupedPeople = groupDocsByPerson();

  // Unified PDF generator using jspdf
  const generateDocumentPDF = (docItem: DocumentItem) => {
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Background accent colors (emerald and gold style)
      pdf.setFillColor(236, 253, 245); // light emerald-50
      pdf.rect(0, 0, 210, 45, 'F');

      // Top Header Header Title
      pdf.setTextColor(6, 78, 59); // emerald-900 font-display
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(22);
      pdf.text('DOCUMENT STORE', 15, 20);

      pdf.setTextColor(180, 83, 9); // amber-700 / gold
      pdf.setFontSize(10);
      pdf.text('SECURE GOLD VAULT CERTIFICATE REPLICA', 15, 28);

      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`SERIAL: DS-GOLD-LOCK-${docItem.id.slice(0, 8).toUpperCase()}`, 15, 34);

      // Meta Box Info
      pdf.setDrawColor(226, 232, 240);
      pdf.setFillColor(255, 255, 255);
      pdf.rect(15, 50, 180, 45, 'FD');

      // Left Meta details
      pdf.setTextColor(15, 23, 42); // slate-900
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.text(`Holder Name:`, 20, 58);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${docItem.personName}`, 55, 58);

      pdf.setFont('helvetica', 'bold');
      pdf.text(`Doc Type:`, 20, 68);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${docItem.documentType}`, 55, 68);

      pdf.setFont('helvetica', 'bold');
      pdf.text(`File Size:`, 20, 78);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${docItem.fileSize}`, 55, 78);

      pdf.setFont('helvetica', 'bold');
      pdf.text(`Uploaded:`, 20, 88);
      pdf.setFont('helvetica', 'normal');
      pdf.text(new Date(docItem.createdAt).toLocaleDateString(), 55, 88);

      // Scanned Image Header
      pdf.setTextColor(15, 23, 42);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);
      pdf.text('SCANNED DOCUMENT PREVIEW', 15, 110);

      // Draw dotted divider
      pdf.setLineDashPattern([2, 2], 0);
      pdf.line(15, 115, 195, 115);

      // Embed Base64 scanned picture
      if (docItem.fileData && docItem.fileData.startsWith('data:image')) {
        // Retrieve base64 clean image context
        const imgParts = docItem.fileData.split(',');
        const imgBase64 = imgParts[1];
        const formatMatch = imgParts[0].match(/:(.*?);/);
        const formatType = formatMatch ? formatMatch[1].split('/')[1] : 'jpeg';

        try {
          // Adjust for width and heights depending on container ratios
          pdf.addImage(
            docItem.fileData,
            formatType.toUpperCase() === 'SVG+XML' ? 'PNG' : formatType.toUpperCase(),
            15,
            120,
            180,
            110,
            undefined,
            'FAST'
          );
        } catch (imgErr) {
          console.warn("Failed embedding precise image inside jsPDF. Displaying outline fallback.", imgErr);
          // Fallback box
          pdf.setFillColor(241, 245, 249);
          pdf.rect(15, 120, 180, 110, 'F');
          pdf.setTextColor(100, 116, 139);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Secure Scanned Content Embossed inside Vault', 50, 170);
        }
      }

      // Restore direct line pattern
      pdf.setLineDashPattern([], 0);

      // Notes and details Section
      if (docItem.notes) {
        pdf.setFillColor(244, 244, 245);
        pdf.rect(15, 238, 180, 25, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.setTextColor(51, 65, 85);
        pdf.text('Security Annotations Notes:', 18, 244);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8.5);
        pdf.text(docItem.notes, 18, 250);
      }

      // Security Seal Stamp Signatures
      pdf.setFillColor(6, 95, 70); // emerald-800
      pdf.rect(150, 269, 45, 14, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.text('VERIFIED REPLICA', 154, 275);
      pdf.setFontSize(7);
      pdf.text('SECURE GOLD VAULT', 154, 280);

      // Download file naming format
      pdf.save(`${docItem.personName}_${docItem.documentName.replace(/\s+/g, '_')}.pdf`);
      triggerToastAlert(`Successfully downloaded: ${docItem.documentName}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Error building client-side high-fidelity PDF. Verify library connections.");
    }
  };

  // Group export - downloads a beautiful multi-page PDF covering all documents for this specific person
  const generateMultiPagePersonPDF = (personName: string, items: DocumentItem[]) => {
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      items.forEach((item, idx) => {
        if (idx > 0) {
          pdf.addPage();
        }

        // Header Background block
        pdf.setFillColor(236, 253, 245);
        pdf.rect(0, 0, 210, 45, 'F');

        // Header branding
        pdf.setTextColor(6, 78, 59);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(22);
        pdf.text('DOCUMENT STORE', 15, 20);

        pdf.setTextColor(180, 83, 9);
        pdf.setFontSize(10);
        pdf.text(`CONSOLIDATED HOLDER ARCHIVE: ${personName.toUpperCase()}`, 15, 28);

        pdf.setFontSize(8);
        pdf.setTextColor(100, 116, 139);
        pdf.text(`DOC ${idx + 1} OF ${items.length} · SERIAL: DS-${item.id.slice(0, 8).toUpperCase()}`, 15, 34);

        // Meta parameters list box
        pdf.setDrawColor(226, 232, 240);
        pdf.setFillColor(255, 255, 255);
        pdf.rect(15, 52, 180, 45, 'FD');

        pdf.setTextColor(15, 23, 42);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10.5);
        pdf.text(`Holder Folder:`, 20, 60);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`${item.personName}`, 55, 60);

        pdf.setFont('helvetica', 'bold');
        pdf.text(`Document Type:`, 20, 69);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`${item.documentType}`, 55, 69);

        pdf.setFont('helvetica', 'bold');
        pdf.text(`Label Target:`, 20, 78);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`${item.documentName}`, 55, 78);

        pdf.setFont('helvetica', 'bold');
        pdf.text(`Creation Date:`, 20, 87);
        pdf.setFont('helvetica', 'normal');
        pdf.text(new Date(item.createdAt).toLocaleDateString(), 55, 87);

        // Scanned Preview Text
        pdf.setTextColor(15, 23, 42);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('SECURED DIGITAL BACKUP COPY', 15, 110);

        pdf.setLineDashPattern([2, 2], 0);
        pdf.line(15, 114, 195, 114);

        // Embed Base64 scanner preview image
        if (item.fileData && item.fileData.startsWith('data:image')) {
          const imgParts = item.fileData.split(',');
          const formatMatch = imgParts[0].match(/:(.*?);/);
          const formatType = formatMatch ? formatMatch[1].split('/')[1] : 'jpeg';

          try {
            pdf.addImage(
              item.fileData,
              formatType.toUpperCase() === 'SVG+XML' ? 'PNG' : formatType.toUpperCase(),
              15,
              120,
              180,
              110,
              undefined,
              'FAST'
            );
          } catch (imgErr) {
            console.warn("Failed embedding image inside multipage pdf", imgErr);
            pdf.setFillColor(241, 245, 249);
            pdf.rect(15, 120, 180, 110, 'F');
          }
        }

        // Restore format settings
        pdf.setLineDashPattern([], 0);

        // Stamp Sign
        pdf.setFillColor(6, 95, 70); // emerald-800
        pdf.rect(150, 269, 45, 14, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.text('VERIFIED REPLICA', 154, 275);
        pdf.setFontSize(7);
        pdf.text('DOCUMENT STORE VAULT', 154, 280);
      });

      pdf.save(`${personName}_Folder_All_Certificates.pdf`);
      triggerToastAlert(`Successfully created consolidated folder PDF for ${personName}`);
    } catch (e) {
      console.error(e);
      alert("Error printing consolidated folder. Retry again.");
    }
  };

  const triggerToastAlert = (msg: string) => {
    setDownloadSuccessMessage(msg);
    setTimeout(() => {
      setDownloadSuccessMessage(null);
    }, 3200);
  };

  const toggleExpand = (person: string) => {
    if (expandedPerson === person) {
      setExpandedPerson(null);
    } else {
      setExpandedPerson(person);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 font-sans select-none">
      {/* Download Header banner */}
      <div className="mb-8 font-sans">
        <h3 className="text-2xl font-display font-extrabold text-slate-800 flex items-center gap-2">
          <span>Unified Storage Folders</span>
          <FolderOpen className="w-5 h-5 text-emerald-700 shrink-0" />
        </h3>
        <p className="text-slate-404 text-xs mt-1 font-medium">
          Grouped directory matching folders structure. Click to export individual documents or download multi-item consolidated PDFs.
        </p>
      </div>

      {Object.keys(groupedPeople).length === 0 ? (
        <div className="text-center p-16 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/20 text-slate-400 text-xs font-semibold">
          Your private vault is currently empty. Scan cards first.
        </div>
      ) : (
        <div className="space-y-4">
          {Object.keys(groupedPeople).map((person, idx) => {
            const items = groupedPeople[person];
            const isExpanded = expandedPerson === person;

            return (
              <div
                key={idx}
                className="relative rounded-3xl border border-slate-250 bg-white shadow-3d-white p-6 transition-all"
                id={`folder-person-card-${idx}`}
              >
                {/* Accordion Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer" onClick={() => toggleExpand(person)}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center font-display font-black text-lg relative shadow-3d-white">
                      <span>{person.slice(0, 2).toUpperCase()}</span>
                      {/* Floating mini count circles */}
                      <span className="absolute top-[-4px] right-[-4px] w-5 h-5 rounded-full bg-emerald-700 text-amber-200 font-mono text-3xs font-extrabold flex items-center justify-center border-2 border-amber-305 animate-pulse">
                        {items.length}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-display font-extrabold text-base text-slate-700">{person}</h4>
                      <span className="text-slate-404 font-mono text-2xs font-extrabold uppercase mt-1 block">
                        Folder: {items.length} {items.length === 1 ? 'secure certificate' : 'certificates'}
                      </span>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        generateMultiPagePersonPDF(person, items);
                      }}
                      className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 border border-amber-550/30 text-amber-300 font-display font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-3d-emerald-sm transition-all cursor-pointer"
                      id={`download-folder-${person}`}
                    >
                      <FileDown className="w-4 h-4 text-amber-400" />
                      <span>Download Folder PDF</span>
                    </button>

                    {/* Continued Add button (+) matching: e.g. "upload aadhar card upload finies another document that person contiue that also + icon click same file store to file and same structre" */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onTriggerAddToPerson(person);
                      }}
                      className="p-2 border border-slate-250 hover:border-amber-400 bg-white text-slate-550 hover:text-emerald-850 hover:bg-emerald-50 rounded-xl shadow-3d-white transition-all cursor-pointer"
                      title={`Add another document under ${person}'s folder`}
                      id={`quick-plus-add-${person}`}
                    >
                      <Plus className="w-4.5 h-4.5" />
                    </button>

                    <div className="text-slate-400 pl-1">
                      {isExpanded ? <ChevronUp className="w-5 h-5 pointer-events-none" /> : <ChevronDown className="w-5 h-5 pointer-events-none" />}
                    </div>
                  </div>
                </div>

                {/* Extended Folder documents listing */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden mt-6 pt-5.5 border-t border-dashed border-slate-105"
                    >
                      <span className="text-slate-402 text-3xs font-extrabold uppercase tracking-wider block mb-3">
                        Folder items list index
                      </span>

                      <div className="space-y-3">
                        {items.map((doc, dIdx) => (
                          <div
                            key={doc.id}
                            className="p-3.5 border border-slate-200 rounded-2xl flex items-center justify-between gap-4.5 hover:border-slate-350 bg-slate-50/40 transition-all shadow-xs"
                            id={`person-doc-item-${dIdx}`}
                          >
                            <div className="flex items-center gap-3 truncate">
                              <div className="w-8.5 h-8.5 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                                <FileText className="w-4 h-4" />
                              </div>
                              <div className="truncate">
                                <h5 className="font-display font-bold text-xs text-slate-700 truncate leading-tight">
                                  {doc.documentName}
                                </h5>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className="text-emerald-850 font-mono text-3xs font-extrabold uppercase px-1.5 py-0.5 bg-emerald-50 rounded-md">
                                    {doc.documentType}
                                  </span>
                                  <span className="text-slate-400 font-mono text-3xs font-bold">
                                    Size: {doc.fileSize}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Direct individual PDF Download */}
                            <button
                              onClick={() => generateDocumentPDF(doc)}
                              className="px-3 py-1.5 bg-white border border-slate-250 hover:border-amber-400 text-slate-600 hover:text-emerald-850 text-2xs font-bold rounded-lg flex items-center gap-1 shadow-3d-white cursor-pointer transition-all shrink-0"
                              id={`download-single-pdf-${doc.id}`}
                            >
                              <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Download PDF</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating alert toasts */}
      <AnimatePresence>
        {downloadSuccessMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-white py-3.5 px-5 rounded-2xl flex items-center gap-3.5 shadow-2xl max-w-sm border-l-4 border-l-amber-500"
          >
            <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 stroke-[2.5] text-amber-955" />
            </div>
            <p className="font-display font-semibold text-xs leading-normal">{downloadSuccessMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
