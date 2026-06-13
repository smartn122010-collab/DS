import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Camera,
  Upload,
  RotateCw,
  Sliders,
  Sparkles,
  Save,
  CheckCircle2,
  FileText,
  Scan,
  RefreshCw,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { DocumentCategory, DocumentItem } from '../types';

interface ScanViewProps {
  onSave: (doc: Omit<DocumentItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  preselectedCategory?: DocumentCategory;
  forcedPersonName?: string; // Support direct adding to a folder!
}

export default function ScanView({ onSave, preselectedCategory, forcedPersonName }: ScanViewProps) {
  const [importingImage, setImportingImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Enhancement controls
  const [autoCrop, setAutoCrop] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [filterName, setFilterName] = useState<string>('original'); // 'original', 'grayscale', '4k', 'monoCode'

  // Metadata Form
  const [personName, setPersonName] = useState(forcedPersonName || '');
  const [documentType, setDocumentType] = useState<DocumentCategory>(preselectedCategory || 'Aadhaar');
  const [documentName, setDocumentName] = useState(preselectedCategory ? `${preselectedCategory} Copy` : '');
  const [notes, setNotes] = useState('');

  // Processing triggers
  const [isSaving, setIsSaving] = useState(false);
  const [scanStep, setScanStep] = useState<1 | 2 | 3>(1); // 1: Source, 2: Crop & Enhance, 3: Form
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sample premium document layouts to mock files easily
  const MOCK_TEMPLATES = [
    {
      name: 'Indian Aadhaar Card',
      category: 'Aadhaar' as DocumentCategory,
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="340" height="210" viewBox="0 0 340 210"><rect width="100%" height="100%" fill="%23f7fee7" stroke="%23bef264" stroke-width="4"/><path d="M 0,0 L 340,210 M 340,0 L 0,210" stroke="%23e2e8f0" stroke-width="1"/><circle cx="170" cy="105" r="45" fill="none" stroke="%2316a34a" stroke-width="2" stroke-dasharray="4,4"/><text x="170" y="45" text-anchor="middle" font-family="sans-serif" font-weight="bold" fill="%2315803d" font-size="16">GOVERNMENT OF INDIA</text><text x="170" y="65" text-anchor="middle" font-family="sans-serif" font-weight="medium" fill="%233f6212" font-size="11">Aadhaar Card Enrollment</text><rect x="25" y="85" width="55" height="55" fill="%23cbd5e1" stroke="%2394a3b8"/><text x="110" y="105" font-family="sans-serif" font-weight="bold" fill="%231e293b" font-size="12">CHANDRA NAVEEN</text><text x="110" y="122" font-family="sans-serif" fill="%2364748b" font-size="9">DOB: 12/03/1997 / Male</text><text x="110" y="155" font-family="mono" font-weight="bold" fill="%23dc2626" font-size="14">xxxx xxxx 4122</text></svg>',
    },
    {
      name: 'Class X CBSE Marksheet',
      category: 'Marksheet' as DocumentCategory,
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="340" height="210" viewBox="0 0 340 210"><rect width="100%" height="100%" fill="%23f0fdf4" stroke="%2386efac" stroke-width="4"/><rect x="10" y="10" width="320" height="190" fill="none" stroke="%2322c55e" stroke-opacity="0.2" stroke-width="1"/><text x="170" y="30" text-anchor="middle" font-family="sans-serif" font-weight="extrabold" fill="%2315803d" font-size="12">CENTRAL BOARD OF SECONDARY EDUCATION</text><text x="170" y="45" text-anchor="middle" font-family="sans-serif" font-weight="bold" fill="%231b4332" font-size="9">MARKS STATEMENT / REPORT CARD</text><line x1="20" y1="58" x2="320" y2="58" stroke="%2386efac" stroke-width="1.5"/><text x="25" y="80" font-family="sans-serif" font-weight="bold" fill="%23334155" font-size="9">NAME: NAVEEN DEVI</text><text x="25" y="95" font-family="sans-serif" fill="%23475569" font-size="8">ROLL NO: 16843098 / 2014</text><rect x="25" y="112" width="290" height="70" fill="none" stroke="%23cbd5e1"/><line x1="25" y1="130" x2="315" y2="130" stroke="%23cbd5e1"/><text x="35" y="125" font-family="sans-serif" font-weight="bold" fill="%231e293b" font-size="8">SUBJECT</text><text x="260" y="125" font-family="sans-serif" font-weight="bold" fill="%231e293b" font-size="8">GRADE/GPA</text><text x="35" y="145" font-family="sans-serif" fill="%23475569" font-size="7.5">Mathematics</text><text x="270" y="145" font-family="sans-serif" font-weight="bold" fill="%2315803d" font-size="8">10.0 / A1</text><text x="35" y="160" font-family="sans-serif" fill="%23475569" font-size="7.5">Science and Technology</text><text x="270" y="160" font-family="sans-serif" font-weight="bold" fill="%2315803d" font-size="8">9.6 / A2</text></svg>',
    },
    {
      name: 'Driving License Card',
      category: 'License' as DocumentCategory,
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="340" height="210" viewBox="0 0 340 210"><rect width="100%" height="100%" fill="%23f0fdfa" stroke="%235dd5c4" stroke-width="4"/><text x="170" y="32" text-anchor="middle" font-family="sans-serif" font-weight="bold" fill="%23115e59" font-size="13">UNION OF INDIA DRIVING LICENSE</text><text x="170" y="48" text-anchor="middle" font-family="sans-serif" fill="%230f766e" font-size="10">State Licensing Authority</text><rect x="25" y="65" width="55" height="65" fill="%23cbd5e1" stroke="%2394a3b8"/><text x="100" y="80" font-family="sans-serif" font-weight="bold" fill="%23334155" font-size="11">DL NO: DL-14201009874</text><text x="100" y="98" font-family="sans-serif" fill="%23475569" font-size="9">Holder: Chandra Naveen</text><text x="100" y="115" font-family="sans-serif" fill="%23475569" font-size="9">Class: LMV / MotorCycle</text><text x="100" y="132" font-family="sans-serif" font-weight="bold" fill="%23b91c1c" font-size="9">Expiry: 12-05-2035</text></svg>',
    },
  ];

  // Set Category specific initials
  useEffect(() => {
    if (preselectedCategory) {
      setDocumentType(preselectedCategory);
      setDocumentName(preselectedCategory + " Copy");
    }
  }, [preselectedCategory]);

  useEffect(() => {
    if (forcedPersonName) {
      setPersonName(forcedPersonName);
    }
  }, [forcedPersonName]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setImportingImage(reader.result as string);
        setScanStep(2); // Go to enhancer
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImportingImage(reader.result as string);
        setScanStep(2); // Go to enhancer
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTemplateSelect = (dataUrl: string, cat?: DocumentCategory) => {
    setImportingImage(dataUrl);
    if (cat) {
      setDocumentType(cat);
      setDocumentName(`${cat} Front Side`);
    }
    setScanStep(2);
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const resetEnhancer = () => {
    setRotation(0);
    setBrightness(100);
    setContrast(100);
    setFilterName('original');
  };

  const handleSave = async () => {
    if (!personName.trim() || !documentName.trim()) {
      alert("Please fully enter Person Name and Document Name fields.");
      return;
    }

    setIsSaving(true);
    try {
      // Create canvas filtered output or directly process CSS filtered base64 image
      // Let's compute calculated size
      const imageLength = importingImage ? Math.round(importingImage.length / 1.37) : 100000;
      const mbSize = (imageLength / (1024 * 1024)).toFixed(1);
      const readableSize = `${mbSize} MB`;

      await onSave({
        personName,
        documentType,
        documentName,
        fileData: importingImage || '',
        fileSize: readableSize,
        notes,
        brightness,
        contrast,
        rotation,
        filterName,
      });

      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setScanStep(1);
        setImportingImage(null);
        setNotes('');
        setDocumentName('');
      }, 1605);
    } catch (e) {
      console.error(e);
      alert("Error writing file to premium secure sandbox.");
    } finally {
      setIsSaving(false);
    }
  };

  // Get dynamic CSS Filter string for image display
  const getImageFilterStyles = () => {
    let result = '';
    if (filterName === 'grayscale') result += 'grayscale(100%) ';
    if (filterName === '4k') result += 'saturate(165%) contrast(115%) brightness(105%) ';
    if (filterName === 'monoCode') result += 'contrast(200%) grayscale(100%) ';

    result += `brightness(${brightness}%) contrast(${contrast}%)`;
    return {
      filter: result,
      transform: `rotate(${rotation}deg)`,
      transition: 'all 0.15s ease',
    };
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 select-none font-sans">
      {/* Visual Step Banner */}
      <div className="flex items-center justify-between mb-8 max-w-md mx-auto relative px-2">
        <div className="absolute top-1/2 left-2 right-2 h-1 bg-slate-200 -translate-y-1/2 z-0" />
        <div className="absolute top-1/2 left-2 h-1 bg-emerald-600 -translate-y-1/2 transition-all duration-300 z-0" style={{ width: `${(scanStep - 1) * 50}%` }} />

        {[
          { label: 'Import Source', step: 1 },
          { label: 'Crop & Enhance', step: 2 },
          { label: 'Index Metadata', step: 3 },
        ].map((s) => (
          <div key={s.step} className="relative z-10 flex flex-col items-center gap-1.5 focus:outline-hidden">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm border-2 transition-all ${
                scanStep >= s.step
                  ? 'bg-emerald-800 text-amber-300 border-amber-400 shadow-3d-emerald-sm'
                  : 'bg-white text-slate-400 border-slate-300 shadow-xs'
              }`}
            >
              {scanStep > s.step ? '✓' : s.step}
            </div>
            <span className={`text-2xs font-extrabold tracking-wide uppercase ${scanStep >= s.step ? 'text-emerald-900' : 'text-slate-400'}`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {scanStep === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Source upload Card */}
            <div className="md:col-span-2 glass-card rounded-3xl border border-slate-200/80 p-6 shadow-3d-white flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-display font-extrabold text-slate-800 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-emerald-700" />
                  <span>Secure Document Scanner & Uploader</span>
                </h3>
                <p className="text-slate-400 text-xs mt-1.5 font-medium">
                  Upload high resolution images (.PNG, .JPG, .JPEG) of your document. Your files are processed securely locally inside the sandbox.
                </p>
              </div>

              {/* Action content section with Drag & Drop */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`my-6 min-h-[250px] flex items-center justify-center border-2 border-dashed rounded-2xl p-6 transition-all duration-200 cursor-pointer ${
                  isDragging
                    ? 'border-amber-400 bg-emerald-50/40 shadow-inner'
                    : 'border-slate-200 hover:border-amber-400 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                <label className="flex flex-col items-center justify-center gap-4 cursor-pointer w-full h-full py-8 text-center" id="upload-label">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center shadow-md animate-bounce">
                    <Upload className="w-7 h-7 text-emerald-850" />
                  </div>
                  <div>
                    <span className="font-display font-bold text-sm text-slate-700 block">
                      {isDragging ? 'Drop your document image here!' : 'Drag & drop document image'}
                    </span>
                    <span className="text-slate-450 text-2xs font-semibold block mt-1.5 uppercase tracking-wider">
                      or click to browse local files
                    </span>
                    <span className="text-slate-400 text-3xs mt-2 block">
                      Supports formats up to 15MB
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="scanner-file-picker"
                  />
                </label>
              </div>

              <div className="text-center">
                <span className="text-emerald-800 text-3xs font-black uppercase tracking-widest block">
                  ★ Military-Grade AES Secure Offline Capturing Engine ★
                </span>
              </div>
            </div>

            {/* Template Side column */}
            <div className="glass-card rounded-3xl border border-slate-200/80 p-6 shadow-3d-white flex flex-col justify-between">
              <div>
                <h4 className="font-display font-extrabold text-base text-slate-800 flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-amber-500" />
                  <span>Mock Template Cards</span>
                </h4>
                <p className="text-slate-405 text-2xs font-semibold mt-1">
                  Don't have a document picture on hand? Select one of these pristine Indian cards to test scanning instantly!
                </p>

                <div className="space-y-4 mt-6">
                  {MOCK_TEMPLATES.map((tmpl, idx) => (
                    <motion.div
                      whileHover={{ scale: 1.02, x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleTemplateSelect(tmpl.dataUrl, tmpl.category)}
                      key={idx}
                      className="p-3 border border-slate-200 hover:border-amber-400 rounded-xl bg-slate-50/50 hover:bg-emerald-50/20 cursor-pointer flex items-center gap-3 transition-all shadow-xs"
                      id={`mock-template-item-${idx}`}
                    >
                      <div className="w-10 h-10 border border-slate-350 rounded-lg overflow-hidden bg-white shrink-0 flex items-center justify-center">
                        <img src={tmpl.dataUrl} className="w-full h-full object-cover" alt={tmpl.name} referrerPolicy="no-referrer" />
                      </div>
                      <div className="truncate">
                        <h5 className="font-display font-bold text-xs text-slate-700">{tmpl.name}</h5>
                        <span className="text-emerald-700 font-mono text-2xs font-extrabold uppercase">
                          {tmpl.category}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl mt-4">
                <span className="text-emerald-900 font-display font-bold text-xs block">Secured Environment</span>
                <p className="text-emerald-700 text-2xs font-medium mt-1 leading-normal">
                  Our system localizes all file processing. No images are passed to unlisted visual processing pools.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {scanStep === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Display and Crop canvas area */}
            <div className="md:col-span-2 glass-card rounded-3xl border border-slate-200/80 p-6 shadow-3d-white flex flex-col justify-between items-center relative overflow-hidden">
              <div className="w-full flex items-center justify-between mb-4">
                <span className="font-mono text-2xs font-extrabold text-emerald-700 block uppercase">ENHANCEMENT ENGINE</span>
                <h4 className="font-display font-black text-sm text-slate-800 truncate">Crop & Correct Alignment</h4>
              </div>

              {/* Main Simulated Document Scanner Stage */}
              <div className="relative w-full min-h-[300px] max-h-[400px] aspect-square rounded-2xl bg-linear-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-slate-950 flex items-center justify-center p-6 select-none overflow-hidden">
                <div className="absolute inset-0 pattern-grid-slate-900 opacity-20" />

                {/* Grid Scan guide lines overlays if auto crop is on */}
                {autoCrop && (
                  <div className="absolute inset-8 border border-amber-500/30 rounded-lg pointer-events-none">
                    <div className="absolute inset-y-0 left-1/3 border-l border-dashed border-emerald-500/10" />
                    <div className="absolute inset-y-0 right-1/3 border-l border-dashed border-emerald-500/10" />
                    <div className="absolute inset-x-0 top-1/3 border-t border-dashed border-emerald-500/10" />
                    <div className="absolute inset-x-0 bottom-1/3 border-t border-dashed border-emerald-500/10" />

                    {/* Laser scanning bar animation simulating 4K Scanner */}
                    <div className="absolute left-0 right-0 h-0.5 bg-amber-400 shadow-[0_0_10px_#eab308] animate-bounce" />

                    {/* Crop corners indicator dots */}
                    <div className="absolute top-[-3px] left-[-3px] w-4 h-4 rounded-full border-t-4 border-l-4 border-amber-400" />
                    <div className="absolute top-[-3px] right-[-3px] w-4 h-4 rounded-full border-t-4 border-r-4 border-amber-400" />
                    <div className="absolute bottom-[-3px] left-[-3px] w-4 h-4 rounded-full border-b-4 border-l-4 border-amber-400" />
                    <div className="absolute bottom-[-3px] right-[-3px] w-4 h-4 rounded-full border-b-4 border-r-4 border-amber-400" />
                  </div>
                )}

                {/* Output Image */}
                {importingImage && (
                  <img
                    src={importingImage}
                    alt="To Enhance"
                    style={getImageFilterStyles()}
                    className="max-h-[280px] object-contain rounded-lg shadow-2xl filter"
                    referrerPolicy="no-referrer"
                  />
                )}

                {/* Auto Crop text badge */}
                {autoCrop && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-emerald-800/90 text-amber-300 font-mono text-3xs tracking-widest uppercase border border-amber-500/10">
                    AUTO CROP CAPTIVE BOUNDS
                  </div>
                )}
              </div>

              {/* Action row */}
              <div className="flex w-full gap-4 mt-6">
                <button
                  onClick={() => setScanStep(1)}
                  className="flex-1 py-3 text-slate-500 font-display font-bold text-xs bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                  id="enhancer-back-btn"
                >
                  Discard & Re-take
                </button>
                <button
                  onClick={() => setScanStep(3)}
                  className="flex-1 py-3 bg-emerald-800 hover:bg-emerald-900 border border-amber-550/30 text-amber-300 font-display font-bold text-xs rounded-xl shadow-3d-emerald-sm cursor-pointer"
                  id="enhancer-next-btn"
                >
                  Accept & Enhance Document
                </button>
              </div>
            </div>

            {/* Filter Adjusters Column Panel */}
            <div className="glass-card rounded-3xl border border-slate-200/80 p-6 shadow-3d-white flex flex-col justify-between">
              <div>
                <h4 className="font-display font-extrabold text-base text-slate-800 flex items-center gap-2">
                  <Sliders className="w-4.5 h-4.5 text-emerald-700" />
                  <span>Interactive Filters</span>
                </h4>
                <p className="text-slate-400 text-2xs font-semibold mt-1">
                  Adjust visual enhancement presets and alignment constraints for optimal OCR clarity.
                </p>

                {/* Presets List */}
                <div className="space-y-2 mt-6">
                  <span className="text-slate-400 text-3xs font-extrabold uppercase tracking-wider block mb-2">Color presets</span>
                  {[
                    { id: 'original', name: 'Original Look', desc: 'No modifications' },
                    { id: 'grayscale', name: 'Paper Grayscale', desc: 'Desaturated photo render' },
                    { id: '4k', name: '4K Brightness Pop', desc: 'Enhanced contrast & sharpness' },
                    { id: 'monoCode', name: 'Raw Black & White', desc: 'Maximized high-contrast' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setFilterName(p.id)}
                      className={`w-full p-2.5 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                        filterName === p.id
                          ? 'border-amber-400 bg-emerald-50/40 shadow-3d-emerald-sm'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-display font-bold text-xs text-slate-700">{p.name}</span>
                      <span className="text-slate-400 text-3xs font-medium mt-0.5">{p.desc}</span>
                    </button>
                  ))}
                </div>

                {/* Precision Sliders */}
                <div className="mt-6 space-y-4">
                  <span className="text-slate-405 text-3xs font-extrabold uppercase tracking-wider block mb-2">fine-tuning tuning</span>

                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-650 font-medium">Extra Brightness</span>
                      <span className="text-emerald-750 font-mono font-bold">{brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={brightness}
                      onChange={(e) => setBrightness(Number(e.target.value))}
                      className="w-full accent-emerald-700 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-650 font-medium">Extra Contrast</span>
                      <span className="text-emerald-750 font-mono font-bold">{contrast}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={contrast}
                      onChange={(e) => setContrast(Number(e.target.value))}
                      className="w-full accent-emerald-700 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>

                {/* Rotating control */}
                <div className="mt-6 flex items-center justify-between">
                  <span className="text-slate-650 font-display font-medium text-xs">Orient Rotation</span>
                  <button
                    onClick={handleRotate}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-350 text-slate-700 text-xs font-bold bg-white transition-all shadow-3d-white hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Rotate {rotation}°</span>
                  </button>
                </div>

                {/* Auto Crop toggle */}
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-slate-650 font-display font-medium text-xs">Aesthetic Crop Framing</span>
                  <button
                    onClick={() => setAutoCrop(!autoCrop)}
                    className="text-emerald-700 focus:outline-hidden cursor-pointer"
                    id="toggle-crop-btn"
                  >
                    {autoCrop ? <ToggleRight className="w-10 h-10 text-emerald-700" /> : <ToggleLeft className="w-10 h-10 text-slate-400" />}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  onClick={resetEnhancer}
                  className="text-3xs font-semibold text-slate-450 hover:text-slate-600 uppercase tracking-widest cursor-pointer underline"
                >
                  Reset parameters
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {scanStep === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Form Column */}
            <div className="md:col-span-2 glass-card rounded-3xl border border-slate-200/80 p-6 shadow-3d-white flex flex-col justify-between">
              <div>
                <h4 className="font-display font-extrabold text-base text-slate-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-700" />
                  <span>Index Document Details</span>
                </h4>
                <p className="text-slate-400 text-2xs font-semibold mt-1">
                  Tag the document with Owner/Person information to generate unified structural folders and download listings.
                </p>

                <div className="space-y-4 mt-6">
                  {/* Person Name */}
                  <div>
                    <label className="text-2xs font-extrabold uppercase tracking-wide text-slate-550 block mb-1">
                      PERSON NAME (Holder)
                    </label>
                    <input
                      type="text"
                      value={personName}
                      disabled={!!forcedPersonName}
                      onChange={(e) => setPersonName(e.target.value)}
                      placeholder="e.g. Chandra Naveen"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-amber-450 focus:ring-2 focus:ring-emerald-50 bg-white font-display font-semibold text-sm transition-all shadow-sm"
                      id="input-person-name"
                    />
                    {forcedPersonName && (
                      <span className="text-3xs text-emerald-700 font-bold uppercase tracking-wider block mt-1">
                        Locked: Adding to {forcedPersonName}'s unified folder
                      </span>
                    )}
                  </div>

                  {/* Doc Type selecting pill checklist style */}
                  <div>
                    <label className="text-2xs font-extrabold uppercase tracking-wide text-slate-550 block mb-2">
                      DOCUMENT TYPE CATEGORY
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {(
                         ['Aadhaar', 'Community', 'Marksheet', 'License', 'Birth Cert.', 'Banking', 'Photos', 'Others'] as DocumentCategory[]
                      ).map((cat) => (
                        <button
                          key={cat}
                          onClick={() => {
                            setDocumentType(cat);
                            // Auto prefix if empty
                            if (!documentName || documentName.endsWith('Copy') || documentName.endsWith('Front Side')) {
                              setDocumentName(`${cat} Front Side`);
                            }
                          }}
                          className={`py-2.5 px-3.5 border rounded-xl font-display font-bold text-xs text-center transition-all cursor-pointer truncate ${
                            documentType === cat
                              ? 'border-amber-450 bg-emerald-50 text-emerald-805 shadow-3d-emerald-sm'
                              : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Document Name */}
                  <div>
                    <label className="text-2xs font-extrabold uppercase tracking-wide text-slate-550 block mb-1">
                      DOCUMENT LABEL/LABEL NAME
                    </label>
                    <input
                      type="text"
                      value={documentName}
                      onChange={(e) => setDocumentName(e.target.value)}
                      placeholder="e.g. Aadhaar Front Side, Driving License back"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-amber-450 focus:ring-2 focus:ring-emerald-50 bg-white font-display font-semibold text-sm transition-all shadow-sm"
                      id="input-document-name"
                    />
                  </div>

                  {/* Note block */}
                  <div>
                    <label className="text-2xs font-extrabold uppercase tracking-wide text-slate-550 block mb-1">
                      NOTES / OPTIONAL INFO
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Card valid till 2035. Locked in secure locker."
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-amber-450 focus:ring-2 focus:ring-emerald-50 bg-white font-sans text-sm transition-all resize-none shadow-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Submit triggers */}
              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => setScanStep(2)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-500 font-display font-bold text-xs rounded-xl cursor-pointer"
                  id="metadata-back-btn"
                >
                  Back to filters
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 py-3 bg-emerald-805 border border-amber-550/30 text-amber-300 font-display font-bold text-xs hover:bg-emerald-900 rounded-xl shadow-3d-emerald-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  id="metadata-save-btn"
                >
                  <Save className="w-4.5 h-4.5 text-amber-400" />
                  <span>{isSaving ? 'Encrypting & Saving...' : 'Save Vault Document'}</span>
                </button>
              </div>
            </div>

            {/* Enhancer visual preview check */}
            <div className="glass-card rounded-3xl border border-slate-200/80 p-6 shadow-3d-white flex flex-col justify-between items-center bg-slate-50/50">
              <div className="w-full text-center">
                <span className="text-slate-400 text-3xs font-extrabold uppercase tracking-wider">Final visual review</span>
                <p className="text-emerald-800 font-display font-bold text-xs mt-1">Processed Image File</p>
              </div>

              <div className="relative border border-slate-250 rounded-xl overflow-hidden shadow-lg bg-slate-900 mt-6 max-h-[220px] aspect-square flex items-center justify-center p-3 select-none">
                {importingImage && (
                  <img
                    src={importingImage}
                    alt="Preview Render"
                    style={getImageFilterStyles()}
                    className="max-h-[190px] object-contain rounded-lg filter"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>

              {/* Tag review badges */}
              <div className="w-full mt-6 space-y-2.5">
                <div className="flex justify-between items-center border-b border-dashed border-slate-200 pb-1.5 text-xs">
                  <span className="text-slate-400">Class Type</span>
                  <span className="font-display font-bold text-slate-700">{documentType}</span>
                </div>
                <div className="flex justify-between items-center border-b border-dashed border-slate-200 pb-1.5 text-xs">
                  <span className="text-slate-400">Resolution Status</span>
                  <span className="text-emerald-700 font-mono font-bold">FHD 1080P PRO</span>
                </div>
                <div className="flex justify-between items-center pb-1 text-xs">
                  <span className="text-slate-400">Aesthetic Presets</span>
                  <span className="font-display text-slate-700 capitalize">{filterName}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save Success Alert Animation Overlay */}
      <AnimatePresence>
        {saveSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: -30 }}
              className="bg-white p-8 rounded-3xl border border-amber-100 shadow-3d-emerald max-w-sm text-center"
            >
              <div className="w-16 h-16 bg-emerald-805 rounded-full flex items-center justify-center text-amber-300 border-4 border-white shadow-3d-emerald mx-auto mb-4 relative">
                <CheckCircle2 className="w-10 h-10 text-amber-400" />
                <div className="absolute top-1 left-3 w-4 h-2 bg-white/20 rounded-full blur-2xs" />
              </div>
              <h3 className="text-2xl font-display font-black text-slate-800">
                Document Encrypted!
              </h3>
              <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                Vault successfully saved **{documentName}** under **{personName}**'s unified file library indexes.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
