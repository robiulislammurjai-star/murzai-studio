import React, { useState } from 'react';
import {
  Search,
  Plus,
  FolderOpen,
  LayoutGrid,
  ChevronRight,
  Layers,
  Sparkles,
  Brush,
  Palette,
  FileCode,
  Smartphone,
  Square,
  BookOpen,
  Award,
  MoreVertical,
  Trash2,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import { SavedProject, CanvasConfig } from '../types';
import { MurzaiStudioLogo } from './MurzaiStudioLogo';
import { MobileInstallModal } from './MobileInstallModal';

interface DashboardScreenProps {
  projects: SavedProject[];
  onOpenProject: (project: SavedProject) => void;
  onNewProjectClick: () => void;
  onImportFileClick: (file: File) => void;
  onDeleteProject: (id: string) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  projects = [],
  onOpenProject,
  onNewProjectClick,
  onImportFileClick,
  onDeleteProject,
}) => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isMobileInstallOpen, setIsMobileInstallOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeProjectMenu, setActiveProjectMenu] = useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const safeProjects = Array.isArray(projects) ? projects : [];
  const filteredProjects = safeProjects.filter((p) =>
    (p?.title || '').toLowerCase().includes((searchQuery || '').toLowerCase())
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImportFileClick(e.target.files[0]);
      e.target.value = '';
      setIsSheetOpen(false);
    }
  };

  const getIcon = (name: SavedProject['iconName']) => {
    switch (name) {
      case 'brush':
        return <Brush className="w-9 h-9 text-[#387BFA]" />;
      case 'badge':
        return <Award className="w-9 h-9 text-[#387BFA]" />;
      case 'menu_book':
        return <BookOpen className="w-9 h-9 text-[#387BFA]" />;
      case 'layers':
        return <Layers className="w-9 h-9 text-[#387BFA]" />;
      case 'gesture':
      default:
        return <Sparkles className="w-9 h-9 text-[#387BFA]" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F5F9] text-neutral-900 flex flex-col font-sans select-none antialiased">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-[#F3F5F9]/90 backdrop-blur-md px-4 sm:px-6 h-16 flex items-center justify-between border-b border-black/[0.04]">
        <div className="flex items-center gap-3">
          <MurzaiStudioLogo size={42} />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-neutral-900 leading-none">Murzai</h1>
            <p className="text-[11px] text-neutral-500 font-medium tracking-wide mt-0.5">Vector Studio</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isSearchOpen ? (
            <div className="relative flex items-center animate-in fade-in zoom-in-95 duration-150">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                autoFocus
                className="w-48 sm:w-64 pl-8 pr-8 py-1.5 bg-white rounded-xl text-sm border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#387BFA]/30 shadow-sm"
              />
              <Search className="w-4 h-4 text-neutral-400 absolute left-2.5" />
              <button
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery('');
                }}
                className="absolute right-2 text-xs text-neutral-400 hover:text-neutral-700"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2.5 rounded-xl hover:bg-neutral-200/70 text-neutral-700 transition-colors"
              title="Search projects"
            >
              <Search className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={() => setIsMobileInstallOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#387BFA]/10 text-[#387BFA] hover:bg-[#387BFA]/20 font-bold text-xs transition-colors"
            title="Download / Install Mobile App"
          >
            <Smartphone className="w-4 h-4" />
            <span className="hidden sm:inline">Install App</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-xl hover:bg-neutral-200/70 text-neutral-700 transition-colors hidden sm:flex"
            title="Import .kreate or .json project"
          >
            <FolderOpen className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Hidden File Input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.kreate,.svg"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-28">
        {/* Welcome Section */}
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            Welcome back, Creator
          </h2>
          <div className="flex items-center justify-between mt-1.5">
            <p className="text-sm text-neutral-500">
              You have <span className="font-semibold text-neutral-800">{safeProjects.length}</span> active vector projects.
            </p>
            <button
              onClick={onNewProjectClick}
              className="text-xs sm:text-sm font-bold text-[#387BFA] hover:text-blue-700 flex items-center gap-0.5"
            >
              <span>Quick Start</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Project Grid */}
        {filteredProjects.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-neutral-100 shadow-sm my-8">
            <div className="w-16 h-16 rounded-2xl bg-[#E8EEF5] text-[#387BFA] flex items-center justify-center mx-auto mb-4">
              <Brush className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-neutral-800">No vector projects found</h3>
            <p className="text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
              {searchQuery ? 'Try clearing your search query.' : 'Create your first vector canvas project or import an existing workspace.'}
            </p>
            <button
              onClick={onNewProjectClick}
              className="mt-5 px-5 py-2.5 bg-[#387BFA] text-white rounded-xl font-bold text-sm hover:bg-blue-600 shadow-md shadow-[#387BFA]/20 transition-all inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Project</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => onOpenProject(project)}
                className="group relative bg-white rounded-2xl sm:rounded-3xl border border-black/[0.04] shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer flex flex-col aspect-[1/1.05]"
              >
                {/* Project Visual Preview Thumbnail */}
                <div
                  className="flex-1 w-full flex items-center justify-center relative transition-transform duration-300 group-hover:scale-[1.02]"
                  style={{ backgroundColor: project.previewBg || '#E8EEF5' }}
                >
                  <div className="p-4 rounded-2xl bg-white/70 backdrop-blur-sm shadow-sm group-hover:shadow transition-shadow">
                    {getIcon(project.iconName)}
                  </div>

                  {/* Top-right menu trigger */}
                  <div className="absolute top-2 right-2 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveProjectMenu(activeProjectMenu === project.id ? null : project.id);
                      }}
                      className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-neutral-700 shadow-sm"
                      title="Project options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {/* Dropdown Menu */}
                    {activeProjectMenu === project.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-0 top-8 z-20 w-36 bg-white rounded-xl shadow-lg border border-neutral-100 py-1 text-xs text-neutral-700 animate-in fade-in zoom-in-95 duration-100"
                      >
                        <button
                          onClick={() => {
                            setActiveProjectMenu(null);
                            onOpenProject(project);
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-neutral-50 flex items-center gap-2 font-medium"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-neutral-500" />
                          <span>Open</span>
                        </button>
                        <button
                          onClick={() => {
                            setActiveProjectMenu(null);
                            onDeleteProject(project.id);
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Project Metadata Footer */}
                <div className="p-3 sm:p-4 bg-white border-t border-black/[0.03]">
                  <h4 className="font-bold text-xs sm:text-sm text-neutral-900 truncate leading-snug">
                    {project.title}
                  </h4>
                  <div className="flex items-center justify-between mt-1 text-[11px] text-neutral-400 font-medium">
                    <span>{project.timeAgo}</span>
                    <span className="font-mono text-[10px] bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-600">
                      {project.canvasConfig.width}×{project.canvasConfig.height}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Floating Bottom Action Bar Button */}
      <div className="fixed bottom-0 left-0 right-0 z-30 p-4 sm:p-6 bg-gradient-to-t from-[#F3F5F9] via-[#F3F5F9]/90 to-transparent pointer-events-none flex justify-center">
        <button
          onClick={() => setIsSheetOpen(true)}
          className="pointer-events-auto w-full max-w-md bg-[#387BFA] hover:bg-blue-600 active:scale-[0.98] text-white font-bold py-3.5 sm:py-4 px-6 rounded-2xl shadow-lg shadow-[#387BFA]/30 flex items-center justify-center gap-2.5 transition-all text-sm sm:text-base"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>Create or Open</span>
        </button>
      </div>

      {/* Bottom Sheet Modal (Create or Open) */}
      {isSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl sm:mb-6 p-6 shadow-2xl animate-in slide-in-from-bottom-6 duration-200"
          >
            {/* Sheet Handle */}
            <div className="w-10 h-1.5 bg-neutral-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-neutral-900">Create or Open</h3>
              <button
                onClick={() => setIsSheetOpen(false)}
                className="text-neutral-400 hover:text-neutral-700 text-sm font-medium p-1"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Option 1: New Project */}
              <div
                onClick={() => {
                  setIsSheetOpen(false);
                  onNewProjectClick();
                }}
                className="flex items-center gap-4 p-3.5 rounded-2xl hover:bg-neutral-50 active:bg-neutral-100 transition-colors cursor-pointer border border-neutral-100"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#387BFA] flex items-center justify-center shrink-0">
                  <Plus className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-neutral-900">New Project</h4>
                  <p className="text-xs text-neutral-500 mt-0.5">Start with a blank canvas or custom dimensions</p>
                </div>
              </div>

              {/* Option 2: Open Project */}
              <div
                onClick={() => {
                  fileInputRef.current?.click();
                }}
                className="flex items-center gap-4 p-3.5 rounded-2xl hover:bg-neutral-50 active:bg-neutral-100 transition-colors cursor-pointer border border-neutral-100"
              >
                <div className="w-12 h-12 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center shrink-0">
                  <FolderOpen className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-neutral-900">Open Project</h4>
                  <p className="text-xs text-neutral-500 mt-0.5">Import a .murzai, .kreate, .json, or .svg vector artwork</p>
                </div>
              </div>

              {/* Option 3: Manage Projects */}
              <div
                onClick={() => {
                  setIsSheetOpen(false);
                  setIsSearchOpen(true);
                }}
                className="flex items-center gap-4 p-3.5 rounded-2xl hover:bg-neutral-50 active:bg-neutral-100 transition-colors cursor-pointer border border-neutral-100"
              >
                <div className="w-12 h-12 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center shrink-0">
                  <LayoutGrid className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-neutral-900">Manage Projects</h4>
                  <p className="text-xs text-neutral-500 mt-0.5">View, filter and organize all your saved workspaces</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Install & APK Guide Modal */}
      <MobileInstallModal
        isOpen={isMobileInstallOpen}
        onClose={() => setIsMobileInstallOpen(false)}
      />
    </div>
  );
};
