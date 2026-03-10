'use client';

import { useState } from 'react';
import Tabs from '@/components/ui/Tabs';
import SearchPanel from './SearchPanel';
import ImportPanel from './ImportPanel';
import SettingsPanel from './SettingsPanel';
import { exportChart } from '@/lib/export';
import type { Song, ChartSettings, ChartState } from '@/types';

type SidebarTab = 'search' | 'import' | 'settings';

const TABS: { id: SidebarTab; label: string }[] = [
  { id: 'search', label: 'Search' },
  { id: 'import', label: 'Import' },
  { id: 'settings', label: 'Settings' },
];

interface SidebarProps {
  settings: ChartSettings;
  chartState: ChartState;
  onAddSong: (song: Song) => void;
  isSongInChart: (id: string) => boolean;
  onUpdateSettings: (settings: Partial<ChartSettings>) => void;
  onResizeGrid: (cols: number, rows: number) => void;
  onClearChart: () => void;
}

export default function Sidebar({
  settings,
  chartState,
  onAddSong,
  isSongInChart,
  onUpdateSettings,
  onResizeGrid,
  onClearChart,
}: SidebarProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('search');
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportChart(chartState);
    } finally {
      setExporting(false);
    }
  };

  return (
    <aside
      aria-label="Sidebar"
      className="flex h-screen w-80 shrink-0 flex-col border-r border-zinc-800 bg-zinc-900"
    >
      {/* Logo */}
      <header className="flex items-center gap-2 border-b border-zinc-800 px-4 py-4">
        <span className="text-lg font-bold text-white tracking-tight">
          song<span className="text-(--accent)">chart</span>
        </span>
        <span className="text-xs text-zinc-500 mt-0.5">by Last.fm</span>
      </header>

      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} className="px-2 shrink-0" />

      <div className="flex-1 overflow-y-auto px-3 py-3">
        {activeTab === 'search' && (
          <SearchPanel onAddSong={onAddSong} isSongInChart={isSongInChart} />
        )}
        {activeTab === 'import' && (
          <ImportPanel onAddSong={onAddSong} isSongInChart={isSongInChart} />
        )}
        {activeTab === 'settings' && (
          <SettingsPanel
            settings={settings}
            onUpdateSettings={onUpdateSettings}
            onResizeGrid={onResizeGrid}
            onClearChart={onClearChart}
            onExport={handleExport}
            exporting={exporting}
          />
        )}
      </div>
    </aside>
  );
}
