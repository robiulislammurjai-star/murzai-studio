import React, { useState } from 'react';
import { X, Globe, Sparkles, Plus, Search } from 'lucide-react';
import { CanvasElement, ArtboardConfig } from '../types';

interface WebAssetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  artboard: ArtboardConfig;
  onAddElement: (element: CanvasElement) => void;
}

interface PresetAsset {
  id: string;
  name: string;
  category: 'Geometric' | 'Badges' | 'Arrows' | 'Nature' | 'Symbols';
  color: string;
  fillColor?: string;
  nodes: {
    anchor: { x: number; y: number };
    handleIn?: { x: number; y: number } | null;
    handleOut?: { x: number; y: number } | null;
  }[];
  isClosed: boolean;
}

const STOCK_ASSETS: PresetAsset[] = [
  {
    id: 'asset-star-5',
    name: '5-Point Star',
    category: 'Symbols',
    color: '#F59E0B',
    fillColor: 'rgba(245, 158, 11, 0.25)',
    isClosed: true,
    nodes: [
      { anchor: { x: 0, y: -100 } },
      { anchor: { x: 29, y: -38 } },
      { anchor: { x: 95, y: -31 } },
      { anchor: { x: 48, y: 15 } },
      { anchor: { x: 59, y: 81 } },
      { anchor: { x: 0, y: 50 } },
      { anchor: { x: -59, y: 81 } },
      { anchor: { x: -48, y: 15 } },
      { anchor: { x: -95, y: -31 } },
      { anchor: { x: -29, y: -38 } },
    ],
  },
  {
    id: 'asset-heart',
    name: 'Love Heart',
    category: 'Symbols',
    color: '#EF4444',
    fillColor: 'rgba(239, 68, 68, 0.25)',
    isClosed: true,
    nodes: [
      { anchor: { x: 0, y: 60 }, handleIn: { x: -30, y: 30 }, handleOut: { x: 30, y: 30 } },
      { anchor: { x: 80, y: -20 }, handleIn: { x: 75, y: 30 }, handleOut: { x: 80, y: -60 } },
      { anchor: { x: 40, y: -80 }, handleIn: { x: 70, y: -85 }, handleOut: { x: 10, y: -70 } },
      { anchor: { x: 0, y: -40 }, handleIn: { x: 20, y: -60 }, handleOut: { x: -20, y: -60 } },
      { anchor: { x: -40, y: -80 }, handleIn: { x: -10, y: -70 }, handleOut: { x: -70, y: -85 } },
      { anchor: { x: -80, y: -20 }, handleIn: { x: -80, y: -60 }, handleOut: { x: -75, y: 30 } },
    ],
  },
  {
    id: 'asset-hexagon-badge',
    name: 'Hexagon Badge',
    category: 'Badges',
    color: '#387BFA',
    fillColor: 'rgba(56, 123, 250, 0.15)',
    isClosed: true,
    nodes: [
      { anchor: { x: 0, y: -90 } },
      { anchor: { x: 78, y: -45 } },
      { anchor: { x: 78, y: 45 } },
      { anchor: { x: 0, y: 90 } },
      { anchor: { x: -78, y: 45 } },
      { anchor: { x: -78, y: -45 } },
    ],
  },
  {
    id: 'asset-curved-arrow',
    name: 'Curved Flow Arrow',
    category: 'Arrows',
    color: '#10B981',
    fillColor: 'rgba(16, 185, 129, 0.15)',
    isClosed: true,
    nodes: [
      { anchor: { x: -80, y: 40 }, handleOut: { x: -30, y: -60 } },
      { anchor: { x: 40, y: -60 }, handleIn: { x: 0, y: -60 }, handleOut: { x: 60, y: -60 } },
      { anchor: { x: 40, y: -90 } },
      { anchor: { x: 100, y: -40 } },
      { anchor: { x: 40, y: 10 } },
      { anchor: { x: 40, y: -20 } },
      { anchor: { x: -60, y: 40 } },
    ],
  },
  {
    id: 'asset-cloud',
    name: 'Vector Cloud',
    category: 'Nature',
    color: '#06B6D4',
    fillColor: 'rgba(6, 182, 212, 0.2)',
    isClosed: true,
    nodes: [
      { anchor: { x: -80, y: 30 }, handleIn: { x: -80, y: 10 }, handleOut: { x: -80, y: 40 } },
      { anchor: { x: 80, y: 30 }, handleIn: { x: 50, y: 40 }, handleOut: { x: 80, y: 10 } },
      { anchor: { x: 60, y: -10 }, handleIn: { x: 80, y: -10 }, handleOut: { x: 60, y: -40 } },
      { anchor: { x: 20, y: -50 }, handleIn: { x: 45, y: -60 }, handleOut: { x: -10, y: -60 } },
      { anchor: { x: -40, y: -30 }, handleIn: { x: -20, y: -45 }, handleOut: { x: -65, y: -30 } },
    ],
  },
  {
    id: 'asset-diamond',
    name: 'Faceted Diamond',
    category: 'Geometric',
    color: '#8B5CF6',
    fillColor: 'rgba(139, 92, 246, 0.2)',
    isClosed: true,
    nodes: [
      { anchor: { x: 0, y: 80 } },
      { anchor: { x: 80, y: 0 } },
      { anchor: { x: 0, y: -80 } },
      { anchor: { x: -80, y: 0 } },
    ],
  },
];

export const WebAssetsModal: React.FC<WebAssetsModalProps> = ({
  isOpen,
  onClose,
  artboard,
  onAddElement,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const categories = ['All', 'Symbols', 'Badges', 'Arrows', 'Nature', 'Geometric'];

  const filtered = STOCK_ASSETS.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleInsertAsset = (asset: PresetAsset) => {
    // Insert at center of artboard
    const cx = artboard.x + artboard.width / 2;
    const cy = artboard.y + artboard.height / 2;

    const shiftedNodes = asset.nodes.map((n) => ({
      anchor: { x: n.anchor.x + cx, y: n.anchor.y + cy },
      handleIn: n.handleIn ? { x: n.handleIn.x + cx, y: n.handleIn.y + cy } : null,
      handleOut: n.handleOut ? { x: n.handleOut.x + cx, y: n.handleOut.y + cy } : null,
    }));

    const newElement: CanvasElement = {
      type: 'path',
      id: `asset-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      name: asset.name,
      isVisible: true,
      isLocked: false,
      opacity: 1.0,
      nodes: shiftedNodes,
      color: asset.color,
      fillColor: asset.fillColor || null,
      strokeWidth: 3.5,
      isClosed: asset.isClosed,
    };

    onAddElement(newElement);
    onClose();
  };

  return (
    <div
      id="web-assets-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="web-assets-card"
        className="w-full max-w-xl bg-[#1e1e24] text-neutral-100 border border-white/10 rounded-3xl p-6 shadow-2xl relative flex flex-col gap-4 max-h-[85vh]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#387BFA]/20 text-[#387BFA] flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-tight">
                Web Vector Assets & Presets
              </h2>
              <span className="text-xs text-neutral-400">
                Click any vector asset to insert onto artboard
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

        {/* Search & Categories */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search stock vector shapes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-[#387BFA]"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto pb-1 max-w-full">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCategory(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === c
                    ? 'bg-[#387BFA] text-white shadow-sm'
                    : 'bg-black/30 text-neutral-400 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Assets Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto max-h-[380px] p-1">
          {filtered.map((asset) => (
            <div
              key={asset.id}
              onClick={() => handleInsertAsset(asset)}
              className="group p-3 rounded-2xl bg-black/30 hover:bg-white/5 border border-white/5 hover:border-[#387BFA]/40 transition-all cursor-pointer flex flex-col items-center gap-2 relative shadow-sm"
            >
              {/* Asset Preview */}
              <div className="w-24 h-24 rounded-xl bg-black/40 flex items-center justify-center border border-white/5 group-hover:scale-105 transition-transform">
                <svg viewBox="-110 -110 220 220" className="w-16 h-16">
                  <polygon
                    points={asset.nodes.map((n) => `${n.anchor.x},${n.anchor.y}`).join(' ')}
                    fill={asset.fillColor || 'none'}
                    stroke={asset.color}
                    strokeWidth="4"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="text-center w-full">
                <div className="text-xs font-bold text-neutral-200 truncate">{asset.name}</div>
                <div className="text-[10px] text-neutral-500 capitalize">{asset.category}</div>
              </div>

              <button
                type="button"
                className="w-full py-1.5 rounded-lg bg-[#387BFA]/10 group-hover:bg-[#387BFA] text-[#387BFA] group-hover:text-white text-[11px] font-bold transition-all flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Insert</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
