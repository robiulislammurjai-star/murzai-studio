import React, { useState, useRef, useEffect } from 'react';
import {
  Palette,
  Compass,
  Brush,
  Sliders,
  SlidersHorizontal,
  Shapes,
  Move,
  Layers,
  Download,
  Crop,
  ChevronsRight,
  ChevronsLeft,
  X,
  Plus,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ChevronDown,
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
} from 'lucide-react';
import {
  CanvasElement,
  VectorPathElement,
  ArtboardConfig,
  StrokeCap,
  StrokeJoin,
  BlendMode,
} from '../types';
import { calculateSingleElementBounds } from '../utils/geometry';

export type RightPanelType =
  | 'none'
  | 'color'
  | 'colorGuide'
  | 'brushes'
  | 'stroke'
  | 'properties'
  | 'pathfinder'
  | 'transform'
  | 'layers'
  | 'export'
  | 'artboards';

interface IllustratorRightDockProps {
  elements: CanvasElement[];
  selectedIds: string[];
  onSelectElement: (id: string, multi?: boolean) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>) => void;
  onDeleteElements: (ids: string[]) => void;
  onDuplicateElement: (id: string) => void;
  onReorderElement: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  onAlignElements: (
    alignment:
      | 'left'
      | 'center'
      | 'right'
      | 'top'
      | 'middle'
      | 'bottom'
      | 'distributeH'
      | 'distributeV'
  ) => void;
  onFlipH: () => void;
  onFlipV: () => void;
  onRotateDeg: (deg: number) => void;
  onCombineShapes: (op: 'unite' | 'subtract' | 'intersect' | 'exclude') => void;
  artboard: ArtboardConfig;
  onUpdateArtboard: (patch: Partial<ArtboardConfig>) => void;
  selectedColor: string;
  onColorChange: (color: string) => void;
  fillColor: string | null;
  onFillColorChange: (color: string | null) => void;
  strokeWidth: number;
  onStrokeWidthChange: (width: number) => void;
  onOpenExportModal: () => void;
  onOpenArtboardSettings: () => void;
}

export const IllustratorRightDock: React.FC<IllustratorRightDockProps> = ({
  elements,
  selectedIds,
  onSelectElement,
  onUpdateElement,
  onDeleteElements,
  onDuplicateElement,
  onReorderElement,
  onAlignElements,
  onFlipH,
  onFlipV,
  onRotateDeg,
  onCombineShapes,
  artboard,
  onUpdateArtboard,
  selectedColor,
  onColorChange,
  fillColor,
  onFillColorChange,
  strokeWidth,
  onStrokeWidthChange,
  onOpenExportModal,
  onOpenArtboardSettings,
}) => {
  const [activePanel, setActivePanel] = useState<RightPanelType>('none');
  const dockRef = useRef<HTMLDivElement>(null);

  const selectedElements = elements.filter((el) => selectedIds.includes(el.id));
  const primarySelected = selectedElements[0];

  const handleToggle = (panel: RightPanelType) => {
    setActivePanel(activePanel === panel ? 'none' : panel);
  };

  const PANELS_LIST: { id: RightPanelType; name: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'color', name: 'Color & Swatches', icon: Palette },
    { id: 'colorGuide', name: 'Color Themes', icon: Compass },
    { id: 'brushes', name: 'Brushes & Symbols', icon: Brush },
    { id: 'stroke', name: 'Stroke & Appearance', icon: Sliders },
    { id: 'properties', name: 'Properties', icon: SlidersHorizontal },
    { id: 'pathfinder', name: 'Pathfinder & Align', icon: Shapes },
    { id: 'transform', name: 'Transform', icon: Move },
    { id: 'layers', name: 'Layers', icon: Layers },
    { id: 'export', name: 'Asset Export', icon: Download },
    { id: 'artboards', name: 'Artboards', icon: Crop },
  ];

  return (
    <div
      ref={dockRef}
      id="illustrator-right-dock"
      className="fixed right-0 top-18 bottom-8 z-30 flex items-start select-none"
    >
      {/* 1. EXPANDED FLYOUT PANEL DRAWER (IF ACTIVE) */}
      {activePanel !== 'none' && (
        <div className="w-72 bg-[#24252a] border-l border-[#18191d] shadow-2xl h-full flex flex-col text-neutral-200 text-xs overflow-y-auto custom-scrollbar animate-in slide-in-from-right duration-150">
          {/* Panel Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-[#1e2026] text-neutral-300">
            <span className="font-semibold text-xs uppercase tracking-wider">
              {PANELS_LIST.find((p) => p.id === activePanel)?.name}
            </span>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              className="p-1 rounded hover:bg-white/10 text-neutral-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3 space-y-4">
            {/* COLOR & SWATCHES PANEL */}
            {activePanel === 'color' && (
              <div className="space-y-3">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Swatches</div>
                <div className="grid grid-cols-6 gap-1.5">
                  {[
                    '#387BFA',
                    '#22d3ee',
                    '#10b981',
                    '#fbbf24',
                    '#f43f5e',
                    '#8b5cf6',
                    '#ec4899',
                    '#f97316',
                    '#84cc16',
                    '#06b6d4',
                    '#6366f1',
                    '#a855f7',
                    '#000000',
                    '#333333',
                    '#666666',
                    '#999999',
                    '#cccccc',
                    '#ffffff',
                  ].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        onColorChange(c);
                        onFillColorChange(c);
                      }}
                      className="w-full h-6 rounded border border-white/20 hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>

                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Fill Color</span>
                    <input
                      type="color"
                      value={fillColor || '#ffffff'}
                      onChange={(e) => onFillColorChange(e.target.value)}
                      className="w-8 h-6 rounded cursor-pointer bg-transparent border-0"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Stroke Color</span>
                    <input
                      type="color"
                      value={selectedColor}
                      onChange={(e) => onColorChange(e.target.value)}
                      className="w-8 h-6 rounded cursor-pointer bg-transparent border-0"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STROKE PANEL */}
            {activePanel === 'stroke' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Weight:</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0.5"
                      max="64"
                      step="0.5"
                      value={strokeWidth}
                      onChange={(e) => onStrokeWidthChange(parseFloat(e.target.value) || 1)}
                      className="w-16 px-1.5 py-0.5 bg-[#18191d] border border-white/15 rounded text-white font-mono text-right"
                    />
                    <span className="text-neutral-400">pt</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-neutral-400">Cap:</span>
                  <div className="grid grid-cols-3 gap-1">
                    {['butt', 'round', 'square'].map((cap) => (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => {
                          if (primarySelected && primarySelected.type === 'path') {
                            onUpdateElement(primarySelected.id, { strokeCap: cap as StrokeCap });
                          }
                        }}
                        className="py-1 px-2 rounded bg-white/5 hover:bg-white/10 capitalize text-center"
                      >
                        {cap}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-neutral-400">Join:</span>
                  <div className="grid grid-cols-3 gap-1">
                    {['miter', 'round', 'bevel'].map((join) => (
                      <button
                        key={join}
                        type="button"
                        onClick={() => {
                          if (primarySelected && primarySelected.type === 'path') {
                            onUpdateElement(primarySelected.id, { strokeJoin: join as StrokeJoin });
                          }
                        }}
                        className="py-1 px-2 rounded bg-white/5 hover:bg-white/10 capitalize text-center"
                      >
                        {join}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PATHFINDER & ALIGN PANEL */}
            {activePanel === 'pathfinder' && (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-semibold text-neutral-400 uppercase mb-2">
                    Shape Modes (Pathfinder)
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: 'unite', label: 'Unite' },
                      { id: 'subtract', label: 'Minus Front' },
                      { id: 'intersect', label: 'Intersect' },
                      { id: 'exclude', label: 'Exclude' },
                    ].map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => onCombineShapes(op.id as any)}
                        disabled={selectedIds.length < 2}
                        className={`p-2 rounded flex flex-col items-center justify-center text-[10px] text-center ${
                          selectedIds.length >= 2
                            ? 'bg-[#387BFA]/20 hover:bg-[#387BFA] text-white border border-[#387BFA]/40'
                            : 'bg-white/5 text-neutral-500 cursor-not-allowed'
                        }`}
                      >
                        <Shapes className="w-4 h-4 mb-1" />
                        <span>{op.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10">
                  <div className="text-[11px] font-semibold text-neutral-400 uppercase mb-2">
                    Align Objects
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAlignElements('left')}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center"
                      title="Align Left"
                    >
                      <AlignLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('center')}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center"
                      title="Align Center"
                    >
                      <AlignCenter className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('right')}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center"
                      title="Align Right"
                    >
                      <AlignRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('top')}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center"
                      title="Align Top"
                    >
                      <AlignStartVertical className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('middle')}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center"
                      title="Align Middle"
                    >
                      <AlignCenterVertical className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('bottom')}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center"
                      title="Align Bottom"
                    >
                      <AlignEndVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TRANSFORM PANEL */}
            {activePanel === 'transform' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onFlipH}
                    className="p-2 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center gap-1.5"
                  >
                    <FlipHorizontal className="w-4 h-4 text-cyan-400" />
                    <span>Flip Horiz</span>
                  </button>
                  <button
                    type="button"
                    onClick={onFlipV}
                    className="p-2 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center gap-1.5"
                  >
                    <FlipVertical className="w-4 h-4 text-cyan-400" />
                    <span>Flip Vert</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onRotateDeg(90)}
                    className="p-2 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center gap-1.5"
                  >
                    <RotateCw className="w-4 h-4 text-amber-400" />
                    <span>Rotate +90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRotateDeg(-90)}
                    className="p-2 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-400" />
                    <span>Rotate -90°</span>
                  </button>
                </div>
              </div>
            )}

            {/* LAYERS PANEL */}
            {activePanel === 'layers' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-neutral-400 pb-1 border-b border-white/10">
                  <span>Layer Hierarchy ({elements.length})</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedIds.length > 0) onDeleteElements(selectedIds);
                    }}
                    disabled={selectedIds.length === 0}
                    className="text-rose-400 hover:text-rose-300 disabled:opacity-30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1 max-h-64 overflow-y-auto custom-scrollbar">
                  {elements.map((elem, idx) => {
                    const isSel = selectedIds.includes(elem.id);
                    return (
                      <div
                        key={elem.id}
                        onClick={() => onSelectElement(elem.id)}
                        className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer text-xs ${
                          isSel ? 'bg-[#387BFA] text-white font-medium' : 'hover:bg-white/5 text-neutral-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateElement(elem.id, { isVisible: !elem.isVisible });
                            }}
                            className="p-0.5"
                          >
                            {elem.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-neutral-500" />}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateElement(elem.id, { isLocked: !elem.isLocked });
                            }}
                            className="p-0.5"
                          >
                            {elem.isLocked ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3 opacity-30 hover:opacity-80" />}
                          </button>
                          <span className="truncate">{elem.name || `Object ${idx + 1}`}</span>
                        </div>
                        <span className="text-[10px] opacity-60 uppercase">{elem.type}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ARTBOARDS & EXPORT PANELS */}
            {activePanel === 'artboards' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Width:</span>
                  <span className="font-mono text-white">{artboard.width}px</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Height:</span>
                  <span className="font-mono text-white">{artboard.height}px</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenArtboardSettings}
                  className="w-full py-2 bg-[#387BFA] text-white font-medium rounded hover:bg-blue-600 transition-colors"
                >
                  Configure Artboard...
                </button>
              </div>
            )}

            {activePanel === 'export' && (
              <div className="space-y-3">
                <p className="text-neutral-400">Export high-resolution vector artwork:</p>
                <button
                  type="button"
                  onClick={onOpenExportModal}
                  className="w-full py-2 bg-emerald-600 text-white font-medium rounded hover:bg-emerald-500 transition-colors"
                >
                  Open Export Studio (SVG, PNG, PDF)...
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. MAIN VERTICAL ICON DOCK STRIP (MATCHING SCREENSHOT) */}
      <aside
        id="illustrator-right-dock-strip"
        className="w-9 bg-[#24252a] border-l border-[#18191d] flex flex-col items-center py-1 gap-1 text-neutral-400 h-full"
      >
        {/* Collapse / Expand Toggle « */}
        <button
          type="button"
          onClick={() => setActivePanel(activePanel === 'none' ? 'properties' : 'none')}
          title="Toggle Docked Panels"
          className="p-1 hover:text-white mb-1"
        >
          {activePanel !== 'none' ? <ChevronsRight className="w-3.5 h-3.5" /> : <ChevronsLeft className="w-3.5 h-3.5" />}
        </button>

        {/* 10 Illustrator Panel Icons */}
        {PANELS_LIST.map((panel) => {
          const IconComponent = panel.icon;
          const isActive = activePanel === panel.id;
          return (
            <button
              key={panel.id}
              type="button"
              onClick={() => handleToggle(panel.id)}
              title={panel.name}
              className={`w-7 h-7 flex items-center justify-center rounded transition-colors ${
                isActive
                  ? 'bg-[#387BFA] text-white'
                  : 'hover:text-white hover:bg-white/10'
              }`}
            >
              <IconComponent className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </aside>
    </div>
  );
};
