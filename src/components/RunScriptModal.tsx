import React, { useState } from 'react';
import { X, Zap, Play, Sparkles, Terminal, Code } from 'lucide-react';
import { CanvasElement, ArtboardConfig } from '../types';

interface RunScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  artboard: ArtboardConfig;
  onAddElements: (elements: CanvasElement[]) => void;
}

const SCRIPT_PRESETS = [
  {
    name: 'Concentric Sine Wave Array',
    description: 'Generates parallel parametric wave paths with harmonic color transitions.',
    scriptType: 'waves',
  },
  {
    name: 'Geometric Spiral Matrix',
    description: 'Generates an Archimedean spiral vector path with smooth Bézier curvature.',
    scriptType: 'spiral',
  },
  {
    name: 'Sacred Mandala / Starburst',
    description: 'Creates a multi-petaled sacred vector mandala centered on artboard.',
    scriptType: 'mandala',
  },
  {
    name: 'Isometric Grid Box Network',
    description: 'Generates modern isometric hexagonal vector tiles.',
    scriptType: 'isometric',
  },
];

export const RunScriptModal: React.FC<RunScriptModalProps> = ({
  isOpen,
  onClose,
  artboard,
  onAddElements,
}) => {
  const [selectedPreset, setSelectedPreset] = useState('waves');
  const [iterations, setIterations] = useState(6);
  const [colorTheme, setColorTheme] = useState<'blue' | 'purple' | 'emerald' | 'amber'>('blue');

  if (!isOpen) return null;

  const handleExecuteScript = () => {
    const cx = artboard.x + artboard.width / 2;
    const cy = artboard.y + artboard.height / 2;
    const generated: CanvasElement[] = [];

    const colorPencil = {
      blue: ['#387BFA', '#06B6D4', '#60A5FA', '#3B82F6', '#2563EB', '#1D4ED8'],
      purple: ['#8B5CF6', '#A855F7', '#D946EF', '#EC4899', '#7C3AED', '#6D28D9'],
      emerald: ['#10B981', '#059669', '#14B8A6', '#34D399', '#047857', '#065F46'],
      amber: ['#F59E0B', '#F97316', '#EF4444', '#EAB308', '#D97706', '#B45309'],
    }[colorTheme];

    if (selectedPreset === 'waves') {
      const count = iterations;
      for (let i = 0; i < count; i++) {
        const yOffset = (i - count / 2) * 50;
        const color = colorPencil[i % colorPencil.length];
        const nodes = [];
        const steps = 8;
        const width = Math.min(800, artboard.width * 0.7);
        const startX = cx - width / 2;

        for (let s = 0; s <= steps; s++) {
          const px = startX + (width / steps) * s;
          const waveHeight = (s % 2 === 0 ? 1 : -1) * (35 + i * 5);
          const py = cy + yOffset + waveHeight;
          nodes.push({
            anchor: { x: px, y: py },
            handleIn: { x: px - 25, y: py },
            handleOut: { x: px + 25, y: py },
          });
        }

        generated.push({
          type: 'path',
          id: `script-wave-${Date.now()}-${i}`,
          name: `Harmonic Wave ${i + 1}`,
          isVisible: true,
          isLocked: false,
          opacity: 0.95,
          nodes,
          color,
          fillColor: null,
          strokeWidth: 3.5,
          isClosed: false,
        });
      }
    } else if (selectedPreset === 'spiral') {
      const nodes = [];
      const totalPoints = 40;
      const a = 12;
      for (let i = 1; i <= totalPoints; i++) {
        const angle = 0.35 * i;
        const r = a * angle;
        const px = cx + r * Math.cos(angle);
        const py = cy + r * Math.sin(angle);
        nodes.push({
          anchor: { x: px, y: py },
          handleIn: { x: px - Math.sin(angle) * 15, y: py + Math.cos(angle) * 15 },
          handleOut: { x: px + Math.sin(angle) * 15, y: py - Math.cos(angle) * 15 },
        });
      }

      generated.push({
        type: 'path',
        id: `script-spiral-${Date.now()}`,
        name: 'Archimedean Spiral Curve',
        isVisible: true,
        isLocked: false,
        opacity: 1.0,
        nodes,
        color: colorPencil[0],
        fillColor: null,
        strokeWidth: 4.0,
        isClosed: false,
      });
    } else if (selectedPreset === 'mandala') {
      const petals = iterations * 2;
      for (let i = 0; i < petals; i++) {
        const angle = (i * 2 * Math.PI) / petals;
        const color = colorPencil[i % colorPencil.length];
        const len = 180;
        const px = cx + Math.cos(angle) * len;
        const py = cy + Math.sin(angle) * len;

        const perpAngle = angle + Math.PI / 2;
        const perpW = 45;
        const c1x = cx + Math.cos(angle) * (len * 0.5) + Math.cos(perpAngle) * perpW;
        const c1y = cy + Math.sin(angle) * (len * 0.5) + Math.sin(perpAngle) * perpW;

        const c2x = cx + Math.cos(angle) * (len * 0.5) - Math.cos(perpAngle) * perpW;
        const c2y = cy + Math.sin(angle) * (len * 0.5) - Math.sin(perpAngle) * perpW;

        generated.push({
          type: 'path',
          id: `script-petal-${Date.now()}-${i}`,
          name: `Mandala Petal ${i + 1}`,
          isVisible: true,
          isLocked: false,
          opacity: 0.85,
          nodes: [
            { anchor: { x: cx, y: cy }, handleOut: { x: c1x, y: c1y } },
            { anchor: { x: px, y: py }, handleIn: { x: c1x, y: c1y }, handleOut: { x: c2x, y: c2y } },
            { anchor: { x: cx, y: cy }, handleIn: { x: c2x, y: c2y } },
          ],
          color,
          fillColor: `${color}25`,
          strokeWidth: 2.5,
          isClosed: true,
        });
      }
    } else if (selectedPreset === 'isometric') {
      const size = 60;
      const rows = 3;
      const cols = 3;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = cx + (c - cols / 2) * (size * 1.732) + (r % 2) * (size * 0.866);
          const y = cy + (r - rows / 2) * (size * 1.5);
          const nodes = [];
          for (let k = 0; k < 6; k++) {
            const rad = (k * 60 * Math.PI) / 180;
            nodes.push({ anchor: { x: x + size * Math.cos(rad), y: y + size * Math.sin(rad) } });
          }
          generated.push({
            type: 'path',
            id: `script-iso-${r}-${c}`,
            name: `Hex Tile [${r},${c}]`,
            isVisible: true,
            isLocked: false,
            opacity: 0.9,
            nodes,
            color: colorPencil[(r + c) % colorPencil.length],
            fillColor: `${colorPencil[(r + c) % colorPencil.length]}20`,
            strokeWidth: 2.5,
            isClosed: true,
          });
        }
      }
    }

    onAddElements(generated);
    onClose();
  };

  return (
    <div
      id="run-script-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="run-script-card"
        className="w-full max-w-lg bg-[#1e1e24] text-neutral-100 border border-white/10 rounded-3xl p-6 shadow-2xl relative flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#387BFA]/20 text-[#387BFA] flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-tight">
                Run Vector Automation Script
              </h2>
              <span className="text-xs text-neutral-400">
                Execute mathematical generative geometry macros
              </span>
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

        {/* Preset Scripts */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block">
            Generative Macro Scripts
          </label>
          <div className="space-y-1.5">
            {SCRIPT_PRESETS.map((p) => (
              <button
                key={p.scriptType}
                type="button"
                onClick={() => setSelectedPreset(p.scriptType)}
                className={`w-full p-3 rounded-2xl text-left border transition-all flex flex-col gap-1 ${
                  selectedPreset === p.scriptType
                    ? 'bg-[#387BFA]/20 border-[#387BFA] text-white shadow-md'
                    : 'bg-black/20 border-white/5 text-neutral-300 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold">{p.name}</div>
                  {selectedPreset === p.scriptType && (
                    <span className="px-2 py-0.5 rounded-full bg-[#387BFA] text-white text-[10px] font-bold">
                      Active
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-neutral-400 leading-relaxed">
                  {p.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Parameters */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
          <div>
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
              Iterations / Density
            </label>
            <input
              type="range"
              min="3"
              max="16"
              value={iterations}
              onChange={(e) => setIterations(parseInt(e.target.value))}
              className="w-full accent-[#387BFA]"
            />
            <div className="flex justify-between text-[10px] text-neutral-500 font-mono mt-1">
              <span>Low (3)</span>
              <span className="text-white font-bold">{iterations}</span>
              <span>High (16)</span>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
              Color Palette
            </label>
            <div className="flex gap-1.5">
              {(['blue', 'purple', 'emerald', 'amber'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setColorTheme(t)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                    colorTheme === t
                      ? 'bg-[#387BFA] text-white'
                      : 'bg-black/30 text-neutral-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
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
            onClick={handleExecuteScript}
            className="flex-1 py-2.5 rounded-xl bg-[#387BFA] hover:bg-[#2d6ae3] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#387BFA]/25 transition-all"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Generate on Canvas</span>
          </button>
        </div>
      </div>
    </div>
  );
};
