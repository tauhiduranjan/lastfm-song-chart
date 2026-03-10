'use client';

import { memo } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Music, Plus, Check, ChevronDown } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import { useImport } from '@/hooks/useLastfm';
import type { Song, ImportMode, LastfmPeriod } from '@/types';

const IMPORT_TABS: { id: ImportMode; label: string }[] = [
  { id: 'top', label: 'Top Tracks' },
  { id: 'recent', label: 'Recent' },
  { id: 'loved', label: 'Loved' },
];

const PERIOD_OPTIONS: { value: LastfmPeriod; label: string }[] = [
  { value: 'overall', label: 'All time' },
  { value: '7day', label: '7 days' },
  { value: '1month', label: '1 month' },
  { value: '3month', label: '3 months' },
  { value: '6month', label: '6 months' },
  { value: '12month', label: '1 year' },
];

interface ImportResultItemProps {
  song: Song;
  index: number;
  isInChart: boolean;
  onAdd: (song: Song) => void;
}

const ImportResultItem = memo(function ImportResultItem({ song, index, isInChart, onAdd }: ImportResultItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `import-${song.id}-${index}`,
    data: { type: 'search-result', song },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ opacity: isDragging ? 0.4 : 1 }}
      className="flex items-center gap-2.5 rounded p-2 hover:bg-zinc-800 transition-colors group cursor-grab active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <span className="w-5 shrink-0 text-right text-xs text-zinc-600">{index + 1}</span>
      <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-zinc-700">
        {song.artUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={song.artUrl}
            alt={`${song.title} art`}
            width={40}
            height={40}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Music size={16} className="text-zinc-500" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-white">{song.title}</p>
        <p className="truncate text-xs text-zinc-400">{song.artist}</p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          onAdd(song);
        }}
        aria-label={isInChart ? `${song.title} already in chart` : `Add ${song.title} to chart`}
        className="shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
        disabled={isInChart}
      >
        {isInChart ? <Check size={14} className="text-(--accent)" /> : <Plus size={14} />}
      </Button>
    </div>
  );
});

interface ImportPanelProps {
  onAddSong: (song: Song) => void;
  isSongInChart: (id: string) => boolean;
}

export default function ImportPanel({ onAddSong, isSongInChart }: ImportPanelProps) {
  const {
    username, setUsername,
    mode, setMode,
    period, setPeriod,
    results, loading, error,
    fetch, fetchMore, hasMore,
  } = useImport();

  return (
    <section aria-label="Import from Last.fm" className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Last.fm username"
          aria-label="Last.fm username"
          onKeyDown={(e) => e.key === 'Enter' && fetch()}
        />
        <Button
          onClick={fetch}
          disabled={!username.trim() || loading}
          aria-busy={loading}
          className="shrink-0"
        >
          {loading ? '…' : 'Load'}
        </Button>
      </div>

      <Tabs tabs={IMPORT_TABS} active={mode} onChange={setMode} />

      {mode === 'top' && (
        <div className="relative">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as LastfmPeriod)}
            aria-label="Time period"
            className="w-full appearance-none rounded bg-zinc-800 px-3 py-2 pr-8 text-sm text-white border border-zinc-700 focus:border-(--accent) focus:outline-none"
          >
            {PERIOD_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden />
        </div>
      )}

      {error && (
        <p className="text-center text-xs text-red-400 py-2" role="alert">{error}</p>
      )}

      {!loading && !error && results.length === 0 && username && (
        <p className="text-center text-xs text-zinc-500 py-4">No tracks found. Try clicking Load.</p>
      )}

      {!username && (
        <p className="text-center text-xs text-zinc-600 py-6">Enter a Last.fm username and click Load</p>
      )}

      <ul className="flex flex-col" role="list" aria-label="Import results">
        {results.map((song, i) => (
          <li key={`${song.id}-${i}`}>
            <ImportResultItem
              song={song}
              index={i}
              isInChart={isSongInChart(song.id)}
              onAdd={onAddSong}
            />
          </li>
        ))}
      </ul>

      {hasMore && (
        <Button
          variant="ghost"
          onClick={fetchMore}
          disabled={loading}
          className="w-full"
        >
          <ChevronDown size={14} className="mr-1" /> Load more
        </Button>
      )}
    </section>
  );
}
