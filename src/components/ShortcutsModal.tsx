import React from 'react';
import { X, Keyboard, MousePointer, Touchpad, PenTool, Navigation } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      id="shortcuts-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        id="shortcuts-modal-card"
        className="w-full max-w-lg bg-[#202024] border border-white/10 rounded-3xl p-6 text-neutral-100 shadow-2xl relative animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-400/10 text-cyan-400">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Illustrator Shortcuts & Gestures</h2>
              <p className="text-xs text-neutral-400">Master the vector engine and canvas controls</p>
            </div>
          </div>
          <button
            id="close-shortcuts-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 space-y-4 max-h-[65vh] overflow-y-auto pr-1 text-xs">
          {/* Pen Tool Guide */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2.5 flex items-center gap-1.5">
              <PenTool className="w-3.5 h-3.5" />
              <span>Bézier Pen Tool Gestures</span>
            </h3>
            <div className="space-y-2">
              <div className="p-2.5 rounded-xl bg-white/5 space-y-1">
                <p className="font-medium text-white">1. Corner Node vs. Curve Tangents</p>
                <p className="text-neutral-400">Click to place sharp corners. Click and drag to pull cubic Bézier handles for smooth, organic curves.</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 space-y-1">
                <p className="font-medium text-white">2. Direct Node Editing (A)</p>
                <p className="text-neutral-400">Switch to Direct Selection (A) to click any anchor square or diamond tangent handle to reshape curves.</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 space-y-1">
                <p className="font-medium text-white">3. Close Loop or Finish</p>
                <p className="text-neutral-400">Click near the starting green node to close and fill the shape, or click "Finish Path" (or press Enter) for open strokes.</p>
              </div>
            </div>
          </div>

          {/* Tools & Key Shortcuts */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2.5 flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" />
              <span>Keyboard Shortcuts</span>
            </h3>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Selection Tool (Move, Scale, Rotate)</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">V</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Direct Selection (Edit Nodes & Handles)</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">A</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Bézier Pen Tool</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">P</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Pencil Tool (Freehand)</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">N</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Vector Brush Tool</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">B</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Rectangle Shape Tool</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">R</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Circle / Ellipse Shape Tool</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">O</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Star Shape Tool</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">S</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Vector Text Tool</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">T</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Eyedropper Color Sampler</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">I</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Eraser Tool</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">E</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Hand Tool (Pan/Zoom)</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">H</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Swap Stroke & Fill</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">Shift + X</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Delete Selected Element</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">Delete / Backspace</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Undo Action</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">Ctrl + Z</kbd>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Redo Action</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">Ctrl + Y</kbd>
              </div>
            </div>
          </div>

          {/* Touch & Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2.5 flex items-center gap-1.5">
              <Touchpad className="w-3.5 h-3.5" />
              <span>Canvas Navigation & Image Drop</span>
            </h3>
            <div className="space-y-1.5 text-neutral-300">
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Pan Canvas</span>
                <div className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[11px]">Space</kbd>
                  <span className="text-neutral-500">+</span>
                  <span className="text-neutral-400">Drag</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-white/5">
                <span className="text-neutral-300">Drag & Drop Image Files</span>
                <span className="text-neutral-400">Drop PNG/JPG directly onto artboard</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 flex justify-end">
          <button
            id="dismiss-shortcuts-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
