import { useDroppable } from '@dnd-kit/core';
import { clsx } from 'clsx';

interface EmptySlotProps {
  slotIndex: number;
  size: number;
}

export default function EmptySlot({ slotIndex, size }: EmptySlotProps) {
  const { setNodeRef, isOver } = useDroppable({ id: `slot-${slotIndex}` });

  return (
    <div
      ref={setNodeRef}
      aria-label={`Empty chart slot ${slotIndex + 1}`}
      style={{ width: size, height: size }}
      className={clsx(
        'rounded border-2 border-dashed border-zinc-700 transition-colors',
        isOver && 'border-(--accent) bg-zinc-800',
      )}
    />
  );
}
