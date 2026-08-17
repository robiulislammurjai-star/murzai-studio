import React, { useRef, useState } from 'react';
import {
  Menu,
  ArrowLeft,
  Undo2,
  Redo2,
  Trash2,
  Check,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Share2,
  Grid,
  HelpCircle,
  Layers,
  Sparkles,
  Sun,
  Moon,
  Upload,
  LayoutDashboard,
  ChevronDown,
  PenTool,
} from 'lucide-react';
import { GridType, TransformState, PasteboardTheme, ArtboardConfig, DockPosition } from '../types';

interface HeaderProps {
  onOpenDrawer?: () => void;
  onBackToDashboard?: () => void;
  hasActivePenPath: boolean;
  onFinishPath: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  elementsCount: number;
  activeNodesCount: number;
  transform: TransformState;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitArtboard: () => void;
  gridType: GridType;
  onGridTypeToggle: () => void;
  pasteboardTheme: PasteboardTheme;
  onTogglePasteboardTheme: () => void;
  isInspectorOpen: boolean;
  onToggleInspector: () => void;
  onOpenExport: () => void;
  onQuickShare: () => void;
  onOpenShortcuts: () => void;
  onImageFileSelected: (file: File) => void;
  artboard: ArtboardConfig;
  dockPosition?: DockPosition;
  onDockPositionChange?: (pos: DockPosition) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenDrawer,
  onBackToDashboard,
  hasActivePenPath,
  onFinishPath,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClear,
  elementsCount,
  activeNodesCount,
  transform,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFitArtboard,
  gridType,
  onGridTypeToggle,
  pasteboardTheme,
  onTogglePasteboardTheme,
  isInspectorOpen,
  onToggleInspector,
  onOpenExport,
  onQuickShare,
  onOpenShortcuts,
  onImageFileSelected,
  artboard,
  dockPosition = 'bottom',
  onDockPositionChange,
}) => {
  const zoomPercent = Math.round(transform.scale * 100);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDockMenuOpen, setIsDockMenuOpen] = useState(false);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageFileSelected(e.target.files[0]);
      e.target.value = '';
    }
  };

  return (
    <header
      id="app-header"
      className="fixed top-0 left-0 right-0 z-40 h-14 bg-[#202024]/95 backdrop-blur-xl border-b border-white/10 px-3 sm:px-5 flex items-center justify-between text-neutral-200 select-none shadow-md"
    >
      {/* App Branding & Drawer Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {onOpenDrawer && (
          <button
            id="open-side-drawer-btn"
            type="button"
            onClick={onOpenDrawer}
            title="Open Kreate Menu Drawer"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white transition-all flex items-center justify-center active:scale-95"
          >
            <Menu className="w-5 h-5 stroke-[2.2]" />
          </button>
        )}

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#387BFA] flex items-center justify-center shadow-lg shadow-[#387BFA]/25 text-white">
            <PenTool className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-semibold text-sm sm:text-base tracking-tight text-white leading-none">
                {artboard.name || 'Kreate Project'}
              </h1>
              <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                EDITING
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 hidden sm:block leading-tight mt-0.5 font-mono">
              Kreate Studio • {artboard.width}×{artboard.height}px
            </p>
          </div>
        </div>

        {/* Hidden Image File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileInputChange}
        />
      </div>

      {/* History & Active Path Actions */}
      <div id="header-history-controls" className="flex items-center gap-1 sm:gap-2">
        {/* Finish Active Path Button */}
        {hasActivePenPath && (
          <button
            id="finish-path-btn"
            type="button"
            onClick={onFinishPath}
            title="Commit & Finish Path (Enter / Esc)"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-medium text-xs sm:text-sm animate-in fade-in zoom-in-95 transition-all shadow-sm"
          >
            <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
            <span>Finish Path</span>
          </button>
        )}

        <button
          id="header-undo-btn"
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className={`p-2 rounded-xl transition-all flex items-center gap-1 text-xs sm:text-sm font-medium ${
            canUndo
              ? 'text-neutral-200 hover:text-white hover:bg-white/10 active:scale-95'
              : 'text-neutral-600 cursor-not-allowed'
          }`}
        >
          <Undo2 className="w-4 h-4" />
          <span className="hidden sm:inline">Undo</span>
        </button>

        <button
          id="header-redo-btn"
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className={`p-2 rounded-xl transition-all flex items-center gap-1 text-xs sm:text-sm font-medium ${
            canRedo
              ? 'text-neutral-200 hover:text-white hover:bg-white/10 active:scale-95'
              : 'text-neutral-600 cursor-not-allowed'
          }`}
        >
          <Redo2 className="w-4 h-4" />
          <span className="hidden sm:inline">Redo</span>
        </button>

        <div className="h-5 w-px bg-white/10 mx-0.5 sm:mx-1" />

        <button
          id="header-clear-btn"
          type="button"
          onClick={onClear}
          disabled={elementsCount === 0 && !hasActivePenPath}
          title="Clear Canvas Elements"
          className={`p-2 rounded-xl transition-all flex items-center gap-1 text-xs sm:text-sm font-medium ${
            elementsCount > 0 || hasActivePenPath
              ? 'text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 active:scale-95'
              : 'text-neutral-600 cursor-not-allowed'
          }`}
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">Clear</span>
        </button>
      </div>

      {/* View, Dock Position & Inspector Controls */}
      <div id="header-view-controls" className="flex items-center gap-1 sm:gap-1.5">
        {/* Dock Position Switcher */}
        {onDockPositionChange && (
          <div className="relative">
            <button
              id="dock-position-btn"
              type="button"
              onClick={() => setIsDockMenuOpen(!isDockMenuOpen)}
              title="Dock Position (Toolbar & Subpanels)"
              className="p-2 rounded-xl text-neutral-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1 bg-black/30 border border-white/10"
            >
              <LayoutDashboard className="w-4 h-4 text-cyan-400" />
              <span className="text-xs capitalize hidden md:inline font-mono">Dock: {dockPosition}</span>
              <ChevronDown className="w-3 h-3 text-neutral-400" />
            </button>

            {isDockMenuOpen && (
              <div
                className="absolute right-0 top-12 w-56 bg-[#1e1e24] border border-white/15 rounded-2xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 text-xs text-neutral-200"
                onClick={() => setIsDockMenuOpen(false)}
              >
                <div className="px-3 py-1.5 text-[10px] text-neutral-400 font-semibold uppercase tracking-wider border-b border-white/10">
                  Toolbar & Dock Placement
                </div>
                {[
                  { pos: 'bottom' as DockPosition, label: 'Dock: Bottom (নিচে)' },
                  { pos: 'top' as DockPosition, label: 'Dock: Top (উপরে)' },
                  { pos: 'left' as DockPosition, label: 'Dock: Left (বামে)' },
                  { pos: 'right' as DockPosition, label: 'Dock: Right (ডানে)' },
                ].map((item) => (
                  <button
                    key={item.pos}
                    type="button"
                    onClick={() => {
                      onDockPositionChange(item.pos);
                      setIsDockMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between transition-colors ${
                      dockPosition === item.pos
                        ? 'bg-[#387BFA]/20 text-cyan-300 font-semibold'
                        : 'hover:bg-white/10 text-neutral-300'
                    }`}
                  >
                    <span>{item.label}</span>
                    {dockPosition === item.pos && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Zoom Controls */}
        <div className="flex items-center bg-black/40 rounded-xl p-0.5 border border-white/10">
          <button
            id="zoom-out-btn"
            type="button"
            onClick={onZoomOut}
            title="Zoom Out (-)"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            id="zoom-reset-btn"
            type="button"
            onClick={onResetZoom}
            title="Reset Zoom to 100%"
            className="px-2 text-xs font-mono text-neutral-300 hover:text-cyan-300 transition-colors"
          >
            {zoomPercent}%
          </button>

          <button
            id="zoom-in-btn"
            type="button"
            onClick={onZoomIn}
            title="Zoom In (+)"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Fit Artboard to Screen */}
        <button
          id="fit-artboard-btn"
          type="button"
          onClick={onFitArtboard}
          title="Fit Artboard to Screen"
          className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {/* Pasteboard Theme (Dark / Light #E4E9F2) */}
        <button
          id="pasteboard-theme-btn"
          type="button"
          onClick={onTogglePasteboardTheme}
          title={`Pasteboard Background: ${pasteboardTheme === 'light' ? 'Light (#E4E9F2)' : 'Dark'}`}
          className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          {pasteboardTheme === 'light' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-neutral-400" />}
        </button>

        {/* Grid Toggle */}
        <button
          id="grid-toggle-btn"
          type="button"
          onClick={onGridTypeToggle}
          title={`Grid style: ${gridType}`}
          className={`p-2 rounded-xl transition-colors ${
            gridType !== 'none'
              ? 'text-cyan-400 hover:bg-cyan-400/10'
              : 'text-neutral-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Grid className="w-4 h-4" />
        </button>

        {/* Inspector Panel Toggle */}
        <button
          id="inspector-toggle-btn"
          type="button"
          onClick={onToggleInspector}
          title="Toggle Layers & Properties Inspector"
          className={`p-2 rounded-xl transition-colors ${
            isInspectorOpen
              ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/30'
              : 'text-neutral-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Layers className="w-4 h-4" />
        </button>

        {/* Shortcuts Help */}
        <button
          id="shortcuts-btn"
          type="button"
          onClick={onOpenShortcuts}
          title="Keyboard & Touch Shortcuts"
          className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors hidden sm:flex"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Quick Share Button */}
        <button
          id="header-quick-share-btn"
          type="button"
          onClick={onQuickShare}
          title="Share Vector Artwork"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs sm:text-sm active:scale-95 transition-all border border-white/10 hidden md:flex"
        >
          <Share2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Share</span>
        </button>

        {/* Export Button */}
        <button
          id="export-modal-trigger-btn"
          type="button"
          onClick={onOpenExport}
          title="Export Canvas (SVG / PNG / JSON)"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-400 text-neutral-950 font-semibold text-xs sm:text-sm hover:bg-cyan-300 active:scale-95 transition-all shadow-md shadow-cyan-400/20"
        >
          <Download className="w-4 h-4" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
