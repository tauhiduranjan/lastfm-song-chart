'use client';

import { useRef, useState } from 'react';
import { useChart } from '@/hooks/useChart';
import Sidebar from '@/components/sidebar/Sidebar';
import ChartCanvas from '@/components/chart/ChartCanvas';
import ArtModal from '@/components/ui/ArtModal';
import type { Song } from '@/types';

export default function Home() {
  const { state, addSong, removeSong, moveSong, updateSettings, resizeGrid, clearChart, isSongInChart } = useChart();
  const chartRef = useRef<HTMLDivElement>(null);
  const [editingSlot, setEditingSlot] = useState<number | null>(null);

  const handleDropSong = (song: Song, slotIndex: number) => {
    addSong(song, slotIndex);
  };

  const handleApplyArt = (artUrl: string) => {
    if (editingSlot === null) return;
    const song = state.slots[editingSlot];
    if (song) addSong({ ...song, artUrl }, editingSlot);
    setEditingSlot(null);
  };

  return (
    <main className="flex h-screen overflow-hidden bg-[#0a0a0a] text-white">
      <Sidebar
        settings={state.settings}
        chartState={state}
        onAddSong={addSong}
        isSongInChart={isSongInChart}
        onUpdateSettings={updateSettings}
        onResizeGrid={resizeGrid}
        onClearChart={clearChart}
      />

      <div className="flex flex-1 items-start justify-center overflow-auto p-8">
        <ChartCanvas
          ref={chartRef}
          state={state}
          onMoveSong={moveSong}
          onRemoveSong={removeSong}
          onDropSong={handleDropSong}
          onEditArt={setEditingSlot}
        />
      </div>

      {editingSlot !== null && state.slots[editingSlot] && (
        <ArtModal
          song={state.slots[editingSlot]!}
          onApply={handleApplyArt}
          onClose={() => setEditingSlot(null)}
        />
      )}
    </main>
  );
}
