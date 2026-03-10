'use client';

import { clsx } from 'clsx';

interface Tab<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  tabs: Tab<T>[];
  active: T;
  onChange: (id: T) => void;
  className?: string;
}

export default function Tabs<T extends string>({ tabs, active, onChange, className }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={clsx('flex border-b border-zinc-700', className)}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={clsx(
            'flex-1 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--accent)',
            active === tab.id
              ? 'border-b-2 border-(--accent) text-white -mb-px'
              : 'text-zinc-400 hover:text-zinc-200',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
