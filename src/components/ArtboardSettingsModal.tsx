import React, { useState } from 'react';
import {
  X,
  Maximize2,
  Check,
  Link2,
  Unlink,
  Grid,
  Activity,
  Layers,
  Sparkles,
  RotateCcw,
  Monitor,
  Smartphone,
  Printer,
} from 'lucide-react';
import { ArtboardConfig, GridType } from '../types';

interface ArtboardSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  artboard: ArtboardConfig;
  onUpdateArtboard: (patch: Partial<ArtboardConfig>) => void;
  gridType?: GridType;
  onGridTypeChange?: (grid: GridType) => void;
}

const PRESET_SIZES = [
  { name: 'Square (1:1)', width: 1080, height: 1080, cat: 'Social' },
  { name: 'Instagram Story (9:16)', width: 1080, height: 1920, cat: 'Social' },
  { name: 'Kreate Portrait', width: 1200, height: 1400, cat: 'Studio' },
  { name: 'Full HD (16:9)', width: 1920, height: 1080, cat: 'Screen' },
  { name: 'App Icon / Logo', width: 512, height: 512, cat: 'Mobile' },
  { name: 'Dribbble Shot (4:3)', width: 1600, height: 1200, cat: 'Design' },
  { name: 'A4 Print (300 DPI)', width: 2480, height: 3508, cat: 'Print' },
  { name: 'Banner (3:1)', width: 1200, height: 400, cat: 'Web' },
];

const PRESET_COLORS = [
  { label: 'White', hex: '#FFFFFF' },
  { label: 'Off-White', hex: '#F8FAFC' },
  { label: 'Kreate Canvas', hex: '#E4E9F2' },
  { label: 'Soft Gray', hex: '#E0E0E0' },
  { label: 'Dark Slate', hex: '#18181B' },
  { label: 'Deep Blue', hex: '#0F172A' },
  { label: 'Warm Cream', hex: '#FFF7ED' },
  { label: 'Emerald Mint', hex: '#F0FDF4' },
];

export const ArtboardSettingsModal: React.FC<ArtboardSettingsModalProps> = ({
  isOpen,
  onClose,
  artboard,
  onUpdateArtboard,
  gridType = 'dots',
  onGridTypeChange,
}) => {
  const [activeTab, setActiveTab] = useState<'dimensions' | 'metrics' | 'grid'>('dimensions');
  const [name, setName] = useState(artboard.name || 'Vector Artboard');
  const [width, setWidth] = useState(artboard.width);
  const [height, setHeight] = useState(artboard.height);
  const [isLinked, setIsLinked] = useState(true);
  const [aspectRatio, setAspectRatio] = useState(artboard.width / (artboard.height || 1));
  const [color, setColor] = useState(artboard.color || '#ffffff');
  const [isTransparent, setIsTransparent] = useState(artboard.color === 'transparent');

  // Metrics Tab State
  const [dpi, setDpi] = useState<number>(72);
  const [colorProfile, setColorProfile] = useState<'RGB' | 'CMYK' | 'P3'>('RGB');

  // Grid Tab State
  const [selectedGridType, setSelectedGridType] = useState<GridType>(gridType);
  const [gridSpacing, setGridSpacing] = useState<number>(20);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);

  if (!isOpen) return null;

  const handleWidthChange = (val: number) => {
    setWidth(val);
    if (isLinked && aspectRatio > 0) {
      setHeight(Math.round(val / aspectRatio));
    } else if (val > 0 && height > 0) {
      setAspectRatio(val / height);
    }
  };

  const handleHeightChange = (val: number) => {
    setHeight(val);
    if (isLinked && aspectRatio > 0) {
      setWidth(Math.round(val * aspectRatio));
    } else if (width > 0 && val > 0) {
      setAspectRatio(width / val);
    }
  };

  const handleApply = () => {
    onUpdateArtboard({
      name: name.trim() || 'Vector Artboard',
      width: Math.max(100, Math.min(10000, width)),
      height: Math.max(100, Math.min(10000, height)),
      color: isTransparent ? 'transparent' : color,
    });
    if (onGridTypeChange && selectedGridType !== gridType) {
      onGridTypeChange(selectedGridType);
    }
    onClose();
  };

  const calculateMegapixels = () => {
    return ((width * height) / 1000000).toFixed(2);
  };

  return (
    <div
      id="artboard-settings-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="artboard-settings-card"
        className="w-full max-w-lg bg-[#1a1b23] text-neutral-100 border border-white/10 rounded-3xl p-6 shadow-2xl relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#387BFA]/20 text-[#387BFA] flex items-center justify-center">
              <Maximize2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Artboard Settings
              </h2>
              <p className="text-[11px] text-neutral-400">Configure canvas dimensions, metrics & layout</p>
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

        {/* 3 Tab Headers (Dimensions / Metrics / Grid) */}
        <div className="flex items-center gap-1 bg-black/30 p-1 rounded-2xl border border-white/5">
          <button
            type="button"
            onClick={() => setActiveTab('dimensions')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'dimensions'
                ? 'bg-[#387BFA] text-white shadow-md shadow-[#387BFA]/25'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Dimensions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('metrics')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'metrics'
                ? 'bg-[#387BFA] text-white shadow-md shadow-[#387BFA]/25'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Metrics
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('grid')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'grid'
                ? 'bg-[#387BFA] text-white shadow-md shadow-[#387BFA]/25'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            Grid
          </button>
        </div>

        {/* Tab 1: Dimensions */}
        {activeTab === 'dimensions' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Project Name */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Artboard Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-[#387BFA]"
                placeholder="Vector Project Name"
              />
            </div>

            {/* Custom Width and Height with Aspect Ratio Link */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                  Canvas Size
                </span>
                <span className="text-[11px] text-neutral-500 font-mono">
                  {width} × {height} px ({calculateMegapixels()} MP)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2">
                  <span className="text-[10px] text-neutral-500 font-medium block">Width</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={width}
                      onChange={(e) => handleWidthChange(parseInt(e.target.value) || 100)}
                      className="w-full bg-transparent text-white font-mono text-sm focus:outline-none"
                    />
                    <span className="text-xs text-neutral-500">px</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsLinked(!isLinked);
                    if (!isLinked && width > 0 && height > 0) {
                      setAspectRatio(width / height);
                    }
                  }}
                  title={isLinked ? 'Lock Aspect Ratio (Active)' : 'Unlock Aspect Ratio'}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isLinked
                      ? 'bg-[#387BFA]/20 border-[#387BFA] text-[#387BFA]'
                      : 'bg-black/30 border-white/10 text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  {isLinked ? <Link2 className="w-4 h-4" /> : <Unlink className="w-4 h-4" />}
                </button>

                <div className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2">
                  <span className="text-[10px] text-neutral-500 font-medium block">Height</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => handleHeightChange(parseInt(e.target.value) || 100)}
                      className="w-full bg-transparent text-white font-mono text-sm focus:outline-none"
                    />
                    <span className="text-xs text-neutral-500">px</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Presets */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Standard Presets
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                {PRESET_SIZES.map((preset) => {
                  const isSel = width === preset.width && height === preset.height;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setWidth(preset.width);
                        setHeight(preset.height);
                        setAspectRatio(preset.width / preset.height);
                      }}
                      className={`p-2 rounded-xl text-left border transition-all text-xs flex flex-col justify-between ${
                        isSel
                          ? 'bg-[#387BFA]/20 border-[#387BFA] text-white font-semibold'
                          : 'bg-black/20 border-white/5 text-neutral-300 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium truncate">{preset.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-neutral-400">
                          {preset.cat}
                        </span>
                      </div>
                      <span className="text-[10px] text-neutral-500 font-mono mt-0.5">
                        {preset.width} × {preset.height} px
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Background Color */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block">
                  Artboard Background
                </label>
                <button
                  type="button"
                  onClick={() => setIsTransparent(!isTransparent)}
                  className={`text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                    isTransparent ? 'text-[#387BFA]' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isTransparent ? 'bg-[#387BFA]' : 'bg-neutral-600'}`} />
                  Transparent (Alpha)
                </button>
              </div>

              {!isTransparent && (
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setColor(c.hex)}
                      title={c.label}
                      className={`w-7 h-7 rounded-lg border-2 transition-transform relative ${
                        color.toLowerCase() === c.hex.toLowerCase()
                          ? 'border-[#387BFA] scale-110 shadow-md'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {color.toLowerCase() === c.hex.toLowerCase() && (
                        <Check className={`w-3.5 h-3.5 absolute inset-0 m-auto ${c.hex === '#FFFFFF' || c.hex === '#F8FAFC' || c.hex === '#E4E9F2' ? 'text-black' : 'text-white'}`} />
                      )}
                    </button>
                  ))}
                  <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-lg px-2 py-1">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                      title="Custom color picker"
                    />
                    <span className="text-[11px] font-mono text-neutral-300 uppercase">{color}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Metrics */}
        {activeTab === 'metrics' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Aspect Ratio Details */}
            <div className="bg-black/30 border border-white/5 rounded-2xl p-3.5">
              <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">
                Canvas Metrics & Aspect Ratio
              </span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-black/40 rounded-xl p-2 border border-white/5">
                  <span className="text-[10px] text-neutral-500 block">Aspect Ratio</span>
                  <span className="text-xs font-bold text-white font-mono">
                    {aspectRatio ? aspectRatio.toFixed(2) : '1.00'} : 1
                  </span>
                </div>
                <div className="bg-black/40 rounded-xl p-2 border border-white/5">
                  <span className="text-[10px] text-neutral-500 block">Total Area</span>
                  <span className="text-xs font-bold text-[#387BFA] font-mono">
                    {calculateMegapixels()} MP
                  </span>
                </div>
                <div className="bg-black/40 rounded-xl p-2 border border-white/5">
                  <span className="text-[10px] text-neutral-500 block">Orientation</span>
                  <span className="text-xs font-bold text-white">
                    {width >= height ? 'Landscape' : 'Portrait'}
                  </span>
                </div>
              </div>

              {/* Quick Orientation Flip */}
              <button
                type="button"
                onClick={() => {
                  const newW = height;
                  const newH = width;
                  setWidth(newW);
                  setHeight(newH);
                  setAspectRatio(newW / (newH || 1));
                }}
                className="w-full mt-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Flip Orientation ({height} × {width} px)
              </button>
            </div>

            {/* DPI / Resolution */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Output Resolution (DPI / PPI)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: '72 PPI', sub: 'Web / Screen', val: 72, icon: Monitor },
                  { label: '150 PPI', sub: 'Medium Retina', val: 150, icon: Smartphone },
                  { label: '300 PPI', sub: 'High Print', val: 300, icon: Printer },
                ].map((d) => (
                  <button
                    key={d.val}
                    type="button"
                    onClick={() => setDpi(d.val)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      dpi === d.val
                        ? 'bg-[#387BFA]/20 border-[#387BFA] text-white font-semibold'
                        : 'bg-black/20 border-white/5 text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <d.icon className="w-4 h-4 mb-1 text-[#387BFA]" />
                    <div className="text-xs font-bold text-white">{d.label}</div>
                    <div className="text-[10px] text-neutral-500">{d.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Color Profile */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Vector Color Space
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['RGB', 'CMYK', 'P3'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setColorProfile(mode)}
                    className={`py-2 px-3 rounded-xl border text-center text-xs font-bold transition-all ${
                      colorProfile === mode
                        ? 'bg-[#387BFA]/20 border-[#387BFA] text-white'
                        : 'bg-black/20 border-white/5 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {mode} (Vector {mode === 'CMYK' ? 'Print' : 'Digital'})
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Grid */}
        {activeTab === 'grid' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Grid Type selection */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Background Grid Type
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'dots', label: 'Dot Matrix', desc: 'Precision Dots' },
                  { id: 'grid', label: 'Standard Grid', desc: 'Square Lines' },
                  { id: 'none', label: 'Clean / None', desc: 'Blank Canvas' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGridType(g.id as GridType)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      selectedGridType === g.id
                        ? 'bg-[#387BFA]/20 border-[#387BFA] text-white font-semibold'
                        : 'bg-black/20 border-white/5 text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{g.label}</div>
                    <div className="text-[10px] text-neutral-500">{g.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Grid Spacing */}
            {selectedGridType !== 'none' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                    Grid Unit Spacing
                  </label>
                  <span className="text-xs font-mono text-[#387BFA] font-bold">{gridSpacing} px</span>
                </div>
                <div className="flex items-center gap-2">
                  {[10, 20, 40, 50, 100].map((space) => (
                    <button
                      key={space}
                      type="button"
                      onClick={() => setGridSpacing(space)}
                      className={`flex-1 py-1.5 rounded-lg border text-xs font-mono font-medium transition-all ${
                        gridSpacing === space
                          ? 'bg-[#387BFA] text-white border-[#387BFA]'
                          : 'bg-black/30 border-white/10 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {space}px
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Snapping Controls */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-black/30 border border-white/5 cursor-pointer hover:bg-black/40">
                <div>
                  <span className="text-xs font-bold text-white block">Snap to Grid</span>
                  <span className="text-[10px] text-neutral-400">Align vector anchors directly to grid vertices</span>
                </div>
                <input
                  type="checkbox"
                  checked={snapToGrid}
                  onChange={(e) => setSnapToGrid(e.target.checked)}
                  className="w-4 h-4 accent-[#387BFA] rounded"
                />
              </label>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-3 border-t border-white/10 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 font-semibold text-xs transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-2.5 rounded-xl bg-[#387BFA] hover:bg-[#2d6ae3] text-white font-bold text-xs shadow-lg shadow-[#387BFA]/25 transition-all flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Apply Settings
          </button>
        </div>
      </div>
    </div>
  );
};
