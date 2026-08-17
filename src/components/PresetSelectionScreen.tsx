import React, { useState } from 'react';
import {
  ArrowLeft,
  Smartphone,
  Square,
  FileText,
  Monitor,
  ChevronRight,
  Sparkles,
  Share2,
  Video,
  CreditCard,
  FileCheck,
  Layout,
  Image as ImageIcon,
} from 'lucide-react';

export interface PresetItem {
  id: string;
  category: 'All' | 'Popular' | 'Social Media' | 'Print' | 'Devices';
  name: string;
  subtitle: string;
  width: number;
  height: number;
  icon: React.ReactNode;
}

export const PRESET_LIST: PresetItem[] = [
  {
    id: 'ig-square',
    category: 'Social Media',
    name: 'Instagram Square',
    subtitle: '1080 × 1080 px (1:1)',
    width: 1080,
    height: 1080,
    icon: <Square className="w-5 h-5" />,
  },
  {
    id: 'ig-portrait',
    category: 'Social Media',
    name: 'Instagram Portrait',
    subtitle: '1080 × 1350 px (4:5)',
    width: 1080,
    height: 1350,
    icon: <Smartphone className="w-5 h-5" />,
  },
  {
    id: 'ig-story',
    category: 'Social Media',
    name: 'Instagram Story / Reel',
    subtitle: '1080 × 1920 px (9:16)',
    width: 1080,
    height: 1920,
    icon: <Smartphone className="w-5 h-5" />,
  },
  {
    id: 'fb-post',
    category: 'Social Media',
    name: 'Facebook Post',
    subtitle: '1200 × 630 px (1.91:1)',
    width: 1200,
    height: 630,
    icon: <Layout className="w-5 h-5" />,
  },
  {
    id: 'fb-cover',
    category: 'Social Media',
    name: 'Facebook Cover',
    subtitle: '820 × 360 px',
    width: 820,
    height: 360,
    icon: <Layout className="w-5 h-5" />,
  },
  {
    id: 'yt-thumbnail',
    category: 'Social Media',
    name: 'YouTube Thumbnail',
    subtitle: '1920 × 1080 px (16:9)',
    width: 1920,
    height: 1080,
    icon: <Video className="w-5 h-5" />,
  },
  {
    id: 'twitter-header',
    category: 'Social Media',
    name: 'Twitter / X Header',
    subtitle: '1500 × 500 px (3:1)',
    width: 1500,
    height: 500,
    icon: <Layout className="w-5 h-5" />,
  },
  {
    id: 'pinterest-pin',
    category: 'Social Media',
    name: 'Pinterest Pin',
    subtitle: '1000 × 1500 px (2:3)',
    width: 1000,
    height: 1500,
    icon: <Smartphone className="w-5 h-5" />,
  },
  {
    id: 'a3-doc',
    category: 'Print',
    name: 'A3 Document / Poster',
    subtitle: '1754 × 2480 px (297×420 mm)',
    width: 1754,
    height: 2480,
    icon: <FileText className="w-5 h-5" />,
  },
  {
    id: 'a4-doc',
    category: 'Print',
    name: 'A4 Document',
    subtitle: '1240 × 1754 px (210×297 mm)',
    width: 1240,
    height: 1754,
    icon: <FileText className="w-5 h-5" />,
  },
  {
    id: 'a5-doc',
    category: 'Print',
    name: 'A5 Document',
    subtitle: '874 × 1240 px (148×210 mm)',
    width: 874,
    height: 1240,
    icon: <FileText className="w-5 h-5" />,
  },
  {
    id: 'letter-size',
    category: 'Print',
    name: 'Letter Size',
    subtitle: '1275 × 1650 px (8.5×11 in)',
    width: 1275,
    height: 1650,
    icon: <FileCheck className="w-5 h-5" />,
  },
  {
    id: 'business-card',
    category: 'Print',
    name: 'Business Card',
    subtitle: '1050 × 600 px (3.5×2 in)',
    width: 1050,
    height: 600,
    icon: <CreditCard className="w-5 h-5" />,
  },
  {
    id: 'mobile-screen',
    category: 'Devices',
    name: 'Mobile Screen',
    subtitle: '1170 × 2532 px (iPhone / Android)',
    width: 1170,
    height: 2532,
    icon: <Smartphone className="w-5 h-5" />,
  },
  {
    id: 'desktop-hd',
    category: 'Devices',
    name: 'Desktop Full HD',
    subtitle: '1920 × 1080 px (16:9)',
    width: 1920,
    height: 1080,
    icon: <Monitor className="w-5 h-5" />,
  },
  {
    id: 'tablet-ipad',
    category: 'Devices',
    name: 'Tablet Screen (iPad Pro)',
    subtitle: '2048 × 2732 px',
    width: 2048,
    height: 2732,
    icon: <Monitor className="w-5 h-5" />,
  },
];

interface PresetSelectionScreenProps {
  onBack: () => void;
  onSelectPreset: (preset: { name: string; width: number; height: number }) => void;
}

export const PresetSelectionScreen: React.FC<PresetSelectionScreenProps> = ({
  onBack,
  onSelectPreset,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Social Media', 'Print', 'Devices'];

  const filteredPresets =
    selectedCategory === 'All'
      ? PRESET_LIST
      : PRESET_LIST.filter((p) => p.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#F3F5F9] text-neutral-900 flex flex-col font-sans select-none antialiased">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-[#F3F5F9]/90 backdrop-blur-md px-4 sm:px-6 h-16 flex items-center justify-between border-b border-black/[0.04]">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-neutral-200/70 text-neutral-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-neutral-900 leading-none">Canvas Presets</h1>
            <p className="text-[11px] text-neutral-500 font-medium mt-0.5">Select a template dimension</p>
          </div>
        </div>
      </header>

      {/* Category Filter Pills */}
      <div className="px-4 sm:px-6 py-3 max-w-4xl w-full mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-[#387BFA] text-white shadow-sm shadow-[#387BFA]/30'
                : 'bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200/60'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Preset Cards Grid */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pt-2 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredPresets.map((preset) => (
            <div
              key={preset.id}
              onClick={() => onSelectPreset({ name: preset.name, width: preset.width, height: preset.height })}
              className="bg-white rounded-2xl p-4 border border-black/[0.04] shadow-sm hover:shadow-md hover:border-[#387BFA]/40 transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#E8EEF5] text-[#387BFA] flex items-center justify-center group-hover:bg-blue-50 transition-colors shrink-0">
                  {preset.icon}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-neutral-900 group-hover:text-[#387BFA] transition-colors">
                    {preset.name}
                  </h4>
                  <p className="text-xs text-neutral-500 font-mono mt-0.5">{preset.subtitle}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-neutral-400 group-hover:text-[#387BFA] group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};
