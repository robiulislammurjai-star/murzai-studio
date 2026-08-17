import React, { useRef } from 'react';
import { CanvasElement, TransformState, ArtboardConfig } from '../types';
import { vectorPathToSvgD } from '../utils/geometry';

interface MinimapProps {
  elements: CanvasElement[];
  artboard: ArtboardConfig;
  transform: TransformState;
  onNavigate: (newX: number, newY: number) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  elements,
  artboard,
  transform,
  onNavigate,
  isOpen,
}) => {
  const minimapRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const minPad = 200;
  const viewMinX = artboard.x - minPad;
  const viewMinY = artboard.y - minPad;
  const viewW = artboard.width + minPad * 2;
  const viewH = artboard.height + minPad * 2;

  const viewportW = window.innerWidth / transform.scale;
  const viewportH = window.innerHeight / transform.scale;
  const viewportX = -transform.x / transform.scale;
  const viewportY = -transform.y / transform.scale;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!minimapRef.current) return;
    const rect = minimapRef.current.getBoundingClientRect();
    const clickRelX = (e.clientX - rect.left) / rect.width;
    const clickRelY = (e.clientY - rect.top) / rect.height;

    const targetSceneX = viewMinX + clickRelX * viewW;
    const targetSceneY = viewMinY + clickRelY * viewH;

    const newTransformX = -(targetSceneX * transform.scale - window.innerWidth / 2);
    const newTransformY = -(targetSceneY * transform.scale - window.innerHeight / 2);

    onNavigate(newTransformX, newTransformY);
  };

  return (
    <div
      id="canvas-minimap-container"
      className="fixed bottom-24 left-5 z-30 hidden md:block select-none"
    >
      <div
        ref={minimapRef}
        onClick={handleClick}
        className="w-44 h-32 bg-[#202024]/90 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl p-1.5 cursor-crosshair relative overflow-hidden group hover:border-cyan-400/40 transition-colors"
        title="Click to navigate canvas"
      >
        <svg
          viewBox={`${viewMinX} ${viewMinY} ${viewW} ${viewH}`}
          className="w-full h-full pointer-events-none"
        >
          {/* Artboard Frame in Minimap */}
          <rect
            x={artboard.x}
            y={artboard.y}
            width={artboard.width}
            height={artboard.height}
            fill={artboard.color}
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={viewW / 120}
          />

          {/* Render Vector Elements */}
          {elements.map((elem, idx) => {
            if (!elem.isVisible) return null;

            if (elem.type === 'path') {
              const d = vectorPathToSvgD(elem);
              if (!d) return null;
              return (
                <path
                  key={`mini-${elem.id || 'p'}-${idx}`}
                  d={d}
                  fill={elem.isClosed && elem.fillColor ? elem.fillColor : 'none'}
                  stroke={elem.color}
                  strokeWidth={Math.max(6, elem.strokeWidth * 2)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.8}
                />
              );
            }

            if (elem.type === 'image') {
              return (
                <rect
                  key={`mini-img-${elem.id || 'img'}-${idx}`}
                  x={elem.rect.x}
                  y={elem.rect.y}
                  width={elem.rect.width}
                  height={elem.rect.height}
                  fill="#fbbf24"
                  opacity={0.6}
                />
              );
            }

            return null;
          })}

          {/* Viewport Frame */}
          <rect
            x={viewportX}
            y={viewportY}
            width={viewportW}
            height={viewportH}
            fill="rgba(34, 211, 238, 0.1)"
            stroke="#22d3ee"
            strokeWidth={viewW / 70}
            rx={viewW / 120}
          />
        </svg>

        <span className="absolute bottom-1 right-2 text-[9px] font-mono text-neutral-500 pointer-events-none group-hover:text-cyan-300">
          Navigator
        </span>
      </div>
    </div>
  );
};
