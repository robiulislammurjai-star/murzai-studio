import React from 'react';
import { X, Settings, LayoutDashboard, Grid, Sun, Moon, Sparkles } from 'lucide-react';
import { DockPosition, PasteboardTheme, GridType } from '../types';
import { MurzaiStudioLogo } from './MurzaiStudioLogo';

interface AppSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  dockPosition: DockPosition;
  onDockPositionChange: (pos: DockPosition) => void;
  pasteboardTheme: PasteboardTheme;
  onTogglePasteboardTheme: () => void;
  gridType: GridType;
  onGridTypeChange: (type: GridType) => void;
}

export const AppSettingsModal: React.FC<AppSettingsModalProps> = ({
  isOpen,
  onClose,
  dockPosition,
  onDockPositionChange,
  pasteboardTheme,
  onTogglePasteboardTheme,
  gridType,
  onGridTypeChange,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="app-settings-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="app-settings-card"
        className="w-full max-w-md bg-[#1e1e24] text-neutral-100 border border-white/10 rounded-3xl p-6 shadow-2xl relative flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MurzaiStudioLogo size={32} />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-none">
                Murzai Studio
              </h2>
              <p className="text-[11px] text-neutral-400 font-medium">Preferences & Configuration</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Dock Position */}
          <div>
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
              Studio Dock & Toolbar Placement
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { pos: 'bottom', label: 'Bottom (Default)' },
                  { pos: 'top', label: 'Top' },
                  { pos: 'left', label: 'Left Sidebar' },
                  { pos: 'right', label: 'Right Sidebar' },
                ] as const
              ).map((item) => (
                <button
                  key={item.pos}
                  type="button"
                  onClick={() => onDockPositionChange(item.pos as DockPosition)}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition-all text-center ${
                    dockPosition === item.pos
                      ? 'bg-[#387BFA] border-[#387BFA] text-white shadow-md'
                      : 'bg-black/30 border-white/10 text-neutral-300 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pasteboard Theme */}
          <div>
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
              Workspace Canvas Theme
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (pasteboardTheme !== 'dark') onTogglePasteboardTheme();
                }}
                className={`p-2.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                  pasteboardTheme === 'dark'
                    ? 'bg-[#387BFA] border-[#387BFA] text-white shadow-md'
                    : 'bg-black/30 border-white/10 text-neutral-300 hover:bg-white/5'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Workspace</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pasteboardTheme !== 'light') onTogglePasteboardTheme();
                }}
                className={`p-2.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                  pasteboardTheme === 'light'
                    ? 'bg-[#387BFA] border-[#387BFA] text-white shadow-md'
                    : 'bg-black/30 border-white/10 text-neutral-300 hover:bg-white/5'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light Workspace</span>
              </button>
            </div>
          </div>

          {/* Grid Layout Guide */}
          <div>
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
              Grid & Alignment Background
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { type: 'dots', label: 'Dot Matrix' },
                  { type: 'grid', label: 'Graph Grid' },
                  { type: 'none', label: 'Plain (Off)' },
                ] as const
              ).map((g) => (
                <button
                  key={g.type}
                  type="button"
                  onClick={() => onGridTypeChange(g.type as GridType)}
                  className={`py-2 px-1 rounded-xl border text-xs font-semibold transition-all text-center ${
                    gridType === g.type
                      ? 'bg-[#387BFA] border-[#387BFA] text-white shadow-md'
                      : 'bg-black/30 border-white/10 text-neutral-300 hover:bg-white/5'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#387BFA] hover:bg-[#2d6ae3] text-white font-bold text-xs shadow-lg shadow-[#387BFA]/25 transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
