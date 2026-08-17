export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ToolMode =
  | 'select'
  | 'groupSelection'
  | 'multiSelect'
  | 'directSelection'
  | 'nodeSelect'
  | 'lasso'
  | 'magicWand'
  | 'pen'
  | 'curvature'
  | 'addAnchor'
  | 'deleteAnchor'
  | 'anchorPoint'
  | 'nodeEraser'
  | 'type'
  | 'text'
  | 'areaType'
  | 'typeOnPath'
  | 'verticalType'
  | 'rectangle'
  | 'roundedRectangle'
  | 'circle'
  | 'ellipse'
  | 'polygon'
  | 'star'
  | 'line'
  | 'paintbrush'
  | 'brush'
  | 'pencil'
  | 'shaper'
  | 'smooth'
  | 'pathEraser'
  | 'joinTool'
  | 'rotate'
  | 'reflect'
  | 'scale'
  | 'shear'
  | 'reshape'
  | 'freeTransform'
  | 'width'
  | 'eraser'
  | 'scissors'
  | 'knife'
  | 'shapeBuilder'
  | 'livePaint'
  | 'perspectiveGrid'
  | 'gradient'
  | 'mesh'
  | 'eyedropper'
  | 'measure'
  | 'blend'
  | 'symbolSprayer'
  | 'columnGraph'
  | 'artboardTool'
  | 'slice'
  | 'hand'
  | 'zoom'
  | 'panZoom';

export type FlyoutType =
  | 'none'
  | 'selection'
  | 'directSelection'
  | 'pen'
  | 'type'
  | 'shapes'
  | 'brush'
  | 'rotate'
  | 'scale'
  | 'eraser'
  | 'shapeBuilder'
  | 'color'
  | 'navigation';

export type TransformHandle =
  | 'none'
  | 'move'
  | 'scaleTopLeft'
  | 'scaleTopRight'
  | 'scaleBottomLeft'
  | 'scaleBottomRight'
  | 'rotate';

export type GridType = 'dots' | 'grid' | 'none';
export type PasteboardTheme = 'light' | 'dark';

export type DockPosition = 'bottom' | 'top' | 'left' | 'right';
export type BottomPanel =
  | 'none'
  | 'color'
  | 'swatches'
  | 'transform'
  | 'align'
  | 'combine'
  | 'stroke'
  | 'gradient'
  | 'transparency'
  | 'layers'
  | 'pathfinder';

export type StrokeCap = 'butt' | 'round' | 'square';
export type StrokeJoin = 'miter' | 'round' | 'bevel';
export type StrokeDashType = 'solid' | 'dashed' | 'dotted' | 'dash-dot';

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion';

export interface BezierNode {
  id?: string;
  anchor: Point;
  handleIn?: Point | null;
  handleOut?: Point | null;
}

export interface BaseElement {
  id: string;
  name: string;
  isVisible: boolean;
  isLocked: boolean;
  opacity: number;
  blendMode?: BlendMode;
  hasShadow?: boolean;
  blurRadius?: number;
}

export interface VectorPathElement extends BaseElement {
  type: 'path';
  nodes: BezierNode[];
  color: string;
  strokeWidth: number;
  strokeCap?: StrokeCap;
  strokeJoin?: StrokeJoin;
  strokeDashArray?: string;
  isClosed?: boolean;
  fillColor?: string | null;
  rotation?: number;
  useGradient?: boolean;
  gradientStart?: Point;
  gradientEnd?: Point;
  gradientColor1?: string;
  gradientColor2?: string;
}

export interface VectorImageElement extends BaseElement {
  type: 'image';
  src: string;
  base64Data?: string;
  rect: Rect;
  rotation: number; // in radians
}

export interface VectorTextElement extends BaseElement {
  type: 'text';
  position: Point;
  text: string;
  color: string;
  fontSize: number;
  fontFamily?: string;
  fontWeight?: string;
  rotation: number;
}

export type CanvasElement = VectorPathElement | VectorImageElement | VectorTextElement;

// Legacy alias for backward compatibility
export type VectorPath = VectorPathElement;

export interface ArtboardConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  name: string;
}

export interface TransformState {
  x: number;
  y: number;
  scale: number;
}

export interface ColorPreset {
  name: string;
  value: string;
}

export interface CanvasConfig {
  name: string;
  width: number;
  height: number;
  isPortrait: boolean;
  dpi: number;
  colorMode: string;
  backgroundColor: string;
  isTransparent: boolean;
}

export interface SavedProject {
  id: string;
  title: string;
  updatedAt: number;
  timeAgo: string;
  previewBg: string;
  iconName: 'gesture' | 'brush' | 'badge' | 'menu_book' | 'layers' | 'star';
  canvasConfig: CanvasConfig;
  elements: CanvasElement[];
  artboard: ArtboardConfig;
}

export interface ToolSettingsConfig {
  pencilSmoothness: number; // 0.0 to 1.0 (e.g. 0.85 = 85%)
  brushSize: number;
  brushAngle: number;
  joinTolerance: number;
  slicePrecision: number;
  eyedropperSample: 'point' | '3x3' | '5x5';
}

export type AppScreen = 'dashboard' | 'new_project' | 'presets' | 'editor';
