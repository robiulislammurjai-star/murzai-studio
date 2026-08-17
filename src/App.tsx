import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ToolMode,
  GridType,
  PasteboardTheme,
  ArtboardConfig,
  CanvasElement,
  VectorPathElement,
  VectorImageElement,
  VectorTextElement,
  BezierNode,
  TransformState,
  Point,
  SavedProject,
  CanvasConfig,
  AppScreen,
  ToolSettingsConfig,
  DockPosition,
  BottomPanel,
} from './types';
import { IllustratorHeader } from './components/IllustratorHeader';
import { IllustratorToolbar } from './components/IllustratorToolbar';
import { IllustratorRightDock } from './components/IllustratorRightDock';
import { IllustratorBottomControlBar } from './components/IllustratorBottomControlBar';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { Canvas } from './components/Canvas';
import { InspectorPanel } from './components/InspectorPanel';
import { Minimap } from './components/Minimap';
import { ExportModal } from './components/ExportModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { ToolSettingsModal } from './components/ToolSettingsModal';
import { DashboardScreen } from './components/DashboardScreen';
import { NewProjectScreen } from './components/NewProjectScreen';
import { PresetSelectionScreen } from './components/PresetSelectionScreen';
import { StudioDock } from './components/StudioDock';
import { UnifiedLeftToolbar } from './components/UnifiedLeftToolbar';
import { SideMenuDrawer } from './components/SideMenuDrawer';
import { ArtboardSettingsModal } from './components/ArtboardSettingsModal';
import { WebAssetsModal } from './components/WebAssetsModal';
import { RunScriptModal } from './components/RunScriptModal';
import { AppSettingsModal } from './components/AppSettingsModal';
import { shareVectorArtwork } from './utils/export';
import {
  calculateSingleElementBounds,
  calculateSelectionBounds,
  flipElementH,
  flipElementV,
  rotateElement,
  alignElements,
  combineVectorPaths,
} from './utils/geometry';

// Initial Demo Vector Illustration
const INITIAL_DEMO_ELEMENTS: CanvasElement[] = [
  // 1. Organic Cyan Vector Loop
  {
    type: 'path',
    id: 'demo-curve-1',
    name: 'Teal Ribbon Loop',
    isVisible: true,
    isLocked: false,
    opacity: 1.0,
    nodes: [
      {
        anchor: { x: 300, y: 500 },
        handleIn: { x: 260, y: 440 },
        handleOut: { x: 350, y: 380 },
      },
      {
        anchor: { x: 550, y: 320 },
        handleIn: { x: 440, y: 300 },
        handleOut: { x: 680, y: 340 },
      },
      {
        anchor: { x: 800, y: 550 },
        handleIn: { x: 780, y: 420 },
        handleOut: { x: 820, y: 700 },
      },
      {
        anchor: { x: 500, y: 800 },
        handleIn: { x: 650, y: 840 },
        handleOut: { x: 350, y: 760 },
      },
    ],
    color: '#387BFA',
    fillColor: 'rgba(56, 123, 250, 0.15)',
    strokeWidth: 4.0,
    isClosed: true,
  },
  // 2. Violet Bézier Wave
  {
    type: 'path',
    id: 'demo-curve-2',
    name: 'Violet Flow Accent',
    isVisible: true,
    isLocked: false,
    opacity: 0.9,
    nodes: [
      {
        anchor: { x: 250, y: 700 },
        handleIn: null,
        handleOut: { x: 400, y: 600 },
      },
      {
        anchor: { x: 600, y: 680 },
        handleIn: { x: 500, y: 720 },
        handleOut: { x: 700, y: 640 },
      },
      {
        anchor: { x: 950, y: 450 },
        handleIn: { x: 820, y: 520 },
        handleOut: null,
      },
    ],
    color: '#8b5cf6',
    fillColor: null,
    strokeWidth: 3.5,
    isClosed: false,
  },
  // 3. Demo Vector Typography
  {
    type: 'text',
    id: 'demo-text-1',
    name: 'Studio Title Text',
    isVisible: true,
    isLocked: false,
    opacity: 1.0,
    position: { x: 280, y: 220 },
    text: 'MURZAI STUDIO',
    color: '#0f172a',
    fontSize: 42,
    rotation: 0,
  },
];

// Initial Projects matching Flutter App Mockup
const INITIAL_SAVED_PROJECTS: SavedProject[] = [
  {
    id: 'proj-1',
    title: 'Project_20260816_2136',
    updatedAt: Date.now() - 9 * 3600 * 1000,
    timeAgo: '9 hours ago',
    previewBg: '#E8EEF5',
    iconName: 'gesture',
    canvasConfig: {
      name: 'Project_20260816_2136',
      width: 1080,
      height: 1080,
      isPortrait: true,
      dpi: 72,
      colorMode: 'RGB (Web / Screen)',
      backgroundColor: '#ffffff',
      isTransparent: false,
    },
    artboard: {
      x: 100,
      y: 100,
      width: 1080,
      height: 1080,
      color: '#ffffff',
      name: 'Project_20260816_2136',
    },
    elements: INITIAL_DEMO_ELEMENTS,
  },
  {
    id: 'proj-2',
    title: 'লোগো ১ (Logo Concept)',
    updatedAt: Date.now() - 6 * 86400 * 1000,
    timeAgo: '6 days ago',
    previewBg: '#E8EEF5',
    iconName: 'brush',
    canvasConfig: {
      name: 'লোগো ১',
      width: 1200,
      height: 1200,
      isPortrait: true,
      dpi: 300,
      colorMode: 'RGB (Web / Screen)',
      backgroundColor: '#ffffff',
      isTransparent: false,
    },
    artboard: {
      x: 100,
      y: 100,
      width: 1200,
      height: 1200,
      color: '#ffffff',
      name: 'লোগো ১',
    },
    elements: [
      {
        type: 'path',
        id: 'logo-p1',
        name: 'Logo Ring',
        isVisible: true,
        isLocked: false,
        opacity: 1.0,
        nodes: [
          { anchor: { x: 600, y: 350 }, handleIn: { x: 462, y: 350 }, handleOut: { x: 738, y: 350 } },
          { anchor: { x: 850, y: 600 }, handleIn: { x: 850, y: 462 }, handleOut: { x: 850, y: 738 } },
          { anchor: { x: 600, y: 850 }, handleIn: { x: 738, y: 850 }, handleOut: { x: 462, y: 850 } },
          { anchor: { x: 350, y: 600 }, handleIn: { x: 350, y: 738 }, handleOut: { x: 350, y: 462 } },
        ],
        color: '#387BFA',
        fillColor: 'rgba(56, 123, 250, 0.1)',
        strokeWidth: 6,
        isClosed: true,
      },
      {
        type: 'text',
        id: 'logo-t1',
        name: 'Logo Title',
        isVisible: true,
        isLocked: false,
        opacity: 1,
        position: { x: 480, y: 580 },
        text: 'MURZAI',
        color: '#1e293b',
        fontSize: 52,
        rotation: 0,
      },
    ],
  },
  {
    id: 'proj-3',
    title: 'Project_20260728_2239',
    updatedAt: Date.now() - 19 * 86400 * 1000,
    timeAgo: 'Jul 28, 2026',
    previewBg: '#E8EEF5',
    iconName: 'badge',
    canvasConfig: {
      name: 'Project_20260728_2239',
      width: 1170,
      height: 2532,
      isPortrait: true,
      dpi: 150,
      colorMode: 'RGB (Web / Screen)',
      backgroundColor: '#ffffff',
      isTransparent: false,
    },
    artboard: {
      x: 100,
      y: 100,
      width: 1170,
      height: 2532,
      color: '#ffffff',
      name: 'Mobile App Poster',
    },
    elements: [],
  },
  {
    id: 'proj-4',
    title: 'মারকাযু (Markazu Typography)',
    updatedAt: Date.now() - 19 * 86400 * 1000,
    timeAgo: 'Jul 28, 2026',
    previewBg: '#E8EEF5',
    iconName: 'menu_book',
    canvasConfig: {
      name: 'মারকাযু',
      width: 1240,
      height: 1754,
      isPortrait: true,
      dpi: 300,
      colorMode: 'CMYK (Print Simulation)',
      backgroundColor: '#ffffff',
      isTransparent: false,
    },
    artboard: {
      x: 100,
      y: 100,
      width: 1240,
      height: 1754,
      color: '#ffffff',
      name: 'মারকাযু A4',
    },
    elements: [],
  },
];

export default function App() {
  // Navigation screen state
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('dashboard');

  // Saved Projects state
  const [projects, setProjects] = useState<SavedProject[]>(() => {
    try {
      const saved = localStorage.getItem('kreate_vector_saved_projects_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SAVED_PROJECTS;
  });

  // Current active project ID
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  // Selected Preset for New Project creation
  const [selectedPresetForNew, setSelectedPresetForNew] = useState<{
    name: string;
    width: number;
    height: number;
  } | null>(null);

  // Elements state in active editor
  const [elements, setElements] = useState<CanvasElement[]>(INITIAL_DEMO_ELEMENTS);

  // Artboard configuration
  const [artboard, setArtboard] = useState<ArtboardConfig>({
    x: 100,
    y: 100,
    width: 1080,
    height: 1080,
    color: '#ffffff',
    name: 'Project_20260816_2136',
  });

  // Active Canvas config
  const [activeCanvasConfig, setActiveCanvasConfig] = useState<CanvasConfig>({
    name: 'Project_20260816_2136',
    width: 1080,
    height: 1080,
    isPortrait: true,
    dpi: 72,
    colorMode: 'RGB (Web / Screen)',
    backgroundColor: '#ffffff',
    isTransparent: false,
  });

  // History stack for Undo/Redo
  const [historyStack, setHistoryStack] = useState<CanvasElement[][]>([]);
  const [redoStack, setRedoStack] = useState<CanvasElement[][]>([]);

  // Pen tool active construction
  const [activePenNodes, setActivePenNodes] = useState<BezierNode[]>([]);

  // Selection & Tools
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentTool, setCurrentTool] = useState<ToolMode>('select');
  const [selectedColor, setSelectedColor] = useState<string>('#387BFA');
  const [fillColor, setFillColor] = useState<string | null>('rgba(56, 123, 250, 0.15)');
  const [strokeWidth, setStrokeWidth] = useState<number>(3.5);
  const [gridType, setGridType] = useState<GridType>('dots');
  const [pasteboardTheme, setPasteboardTheme] = useState<PasteboardTheme>('light');

  // Canvas Viewport transform
  const [transform, setTransform] = useState<TransformState>({
    x: 100,
    y: 80,
    scale: 0.65,
  });

  // Modal & Panel toggles
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isMinimapOpen, setIsMinimapOpen] = useState(true);
  const [isToolSettingsOpen, setIsToolSettingsOpen] = useState(false);

  // Kreate Side Menu Drawer and Secondary Modals State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isArtboardSettingsOpen, setIsArtboardSettingsOpen] = useState(false);
  const [isWebAssetsOpen, setIsWebAssetsOpen] = useState(false);
  const [isRunScriptOpen, setIsRunScriptOpen] = useState(false);
  const [isAppSettingsOpen, setIsAppSettingsOpen] = useState(false);
  const [clipboardElements, setClipboardElements] = useState<CanvasElement[]>([]);

  // Kreate Vector Pro Studio Dock State (Dock position: bottom/top/left/right & active subpanel)
  const [dockPosition, setDockPosition] = useState<DockPosition>('bottom');
  const [activeBottomPanel, setActiveBottomPanel] = useState<BottomPanel>('none');

  // Tool Specific Advanced Configuration (smoothness, brush, join, eyedropper)
  const [toolSettings, setToolSettings] = useState<ToolSettingsConfig>({
    pencilSmoothness: 0.85,
    brushSize: 12,
    brushAngle: 45,
    joinTolerance: 25,
    slicePrecision: 5,
    eyedropperSample: 'point',
  });

  // Hidden File input ref for images and vector project imports
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonImportInputRef = useRef<HTMLInputElement>(null);

  // Drawer Action Handlers
  const handleDrawerCopy = () => {
    const selected = (elements || []).filter((e) => (selectedIds || []).includes(e.id));
    if (selected.length > 0) {
      setClipboardElements(JSON.parse(JSON.stringify(selected)));
    }
  };

  const handleDrawerPaste = () => {
    if (clipboardElements.length === 0) return;
    const cloned: CanvasElement[] = clipboardElements.map((el, i) => {
      const copy: CanvasElement = JSON.parse(JSON.stringify(el));
      copy.id = `${copy.type}-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`;
      copy.name = `${copy.name} (Copy)`;
      if (copy.type === 'path') {
        copy.nodes = copy.nodes.map((n) => ({
          anchor: { x: n.anchor.x + 30, y: n.anchor.y + 30 },
          handleIn: n.handleIn ? { x: n.handleIn.x + 30, y: n.handleIn.y + 30 } : null,
          handleOut: n.handleOut ? { x: n.handleOut.x + 30, y: n.handleOut.y + 30 } : null,
        }));
      } else if (copy.type === 'image') {
        copy.rect = { ...copy.rect, x: copy.rect.x + 30, y: copy.rect.y + 30 };
      } else if (copy.type === 'text') {
        copy.position = { x: copy.position.x + 30, y: copy.position.y + 30 };
      }
      return copy;
    });

    setHistoryStack((prev) => [...prev, elements]);
    setRedoStack([]);
    const nextElements = [...elements, ...cloned];
    setElements(nextElements);
    setSelectedIds(cloned.map((c) => c.id));
    saveCurrentProjectToStore(nextElements, artboard);
  };

  const handleDrawerSave = () => {
    saveCurrentProjectToStore(elements, artboard);
  };

  const handleDrawerSaveAs = () => {
    setIsExportOpen(true);
  };

  const handleDrawerImport = () => {
    jsonImportInputRef.current?.click();
  };

  // Sync projects to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('kreate_vector_saved_projects_v1', JSON.stringify(projects));
    } catch {
      // ignore
    }
  }, [projects]);

  // Fit Artboard to Screen
  const fitArtboardToScreen = useCallback(() => {
    if (typeof window === 'undefined') return;
    const padding = 100;
    const availW = window.innerWidth - padding - (isInspectorOpen ? 320 : 0);
    const availH = window.innerHeight - 160;

    const scaleX = availW / artboard.width;
    const scaleY = availH / artboard.height;
    const fitScale = Math.min(1.5, Math.max(0.1, Math.min(scaleX, scaleY) * 0.92));

    const cx = (window.innerWidth - (isInspectorOpen ? 320 : 0)) / 2;
    const cy = window.innerHeight / 2;

    const artboardCenter = {
      x: artboard.x + artboard.width / 2,
      y: artboard.y + artboard.height / 2,
    };

    const newX = cx - artboardCenter.x * fitScale;
    const newY = cy - artboardCenter.y * fitScale;

    setTransform({ scale: fitScale, x: newX, y: newY });
  }, [artboard, isInspectorOpen]);

  // Fit artboard when opening editor
  useEffect(() => {
    if (currentScreen === 'editor') {
      setTimeout(() => fitArtboardToScreen(), 50);
    }
  }, [currentScreen, fitArtboardToScreen]);

  // Save current project state back to projects list
  const saveCurrentProjectToStore = useCallback(
    (updatedElements: CanvasElement[], updatedArtboard: ArtboardConfig) => {
      if (!activeProjectId) return;
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id === activeProjectId) {
            return {
              ...p,
              elements: updatedElements,
              artboard: updatedArtboard,
              updatedAt: Date.now(),
              timeAgo: 'Just now',
            };
          }
          return p;
        })
      );
    },
    [activeProjectId]
  );

  // Record history snapshot before modification
  const recordHistory = useCallback(() => {
    setHistoryStack((prev) => [...prev.slice(-30), elements]);
    setRedoStack([]);
  }, [elements]);

  // Elements update helper with history recording
  const handleElementsChange = useCallback(
    (newElements: CanvasElement[]) => {
      recordHistory();
      setElements(newElements);
      saveCurrentProjectToStore(newElements, artboard);
    },
    [recordHistory, saveCurrentProjectToStore, artboard]
  );

  // Open Project Handler
  const handleOpenProject = (project: SavedProject) => {
    setActiveProjectId(project.id);
    setElements(project.elements || []);
    setArtboard(
      project.artboard || {
        x: 100,
        y: 100,
        width: project.canvasConfig.width,
        height: project.canvasConfig.height,
        color: project.canvasConfig.isTransparent ? 'transparent' : project.canvasConfig.backgroundColor,
        name: project.canvasConfig.name,
      }
    );
    setActiveCanvasConfig(project.canvasConfig);
    setHistoryStack([]);
    setRedoStack([]);
    setActivePenNodes([]);
    setSelectedIds([]);
    setCurrentScreen('editor');
  };

  // Create New Canvas Project Handler
  const handleCreateCanvas = (config: CanvasConfig) => {
    const newId = `proj-${Date.now()}`;
    const newArtboard: ArtboardConfig = {
      x: 100,
      y: 100,
      width: config.width,
      height: config.height,
      color: config.isTransparent ? 'transparent' : config.backgroundColor,
      name: config.name,
    };

    const newProject: SavedProject = {
      id: newId,
      title: config.name,
      updatedAt: Date.now(),
      timeAgo: 'Just now',
      previewBg: '#E8EEF5',
      iconName: 'gesture',
      canvasConfig: config,
      elements: [],
      artboard: newArtboard,
    };

    setProjects((prev) => [newProject, ...prev]);
    setActiveProjectId(newId);
    setElements([]);
    setArtboard(newArtboard);
    setActiveCanvasConfig(config);
    setHistoryStack([]);
    setRedoStack([]);
    setActivePenNodes([]);
    setSelectedIds([]);
    setCurrentScreen('editor');
  };

  // Import file handler
  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);
        if (parsed && (parsed.elements || Array.isArray(parsed))) {
          const importedElements = parsed.elements || parsed;
          const importedArtboard = parsed.artboard || {
            x: 100,
            y: 100,
            width: 1080,
            height: 1080,
            color: '#ffffff',
            name: file.name.replace(/\.[^/.]+$/, ''),
          };

          const newProj: SavedProject = {
            id: `proj-import-${Date.now()}`,
            title: file.name.replace(/\.[^/.]+$/, ''),
            updatedAt: Date.now(),
            timeAgo: 'Just now',
            previewBg: '#E8EEF5',
            iconName: 'layers',
            canvasConfig: {
              name: file.name.replace(/\.[^/.]+$/, ''),
              width: importedArtboard.width || 1080,
              height: importedArtboard.height || 1080,
              isPortrait: (importedArtboard.height || 1080) >= (importedArtboard.width || 1080),
              dpi: 72,
              colorMode: 'RGB (Web / Screen)',
              backgroundColor: importedArtboard.color || '#ffffff',
              isTransparent: false,
            },
            artboard: importedArtboard,
            elements: importedElements,
          };

          setProjects((prev) => [newProj, ...prev]);
          handleOpenProject(newProj);
        }
      } catch (err) {
        console.error('Failed to import vector project file:', err);
      }
    };
    reader.readAsText(file);
  };

  // Delete project handler
  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // Single element property patch
  const handleUpdateElement = useCallback(
    (id: string, patch: Partial<CanvasElement>) => {
      setElements((prev) => {
        const next = prev.map((el) => {
          if (el.id === id) {
            return { ...el, ...patch } as CanvasElement;
          }
          return el;
        });
        saveCurrentProjectToStore(next, artboard);
        return next;
      });
    },
    [saveCurrentProjectToStore, artboard]
  );

  // Delete elements
  const handleDeleteElements = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const next = elements.filter((el) => !ids.includes(el.id));
      setElements(next);
      setSelectedIds([]);
      saveCurrentProjectToStore(next, artboard);
    },
    [elements, saveCurrentProjectToStore, artboard]
  );

  // Duplicate element
  const handleDuplicateElement = useCallback(
    (id: string) => {
      const target = elements.find((e) => e.id === id);
      if (!target) return;

      const copy: CanvasElement = {
        ...target,
        id: `${target.type}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: `${target.name} (Copy)`,
      };

      if (copy.type === 'path') {
        copy.nodes = copy.nodes.map((n) => ({
          anchor: { x: n.anchor.x + 25, y: n.anchor.y + 25 },
          handleIn: n.handleIn ? { x: n.handleIn.x + 25, y: n.handleIn.y + 25 } : null,
          handleOut: n.handleOut ? { x: n.handleOut.x + 25, y: n.handleOut.y + 25 } : null,
        }));
      } else if (copy.type === 'image') {
        copy.rect = { ...copy.rect, x: copy.rect.x + 25, y: copy.rect.y + 25 };
      } else if (copy.type === 'text') {
        copy.position = { x: copy.position.x + 25, y: copy.position.y + 25 };
      }

      const next = [...elements, copy];
      setElements(next);
      setSelectedIds([copy.id]);
      saveCurrentProjectToStore(next, artboard);
    },
    [elements, saveCurrentProjectToStore, artboard]
  );

  // Reorder elements
  const handleReorderElement = useCallback(
    (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => {
      setElements((prev) => {
        const index = prev.findIndex((e) => e.id === id);
        if (index === -1) return prev;

        const next = [...prev];
        const [item] = next.splice(index, 1);

        if (direction === 'top') {
          next.push(item);
        } else if (direction === 'bottom') {
          next.unshift(item);
        } else if (direction === 'up') {
          const newIdx = Math.min(next.length, index + 1);
          next.splice(newIdx, 0, item);
        } else if (direction === 'down') {
          const newIdx = Math.max(0, index - 1);
          next.splice(newIdx, 0, item);
        }

        saveCurrentProjectToStore(next, artboard);
        return next;
      });
    },
    [saveCurrentProjectToStore, artboard]
  );

  // Advanced Alignment (relative to selection or artboard)
  const handleAlignElementsAdvanced = useCallback(
    (
      alignment: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom' | 'distributeH' | 'distributeV',
      relativeToArtboard = false
    ) => {
      if (selectedIds.length === 0) return;
      const mappedAlign =
        alignment === 'centerX'
          ? 'center'
          : alignment === 'centerY'
          ? 'middle'
          : alignment;
      const next = alignElements(
        elements,
        selectedIds,
        mappedAlign,
        relativeToArtboard ? artboard : undefined
      );
      handleElementsChange(next);
    },
    [elements, selectedIds, artboard, handleElementsChange]
  );

  // Flip Horizontal
  const handleFlipH = useCallback(() => {
    if (selectedIds.length === 0) return;
    const next = elements.map((el) => {
      if (selectedIds.includes(el.id) && !el.isLocked) {
        return flipElementH(el);
      }
      return el;
    });
    handleElementsChange(next);
  }, [elements, selectedIds, handleElementsChange]);

  // Flip Vertical
  const handleFlipV = useCallback(() => {
    if (selectedIds.length === 0) return;
    const next = elements.map((el) => {
      if (selectedIds.includes(el.id) && !el.isLocked) {
        return flipElementV(el);
      }
      return el;
    });
    handleElementsChange(next);
  }, [elements, selectedIds, handleElementsChange]);

  // Rotate Selected Elements by degrees
  const handleRotateDeg = useCallback(
    (deg: number) => {
      if (selectedIds.length === 0) return;
      const bounds = calculateSelectionBounds(elements, selectedIds);
      if (!bounds) return;
      const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
      const rad = (deg * Math.PI) / 180;
      const next = elements.map((el) => {
        if (selectedIds.includes(el.id) && !el.isLocked) {
          return rotateElement(el, center, rad);
        }
        return el;
      });
      handleElementsChange(next);
    },
    [elements, selectedIds, handleElementsChange]
  );

  // Combine Shapes (Boolean Operations: Unite, Subtract, Intersect, Exclude)
  const handleCombineShapes = useCallback(
    (operation: 'unite' | 'subtract' | 'intersect' | 'exclude') => {
      const selectedPaths = elements.filter(
        (el): el is VectorPathElement => selectedIds.includes(el.id) && el.type === 'path'
      );
      if (selectedPaths.length < 2) return;

      const combined = combineVectorPaths(selectedPaths, operation);
      if (!combined) return;

      const unselectedElements = elements.filter((el) => !selectedIds.includes(el.id));
      const nextElements = [...unselectedElements, combined];

      handleElementsChange(nextElements);
      setSelectedIds([combined.id]);
    },
    [elements, selectedIds, handleElementsChange]
  );

  // Batch update selected elements
  const handleUpdateSelectedElements = useCallback(
    (patch: Partial<CanvasElement>) => {
      if (selectedIds.length === 0) return;
      const next = elements.map((el) => {
        if (selectedIds.includes(el.id) && !el.isLocked) {
          return { ...el, ...patch } as CanvasElement;
        }
        return el;
      });
      handleElementsChange(next);
    },
    [elements, selectedIds, handleElementsChange]
  );

  // Alignment to Artboard (inspector compatibility)
  const handleAlignElements = useCallback(
    (alignment: 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom') => {
      handleAlignElementsAdvanced(alignment, true);
    },
    [handleAlignElementsAdvanced]
  );

  // Selection helper
  const handleSelectElement = useCallback((id: string | null, multi = false) => {
    if (!id) {
      setSelectedIds([]);
      return;
    }
    if (multi) {
      setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    } else {
      setSelectedIds([id]);
    }
  }, []);

  // Finish active Bézier pen path (close loop or keep open)
  const finishActivePenPath = useCallback(
    (close = false) => {
      if (activePenNodes.length > 1) {
        const count = elements.length + 1;
        const newPath: VectorPathElement = {
          type: 'path',
          id: `bezier-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: `Bézier Path ${count}`,
          isVisible: true,
          isLocked: false,
          opacity: 1.0,
          nodes: [...activePenNodes],
          color: selectedColor,
          fillColor: close ? fillColor : null,
          strokeWidth: strokeWidth,
          isClosed: close,
        };
        handleElementsChange([...elements, newPath]);
        setActivePenNodes([]);
        setSelectedIds([newPath.id]);
      } else {
        setActivePenNodes([]);
      }
    },
    [activePenNodes, elements, selectedColor, fillColor, strokeWidth, handleElementsChange]
  );

  // Tool change
  const handleToolChange = useCallback(
    (tool: ToolMode) => {
      if (tool !== 'pen' && activePenNodes.length > 0) {
        finishActivePenPath(false);
      }
      setCurrentTool(tool);
    },
    [activePenNodes, finishActivePenPath]
  );

  // Undo
  const handleUndo = useCallback(() => {
    if (activePenNodes.length > 0) {
      setActivePenNodes((prev) => prev.slice(0, -1));
      return;
    }
    if (historyStack.length > 0) {
      const prevState = historyStack[historyStack.length - 1];
      setRedoStack((prev) => [...prev, elements]);
      setElements(prevState);
      setHistoryStack((prev) => prev.slice(0, -1));
      saveCurrentProjectToStore(prevState, artboard);
    }
  }, [activePenNodes, historyStack, elements, saveCurrentProjectToStore, artboard]);

  // Redo
  const handleRedo = useCallback(() => {
    if (redoStack.length > 0) {
      const nextState = redoStack[redoStack.length - 1];
      setHistoryStack((prev) => [...prev, elements]);
      setElements(nextState);
      setRedoStack((prev) => prev.slice(0, -1));
      saveCurrentProjectToStore(nextState, artboard);
    }
  }, [redoStack, elements, saveCurrentProjectToStore, artboard]);

  // Clear Canvas
  const handleClear = useCallback(() => {
    if (elements.length > 0 || activePenNodes.length > 0) {
      recordHistory();
      setElements([]);
      setActivePenNodes([]);
      setSelectedIds([]);
      saveCurrentProjectToStore([], artboard);
    }
  }, [elements, activePenNodes, recordHistory, saveCurrentProjectToStore, artboard]);

  // Image placement helper
  const handlePlaceImage = useCallback(
    (file: File, position?: Point) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        const img = new Image();
        img.onload = () => {
          const maxDim = 500;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = (h / w) * maxDim;
              w = maxDim;
            } else {
              w = (w / h) * maxDim;
              h = maxDim;
            }
          }

          const targetX = position ? position.x - w / 2 : artboard.x + (artboard.width - w) / 2;
          const targetY = position ? position.y - h / 2 : artboard.y + (artboard.height - h) / 2;

          const base64Data = src.includes('base64,') ? src.split('base64,')[1] : undefined;

          const newImage: VectorImageElement = {
            type: 'image',
            id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            name: `Image ${elements.filter((el) => el.type === 'image').length + 1}`,
            isVisible: true,
            isLocked: false,
            opacity: 1.0,
            src,
            base64Data,
            rect: { x: targetX, y: targetY, width: w, height: h },
            rotation: 0,
          };

          handleElementsChange([...elements, newImage]);
          setSelectedIds([newImage.id]);
          setCurrentTool('select');
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    },
    [artboard, elements, handleElementsChange]
  );

  // Keyboard Shortcuts Listener
  useEffect(() => {
    if (currentScreen !== 'editor') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (cmdOrCtrl && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (cmdOrCtrl && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDeleteElements(selectedIds);
        }
        return;
      }

      if (e.key === 'Enter') {
        if (activePenNodes.length > 1) {
          e.preventDefault();
          finishActivePenPath(false);
        }
        return;
      }

      if (e.shiftKey && e.key.toLowerCase() === 'x') {
        e.preventDefault();
        const prevStroke = selectedColor;
        const prevFill = fillColor;
        setSelectedColor(prevFill || '#000000');
        setFillColor(prevStroke);
        return;
      }

      if (e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setSelectedColor('#000000');
        setFillColor('#ffffff');
        setStrokeWidth(2);
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'v':
          setCurrentTool(e.shiftKey ? 'groupSelection' : 'select');
          break;
        case 'a':
          setCurrentTool('nodeSelect');
          break;
        case 'q':
          setCurrentTool('lasso');
          break;
        case 'y':
          setCurrentTool('magicWand');
          break;
        case 'p':
          setCurrentTool('pen');
          break;
        case 'n':
          setCurrentTool(e.shiftKey ? 'smooth' : 'pencil');
          break;
        case 'b':
          setCurrentTool('brush');
          break;
        case 'm':
          setCurrentTool(e.shiftKey ? 'roundedRectangle' : 'rectangle');
          break;
        case 'r':
          setCurrentTool(e.altKey ? 'reshape' : 'rotate');
          break;
        case 'o':
          setCurrentTool('reflect');
          break;
        case 'l':
        case 'c':
          setCurrentTool(e.key.toLowerCase() === 'c' && !e.shiftKey ? 'circle' : 'circle');
          break;
        case 's':
          setCurrentTool(e.shiftKey ? 'shear' : 'star');
          break;
        case 't':
          setCurrentTool('text');
          break;
        case 'e':
          setCurrentTool('eraser');
          break;
        case 'k':
          setCurrentTool('livePaint');
          break;
        case 'g':
          setCurrentTool('gradient');
          break;
        case 'i':
          setCurrentTool('eyedropper');
          break;
        case 'h':
          setCurrentTool('panZoom');
          break;
        case 'z':
          if (!cmdOrCtrl) {
            setCurrentTool('zoom');
          }
          break;
        case '\\':
          setCurrentTool('line');
          break;
        case '+':
        case '=':
          setTransform((prev) => ({ ...prev, scale: Math.min(6.0, prev.scale * 1.2) }));
          break;
        case '-':
        case '_':
          setTransform((prev) => ({ ...prev, scale: Math.max(0.1, prev.scale / 1.2) }));
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentScreen,
    activePenNodes,
    finishActivePenPath,
    handleUndo,
    handleRedo,
    selectedIds,
    handleDeleteElements,
    selectedColor,
    fillColor,
  ]);

  // View: Dashboard
  if (currentScreen === 'dashboard') {
    return (
      <DashboardScreen
        projects={projects}
        onOpenProject={handleOpenProject}
        onNewProjectClick={() => {
          setSelectedPresetForNew(null);
          setCurrentScreen('new_project');
        }}
        onImportFileClick={handleImportFile}
        onDeleteProject={handleDeleteProject}
      />
    );
  }

  // View: New Project Screen
  if (currentScreen === 'new_project') {
    return (
      <NewProjectScreen
        onBack={() => setCurrentScreen('dashboard')}
        onCreateCanvas={handleCreateCanvas}
        onSeeAllPresets={() => setCurrentScreen('presets')}
        initialPreset={selectedPresetForNew}
      />
    );
  }

  // View: Presets List
  if (currentScreen === 'presets') {
    return (
      <PresetSelectionScreen
        onBack={() => setCurrentScreen('new_project')}
        onSelectPreset={(preset) => {
          setSelectedPresetForNew(preset);
          setCurrentScreen('new_project');
        }}
      />
    );
  }

  // View: Full Illustrator Vector Canvas Editor
  return (
    <div className="relative w-screen h-screen overflow-hidden select-none font-sans bg-[#1e1e24]">
      {/* 1. Adobe Illustrator Application Menu & Document Tab Bar */}
      <IllustratorHeader
        artboard={artboard}
        transform={transform}
        elementsCount={elements.length}
        canUndo={historyStack.length > 0 || activePenNodes.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={handleClear}
        onZoomIn={() => setTransform((prev) => ({ ...prev, scale: Math.min(8.0, prev.scale * 1.25) }))}
        onZoomOut={() => setTransform((prev) => ({ ...prev, scale: Math.max(0.08, prev.scale / 1.25) }))}
        onResetZoom={() => setTransform((prev) => ({ ...prev, scale: 1.0 }))}
        onFitArtboard={fitArtboardToScreen}
        gridType={gridType}
        onGridTypeToggle={() =>
          setGridType((prev) => (prev === 'dots' ? 'grid' : prev === 'grid' ? 'none' : 'dots'))
        }
        pasteboardTheme={pasteboardTheme}
        onTogglePasteboardTheme={() =>
          setPasteboardTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
        onOpenArtboardSettings={() => setIsArtboardSettingsOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenAppSettings={() => setIsAppSettingsOpen(true)}
        onOpenRunScript={() => setIsRunScriptOpen(true)}
        onOpenWebAssets={() => setIsWebAssetsOpen(true)}
        onBackToDashboard={() => setCurrentScreen('dashboard')}
        onImageFileSelected={handlePlaceImage}
        onJsonImport={handleImportFile}
        hasActivePenPath={activePenNodes.length > 1}
        onFinishPath={() => finishActivePenPath(false)}
      />

      {/* 2. Main Interactive Vector Canvas (Pasteboard & Centered Artboard) */}
      <Canvas
        currentTool={currentTool}
        elements={elements}
        onElementsChange={handleElementsChange}
        selectedIds={selectedIds}
        onSelectElement={handleSelectElement}
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
        fillColor={fillColor}
        onFillColorChange={setFillColor}
        strokeWidth={strokeWidth}
        gridType={gridType}
        pasteboardTheme={pasteboardTheme}
        artboard={artboard}
        transform={transform}
        onTransformChange={setTransform}
        activePenNodes={activePenNodes}
        onActivePenNodesChange={setActivePenNodes}
        onFinishPenPath={finishActivePenPath}
        onImageFileSelected={handlePlaceImage}
        toolSettings={toolSettings}
      />

      {/* 3. Adobe Illustrator Left 2-Column 28-Tool Station */}
      <IllustratorToolbar
        currentTool={currentTool}
        onToolChange={handleToolChange}
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
        fillColor={fillColor}
        onFillColorChange={setFillColor}
        strokeWidth={strokeWidth}
        onStrokeWidthChange={setStrokeWidth}
        onOpenArtboardSettings={() => setIsArtboardSettingsOpen(true)}
      />

      {/* 4. Adobe Illustrator Right Docked Panels Strip */}
      <IllustratorRightDock
        elements={elements}
        selectedIds={selectedIds}
        onSelectElement={handleSelectElement}
        onUpdateElement={handleUpdateElement}
        onDeleteElements={handleDeleteElements}
        onDuplicateElement={handleDuplicateElement}
        onReorderElement={handleReorderElement}
        onAlignElements={handleAlignElementsAdvanced}
        onFlipH={handleFlipH}
        onFlipV={handleFlipV}
        onRotateDeg={handleRotateDeg}
        onCombineShapes={handleCombineShapes}
        artboard={artboard}
        onUpdateArtboard={(patch) => {
          const next = { ...artboard, ...patch };
          setArtboard(next);
          saveCurrentProjectToStore(elements, next);
        }}
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
        fillColor={fillColor}
        onFillColorChange={setFillColor}
        strokeWidth={strokeWidth}
        onStrokeWidthChange={setStrokeWidth}
        onOpenExportModal={() => setIsExportOpen(true)}
        onOpenArtboardSettings={() => setIsArtboardSettingsOpen(true)}
      />

      {/* 5. Adobe Illustrator Bottom Status & Control Bar */}
      <IllustratorBottomControlBar
        selectedIds={selectedIds}
        elements={elements}
        fillColor={fillColor}
        onFillColorChange={setFillColor}
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
        strokeWidth={strokeWidth}
        onStrokeWidthChange={setStrokeWidth}
        opacity={1.0}
        scale={transform.scale}
        onScaleChange={(newScale) => setTransform((prev) => ({ ...prev, scale: newScale }))}
      />

      {/* Hidden File Picker for Toolbar Image Placement */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handlePlaceImage(e.target.files[0]);
            e.target.value = '';
          }
        }}
      />

      {/* Hidden File Picker for Vector JSON Project Import */}
      <input
        ref={jsonImportInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleImportFile(e.target.files[0]);
            e.target.value = '';
          }
        }}
      />

      {/* Kreate Vector Studio Side Menu Navigation Drawer */}
      <SideMenuDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onNewProject={() => {
          setSelectedPresetForNew(null);
          setCurrentScreen('new_project');
        }}
        onOpenProject={() => setCurrentScreen('dashboard')}
        onSaveProject={handleDrawerSave}
        onSaveAsProject={handleDrawerSaveAs}
        onCopySelected={handleDrawerCopy}
        onPasteClipboard={handleDrawerPaste}
        hasSelection={selectedIds.length > 0}
        hasClipboard={clipboardElements.length > 0}
        onOpenArtboardSettings={() => setIsArtboardSettingsOpen(true)}
        onImport={handleDrawerImport}
        onOpenWebAssets={() => setIsWebAssetsOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenToolSettings={() => setIsToolSettingsOpen(true)}
        onOpenAppSettings={() => setIsAppSettingsOpen(true)}
        onOpenRunScript={() => setIsRunScriptOpen(true)}
        onExitToDashboard={() => setCurrentScreen('dashboard')}
      />

      {/* Inspector & Layers Side Dock Panel */}
      <InspectorPanel
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        elements={elements}
        selectedIds={selectedIds}
        onSelectElement={handleSelectElement}
        onUpdateElement={handleUpdateElement}
        onDeleteElements={handleDeleteElements}
        onDuplicateElement={handleDuplicateElement}
        onReorderElement={handleReorderElement}
        onAlignElements={handleAlignElements}
        artboard={artboard}
        onUpdateArtboard={(patch) => {
          const next = { ...artboard, ...patch };
          setArtboard(next);
          saveCurrentProjectToStore(elements, next);
        }}
      />

      {/* Interactive Minimap Navigator */}
      <Minimap
        elements={elements}
        artboard={artboard}
        transform={transform}
        onNavigate={(newX, newY) => setTransform((prev) => ({ ...prev, x: newX, y: newY }))}
        isOpen={isMinimapOpen}
        onToggle={() => setIsMinimapOpen(!isMinimapOpen)}
      />

      {/* Artboard Settings Modal */}
      <ArtboardSettingsModal
        isOpen={isArtboardSettingsOpen}
        onClose={() => setIsArtboardSettingsOpen(false)}
        artboard={artboard}
        onUpdateArtboard={(patch) => {
          const next = { ...artboard, ...patch };
          setArtboard(next);
          saveCurrentProjectToStore(elements, next);
        }}
        gridType={gridType}
        onGridTypeChange={setGridType}
      />

      {/* Web Assets Modal */}
      <WebAssetsModal
        isOpen={isWebAssetsOpen}
        onClose={() => setIsWebAssetsOpen(false)}
        artboard={artboard}
        onAddElement={(newElem) => {
          setHistoryStack((prev) => [...prev, elements]);
          setRedoStack([]);
          const next = [...elements, newElem];
          setElements(next);
          setSelectedIds([newElem.id]);
          saveCurrentProjectToStore(next, artboard);
        }}
      />

      {/* Run Script Macro Modal */}
      <RunScriptModal
        isOpen={isRunScriptOpen}
        onClose={() => setIsRunScriptOpen(false)}
        artboard={artboard}
        onAddElements={(newElems) => {
          setHistoryStack((prev) => [...prev, elements]);
          setRedoStack([]);
          const next = [...elements, ...newElems];
          setElements(next);
          setSelectedIds(newElems.map((e) => e.id));
          saveCurrentProjectToStore(next, artboard);
        }}
      />

      {/* App Settings Modal */}
      <AppSettingsModal
        isOpen={isAppSettingsOpen}
        onClose={() => setIsAppSettingsOpen(false)}
        dockPosition={dockPosition}
        onDockPositionChange={setDockPosition}
        pasteboardTheme={pasteboardTheme}
        onTogglePasteboardTheme={() =>
          setPasteboardTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
        gridType={gridType}
        onGridTypeChange={setGridType}
      />

      {/* Tool Specific Settings Dialog */}
      <ToolSettingsModal
        isOpen={isToolSettingsOpen}
        onClose={() => setIsToolSettingsOpen(false)}
        settings={toolSettings}
        config={toolSettings}
        onSaveSettings={(newSettings) => setToolSettings(newSettings)}
        onUpdateConfig={(patch) => setToolSettings((prev) => ({ ...prev, ...patch }))}
      />

      {/* Export & Share Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        elements={elements}
        artboard={artboard}
        selectedIds={selectedIds}
        onImportProject={({ elements: imported, artboard: importedArtboard }) => {
          const seen = new Set<string>();
          const sanitized = imported.map((p, i) => {
            let id = p.id || `imported-${i}`;
            if (seen.has(id)) {
              id = `${id}-${i}-${Date.now().toString(36)}`;
            }
            seen.add(id);
            return { ...p, id };
          });
          setElements(sanitized);
          if (importedArtboard) setArtboard(importedArtboard);
          setActivePenNodes([]);
          setSelectedIds([]);
          if (importedArtboard) {
            saveCurrentProjectToStore(sanitized, importedArtboard);
          }
        }}
      />

      {/* Shortcuts Guide Modal */}
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
    </div>
  );
}
