import { memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X, ImageIcon } from 'lucide-react';
import { clsx } from 'clsx';
import type { Song } from '@/types';

interface ChartTileProps {
  song: Song;
  slotIndex: number;
  tileSize: number;
  showTitles: boolean;
  onRemove: (slotIndex: number) => void;
  onEditArt: (slotIndex: number) => void;
  ranked?: boolean;
  rank?: number;
}

const ChartTile = memo(function ChartTile({
  song,
  slotIndex,
  tileSize,
  showTitles,
  onRemove,
  onEditArt,
  ranked = false,
  rank,
}: ChartTileProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `tile-${slotIndex}`,
    data: { type: 'chart-tile', slotIndex, song },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      aria-label={`${song.title} by ${song.artist}`}
      className={clsx(
        'group relative select-none',
        ranked && 'flex items-center gap-3',
      )}
    >
      {ranked && rank !== undefined && (
        <span className="w-6 shrink-0 text-right text-xs font-bold text-zinc-500">
          {rank}
        </span>
      )}

      <div
        className="relative overflow-hidden rounded"
        style={{ width: tileSize, height: tileSize, flexShrink: 0 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={song.artUrl ?? '/placeholder.svg'}
          data-export-src={song.artUrl}
          alt={`${song.title} album art`}
          width={tileSize}
          height={tileSize}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/placeholder.svg';
          }}
        />

        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="absolute top-1 left-1 rounded bg-black/60 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
        >
          <GripVertical size={12} className="text-white" />
        </button>

        {/* Remove button */}
        <button
          onClick={() => onRemove(slotIndex)}
          aria-label={`Remove ${song.title}`}
          className="absolute top-1 right-1 rounded bg-black/60 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 hover:bg-red-900/70"
        >
          <X size={12} className="text-white" />
        </button>

        {/* Edit artwork button */}
        <button
          onClick={() => onEditArt(slotIndex)}
          aria-label={`Edit artwork for ${song.title}`}
          className="absolute bottom-1 left-1 rounded bg-black/60 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) hover:bg-zinc-700/80"
        >
          <ImageIcon size={12} className="text-white" />
        </button>
      </div>

      {showTitles && (
        <div
          className={clsx(
            'text-center',
            ranked ? 'text-left flex-1 min-w-0' : 'mt-1',
          )}
          style={ranked ? undefined : { width: tileSize }}
        >
          <p className="truncate text-xs font-medium text-white leading-tight">{song.title}</p>
          <p className="truncate text-xs text-zinc-400 leading-tight">{song.artist}</p>
        </div>
      )}
    </div>
  );
});

export default ChartTile;
