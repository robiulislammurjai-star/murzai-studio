import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import {
  CanvasElement,
  VectorPathElement,
  VectorTextElement,
  BezierNode,
  Point,
  Rect,
  TransformState,
  ArtboardConfig,
  ToolMode,
  GridType,
  PasteboardTheme,
  TransformHandle,
  ToolSettingsConfig,
} from '../types';
import {
  screenToScene,
  vectorPathToSvgD,
  pencilPointsToSvgD,
  calculateCombinedBounds,
  calculateSingleElementBounds,
  detectTransformHandle,
  isPointInRect,
  isPointNearVectorPath,
  hitTestNode,
  translateElement,
  scaleElement,
  rotateElement,
  distanceBetween,
  createRectanglePath,
  createRoundedRectanglePath,
  createCirclePath,
  createPolygonPath,
  createStarPath,
  createLinePath,
  smoothPencilPoints,
  joinVectorPaths,
} from '../utils/geometry';

interface CanvasProps {
  currentTool: ToolMode;
  elements: CanvasElement[];
  onElementsChange: (elements: CanvasElement[]) => void;
  selectedIds: string[];
  onSelectElement: (id: string | null, multi?: boolean) => void;
  selectedColor: string;
  onColorChange?: (color: string) => void;
  fillColor: string | null;
  onFillColorChange?: (color: string | null) => void;
  strokeWidth: number;
  gridType: GridType;
  pasteboardTheme: PasteboardTheme;
  artboard: ArtboardConfig;
  transform: TransformState;
  onTransformChange: (transform: TransformState) => void;
  activePenNodes: BezierNode[];
  onActivePenNodesChange: (nodes: BezierNode[]) => void;
  onFinishPenPath: (close?: boolean) => void;
  onImageFileSelected?: (file: File, position?: Point) => void;
  toolSettings?: ToolSettingsConfig;
}

export const Canvas: React.FC<CanvasProps> = ({
  currentTool,
  elements,
  onElementsChange,
  selectedIds,
  onSelectElement,
  selectedColor,
  onColorChange,
  fillColor,
  onFillColorChange,
  strokeWidth,
  gridType,
  pasteboardTheme,
  artboard,
  transform,
  onTransformChange,
  activePenNodes,
  onActivePenNodesChange,
  onFinishPenPath,
  onImageFileSelected,
  toolSettings = {
    pencilSmoothness: 0.85,
    brushSize: 12,
    brushAngle: 45,
    joinTolerance: 25,
    slicePrecision: 5,
    eyedropperSample: 'point',
  },
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Live creation state
  const [activePencilPoints, setActivePencilPoints] = useState<Point[]>([]);
  const [shapeStartPoint, setShapeStartPoint] = useState<Point | null>(null);
  const [currentShapePoint, setCurrentShapePoint] = useState<Point | null>(null);
  const [cursorPos, setCursorPos] = useState<Point>({ x: 0, y: 0 });

  // Marquee multi-selection state
  const [marqueeStart, setMarqueeStart] = useState<Point | null>(null);
  const [marqueeCurrent, setMarqueeCurrent] = useState<Point | null>(null);

  const isShapeTool =
    currentTool === 'rectangle' ||
    currentTool === 'roundedRectangle' ||
    currentTool === 'circle' ||
    currentTool === 'ellipse' ||
    currentTool === 'polygon' ||
    currentTool === 'star' ||
    currentTool === 'line';

  // Transform interaction state
  const [activeTransformHandle, setActiveTransformHandle] = useState<TransformHandle>('none');
  const [dragStartScenePoint, setDragStartScenePoint] = useState<Point | null>(null);
  const [initialElementsState, setInitialElementsState] = useState<CanvasElement[]>([]);
  const [initialBounds, setInitialBounds] = useState<Rect | null>(null);

  // Gradient interaction state
  const [gradientDragTarget, setGradientDragTarget] = useState<{
    pathId: string;
    handle: 'start' | 'end' | 'both';
  } | null>(null);

  // Node editing state (for direct selection)
  const [selectedNodeInfo, setSelectedNodeInfo] = useState<{
    pathId: string;
    nodeIndex: number;
    type: 'anchor' | 'handleIn' | 'handleOut';
  } | null>(null);

  // Pan navigation state
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isSpacePressed, setIsSpacePressed] = useState<boolean>(false);

  // Keyboard navigation & Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        setIsSpacePressed(true);
      }
      if (e.key === 'Escape') {
        if (activePenNodes.length > 0) {
          onFinishPenPath(false);
        }
        setActivePencilPoints([]);
        setShapeStartPoint(null);
        setCurrentShapePoint(null);
        setMarqueeStart(null);
        setMarqueeCurrent(null);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [activePenNodes, onFinishPenPath]);

  // Handle Drag and Drop for Image Files
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!onImageFileSelected) return;
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const dropPoint = screenToScene(e.clientX - rect.left, e.clientY - rect.top, transform);
        onImageFileSelected(file, dropPoint);
      }
    }
  };

  // Wheel Zoom & Pan
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      if (e.ctrlKey || e.metaKey) {
        // Zoom
        const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
        const newScale = Math.min(6.0, Math.max(0.1, transform.scale * zoomFactor));

        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const newX = mouseX - (mouseX - transform.x) * (newScale / transform.scale);
        const newY = mouseY - (mouseY - transform.y) * (newScale / transform.scale);

        onTransformChange({
          x: newX,
          y: newY,
          scale: newScale,
        });
      } else {
        // Pan
        onTransformChange({
          ...transform,
          x: transform.x - e.deltaX,
          y: transform.y - e.deltaY,
        });
      }
    },
    [transform, onTransformChange]
  );

  const safeElements = Array.isArray(elements) ? elements : [];
  const safeSelectedIds = Array.isArray(selectedIds) ? selectedIds : [];

  // Calculate selected elements bounding box
  const selectedElements = useMemo(
    () => safeElements.filter((el) => el && safeSelectedIds.includes(el.id)),
    [safeElements, safeSelectedIds]
  );

  const selectedBounds = useMemo(
    () => (selectedElements.length > 0 ? calculateCombinedBounds(selectedElements) : null),
    [selectedElements]
  );

  const selectedPathForNodeEdit = useMemo(() => {
    if (safeSelectedIds.length !== 1) return null;
    const el = safeElements.find((e) => e && e.id === safeSelectedIds[0]);
    return el && el.type === 'path' ? (el as VectorPathElement) : null;
  }, [safeElements, safeSelectedIds]);

  // Pointer Down Handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Pan with Middle Click or Hand Tool or Space Key
    if (e.button === 1 || isSpacePressed || currentTool === 'panZoom') {
      setIsPanning(true);
      setPanStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      return;
    }

    if (e.button !== 0) return; // Only primary left-click for canvas operations

    const p = screenToScene(e.clientX - rect.left, e.clientY - rect.top, transform);

    // 1. MULTI-SELECT MARQUEE TOOL
    if (currentTool === 'multiSelect') {
      setMarqueeStart(p);
      setMarqueeCurrent(p);
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      return;
    }

    // 2. NODE ERASER TOOL
    if (currentTool === 'nodeEraser') {
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (el.type === 'path' && el.isVisible && !el.isLocked) {
          const hit = hitTestNode(p, el, transform.scale);
          if (hit && hit.type === 'anchor') {
            const updatedNodes = el.nodes.filter((_, idx) => idx !== hit.nodeIndex);
            if (updatedNodes.length < 2) {
              onElementsChange(elements.filter((e) => e.id !== el.id));
              onSelectElement(null);
            } else {
              const updatedPath: VectorPathElement = { ...el, nodes: updatedNodes };
              onElementsChange(elements.map((e) => (e.id === el.id ? updatedPath : e)));
            }
            return;
          }
        }
      }
      return;
    }

    // 3. JOIN TOOL
    if (currentTool === 'joinTool') {
      const tolerance = toolSettings?.joinTolerance || 25;
      const openPaths = elements.filter(
        (el): el is VectorPathElement => el.type === 'path' && el.isVisible && !el.isLocked && !el.isClosed
      );

      for (let i = 0; i < openPaths.length; i++) {
        for (let j = i + 1; j < openPaths.length; j++) {
          const joined = joinVectorPaths(openPaths[i], openPaths[j], tolerance);
          if (joined) {
            const newElements = elements
              .filter((e) => e.id !== openPaths[i].id && e.id !== openPaths[j].id)
              .concat(joined);
            onElementsChange(newElements);
            onSelectElement(joined.id);
            return;
          }
        }
      }
      return;
    }

    // 4. SELECT TOOL
    if (currentTool === 'select') {
      // Check if clicking a transform handle on existing selection
      if (selectedBounds) {
        const handle = detectTransformHandle(p, selectedBounds, transform.scale);
        if (handle !== 'none') {
          setActiveTransformHandle(handle);
          setDragStartScenePoint(p);
          setInitialElementsState([...elements]);
          setInitialBounds(selectedBounds);
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          return;
        }
      }

      // Hit-test elements (top to bottom)
      let clickedElement: CanvasElement | null = null;
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (!el.isVisible || el.isLocked) continue;

        if (el.type === 'path') {
          if (isPointNearVectorPath(p, el)) {
            clickedElement = el;
            break;
          }
        } else {
          const b = calculateSingleElementBounds(el);
          if (isPointInRect(p, b)) {
            clickedElement = el;
            break;
          }
        }
      }

      if (clickedElement) {
        onSelectElement(clickedElement.id, e.shiftKey);
        setActiveTransformHandle('move');
        setDragStartScenePoint(p);
        setInitialElementsState([...elements]);
        const newSelected = e.shiftKey
          ? elements.filter((el) => selectedIds.includes(el.id) || el.id === clickedElement?.id)
          : [clickedElement];
        setInitialBounds(calculateCombinedBounds(newSelected));
      } else {
        onSelectElement(null);
        setActiveTransformHandle('none');
      }
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      return;
    }

    // 5. DIRECT NODE SELECTION TOOL
    if (currentTool === 'nodeSelect') {
      if (selectedPathForNodeEdit) {
        const hit = hitTestNode(p, selectedPathForNodeEdit, transform.scale);
        if (hit) {
          setSelectedNodeInfo({
            pathId: selectedPathForNodeEdit.id,
            nodeIndex: hit.nodeIndex,
            type: hit.type,
          });
          setDragStartScenePoint(p);
          setInitialElementsState([...elements]);
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          return;
        }
      }

      // Hit test path to select for node editing
      let clickedPath: VectorPathElement | null = null;
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (el.type === 'path' && el.isVisible && !el.isLocked && isPointNearVectorPath(p, el)) {
          clickedPath = el;
          break;
        }
      }

      if (clickedPath) {
        onSelectElement(clickedPath.id);
        const hit = hitTestNode(p, clickedPath, transform.scale);
        if (hit) {
          setSelectedNodeInfo({
            pathId: clickedPath.id,
            nodeIndex: hit.nodeIndex,
            type: hit.type,
          });
          setDragStartScenePoint(p);
          setInitialElementsState([...elements]);
        } else {
          setSelectedNodeInfo(null);
        }
      } else {
        onSelectElement(null);
        setSelectedNodeInfo(null);
      }
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      return;
    }

    // 6. SHAPE TOOLS (Rectangle, Rounded Rectangle, Ellipse, Polygon, Star, Line)
    const isShapeTool =
      currentTool === 'rectangle' ||
      currentTool === 'roundedRectangle' ||
      currentTool === 'circle' ||
      currentTool === 'ellipse' ||
      currentTool === 'polygon' ||
      currentTool === 'star' ||
      currentTool === 'line';

    if (isShapeTool) {
      setShapeStartPoint(p);
      setCurrentShapePoint(p);
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      return;
    }

    // 7. ANCHOR POINT TOOLS (Add Anchor, Delete Anchor, Anchor Point)
    if (currentTool === 'addAnchor' || currentTool === 'deleteAnchor' || currentTool === 'anchorPoint') {
      const activePath = elements.find(
        (el): el is VectorPathElement =>
          selectedIds.includes(el.id) && el.type === 'path' && el.isVisible && !el.isLocked
      );

      if (activePath) {
        if (currentTool === 'deleteAnchor') {
          const hit = hitTestNode(p, activePath, transform.scale);
          if (hit && hit.type === 'anchor' && activePath.nodes.length > 2) {
            const newNodes = activePath.nodes.filter((_, idx) => idx !== hit.nodeIndex);
            const updated = elements.map((el) => (el.id === activePath.id ? { ...activePath, nodes: newNodes } : el));
            onElementsChange(updated);
            return;
          }
        } else if (currentTool === 'addAnchor') {
          // Insert anchor node at click point
          const newNode: BezierNode = { anchor: p, handleIn: null, handleOut: null };
          const newNodes = [...activePath.nodes, newNode];
          const updated = elements.map((el) => (el.id === activePath.id ? { ...activePath, nodes: newNodes } : el));
          onElementsChange(updated);
          return;
        } else if (currentTool === 'anchorPoint') {
          // Toggle smooth / corner handles
          const hit = hitTestNode(p, activePath, transform.scale);
          if (hit && hit.type === 'anchor') {
            const node = activePath.nodes[hit.nodeIndex];
            const hasHandles = Boolean(node.handleIn || node.handleOut);
            const updatedNode: BezierNode = hasHandles
              ? { ...node, handleIn: null, handleOut: null }
              : {
                  ...node,
                  handleIn: { x: node.anchor.x - 30, y: node.anchor.y },
                  handleOut: { x: node.anchor.x + 30, y: node.anchor.y },
                };
            const newNodes = [...activePath.nodes];
            newNodes[hit.nodeIndex] = updatedNode;
            const updated = elements.map((el) => (el.id === activePath.id ? { ...activePath, nodes: newNodes } : el));
            onElementsChange(updated);
            return;
          }
        }
      }
    }

    // 8. FREEHAND PENCIL & BRUSH
    if (
      currentTool === 'pencil' ||
      currentTool === 'brush' ||
      currentTool === 'paintbrush' ||
      currentTool === 'smooth'
    ) {
      setActivePencilPoints([p]);
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      return;
    }

    // 9. PEN TOOL
    if (currentTool === 'pen') {
      if (activePenNodes.length > 2) {
        const first = activePenNodes[0].anchor;
        if (distanceBetween(p, first) < 18 / transform.scale) {
          onFinishPenPath(true);
          return;
        }
      }

      const newNode: BezierNode = {
        anchor: p,
        handleIn: null,
        handleOut: null,
      };
      onActivePenNodesChange([...activePenNodes, newNode]);
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      return;
    }

    // 10. VECTOR TEXT TOOLS
    if (
      currentTool === 'text' ||
      currentTool === 'type' ||
      currentTool === 'areaType' ||
      currentTool === 'typeOnPath' ||
      currentTool === 'verticalType'
    ) {
      const newText: VectorTextElement = {
        type: 'text',
        id: `text-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: `Text ${elements.filter((e) => e.type === 'text').length + 1}`,
        isVisible: true,
        isLocked: false,
        opacity: 1.0,
        position: p,
        text: 'Vector Typography',
        color: selectedColor,
        fontSize: 32,
        rotation: 0,
      };
      onElementsChange([...elements, newText]);
      onSelectElement(newText.id);
      return;
    }

    // 10.5 GRADIENT TOOL INTERACTION
    if (currentTool === 'gradient') {
      // Check if clicking near any existing gradient handle of selected paths
      for (const el of elements) {
        if (
          el.type === 'path' &&
          el.isVisible &&
          !el.isLocked &&
          el.useGradient &&
          el.gradientStart &&
          el.gradientEnd
        ) {
          const hitRadius = 14 / transform.scale;
          if (distanceBetween(p, el.gradientStart) <= hitRadius) {
            setGradientDragTarget({ pathId: el.id, handle: 'start' });
            setDragStartScenePoint(p);
            setInitialElementsState([...elements]);
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            return;
          }
          if (distanceBetween(p, el.gradientEnd) <= hitRadius) {
            setGradientDragTarget({ pathId: el.id, handle: 'end' });
            setDragStartScenePoint(p);
            setInitialElementsState([...elements]);
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            return;
          }
        }
      }

      // Check if clicking on any path to initiate or reset gradient line
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (
          el.type === 'path' &&
          el.isVisible &&
          !el.isLocked &&
          isPointNearVectorPath(p, el, 20 / transform.scale)
        ) {
          onSelectElement(el.id);
          const updated = elements.map((item) =>
            item.id === el.id
              ? {
                  ...item,
                  useGradient: true,
                  gradientStart: p,
                  gradientEnd: { x: p.x + 120, y: p.y },
                  gradientColor1: item.fillColor || selectedColor || '#387BFA',
                  gradientColor2: '#000000',
                }
              : item
          );
          onElementsChange(updated);
          setGradientDragTarget({ pathId: el.id, handle: 'end' });
          setDragStartScenePoint(p);
          setInitialElementsState(updated);
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          return;
        }
      }
    }

    // 11. LIVE PAINT BUCKET TOOL
    if (currentTool === 'livePaint') {
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (el.type === 'path' && el.isVisible && !el.isLocked && isPointNearVectorPath(p, el, 20 / transform.scale)) {
          const updated = elements.map((item) =>
            item.id === el.id ? { ...item, fillColor: fillColor || selectedColor } : item
          );
          onElementsChange(updated);
          onSelectElement(el.id);
          return;
        }
      }
    }

    // 12. EYEDROPPER TOOL
    if (currentTool === 'eyedropper') {
      let sampled = false;
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (!el.isVisible) continue;

        if (el.type === 'path' && isPointNearVectorPath(p, el, 20 / transform.scale)) {
          if (el.color) onColorChange?.(el.color);
          if (el.fillColor) onFillColorChange?.(el.fillColor);
          sampled = true;
          break;
        } else if (el.type === 'text') {
          const b = calculateSingleElementBounds(el);
          if (isPointInRect(p, b)) {
            if (el.color) onColorChange?.(el.color);
            sampled = true;
            break;
          }
        } else if (el.type === 'image') {
          const b = calculateSingleElementBounds(el);
          if (isPointInRect(p, b)) {
            sampled = true;
            break;
          }
        }
      }
      if (!sampled && isPointInRect(p, artboard)) {
        if (artboard.color) onFillColorChange?.(artboard.color);
      }
      return;
    }

    // 11. ERASER TOOL
    if (currentTool === 'eraser') {
      const remaining = elements.filter((el) => {
        if (!el.isVisible || el.isLocked) return true;
        if (el.type === 'path') return !isPointNearVectorPath(p, el, 20 / transform.scale);
        const b = calculateSingleElementBounds(el);
        return !isPointInRect(p, b);
      });
      if (remaining.length !== elements.length) {
        onElementsChange(remaining);
      }
    }
  };

  // Pointer Move
  const handlePointerMove = (e: React.PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (isPanning) {
      onTransformChange({
        ...transform,
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
      return;
    }

    const p = screenToScene(e.clientX - rect.left, e.clientY - rect.top, transform);
    setCursorPos(p);

    // 1. Marquee Selection
    if (currentTool === 'multiSelect' && marqueeStart) {
      setMarqueeCurrent(p);
      return;
    }

    // 2. Selection Transformations
    if (
      currentTool === 'select' &&
      activeTransformHandle !== 'none' &&
      dragStartScenePoint &&
      initialBounds
    ) {
      const dx = p.x - dragStartScenePoint.x;
      const dy = p.y - dragStartScenePoint.y;
      const center = {
        x: initialBounds.x + initialBounds.width / 2,
        y: initialBounds.y + initialBounds.height / 2,
      };

      if (activeTransformHandle === 'move') {
        const updated = initialElementsState.map((el) => {
          if (selectedIds.includes(el.id) && !el.isLocked) {
            return translateElement(el, dx, dy);
          }
          return el;
        });
        onElementsChange(updated);
      } else if (activeTransformHandle === 'rotate') {
        const startAngle = Math.atan2(dragStartScenePoint.y - center.y, dragStartScenePoint.x - center.x);
        const currentAngle = Math.atan2(p.y - center.y, p.x - center.x);
        const angleDelta = currentAngle - startAngle;

        const updated = initialElementsState.map((el) => {
          if (selectedIds.includes(el.id) && !el.isLocked) {
            return rotateElement(el, center, angleDelta);
          }
          return el;
        });
        onElementsChange(updated);
      } else {
        let sx = 1;
        let sy = 1;
        const origW = Math.max(1, initialBounds.width);
        const origH = Math.max(1, initialBounds.height);

        switch (activeTransformHandle) {
          case 'nw':
            sx = (origW - dx) / origW;
            sy = (origH - dy) / origH;
            break;
          case 'ne':
            sx = (origW + dx) / origW;
            sy = (origH - dy) / origH;
            break;
          case 'sw':
            sx = (origW - dx) / origW;
            sy = (origH + dy) / origH;
            break;
          case 'se':
            sx = (origW + dx) / origW;
            sy = (origH + dy) / origH;
            break;
          case 'n':
            sy = (origH - dy) / origH;
            break;
          case 's':
            sy = (origH + dy) / origH;
            break;
          case 'w':
            sx = (origW - dx) / origW;
            break;
          case 'e':
            sx = (origW + dx) / origW;
            break;
        }

        if (e.shiftKey) {
          const uniform = Math.max(Math.abs(sx), Math.abs(sy));
          sx = sx < 0 ? -uniform : uniform;
          sy = sy < 0 ? -uniform : uniform;
        }

        const updated = initialElementsState.map((el) => {
          if (selectedIds.includes(el.id) && !el.isLocked) {
            return scaleElement(el, center, sx, sy);
          }
          return el;
        });
        onElementsChange(updated);
      }
      return;
    }

    // 2.5 Gradient Handle Drag
    if (gradientDragTarget && dragStartScenePoint) {
      const updated = elements.map((el) => {
        if (el.id === gradientDragTarget.pathId && el.type === 'path') {
          if (gradientDragTarget.handle === 'start') {
            return { ...el, gradientStart: p };
          } else if (gradientDragTarget.handle === 'end') {
            return { ...el, gradientEnd: p };
          }
        }
        return el;
      });
      onElementsChange(updated);
      return;
    }

    // 3. Node Editing Movement
    if (currentTool === 'nodeSelect' && selectedNodeInfo && dragStartScenePoint) {
      const dx = p.x - dragStartScenePoint.x;
      const dy = p.y - dragStartScenePoint.y;

      const updated = initialElementsState.map((el) => {
        if (el.id === selectedNodeInfo.pathId && el.type === 'path') {
          const path = el as VectorPathElement;
          const nodes = [...path.nodes];
          const target = { ...nodes[selectedNodeInfo.nodeIndex] };

          if (selectedNodeInfo.type === 'anchor') {
            target.anchor = { x: target.anchor.x + dx, y: target.anchor.y + dy };
            if (target.handleIn) {
              target.handleIn = { x: target.handleIn.x + dx, y: target.handleIn.y + dy };
            }
            if (target.handleOut) {
              target.handleOut = { x: target.handleOut.x + dx, y: target.handleOut.y + dy };
            }
          } else if (selectedNodeInfo.type === 'handleIn') {
            const cur = target.handleIn || target.anchor;
            target.handleIn = { x: cur.x + dx, y: cur.y + dy };
          } else if (selectedNodeInfo.type === 'handleOut') {
            const cur = target.handleOut || target.anchor;
            target.handleOut = { x: cur.x + dx, y: cur.y + dy };
          }

          nodes[selectedNodeInfo.nodeIndex] = target;
          return { ...path, nodes };
        }
        return el;
      });

      onElementsChange(updated);
      return;
    }

    // 4. Shapes Live Update
    if (isShapeTool && shapeStartPoint) {
      setCurrentShapePoint(p);
      return;
    }

    // 5. Pencil / Brush Live Update
    if (
      (currentTool === 'pencil' ||
        currentTool === 'brush' ||
        currentTool === 'paintbrush' ||
        currentTool === 'smooth') &&
      activePencilPoints.length > 0
    ) {
      const last = activePencilPoints[activePencilPoints.length - 1];
      if (distanceBetween(p, last) > 3 / transform.scale) {
        setActivePencilPoints((prev) => [...prev, p]);
      }
      return;
    }

    // 6. Pen Live Dragging
    if (currentTool === 'pen' && e.buttons === 1 && activePenNodes.length > 0) {
      const lastIdx = activePenNodes.length - 1;
      const lastNode = activePenNodes[lastIdx];
      const dx = p.x - lastNode.anchor.x;
      const dy = p.y - lastNode.anchor.y;

      const updated = [...activePenNodes];
      updated[lastIdx] = {
        ...lastNode,
        handleOut: { x: lastNode.anchor.x + dx, y: lastNode.anchor.y + dy },
        handleIn: { x: lastNode.anchor.x - dx, y: lastNode.anchor.y - dy },
      };
      onActivePenNodesChange(updated);
    }
  };

  // Pointer Up
  const handlePointerUp = (e: React.PointerEvent) => {
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);

    if (isPanning) {
      setIsPanning(false);
      return;
    }

    // 1. Commit Marquee Multi-Select
    if (
      (currentTool === 'multiSelect' ||
        currentTool === 'lasso' ||
        currentTool === 'groupSelection') &&
      marqueeStart &&
      marqueeCurrent
    ) {
      const minX = Math.min(marqueeStart.x, marqueeCurrent.x);
      const maxX = Math.max(marqueeStart.x, marqueeCurrent.x);
      const minY = Math.min(marqueeStart.y, marqueeCurrent.y);
      const maxY = Math.max(marqueeStart.y, marqueeCurrent.y);
      const marqueeRect: Rect = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };

      const intersectingIds = elements
        .filter((el) => {
          if (!el.isVisible || el.isLocked) return false;
          const b = calculateSingleElementBounds(el);
          return (
            b.x < marqueeRect.x + marqueeRect.width &&
            b.x + b.width > marqueeRect.x &&
            b.y < marqueeRect.y + marqueeRect.height &&
            b.y + b.height > marqueeRect.y
          );
        })
        .map((el) => el.id);

      if (intersectingIds.length > 0) {
        intersectingIds.forEach((id) => onSelectElement(id, true));
      } else {
        onSelectElement(null);
      }
      setMarqueeStart(null);
      setMarqueeCurrent(null);
    }

    // 2. Commit Shape
    if (isShapeTool && shapeStartPoint && currentShapePoint) {
      const w = Math.abs(currentShapePoint.x - shapeStartPoint.x);
      const h = Math.abs(currentShapePoint.y - shapeStartPoint.y);

      if (w > 3 || h > 3 || currentTool === 'line') {
        const count = elements.length + 1;
        let newShape: VectorPathElement;
        if (currentTool === 'rectangle') {
          newShape = createRectanglePath(shapeStartPoint, currentShapePoint, selectedColor, fillColor, strokeWidth, count);
        } else if (currentTool === 'roundedRectangle') {
          newShape = createRoundedRectanglePath(shapeStartPoint, currentShapePoint, selectedColor, fillColor, strokeWidth, 16, count);
        } else if (currentTool === 'circle' || currentTool === 'ellipse') {
          newShape = createCirclePath(shapeStartPoint, currentShapePoint, selectedColor, fillColor, strokeWidth, count);
        } else if (currentTool === 'polygon') {
          newShape = createPolygonPath(shapeStartPoint, currentShapePoint, selectedColor, fillColor, strokeWidth, 6, count);
        } else if (currentTool === 'star') {
          newShape = createStarPath(shapeStartPoint, currentShapePoint, selectedColor, fillColor, strokeWidth, 5, count);
        } else if (currentTool === 'line') {
          newShape = createLinePath(shapeStartPoint, currentShapePoint, selectedColor, strokeWidth, count);
        } else {
          newShape = createRectanglePath(shapeStartPoint, currentShapePoint, selectedColor, fillColor, strokeWidth, count);
        }

        onElementsChange([...elements, newShape]);
        onSelectElement(newShape.id);
      }
      setShapeStartPoint(null);
      setCurrentShapePoint(null);
    }

    // 3. Commit Pencil / Brush with Smoothness
    if ((currentTool === 'pencil' || currentTool === 'brush') && activePencilPoints.length > 1) {
      const smoothness = toolSettings?.pencilSmoothness ?? 0.85;
      const nodes: BezierNode[] = smoothPencilPoints(activePencilPoints, smoothness);

      const effectiveStrokeWidth =
        currentTool === 'brush' ? (toolSettings?.brushSize || strokeWidth * 1.5) : strokeWidth;

      const newPath: VectorPathElement = {
        type: 'path',
        id: `freehand-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: `${currentTool === 'brush' ? 'Brush' : 'Pencil'} ${elements.length + 1}`,
        isVisible: true,
        isLocked: false,
        opacity: 1.0,
        nodes,
        color: selectedColor,
        strokeWidth: effectiveStrokeWidth,
        fillColor: null,
        isClosed: false,
      };

      onElementsChange([...elements, newPath]);
      onSelectElement(newPath.id);
      setActivePencilPoints([]);
    }

    // 4. Release Transform Handlers
    setActiveTransformHandle('none');
    setDragStartScenePoint(null);
    setGradientDragTarget(null);
  };

  // Cursor styling based on state
  const getCursorStyle = () => {
    if (isPanning || isSpacePressed) return 'grab';
    if (currentTool === 'panZoom') return 'grab';
    if (currentTool === 'select') {
      if (activeTransformHandle === 'move') return 'grabbing';
      if (activeTransformHandle === 'rotate') return 'crosshair';
      if (['nw', 'se'].includes(activeTransformHandle)) return 'nwse-resize';
      if (['ne', 'sw'].includes(activeTransformHandle)) return 'nesw-resize';
      if (['n', 's'].includes(activeTransformHandle)) return 'ns-resize';
      if (['w', 'e'].includes(activeTransformHandle)) return 'ew-resize';
      return 'default';
    }
    if (currentTool === 'multiSelect') return 'crosshair';
    if (currentTool === 'nodeSelect') return 'default';
    if (currentTool === 'nodeEraser') return 'not-allowed';
    if (currentTool === 'joinTool') return 'pointer';
    if (currentTool === 'pen') return 'crosshair';
    if (currentTool === 'pencil' || currentTool === 'brush') return 'crosshair';
    if (['rectangle', 'circle', 'star'].includes(currentTool)) return 'crosshair';
    if (currentTool === 'text') return 'text';
    if (currentTool === 'eyedropper') return 'copy';
    if (currentTool === 'eraser') return 'pointer';
    return 'default';
  };

  const getPasteboardBg = () => {
    switch (pasteboardTheme) {
      case 'dark':
        return 'bg-[#18181c]';
      case 'transparent':
        return 'bg-neutral-800';
      case 'light':
      default:
        return 'bg-[#E4E9F2]';
    }
  };

  return (
    <div
      ref={containerRef}
      id="murzai-vector-canvas"
      className={`relative w-full h-full overflow-hidden select-none touch-none ${getPasteboardBg()}`}
      style={{ cursor: getCursorStyle() }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* SVG Canvas Root with transform zoom/pan */}
      <svg
        id="vector-scene-svg"
        className="w-full h-full absolute inset-0 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Grid Patterns */}
          <pattern id="grid-dots" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="12" r="1.25" fill="rgba(100, 116, 139, 0.35)" />
          </pattern>
          <pattern id="grid-lines" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(100, 116, 139, 0.2)" strokeWidth="1" />
          </pattern>
          <pattern id="grid-isometric" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 0 20 L 20 0 L 40 20 L 20 40 Z" fill="none" stroke="rgba(100, 116, 139, 0.2)" strokeWidth="1" />
          </pattern>
          <pattern id="grid-blueprint" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#1e3a8a" opacity="0.04" />
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(56, 123, 250, 0.25)" strokeWidth="1" />
          </pattern>

          {/* Dynamic SVG Filter Definitions */}
          <filter id="canvas-drop-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="6" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.28" />
          </filter>

          {/* Dynamic Linear Gradients for Vector Elements */}
          {elements.map((elem) => {
            if (
              elem.type === 'path' &&
              elem.useGradient &&
              elem.gradientStart &&
              elem.gradientEnd
            ) {
              return (
                <linearGradient
                  key={`grad-def-${elem.id}`}
                  id={`gradient-${elem.id}`}
                  x1={elem.gradientStart.x}
                  y1={elem.gradientStart.y}
                  x2={elem.gradientEnd.x}
                  y2={elem.gradientEnd.y}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor={elem.gradientColor1 || '#ffffff'} />
                  <stop offset="100%" stopColor={elem.gradientColor2 || '#000000'} />
                </linearGradient>
              );
            }
            return null;
          })}
        </defs>

        {/* Global Scaled Canvas Viewport Group */}
        <g
          id="canvas-viewport-group"
          transform={`matrix(${transform.scale} 0 0 ${transform.scale} ${transform.x} ${transform.y})`}
        >
          {/* 1. Grid Background Layer */}
          {gridType !== 'none' && (
            <rect
              id="canvas-grid-surface"
              x={-5000}
              y={-5000}
              width={10000}
              height={10000}
              fill={`url(#grid-${gridType})`}
            />
          )}

          {/* 2. Artboard / Canvas Bounds Card */}
          <g id="artboard-group">
            {/* Soft Ambient drop shadow */}
            <rect
              id="artboard-shadow"
              x={artboard.x}
              y={artboard.y}
              width={artboard.width}
              height={artboard.height}
              rx={12}
              fill="rgba(0, 0, 0, 0.08)"
              transform="translate(4, 8)"
            />

            {/* Artboard Sheet */}
            <rect
              id="artboard-surface"
              x={artboard.x}
              y={artboard.y}
              width={artboard.width}
              height={artboard.height}
              rx={4}
              fill={artboard.color}
              stroke="rgba(0, 0, 0, 0.12)"
              strokeWidth={1 / transform.scale}
              style={{
                filter: 'drop-shadow(0 18px 36px rgba(0, 0, 0, 0.22))',
              }}
            />
          </g>

          {/* 3. Render Completed Vector Elements */}
          <g id="canvas-elements-layer">
            {elements.map((elem, idx) => {
              if (!elem.isVisible) return null;

              const filterStyle = elem.hasShadow
                ? 'url(#canvas-drop-shadow)'
                : elem.blurRadius && elem.blurRadius > 0
                ? `blur(${elem.blurRadius}px)`
                : undefined;

              if (elem.type === 'path') {
                const d = vectorPathToSvgD(elem);
                if (!d) return null;

                const fillAttr =
                  elem.useGradient && elem.gradientStart && elem.gradientEnd
                    ? `url(#gradient-${elem.id})`
                    : elem.isClosed && elem.fillColor
                    ? elem.fillColor
                    : 'none';

                return (
                  <path
                    key={`elem-path-${elem.id || 'p'}-${idx}`}
                    id={`svg-path-${elem.id}`}
                    d={d}
                    fill={fillAttr}
                    stroke={elem.color}
                    strokeWidth={elem.strokeWidth}
                    strokeLinecap={elem.strokeCap || 'round'}
                    strokeLinejoin={elem.strokeJoin || 'round'}
                    strokeDasharray={elem.strokeDashArray || undefined}
                    opacity={elem.opacity}
                    filter={elem.hasShadow ? 'url(#canvas-drop-shadow)' : undefined}
                    style={{
                      mixBlendMode: elem.blendMode && elem.blendMode !== 'normal' ? elem.blendMode : undefined,
                      filter: elem.blurRadius && elem.blurRadius > 0 ? `blur(${elem.blurRadius}px)` : undefined,
                    }}
                  />
                );
              }

              if (elem.type === 'image') {
                const rotDeg = elem.rotation ? (elem.rotation * 180) / Math.PI : 0;
                const cx = elem.rect.x + elem.rect.width / 2;
                const cy = elem.rect.y + elem.rect.height / 2;
                const transformStr = rotDeg !== 0 ? `rotate(${rotDeg}, ${cx}, ${cy})` : undefined;

                return (
                  <image
                    key={`elem-img-${elem.id || 'img'}-${idx}`}
                    id={`svg-img-${elem.id}`}
                    x={elem.rect.x}
                    y={elem.rect.y}
                    width={elem.rect.width}
                    height={elem.rect.height}
                    href={elem.base64Data ? `data:image/png;base64,${elem.base64Data}` : elem.src}
                    opacity={elem.opacity}
                    transform={transformStr}
                    filter={elem.hasShadow ? 'url(#canvas-drop-shadow)' : undefined}
                    style={{
                      mixBlendMode: elem.blendMode && elem.blendMode !== 'normal' ? elem.blendMode : undefined,
                      filter: elem.blurRadius && elem.blurRadius > 0 ? `blur(${elem.blurRadius}px)` : undefined,
                    }}
                  />
                );
              }

              if (elem.type === 'text') {
                const rotDeg = elem.rotation ? (elem.rotation * 180) / Math.PI : 0;
                const transformStr = rotDeg !== 0 ? `rotate(${rotDeg}, ${elem.position.x}, ${elem.position.y})` : undefined;

                return (
                  <text
                    key={`elem-text-${elem.id || 'txt'}-${idx}`}
                    id={`svg-text-${elem.id}`}
                    x={elem.position.x}
                    y={elem.position.y}
                    fill={elem.color}
                    fontSize={elem.fontSize}
                    fontFamily={elem.fontFamily || 'system-ui, sans-serif'}
                    fontWeight={elem.fontWeight || '600'}
                    opacity={elem.opacity}
                    transform={transformStr}
                    filter={elem.hasShadow ? 'url(#canvas-drop-shadow)' : undefined}
                    style={{
                      mixBlendMode: elem.blendMode && elem.blendMode !== 'normal' ? elem.blendMode : undefined,
                      filter: elem.blurRadius && elem.blurRadius > 0 ? `blur(${elem.blurRadius}px)` : undefined,
                    }}
                  >
                    {elem.text}
                  </text>
                );
              }

              return null;
            })}
          </g>

          {/* 4. Live Freehand Pencil / Brush Stroke Preview */}
          {activePencilPoints.length > 1 && (
            <path
              d={pencilPointsToSvgD(activePencilPoints)}
              fill="none"
              stroke={selectedColor}
              strokeWidth={currentTool === 'brush' ? (toolSettings?.brushSize || strokeWidth * 1.5) : strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.85}
            />
          )}

          {/* 5. Live Shape Creation Drag Preview */}
          {shapeStartPoint && currentShapePoint && (
            <g id="live-shape-preview">
              {(currentTool === 'rectangle' || currentTool === 'roundedRectangle') && (
                <rect
                  x={Math.min(shapeStartPoint.x, currentShapePoint.x)}
                  y={Math.min(shapeStartPoint.y, currentShapePoint.y)}
                  width={Math.abs(currentShapePoint.x - shapeStartPoint.x)}
                  height={Math.abs(currentShapePoint.y - shapeStartPoint.y)}
                  rx={currentTool === 'roundedRectangle' ? 16 : 0}
                  fill={fillColor || 'none'}
                  stroke={selectedColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray="4 4"
                />
              )}
              {(currentTool === 'circle' || currentTool === 'ellipse') && (
                <ellipse
                  cx={(shapeStartPoint.x + currentShapePoint.x) / 2}
                  cy={(shapeStartPoint.y + currentShapePoint.y) / 2}
                  rx={Math.abs(currentShapePoint.x - shapeStartPoint.x) / 2}
                  ry={Math.abs(currentShapePoint.y - shapeStartPoint.y) / 2}
                  fill={fillColor || 'none'}
                  stroke={selectedColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray="4 4"
                />
              )}
              {currentTool === 'line' && (
                <line
                  x1={shapeStartPoint.x}
                  y1={shapeStartPoint.y}
                  x2={currentShapePoint.x}
                  y2={currentShapePoint.y}
                  stroke={selectedColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray="4 4"
                />
              )}
              {(currentTool === 'star' || currentTool === 'polygon') && (
                <rect
                  x={Math.min(shapeStartPoint.x, currentShapePoint.x)}
                  y={Math.min(shapeStartPoint.y, currentShapePoint.y)}
                  width={Math.abs(currentShapePoint.x - shapeStartPoint.x)}
                  height={Math.abs(currentShapePoint.y - shapeStartPoint.y)}
                  fill="none"
                  stroke={selectedColor}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
              )}
            </g>
          )}

          {/* 6. Marquee Multi-Select Bounding Box Preview */}
          {marqueeStart && marqueeCurrent && (
            <rect
              id="marquee-selection-box"
              x={Math.min(marqueeStart.x, marqueeCurrent.x)}
              y={Math.min(marqueeStart.y, marqueeCurrent.y)}
              width={Math.abs(marqueeCurrent.x - marqueeStart.x)}
              height={Math.abs(marqueeCurrent.y - marqueeStart.y)}
              fill="rgba(56, 123, 250, 0.15)"
              stroke="#387BFA"
              strokeWidth={1.5 / transform.scale}
              strokeDasharray="4 4"
            />
          )}

          {/* 7. Active Pen Tool Bézier Construction Lines */}
          {currentTool === 'pen' && activePenNodes.length > 0 && (
            <g id="active-pen-preview">
              <path
                d={vectorPathToSvgD({
                  nodes: activePenNodes,
                  isClosed: false,
                })}
                fill="none"
                stroke={selectedColor}
                strokeWidth={strokeWidth}
                strokeDasharray="4 4"
              />

              {/* Rubberband to mouse cursor */}
              <line
                x1={activePenNodes[activePenNodes.length - 1].anchor.x}
                y1={activePenNodes[activePenNodes.length - 1].anchor.y}
                x2={cursorPos.x}
                y2={cursorPos.y}
                stroke={selectedColor}
                strokeWidth={1.5 / transform.scale}
                strokeDasharray="2 2"
              />

              {/* Anchors and handles */}
              {activePenNodes.map((node, i) => (
                <g key={`pen-node-${i}`}>
                  <circle
                    cx={node.anchor.x}
                    cy={node.anchor.y}
                    r={5 / transform.scale}
                    fill={i === 0 ? '#10b981' : '#387BFA'}
                    stroke="#ffffff"
                    strokeWidth={1.5 / transform.scale}
                  />
                  {node.handleIn && (
                    <>
                      <line
                        x1={node.anchor.x}
                        y1={node.anchor.y}
                        x2={node.handleIn.x}
                        y2={node.handleIn.y}
                        stroke="#387BFA"
                        strokeWidth={1 / transform.scale}
                      />
                      <circle
                        cx={node.handleIn.x}
                        cy={node.handleIn.y}
                        r={3.5 / transform.scale}
                        fill="#ffffff"
                        stroke="#387BFA"
                        strokeWidth={1 / transform.scale}
                      />
                    </>
                  )}
                  {node.handleOut && (
                    <>
                      <line
                        x1={node.anchor.x}
                        y1={node.anchor.y}
                        x2={node.handleOut.x}
                        y2={node.handleOut.y}
                        stroke="#387BFA"
                        strokeWidth={1 / transform.scale}
                      />
                      <circle
                        cx={node.handleOut.x}
                        cy={node.handleOut.y}
                        r={3.5 / transform.scale}
                        fill="#ffffff"
                        stroke="#387BFA"
                        strokeWidth={1 / transform.scale}
                      />
                    </>
                  )}
                </g>
              ))}
            </g>
          )}

          {/* 8. Selection Bounding Box & 8 Transform Handles */}
          {currentTool === 'select' && selectedBounds && (
            <g id="selection-overlay-group">
              {/* Primary bounding frame */}
              <rect
                id="selection-bounding-box"
                x={selectedBounds.x}
                y={selectedBounds.y}
                width={selectedBounds.width}
                height={selectedBounds.height}
                fill="none"
                stroke="#387BFA"
                strokeWidth={1.5 / transform.scale}
              />

              {/* 8 Scale Corner/Edge Grippers */}
              {[
                { name: 'nw', x: selectedBounds.x, y: selectedBounds.y },
                { name: 'n', x: selectedBounds.x + selectedBounds.width / 2, y: selectedBounds.y },
                { name: 'ne', x: selectedBounds.x + selectedBounds.width, y: selectedBounds.y },
                { name: 'e', x: selectedBounds.x + selectedBounds.width, y: selectedBounds.y + selectedBounds.height / 2 },
                { name: 'se', x: selectedBounds.x + selectedBounds.width, y: selectedBounds.y + selectedBounds.height },
                { name: 's', x: selectedBounds.x + selectedBounds.width / 2, y: selectedBounds.y + selectedBounds.height },
                { name: 'sw', x: selectedBounds.x, y: selectedBounds.y + selectedBounds.height },
                { name: 'w', x: selectedBounds.x, y: selectedBounds.y + selectedBounds.height / 2 },
              ].map((h) => (
                <rect
                  key={`handle-${h.name}`}
                  x={h.x - 4.5 / transform.scale}
                  y={h.y - 4.5 / transform.scale}
                  width={9 / transform.scale}
                  height={9 / transform.scale}
                  fill="#ffffff"
                  stroke="#387BFA"
                  strokeWidth={1.5 / transform.scale}
                  className="transition-transform hover:scale-125"
                />
              ))}

              {/* Rotation Handle on Top Stem */}
              <line
                x1={selectedBounds.x + selectedBounds.width / 2}
                y1={selectedBounds.y}
                x2={selectedBounds.x + selectedBounds.width / 2}
                y2={selectedBounds.y - 22 / transform.scale}
                stroke="#387BFA"
                strokeWidth={1.5 / transform.scale}
              />
              <circle
                cx={selectedBounds.x + selectedBounds.width / 2}
                cy={selectedBounds.y - 22 / transform.scale}
                r={5 / transform.scale}
                fill="#387BFA"
                stroke="#ffffff"
                strokeWidth={1.5 / transform.scale}
              />
            </g>
          )}

          {/* 9. Direct Node Selection Anchors & Tangents Overlay */}
          {currentTool === 'nodeSelect' && selectedPathForNodeEdit && (
            <g id="node-editor-overlay">
              {selectedPathForNodeEdit.nodes.map((node, i) => (
                <g key={`edit-node-${i}`}>
                  {/* Anchor Handle In & Out Lines */}
                  {node.handleIn && (
                    <line
                      x1={node.anchor.x}
                      y1={node.anchor.y}
                      x2={node.handleIn.x}
                      y2={node.handleIn.y}
                      stroke="#387BFA"
                      strokeWidth={1 / transform.scale}
                    />
                  )}
                  {node.handleOut && (
                    <line
                      x1={node.anchor.x}
                      y1={node.anchor.y}
                      x2={node.handleOut.x}
                      y2={node.handleOut.y}
                      stroke="#387BFA"
                      strokeWidth={1 / transform.scale}
                    />
                  )}

                  {/* Handle Points */}
                  {node.handleIn && (
                    <circle
                      cx={node.handleIn.x}
                      cy={node.handleIn.y}
                      r={3.5 / transform.scale}
                      fill="#ffffff"
                      stroke="#387BFA"
                      strokeWidth={1 / transform.scale}
                    />
                  )}
                  {node.handleOut && (
                    <circle
                      cx={node.handleOut.x}
                      cy={node.handleOut.y}
                      r={3.5 / transform.scale}
                      fill="#ffffff"
                      stroke="#387BFA"
                      strokeWidth={1 / transform.scale}
                    />
                  )}

                  {/* Anchor Square Node */}
                  <rect
                    x={node.anchor.x - 4.5 / transform.scale}
                    y={node.anchor.y - 4.5 / transform.scale}
                    width={9 / transform.scale}
                    height={9 / transform.scale}
                    fill={selectedNodeInfo?.nodeIndex === i ? '#387BFA' : '#ffffff'}
                    stroke="#387BFA"
                    strokeWidth={1.5 / transform.scale}
                  />
                </g>
              ))}
            </g>
          )}

          {/* 10. Gradient Vector Control Handle Overlay */}
          {elements.map((elem) => {
            if (
              elem.type === 'path' &&
              elem.isVisible &&
              elem.useGradient &&
              elem.gradientStart &&
              elem.gradientEnd &&
              (selectedIds.includes(elem.id) || currentTool === 'gradient')
            ) {
              const midX = (elem.gradientStart.x + elem.gradientEnd.x) / 2;
              const midY = (elem.gradientStart.y + elem.gradientEnd.y) / 2 - 20 / transform.scale;

              return (
                <g key={`gradient-handles-${elem.id}`} id={`gradient-ctrl-${elem.id}`}>
                  {/* Connecting vector line */}
                  <line
                    x1={elem.gradientStart.x}
                    y1={elem.gradientStart.y}
                    x2={elem.gradientEnd.x}
                    y2={elem.gradientEnd.y}
                    stroke="#ffffff"
                    strokeWidth={2 / transform.scale}
                    strokeDasharray="3 3"
                  />
                  {/* Gradient Start Handle */}
                  <circle
                    cx={elem.gradientStart.x}
                    cy={elem.gradientStart.y}
                    r={8 / transform.scale}
                    fill={elem.gradientColor1 || '#ffffff'}
                    stroke="#000000"
                    strokeWidth={1.5 / transform.scale}
                    className="cursor-crosshair"
                  />
                  {/* Gradient End Handle */}
                  <circle
                    cx={elem.gradientEnd.x}
                    cy={elem.gradientEnd.y}
                    r={8 / transform.scale}
                    fill={elem.gradientColor2 || '#000000'}
                    stroke="#ffffff"
                    strokeWidth={1.5 / transform.scale}
                    className="cursor-crosshair"
                  />
                  {/* Center Type Indicator "L" */}
                  <circle
                    cx={midX}
                    cy={midY}
                    r={12 / transform.scale}
                    fill="rgba(0, 0, 0, 0.85)"
                    stroke="#ffffff"
                    strokeWidth={1 / transform.scale}
                  />
                  <text
                    x={midX}
                    y={midY + 4 / transform.scale}
                    fill="#ffffff"
                    fontSize={11 / transform.scale}
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    L
                  </text>
                </g>
              );
            }
            return null;
          })}
        </g>
      </svg>
    </div>
  );
};
