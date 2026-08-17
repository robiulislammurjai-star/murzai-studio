import {
  Point,
  Rect,
  TransformState,
  CanvasElement,
  VectorPathElement,
  VectorImageElement,
  VectorTextElement,
  BezierNode,
  TransformHandle,
} from '../types';

/**
 * Converts screen coordinates (mouse/touch event) to canvas scene coordinates
 */
export function screenToScene(
  screenX: number,
  screenY: number,
  transform: TransformState
): Point {
  return {
    x: (screenX - transform.x) / transform.scale,
    y: (screenY - transform.y) / transform.scale,
  };
}

/**
 * Converts canvas scene coordinates back to screen coordinates
 */
export function sceneToScreen(
  scenePoint: Point,
  transform: TransformState
): Point {
  return {
    x: scenePoint.x * transform.scale + transform.x,
    y: scenePoint.y * transform.scale + transform.y,
  };
}

/**
 * Generates an SVG path data string (d attribute) from a VectorPath with Bézier nodes
 * Uses standard cubicTo Bézier curve interpolation.
 */
export function vectorPathToSvgD(path: { nodes: BezierNode[]; isClosed?: boolean }): string {
  const { nodes, isClosed } = path;
  if (!nodes || nodes.length === 0) return '';
  if (nodes.length === 1) {
    const p = nodes[0].anchor;
    return `M ${p.x.toFixed(2)} ${p.y.toFixed(2)} L ${(p.x + 0.01).toFixed(2)} ${(p.y + 0.01).toFixed(2)}`;
  }

  let d = `M ${nodes[0].anchor.x.toFixed(2)} ${nodes[0].anchor.y.toFixed(2)}`;

  for (let i = 0; i < nodes.length - 1; i++) {
    const current = nodes[i];
    const next = nodes[i + 1];

    const cp1 = current.handleOut ?? current.anchor;
    const cp2 = next.handleIn ?? next.anchor;

    d += ` C ${cp1.x.toFixed(2)} ${cp1.y.toFixed(2)}, ${cp2.x.toFixed(2)} ${cp2.y.toFixed(2)}, ${next.anchor.x.toFixed(2)} ${next.anchor.y.toFixed(2)}`;
  }

  if (isClosed && nodes.length > 2) {
    const last = nodes[nodes.length - 1];
    const first = nodes[0];

    const cp1 = last.handleOut ?? last.anchor;
    const cp2 = first.handleIn ?? first.anchor;

    d += ` C ${cp1.x.toFixed(2)} ${cp1.y.toFixed(2)}, ${cp2.x.toFixed(2)} ${cp2.y.toFixed(2)}, ${first.anchor.x.toFixed(2)} ${first.anchor.y.toFixed(2)} Z`;
  }

  return d;
}

/**
 * Generates an SVG path string from live pencil / brush points with smoothing
 */
export function pencilPointsToSvgD(points: Point[]): string {
  if (!points || points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} L ${(points[0].x + 0.01).toFixed(2)} ${(points[0].y + 0.01).toFixed(2)}`;
  }
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} L ${points[1].x.toFixed(2)} ${points[1].y.toFixed(2)}`;
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i].x + points[i + 1].x) / 2;
    const yc = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(2)} ${points[i].y.toFixed(2)}, ${xc.toFixed(2)} ${yc.toFixed(2)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`;
  return d;
}

/**
 * Calculates Euclidean distance between two points
 */
export function distanceBetween(p1: Point, p2: Point): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

/**
 * Scale point relative to origin
 */
export function scalePoint(p: Point, origin: Point, sx: number, sy: number): Point {
  return {
    x: origin.x + (p.x - origin.x) * sx,
    y: origin.y + (p.y - origin.y) * sy,
  };
}

/**
 * Rotate point around origin by angle (radians)
 */
export function rotatePoint(p: Point, origin: Point, angle: number): Point {
  const dx = p.x - origin.x;
  const dy = p.y - origin.y;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: origin.x + (dx * cos - dy * sin),
    y: origin.y + (dx * sin + dy * cos),
  };
}

/**
 * Computes bounding rectangle of an individual canvas element
 */
export function calculateSingleElementBounds(element: CanvasElement): Rect {
  if (element.type === 'image') {
    return { ...element.rect };
  }

  if (element.type === 'text') {
    const width = Math.max(40, element.text.length * (element.fontSize * 0.6));
    const height = element.fontSize * 1.2;
    return {
      x: element.position.x,
      y: element.position.y - element.fontSize * 0.9,
      width,
      height,
    };
  }

  // Path element
  if (!element.nodes || element.nodes.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of element.nodes) {
    const pts = [node.anchor, node.handleIn, node.handleOut].filter(Boolean) as Point[];
    for (const pt of pts) {
      if (pt.x < minX) minX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y > maxY) maxY = pt.y;
    }
  }

  if (minX === Infinity) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  const pad = element.strokeWidth > 10 ? element.strokeWidth / 2 : 4;
  minX -= pad;
  minY -= pad;
  maxX += pad;
  maxY += pad;

  return {
    x: minX,
    y: minY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

/**
 * Computes unified bounding rectangle across multiple canvas elements
 */
export function calculateCombinedBounds(elements: CanvasElement[]): Rect | null {
  const safeElements = Array.isArray(elements) ? elements : [];
  const visible = safeElements.filter((e) => e && e.isVisible);
  if (visible.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const elem of visible) {
    const b = calculateSingleElementBounds(elem);
    if (b.x < minX) minX = b.x;
    if (b.y < minY) minY = b.y;
    if (b.x + b.width > maxX) maxX = b.x + b.width;
    if (b.y + b.height > maxY) maxY = b.y + b.height;
  }

  if (minX === Infinity) return null;

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Calculates bounds of currently selected elements
 */
export function calculateSelectionBounds(
  elements: CanvasElement[],
  selectedIds: string[]
): Rect | null {
  const safeElements = Array.isArray(elements) ? elements : [];
  const safeIds = Array.isArray(selectedIds) ? selectedIds : [];
  const selected = safeElements.filter((e) => e && safeIds.includes(e.id) && e.isVisible);
  return calculateCombinedBounds(selected);
}

/**
 * Checks if a point is inside a Rect
 */
export function isPointInRect(point: Point, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

/**
 * Distance from point to line segment squared
 */
function distToSegmentSquared(p: Point, v: Point, w: Point): number {
  const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
  if (l2 === 0) return (p.x - v.x) ** 2 + (p.y - v.y) ** 2;
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return (
    (p.x - (v.x + t * (w.x - v.x))) ** 2 +
    (p.y - (v.y + t * (w.y - v.y))) ** 2
  );
}

/**
 * Checks if a point hits near a vector path
 */
export function isPointNearVectorPath(
  point: Point,
  path: VectorPathElement,
  tolerance = 14
): boolean {
  const threshold = tolerance + path.strokeWidth / 2;
  const thresholdSq = threshold * threshold;

  // Check fill bounds if closed and has fill
  if (path.isClosed && path.fillColor) {
    const bounds = calculateSingleElementBounds(path);
    if (isPointInRect(point, bounds)) {
      return true;
    }
  }

  for (let i = 0; i < path.nodes.length; i++) {
    const current = path.nodes[i];
    const distSq = (point.x - current.anchor.x) ** 2 + (point.y - current.anchor.y) ** 2;
    if (distSq <= thresholdSq) return true;

    if (i < path.nodes.length - 1) {
      const next = path.nodes[i + 1];
      const segDistSq = distToSegmentSquared(point, current.anchor, next.anchor);
      if (segDistSq <= thresholdSq) return true;
    }
  }

  if (path.isClosed && path.nodes.length > 2) {
    const first = path.nodes[0];
    const last = path.nodes[path.nodes.length - 1];
    const segDistSq = distToSegmentSquared(point, last.anchor, first.anchor);
    if (segDistSq <= thresholdSq) return true;
  }

  return false;
}

/**
 * Detects if a point hits any transform handle on a bounding box
 */
export function detectTransformHandle(point: Point, bounds: Rect, scale = 1.0): TransformHandle {
  const handleRadius = Math.max(12, 14 / scale);
  const cx = bounds.x + bounds.width / 2;
  const cy = bounds.y + bounds.height / 2;

  // 1. Rotation handle (circle 32px above top center)
  const rotHandlePos: Point = { x: cx, y: bounds.y - 32 / scale };
  if (distanceBetween(point, rotHandlePos) <= handleRadius) {
    return 'rotate';
  }

  // 2. Top-Left scale handle
  const tl: Point = { x: bounds.x, y: bounds.y };
  if (distanceBetween(point, tl) <= handleRadius) {
    return 'scaleTopLeft';
  }

  // 3. Top-Right scale handle
  const tr: Point = { x: bounds.x + bounds.width, y: bounds.y };
  if (distanceBetween(point, tr) <= handleRadius) {
    return 'scaleTopRight';
  }

  // 4. Bottom-Left scale handle
  const bl: Point = { x: bounds.x, y: bounds.y + bounds.height };
  if (distanceBetween(point, bl) <= handleRadius) {
    return 'scaleBottomLeft';
  }

  // 5. Bottom-Right scale handle
  const br: Point = { x: bounds.x + bounds.width, y: bounds.y + bounds.height };
  if (distanceBetween(point, br) <= handleRadius) {
    return 'scaleBottomRight';
  }

  // 6. Body Move handle
  if (isPointInRect(point, bounds)) {
    return 'move';
  }

  return 'none';
}

/**
 * Translates a CanvasElement by delta dx, dy
 */
export function translateElement<T extends CanvasElement>(element: T, dx: number, dy: number): T {
  if (element.type === 'path') {
    return {
      ...element,
      nodes: element.nodes.map((node) => ({
        ...node,
        anchor: { x: node.anchor.x + dx, y: node.anchor.y + dy },
        handleIn: node.handleIn ? { x: node.handleIn.x + dx, y: node.handleIn.y + dy } : null,
        handleOut: node.handleOut ? { x: node.handleOut.x + dx, y: node.handleOut.y + dy } : null,
      })),
      gradientStart: element.gradientStart
        ? { x: element.gradientStart.x + dx, y: element.gradientStart.y + dy }
        : undefined,
      gradientEnd: element.gradientEnd
        ? { x: element.gradientEnd.x + dx, y: element.gradientEnd.y + dy }
        : undefined,
    } as T;
  }

  if (element.type === 'image') {
    return {
      ...element,
      rect: {
        ...element.rect,
        x: element.rect.x + dx,
        y: element.rect.y + dy,
      },
    } as T;
  }

  if (element.type === 'text') {
    return {
      ...element,
      position: {
        x: element.position.x + dx,
        y: element.position.y + dy,
      },
    } as T;
  }

  return element;
}

/**
 * Scales a CanvasElement relative to an origin point
 */
export function scaleElement<T extends CanvasElement>(
  element: T,
  origin: Point,
  sx: number,
  sy: number
): T {
  if (element.type === 'path') {
    return {
      ...element,
      nodes: element.nodes.map((node) => ({
        ...node,
        anchor: scalePoint(node.anchor, origin, sx, sy),
        handleIn: node.handleIn ? scalePoint(node.handleIn, origin, sx, sy) : null,
        handleOut: node.handleOut ? scalePoint(node.handleOut, origin, sx, sy) : null,
      })),
      gradientStart: element.gradientStart
        ? scalePoint(element.gradientStart, origin, sx, sy)
        : undefined,
      gradientEnd: element.gradientEnd
        ? scalePoint(element.gradientEnd, origin, sx, sy)
        : undefined,
    } as T;
  }

  if (element.type === 'image') {
    const left = origin.x + (element.rect.x - origin.x) * sx;
    const top = origin.y + (element.rect.y - origin.y) * sy;
    const width = Math.max(10, element.rect.width * Math.abs(sx));
    const height = Math.max(10, element.rect.height * Math.abs(sy));
    return {
      ...element,
      rect: {
        x: sx < 0 ? left - width : left,
        y: sy < 0 ? top - height : top,
        width,
        height,
      },
    } as T;
  }

  if (element.type === 'text') {
    const pos = scalePoint(element.position, origin, sx, sy);
    const fontSize = Math.max(8, element.fontSize * Math.abs((sx + sy) / 2));
    return {
      ...element,
      position: pos,
      fontSize,
    } as T;
  }

  return element;
}

/**
 * Rotates a CanvasElement around an origin by angle in radians
 */
export function rotateElement<T extends CanvasElement>(
  element: T,
  origin: Point,
  angle: number
): T {
  if (element.type === 'path') {
    return {
      ...element,
      nodes: element.nodes.map((node) => ({
        ...node,
        anchor: rotatePoint(node.anchor, origin, angle),
        handleIn: node.handleIn ? rotatePoint(node.handleIn, origin, angle) : null,
        handleOut: node.handleOut ? rotatePoint(node.handleOut, origin, angle) : null,
      })),
      gradientStart: element.gradientStart
        ? rotatePoint(element.gradientStart, origin, angle)
        : undefined,
      gradientEnd: element.gradientEnd
        ? rotatePoint(element.gradientEnd, origin, angle)
        : undefined,
    } as T;
  }

  if (element.type === 'image') {
    const center = {
      x: element.rect.x + element.rect.width / 2,
      y: element.rect.y + element.rect.height / 2,
    };
    const newCenter = rotatePoint(center, origin, angle);
    return {
      ...element,
      rotation: (element.rotation || 0) + angle,
      rect: {
        x: newCenter.x - element.rect.width / 2,
        y: newCenter.y - element.rect.height / 2,
        width: element.rect.width,
        height: element.rect.height,
      },
    } as T;
  }

  if (element.type === 'text') {
    const pos = rotatePoint(element.position, origin, angle);
    return {
      ...element,
      position: pos,
      rotation: (element.rotation || 0) + angle,
    } as T;
  }

  return element;
}

/**
 * Hit test nodes & handles in node selection mode
 */
export function hitTestNode(
  point: Point,
  path: VectorPathElement,
  scale = 1.0
): { nodeIndex: number; type: 'anchor' | 'handleIn' | 'handleOut' } | null {
  const threshold = Math.max(10, 12 / scale);

  for (let i = 0; i < path.nodes.length; i++) {
    const node = path.nodes[i];
    if (distanceBetween(point, node.anchor) <= threshold) {
      return { nodeIndex: i, type: 'anchor' };
    }
    if (node.handleIn && distanceBetween(point, node.handleIn) <= threshold) {
      return { nodeIndex: i, type: 'handleIn' };
    }
    if (node.handleOut && distanceBetween(point, node.handleOut) <= threshold) {
      return { nodeIndex: i, type: 'handleOut' };
    }
  }

  return null;
}

/**
 * Creates a rectangle vector path from two points with 4 corner nodes
 */
export function createRectanglePath(
  p1: Point,
  p2: Point,
  strokeColor: string,
  fillColor: string | null = null,
  strokeWidth = 3,
  index = 1
): VectorPathElement {
  const minX = Math.min(p1.x, p2.x);
  const maxX = Math.max(p1.x, p2.x);
  const minY = Math.min(p1.y, p2.y);
  const maxY = Math.max(p1.y, p2.y);

  const nodes: BezierNode[] = [
    { anchor: { x: minX, y: minY }, handleIn: null, handleOut: null },
    { anchor: { x: maxX, y: minY }, handleIn: null, handleOut: null },
    { anchor: { x: maxX, y: maxY }, handleIn: null, handleOut: null },
    { anchor: { x: minX, y: maxY }, handleIn: null, handleOut: null },
  ];

  return {
    type: 'path',
    id: `rect-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: `Rectangle ${index}`,
    isVisible: true,
    isLocked: false,
    opacity: 1.0,
    nodes,
    color: strokeColor,
    fillColor: fillColor,
    strokeWidth,
    isClosed: true,
  };
}

/**
 * Creates an ellipse/circle vector path with 4 Bézier nodes using standard kappa 0.55228475
 */
export function createCirclePath(
  p1: Point,
  p2: Point,
  strokeColor: string,
  fillColor: string | null = null,
  strokeWidth = 3,
  index = 1
): VectorPathElement {
  const minX = Math.min(p1.x, p2.x);
  const maxX = Math.max(p1.x, p2.x);
  const minY = Math.min(p1.y, p2.y);
  const maxY = Math.max(p1.y, p2.y);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const rx = Math.max(2, (maxX - minX) / 2);
  const ry = Math.max(2, (maxY - minY) / 2);

  const kappa = 0.552284749831;
  const kx = rx * kappa;
  const ky = ry * kappa;

  const nodes: BezierNode[] = [
    // 1. Top
    {
      anchor: { x: cx, y: cy - ry },
      handleIn: { x: cx - kx, y: cy - ry },
      handleOut: { x: cx + kx, y: cy - ry },
    },
    // 2. Right
    {
      anchor: { x: cx + rx, y: cy },
      handleIn: { x: cx + rx, y: cy - ky },
      handleOut: { x: cx + rx, y: cy + ky },
    },
    // 3. Bottom
    {
      anchor: { x: cx, y: cy + ry },
      handleIn: { x: cx + kx, y: cy + ry },
      handleOut: { x: cx - kx, y: cy + ry },
    },
    // 4. Left
    {
      anchor: { x: cx - rx, y: cy },
      handleIn: { x: cx - rx, y: cy + ky },
      handleOut: { x: cx - rx, y: cy - ky },
    },
  ];

  return {
    type: 'path',
    id: `circle-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: `Circle ${index}`,
    isVisible: true,
    isLocked: false,
    opacity: 1.0,
    nodes,
    color: strokeColor,
    fillColor: fillColor,
    strokeWidth,
    isClosed: true,
  };
}

/**
 * Creates a star vector path with 5 points (10 vertices)
 */
export function createStarPath(
  p1: Point,
  p2: Point,
  strokeColor: string,
  fillColor: string | null = null,
  strokeWidth = 3,
  pointsCount = 5,
  index = 1
): VectorPathElement {
  const minX = Math.min(p1.x, p2.x);
  const maxX = Math.max(p1.x, p2.x);
  const minY = Math.min(p1.y, p2.y);
  const maxY = Math.max(p1.y, p2.y);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const rx = Math.max(2, (maxX - minX) / 2);
  const ry = Math.max(2, (maxY - minY) / 2);
  const innerRx = rx * 0.42;
  const innerRy = ry * 0.42;

  const nodes: BezierNode[] = [];
  const totalVertices = pointsCount * 2;
  const angleStep = Math.PI / pointsCount;
  const startAngle = -Math.PI / 2;

  for (let i = 0; i < totalVertices; i++) {
    const angle = startAngle + i * angleStep;
    const isOuter = i % 2 === 0;
    const curRx = isOuter ? rx : innerRx;
    const curRy = isOuter ? ry : innerRy;
    const x = cx + curRx * Math.cos(angle);
    const y = cy + curRy * Math.sin(angle);
    nodes.push({
      anchor: { x, y },
      handleIn: null,
      handleOut: null,
    });
  }

  return {
    type: 'path',
    id: `star-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: `Star ${index}`,
    isVisible: true,
    isLocked: false,
    opacity: 1.0,
    nodes,
    color: strokeColor,
    fillColor: fillColor,
    strokeWidth,
    isClosed: true,
  };
}

/**
 * Creates a rounded rectangle vector path with corner radius and smooth Bézier handles
 */
export function createRoundedRectanglePath(
  p1: Point,
  p2: Point,
  strokeColor: string,
  fillColor: string | null = null,
  strokeWidth = 3,
  radius = 20,
  index = 1
): VectorPathElement {
  const minX = Math.min(p1.x, p2.x);
  const maxX = Math.max(p1.x, p2.x);
  const minY = Math.min(p1.y, p2.y);
  const maxY = Math.max(p1.y, p2.y);

  const w = maxX - minX;
  const h = maxY - minY;
  const r = Math.min(radius, Math.min(w / 2, h / 2));
  const kappa = 0.552284749831;
  const kr = r * kappa;

  const nodes: BezierNode[] = [
    // Top Edge (Left to Right)
    { anchor: { x: minX + r, y: minY }, handleIn: null, handleOut: { x: minX + r + kr, y: minY } },
    { anchor: { x: maxX - r, y: minY }, handleIn: { x: maxX - r - kr, y: minY }, handleOut: null },
    // Top-Right Corner
    { anchor: { x: maxX, y: minY + r }, handleIn: null, handleOut: { x: maxX, y: minY + r + kr } },
    // Right Edge
    { anchor: { x: maxX, y: maxY - r }, handleIn: { x: maxX, y: maxY - r - kr }, handleOut: null },
    // Bottom-Right Corner
    { anchor: { x: maxX - r, y: maxY }, handleIn: null, handleOut: { x: maxX - r - kr, y: maxY } },
    // Bottom Edge
    { anchor: { x: minX + r, y: maxY }, handleIn: { x: minX + r + kr, y: maxY }, handleOut: null },
    // Bottom-Left Corner
    { anchor: { x: minX, y: maxY - r }, handleIn: null, handleOut: { x: minX, y: maxY - r - kr } },
    // Left Edge
    { anchor: { x: minX, y: minY + r }, handleIn: { x: minX, y: minY + r + kr }, handleOut: null },
  ];

  return {
    type: 'path',
    id: `rounded-rect-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: `Rounded Rectangle ${index}`,
    isVisible: true,
    isLocked: false,
    opacity: 1.0,
    nodes,
    color: strokeColor,
    fillColor: fillColor,
    strokeWidth,
    isClosed: true,
  };
}

/**
 * Creates a regular polygon vector path (e.g. Hexagon)
 */
export function createPolygonPath(
  p1: Point,
  p2: Point,
  strokeColor: string,
  fillColor: string | null = null,
  strokeWidth = 3,
  sides = 6,
  index = 1
): VectorPathElement {
  const minX = Math.min(p1.x, p2.x);
  const maxX = Math.max(p1.x, p2.x);
  const minY = Math.min(p1.y, p2.y);
  const maxY = Math.max(p1.y, p2.y);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const rx = Math.max(2, (maxX - minX) / 2);
  const ry = Math.max(2, (maxY - minY) / 2);

  const nodes: BezierNode[] = [];
  const angleStep = (Math.PI * 2) / sides;
  const startAngle = -Math.PI / 2;

  for (let i = 0; i < sides; i++) {
    const angle = startAngle + i * angleStep;
    const x = cx + rx * Math.cos(angle);
    const y = cy + ry * Math.sin(angle);
    nodes.push({
      anchor: { x, y },
      handleIn: null,
      handleOut: null,
    });
  }

  return {
    type: 'path',
    id: `polygon-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: `Polygon ${index}`,
    isVisible: true,
    isLocked: false,
    opacity: 1.0,
    nodes,
    color: strokeColor,
    fillColor: fillColor,
    strokeWidth,
    isClosed: true,
  };
}

/**
 * Creates a straight 2-node open line segment vector path
 */
export function createLinePath(
  p1: Point,
  p2: Point,
  strokeColor: string,
  strokeWidth = 3,
  index = 1
): VectorPathElement {
  const nodes: BezierNode[] = [
    { anchor: { x: p1.x, y: p1.y }, handleIn: null, handleOut: null },
    { anchor: { x: p2.x, y: p2.y }, handleIn: null, handleOut: null },
  ];

  return {
    type: 'path',
    id: `line-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: `Line ${index}`,
    isVisible: true,
    isLocked: false,
    opacity: 1.0,
    nodes,
    color: strokeColor,
    fillColor: null,
    strokeWidth,
    isClosed: false,
  };
}

/**
 * Simplifies and smooths freehand pencil points into clean Bézier curves with handles
 */
export function smoothPencilPoints(points: Point[], smoothness = 0.85): BezierNode[] {
  if (!points || points.length === 0) return [];
  if (points.length <= 2) {
    return points.map((p) => ({ anchor: p, handleIn: null, handleOut: null }));
  }

  // 1. Distance-based downsampling based on smoothness factor
  const step = Math.max(1, Math.round(1 + smoothness * 6));
  const sampled: Point[] = [];
  for (let i = 0; i < points.length; i += step) {
    sampled.push(points[i]);
  }
  if (sampled[sampled.length - 1] !== points[points.length - 1]) {
    sampled.push(points[points.length - 1]);
  }

  if (sampled.length <= 2) {
    return sampled.map((p) => ({ anchor: p, handleIn: null, handleOut: null }));
  }

  // 2. Generate smooth Catmull-Rom tangent handles
  const tension = 0.35 + smoothness * 0.35; // 0.35 to 0.70
  const nodes: BezierNode[] = [];

  for (let i = 0; i < sampled.length; i++) {
    const prev = sampled[Math.max(0, i - 1)];
    const curr = sampled[i];
    const next = sampled[Math.min(sampled.length - 1, i + 1)];

    const handleOut =
      i < sampled.length - 1
        ? {
            x: curr.x + (next.x - prev.x) * tension * 0.5,
            y: curr.y + (next.y - prev.y) * tension * 0.5,
          }
        : null;

    const handleIn =
      i > 0
        ? {
            x: curr.x - (next.x - prev.x) * tension * 0.5,
            y: curr.y - (next.y - prev.y) * tension * 0.5,
          }
        : null;

    nodes.push({
      anchor: curr,
      handleIn,
      handleOut,
    });
  }

  return nodes;
}

/**
 * Joins two open vector paths if their endpoints are within tolerance radius
 */
export function joinVectorPaths(
  pathA: VectorPathElement,
  pathB: VectorPathElement,
  tolerance = 25
): VectorPathElement | null {
  if (pathA.isClosed || pathB.isClosed) return null;
  if (!pathA.nodes.length || !pathB.nodes.length) return null;

  const aStart = pathA.nodes[0].anchor;
  const aEnd = pathA.nodes[pathA.nodes.length - 1].anchor;
  const bStart = pathB.nodes[0].anchor;
  const bEnd = pathB.nodes[pathB.nodes.length - 1].anchor;

  // Case 1: aEnd joins bStart
  if (distanceBetween(aEnd, bStart) <= tolerance) {
    return {
      ...pathA,
      id: `joined-${Date.now()}`,
      nodes: [...pathA.nodes, ...pathB.nodes],
    };
  }

  // Case 2: aEnd joins bEnd (reverse B)
  if (distanceBetween(aEnd, bEnd) <= tolerance) {
    return {
      ...pathA,
      id: `joined-${Date.now()}`,
      nodes: [...pathA.nodes, ...[...pathB.nodes].reverse()],
    };
  }

  // Case 3: aStart joins bEnd
  if (distanceBetween(aStart, bEnd) <= tolerance) {
    return {
      ...pathA,
      id: `joined-${Date.now()}`,
      nodes: [...pathB.nodes, ...pathA.nodes],
    };
  }

  // Case 4: aStart joins bStart (reverse B)
  if (distanceBetween(aStart, bStart) <= tolerance) {
    return {
      ...pathA,
      id: `joined-${Date.now()}`,
      nodes: [...[...pathB.nodes].reverse(), ...pathA.nodes],
    };
  }

  return null;
}

/**
 * Flips an element horizontally around its center
 */
export function flipElementH<T extends CanvasElement>(element: T): T {
  const bounds = calculateSingleElementBounds(element);
  const cx = bounds.x + bounds.width / 2;

  if (element.type === 'path') {
    return {
      ...element,
      nodes: element.nodes.map((n) => ({
        anchor: { x: 2 * cx - n.anchor.x, y: n.anchor.y },
        handleIn: n.handleIn ? { x: 2 * cx - n.handleIn.x, y: n.handleIn.y } : null,
        handleOut: n.handleOut ? { x: 2 * cx - n.handleOut.x, y: n.handleOut.y } : null,
      })),
    } as T;
  }

  if (element.type === 'image') {
    return {
      ...element,
      rect: { ...element.rect },
    } as T;
  }

  return element;
}

/**
 * Flips an element vertically around its center
 */
export function flipElementV<T extends CanvasElement>(element: T): T {
  const bounds = calculateSingleElementBounds(element);
  const cy = bounds.y + bounds.height / 2;

  if (element.type === 'path') {
    return {
      ...element,
      nodes: element.nodes.map((n) => ({
        anchor: { x: n.anchor.x, y: 2 * cy - n.anchor.y },
        handleIn: n.handleIn ? { x: n.handleIn.x, y: 2 * cy - n.handleIn.y } : null,
        handleOut: n.handleOut ? { x: n.handleOut.x, y: 2 * cy - n.handleOut.y } : null,
      })),
    } as T;
  }

  return element;
}

/**
 * Align multiple elements or relative to artboard
 */
export function alignElements(
  elements: CanvasElement[],
  selectedIds: string[],
  alignType: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom' | 'distributeH' | 'distributeV',
  targetBounds?: Rect
): CanvasElement[] {
  const safeElements = Array.isArray(elements) ? elements : [];
  const safeIds = Array.isArray(selectedIds) ? selectedIds : [];
  if (safeIds.length === 0) return safeElements;

  const targetElements = safeElements.filter((e) => e && safeIds.includes(e.id));
  if (targetElements.length === 0) return safeElements;

  // Compute common bounding box of selected elements if targetBounds not provided
  let refBounds = targetBounds;
  if (!refBounds || selectedIds.length > 1) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const elem of targetElements) {
      const b = calculateSingleElementBounds(elem);
      minX = Math.min(minX, b.x);
      minY = Math.min(minY, b.y);
      maxX = Math.max(maxX, b.x + b.width);
      maxY = Math.max(maxY, b.y + b.height);
    }
    if (!targetBounds) {
      refBounds = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }
  }

  if (alignType === 'distributeH' && targetElements.length > 2) {
    const sorted = [...targetElements].sort(
      (a, b) => calculateSingleElementBounds(a).x - calculateSingleElementBounds(b).x
    );
    const firstB = calculateSingleElementBounds(sorted[0]);
    const lastB = calculateSingleElementBounds(sorted[sorted.length - 1]);
    const totalSpan = lastB.x + lastB.width - firstB.x;
    const totalElemWidth = sorted.reduce((sum, el) => sum + calculateSingleElementBounds(el).width, 0);
    const gap = Math.max(0, (totalSpan - totalElemWidth) / (sorted.length - 1));

    let curX = firstB.x;
    const shiftMap = new Map<string, number>();
    for (const el of sorted) {
      const b = calculateSingleElementBounds(el);
      shiftMap.set(el.id, curX - b.x);
      curX += b.width + gap;
    }

    return elements.map((el) => {
      const shift = shiftMap.get(el.id);
      return shift !== undefined ? translateElement(el, shift, 0) : el;
    });
  }

  if (alignType === 'distributeV' && targetElements.length > 2) {
    const sorted = [...targetElements].sort(
      (a, b) => calculateSingleElementBounds(a).y - calculateSingleElementBounds(b).y
    );
    const firstB = calculateSingleElementBounds(sorted[0]);
    const lastB = calculateSingleElementBounds(sorted[sorted.length - 1]);
    const totalSpan = lastB.y + lastB.height - firstB.y;
    const totalElemHeight = sorted.reduce((sum, el) => sum + calculateSingleElementBounds(el).height, 0);
    const gap = Math.max(0, (totalSpan - totalElemHeight) / (sorted.length - 1));

    let curY = firstB.y;
    const shiftMap = new Map<string, number>();
    for (const el of sorted) {
      const b = calculateSingleElementBounds(el);
      shiftMap.set(el.id, curY - b.y);
      curY += b.height + gap;
    }

    return elements.map((el) => {
      const shift = shiftMap.get(el.id);
      return shift !== undefined ? translateElement(el, 0, shift) : el;
    });
  }

  return elements.map((el) => {
    if (!selectedIds.includes(el.id)) return el;
    const b = calculateSingleElementBounds(el);
    let dx = 0;
    let dy = 0;

    switch (alignType) {
      case 'left':
        dx = refBounds.x - b.x;
        break;
      case 'center':
        dx = refBounds.x + refBounds.width / 2 - (b.x + b.width / 2);
        break;
      case 'right':
        dx = refBounds.x + refBounds.width - (b.x + b.width);
        break;
      case 'top':
        dy = refBounds.y - b.y;
        break;
      case 'middle':
        dy = refBounds.y + refBounds.height / 2 - (b.y + b.height / 2);
        break;
      case 'bottom':
        dy = refBounds.y + refBounds.height - (b.y + b.height);
        break;
    }

    return translateElement(el, dx, dy);
  });
}

/**
 * Samples dense points along a vector path for boolean testing
 */
function sampleDensePathPoints(path: VectorPathElement, stepDistance = 8): Point[] {
  const points: Point[] = [];
  if (!path.nodes.length) return points;

  for (let i = 0; i < path.nodes.length - 1; i++) {
    const c0 = path.nodes[i];
    const c1 = path.nodes[i + 1];
    const p0 = c0.anchor;
    const p1 = c0.handleOut || c0.anchor;
    const p2 = c1.handleIn || c1.anchor;
    const p3 = c1.anchor;

    for (let t = 0; t <= 1; t += 0.08) {
      const u = 1 - t;
      const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
      const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
      points.push({ x, y });
    }
  }

  if (path.isClosed && path.nodes.length > 2) {
    const c0 = path.nodes[path.nodes.length - 1];
    const c1 = path.nodes[0];
    const p0 = c0.anchor;
    const p1 = c0.handleOut || c0.anchor;
    const p2 = c1.handleIn || c1.anchor;
    const p3 = c1.anchor;

    for (let t = 0; t <= 1; t += 0.08) {
      const u = 1 - t;
      const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
      const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
      points.push({ x, y });
    }
  }

  return points;
}

/**
 * Ray casting point-in-polygon test
 */
function isPointInsidePolygon(point: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x,
      yi = polygon[i].y;
    const xj = polygon[j].x,
      yj = polygon[j].y;

    const intersect = yi > point.y !== yj > point.y && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Combines two or more vector paths using Boolean operations
 * operation: 'unite' (union) | 'subtract' (difference) | 'intersect' | 'exclude' (xor)
 */
export function combineVectorPaths(
  paths: VectorPathElement[],
  operation: 'unite' | 'subtract' | 'intersect' | 'exclude'
): VectorPathElement | null {
  if (paths.length < 2) return null;

  const base = paths[0];
  const target = paths[1];

  const polyA = sampleDensePathPoints(base, 6);
  const polyB = sampleDensePathPoints(target, 6);

  if (!polyA.length || !polyB.length) return null;

  const resultPoints: Point[] = [];

  if (operation === 'unite') {
    // Keep points of A not in B, and points of B not in A
    for (const p of polyA) {
      if (!isPointInsidePolygon(p, polyB)) resultPoints.push(p);
    }
    for (const p of polyB) {
      if (!isPointInsidePolygon(p, polyA)) resultPoints.push(p);
    }
  } else if (operation === 'subtract') {
    // Keep points of A not in B, and points of B inside A (inverted)
    for (const p of polyA) {
      if (!isPointInsidePolygon(p, polyB)) resultPoints.push(p);
    }
    for (const p of polyB) {
      if (isPointInsidePolygon(p, polyA)) resultPoints.push(p);
    }
  } else if (operation === 'intersect') {
    // Keep points of A inside B, and points of B inside A
    for (const p of polyA) {
      if (isPointInsidePolygon(p, polyB)) resultPoints.push(p);
    }
    for (const p of polyB) {
      if (isPointInsidePolygon(p, polyA)) resultPoints.push(p);
    }
  } else if (operation === 'exclude') {
    // Keep points of A not in B, and points of B not in A
    for (const p of polyA) {
      if (!isPointInsidePolygon(p, polyB)) resultPoints.push(p);
    }
    for (const p of polyB) {
      if (!isPointInsidePolygon(p, polyA)) resultPoints.push(p);
    }
  }

  if (resultPoints.length < 3) {
    // Fallback if disjoint: keep all points or unite bounding
    return null;
  }

  // Sort points in angular order around centroid to form a clean polygon
  const cx = resultPoints.reduce((s, p) => s + p.x, 0) / resultPoints.length;
  const cy = resultPoints.reduce((s, p) => s + p.y, 0) / resultPoints.length;

  const sortedPoints = [...resultPoints].sort((a, b) => {
    return Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx);
  });

  // Downsample to clean Bézier nodes
  const nodes = smoothPencilPoints(sortedPoints, 0.7);

  const opNames: Record<string, string> = {
    unite: 'Unite',
    subtract: 'Minus Front',
    intersect: 'Intersect',
    exclude: 'Exclude',
  };

  return {
    type: 'path',
    id: `combined-${Date.now()}`,
    name: `${opNames[operation] || 'Combined'} Shape`,
    isVisible: true,
    isLocked: false,
    opacity: base.opacity ?? 1.0,
    nodes,
    color: base.color || '#387BFA',
    fillColor: base.fillColor || '#387BFA',
    strokeWidth: base.strokeWidth || 2,
    isClosed: true,
    blendMode: base.blendMode || 'normal',
  };
}


