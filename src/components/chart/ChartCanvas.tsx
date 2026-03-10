'use client';

import { forwardRef, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import type { ChartState, Song } from '@/types';
import ChartTile from './ChartTile';
import EmptySlot from './EmptySlot';

interface ChartCanvasProps {
  state: ChartState;
  onMoveSong: (fromIndex: number, toIndex: number) => void;
  onRemoveSong: (slotIndex: number) => void;
  onDropSong: (song: Song, slotIndex: number) => void;
  onEditArt: (slotIndex: number) => void;
}

const ChartCanvas = forwardRef<HTMLDivElement, ChartCanvasProps>(
  ({ state, onMoveSong, onRemoveSong, onDropSong, onEditArt }, ref) => {
    const { slots, settings } = state;
    const { cols, layout, showTitles, backgroundColor, tileSize, tileGap } = settings;

    const sensors = useSensors(
      useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
      useSensor(KeyboardSensor),
    );

    const sortableIds = slots.map((_, i) => `tile-${i}`);

    const handleDragEnd = useCallback(
      (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        // Dragging from sidebar into a slot
        if (active.data.current?.type === 'search-result') {
          const song = active.data.current.song as Song;
          if (overId.startsWith('slot-')) {
            const slotIndex = parseInt(overId.replace('slot-', ''), 10);
            onDropSong(song, slotIndex);
          } else if (overId.startsWith('tile-')) {
            const slotIndex = parseInt(overId.replace('tile-', ''), 10);
            onDropSong(song, slotIndex);
          }
          return;
        }

        // Reordering within chart
        if (activeId === overId) return;
        if (activeId.startsWith('tile-') && overId.startsWith('tile-')) {
          const fromIndex = parseInt(activeId.replace('tile-', ''), 10);
          const toIndex = parseInt(overId.replace('tile-', ''), 10);
          onMoveSong(fromIndex, toIndex);
        }
        if (activeId.startsWith('tile-') && overId.startsWith('slot-')) {
          const fromIndex = parseInt(activeId.replace('tile-', ''), 10);
          const toIndex = parseInt(overId.replace('slot-', ''), 10);
          onMoveSong(fromIndex, toIndex);
        }
      },
      [onMoveSong, onDropSong],
    );

    // Swap preview while dragging over
    const handleDragOver = useCallback(
      (_event: DragOverEvent) => {
        // Visual feedback is handled by dnd-kit's overlay + droppable styles
      },
      [],
    );

    const chartStyle =
      layout === 'grid'
        ? {
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, ${tileSize}px)`,
            gap: tileGap,
            backgroundColor,
            padding: 16,
          }
        : {
            display: 'flex',
            flexDirection: 'column' as const,
            gap: tileGap,
            backgroundColor,
            padding: 16,
          };

    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
      >
        <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
          <div
            ref={ref}
            style={chartStyle}
            aria-label="Song chart"
            role="grid"
            className="inline-block"
          >
            {slots.map((song, i) =>
              song ? (
                <ChartTile
                  key={`tile-${i}`}
                  song={song}
                  slotIndex={i}
                  tileSize={tileSize}
                  showTitles={showTitles}
                  onRemove={onRemoveSong}
                  onEditArt={onEditArt}
                  ranked={layout === 'ranked'}
                  rank={i + 1}
                />
              ) : (
                <EmptySlot key={`slot-${i}`} slotIndex={i} size={tileSize} />
              ),
            )}
          </div>
        </SortableContext>
      </DndContext>
    );
  },
);

ChartCanvas.displayName = 'ChartCanvas';
export default ChartCanvas;
