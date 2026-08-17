import React, { useState, useRef, useEffect } from 'react';
import {
  MousePointer,
  Crosshair,
  Navigation,
  Trash2,
  PenTool,
  Pencil,
  Brush,
  Link as LinkIcon,
  Square,
  Circle,
  Star,
  Type,
  Eraser,
  Pipette,
  Image as ImageIcon,
  Hand,
  ArrowLeftRight,
  Sliders,
  RotateCw,
  RotateCcw,
  AlignCenter,
  AlignLeft,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  FlipHorizontal,
  FlipVertical,
  Shapes,
  Spline,
  Blend,
  Layers,
  X,
  Plus,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  SlidersHorizontal,
  ZoomIn,
  Ban,
  Minus,
  Sparkles,
  Maximize2,
  Scissors,
} from 'lucide-react';
import {
  ToolMode,
  CanvasElement,
  VectorPathElement,
  ArtboardConfig,
  BottomPanel,
  BlendMode,
  ToolSettingsConfig,
} from '../types';
import { calculateSingleElementBounds } from '../utils/geometry';

export interface SubToolItem {
  type: ToolMode;
  title: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface ToolGroupDefinition {
  id: string;
  name: string;
  tools: SubToolItem[];
}

export const ILLUSTRATOR_TOOL_GROUPS: ToolGroupDefinition[] = [
  // 1. Selection Group
  {
    id: 'selection',
    name: 'Selection Tools',
    tools: [
      { type: 'select', title: 'Selection Tool', shortcut: 'V', icon: MousePointer },
      { type: 'groupSelection', title: 'Group Selection Tool', shortcut: 'Shift+V', icon: Crosshair },
    ],
  },
  // 2. Direct Selection Group
  {
    id: 'directSelection',
    name: 'Direct Selection & Lasso',
    tools: [
      { type: 'nodeSelect', title: 'Direct Selection Tool', shortcut: 'A', icon: Navigation },
      { type: 'lasso', title: 'Lasso Tool', shortcut: 'Q', icon: Spline },
      { type: 'magicWand', title: 'Magic Wand Tool', shortcut: 'Y', icon: Sparkles },
    ],
  },
  // 3. Pen Tool Group
  {
    id: 'pen',
    name: 'Pen & Anchor Points',
    tools: [
      { type: 'pen', title: 'Pen Tool', shortcut: 'P', icon: PenTool },
      { type: 'addAnchor', title: 'Add Anchor Point Tool', shortcut: '+', icon: Plus },
      { type: 'deleteAnchor', title: 'Delete Anchor Point Tool', shortcut: '-', icon: Minus },
      { type: 'anchorPoint', title: 'Anchor Point Tool', shortcut: 'Shift+C', icon: Spline },
    ],
  },
  // 4. Type Tool Group
  {
    id: 'type',
    name: 'Type Tools',
    tools: [
      { type: 'text', title: 'Type Tool', shortcut: 'T', icon: Type },
      { type: 'areaType', title: 'Area Type Tool', shortcut: 'Alt+T', icon: Square },
      { type: 'typeOnPath', title: 'Type on a Path Tool', shortcut: 'Shift+T', icon: LinkIcon },
      { type: 'verticalType', title: 'Vertical Type Tool', shortcut: 'Alt+V', icon: FlipVertical },
    ],
  },
  // 5. Shape Tool Group
  {
    id: 'shapes',
    name: 'Geometric Shapes & Lines',
    tools: [
      { type: 'rectangle', title: 'Rectangle Tool', shortcut: 'M', icon: Square },
      { type: 'roundedRectangle', title: 'Rounded Rectangle Tool', shortcut: 'Shift+M', icon: Square },
      { type: 'circle', title: 'Ellipse Tool', shortcut: 'L', icon: Circle },
      { type: 'polygon', title: 'Polygon Tool', shortcut: 'Alt+P', icon: Shapes },
      { type: 'star', title: 'Star Tool', shortcut: 'S', icon: Star },
      { type: 'line', title: 'Line Segment Tool', shortcut: '\\', icon: Minus },
    ],
  },
  // 6. Brush & Pencil Group
  {
    id: 'brush',
    name: 'Painting & Freehand',
    tools: [
      { type: 'brush', title: 'Paintbrush Tool', shortcut: 'B', icon: Brush },
      { type: 'pencil', title: 'Pencil Tool', shortcut: 'N', icon: Pencil },
      { type: 'smooth', title: 'Smooth Tool', shortcut: 'Shift+N', icon: Sparkles },
      { type: 'pathEraser', title: 'Path Eraser Tool', shortcut: 'Alt+E', icon: Trash2 },
    ],
  },
  // 7. Rotate & Reflect Group
  {
    id: 'rotate',
    name: 'Rotate & Reflect',
    tools: [
      { type: 'rotate', title: 'Rotate Tool', shortcut: 'R', icon: RotateCw },
      { type: 'reflect', title: 'Reflect Tool', shortcut: 'O', icon: FlipHorizontal },
    ],
  },
  // 8. Scale & Transform Group
  {
    id: 'scale',
    name: 'Scale & Reshape',
    tools: [
      { type: 'scale', title: 'Scale Tool', shortcut: 'S', icon: Maximize2 },
      { type: 'shear', title: 'Shear Tool', shortcut: 'Shift+S', icon: Sliders },
      { type: 'reshape', title: 'Reshape Tool', shortcut: 'Alt+R', icon: LinkIcon },
    ],
  },
  // 9. Eraser & Cut Group
  {
    id: 'eraser',
    name: 'Eraser & Scissors',
    tools: [
      { type: 'eraser', title: 'Eraser Tool', shortcut: 'Shift+E', icon: Eraser },
      { type: 'scissors', title: 'Scissors Tool', shortcut: 'C', icon: Scissors },
      { type: 'knife', title: 'Knife Tool', shortcut: 'K', icon: Scissors },
    ],
  },
  // 10. Shape Builder Group
  {
    id: 'shapeBuilder',
    name: 'Shape Builder & Paint',
    tools: [
      { type: 'shapeBuilder', title: 'Shape Builder Tool', shortcut: 'Shift+M', icon: Shapes },
      { type: 'livePaint', title: 'Live Paint Bucket', shortcut: 'K', icon: Blend },
    ],
  },
  // 11. Gradient & Eyedropper Group
  {
    id: 'color',
    name: 'Color & Measure',
    tools: [
      { type: 'gradient', title: 'Gradient Tool', shortcut: 'G', icon: Blend },
      { type: 'eyedropper', title: 'Eyedropper Tool', shortcut: 'I', icon: Pipette },
      { type: 'measure', title: 'Measure Tool', shortcut: 'U', icon: SlidersHorizontal },
    ],
  },
  // 12. Navigation Group
  {
    id: 'navigation',
    name: 'Navigation & Zoom',
    tools: [
      { type: 'panZoom', title: 'Hand Tool', shortcut: 'H', icon: Hand },
      { type: 'zoom', title: 'Zoom Tool', shortcut: 'Z', icon: ZoomIn },
    ],
  },
];

interface UnifiedLeftToolbarProps {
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

  // Studio action drawer controls
  activePanel: BottomPanel;
  onSelectPanel: (panel: BottomPanel) => void;
  elements: CanvasElement[];
  selectedIds: string[];
  onSelectElement: (id: string, multi?: boolean) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>) => void;
  onUpdateSelectedElements?: (patch: Partial<CanvasElement>) => void;
  onDeleteElements: (ids: string[]) => void;
  onDuplicateElement: (id: string) => void;
  onReorderElement: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  onAlignElements: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom' | 'distributeH' | 'distributeV') => void;
  onFlipH: () => void;
  onFlipV: () => void;
  onRotateDeg: (deg: number) => void;
  onCombineShapes: (op: 'unite' | 'subtract' | 'intersect' | 'exclude') => void;
  artboard: ArtboardConfig;
  toolSettings?: ToolSettingsConfig;
  onUpdateToolSettings?: (patch: Partial<ToolSettingsConfig>) => void;
}

const COLOR_PRESETS = [
  '#387BFA', // Studio Blue
  '#22d3ee', // Cyan
  '#10b981', // Emerald
  '#fbbf24', // Amber
  '#f43f5e', // Rose
  '#8b5cf6', // Violet
  '#000000', // Black
  '#ffffff', // White
];

const BLEND_MODES: { label: string; value: BlendMode }[] = [
  { label: 'Normal', value: 'normal' },
  { label: 'Multiply', value: 'multiply' },
  { label: 'Screen', value: 'screen' },
  { label: 'Overlay', value: 'overlay' },
  { label: 'Darken', value: 'darken' },
  { label: 'Lighten', value: 'lighten' },
  { label: 'Color Dodge', value: 'color-dodge' },
  { label: 'Difference', value: 'difference' },
  { label: 'Exclusion', value: 'exclusion' },
];

export const UnifiedLeftToolbar: React.FC<UnifiedLeftToolbarProps> = ({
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
  activePanel,
  onSelectPanel,
  elements,
  selectedIds,
  onSelectElement,
  onUpdateElement,
  onUpdateSelectedElements,
  onDeleteElements,
  onDuplicateElement,
  onReorderElement,
  onAlignElements,
  onFlipH,
  onFlipV,
  onRotateDeg,
  onCombineShapes,
  artboard,
  toolSettings,
  onUpdateToolSettings,
}) => {
  const [activeFlyoutGroupId, setActiveFlyoutGroupId] = useState<string | null>(null);
  const [selectedSubTools, setSelectedSubTools] = useState<Record<string, ToolMode>>({
    selection: 'select',
    directSelection: 'nodeSelect',
    pen: 'pen',
    type: 'text',
    shapes: 'rectangle',
    brush: 'brush',
    rotate: 'rotate',
    scale: 'scale',
    eraser: 'eraser',
    shapeBuilder: 'shapeBuilder',
    color: 'gradient',
    navigation: 'panZoom',
  });
  const [alignTarget, setAlignTarget] = useState<'selection' | 'artboard'>('selection');
  const [isDoubleColumn, setIsDoubleColumn] = useState<boolean>(true);
  const [isFillActive, setIsFillActive] = useState<boolean>(true);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Close flyout on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setActiveFlyoutGroupId(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update selected sub-tool map when currentTool changes
  useEffect(() => {
    for (const group of ILLUSTRATOR_TOOL_GROUPS) {
      const match = group.tools.find((t) => t.type === currentTool);
      if (match) {
        setSelectedSubTools((prev) => ({ ...prev, [group.id]: match.type }));
        break;
      }
    }
  }, [currentTool]);

  const safeElements = Array.isArray(elements) ? elements : [];
  const safeSelectedIds = Array.isArray(selectedIds) ? selectedIds : [];
  const selectedElements = safeElements.filter((e) => e && safeSelectedIds.includes(e.id));
  const primaryElement = selectedElements[0] || null;
  const primaryBounds = primaryElement ? calculateSingleElementBounds(primaryElement) : null;
  const pathElementsSelected = selectedElements.filter((e): e is VectorPathElement => e && e.type === 'path');

  const handleSwapStrokeFill = () => {
    const prevStroke = selectedColor;
    const prevFill = fillColor;
    onColorChange(prevFill || '#000000');
    onFillColorChange(prevStroke);
  };

  const handleSetDefaultColors = () => {
    onColorChange('#000000');
    onFillColorChange('#ffffff');
    onStrokeWidthChange(2);
  };

  const handleSetNoneColor = () => {
    if (isFillActive) {
      onFillColorChange(null);
    } else {
      onColorChange('transparent');
    }
  };

  const handleTogglePanel = (panel: BottomPanel) => {
    onSelectPanel(activePanel === panel ? 'none' : panel);
    setActiveFlyoutGroupId(null);
  };

  const handleSelectTool = (group: ToolGroupDefinition, tool: SubToolItem) => {
    setSelectedSubTools((prev) => ({ ...prev, [group.id]: tool.type }));
    onToolChange(tool.type);
    setActiveFlyoutGroupId(null);
  };

  const handleToolPointerDown = (group: ToolGroupDefinition) => {
    longPressTimerRef.current = setTimeout(() => {
      setActiveFlyoutGroupId(group.id);
    }, 280);
  };

  const handleToolPointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  return (
    <div
      ref={toolbarRef}
      id="unified-left-studio-toolbar"
      className="fixed left-3 top-22 bottom-3 z-40 flex flex-row items-start gap-2 select-none pointer-events-none"
    >
      {/* 1. Main Vertical Tools Spine (All Tools Grouped on Left) */}
      <aside
        className={`pointer-events-auto transition-all duration-200 ${
          isDoubleColumn ? 'w-24' : 'w-14'
        } bg-[#1a1b20]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)] p-1.5 flex flex-col items-center gap-1 max-h-[calc(100vh-6.2rem)] overflow-y-auto custom-scrollbar`}
        aria-label="Vector Studio Left Toolbar"
      >
        {/* Double-Column / Single-Column Toggle Header */}
        <div className="w-full flex items-center justify-between pb-1 px-1 border-b border-white/10 mb-0.5">
          <button
            type="button"
            onClick={() => setIsDoubleColumn(!isDoubleColumn)}
            title={isDoubleColumn ? 'Collapse to Single Column' : 'Expand to Double Column (Illustrator)'}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors mx-auto flex items-center justify-center"
          >
            {isDoubleColumn ? <ChevronsLeft className="w-3.5 h-3.5" /> : <ChevronsRight className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* SECTION 1: 12 ADOBE ILLUSTRATOR TOOL GROUPS */}
        <div className={`w-full ${isDoubleColumn ? 'grid grid-cols-2 gap-1' : 'flex flex-col gap-1'} pb-1.5 border-b border-white/10`}>
          {ILLUSTRATOR_TOOL_GROUPS.map((group) => {
            const activeToolTypeInGroup = selectedSubTools[group.id] || group.tools[0].type;
            const currentSubTool = group.tools.find((t) => t.type === activeToolTypeInGroup) || group.tools[0];
            const isGroupActive = group.tools.some((t) => t.type === currentTool);
            const IconComponent = currentSubTool.icon;

            return (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  onPointerDown={() => handleToolPointerDown(group)}
                  onPointerUp={handleToolPointerUp}
                  onPointerLeave={handleToolPointerUp}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setActiveFlyoutGroupId(activeFlyoutGroupId === group.id ? null : group.id);
                  }}
                  onClick={() => {
                    handleSelectTool(group, currentSubTool);
                  }}
                  title={`${currentSubTool.title} (${currentSubTool.shortcut}) - Hold or right click for sub-tools`}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all relative ${
                    isGroupActive
                      ? 'bg-[#387BFA] text-white shadow-md'
                      : 'text-neutral-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="text-[7.5px] font-bold mt-0.5 leading-none font-mono">
                    {currentSubTool.shortcut.replace('Shift+', '⇧').replace('Alt+', '⌥')}
                  </span>

                  {/* Flyout Sub-Tool Indicator Triangle */}
                  {group.tools.length > 1 && (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveFlyoutGroupId(activeFlyoutGroupId === group.id ? null : group.id);
                      }}
                      className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 border-r-2 border-b-2 border-current rotate-0 opacity-70 hover:opacity-100 cursor-pointer"
                    />
                  )}
                </button>

                {/* Sub-tools Flyout Popover */}
                {activeFlyoutGroupId === group.id && (
                  <div
                    className="absolute left-full top-0 ml-2 z-50 bg-[#1e1e24]/98 backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl p-1.5 flex flex-col gap-1 min-w-[170px] animate-in fade-in slide-in-from-left-2 duration-150"
                  >
                    <div className="px-2 py-1 border-b border-white/10 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      {group.name}
                    </div>
                    {group.tools.map((sub) => {
                      const SubIcon = sub.icon;
                      const isSubActive = currentTool === sub.type;
                      return (
                        <button
                          key={sub.type}
                          type="button"
                          onClick={() => handleSelectTool(group, sub)}
                          className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors ${
                            isSubActive
                              ? 'bg-[#387BFA] text-white font-medium'
                              : 'text-neutral-200 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <SubIcon className="w-3.5 h-3.5" />
                            <span className="truncate text-left">{sub.title}</span>
                          </div>
                          {sub.shortcut && (
                            <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-black/40 text-neutral-400">
                              {sub.shortcut}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* SECTION 2: ADOBE ILLUSTRATOR COLOR & SWATCH STATION */}
        <div className="w-full flex flex-col items-center gap-2 py-2 border-b border-white/10">
          {/* Overlapping Fill & Stroke Box with Focus Highlight */}
          <div className="relative w-12 h-12 flex items-center justify-center my-0.5">
            {/* Swap Button (Top Right) */}
            <button
              type="button"
              onClick={handleSwapStrokeFill}
              title="Swap Fill and Stroke (Shift+X / X)"
              className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-black/80 hover:bg-black text-neutral-300 hover:text-white z-30 transition-transform active:scale-90"
            >
              <ArrowLeftRight className="w-3 h-3" />
            </button>

            {/* Default Colors Button (Bottom Left) */}
            <button
              type="button"
              onClick={handleSetDefaultColors}
              title="Default Fill and Stroke [White / Black] (D)"
              className="absolute -bottom-1 -left-1 w-3.5 h-3.5 bg-white border border-black rounded-sm z-30 shadow-sm flex items-center justify-center transition-transform active:scale-90"
            >
              <div className="w-1.5 h-1.5 border border-black bg-black" />
            </button>

            {/* Fill Swatch (Square) */}
            <div
              onClick={() => {
                setIsFillActive(true);
                setActiveFlyoutGroupId(activeFlyoutGroupId === 'color_picker_drawer' && isFillActive ? null : 'color_picker_drawer');
              }}
              title={`Fill: ${fillColor || 'None'} (Click to activate / edit)`}
              className={`absolute top-0 left-0 w-7 h-7 rounded-md cursor-pointer transition-all duration-150 ${
                isFillActive
                  ? 'z-20 ring-2 ring-[#387BFA] shadow-lg scale-105 border-2 border-white'
                  : 'z-10 border border-white/40 opacity-85 hover:opacity-100'
              }`}
              style={{
                backgroundColor: fillColor || 'transparent',
                backgroundImage: !fillColor
                  ? 'linear-gradient(45deg, #ef4444 25%, transparent 25%, transparent 75%, #ef4444 75%)'
                  : undefined,
              }}
            />

            {/* Stroke Swatch (Hollow Border Square) */}
            <div
              onClick={() => {
                setIsFillActive(false);
                setActiveFlyoutGroupId(activeFlyoutGroupId === 'color_picker_drawer' && !isFillActive ? null : 'color_picker_drawer');
              }}
              title={`Stroke: ${selectedColor} (Click to activate / edit)`}
              className={`absolute bottom-0 right-0 w-7 h-7 rounded-md cursor-pointer transition-all duration-150 ${
                !isFillActive
                  ? 'z-20 ring-2 ring-[#387BFA] shadow-lg scale-105 border-2 border-white'
                  : 'z-10 border border-white/40 opacity-85 hover:opacity-100'
              }`}
              style={{
                backgroundColor: selectedColor,
                boxShadow: 'inset 0 0 0 3px rgba(0,0,0,0.5)',
              }}
            />
          </div>

          {/* Quick None Button & Active Indicator */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleSetNoneColor}
              title="Set Active Channel to None (/)"
              className="p-1 rounded bg-black/40 hover:bg-black/70 text-rose-400 hover:text-rose-300 border border-white/10 flex items-center justify-center transition-all"
            >
              <Ban className="w-3 h-3" />
            </button>
            <span className="text-[9px] font-mono text-neutral-300 font-bold px-1 py-0.5 rounded bg-white/5">
              {isFillActive ? 'FILL' : 'STRK'}
            </span>
          </div>

          {/* Quick Stroke Width Indicator */}
          <div className="flex flex-col items-center w-full px-1">
            <div className="flex items-center justify-between w-full text-[9px] font-mono text-neutral-400 font-bold">
              <span>W:</span>
              <span className="text-white">{strokeWidth}px</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="24"
              step="0.5"
              value={strokeWidth}
              onChange={(e) => onStrokeWidthChange(parseFloat(e.target.value))}
              title={`Stroke Width: ${strokeWidth}px`}
              className="w-full h-1 accent-[#387BFA] cursor-pointer mt-1"
            />
          </div>
        </div>

        {/* SECTION 3: STUDIO ACTION DRAWERS */}
        <div className={`w-full ${isDoubleColumn ? 'grid grid-cols-2 gap-1' : 'flex flex-col gap-1'} pt-1.5`}>
          {/* Transform Drawer */}
          <button
            type="button"
            onClick={() => handleTogglePanel('transform')}
            title="Transform & Rotate Panel"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all ${
              activePanel === 'transform'
                ? 'bg-[#387BFA] text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <RotateCw className="w-4 h-4" />
            <span className="text-[7px] tracking-tighter mt-0.5 uppercase">T-Form</span>
          </button>

          {/* Align Drawer */}
          <button
            type="button"
            onClick={() => handleTogglePanel('align')}
            title="Align & Distribute Panel"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all ${
              activePanel === 'align'
                ? 'bg-[#387BFA] text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <AlignCenter className="w-4 h-4" />
            <span className="text-[7px] tracking-tighter mt-0.5 uppercase">Align</span>
          </button>

          {/* Combine / Boolean Drawer */}
          <button
            type="button"
            onClick={() => handleTogglePanel('combine')}
            title="Pathfinder & Boolean Operations (Unite, Subtract, Intersect, Exclude)"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all ${
              activePanel === 'combine'
                ? 'bg-[#387BFA] text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Shapes className="w-4 h-4" />
            <span className="text-[7px] tracking-tighter mt-0.5 uppercase">Pathf</span>
          </button>

          {/* Stroke Drawer */}
          <button
            type="button"
            onClick={() => handleTogglePanel('stroke')}
            title="Stroke Caps, Joins & Dashes"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all ${
              activePanel === 'stroke'
                ? 'bg-[#387BFA] text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Spline className="w-4 h-4" />
            <span className="text-[7px] tracking-tighter mt-0.5 uppercase">Stroke</span>
          </button>

          {/* Transparency Drawer */}
          <button
            type="button"
            onClick={() => handleTogglePanel('transparency')}
            title="Transparency & Blend Modes"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all ${
              activePanel === 'transparency'
                ? 'bg-[#387BFA] text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Blend className="w-4 h-4" />
            <span className="text-[7px] tracking-tighter mt-0.5 uppercase">Blend</span>
          </button>

          {/* Layers Drawer */}
          <button
            type="button"
            onClick={() => handleTogglePanel('layers')}
            title="Layers & Stacking Order"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all ${
              activePanel === 'layers'
                ? 'bg-[#387BFA] text-white shadow-md'
                : 'text-neutral-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="text-[7px] tracking-tighter mt-0.5 uppercase">Layers</span>
          </button>

          {/* Place Image Tool */}
          <button
            type="button"
            onClick={onPlaceImage}
            title="Place Image Asset (Shift+I)"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all text-neutral-300 hover:text-white hover:bg-white/10"
          >
            <ImageIcon className="w-4 h-4" />
            <span className="text-[7px] tracking-tighter mt-0.5 uppercase">Place</span>
          </button>

          {/* Advanced Tool Configuration Settings */}
          {onOpenToolSettings && (
            <button
              type="button"
              onClick={onOpenToolSettings}
              title="Tool Precision & Smoothing Settings"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex flex-col items-center justify-center transition-all text-neutral-400 hover:text-white hover:bg-white/10"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-[7px] tracking-tighter mt-0.5 uppercase">Config</span>
            </button>
          )}
        </div>
      </aside>

      {/* 2. Slide-out Subpanel Drawers (Opens cleanly to the right of the Left Toolbar) */}
      {activeFlyoutGroupId === 'color_picker_drawer' && (
        <div className="pointer-events-auto bg-[#1e1e24]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-3 text-white text-xs w-64 animate-in fade-in slide-in-from-left-2 duration-150">
          <div className="flex items-center justify-between pb-1.5 mb-2.5 border-b border-white/10">
            <span className="font-semibold text-xs text-white uppercase tracking-wider">Color & Palette</span>
            <button
              onClick={() => setActiveFlyoutGroupId(null)}
              className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Stroke Selector */}
          <div className="mb-3">
            <span className="text-[10px] text-neutral-400 font-semibold mb-1 block">STROKE COLOR</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={selectedColor.startsWith('#') ? selectedColor : '#387BFA'}
                onChange={(e) => onColorChange(e.target.value)}
                className="w-8 h-8 rounded-lg border border-white/20 cursor-pointer bg-transparent"
              />
              <span className="font-mono text-xs text-neutral-300 font-semibold">{selectedColor}</span>
            </div>
          </div>

          {/* Fill Selector */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-neutral-400 font-semibold">FILL COLOR</span>
              <button
                type="button"
                onClick={() => onFillColorChange(fillColor ? null : selectedColor)}
                className="text-[10px] text-cyan-400 hover:underline"
              >
                {fillColor ? 'Disable Fill' : 'Enable Fill'}
              </button>
            </div>
            {fillColor ? (
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={fillColor.startsWith('#') ? fillColor : '#387BFA'}
                  onChange={(e) => onFillColorChange(e.target.value)}
                  className="w-8 h-8 rounded-lg border border-white/20 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-xs text-neutral-300 font-semibold">{fillColor}</span>
              </div>
            ) : (
              <div className="text-[11px] text-neutral-400 italic">No fill (transparent)</div>
            )}
          </div>

          {/* Quick Palette Chips */}
          <div>
            <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">PRESETS</span>
            <div className="grid grid-cols-4 gap-1.5">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    onColorChange(color);
                    if (fillColor) onFillColorChange(color);
                  }}
                  className="h-6 rounded-lg border border-white/20 transition-transform hover:scale-105"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action Drawers */}
      {activePanel !== 'none' && (
        <div
          id="left-dock-subpanel"
          className="pointer-events-auto bg-[#1e1e24]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 text-neutral-200 text-xs w-80 max-w-[90vw] animate-in fade-in slide-in-from-left-3 duration-150 select-none max-h-[calc(100vh-5.5rem)] overflow-y-auto custom-scrollbar"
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
              onClick={() => onSelectPanel('none')}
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
                    const val = parseFloat(e.target.value);
                    onStrokeWidthChange(val);
                    if (primaryElement && primaryElement.type === 'path') {
                      onUpdateElement(primaryElement.id, { strokeWidth: val });
                    }
                  }}
                  className="w-full h-1.5 accent-cyan-400 bg-white/10 rounded-lg cursor-pointer"
                />
              </div>

              {/* Stroke Cap */}
              {primaryElement && primaryElement.type === 'path' && (
                <div>
                  <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">CAP STYLE</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['round', 'butt', 'square'] as const).map((cap) => (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => onUpdateElement(primaryElement.id, { strokeCap: cap })}
                        className={`p-2 rounded-xl text-center capitalize font-medium ${
                          (primaryElement.strokeCap || 'round') === cap
                            ? 'bg-[#387BFA] text-white'
                            : 'bg-white/5 hover:bg-white/10 text-neutral-300'
                        }`}
                      >
                        {cap}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stroke Join */}
              {primaryElement && primaryElement.type === 'path' && (
                <div>
                  <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">CORNER JOIN</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['round', 'miter', 'bevel'] as const).map((join) => (
                      <button
                        key={join}
                        type="button"
                        onClick={() => onUpdateElement(primaryElement.id, { strokeJoin: join })}
                        className={`p-2 rounded-xl text-center capitalize font-medium ${
                          (primaryElement.strokeJoin || 'round') === join
                            ? 'bg-[#387BFA] text-white'
                            : 'bg-white/5 hover:bg-white/10 text-neutral-300'
                        }`}
                      >
                        {join}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. TRANSPARENCY SUB-PANEL */}
          {activePanel === 'transparency' && (
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-neutral-400 font-semibold">OPACITY</span>
                  <span className="font-mono text-cyan-300">
                    {Math.round((primaryElement ? primaryElement.opacity : 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={primaryElement ? primaryElement.opacity : 1}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (primaryElement) {
                      onUpdateElement(primaryElement.id, { opacity: val });
                    }
                  }}
                  className="w-full h-1.5 accent-cyan-400 bg-white/10 rounded-lg cursor-pointer"
                />
              </div>

              {primaryElement && (
                <div>
                  <span className="text-[10px] text-neutral-400 font-semibold mb-1.5 block">BLEND MODE</span>
                  <select
                    value={primaryElement.blendMode || 'normal'}
                    onChange={(e) =>
                      onUpdateElement(primaryElement.id, {
                        blendMode: e.target.value as BlendMode,
                      })
                    }
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-neutral-200 outline-none focus:border-cyan-400 text-xs"
                  >
                    {BLEND_MODES.map((b) => (
                      <option key={b.value} value={b.value} className="bg-[#1e1e24] text-white">
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* 6. LAYERS SUB-PANEL */}
          {activePanel === 'layers' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1 text-[11px] text-neutral-400 font-medium">
                <span>{safeElements.length} Vector Layers</span>
                <span>Top to Bottom</span>
              </div>

              <div className="space-y-1.5 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                {safeElements.length === 0 ? (
                  <p className="text-neutral-500 py-6 text-center text-xs">No elements in artboard.</p>
                ) : (
                  [...safeElements].reverse().map((elem) => {
                    const isSelected = safeSelectedIds.includes(elem.id);
                    return (
                      <div
                        key={elem.id}
                        onClick={() => onSelectElement(elem.id)}
                        className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#387BFA]/20 border-[#387BFA] text-white'
                            : 'bg-white/5 border-white/5 hover:bg-white/10 text-neutral-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {elem.type === 'path' && <Spline className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                          {elem.type === 'text' && <Type className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          {elem.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          <span className="text-xs truncate font-medium">{elem.name}</span>
                        </div>

                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => onUpdateElement(elem.id, { isVisible: !elem.isVisible })}
                            className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
                          >
                            {elem.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-neutral-500" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateElement(elem.id, { isLocked: !elem.isLocked })}
                            className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
                          >
                            {elem.isLocked ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5 text-neutral-500" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateElement(elem.id)}
                            className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteElements([elem.id])}
                            className="p-1 rounded-lg hover:bg-rose-500/20 text-rose-400"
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
    </div>
  );
};
