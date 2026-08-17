import React, { useState, useRef, useEffect } from 'react';
import {
  MousePointer,
  Navigation,
  Wand2,
  Spline,
  PenTool,
  Type,
  Minus,
  Square,
  Circle,
  Shapes,
  Star,
  Brush,
  Pencil,
  Eraser,
  RotateCw,
  Maximize2,
  Sliders,
  Move,
  Grid,
  Blend,
  Pipette,
  Layers,
  Sparkles,
  BarChart3,
  Crop,
  Scissors,
  Hand,
  ZoomIn,
  ArrowLeftRight,
  Ban,
  Plus,
  Trash2,
  SlidersHorizontal,
  MoreHorizontal,
  LayoutGrid,
  Link2,
  ChevronsLeft,
  ChevronsRight,
  AppWindow,
  Maximize,
  Minimize,
} from 'lucide-react';
import { ToolMode, CanvasElement } from '../types';

export interface ToolDefinition {
  id: string;
  name: string;
  type: ToolMode;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
  subtools?: {
    type: ToolMode;
    name: string;
    shortcut: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

// EXACT 28 TOOLS IN 14 ROWS × 2 COLUMNS (ADOBE ILLUSTRATOR CC LAYOUT)
export const ILLUSTRATOR_28_TOOLS: { col1: ToolDefinition; col2: ToolDefinition }[] = [
  // Row 1: Selection (V) | Direct Selection (A)
  {
    col1: {
      id: 'selection',
      name: 'Selection Tool',
      type: 'select',
      shortcut: 'V',
      icon: MousePointer,
      subtools: [
        { type: 'select', name: 'Selection Tool', shortcut: 'V', icon: MousePointer },
        { type: 'groupSelection', name: 'Group Selection Tool', shortcut: 'Shift+V', icon: Navigation },
      ],
    },
    col2: {
      id: 'directSelection',
      name: 'Direct Selection Tool',
      type: 'nodeSelect',
      shortcut: 'A',
      icon: Navigation,
      subtools: [
        { type: 'nodeSelect', name: 'Direct Selection Tool', shortcut: 'A', icon: Navigation },
        { type: 'groupSelection', name: 'Group Selection Tool', shortcut: 'Shift+V', icon: Navigation },
      ],
    },
  },
  // Row 2: Magic Wand (Y) | Lasso (Q)
  {
    col1: {
      id: 'magicWand',
      name: 'Magic Wand Tool',
      type: 'magicWand',
      shortcut: 'Y',
      icon: Wand2,
    },
    col2: {
      id: 'lasso',
      name: 'Lasso Tool',
      type: 'lasso',
      shortcut: 'Q',
      icon: Spline,
    },
  },
  // Row 3: Pen (P) | Curvature (Shift+~)
  {
    col1: {
      id: 'pen',
      name: 'Pen Tool',
      type: 'pen',
      shortcut: 'P',
      icon: PenTool,
      subtools: [
        { type: 'pen', name: 'Pen Tool', shortcut: 'P', icon: PenTool },
        { type: 'addAnchor', name: 'Add Anchor Point Tool', shortcut: '+', icon: Plus },
        { type: 'deleteAnchor', name: 'Delete Anchor Point Tool', shortcut: '-', icon: Minus },
        { type: 'anchorPoint', name: 'Anchor Point Tool', shortcut: 'Shift+C', icon: Spline },
      ],
    },
    col2: {
      id: 'curvature',
      name: 'Curvature Tool',
      type: 'curvature',
      shortcut: 'Shift+~',
      icon: Spline,
    },
  },
  // Row 4: Type (T) | Line Segment (\)
  {
    col1: {
      id: 'type',
      name: 'Type Tool',
      type: 'text',
      shortcut: 'T',
      icon: Type,
      subtools: [
        { type: 'text', name: 'Type Tool', shortcut: 'T', icon: Type },
        { type: 'areaType', name: 'Area Type Tool', shortcut: 'Alt+T', icon: Square },
        { type: 'typeOnPath', name: 'Type on a Path Tool', shortcut: 'Shift+T', icon: Link2 },
        { type: 'verticalType', name: 'Vertical Type Tool', shortcut: 'Alt+V', icon: Type },
      ],
    },
    col2: {
      id: 'line',
      name: 'Line Segment Tool',
      type: 'line',
      shortcut: '\\',
      icon: Minus,
    },
  },
  // Row 5: Rectangle (M) | Paintbrush (B)
  {
    col1: {
      id: 'rectangle',
      name: 'Rectangle Tool',
      type: 'rectangle',
      shortcut: 'M',
      icon: Square,
      subtools: [
        { type: 'rectangle', name: 'Rectangle Tool', shortcut: 'M', icon: Square },
        { type: 'roundedRectangle', name: 'Rounded Rectangle Tool', shortcut: 'Shift+M', icon: Square },
        { type: 'circle', name: 'Ellipse Tool', shortcut: 'L', icon: Circle },
        { type: 'polygon', name: 'Polygon Tool', shortcut: 'Alt+P', icon: Shapes },
        { type: 'star', name: 'Star Tool', shortcut: 'S', icon: Star },
      ],
    },
    col2: {
      id: 'brush',
      name: 'Paintbrush Tool',
      type: 'brush',
      shortcut: 'B',
      icon: Brush,
    },
  },
  // Row 6: Shaper / Pencil (N) | Eraser (Shift+E)
  {
    col1: {
      id: 'pencil',
      name: 'Pencil Tool',
      type: 'pencil',
      shortcut: 'N',
      icon: Pencil,
      subtools: [
        { type: 'shaper', name: 'Shaper Tool', shortcut: 'Shift+N', icon: Pencil },
        { type: 'pencil', name: 'Pencil Tool', shortcut: 'N', icon: Pencil },
        { type: 'smooth', name: 'Smooth Tool', shortcut: 'Shift+N', icon: Sparkles },
        { type: 'pathEraser', name: 'Path Eraser Tool', shortcut: 'Alt+E', icon: Trash2 },
      ],
    },
    col2: {
      id: 'eraser',
      name: 'Eraser Tool',
      type: 'eraser',
      shortcut: 'Shift+E',
      icon: Eraser,
      subtools: [
        { type: 'eraser', name: 'Eraser Tool', shortcut: 'Shift+E', icon: Eraser },
        { type: 'scissors', name: 'Scissors Tool', shortcut: 'C', icon: Scissors },
        { type: 'knife', name: 'Knife Tool', shortcut: 'K', icon: Scissors },
      ],
    },
  },
  // Row 7: Rotate (R) | Scale (S)
  {
    col1: {
      id: 'rotate',
      name: 'Rotate Tool',
      type: 'rotate',
      shortcut: 'R',
      icon: RotateCw,
      subtools: [
        { type: 'rotate', name: 'Rotate Tool', shortcut: 'R', icon: RotateCw },
        { type: 'reflect', name: 'Reflect Tool', shortcut: 'O', icon: Sliders },
      ],
    },
    col2: {
      id: 'scale',
      name: 'Scale Tool',
      type: 'scale',
      shortcut: 'S',
      icon: Maximize2,
      subtools: [
        { type: 'scale', name: 'Scale Tool', shortcut: 'S', icon: Maximize2 },
        { type: 'shear', name: 'Shear Tool', shortcut: 'Shift+S', icon: Sliders },
        { type: 'reshape', name: 'Reshape Tool', shortcut: 'Alt+R', icon: Link2 },
      ],
    },
  },
  // Row 8: Width (Shift+W) | Free Transform (E)
  {
    col1: {
      id: 'width',
      name: 'Width Tool',
      type: 'width',
      shortcut: 'Shift+W',
      icon: Sliders,
    },
    col2: {
      id: 'freeTransform',
      name: 'Free Transform Tool',
      type: 'freeTransform',
      shortcut: 'E',
      icon: Move,
    },
  },
  // Row 9: Shape Builder (Shift+M) | Perspective Grid (Shift+P)
  {
    col1: {
      id: 'shapeBuilder',
      name: 'Shape Builder Tool',
      type: 'shapeBuilder',
      shortcut: 'Shift+M',
      icon: Shapes,
      subtools: [
        { type: 'shapeBuilder', name: 'Shape Builder Tool', shortcut: 'Shift+M', icon: Shapes },
        { type: 'livePaint', name: 'Live Paint Bucket', shortcut: 'K', icon: Blend },
      ],
    },
    col2: {
      id: 'perspectiveGrid',
      name: 'Perspective Grid Tool',
      type: 'perspectiveGrid',
      shortcut: 'Shift+P',
      icon: Grid,
    },
  },
  // Row 10: Mesh (U) | Gradient (G)
  {
    col1: {
      id: 'mesh',
      name: 'Mesh Tool',
      type: 'mesh',
      shortcut: 'U',
      icon: LayoutGrid,
    },
    col2: {
      id: 'gradient',
      name: 'Gradient Tool',
      type: 'gradient',
      shortcut: 'G',
      icon: Blend,
    },
  },
  // Row 11: Eyedropper (I) | Blend (W)
  {
    col1: {
      id: 'eyedropper',
      name: 'Eyedropper Tool',
      type: 'eyedropper',
      shortcut: 'I',
      icon: Pipette,
      subtools: [
        { type: 'eyedropper', name: 'Eyedropper Tool', shortcut: 'I', icon: Pipette },
        { type: 'measure', name: 'Measure Tool', shortcut: 'U', icon: SlidersHorizontal },
      ],
    },
    col2: {
      id: 'blend',
      name: 'Blend Tool',
      type: 'blend',
      shortcut: 'W',
      icon: Layers,
    },
  },
  // Row 12: Symbol Sprayer (Shift+S) | Column Graph (J)
  {
    col1: {
      id: 'symbolSprayer',
      name: 'Symbol Sprayer Tool',
      type: 'symbolSprayer',
      shortcut: 'Shift+S',
      icon: Sparkles,
    },
    col2: {
      id: 'columnGraph',
      name: 'Column Graph Tool',
      type: 'columnGraph',
      shortcut: 'J',
      icon: BarChart3,
    },
  },
  // Row 13: Artboard Tool (Shift+O) | Slice Tool (Shift+K)
  {
    col1: {
      id: 'artboardTool',
      name: 'Artboard Tool',
      type: 'artboardTool',
      shortcut: 'Shift+O',
      icon: Crop,
    },
    col2: {
      id: 'slice',
      name: 'Slice Tool',
      type: 'slice',
      shortcut: 'Shift+K',
      icon: Scissors,
    },
  },
  // Row 14: Hand Tool (H) | Zoom Tool (Z)
  {
    col1: {
      id: 'hand',
      name: 'Hand Tool',
      type: 'panZoom',
      shortcut: 'H',
      icon: Hand,
    },
    col2: {
      id: 'zoom',
      name: 'Zoom Tool',
      type: 'zoom',
      shortcut: 'Z',
      icon: ZoomIn,
    },
  },
];

interface IllustratorToolbarProps {
  currentTool: ToolMode;
  onToolChange: (tool: ToolMode) => void;
  selectedColor: string;
  onColorChange: (color: string) => void;
  fillColor: string | null;
  onFillColorChange: (color: string | null) => void;
  strokeWidth: number;
  onStrokeWidthChange: (width: number) => void;
  onOpenArtboardSettings?: () => void;
}

export const IllustratorToolbar: React.FC<IllustratorToolbarProps> = ({
  currentTool,
  onToolChange,
  selectedColor,
  onColorChange,
  fillColor,
  onFillColorChange,
  strokeWidth,
  onStrokeWidthChange,
  onOpenArtboardSettings,
}) => {
  const [isDoubleColumn, setIsDoubleColumn] = useState(true);
  const [activeFlyoutToolId, setActiveFlyoutToolId] = useState<string | null>(null);
  const [isFillActive, setIsFillActive] = useState(false); // true = fill, false = stroke
  const [drawMode, setDrawMode] = useState<'normal' | 'behind' | 'inside'>('normal');
  const [screenMode, setScreenMode] = useState<'standard' | 'full'>('standard');
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Sub-tool selections per group
  const [activeSubtools, setActiveSubtools] = useState<Record<string, ToolMode>>({});

  // Close flyouts on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setActiveFlyoutToolId(null);
        setIsColorPickerOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectTool = (toolDef: ToolDefinition, specificSubtype?: ToolMode) => {
    const chosenType = specificSubtype || activeSubtools[toolDef.id] || toolDef.type;
    if (chosenType === 'artboardTool' && onOpenArtboardSettings) {
      onOpenArtboardSettings();
    }
    onToolChange(chosenType);
    if (specificSubtype) {
      setActiveSubtools((prev) => ({ ...prev, [toolDef.id]: specificSubtype }));
    }
    setActiveFlyoutToolId(null);
  };

  const handleSwapColors = () => {
    const prevFill = fillColor;
    const prevStroke = selectedColor;
    onFillColorChange(prevStroke);
    onColorChange(prevFill || '#000000');
  };

  const handleDefaultColors = () => {
    onFillColorChange('#ffffff');
    onColorChange('#000000');
  };

  const handleSetNone = () => {
    if (isFillActive) {
      onFillColorChange(null);
    } else {
      onColorChange('transparent');
    }
  };

  const handleSetGradient = () => {
    onToolChange('gradient');
  };

  const handleSetColor = () => {
    if (isFillActive && !fillColor) {
      onFillColorChange('#387BFA');
    } else if (!isFillActive && selectedColor === 'transparent') {
      onColorChange('#000000');
    }
  };

  const renderToolButton = (toolDef: ToolDefinition) => {
    const currentActiveType = activeSubtools[toolDef.id] || toolDef.type;
    const activeSub = toolDef.subtools?.find((s) => s.type === currentActiveType);
    const IconComp = activeSub ? activeSub.icon : toolDef.icon;
    const isSelected =
      currentTool === toolDef.type ||
      currentTool === currentActiveType ||
      toolDef.subtools?.some((s) => s.type === currentTool);

    return (
      <div key={toolDef.id} className="relative">
        <button
          type="button"
          onClick={() => handleSelectTool(toolDef)}
          onContextMenu={(e) => {
            e.preventDefault();
            if (toolDef.subtools && toolDef.subtools.length > 1) {
              setActiveFlyoutToolId(activeFlyoutToolId === toolDef.id ? null : toolDef.id);
            }
          }}
          title={`${activeSub ? activeSub.name : toolDef.name} (${activeSub ? activeSub.shortcut : toolDef.shortcut})`}
          className={`w-7 h-7 flex items-center justify-center rounded transition-colors relative ${
            isSelected
              ? 'bg-[#387BFA] text-white shadow-sm'
              : 'text-[#bbbcc2] hover:text-white hover:bg-[#383a44]'
          }`}
        >
          <IconComp className="w-3.5 h-3.5" />
          {toolDef.subtools && toolDef.subtools.length > 1 && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                setActiveFlyoutToolId(activeFlyoutToolId === toolDef.id ? null : toolDef.id);
              }}
              className="absolute bottom-0.5 right-0.5 w-1 h-1 border-r border-b border-current opacity-80 cursor-pointer"
            />
          )}
        </button>

        {/* Sub-tools Popover */}
        {activeFlyoutToolId === toolDef.id && toolDef.subtools && (
          <div className="absolute left-full top-0 ml-1.5 z-50 bg-[#1e2026] border border-white/20 rounded shadow-2xl p-1 flex flex-col gap-0.5 min-w-[160px] animate-in fade-in duration-100 text-xs text-neutral-200">
            <div className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-neutral-400 border-b border-white/10 mb-0.5">
              {toolDef.name}
            </div>
            {toolDef.subtools.map((sub) => {
              const SubIcon = sub.icon;
              const isSubActive = currentTool === sub.type;
              return (
                <button
                  key={sub.type}
                  type="button"
                  onClick={() => handleSelectTool(toolDef, sub.type)}
                  className={`flex items-center justify-between px-2 py-1 rounded text-xs transition-colors ${
                    isSubActive ? 'bg-[#387BFA] text-white' : 'hover:bg-white/10 text-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <SubIcon className="w-3.5 h-3.5" />
                    <span>{sub.name}</span>
                  </div>
                  <span className="text-[9px] font-mono text-neutral-400">{sub.shortcut}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      ref={toolbarRef}
      id="adobe-illustrator-left-toolbar"
      className="fixed left-2 top-18 bottom-8 z-30 flex flex-col bg-[#24252a] border border-[#18191d] rounded-md shadow-2xl p-1 select-none text-neutral-300 w-auto max-h-[calc(100vh-5.5rem)] overflow-y-auto custom-scrollbar"
      style={{ width: isDoubleColumn ? '66px' : '38px' }}
    >
      {/* 1. Header with Collapse / Expand Toggle « */}
      <div className="w-full flex items-center justify-center pb-1 border-b border-white/10 mb-1">
        <button
          type="button"
          onClick={() => setIsDoubleColumn(!isDoubleColumn)}
          title={isDoubleColumn ? 'Collapse to 1 Column' : 'Expand to 2 Columns (Adobe Illustrator Standard)'}
          className="p-0.5 text-neutral-400 hover:text-white transition-colors"
        >
          {isDoubleColumn ? <ChevronsLeft className="w-3.5 h-3.5" /> : <ChevronsRight className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* 2. Exact 28 Adobe Illustrator Tools Grid */}
      <div className={isDoubleColumn ? 'grid grid-cols-2 gap-0.5' : 'flex flex-col gap-0.5'}>
        {ILLUSTRATOR_28_TOOLS.map((row) => (
          <React.Fragment key={row.col1.id}>
            {renderToolButton(row.col1)}
            {renderToolButton(row.col2)}
          </React.Fragment>
        ))}
      </div>

      {/* 3. Adobe Illustrator Color & Swatch Controller */}
      <div className="w-full flex flex-col items-center pt-2 mt-1 border-t border-white/10">
        {/* Overlapping Fill & Stroke Box */}
        <div className="relative w-10 h-10 flex items-center justify-center my-1">
          {/* Swap Fill/Stroke Curved Arrow (Top Right) */}
          <button
            type="button"
            onClick={handleSwapColors}
            title="Swap Fill and Stroke (Shift+X)"
            className="absolute -top-1 -right-1 p-0.5 text-neutral-400 hover:text-white z-20"
          >
            <ArrowLeftRight className="w-2.5 h-2.5" />
          </button>

          {/* Default Colors Icon [White fill / Black stroke] (Bottom Left) */}
          <button
            type="button"
            onClick={handleDefaultColors}
            title="Default Fill and Stroke (D)"
            className="absolute -bottom-1 -left-1 w-3 h-3 bg-white border border-black z-20 shadow flex items-center justify-center"
          >
            <div className="w-1.5 h-1.5 bg-black" />
          </button>

          {/* Fill Swatch (Top Left Square) */}
          <div
            onClick={() => {
              setIsFillActive(true);
              setIsColorPickerOpen(true);
            }}
            title={`Fill: ${fillColor || 'None'} (Click to activate/choose)`}
            className={`absolute top-0 left-0 w-6 h-6 rounded-sm cursor-pointer transition-all ${
              isFillActive
                ? 'z-20 border-2 border-white shadow-md scale-105 ring-1 ring-[#387BFA]'
                : 'z-10 border border-neutral-600 opacity-90 hover:opacity-100'
            }`}
            style={{
              backgroundColor: fillColor || '#ffffff',
              backgroundImage: !fillColor
                ? 'linear-gradient(45deg, #ef4444 25%, transparent 25%, transparent 75%, #ef4444 75%)'
                : undefined,
            }}
          />

          {/* Stroke Swatch (Bottom Right Hollow Square) */}
          <div
            onClick={() => {
              setIsFillActive(false);
              setIsColorPickerOpen(true);
            }}
            title={`Stroke: ${selectedColor} (Click to activate/choose)`}
            className={`absolute bottom-0 right-0 w-6 h-6 rounded-sm cursor-pointer transition-all ${
              !isFillActive
                ? 'z-20 border-2 border-white shadow-md scale-105 ring-1 ring-[#387BFA]'
                : 'z-10 border border-neutral-600 opacity-90 hover:opacity-100'
            }`}
            style={{
              backgroundColor: selectedColor,
              boxShadow: 'inset 0 0 0 2px rgba(0,0,0,0.6)',
            }}
          />
        </div>

        {/* Swatch Mode Buttons: Color (<), Gradient (▦), None (/) */}
        <div className="flex items-center justify-center gap-1 mt-1">
          <button
            type="button"
            onClick={handleSetColor}
            title="Color (<)"
            className="w-4 h-4 rounded bg-[#387BFA] border border-white/20 hover:scale-105"
          />
          <button
            type="button"
            onClick={handleSetGradient}
            title="Gradient (>)"
            className="w-4 h-4 rounded border border-white/20 hover:scale-105 bg-gradient-to-r from-white to-black"
          />
          <button
            type="button"
            onClick={handleSetNone}
            title="None (/)"
            className="w-4 h-4 rounded bg-neutral-900 border border-white/20 flex items-center justify-center hover:scale-105 text-rose-500"
          >
            <Ban className="w-3 h-3" />
          </button>
        </div>

        {/* Draw Mode Switchers (Normal, Behind, Inside) */}
        <div className="flex items-center justify-center gap-1 mt-2 pt-1 border-t border-white/10 w-full">
          <button
            type="button"
            onClick={() => setDrawMode('normal')}
            title="Draw Normal (Shift+D)"
            className={`p-1 rounded ${drawMode === 'normal' ? 'bg-[#387BFA] text-white' : 'text-neutral-400 hover:text-white'}`}
          >
            <Square className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setDrawMode('behind')}
            title="Draw Behind (Shift+D)"
            className={`p-1 rounded ${drawMode === 'behind' ? 'bg-[#387BFA] text-white' : 'text-neutral-400 hover:text-white'}`}
          >
            <Layers className="w-3 h-3" />
          </button>
        </div>

        {/* Change Screen Mode & Toolbar Editor (...) */}
        <div className="flex items-center justify-between w-full mt-2 pt-1 border-t border-white/10 text-neutral-400">
          <button
            type="button"
            onClick={() => setScreenMode(screenMode === 'standard' ? 'full' : 'standard')}
            title="Change Screen Mode (F)"
            className="p-1 hover:text-white"
          >
            <AppWindow className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onOpenArtboardSettings?.()}
            title="Edit Toolbar & Tools (...)"
            className="p-1 hover:text-white"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Color Palette Flyout */}
      {isColorPickerOpen && (
        <div className="absolute left-full bottom-4 ml-2 z-50 bg-[#1e2026] border border-white/20 rounded-lg shadow-2xl p-2.5 w-48 text-xs text-neutral-200 animate-in fade-in duration-100">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-2 font-medium">
            <span>{isFillActive ? 'Fill Color' : 'Stroke Color'}</span>
            <span className="font-mono text-[10px] text-neutral-400">
              {isFillActive ? fillColor || 'None' : selectedColor}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 mb-2">
            {[
              '#387BFA',
              '#22d3ee',
              '#10b981',
              '#fbbf24',
              '#f43f5e',
              '#8b5cf6',
              '#000000',
              '#ffffff',
            ].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  if (isFillActive) onFillColorChange(c);
                  else onColorChange(c);
                }}
                className="w-full h-6 rounded border border-white/20 hover:scale-110 transition-transform"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <input
            type="color"
            value={isFillActive ? fillColor || '#ffffff' : selectedColor}
            onChange={(e) => {
              if (isFillActive) onFillColorChange(e.target.value);
              else onColorChange(e.target.value);
            }}
            className="w-full h-7 rounded cursor-pointer bg-transparent border-0"
          />
        </div>
      )}
    </aside>
  );
};
