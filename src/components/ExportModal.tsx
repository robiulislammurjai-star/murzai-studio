import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  FileDown,
  Copy,
  Check,
  Share2,
  Layers,
  FileCode,
  Image as ImageIcon,
  FileText,
} from 'lucide-react';
import { CanvasElement, ArtboardConfig } from '../types';
import {
  generateSvgString,
  exportToSvg,
  exportToPng,
  exportToJpg,
  exportToPdf,
  exportToJson,
  copySvgToClipboard,
  copyPngToClipboard,
  shareVectorArtwork,
  canNativeShare,
  ExportSettings,
} from '../utils/export';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  elements: CanvasElement[];
  artboard: ArtboardConfig;
  selectedIds?: string[];
  onImportProject: (imported: { elements: CanvasElement[]; artboard?: ArtboardConfig }) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  elements,
  artboard,
  selectedIds = [],
  onImportProject,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [exportSource, setExportSource] = useState<'Art' | 'Sel'>(
    selectedIds.length > 0 ? 'Sel' : 'Art'
  );
  const [fileFormat, setFileFormat] = useState<'PNG' | 'JPG' | 'SVG' | 'PDF' | 'JSON'>('PNG');
  const [includeBackground, setIncludeBackground] = useState<boolean>(true);
  const [resolutionScale, setResolutionScale] = useState<number>(1.0);
  const [copiedStatus, setCopiedStatus] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const currentSettings: Partial<ExportSettings> = {
    exportSource,
    selectedIds,
    includeBackground,
    background: includeBackground ? 'artboard' : 'transparent',
    scaleFactor: resolutionScale,
    useArtboardBounds: exportSource === 'Art',
  };

  const svgPreviewMarkup = generateSvgString(elements, artboard, currentSettings);

  const handleCopySvg = async () => {
    const ok = await copySvgToClipboard(elements, artboard, currentSettings);
    if (ok) {
      setCopiedStatus('svg');
      setTimeout(() => setCopiedStatus(null), 2500);
    }
  };

  const handleCopyPng = async () => {
    const ok = await copyPngToClipboard(elements, artboard, currentSettings);
    if (ok) {
      setCopiedStatus('png');
      setTimeout(() => setCopiedStatus(null), 2500);
    }
  };

  const handleShare = async () => {
    const format =
      fileFormat === 'SVG'
        ? 'svg'
        : fileFormat === 'JPG'
        ? 'jpg'
        : fileFormat === 'PDF'
        ? 'pdf'
        : 'png';
    await shareVectorArtwork(elements, artboard, format, currentSettings);
  };

  const handleExecuteExport = async () => {
    setIsExporting(true);
    try {
      const timestamp = new Date().toISOString().slice(0, 10);
      const suffix = exportSource === 'Sel' ? '-selection' : '-artboard';

      if (fileFormat === 'SVG') {
        exportToSvg(elements, artboard, `kreate${suffix}-${timestamp}.svg`, currentSettings);
      } else if (fileFormat === 'PNG') {
        await exportToPng(
          elements,
          artboard,
          `kreate${suffix}-${timestamp}@${resolutionScale}x.png`,
          currentSettings
        );
      } else if (fileFormat === 'JPG') {
        await exportToJpg(
          elements,
          artboard,
          `kreate${suffix}-${timestamp}@${resolutionScale}x.jpg`,
          currentSettings
        );
      } else if (fileFormat === 'PDF') {
        await exportToPdf(
          elements,
          artboard,
          `kreate${suffix}-${timestamp}.pdf`,
          currentSettings
        );
      } else if (fileFormat === 'JSON') {
        exportToJson(elements, artboard, `kreate-project-${timestamp}.json`);
      }
      onClose();
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const raw = evt.target?.result as string;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.elements)) {
          onImportProject({ elements: parsed.elements, artboard: parsed.artboard });
          onClose();
        } else if (Array.isArray(parsed.paths)) {
          const migrated: CanvasElement[] = parsed.paths.map((p: any, idx: number) => ({
            type: 'path',
            id: p.id || `migrated-path-${idx}`,
            name: `Path ${idx + 1}`,
            isVisible: true,
            isLocked: false,
            opacity: 1.0,
            nodes: p.nodes,
            color: p.color || '#387BFA',
            fillColor: p.fillColor || null,
            strokeWidth: p.strokeWidth || 3,
            isClosed: p.isClosed ?? false,
          }));
          onImportProject({ elements: migrated });
          onClose();
        }
      } catch {
        alert('Invalid vector project JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const hasSelection = selectedIds.length > 0;

  return (
    <div
      id="export-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="export-modal-card"
        className="w-full max-w-lg bg-[#1e1e24] text-neutral-100 border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl relative flex flex-col gap-4 max-h-[92vh] overflow-y-auto"
      >
        {/* Top Drag Handle Indicator */}
        <div className="flex justify-center -mt-1">
          <div className="w-10 h-1 bg-white/20 rounded-full" />
        </div>

        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#387BFA]/20 text-[#387BFA] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Export Settings
            </h2>
          </div>
          <button
            id="close-export-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switchers: Export Settings vs JSON Project Import */}
        <div className="flex gap-1.5 p-1 bg-black/40 rounded-xl border border-white/5 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'export'
                ? 'bg-[#387BFA] text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Export Media
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('import')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'import'
                ? 'bg-[#387BFA] text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Import JSON Project
          </button>
        </div>

        {activeTab === 'export' ? (
          <div className="space-y-4">
            {/* Live Visual Preview Frame */}
            <div className="relative rounded-2xl bg-black/50 border border-white/10 p-2 flex flex-col items-center justify-center overflow-hidden min-h-[160px] max-h-[200px]">
              <div
                className="w-full h-full max-h-[180px] flex items-center justify-center pointer-events-none select-none"
                dangerouslySetInnerHTML={{ __html: svgPreviewMarkup }}
              />
              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm border border-white/10 text-[10px] font-mono text-neutral-400">
                {exportSource === 'Art'
                  ? `Artboard: ${artboard.width} × ${artboard.height}px`
                  : `Selection: ${selectedIds.length} item(s)`}
              </div>
            </div>

            {/* EXPORT SOURCE & FILE FORMAT Headings */}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <span className="text-[11px] font-bold text-neutral-400 tracking-wider uppercase">
                  Export Source
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-[11px] font-bold text-neutral-400 tracking-wider uppercase">
                  File Format
                </span>
              </div>
            </div>

            {/* EXPORT SOURCE & FILE FORMAT Controls */}
            <div className="grid grid-cols-3 gap-3">
              {/* Export Source (Art / Sel) */}
              <div className="col-span-1 p-1 bg-black/40 border border-white/10 rounded-xl flex">
                <button
                  type="button"
                  onClick={() => setExportSource('Art')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center ${
                    exportSource === 'Art'
                      ? 'bg-[#387BFA] text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Art
                </button>
                <button
                  type="button"
                  onClick={() => setExportSource('Sel')}
                  disabled={!hasSelection}
                  title={hasSelection ? 'Export Selected Elements' : 'No element selected'}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center ${
                    exportSource === 'Sel'
                      ? 'bg-[#387BFA] text-white shadow-sm'
                      : !hasSelection
                      ? 'text-neutral-600 cursor-not-allowed'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Sel
                </button>
              </div>

              {/* File Format (PNG / JPG / SVG / PDF / JSON) */}
              <div className="col-span-2 p-1 bg-black/40 border border-white/10 rounded-xl flex gap-1">
                {(['PNG', 'JPG', 'SVG', 'PDF', 'JSON'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFileFormat(fmt)}
                    className={`flex-1 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all text-center ${
                      fileFormat === fmt
                        ? 'bg-[#387BFA] text-white shadow-sm'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            {/* INCLUDE BACKGROUND Switch */}
            {fileFormat !== 'JSON' && (
              <div className="flex items-center justify-between py-1 px-1">
                <span className="text-[11px] font-bold text-neutral-300 tracking-wider uppercase">
                  Include Background
                </span>
                <button
                  type="button"
                  onClick={() => setIncludeBackground(!includeBackground)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    includeBackground ? 'bg-[#387BFA]' : 'bg-neutral-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      includeBackground ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            )}

            {/* RESOLUTION SCALE Stepper */}
            {(fileFormat === 'PNG' || fileFormat === 'JPG') && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-neutral-400 tracking-wider uppercase">
                  Resolution Scale
                </span>
                <div className="flex items-center justify-between p-1.5 bg-black/40 border border-white/10 rounded-xl">
                  <button
                    type="button"
                    onClick={() =>
                      setResolutionScale((prev) => Math.max(0.5, +(prev - 0.5).toFixed(1)))
                    }
                    disabled={resolutionScale <= 0.5}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 disabled:text-neutral-600 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-bold font-mono text-white">
                      {resolutionScale.toFixed(1)}
                    </span>
                    <span className="text-xs font-bold text-neutral-500">x</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setResolutionScale((prev) => Math.min(4.0, +(prev + 0.5).toFixed(1)))
                    }
                    disabled={resolutionScale >= 4.0}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 disabled:text-neutral-600 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Quick Clipboard & Native Share Utilities */}
            <div className="pt-2 border-t border-white/10 flex gap-2">
              <button
                type="button"
                onClick={handleCopySvg}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 text-xs font-medium transition-all"
              >
                {copiedStatus === 'svg' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300 font-bold">SVG Copied!</span>
                  </>
                ) : (
                  <>
                    <FileCode className="w-3.5 h-3.5 text-[#387BFA]" />
                    <span>Copy SVG</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyPng}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 text-xs font-medium transition-all"
              >
                {copiedStatus === 'png' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300 font-bold">PNG Copied!</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-3.5 h-3.5 text-[#387BFA]" />
                    <span>Copy PNG</span>
                  </>
                )}
              </button>

              {canNativeShare() && (
                <button
                  type="button"
                  onClick={handleShare}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 text-xs font-medium transition-all"
                  title="Share artwork"
                >
                  <Share2 className="w-4 h-4 text-[#387BFA]" />
                </button>
              )}
            </div>

            {/* Main Export Action Blue Button */}
            <button
              type="button"
              onClick={handleExecuteExport}
              disabled={isExporting}
              className="w-full h-12 rounded-2xl bg-[#387BFA] hover:bg-[#2d6ae3] active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#387BFA]/25 transition-all"
            >
              <FileDown className="w-4 h-4 stroke-[2.5]" />
              <span>
                {isExporting ? 'Exporting...' : `Export to Gallery (${fileFormat})`}
              </span>
            </button>
          </div>
        ) : (
          /* JSON Project Import Tab */
          <div className="py-6 space-y-4 text-center">
            <div className="p-6 border-2 border-dashed border-white/20 rounded-3xl bg-white/5 flex flex-col items-center justify-center gap-3">
              <Upload className="w-10 h-10 text-[#387BFA]" />
              <div>
                <h3 className="font-semibold text-white">Upload Vector Studio Project</h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Select a saved .json project file to restore all layers, artboard dimensions, and Bézier curves.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2.5 rounded-2xl bg-[#387BFA] text-white font-bold text-xs hover:bg-[#2d6ae3] transition-all shadow-md shadow-[#387BFA]/20"
              >
                Choose JSON File
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
