import React, { useState } from 'react';
import {
  ArrowLeft,
  Smartphone,
  Square,
  FileText,
  Check,
  Crop,
  Grid3X3,
  Sliders,
  ChevronRight,
  Layers,
  Image as ImageIcon,
} from 'lucide-react';
import { CanvasConfig } from '../types';

interface NewProjectScreenProps {
  onBack: () => void;
  onCreateCanvas: (config: CanvasConfig) => void;
  onSeeAllPresets: () => void;
  initialPreset?: { name: string; width: number; height: number } | null;
}

export const NewProjectScreen: React.FC<NewProjectScreenProps> = ({
  onBack,
  onCreateCanvas,
  onSeeAllPresets,
  initialPreset,
}) => {
  const [width, setWidth] = useState<number>(initialPreset ? initialPreset.width : 1080);
  const [height, setHeight] = useState<number>(initialPreset ? initialPreset.height : 1080);
  const [isPortrait, setIsPortrait] = useState<boolean>(height >= width);
  const [selectedDpi, setSelectedDpi] = useState<number>(72);
  const [colorMode, setColorMode] = useState<string>('RGB (Web / Screen)');
  const [selectedBgIndex, setSelectedBgIndex] = useState<number>(0);
  const [projectName, setProjectName] = useState<string>(
    initialPreset ? initialPreset.name : `Project_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`
  );

  const bgOptions = [
    { name: 'White', color: '#ffffff', transparent: false },
    { name: 'Transparent', color: 'transparent', transparent: true },
    { name: 'Black', color: '#09090b', transparent: false },
    { name: 'Slate Gray', color: '#E4E9F2', transparent: false },
    { name: 'Neon Pink', color: '#FF4081', transparent: false },
  ];

  const handleOrientationToggle = (portrait: boolean) => {
    setIsPortrait(portrait);
    if (portrait && width > height) {
      const temp = width;
      setWidth(height);
      setHeight(temp);
    } else if (!portrait && height > width) {
      const temp = width;
      setWidth(height);
      setHeight(temp);
    }
  };

  const handleApplyQuickPreset = (name: string, w: number, h: number) => {
    setWidth(w);
    setHeight(h);
    setIsPortrait(h >= w);
    setProjectName(name);
  };

  const handleCreate = () => {
    const activeBg = bgOptions[selectedBgIndex];
    const config: CanvasConfig = {
      name: projectName || 'Untitled Canvas',
      width: Math.max(100, Math.min(8000, width)),
      height: Math.max(100, Math.min(8000, height)),
      isPortrait,
      dpi: selectedDpi,
      colorMode,
      backgroundColor: activeBg.transparent ? '#ffffff' : activeBg.color,
      isTransparent: activeBg.transparent,
    };
    onCreateCanvas(config);
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-sans select-none antialiased">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 sm:px-6 h-16 flex items-center justify-between border-b border-black/[0.06]">
        <button
          onClick={onBack}
          className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-bold tracking-tight text-neutral-900">New Project</h1>
        <div className="w-9" />
      </header>

      {/* Main Form Body */}
      <main className="flex-1 max-w-xl w-full mx-auto p-4 sm:p-6 pb-24 overflow-y-auto">
        {/* Project Name Field */}
        <div className="mb-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
            Project Name
          </label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="e.g. Logo Concept, App Icon"
            className="w-full px-4 py-3 bg-[#EFF3F8] rounded-2xl text-sm font-semibold text-neutral-900 border border-transparent focus:border-[#387BFA] focus:bg-white focus:outline-none transition-all"
          />
        </div>

        {/* Canvas Dimensions */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-neutral-900 mb-2.5">
            Canvas Size
          </label>
          <div className="grid grid-cols-2 gap-3.5">
            <div className="bg-[#EFF3F8] p-3.5 rounded-2xl">
              <span className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wide">
                Width (px)
              </span>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value) || 0)}
                className="w-full bg-transparent text-lg font-bold text-neutral-900 focus:outline-none mt-1 font-mono"
              />
            </div>
            <div className="bg-[#EFF3F8] p-3.5 rounded-2xl">
              <span className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wide">
                Height (px)
              </span>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value) || 0)}
                className="w-full bg-transparent text-lg font-bold text-neutral-900 focus:outline-none mt-1 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Orientation Toggle */}
        <div className="mb-6">
          <div className="bg-[#EFF3F8] p-1.5 rounded-2xl grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleOrientationToggle(true)}
              className={`py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                isPortrait
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Crop className="w-4 h-4 rotate-90" />
              <span>Portrait</span>
            </button>
            <button
              type="button"
              onClick={() => handleOrientationToggle(false)}
              className={`py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                !isPortrait
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Crop className="w-4 h-4" />
              <span>Landscape</span>
            </button>
          </div>
        </div>

        {/* Resolution (DPI) */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-neutral-900 mb-2">
            Resolution (DPI)
          </label>
          <div className="bg-[#EFF3F8] p-1 rounded-2xl grid grid-cols-3 gap-1">
            {[
              { label: '72 DPI (Web)', value: 72 },
              { label: '150 DPI', value: 150 },
              { label: '300 DPI (Print)', value: 300 },
            ].map((dpi) => (
              <button
                key={dpi.value}
                type="button"
                onClick={() => setSelectedDpi(dpi.value)}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold text-center transition-all ${
                  selectedDpi === dpi.value
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                {dpi.label}
              </button>
            ))}
          </div>
        </div>

        {/* Color Mode */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-neutral-900 mb-2">
            Color Mode
          </label>
          <div className="bg-[#EFF3F8] p-1 rounded-2xl grid grid-cols-2 gap-1">
            {[
              { label: 'RGB (Web / Screen)' },
              { label: 'CMYK (Print Simulation)' },
            ].map((mode) => (
              <button
                key={mode.label}
                type="button"
                onClick={() => setColorMode(mode.label)}
                className={`py-2 px-3 rounded-xl text-[11px] font-bold text-center transition-all ${
                  colorMode === mode.label
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Canvas Background */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-neutral-900 mb-2.5">
            Canvas Background
          </label>
          <div className="flex items-center gap-3.5">
            {bgOptions.map((bg, idx) => {
              const isSelected = selectedBgIndex === idx;
              return (
                <button
                  key={bg.name}
                  type="button"
                  onClick={() => setSelectedBgIndex(idx)}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all relative ${
                    isSelected
                      ? 'ring-3 ring-[#387BFA] ring-offset-2 scale-105'
                      : 'ring-1 ring-black/10 hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: bg.transparent ? '#f1f5f9' : bg.color,
                  }}
                  title={bg.name}
                >
                  {bg.transparent ? (
                    <Grid3X3 className="w-5 h-5 text-neutral-400" />
                  ) : idx === 3 ? (
                    <ImageIcon className="w-4 h-4 text-neutral-500" />
                  ) : isSelected ? (
                    <Check className={`w-4 h-4 ${idx === 2 ? 'text-white' : 'text-neutral-900'}`} />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Presets Carousel */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2.5">
            <label className="block text-sm font-bold text-neutral-900">
              Presets
            </label>
            <button
              type="button"
              onClick={onSeeAllPresets}
              className="text-xs font-bold text-[#387BFA] hover:text-blue-700"
            >
              See all
            </button>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => handleApplyQuickPreset('Square Artwork', 1080, 1080)}
              className={`p-3.5 rounded-2xl border flex flex-col items-start min-w-[125px] text-left transition-all ${
                width === 1080 && height === 1080
                  ? 'border-[#387BFA] bg-blue-50/50'
                  : 'border-neutral-200/80 bg-white hover:border-neutral-300'
              }`}
            >
              <Square className="w-5 h-5 text-[#387BFA] mb-1.5" />
              <span className="text-xs font-bold text-neutral-900">Square</span>
              <span className="text-[10px] text-neutral-500 font-mono">1080×1080 px</span>
            </button>

            <button
              type="button"
              onClick={() => handleApplyQuickPreset('Mobile Wallpaper', 1170, 2532)}
              className={`p-3.5 rounded-2xl border flex flex-col items-start min-w-[125px] text-left transition-all ${
                width === 1170 && height === 2532
                  ? 'border-[#387BFA] bg-blue-50/50'
                  : 'border-neutral-200/80 bg-white hover:border-neutral-300'
              }`}
            >
              <Smartphone className="w-5 h-5 text-[#387BFA] mb-1.5" />
              <span className="text-xs font-bold text-neutral-900">Phone</span>
              <span className="text-[10px] text-neutral-500 font-mono">1170×2532 px</span>
            </button>

            <button
              type="button"
              onClick={() => handleApplyQuickPreset('A4 Print Document', 1240, 1754)}
              className={`p-3.5 rounded-2xl border flex flex-col items-start min-w-[125px] text-left transition-all ${
                width === 1240 && height === 1754
                  ? 'border-[#387BFA] bg-blue-50/50'
                  : 'border-neutral-200/80 bg-white hover:border-neutral-300'
              }`}
            >
              <FileText className="w-5 h-5 text-[#387BFA] mb-1.5" />
              <span className="text-xs font-bold text-neutral-900">A4</span>
              <span className="text-[10px] text-neutral-500 font-mono">210×297 mm</span>
            </button>
          </div>
        </div>

        {/* Create Canvas CTA Button */}
        <button
          type="button"
          onClick={handleCreate}
          className="w-full bg-[#387BFA] hover:bg-blue-600 active:scale-[0.98] text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-[#387BFA]/25 flex items-center justify-center gap-2 transition-all mt-4"
        >
          <Layers className="w-5 h-5" />
          <span>Create Canvas</span>
        </button>
      </main>
    </div>
  );
};
