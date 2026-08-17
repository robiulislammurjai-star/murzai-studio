import React, { useRef } from 'react';
import {
  X,
  PenTool,
  PlusSquare,
  FolderOpen,
  Save,
  FileDown,
  Copy,
  ClipboardPaste,
  Maximize2,
  Upload,
  Globe,
  Download,
  Settings,
  SlidersHorizontal,
  Zap,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { CanvasElement, ArtboardConfig } from '../types';

interface SideMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNewProject: () => void;
  onOpenProject: () => void;
  onSaveProject: () => void;
  onSaveAsProject: () => void;
  onCopySelected: () => void;
  onPasteClipboard: () => void;
  hasSelection: boolean;
  hasClipboard: boolean;
  onOpenArtboardSettings: () => void;
  onImport: () => void;
  onOpenWebAssets: () => void;
  onOpenExport: () => void;
  onOpenToolSettings?: () => void;
  onOpenAppSettings: () => void;
  onOpenRunScript: () => void;
  onExitToDashboard: () => void;
}

export const SideMenuDrawer: React.FC<SideMenuDrawerProps> = ({
  isOpen,
  onClose,
  onNewProject,
  onOpenProject,
  onSaveProject,
  onSaveAsProject,
  onCopySelected,
  onPasteClipboard,
  hasSelection,
  hasClipboard,
  onOpenArtboardSettings,
  onImport,
  onOpenWebAssets,
  onOpenExport,
  onOpenToolSettings,
  onOpenAppSettings,
  onOpenRunScript,
  onExitToDashboard,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="side-menu-drawer-backdrop"
      className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* 270px Width Drawer Panel as specified in the Flutter Vector Studio architecture */}
      <div
        id="side-menu-drawer-panel"
        className="w-[280px] max-w-[85vw] h-full bg-white text-slate-800 shadow-2xl flex flex-col justify-between border-r border-slate-200 animate-in slide-in-from-left duration-250 select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header with Kreate Logo & Branding */}
        <div>
          <div className="px-5 pt-5 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#387BFA] text-white flex items-center justify-center shadow-md shadow-[#387BFA]/30">
                <PenTool className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <span className="text-xl font-bold text-slate-900 tracking-tight">Kreate</span>
                <span className="block text-[10px] font-semibold text-[#387BFA] uppercase tracking-wider -mt-0.5">
                  Vector Studio
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="h-px bg-slate-100 w-full" />

          {/* 2. Main Scrollable Navigation Items */}
          <div className="py-2 overflow-y-auto max-h-[calc(100vh-140px)]">
            <DrawerItem
              icon={<PlusSquare className="w-5 h-5 text-slate-700" />}
              title="New Project"
              onClick={() => {
                onClose();
                onNewProject();
              }}
            />
            <DrawerItem
              icon={<FolderOpen className="w-5 h-5 text-slate-700" />}
              title="Open Project"
              onClick={() => {
                onClose();
                onOpenProject();
              }}
            />
            <DrawerItem
              icon={<Save className="w-5 h-5 text-slate-700" />}
              title="Save"
              onClick={() => {
                onClose();
                onSaveProject();
              }}
            />
            <DrawerItem
              icon={<FileDown className="w-5 h-5 text-slate-700" />}
              title="Save As..."
              onClick={() => {
                onClose();
                onSaveAsProject();
              }}
            />
            <DrawerItem
              icon={<Copy className="w-5 h-5" />}
              title="Copy"
              isEnabled={hasSelection}
              onClick={() => {
                if (hasSelection) {
                  onClose();
                  onCopySelected();
                }
              }}
            />
            <DrawerItem
              icon={<ClipboardPaste className="w-5 h-5" />}
              title="Paste"
              isEnabled={hasClipboard}
              onClick={() => {
                if (hasClipboard) {
                  onClose();
                  onPasteClipboard();
                }
              }}
            />

            <div className="my-1.5 px-5">
              <div className="h-px bg-slate-100 w-full" />
            </div>

            <DrawerItem
              icon={<Maximize2 className="w-5 h-5 text-slate-700" />}
              title="Artboard Settings"
              onClick={() => {
                onClose();
                onOpenArtboardSettings();
              }}
            />
            <DrawerItem
              icon={<Upload className="w-5 h-5 text-slate-700" />}
              title="Import"
              onClick={() => {
                onClose();
                onImport();
              }}
            />
            <DrawerItem
              icon={<Globe className="w-5 h-5 text-slate-700" />}
              title="Web Assets"
              onClick={() => {
                onClose();
                onOpenWebAssets();
              }}
            />
            <DrawerItem
              icon={<Download className="w-5 h-5 text-slate-700" />}
              title="Export"
              onClick={() => {
                onClose();
                onOpenExport();
              }}
            />

            <div className="my-1.5 px-5">
              <div className="h-px bg-slate-100 w-full" />
            </div>

            <DrawerItem
              icon={<SlidersHorizontal className="w-5 h-5 text-slate-700" />}
              title="Tool Settings"
              onClick={() => {
                onClose();
                if (onOpenToolSettings) onOpenToolSettings();
              }}
            />
            <DrawerItem
              icon={<Settings className="w-5 h-5 text-slate-700" />}
              title="App Settings"
              onClick={() => {
                onClose();
                onOpenAppSettings();
              }}
            />
            <DrawerItem
              icon={<Zap className="w-5 h-5 text-slate-700" />}
              title="Run Script"
              onClick={() => {
                onClose();
                onOpenRunScript();
              }}
            />
          </div>
        </div>

        {/* 3. Red Exit Button at the Bottom */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={() => {
              onClose();
              onExitToDashboard();
            }}
            className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-[#F24E4E] hover:bg-red-50 active:scale-[0.98] transition-all font-semibold text-sm"
          >
            <LogOut className="w-5 h-5 text-[#F24E4E] stroke-[2.2]" />
            <span>Exit</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface DrawerItemProps {
  icon: React.ReactNode;
  title: string;
  onClick?: () => void;
  isEnabled?: boolean;
  textColor?: string;
  iconColor?: string;
}

const DrawerItem: React.FC<DrawerItemProps> = ({
  icon,
  title,
  onClick,
  isEnabled = true,
}) => {
  return (
    <button
      type="button"
      disabled={!isEnabled}
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 px-5 py-2.5 text-left transition-colors ${
        isEnabled
          ? 'text-slate-800 hover:bg-slate-100/80 active:bg-slate-200/70 font-semibold cursor-pointer'
          : 'text-slate-400 cursor-not-allowed opacity-60'
      }`}
    >
      <div className={isEnabled ? 'text-slate-700' : 'text-slate-400'}>{icon}</div>
      <span className="text-[13.5px] tracking-tight">{title}</span>
    </button>
  );
};
