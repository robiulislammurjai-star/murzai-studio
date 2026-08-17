import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sliders } from 'lucide-react';
import { CanvasElement } from '../types';

interface IllustratorBottomControlBarProps {
  selectedIds: string[];
  elements: CanvasElement[];
  fillColor: string | null;
  onFillColorChange: (color: string | null) => void;
  selectedColor: string;
  onColorChange: (color: string) => void;
  strokeWidth: number;
  onStrokeWidthChange: (width: number) => void;
  opacity: number;
  onOpacityChange?: (opacity: number) => void;
  scale: number;
  onScaleChange: (scale: number) => void;
}

export const IllustratorBottomControlBar: React.FC<IllustratorBottomControlBarProps> = ({
  selectedIds,
  elements,
  fillColor,
  onFillColorChange,
  selectedColor,
  onColorChange,
  strokeWidth,
  onStrokeWidthChange,
  scale,
  onScaleChange,
}) => {
  const selectedElements = elements.filter((el) => selectedIds.includes(el.id));
  const selectionText =
    selectedElements.length === 0
      ? 'No Selection'
      : selectedElements.length === 1
      ? `${selectedElements[0].type.toUpperCase()}: ${selectedElements[0].name || 'Object'}`
      : `${selectedElements.length} Objects Selected`;

  return (
    <div
      id="illustrator-bottom-control-bar"
      className="fixed bottom-0 left-0 right-0 z-30 h-7 bg-[#24252a] border-t border-[#18191d] px-3 flex items-center justify-between text-xs text-neutral-300 select-none shadow-md font-sans"
    >
      {/* Left Selection Status and Controls */}
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-medium text-neutral-300">{selectionText}</span>

        <div className="h-3.5 w-px bg-white/10" />

        {/* Fill Swatch */}
        <div className="flex items-center gap-1">
          <input
            type="color"
            value={fillColor || '#ffffff'}
            onChange={(e) => onFillColorChange(e.target.value)}
            className="w-4 h-4 rounded cursor-pointer border border-white/20 bg-transparent"
            title="Fill Color"
          />
          <ChevronDown className="w-3 h-3 text-neutral-400" />
        </div>

        {/* Stroke Swatch */}
        <div className="flex items-center gap-1">
          <input
            type="color"
            value={selectedColor}
            onChange={(e) => onColorChange(e.target.value)}
            className="w-4 h-4 rounded cursor-pointer border border-white/20 bg-transparent"
            title="Stroke Color"
          />
          <ChevronDown className="w-3 h-3 text-neutral-400" />
        </div>

        {/* Stroke Width Stepper: "Stroke: [ 8 pt ]" */}
        <div className="flex items-center gap-1 text-[11px]">
          <span className="text-neutral-400 underline decoration-dotted cursor-pointer">Stroke:</span>
          <div className="flex items-center bg-[#18191d] border border-white/15 rounded px-1.5 py-0.5">
            <input
              type="number"
              min="0.25"
              max="100"
              step="0.5"
              value={strokeWidth}
              onChange={(e) => onStrokeWidthChange(parseFloat(e.target.value) || 1)}
              className="w-8 bg-transparent text-white font-mono text-right focus:outline-none"
            />
            <span className="text-neutral-400 ml-0.5">pt</span>
          </div>
        </div>

        {/* Profile: Uniform */}
        <div className="hidden sm:flex items-center gap-1 bg-[#18191d] border border-white/15 rounded px-2 py-0.5 text-[11px]">
          <span className="text-white font-medium">Uniform</span>
          <ChevronDown className="w-3 h-3 text-neutral-400" />
        </div>

        {/* Opacity */}
        <div className="hidden sm:flex items-center gap-1 text-[11px]">
          <span className="text-neutral-400">Opacity:</span>
          <span className="text-white font-mono">100%</span>
        </div>
      </div>

      {/* Right Zoom Control */}
      <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-400">
        <span>Zoom:</span>
        <select
          value={Math.round(scale * 100)}
          onChange={(e) => onScaleChange(parseInt(e.target.value, 10) / 100)}
          className="bg-[#18191d] text-white border border-white/15 rounded px-1.5 py-0.5"
        >
          <option value="25">25%</option>
          <option value="50">50%</option>
          <option value="75">75%</option>
          <option value="100">100%</option>
          <option value="150">150%</option>
          <option value="200">200%</option>
          <option value="400">400%</option>
        </select>
      </div>
    </div>
  );
};
