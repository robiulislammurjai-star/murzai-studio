import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  LayoutGrid,
  Minimize2,
  Square as WindowSquare,
  X,
  Home,
  Check,
  Undo2,
  Redo2,
  Trash2,
  ChevronDown,
  Layers,
  Sparkles,
  Download,
  Upload,
  Settings,
  HelpCircle,
  Code,
  FileText,
  Sliders,
  Maximize2,
  ChevronsLeft,
  ChevronsRight,
  ZoomIn,
  ZoomOut,
  Grid,
} from 'lucide-react';
import { ArtboardConfig, TransformState, GridType, PasteboardTheme } from '../types';
import { MurzaiStudioLogo } from './MurzaiStudioLogo';

interface IllustratorHeaderProps {
  artboard: ArtboardConfig;
  transform: TransformState;
  elementsCount: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitArtboard: () => void;
  gridType: GridType;
  onGridTypeToggle: () => void;
  pasteboardTheme: PasteboardTheme;
  onTogglePasteboardTheme: () => void;
  onOpenArtboardSettings: () => void;
  onOpenExport: () => void;
  onOpenShortcuts: () => void;
  onOpenAppSettings: () => void;
  onOpenRunScript: () => void;
  onOpenWebAssets: () => void;
  onBackToDashboard: () => void;
  onImageFileSelected: (file: File) => void;
  onJsonImport: (file: File) => void;
  hasActivePenPath?: boolean;
  onFinishPath?: () => void;
}

export const IllustratorHeader: React.FC<IllustratorHeaderProps> = ({
  artboard,
  transform,
  elementsCount,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClear,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFitArtboard,
  gridType,
  onGridTypeToggle,
  pasteboardTheme,
  onTogglePasteboardTheme,
  onOpenArtboardSettings,
  onOpenExport,
  onOpenShortcuts,
  onOpenAppSettings,
  onOpenRunScript,
  onOpenWebAssets,
  onBackToDashboard,
  onImageFileSelected,
  onJsonImport,
  hasActivePenPath,
  onFinishPath,
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const menuBarRef = useRef<HTMLDivElement>(null);

  const zoomPercent = Math.round(transform.scale * 100);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = (menu: string) => {
    setActiveMenu(activeMenu === menu ? null : menu);
  };

  const handleMenuHover = (menu: string) => {
    if (activeMenu) {
      setActiveMenu(menu);
    }
  };

  return (
    <header
      id="illustrator-app-header"
      ref={menuBarRef}
      className="fixed top-0 left-0 right-0 z-40 flex flex-col bg-[#24252a] text-[#d6d8dd] border-b border-[#18191d] select-none text-[13px] font-sans shadow-md"
    >
      {/* 1. TOP APPLICATION MENU BAR */}
      <div className="h-9 px-2 flex items-center justify-between border-b border-[#1c1d22]">
        {/* Left Side: Murzai Studio Logo, Home, Menus */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Murzai Studio Vector Signature Logo Badge */}
          <button
            type="button"
            onClick={onBackToDashboard}
            title="Murzai Studio - Home"
            className="flex items-center justify-center cursor-pointer hover:scale-105 transition-transform mr-1"
          >
            <MurzaiStudioLogo size={24} />
          </button>

          {/* Home Icon */}
          <button
            type="button"
            onClick={onBackToDashboard}
            title="Home / Projects Dashboard"
            className="p-1 rounded text-neutral-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Home className="w-4 h-4" />
          </button>

          {/* Menus List: File, Edit, Object, Type, Select, Effect, View, Window, Help */}
          <div className="flex items-center space-x-0.5 text-xs text-neutral-300 relative">
            {/* FILE MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('file')}
                onMouseEnter={() => handleMenuHover('file')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'file' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                File
              </button>
              {activeMenu === 'file' && (
                <div className="absolute left-0 top-full mt-1 w-56 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      onBackToDashboard();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>New Project...</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+N</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBackToDashboard();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Open Dashboard...</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+O</span>
                  </button>
                  <div className="h-px bg-white/10 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      fileInputRef.current?.click();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Place Image...</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Shift+Ctrl+P</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      jsonInputRef.current?.click();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Import Vector JSON...</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenWebAssets();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Web Assets Library...</span>
                  </button>
                  <div className="h-px bg-white/10 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      onOpenExport();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center font-medium text-emerald-400"
                  >
                    <span>Export Artwork (SVG, PNG, PDF)...</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+E</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenArtboardSettings();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Artboard Setup...</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Shift+Ctrl+D</span>
                  </button>
                </div>
              )}
            </div>

            {/* EDIT MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('edit')}
                onMouseEnter={() => handleMenuHover('edit')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'edit' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                Edit
              </button>
              {activeMenu === 'edit' && (
                <div className="absolute left-0 top-full mt-1 w-52 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      onUndo();
                      setActiveMenu(null);
                    }}
                    disabled={!canUndo}
                    className={`w-full text-left px-3 py-1.5 flex justify-between items-center ${
                      canUndo ? 'hover:bg-[#387BFA] hover:text-white' : 'text-neutral-500 cursor-not-allowed'
                    }`}
                  >
                    <span>Undo</span>
                    <span className="text-[10px] font-mono">Ctrl+Z</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRedo();
                      setActiveMenu(null);
                    }}
                    disabled={!canRedo}
                    className={`w-full text-left px-3 py-1.5 flex justify-between items-center ${
                      canRedo ? 'hover:bg-[#387BFA] hover:text-white' : 'text-neutral-500 cursor-not-allowed'
                    }`}
                  >
                    <span>Redo</span>
                    <span className="text-[10px] font-mono">Ctrl+Y</span>
                  </button>
                  <div className="h-px bg-white/10 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      onClear();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-rose-600 hover:text-white text-rose-300 flex justify-between items-center"
                  >
                    <span>Clear All Artwork</span>
                  </button>
                  <div className="h-px bg-white/10 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      onOpenShortcuts();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Keyboard Shortcuts...</span>
                    <span className="text-[10px] text-neutral-400 font-mono">?</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAppSettings();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Preferences...</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+K</span>
                  </button>
                </div>
              )}
            </div>

            {/* OBJECT MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('object')}
                onMouseEnter={() => handleMenuHover('object')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'object' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                Object
              </button>
              {activeMenu === 'object' && (
                <div className="absolute left-0 top-full mt-1 w-52 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    Transform & Path
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenArtboardSettings();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white"
                  >
                    Artboard Transform...
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenRunScript();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Vector Generator Script...</span>
                  </button>
                </div>
              )}
            </div>

            {/* TYPE MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('type')}
                onMouseEnter={() => handleMenuHover('type')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'type' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                Type
              </button>
              {activeMenu === 'type' && (
                <div className="absolute left-0 top-full mt-1 w-48 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 text-neutral-300">
                    <span>Font: Inter / Google Sans</span>
                  </div>
                  <div className="px-3 py-1.5 text-neutral-400 text-[11px]">
                    Use the Type Tool (T) to place typography directly on canvas.
                  </div>
                </div>
              )}
            </div>

            {/* SELECT MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('select')}
                onMouseEnter={() => handleMenuHover('select')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'select' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                Select
              </button>
              {activeMenu === 'select' && (
                <div className="absolute left-0 top-full mt-1 w-48 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => setActiveMenu(null)}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>All</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+A</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMenu(null)}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Deselect</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Shift+Ctrl+A</span>
                  </button>
                </div>
              )}
            </div>

            {/* EFFECT MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('effect')}
                onMouseEnter={() => handleMenuHover('effect')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'effect' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                Effect
              </button>
              {activeMenu === 'effect' && (
                <div className="absolute left-0 top-full mt-1 w-52 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    Vector Stylize
                  </div>
                  <div className="px-3 py-1.5 text-neutral-300">Drop Shadow Filter</div>
                  <div className="px-3 py-1.5 text-neutral-300">Feather & Blur</div>
                </div>
              )}
            </div>

            {/* VIEW MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('view')}
                onMouseEnter={() => handleMenuHover('view')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'view' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                View
              </button>
              {activeMenu === 'view' && (
                <div className="absolute left-0 top-full mt-1 w-52 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      onZoomIn();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Zoom In</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl++</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onZoomOut();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Zoom Out</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+-</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onFitArtboard();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Fit Artboard in Window</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+0</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetZoom();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Actual Size (100%)</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+1</span>
                  </button>
                  <div className="h-px bg-white/10 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      onGridTypeToggle();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Toggle Grid ({gridType})</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Ctrl+'</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTogglePasteboardTheme();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white flex justify-between items-center"
                  >
                    <span>Pasteboard: {pasteboardTheme === 'dark' ? 'Dark Matte' : 'Light Canvas'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* WINDOW MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('window')}
                onMouseEnter={() => handleMenuHover('window')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'window' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                Window
              </button>
              {activeMenu === 'window' && (
                <div className="absolute left-0 top-full mt-1 w-52 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    Workspace Panels
                  </div>
                  <div className="px-3 py-1.5 text-neutral-300 flex items-center justify-between">
                    <span>Tools (Toolbar)</span>
                    <Check className="w-3.5 h-3.5 text-[#387BFA]" />
                  </div>
                  <div className="px-3 py-1.5 text-neutral-300 flex items-center justify-between">
                    <span>Control Bar</span>
                    <Check className="w-3.5 h-3.5 text-[#387BFA]" />
                  </div>
                  <div className="px-3 py-1.5 text-neutral-300 flex items-center justify-between">
                    <span>Layers & Pathfinder Dock</span>
                    <Check className="w-3.5 h-3.5 text-[#387BFA]" />
                  </div>
                </div>
              )}
            </div>

            {/* HELP MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => handleMenuClick('help')}
                onMouseEnter={() => handleMenuHover('help')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeMenu === 'help' ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                Help
              </button>
              {activeMenu === 'help' && (
                <div className="absolute left-0 top-full mt-1 w-52 bg-[#1f2026] border border-white/15 rounded-lg shadow-2xl py-1 z-50 text-xs text-neutral-200 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenShortcuts();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white"
                  >
                    Illustrator Shortcuts & Keys...
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAppSettings();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#387BFA] hover:text-white"
                  >
                    About Murzai Studio
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Active Pen Path Commit, Search, Layout & Window Controls */}
        <div className="flex items-center gap-2">
          {/* Active Pen Path Finish Button */}
          {hasActivePenPath && onFinishPath && (
            <button
              type="button"
              onClick={onFinishPath}
              title="Finish Active Path (Enter)"
              className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40 text-xs font-medium animate-pulse"
            >
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>Finish Path</span>
            </button>
          )}

          {/* Quick Search */}
          <div className="relative flex items-center">
            {isSearchOpen ? (
              <div className="flex items-center bg-[#18191d] border border-white/15 rounded px-2 py-0.5 animate-in fade-in duration-100">
                <Search className="w-3.5 h-3.5 text-neutral-400 mr-1.5" />
                <input
                  type="text"
                  placeholder="Search tools & help..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-xs text-white focus:outline-none w-36"
                  autoFocus
                  onBlur={() => !searchQuery && setIsSearchOpen(false)}
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchOpen(false);
                  }}
                  className="text-neutral-400 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                title="Search Adobe Help & Tools"
                className="p-1 rounded hover:bg-white/10 text-neutral-300 hover:text-white"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Workspace Layout Button */}
          <button
            type="button"
            onClick={onFitArtboard}
            title="Arrange Documents & Workspaces"
            className="p-1 rounded hover:bg-white/10 text-neutral-300 hover:text-white"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          {/* Window Control Buttons (Minimize, Maximize, Close) */}
          <div className="flex items-center gap-1 pl-2 border-l border-white/10 text-neutral-400">
            <button
              type="button"
              onClick={onBackToDashboard}
              title="Minimize / Return to Dashboard"
              className="p-1 hover:text-white hover:bg-white/10 rounded"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onFitArtboard}
              title="Fit to Full Window"
              className="p-1 hover:text-white hover:bg-white/10 rounded"
            >
              <WindowSquare className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onBackToDashboard}
              title="Close Document"
              className="p-1 hover:text-rose-400 hover:bg-rose-500/10 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. ADOBE ILLUSTRATOR DOCUMENT TAB BAR (MATCHING SCREENSHOT) */}
      <div
        id="illustrator-doc-tabs"
        className="h-7 px-3 bg-[#1e1f24] flex items-center justify-between text-xs text-neutral-300"
      >
        <div className="flex items-center gap-1 h-full">
          {/* Left collapse chevron « */}
          <button
            type="button"
            title="Collapse toolbar tabs"
            className="text-neutral-400 hover:text-white p-0.5 mr-1"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>

          {/* Active Document Tab Badge */}
          <div className="flex items-center gap-2 h-full px-3.5 bg-[#2d2e36] text-white font-medium text-xs rounded-t border-t-2 border-[#387BFA] shadow-sm select-none">
            <span>{artboard.name || 'Untitled-1'}* @ {zoomPercent} % (RGB/Preview)</span>
            <button
              type="button"
              onClick={onBackToDashboard}
              title="Close Tab"
              className="p-0.5 rounded hover:bg-white/20 text-neutral-400 hover:text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right Tab Bar Info & Chevron */}
        <div className="flex items-center gap-3 text-[11px] text-neutral-400 font-mono">
          <span>{artboard.width} × {artboard.height} px</span>
          <span>•</span>
          <span>{elementsCount} {elementsCount === 1 ? 'element' : 'elements'}</span>
          <button
            type="button"
            title="Panel dock options"
            className="text-neutral-400 hover:text-white p-0.5 ml-1"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Hidden File Picker Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onImageFileSelected(e.target.files[0]);
            e.target.value = '';
          }
        }}
      />
      <input
        ref={jsonInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onJsonImport(e.target.files[0]);
            e.target.value = '';
          }
        }}
      />
    </header>
  );
};
