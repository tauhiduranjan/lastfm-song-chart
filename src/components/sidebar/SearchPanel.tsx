'use client';

import { memo } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Search, Plus, Check, Music } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useSearch } from '@/hooks/useLastfm';
import type { Song } from '@/types';

interface SearchResultItemProps {
  song: Song;
  isInChart: boolean;
  onAdd: (song: Song) => void;
}

const SearchResultItem = memo(function SearchResultItem({ song, isInChart, onAdd }: SearchResultItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `search-${song.id}`,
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

interface SearchPanelProps {
  onAddSong: (song: Song) => void;
  isSongInChart: (id: string) => boolean;
}

export default function SearchPanel({ onAddSong, isSongInChart }: SearchPanelProps) {
  const { query, setQuery, results, loading, error } = useSearch();

  return (
    <section aria-label="Search songs" className="flex flex-col gap-3">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search any song…"
          aria-label="Search songs"
          className="pl-8"
        />
      </div>

      {loading && (
        <p className="text-center text-xs text-zinc-500 py-4">Searching…</p>
      )}

      {error && (
        <p className="text-center text-xs text-red-400 py-2" role="alert">{error}</p>
      )}

      {!loading && !error && query && results.length === 0 && (
        <p className="text-center text-xs text-zinc-500 py-4">No results found</p>
      )}

      {!query && (
        <p className="text-center text-xs text-zinc-600 py-6">
          Type to search Last.fm&apos;s catalog
        </p>
      )}

      <ul className="flex flex-col" role="list" aria-label="Search results">
        {results.map((song) => (
          <li key={song.id}>
            <SearchResultItem
              song={song}
              isInChart={isSongInChart(song.id)}
              onAdd={onAddSong}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
