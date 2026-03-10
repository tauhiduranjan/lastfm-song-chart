'use client';

import { Download, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { ChartSettings, ChartLayout } from '@/types';

interface SettingsPanelProps {
  settings: ChartSettings;
  onUpdateSettings: (settings: Partial<ChartSettings>) => void;
  onResizeGrid: (cols: number, rows: number) => void;
  onClearChart: () => void;
  onExport: () => void;
  exporting: boolean;
}

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export default function SettingsPanel({
  settings,
  onUpdateSettings,
  onResizeGrid,
  onClearChart,
  onExport,
  exporting,
}: SettingsPanelProps) {
  const { cols, rows, layout, showTitles, backgroundColor, tileSize, tileGap } = settings;

  return (
    <section aria-label="Chart settings" className="flex flex-col gap-5">

      {/* Grid size */}
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Grid Size</legend>
        <div className="flex items-center gap-2">
          <label className="text-xs text-zinc-400 w-10">Cols</label>
          <input
            type="number"
            min={1}
            max={10}
            value={cols}
            onChange={(e) => {
              const v = clampInt(parseInt(e.target.value, 10) || 1, 1, 10);
              onResizeGrid(v, rows);
            }}
            aria-label="Number of columns"
            className="w-16 rounded bg-zinc-800 px-2 py-1 text-sm text-white border border-zinc-700 focus:border-(--accent) focus:outline-none"
          />
          <span className="text-zinc-600 text-xs">×</span>
          <label className="text-xs text-zinc-400 w-10">Rows</label>
          <input
            type="number"
            min={1}
            max={10}
            value={rows}
            onChange={(e) => {
              const v = clampInt(parseInt(e.target.value, 10) || 1, 1, 10);
              onResizeGrid(cols, v);
            }}
            aria-label="Number of rows"
            className="w-16 rounded bg-zinc-800 px-2 py-1 text-sm text-white border border-zinc-700 focus:border-(--accent) focus:outline-none"
          />
        </div>
      </fieldset>

      {/* Layout */}
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Layout</legend>
        <div className="flex gap-2">
          {(['grid', 'ranked'] as ChartLayout[]).map((l) => (
            <button
              key={l}
              onClick={() => onUpdateSettings({ layout: l })}
              aria-pressed={layout === l}
              className={`flex-1 rounded py-1.5 text-xs font-medium capitalize transition-colors ${
                layout === l
                  ? 'bg-(--accent) text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Show titles */}
      <label className="flex items-center justify-between cursor-pointer">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Show Titles</span>
        <div className="relative">
          <input
            type="checkbox"
            className="sr-only"
            checked={showTitles}
            onChange={(e) => onUpdateSettings({ showTitles: e.target.checked })}
            aria-label="Show song titles"
          />
          <div
            onClick={() => onUpdateSettings({ showTitles: !showTitles })}
            className={`h-5 w-9 rounded-full transition-colors cursor-pointer ${
              showTitles ? 'bg-(--accent)' : 'bg-zinc-700'
            }`}
          >
            <div className={`mt-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
              showTitles ? 'translate-x-4.5' : 'translate-x-0.5'
            }`} />
          </div>
        </div>
      </label>

      {/* Background color */}
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Background</legend>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={backgroundColor}
            onChange={(e) => onUpdateSettings({ backgroundColor: e.target.value })}
            aria-label="Background color"
            className="h-8 w-10 cursor-pointer rounded border border-zinc-700 bg-zinc-800 p-0.5"
          />
          <input
            type="text"
            value={backgroundColor}
            onChange={(e) => {
              const v = e.target.value;
              if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onUpdateSettings({ backgroundColor: v });
            }}
            maxLength={7}
            aria-label="Background color hex value"
            className="w-24 rounded bg-zinc-800 px-2 py-1.5 text-xs text-white font-mono border border-zinc-700 focus:border-(--accent) focus:outline-none"
          />
        </div>
      </fieldset>

      {/* Tile size */}
      <fieldset>
        <legend className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <span>Tile Size</span>
          <span className="font-mono text-zinc-500 normal-case">{tileSize}px</span>
        </legend>
        <input
          type="range"
          min={60}
          max={240}
          step={10}
          value={tileSize}
          onChange={(e) => onUpdateSettings({ tileSize: parseInt(e.target.value, 10) })}
          aria-label={`Tile size: ${tileSize}px`}
          aria-valuemin={60}
          aria-valuemax={240}
          aria-valuenow={tileSize}
          className="w-full accent-(--accent)"
        />
      </fieldset>

      {/* Tile gap */}
      <fieldset>
        <legend className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <span>Gap</span>
          <span className="font-mono text-zinc-500 normal-case">{tileGap}px</span>
        </legend>
        <input
          type="range"
          min={0}
          max={20}
          step={1}
          value={tileGap}
          onChange={(e) => onUpdateSettings({ tileGap: parseInt(e.target.value, 10) })}
          aria-label={`Tile gap: ${tileGap}px`}
          aria-valuemin={0}
          aria-valuemax={20}
          aria-valuenow={tileGap}
          className="w-full accent-(--accent)"
        />
      </fieldset>

      {/* Actions */}
      <div className="flex flex-col gap-2 pt-2 border-t border-zinc-800">
        <Button
          onClick={onExport}
          disabled={exporting}
          aria-busy={exporting}
          className="w-full"
        >
          <Download size={14} className="mr-2" />
          {exporting ? 'Exporting…' : 'Export PNG'}
        </Button>
        <Button
          variant="danger"
          onClick={onClearChart}
          className="w-full"
        >
          <Trash2 size={14} className="mr-2" />
          Clear Chart
        </Button>
      </div>
    </section>
  );
}
