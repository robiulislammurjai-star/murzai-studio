import React, { useState } from 'react';
import {
  Layers,
  Sliders,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  Maximize2,
  Type,
  Image as ImageIcon,
  Square,
  PenTool,
  MoveUp,
  MoveDown,
  X,
  Palette,
} from 'lucide-react';
import { CanvasElement, ArtboardConfig } from '../types';
import { calculateSingleElementBounds } from '../utils/geometry';

interface InspectorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  elements: CanvasElement[];
  selectedIds: string[];
  onSelectElement: (id: string, multi?: boolean) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>) => void;
  onDeleteElements: (ids: string[]) => void;
  onDuplicateElement: (id: string) => void;
  onReorderElement: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  onAlignElements: (alignment: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom') => void;
  artboard: ArtboardConfig;
  onUpdateArtboard: (patch: Partial<ArtboardConfig>) => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  isOpen,
  onClose,
  elements,
  selectedIds,
  onSelectElement,
  onUpdateElement,
  onDeleteElements,
  onDuplicateElement,
  onReorderElement,
  onAlignElements,
  artboard,
  onUpdateArtboard,
}) => {
  const [activeTab, setActiveTab] = useState<'properties' | 'layers'>('properties');

  if (!isOpen) return null;

  const safeElements = Array.isArray(elements) ? elements : [];
  const safeSelectedIds = Array.isArray(selectedIds) ? selectedIds : [];
  const selectedElement = safeElements.find((e) => e && safeSelectedIds.includes(e.id));
  const selectedBounds = selectedElement ? calculateSingleElementBounds(selectedElement) : null;

  return (
    <aside
      id="inspector-panel-container"
      className="fixed top-22 right-4 bottom-20 z-40 w-80 max-w-[92vw] bg-[#222226]/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl flex flex-col text-neutral-200 select-none overflow-hidden animate-in slide-in-from-right duration-200"
    >
      {/* Tab Navigation & Close */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/20">
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-2xl border border-white/5">
          <button
            id="tab-properties-btn"
            type="button"
            onClick={() => setActiveTab('properties')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'properties'
                ? 'bg-cyan-400 text-neutral-950 shadow-md font-semibold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Properties</span>
          </button>
          <button
            id="tab-layers-btn"
            type="button"
            onClick={() => setActiveTab('layers')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'layers'
                ? 'bg-cyan-400 text-neutral-950 shadow-md font-semibold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Layers ({elements.length})</span>
          </button>
        </div>

        <button
          id="close-inspector-btn"
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          title="Close Inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar text-xs">
        {activeTab === 'properties' ? (
          <>
            {/* Selected Element Properties or Artboard Properties */}
            {selectedElement && selectedBounds ? (
              <div className="space-y-4">
                {/* Element Header */}
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    {selectedElement.type === 'path' && <PenTool className="w-4 h-4 text-cyan-400" />}
                    {selectedElement.type === 'image' && <ImageIcon className="w-4 h-4 text-amber-400" />}
                    {selectedElement.type === 'text' && <Type className="w-4 h-4 text-emerald-400" />}
                    <span className="font-semibold text-white truncate max-w-[140px]">
                      {selectedElement.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onDuplicateElement(selectedElement.id)}
                      title="Duplicate"
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteElements([selectedElement.id])}
                      title="Delete"
                      className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Transform Coordinates */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    Transform
                  </h4>
                  <div className="grid grid-cols-2 gap-2 font-mono">
                    <div className="flex items-center bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5">
                      <span className="text-neutral-500 w-4 font-sans font-bold">X</span>
                      <span className="text-neutral-200">{Math.round(selectedBounds.x)}px</span>
                    </div>
                    <div className="flex items-center bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5">
                      <span className="text-neutral-500 w-4 font-sans font-bold">Y</span>
                      <span className="text-neutral-200">{Math.round(selectedBounds.y)}px</span>
                    </div>
                    <div className="flex items-center bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5">
                      <span className="text-neutral-500 w-4 font-sans font-bold">W</span>
                      <span className="text-neutral-200">{Math.round(selectedBounds.width)}px</span>
                    </div>
                    <div className="flex items-center bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5">
                      <span className="text-neutral-500 w-4 font-sans font-bold">H</span>
                      <span className="text-neutral-200">{Math.round(selectedBounds.height)}px</span>
                    </div>
                  </div>
                </div>

                {/* Alignment Tools */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    Align to Artboard
                  </h4>
                  <div className="grid grid-cols-6 gap-1 bg-black/30 p-1 rounded-xl border border-white/5">
                    <button
                      type="button"
                      onClick={() => onAlignElements('left')}
                      title="Align Left"
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 flex justify-center"
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('centerX')}
                      title="Align Center Horizontal"
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 flex justify-center"
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('right')}
                      title="Align Right"
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 flex justify-center"
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('top')}
                      title="Align Top"
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 flex justify-center"
                    >
                      <AlignStartVertical className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('centerY')}
                      title="Align Center Vertical"
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 flex justify-center"
                    >
                      <AlignCenterVertical className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlignElements('bottom')}
                      title="Align Bottom"
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 flex justify-center"
                    >
                      <AlignEndVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Appearance: Fill, Stroke, Opacity */}
                <div className="space-y-3 pt-1 border-t border-white/10">
                  <h4 className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    Appearance
                  </h4>

                  {/* Fill Color (if path) */}
                  {selectedElement.type === 'path' && (
                    <div className="flex items-center justify-between bg-black/30 p-2 rounded-xl border border-white/5">
                      <div className="flex items-center gap-2">
                        <Square className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Fill</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <label
                          className="w-5 h-5 rounded-full border border-white/20 cursor-pointer overflow-hidden relative shadow-sm"
                          style={{
                            backgroundColor: selectedElement.fillColor || 'transparent',
                            backgroundImage: !selectedElement.fillColor
                              ? 'linear-gradient(45deg, #ef4444 48%, transparent 52%)'
                              : undefined,
                          }}
                        >
                          <input
                            type="color"
                            value={selectedElement.fillColor || '#ffffff'}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                fillColor: e.target.value,
                                isClosed: true,
                              } as Partial<CanvasElement>)
                            }
                            className="opacity-0 absolute inset-0 cursor-pointer"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateElement(selectedElement.id, {
                              fillColor: selectedElement.fillColor ? null : '#ffffff',
                              isClosed: !selectedElement.fillColor,
                            } as Partial<CanvasElement>)
                          }
                          className="text-[10px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-neutral-300 font-mono"
                        >
                          {selectedElement.fillColor ? 'Solid' : 'None'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Stroke Color & Width (if path) */}
                  {selectedElement.type === 'path' && (
                    <div className="space-y-2 bg-black/30 p-2 rounded-xl border border-white/5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Palette className="w-3.5 h-3.5 text-neutral-400" />
                          <span>Stroke</span>
                        </div>
                        <label
                          className="w-5 h-5 rounded-full border border-white/20 cursor-pointer overflow-hidden relative shadow-sm"
                          style={{ backgroundColor: selectedElement.color }}
                        >
                          <input
                            type="color"
                            value={selectedElement.color}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                color: e.target.value,
                              } as Partial<CanvasElement>)
                            }
                            className="opacity-0 absolute inset-0 cursor-pointer"
                          />
                        </label>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[10px] text-neutral-400 font-mono w-10">
                          {selectedElement.strokeWidth}px
                        </span>
                        <input
                          type="range"
                          min="1"
                          max="48"
                          value={selectedElement.strokeWidth}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              strokeWidth: Number(e.target.value),
                            } as Partial<CanvasElement>)
                          }
                          className="flex-1 h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                        />
                      </div>
                    </div>
                  )}

                  {/* Text Color & Size (if text element) */}
                  {selectedElement.type === 'text' && (
                    <div className="space-y-2 bg-black/30 p-2.5 rounded-xl border border-white/5">
                      <div className="flex items-center justify-between">
                        <span>Text Content</span>
                        <label
                          className="w-5 h-5 rounded-full border border-white/20 cursor-pointer overflow-hidden relative shadow-sm"
                          style={{ backgroundColor: selectedElement.color }}
                        >
                          <input
                            type="color"
                            value={selectedElement.color}
                            onChange={(e) =>
                              onUpdateElement(selectedElement.id, {
                                color: e.target.value,
                              } as Partial<CanvasElement>)
                            }
                            className="opacity-0 absolute inset-0 cursor-pointer"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={selectedElement.text}
                        onChange={(e) =>
                          onUpdateElement(selectedElement.id, {
                            text: e.target.value,
                          } as Partial<CanvasElement>)
                        }
                        className="w-full px-2 py-1.5 bg-black/50 rounded-lg border border-white/10 text-white font-medium focus:outline-none focus:border-cyan-400"
                      />
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[10px] text-neutral-400 font-mono w-12">
                          {selectedElement.fontSize}px
                        </span>
                        <input
                          type="range"
                          min="12"
                          max="120"
                          value={selectedElement.fontSize}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              fontSize: Number(e.target.value),
                            } as Partial<CanvasElement>)
                          }
                          className="flex-1 h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                        />
                      </div>
                    </div>
                  )}

                  {/* Element Opacity Slider */}
                  <div className="space-y-1.5 bg-black/30 p-2.5 rounded-xl border border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400">Opacity</span>
                      <span className="font-mono text-neutral-300">
                        {Math.round(selectedElement.opacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.05"
                      max="1"
                      step="0.05"
                      value={selectedElement.opacity}
                      onChange={(e) =>
                        onUpdateElement(selectedElement.id, {
                          opacity: Number(e.target.value),
                        })
                      }
                      className="w-full h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-[#387BFA]"
                    />
                  </div>

                  {/* Effects: Drop Shadow & Blur Radius */}
                  <div className="space-y-2.5 bg-black/30 p-2.5 rounded-xl border border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-neutral-300">Drop Shadow</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateElement(selectedElement.id, {
                            hasShadow: !selectedElement.hasShadow,
                          })
                        }
                        className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
                          selectedElement.hasShadow ? 'bg-[#387BFA]' : 'bg-neutral-700'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                            selectedElement.hasShadow ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="space-y-1 pt-1 border-t border-white/5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-neutral-400">Gaussian Blur</span>
                        <span className="font-mono text-[11px] text-neutral-300">
                          {selectedElement.blurRadius || 0}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="32"
                        step="1"
                        value={selectedElement.blurRadius || 0}
                        onChange={(e) =>
                          onUpdateElement(selectedElement.id, {
                            blurRadius: Number(e.target.value),
                          })
                        }
                        className="w-full h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-[#387BFA]"
                      />
                    </div>
                  </div>
                </div>

                {/* Layer Order Actions */}
                <div className="space-y-2 pt-1 border-t border-white/10">
                  <h4 className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    Arrangement
                  </h4>
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onReorderElement(selectedElement.id, 'top')}
                      title="Bring to Front"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-[10px] text-neutral-300"
                    >
                      <MoveUp className="w-3.5 h-3.5 text-cyan-400" />
                      <span>To Front</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onReorderElement(selectedElement.id, 'up')}
                      title="Bring Forward"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-[10px] text-neutral-300"
                    >
                      <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Forward</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onReorderElement(selectedElement.id, 'down')}
                      title="Send Backward"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-[10px] text-neutral-300"
                    >
                      <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Backward</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onReorderElement(selectedElement.id, 'bottom')}
                      title="Send to Back"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-[10px] text-neutral-300"
                    >
                      <MoveDown className="w-3.5 h-3.5 text-cyan-400" />
                      <span>To Back</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Artboard Settings when no element is selected */
              <div className="space-y-4">
                <div className="pb-2 border-b border-white/10">
                  <h3 className="font-semibold text-white text-sm">Artboard Configuration</h3>
                  <p className="text-[11px] text-neutral-400 mt-0.5">Illustrator Artboard Bounds & Color</p>
                </div>

                {/* Preset Dimensions */}
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    Presets
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateArtboard({ width: 1200, height: 1400, name: 'Portrait 1200×1400' })}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-left border border-white/5"
                    >
                      <div className="font-medium text-white">Portrait</div>
                      <div className="text-[10px] text-neutral-400">1200 × 1400 px</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateArtboard({ width: 1920, height: 1080, name: 'Full HD 1920×1080' })}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-left border border-white/5"
                    >
                      <div className="font-medium text-white">Full HD 16:9</div>
                      <div className="text-[10px] text-neutral-400">1920 × 1080 px</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateArtboard({ width: 1080, height: 1080, name: 'Square 1080×1080' })}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-left border border-white/5"
                    >
                      <div className="font-medium text-white">Square 1:1</div>
                      <div className="text-[10px] text-neutral-400">1080 × 1080 px</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateArtboard({ width: 1240, height: 1754, name: 'A4 Document' })}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-left border border-white/5"
                    >
                      <div className="font-medium text-white">A4 Paper</div>
                      <div className="text-[10px] text-neutral-400">1240 × 1754 px</div>
                    </button>
                  </div>
                </div>

                {/* Artboard Background Color */}
                <div className="space-y-2 bg-black/30 p-2.5 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-300">Artboard Canvas Color</span>
                    <label
                      className="w-5 h-5 rounded-full border border-white/20 cursor-pointer overflow-hidden relative shadow-sm"
                      style={{ backgroundColor: artboard.color }}
                    >
                      <input
                        type="color"
                        value={artboard.color}
                        onChange={(e) => onUpdateArtboard({ color: e.target.value })}
                        className="opacity-0 absolute inset-0 cursor-pointer"
                      />
                    </label>
                  </div>
                  <div className="flex gap-1 pt-1">
                    {['#ffffff', '#18181b', '#f8fafc', '#0f172a', '#fef08a'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onUpdateArtboard({ color: c })}
                        className="w-5 h-5 rounded-md border border-white/10"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Layers Tab */
          <div className="space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                Layers Order (Top to Bottom)
              </span>
              <span className="text-[10px] text-neutral-500">{safeElements.length} Items</span>
            </div>

            {safeElements.length === 0 ? (
              <div className="py-8 text-center text-neutral-500 text-xs">
                No vector elements on canvas yet.
              </div>
            ) : (
              <div className="space-y-1">
                {[...safeElements].reverse().map((elem, idx) => {
                  const isSelected = safeSelectedIds.includes(elem.id);
                  return (
                    <div
                      key={elem.id}
                      onClick={() => onSelectElement(elem.id)}
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all border ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-sm'
                          : 'bg-white/5 border-transparent hover:bg-white/10 text-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        {elem.type === 'path' && <PenTool className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                        {elem.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                        {elem.type === 'text' && <Type className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        <span className="truncate max-w-[120px] font-medium">{elem.name}</span>
                      </div>

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => onUpdateElement(elem.id, { isVisible: !elem.isVisible })}
                          title={elem.isVisible ? 'Hide Layer' : 'Show Layer'}
                          className={`p-1 rounded-lg hover:bg-white/10 transition-colors ${
                            elem.isVisible ? 'text-neutral-400 hover:text-white' : 'text-neutral-600'
                          }`}
                        >
                          {elem.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => onUpdateElement(elem.id, { isLocked: !elem.isLocked })}
                          title={elem.isLocked ? 'Unlock Layer' : 'Lock Layer'}
                          className={`p-1 rounded-lg hover:bg-white/10 transition-colors ${
                            elem.isLocked ? 'text-amber-400' : 'text-neutral-600 hover:text-neutral-400'
                          }`}
                        >
                          {elem.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteElements([elem.id])}
                          title="Delete"
                          className="p-1 rounded-lg text-neutral-600 hover:text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
