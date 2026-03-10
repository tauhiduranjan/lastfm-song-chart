'use client';

import { useReducer, useEffect, useCallback } from 'react';
import type { Song, ChartState, ChartSettings } from '@/types';
import { DEFAULT_SETTINGS } from '@/types';
import { enrichSongsWithArt } from '@/lib/lastfm';

type Action =
  | { type: 'ADD_SONG'; song: Song; slotIndex?: number }
  | { type: 'REMOVE_SONG'; slotIndex: number }
  | { type: 'MOVE_SONG'; fromIndex: number; toIndex: number }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<ChartSettings> }
  | { type: 'RESIZE_GRID'; cols: number; rows: number }
  | { type: 'CLEAR_CHART' }
  | { type: 'LOAD_STATE'; state: ChartState };

function createEmptySlots(count: number): (Song | null)[] {
  return Array(count).fill(null);
}

function buildInitialState(): ChartState {
  return {
    slots: createEmptySlots(DEFAULT_SETTINGS.cols * DEFAULT_SETTINGS.rows),
    settings: DEFAULT_SETTINGS,
  };
}

function reducer(state: ChartState, action: Action): ChartState {
  switch (action.type) {
    case 'ADD_SONG': {
      const slots = [...state.slots];
      if (action.slotIndex !== undefined) {
        slots[action.slotIndex] = action.song;
      } else {
        const emptyIdx = slots.findIndex((s) => s === null);
        if (emptyIdx !== -1) slots[emptyIdx] = action.song;
      }
      return { ...state, slots };
    }

    case 'REMOVE_SONG': {
      const slots = [...state.slots];
      slots[action.slotIndex] = null;
      return { ...state, slots };
    }

    case 'MOVE_SONG': {
      const slots = [...state.slots];
      const temp = slots[action.fromIndex];
      slots[action.fromIndex] = slots[action.toIndex];
      slots[action.toIndex] = temp;
      return { ...state, slots };
    }

    case 'UPDATE_SETTINGS': {
      return { ...state, settings: { ...state.settings, ...action.settings } };
    }

    case 'RESIZE_GRID': {
      const newCount = action.cols * action.rows;
      const existing = state.slots.filter((s): s is Song => s !== null);
      const slots: (Song | null)[] = createEmptySlots(newCount);
      existing.slice(0, newCount).forEach((song, i) => {
        slots[i] = song;
      });
      return { ...state, slots, settings: { ...state.settings, cols: action.cols, rows: action.rows } };
    }

    case 'CLEAR_CHART': {
      return { ...state, slots: createEmptySlots(state.settings.cols * state.settings.rows) };
    }

    case 'LOAD_STATE':
      return action.state;

    default:
      return state;
  }
}

const STORAGE_KEY = 'lastfm-song-chart-state';

export function useChart() {
  // Always start with default state so server and client first render match (no hydration mismatch).
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState);

  // Load persisted state from localStorage after mount (client-only).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChartState;
        if (Array.isArray(parsed.slots) && parsed.settings) {
          dispatch({ type: 'LOAD_STATE', state: parsed });

          // Enrich any chart songs that are missing art (async, non-blocking).
          const slotsNeedingArt = parsed.slots
            .map((song, index) => ({ song, index }))
            .filter(({ song }) => song !== null && !song.artUrl);

          if (slotsNeedingArt.length > 0) {
            const songs = slotsNeedingArt.map(({ song }) => song as Song);
            enrichSongsWithArt(songs).then((enriched) => {
              enriched.forEach((song, i) => {
                if (song.artUrl) {
                  dispatch({ type: 'ADD_SONG', song, slotIndex: slotsNeedingArt[i].index });
                }
              });
            });
          }
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Auto-save on every state change
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota exceeded — silently ignore
    }
  }, [state]);

  const addSong = useCallback((song: Song, slotIndex?: number) => {
    dispatch({ type: 'ADD_SONG', song, slotIndex });
  }, []);

  const removeSong = useCallback((slotIndex: number) => {
    dispatch({ type: 'REMOVE_SONG', slotIndex });
  }, []);

  const moveSong = useCallback((fromIndex: number, toIndex: number) => {
    dispatch({ type: 'MOVE_SONG', fromIndex, toIndex });
  }, []);

  const updateSettings = useCallback((settings: Partial<ChartSettings>) => {
    dispatch({ type: 'UPDATE_SETTINGS', settings });
  }, []);

  const resizeGrid = useCallback((cols: number, rows: number) => {
    dispatch({ type: 'RESIZE_GRID', cols, rows });
  }, []);

  const clearChart = useCallback(() => {
    dispatch({ type: 'CLEAR_CHART' });
  }, []);

  const isSongInChart = useCallback(
    (songId: string) => state.slots.some((s) => s?.id === songId),
    [state.slots],
  );

  return {
    state,
    addSong,
    removeSong,
    moveSong,
    updateSettings,
    resizeGrid,
    clearChart,
    isSongInChart,
  };
}
