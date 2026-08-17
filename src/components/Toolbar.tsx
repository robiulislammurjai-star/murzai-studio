import React, { useState, useRef, useEffect } from 'react';
import {
  MousePointer,
  Navigation,
  Type,
  Square,
  Circle,
  Star,
  PenTool,
  Pencil,
  Brush,
  Hand,
  Eraser,
  Pipette,
  Image as ImageIcon,
  ArrowLeftRight,
  ChevronDown,
  Sliders,
  Link as LinkIcon,
  Crosshair,
  Trash2,
} from 'lucide-react';
import { ToolMode, FlyoutType } from '../types';

interface ToolbarProps {
  currentTool: ToolMode;
  onToolChange: (tool: ToolMode) => void;
  selectedColor: string;
  onColorChange: (color: string) => void;
  fillColor: string | null;
  onFillColorChange: (color: string | null) => void;
  strokeWidth: number;
  onStrokeWidthChange: (width: number) => void;
  onPlaceImage: () => void;
  onOpenToolSettings?: () => void;
}

const COLOR_PRESETS = [
  { name: 'Cyan Accent', value: '#22d3ee' },
  { name: 'Amber Accent', value: '#fbbf24' },
  { name: 'Red Accent', value: '#f87171' },
  { name: 'Green Accent', value: '#4ade80' },
  { name: 'Black', value: '#000000' },
  { name: 'White', value: '#ffffff' },
  { name: 'Purple Accent', value: '#c084fc' },
];

export const Toolbar: React.FC<ToolbarProps> = ({
  currentTool,
  onToolChange,
  selectedColor,
  onColorChange,
  fillColor,
  onFillColorChange,
  strokeWidth,
  onStrokeWidthChange,
  onPlaceImage,
  onOpenToolSettings,
}) => {
  const [activeFlyout, setActiveFlyout] = useState<FlyoutType>('none');
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Close flyout on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setActiveFlyout('none');
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwapStrokeFill = () => {
    const prevStroke = selectedColor;
    const prevFill = fillColor;
    onColorChange(prevFill || '#000000');
    onFillColorChange(prevStroke);
  };

  const isSelectActive = currentTool === 'select' || currentTool === 'multiSelect';
  const isNodeActive = currentTool === 'nodeSelect' || currentTool === 'nodeEraser';
  const isPencilActive = currentTool === 'pencil' || currentTool === 'joinTool' || currentTool === 'brush';
  const isShapeActive = currentTool === 'rectangle' || currentTool === 'circle' || currentTool === 'star';

  return (
    <div
      ref={toolbarRef}
      id="bottom-toolbar-container"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[96vw] sm:max-w-none flex flex-col items-center gap-2"
    >
      {/* Flyout Submenu Popover */}
      {activeFlyout !== 'none' && (
        <div className="bg-[#1e1e24] text-white px-2 py-1.5 rounded-2xl border border-white/10 shadow-2xl flex items-center gap-1.5 mb-1 animate-in fade-in slide-in-from-bottom-2">
          {activeFlyout === 'select' && (
            <>
              <button
                type="button"
                onClick={() => {
                  onToolChange('select');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'select'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <MousePointer className="w-3.5 h-3.5" />
                <span>Select (V)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToolChange('multiSelect');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'multiSelect'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Multi-Select (M)</span>
              </button>
            </>
          )}

          {activeFlyout === 'node' && (
            <>
              <button
                type="button"
                onClick={() => {
                  onToolChange('nodeSelect');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'nodeSelect'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Navigation className="w-3.5 h-3.5 -rotate-45" />
                <span>Direct Selection (A)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToolChange('nodeEraser');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'nodeEraser'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Node Eraser (Shift+A)</span>
              </button>
            </>
          )}

          {activeFlyout === 'pencil' && (
            <>
              <button
                type="button"
                onClick={() => {
                  onToolChange('pencil');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'pencil'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Pencil (N)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToolChange('brush');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'brush'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Brush className="w-3.5 h-3.5" />
                <span>Brush (B)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToolChange('joinTool');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'joinTool'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Join Tool (J)</span>
              </button>
            </>
          )}

          {activeFlyout === 'shapes' && (
            <>
              <button
                type="button"
                onClick={() => {
                  onToolChange('rectangle');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'rectangle'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Square className="w-3.5 h-3.5" />
                <span>Rectangle (R)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToolChange('circle');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'circle'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Circle className="w-3.5 h-3.5" />
                <span>Circle (O)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToolChange('star');
                  setActiveFlyout('none');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  currentTool === 'star'
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Star (S)</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Main Dock Container */}
      <div
        id="main-control-dock"
        className="flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-3.5 py-2 bg-[#222226]/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)] text-white select-none transition-all"
      >
        {/* Tool Mode Selection */}
        <div id="tool-mode-group" className="flex items-center bg-black/40 p-0.5 sm:p-1 rounded-xl sm:rounded-2xl border border-white/5 gap-0.5">
          {/* Select Tool with Flyout */}
          <div className="relative flex items-center">
            <button
              id="tool-select-btn"
              type="button"
              onClick={() => onToolChange(currentTool === 'multiSelect' ? 'multiSelect' : 'select')}
              title="Selection Tool (V) / Hold or Click Arrow for Multi-Select"
              className={`p-2 rounded-lg sm:rounded-xl transition-all flex items-center ${
                isSelectActive
                  ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                  : 'text-neutral-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {currentTool === 'multiSelect' ? (
                <Crosshair className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              ) : (
                <MousePointer className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveFlyout(activeFlyout === 'select' ? 'none' : 'select')}
              className="p-1 -ml-1 text-neutral-400 hover:text-white"
              title="Open Selection options"
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* Node Tool with Flyout */}
          <div className="relative flex items-center">
            <button
              id="tool-node-select-btn"
              type="button"
              onClick={() => onToolChange(currentTool === 'nodeEraser' ? 'nodeEraser' : 'nodeSelect')}
              title="Direct Selection (A) / Node Eraser"
              className={`p-2 rounded-lg sm:rounded-xl transition-all flex items-center ${
                isNodeActive
                  ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                  : 'text-neutral-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {currentTool === 'nodeEraser' ? (
                <Trash2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              ) : (
                <Navigation className="w-4 h-4 sm:w-4.5 sm:h-4.5 -rotate-45" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveFlyout(activeFlyout === 'node' ? 'none' : 'node')}
              className="p-1 -ml-1 text-neutral-400 hover:text-white"
              title="Open Node options"
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* Pen Tool */}
          <button
            id="tool-pen-btn"
            type="button"
            onClick={() => onToolChange('pen')}
            title="Bézier Pen Tool - P"
            className={`p-2 rounded-lg sm:rounded-xl transition-all ${
              currentTool === 'pen'
                ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                : 'text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <PenTool className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Pencil & Freehand Flyout */}
          <div className="relative flex items-center">
            <button
              id="tool-pencil-btn"
              type="button"
              onClick={() => onToolChange(currentTool === 'brush' ? 'brush' : currentTool === 'joinTool' ? 'joinTool' : 'pencil')}
              title="Freehand Vector Drawing (N) / Brush (B) / Join (J)"
              className={`p-2 rounded-lg sm:rounded-xl transition-all flex items-center ${
                isPencilActive
                  ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                  : 'text-neutral-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {currentTool === 'brush' ? (
                <Brush className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              ) : currentTool === 'joinTool' ? (
                <LinkIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              ) : (
                <Pencil className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveFlyout(activeFlyout === 'pencil' ? 'none' : 'pencil')}
              className="p-1 -ml-1 text-neutral-400 hover:text-white"
              title="Open Freehand drawing options"
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* Shapes Flyout */}
          <div className="relative flex items-center">
            <button
              id="tool-shapes-btn"
              type="button"
              onClick={() => onToolChange(currentTool === 'circle' ? 'circle' : currentTool === 'star' ? 'star' : 'rectangle')}
              title="Vector Shapes - Rectangle (R) / Circle (O) / Star (S)"
              className={`p-2 rounded-lg sm:rounded-xl transition-all flex items-center ${
                isShapeActive
                  ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                  : 'text-neutral-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {currentTool === 'circle' ? (
                <Circle className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              ) : currentTool === 'star' ? (
                <Star className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              ) : (
                <Square className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveFlyout(activeFlyout === 'shapes' ? 'none' : 'shapes')}
              className="p-1 -ml-1 text-neutral-400 hover:text-white"
              title="Open Shape options"
            >
              <ChevronDown className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* Text Tool */}
          <button
            id="tool-text-btn"
            type="button"
            onClick={() => onToolChange('text')}
            title="Vector Text Tool - T"
            className={`p-2 rounded-lg sm:rounded-xl transition-all ${
              currentTool === 'text'
                ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                : 'text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Type className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Place Image */}
          <button
            id="tool-image-btn"
            type="button"
            onClick={onPlaceImage}
            title="Place Image onto Artboard"
            className="p-2 rounded-lg sm:rounded-xl transition-all text-neutral-400 hover:text-white hover:bg-white/10"
          >
            <ImageIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Eyedropper Tool */}
          <button
            id="tool-eyedropper-btn"
            type="button"
            onClick={() => onToolChange('eyedropper')}
            title="Eyedropper Color Picker - I"
            className={`p-2 rounded-lg sm:rounded-xl transition-all ${
              currentTool === 'eyedropper'
                ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                : 'text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Pipette className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Eraser Tool */}
          <button
            id="tool-eraser-btn"
            type="button"
            onClick={() => onToolChange('eraser')}
            title="Vector Eraser - E"
            className={`p-2 rounded-lg sm:rounded-xl transition-all ${
              currentTool === 'eraser'
                ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                : 'text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Eraser className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Hand Pan Tool */}
          <button
            id="tool-pan-btn"
            type="button"
            onClick={() => onToolChange('panZoom')}
            title="Hand Tool (Pan/Zoom) - H / Space+Drag"
            className={`p-2 rounded-lg sm:rounded-xl transition-all ${
              currentTool === 'panZoom'
                ? 'bg-[#387BFA] text-white shadow-md font-semibold'
                : 'text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Hand className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-white/15 hidden sm:block" />

        {/* Illustrator Dual Stroke & Fill Widget */}
        <div id="dual-color-widget" className="relative flex items-center gap-1 px-1">
          <div className="relative w-7 h-7 sm:w-8 sm:h-8">
            {/* Fill Box (Back) */}
            <label
              title="Fill Color (Click to change)"
              className="absolute right-0 bottom-0 w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-md border border-white/30 cursor-pointer overflow-hidden shadow-sm"
              style={{
                backgroundColor: fillColor || 'transparent',
                backgroundImage: !fillColor
                  ? 'linear-gradient(45deg, #ef4444 48%, transparent 52%)'
                  : undefined,
              }}
            >
              <input
                type="color"
                value={fillColor || '#ffffff'}
                onChange={(e) => onFillColorChange(e.target.value)}
                className="opacity-0 absolute inset-0 cursor-pointer"
              />
            </label>

            {/* Stroke Box (Front) */}
            <label
              title="Stroke Color (Click to change)"
              className="absolute left-0 top-0 w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-md border-2 border-white/80 cursor-pointer overflow-hidden shadow-md z-10"
              style={{ backgroundColor: selectedColor }}
            >
              <input
                type="color"
                value={selectedColor}
                onChange={(e) => onColorChange(e.target.value)}
                className="opacity-0 absolute inset-0 cursor-pointer"
              />
            </label>
          </div>

          {/* Swap Fill/Stroke Button */}
          <button
            type="button"
            onClick={handleSwapStrokeFill}
            title="Swap Stroke and Fill (Shift+X)"
            className="p-1 rounded text-neutral-400 hover:text-white hover:bg-white/10"
          >
            <ArrowLeftRight className="w-3 h-3 rotate-45" />
          </button>
        </div>

        {/* Color Palette Presets */}
        <div id="color-palette-group" className="hidden lg:flex items-center gap-1">
          {COLOR_PRESETS.map((preset) => {
            const isSelected = selectedColor.toLowerCase() === preset.value.toLowerCase();
            return (
              <button
                key={preset.value}
                id={`color-preset-${preset.name.toLowerCase().replace(/\s+/g, '-')}`}
                type="button"
                onClick={() => onColorChange(preset.value)}
                title={preset.name}
                className="group relative flex items-center justify-center p-0.5 focus:outline-none"
              >
                <span
                  className="w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full transition-transform group-hover:scale-110 shadow-sm border border-white/10"
                  style={{
                    backgroundColor: preset.value,
                    boxShadow: isSelected ? `0 0 0 2px #222226, 0 0 0 3px ${preset.value}` : undefined,
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Stroke Width Slider */}
        <div id="stroke-slider-group" className="hidden sm:flex items-center gap-1.5 sm:gap-2">
          <div
            id="stroke-preview-bubble"
            title={`Stroke Width: ${strokeWidth}px`}
            className="flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-black/30 border border-white/10"
          >
            <span
              className="rounded-full transition-all"
              style={{
                width: `${Math.min(16, Math.max(2, strokeWidth))}px`,
                height: `${Math.min(16, Math.max(2, strokeWidth))}px`,
                backgroundColor: selectedColor,
              }}
            />
          </div>

          <div className="flex flex-col gap-0.5">
            <input
              id="stroke-width-slider"
              type="range"
              min="1"
              max="36"
              step="1"
              value={strokeWidth}
              onChange={(e) => onStrokeWidthChange(Number(e.target.value))}
              className="w-12 sm:w-16 h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-[#387BFA]"
              title={`Stroke width: ${strokeWidth}px`}
            />
            <span className="text-[8px] text-neutral-400 font-mono text-center">
              {strokeWidth}px
            </span>
          </div>
        </div>

        {/* Tool Settings Modal Trigger */}
        {onOpenToolSettings && (
          <>
            <div className="h-6 w-px bg-white/15 hidden sm:block" />
            <button
              type="button"
              onClick={onOpenToolSettings}
              title="Tool Settings & Smoothness Dialog"
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
