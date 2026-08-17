import React, { useState } from 'react';
import {
  Maximize2,
  Minimize2,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  Layers,
  Sliders,
  Sparkles,
  Link,
  Unlink,
  Grid,
  Menu,
  Sun,
  Shield,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  X,
  Check,
  Shapes,
  Blend,
  Spline,
} from 'lucide-react';
import {
  DockPosition,
  BottomPanel,
  CanvasElement,
  VectorPathElement,
  BlendMode,
  StrokeCap,
  StrokeJoin,
  StrokeDashType,
  ArtboardConfig,
} from '../types';
import { calculateSingleElementBounds } from '../utils/geometry';

interface StudioDockProps {
  dockPosition: DockPosition;
  activePanel?: BottomPanel;
  onSelectPanel?: (panel: BottomPanel) => void;
  onTogglePanel?: (panel: BottomPanel) => void;
  elements?: CanvasElement[];
  allElements?: CanvasElement[];
  selectedIds?: string[];
  onSelectElement?: (id: string, multi?: boolean) => void;
  onUpdateElement?: (id: string, patch: Partial<CanvasElement>) => void;
  onDeleteElements?: (ids: string[]) => void;
  onDuplicateElement?: (id: string) => void;
  onReorderElement?: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  onAlignElements?: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom' | 'distributeH' | 'distributeV') => void;
  onFlipH?: () => void;
  onFlipV?: () => void;
  onRotateDeg?: (deg: number) => void;
  onCombineShapes?: (op: 'unite' | 'subtract' | 'intersect' | 'exclude') => void;
  artboard?: ArtboardConfig;
  selectedStrokeColor?: string;
  selectedColor?: string;
  onStrokeColorChange?: (color: string) => void;
  onColorChange?: (color: string) => void;
  selectedFillColor?: string | null;
  fillColor?: string | null;
  onFillColorChange?: (color: string | null) => void;
  strokeWidth?: number;
  onStrokeWidthChange?: (width: number) => void;
  currentTool?: any;
  onToolChange?: (tool: any) => void;
  selectedElements?: CanvasElement[];
  onUpdateSelectedElements?: (patch: Partial<CanvasElement>) => void;
  onPlaceImage?: () => void;
}

const BLEND_MODES: { label: string; value: BlendMode }[] = [
  { label: 'Normal', value: 'normal' },
  { label: 'Multiply', value: 'multiply' },
  { label: 'Screen', value: 'screen' },
  { label: 'Overlay', value: 'overlay' },
  { label: 'Darken', value: 'darken' },
  { label: 'Lighten', value: 'lighten' },
  { label: 'Color Dodge', value: 'color-dodge' },
  { label: 'Color Burn', value: 'color-burn' },
  { label: 'Hard Light', value: 'hard-light' },
  { label: 'Soft Light', value: 'soft-light' },
  { label: 'Difference', value: 'difference' },
  { label: 'Exclusion', value: 'exclusion' },
];

export const StudioDock: React.FC<StudioDockProps> = ({
  dockPosition,
  activePanel = 'none',
  onSelectPanel,
  onTogglePanel,
  elements,
  allElements,
  selectedIds = [],
  onSelectElement = (_id: string, _multi?: boolean) => {},
  onUpdateElement = (_id: string, _patch: Partial<CanvasElement>) => {},
  onDeleteElements = (_ids: string[]) => {},
  onDuplicateElement = (_id: string) => {},
  onReorderElement = (_id: string, _direction: 'up' | 'down' | 'top' | 'bottom') => {},
  onAlignElements = (_alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom' | 'distributeH' | 'distributeV') => {},
  onFlipH = () => {},
  onFlipV = () => {},
  onRotateDeg = (_deg: number) => {},
  onCombineShapes = (_op: 'unite' | 'subtract' | 'intersect' | 'exclude') => {},
  artboard,
  selectedStrokeColor,
  selectedColor,
  onStrokeColorChange,
  onColorChange,
  selectedFillColor,
  fillColor,
  onFillColorChange = (_color: string | null) => {},
  strokeWidth = 3,
  onStrokeWidthChange = (_width: number) => {},
}) => {
  const [lockAspect, setLockAspect] = useState(false);
  const [alignTarget, setAlignTarget] = useState<'selection' | 'artboard'>('selection');

  const resolvedStrokeColor = selectedStrokeColor || selectedColor || '#000000';
  const handleStrokeColorChange = onStrokeColorChange || onColorChange || (() => {});
  const resolvedFillColor = selectedFillColor !== undefined ? selectedFillColor : (fillColor !== undefined ? fillColor : '#ffffff');

  const rawElements = elements || allElements || [];
  const safeElements = Array.isArray(rawElements) ? rawElements : [];
  const safeSelectedIds = Array.isArray(selectedIds) ? selectedIds : [];
  const selectedElements = safeElements.filter((e) => e && safeSelectedIds.includes(e.id));
  const primaryElement = selectedElements[0] || null;
  const primaryBounds = primaryElement ? calculateSingleElementBounds(primaryElement) : null;
  const pathElementsSelected = selectedElements.filter((e): e is VectorPathElement => e && e.type === 'path');

  const handleTogglePanel = (panel: BottomPanel) => {
    const next = activePanel === panel ? 'none' : panel;
    if (typeof onSelectPanel === 'function') {
      onSelectPanel(next);
    } else if (typeof onTogglePanel === 'function') {
      onTogglePanel(panel);
    }
  };

  const handleClosePanel = () => {
    if (typeof onSelectPanel === 'function') {
      onSelectPanel('none');
    } else if (typeof onTogglePanel === 'function') {
      onTogglePanel('none');
    }
  };

  const getDockPositionClasses = () => {
    switch (dockPosition) {
      case 'bottom':
        return 'fixed bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center z-30';
      case 'top':
        return 'fixed top-16 left-1/2 -translate-x-1/2 flex flex-col-reverse items-center z-30';
      case 'left':
        return 'fixed left-4 top-20 bottom-20 flex flex-row items-center z-30';
      case 'right':
        return 'fixed right-4 top-20 bottom-20 flex flex-row-reverse items-center z-30';
    }
  };

  const isVertical = dockPosition === 'left' || dockPosition === 'right';

  return (
    <div id="studio-dock-container" className={getDockPositionClasses()}>
      {/* Sub-panel Popover Drawer */}
      {activePanel !== 'none' && (
        <div
          id="dock-subpanel"
          className="bg-[#1e1e24]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 text-neutral-200 text-xs w-80 max-w-[92vw] mb-3 animate-in fade-in zoom-in-95 duration-150 select-none max-h-[60vh] overflow-y-auto custom-scrollbar"
        >
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
            <span className="font-semibold text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              {activePanel === 'transform' && <RotateCw className="w-3.5 h-3.5 text-cyan-400" />}
              {activePanel === 'align' && <AlignCenter className="w-3.5 h-3.5 text-cyan-400" />}
              {activePanel === 'combine' && <Shapes className="w-3.5 h-3.5 text-cyan-400" />}
              {activePanel === 'stroke' && <Spline className="w-3.5 h-3.5 text-cyan-400" />}
              {activePanel === 'transparency' && <Blend className="w-3.5 h-3.5 text-cyan-400" />}
              {activePanel === 'layers' && <Layers className="w-3.5 h-3.5 text-cyan-400" />}
              <span>{activePanel}</span>
            </span>
            <button
              onClick={handleClosePanel}
              className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 1. TRANSFORM SUB-PANEL */}
          {activePanel === 'transform' && (
            <div className="space-y-3.5">
              {primaryElement && primaryBounds ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-black/30 p-2 rounded-xl border border-white/5">
                      <span className="text-[10px] text-neutral-400 font-mono">POS X</span>
                      <p className="font-mono text-sm font-semibold text-white">{Math.round(primaryBounds.x)} px</p>
                    </div>
                    <div className="bg-black/30 p-2 rounded-xl border border-white/5">
                      <span className="text-[10px] text-neutral-400 font-mono">POS Y</span>
                      <p className="font-mono text-sm font-semibold text-white">{Math.round(primaryBounds.y)} px</p>
                    </div>
                    <div className="bg-black/30 p-2 rounded-xl border border-white/5">
                      <span className="text-[10px] text-neutral-400 font-mono">WIDTH</span>
                      <p className="font-mono text-sm font-semibold text-white">{Math.round(primaryBounds.width)} px</p>
                    </div>
                    <div className="bg-black/30 p-2 rounded-xl border border-white/5">
                      <span className="text-[10px] text-neutral-400 font-mono">HEIGHT</span>
                      <p className="font-mono text-sm font-semibold text-white">{Math.round(primaryBounds.height)} px</p>
                    </div>
                  </div>

                  {/* Rotate Buttons */}
                  <div>
                    <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">ROTATION</span>
                    <div className="grid grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRotateDeg(-90)}
                        className="py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 font-mono font-medium flex items-center justify-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> -90°
                      </button>
                      <button
                        type="button"
                        onClick={() => onRotateDeg(-45)}
                        className="py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 font-mono font-medium"
                      >
                        -45°
                      </button>
                      <button
                        type="button"
                        onClick={() => onRotateDeg(45)}
                        className="py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 font-mono font-medium"
                      >
                        +45°
                      </button>
                      <button
                        type="button"
                        onClick={() => onRotateDeg(90)}
                        className="py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 font-mono font-medium flex items-center justify-center gap-1"
                      >
                        <RotateCw className="w-3 h-3" /> +90°
                      </button>
                    </div>
                  </div>

                  {/* Flip Options */}
                  <div>
                    <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">FLIP AXIS</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onFlipH}
                        className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 font-medium flex items-center justify-center gap-2"
                      >
                        <FlipHorizontal className="w-4 h-4 text-cyan-400" />
                        <span>Flip Horizontal</span>
                      </button>
                      <button
                        type="button"
                        onClick={onFlipV}
                        className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 font-medium flex items-center justify-center gap-2"
                      >
                        <FlipVertical className="w-4 h-4 text-cyan-400" />
                        <span>Flip Vertical</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-6 text-center text-neutral-400">
                  <p>Select an element to adjust its transform, scale, rotation, and orientation.</p>
                </div>
              )}
            </div>
          )}

          {/* 2. ALIGN SUB-PANEL */}
          {activePanel === 'align' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between bg-black/40 p-1 rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => setAlignTarget('selection')}
                  className={`flex-1 py-1 text-center rounded-lg font-medium transition-all ${
                    alignTarget === 'selection' ? 'bg-[#387BFA] text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  To Selection
                </button>
                <button
                  type="button"
                  onClick={() => setAlignTarget('artboard')}
                  className={`flex-1 py-1 text-center rounded-lg font-medium transition-all ${
                    alignTarget === 'artboard' ? 'bg-[#387BFA] text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  To Artboard
                </button>
              </div>

              <div>
                <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">HORIZONTAL ALIGN</span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onAlignElements('left')}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-neutral-200"
                    title="Align Left"
                  >
                    <AlignLeft className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px]">Left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAlignElements('center')}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-neutral-200"
                    title="Align Center"
                  >
                    <AlignCenter className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px]">Center</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAlignElements('right')}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-neutral-200"
                    title="Align Right"
                  >
                    <AlignRight className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px]">Right</span>
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">VERTICAL ALIGN</span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onAlignElements('top')}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-neutral-200"
                    title="Align Top"
                  >
                    <AlignStartVertical className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px]">Top</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAlignElements('middle')}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-neutral-200"
                    title="Align Middle"
                  >
                    <AlignCenterVertical className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px]">Middle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAlignElements('bottom')}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-neutral-200"
                    title="Align Bottom"
                  >
                    <AlignEndVertical className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px]">Bottom</span>
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">DISTRIBUTE SPACING</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onAlignElements('distributeH')}
                    disabled={selectedElements.length < 3}
                    className={`py-2 px-3 rounded-xl font-medium flex items-center justify-center gap-1.5 ${
                      selectedElements.length >= 3
                        ? 'bg-white/5 hover:bg-white/10 text-neutral-200'
                        : 'bg-white/5 text-neutral-600 cursor-not-allowed'
                    }`}
                  >
                    <span>Distribute Horiz</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAlignElements('distributeV')}
                    disabled={selectedElements.length < 3}
                    className={`py-2 px-3 rounded-xl font-medium flex items-center justify-center gap-1.5 ${
                      selectedElements.length >= 3
                        ? 'bg-white/5 hover:bg-white/10 text-neutral-200'
                        : 'bg-white/5 text-neutral-600 cursor-not-allowed'
                    }`}
                  >
                    <span>Distribute Vert</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. COMBINE / BOOLEAN SUB-PANEL */}
          {activePanel === 'combine' && (
            <div className="space-y-3.5">
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Select 2 or more overlapping vector paths to combine them using boolean geometry.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onCombineShapes('unite')}
                  disabled={pathElementsSelected.length < 2}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1.5 transition-all ${
                    pathElementsSelected.length >= 2
                      ? 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30'
                      : 'bg-white/5 text-neutral-600 cursor-not-allowed'
                  }`}
                >
                  <div className="w-6 h-6 rounded-lg bg-cyan-400/30 flex items-center justify-center font-bold">∪</div>
                  <span className="font-semibold text-xs">Unite (Union)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onCombineShapes('subtract')}
                  disabled={pathElementsSelected.length < 2}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1.5 transition-all ${
                    pathElementsSelected.length >= 2
                      ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30'
                      : 'bg-white/5 text-neutral-600 cursor-not-allowed'
                  }`}
                >
                  <div className="w-6 h-6 rounded-lg bg-rose-400/30 flex items-center justify-center font-bold">−</div>
                  <span className="font-semibold text-xs">Minus Front</span>
                </button>

                <button
                  type="button"
                  onClick={() => onCombineShapes('intersect')}
                  disabled={pathElementsSelected.length < 2}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1.5 transition-all ${
                    pathElementsSelected.length >= 2
                      ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30'
                      : 'bg-white/5 text-neutral-600 cursor-not-allowed'
                  }`}
                >
                  <div className="w-6 h-6 rounded-lg bg-amber-400/30 flex items-center justify-center font-bold">∩</div>
                  <span className="font-semibold text-xs">Intersect</span>
                </button>

                <button
                  type="button"
                  onClick={() => onCombineShapes('exclude')}
                  disabled={pathElementsSelected.length < 2}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1.5 transition-all ${
                    pathElementsSelected.length >= 2
                      ? 'bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30'
                      : 'bg-white/5 text-neutral-600 cursor-not-allowed'
                  }`}
                >
                  <div className="w-6 h-6 rounded-lg bg-purple-400/30 flex items-center justify-center font-bold">⊕</div>
                  <span className="font-semibold text-xs">Exclude (XOR)</span>
                </button>
              </div>

              {pathElementsSelected.length < 2 && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px]">
                  💡 Hold Shift or drag marquee to select at least 2 vector path shapes.
                </div>
              )}
            </div>
          )}

          {/* 4. STROKE SUB-PANEL */}
          {activePanel === 'stroke' && (
            <div className="space-y-3.5">
              {/* Stroke Weight */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-neutral-400 font-semibold">WEIGHT</span>
                  <span className="font-mono text-cyan-300">{strokeWidth}px</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="40"
                  step="0.5"
                  value={strokeWidth}
                  onChange={(e) => {
                    const w = parseFloat(e.target.value);
                    onStrokeWidthChange(w);
                    if (primaryElement && primaryElement.type === 'path') {
                      onUpdateElement(primaryElement.id, { strokeWidth: w });
                    }
                  }}
                  className="w-full h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Stroke Cap */}
              <div>
                <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">LINE CAP</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['butt', 'round', 'square'] as StrokeCap[]).map((cap) => (
                    <button
                      key={cap}
                      type="button"
                      onClick={() => {
                        if (primaryElement && primaryElement.type === 'path') {
                          onUpdateElement(primaryElement.id, { strokeCap: cap });
                        }
                      }}
                      className="py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 capitalize font-medium text-center"
                    >
                      {cap}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stroke Join */}
              <div>
                <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">LINE JOIN</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['miter', 'round', 'bevel'] as StrokeJoin[]).map((join) => (
                    <button
                      key={join}
                      type="button"
                      onClick={() => {
                        if (primaryElement && primaryElement.type === 'path') {
                          onUpdateElement(primaryElement.id, { strokeJoin: join });
                        }
                      }}
                      className="py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 capitalize font-medium text-center"
                    >
                      {join}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dash Array Style */}
              <div>
                <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">DASH STYLE</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: 'Solid', value: '' },
                    { label: 'Dash', value: '8 6' },
                    { label: 'Dot', value: '2 4' },
                    { label: 'Long', value: '14 6' },
                  ].map((dash) => (
                    <button
                      key={dash.label}
                      type="button"
                      onClick={() => {
                        if (primaryElement && primaryElement.type === 'path') {
                          onUpdateElement(primaryElement.id, { strokeDashArray: dash.value });
                        }
                      }}
                      className="py-1.5 px-1 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 font-medium text-center"
                    >
                      {dash.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. TRANSPARENCY SUB-PANEL */}
          {activePanel === 'transparency' && (
            <div className="space-y-3.5">
              {primaryElement ? (
                <>
                  {/* Opacity Slider */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] text-neutral-400 font-semibold">OPACITY</span>
                      <span className="font-mono text-cyan-300">{Math.round((primaryElement.opacity ?? 1.0) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={primaryElement.opacity ?? 1.0}
                      onChange={(e) => {
                        onUpdateElement(primaryElement.id, { opacity: parseFloat(e.target.value) });
                      }}
                      className="w-full h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                    />
                  </div>

                  {/* Blend Modes */}
                  <div>
                    <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">BLEND MODE</span>
                    <select
                      value={primaryElement.blendMode || 'normal'}
                      onChange={(e) => {
                        onUpdateElement(primaryElement.id, { blendMode: e.target.value as BlendMode });
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-neutral-200 outline-none focus:border-cyan-400"
                    >
                      {BLEND_MODES.map((mode) => (
                        <option key={mode.value} value={mode.value} className="bg-[#202024] text-white">
                          {mode.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <div className="py-6 text-center text-neutral-400">
                  <p>Select an element to customize its layer opacity and composite blend mode.</p>
                </div>
              )}
            </div>
          )}

          {/* 6. LAYERS SUB-PANEL */}
          {activePanel === 'layers' && (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] text-neutral-400 px-1 pb-1">
                <span>TOTAL LAYERS ({elements.length})</span>
                <span>Z-ORDER</span>
              </div>

              <div className="max-h-52 overflow-y-auto space-y-1 custom-scrollbar">
                {elements.length === 0 ? (
                  <p className="text-center text-neutral-500 py-4">No layers created yet</p>
                ) : (
                  [...elements].reverse().map((elem, idx) => {
                    const isSelected = selectedIds.includes(elem.id);
                    return (
                      <div
                        key={elem.id}
                        onClick={() => onSelectElement(elem.id)}
                        className={`flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-400/20 border border-cyan-400/40 text-white'
                            : 'bg-white/5 hover:bg-white/10 text-neutral-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="font-medium text-xs truncate">{elem.name}</span>
                        </div>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => onUpdateElement(elem.id, { isVisible: !elem.isVisible })}
                            className="p-1 rounded-lg text-neutral-400 hover:text-white"
                          >
                            {elem.isVisible ? <Eye className="w-3.5 h-3.5 text-cyan-400" /> : <EyeOff className="w-3.5 h-3.5 text-neutral-600" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateElement(elem.id, { isLocked: !elem.isLocked })}
                            className="p-1 rounded-lg text-neutral-400 hover:text-white"
                          >
                            {elem.isLocked ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5 text-neutral-600" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateElement(elem.id)}
                            className="p-1 rounded-lg text-neutral-400 hover:text-white"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteElements([elem.id])}
                            className="p-1 rounded-lg text-rose-400 hover:text-rose-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Dock Bar */}
      <div
        id="dock-bar-items"
        className={`bg-[#202024]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-1.5 flex ${
          isVertical ? 'flex-col gap-1.5' : 'flex-row gap-1'
        } items-center`}
      >
        <DockItem
          icon={<RotateCw className="w-4 h-4" />}
          label="Transform"
          isActive={activePanel === 'transform'}
          onClick={() => handleTogglePanel('transform')}
        />
        <DockItem
          icon={<AlignCenter className="w-4 h-4" />}
          label="Align"
          isActive={activePanel === 'align'}
          onClick={() => handleTogglePanel('align')}
        />
        <DockItem
          icon={<Shapes className="w-4 h-4" />}
          label="Combine"
          isActive={activePanel === 'combine'}
          onClick={() => handleTogglePanel('combine')}
        />
        <DockItem
          icon={<Spline className="w-4 h-4" />}
          label="Stroke"
          isActive={activePanel === 'stroke'}
          onClick={() => handleTogglePanel('stroke')}
        />
        <DockItem
          icon={<Blend className="w-4 h-4" />}
          label="Transparency"
          isActive={activePanel === 'transparency'}
          onClick={() => handleTogglePanel('transparency')}
        />
        <DockItem
          icon={<Layers className="w-4 h-4" />}
          label="Layers"
          isActive={activePanel === 'layers'}
          onClick={() => handleTogglePanel('layers')}
        />
      </div>
    </div>
  );
};

interface DockItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const DockItem: React.FC<DockItemProps> = ({ icon, label, isActive, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all select-none min-w-[58px] ${
        isActive
          ? 'bg-[#387BFA] text-white shadow-md font-semibold scale-105'
          : 'text-neutral-300 hover:text-white hover:bg-white/10'
      }`}
    >
      <div className="w-4 h-4">{icon}</div>
      <span className="text-[10px] mt-1 tracking-tight leading-none whitespace-nowrap">{label}</span>
    </button>
  );
};
