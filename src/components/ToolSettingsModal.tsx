import React, { useState, useEffect } from 'react';
import { X, Pencil, Brush, Link, Scissors, Pipette, Check, RotateCcw } from 'lucide-react';
import { ToolSettingsConfig } from '../types';

interface ToolSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings?: ToolSettingsConfig;
  config?: ToolSettingsConfig;
  onSaveSettings?: (newSettings: ToolSettingsConfig) => void;
  onUpdateConfig?: (patch: Partial<ToolSettingsConfig>) => void;
}

const DEFAULT_SETTINGS: ToolSettingsConfig = {
  pencilSmoothness: 0.85,
  brushSize: 12,
  brushAngle: 45,
  joinTolerance: 25,
  slicePrecision: 5,
  eyedropperSample: 'point',
};

export const ToolSettingsModal: React.FC<ToolSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  config,
  onSaveSettings,
  onUpdateConfig,
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const resolvedSettings = settings || config || DEFAULT_SETTINGS;
  const [draftSettings, setDraftSettings] = useState<ToolSettingsConfig>({ ...resolvedSettings });

  useEffect(() => {
    if (isOpen) {
      setDraftSettings({ ...(settings || config || DEFAULT_SETTINGS) });
    }
  }, [isOpen, settings, config]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (onSaveSettings) {
      onSaveSettings(draftSettings);
    }
    if (onUpdateConfig) {
      onUpdateConfig(draftSettings);
    }
    onClose();
  };

  const handleResetDefaults = () => {
    setDraftSettings({ ...DEFAULT_SETTINGS });
    if (onSaveSettings) {
      onSaveSettings(DEFAULT_SETTINGS);
    }
    if (onUpdateConfig) {
      onUpdateConfig(DEFAULT_SETTINGS);
    }
  };

  const tabs = [
    { name: 'Pencil Tool', icon: <Pencil className="w-4 h-4" /> },
    { name: 'Brush Tool', icon: <Brush className="w-4 h-4" /> },
    { name: 'Join Tool', icon: <Link className="w-4 h-4" /> },
    { name: 'Slice Tool', icon: <Scissors className="w-4 h-4" /> },
    { name: 'Eyedropper Tool', icon: <Pipette className="w-4 h-4" /> },
  ];

  return (
    <div
      id="tool-settings-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in select-none"
    >
      <div
        className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-black/5 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#387BFA]" />
            <h3 className="font-extrabold text-sm tracking-wider text-neutral-900 uppercase">
              Tool Settings & Precision
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Grid: Left Tab Navigation & Right Tool Panels */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 min-h-[280px]">
          {/* Left Column Tabs */}
          <div className="sm:col-span-5 flex flex-col gap-1.5 border-r border-neutral-100 pr-2">
            {tabs.map((tab, idx) => {
              const isActive = activeTab === idx;
              return (
                <button
                  key={tab.name}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                    isActive
                      ? 'bg-[#387BFA] text-white shadow-sm shadow-[#387BFA]/30'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right Column Content */}
          <div className="sm:col-span-7 flex flex-col justify-between pl-1">
            {/* Tab 0: Pencil Tool */}
            {activeTab === 0 && (
              <div className="space-y-4 animate-in fade-in">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-900">Pencil Smoothness</span>
                    <span className="font-bold text-xs font-mono px-2 py-0.5 rounded-md bg-[#387BFA]/10 text-[#387BFA]">
                      {Math.round((draftSettings.pencilSmoothness ?? 0.85) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={draftSettings.pencilSmoothness ?? 0.85}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        pencilSmoothness: Number(e.target.value),
                      }))
                    }
                    className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#387BFA]"
                  />
                  <p className="text-[11px] text-neutral-500 leading-relaxed pt-1">
                    Increasing smoothness automatically filters tremor and generates continuous Bézier cubic spline curves with fewer control points.
                  </p>
                </div>
              </div>
            )}

            {/* Tab 1: Brush Tool */}
            {activeTab === 1 && (
              <div className="space-y-4 animate-in fade-in">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-900">Brush Diameter</span>
                    <span className="font-bold text-xs font-mono px-2 py-0.5 rounded-md bg-[#387BFA]/10 text-[#387BFA]">
                      {draftSettings.brushSize ?? 12}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="48"
                    step="1"
                    value={draftSettings.brushSize ?? 12}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        brushSize: Number(e.target.value),
                      }))
                    }
                    className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#387BFA]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-900">Calligraphic Angle</span>
                    <span className="font-bold text-xs font-mono px-2 py-0.5 rounded-md bg-[#387BFA]/10 text-[#387BFA]">
                      {draftSettings.brushAngle ?? 45}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="180"
                    step="5"
                    value={draftSettings.brushAngle ?? 45}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        brushAngle: Number(e.target.value),
                      }))
                    }
                    className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#387BFA]"
                  />
                  <p className="text-[11px] text-neutral-500 leading-relaxed pt-1">
                    Simulates a tilted chisel brush pen for organic lettering and calligraphic vector strokes.
                  </p>
                </div>
              </div>
            )}

            {/* Tab 2: Join Tool */}
            {activeTab === 2 && (
              <div className="space-y-4 animate-in fade-in">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-900">Join Tolerance Radius</span>
                    <span className="font-bold text-xs font-mono px-2 py-0.5 rounded-md bg-[#387BFA]/10 text-[#387BFA]">
                      {draftSettings.joinTolerance ?? 25}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="80"
                    step="1"
                    value={draftSettings.joinTolerance ?? 25}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        joinTolerance: Number(e.target.value),
                      }))
                    }
                    className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#387BFA]"
                  />
                  <p className="text-[11px] text-neutral-500 leading-relaxed pt-1">
                    Maximum proximity radius between two open vector endpoints to automatically bridge and weld them into a continuous curve.
                  </p>
                </div>
              </div>
            )}

            {/* Tab 3: Slice Tool */}
            {activeTab === 3 && (
              <div className="space-y-4 animate-in fade-in">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-900">Slice Precision</span>
                    <span className="font-bold text-xs font-mono px-2 py-0.5 rounded-md bg-[#387BFA]/10 text-[#387BFA]">
                      Level {draftSettings.slicePrecision ?? 5}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={draftSettings.slicePrecision ?? 5}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        slicePrecision: Number(e.target.value),
                      }))
                    }
                    className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#387BFA]"
                  />
                  <p className="text-[11px] text-neutral-500 leading-relaxed pt-1">
                    Subdivision sampling fidelity when cutting or partitioning overlapping Bézier geometry.
                  </p>
                </div>
              </div>
            )}

            {/* Tab 4: Eyedropper Tool */}
            {activeTab === 4 && (
              <div className="space-y-3 animate-in fade-in">
                <span className="font-bold text-xs text-neutral-900 block">Sample Area Mode</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['point', '3x3', '5x5'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() =>
                        setDraftSettings((prev) => ({ ...prev, eyedropperSample: mode }))
                      }
                      className={`px-2 py-2 rounded-xl text-xs font-semibold border text-center transition-all ${
                        (draftSettings.eyedropperSample || 'point') === mode
                          ? 'bg-[#387BFA]/10 text-[#387BFA] border-[#387BFA] font-bold shadow-sm'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                      }`}
                    >
                      {mode === 'point' ? 'Point' : `${mode} Avg`}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-neutral-500 leading-relaxed pt-1">
                  Samples precise RGB colors from vector shapes, text, or embedded reference raster artwork.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-neutral-600 hover:bg-neutral-200/70 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#387BFA] text-white text-xs font-extrabold shadow-sm shadow-[#387BFA]/30 hover:bg-[#2d6ae0] transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              SAVE SETTINGS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
