'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Song, ImportMode, LastfmPeriod } from '@/types';
import {
  searchTracks,
  getUserTopTracks,
  getUserRecentTracks,
  getUserLovedTracks,
  enrichSongsWithArt,
} from '@/lib/lastfm';

export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults([]);
      setError(null);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const songs = await searchTracks(query);
        // Show results immediately, then enrich art in background
        setResults(songs);
        const enriched = await enrichSongsWithArt(songs);
        setResults(enriched);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  return { query, setQuery, results, loading, error };
}

export function useImport() {
  const [username, setUsername] = useState('');
  const [mode, setMode] = useState<ImportMode>('top');
  const [period, setPeriod] = useState<LastfmPeriod>('overall');
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchResults = useCallback(
    async (p: number) => {
      if (!username.trim()) return;
      setLoading(true);
      setError(null);
      try {
        let songs: Song[] = [];
        if (mode === 'top') songs = await getUserTopTracks(username, period, p);
        else if (mode === 'recent') songs = await getUserRecentTracks(username, p);
        else if (mode === 'loved') songs = await getUserLovedTracks(username, p);

        if (p === 1) {
          setResults(songs);
        } else {
          setResults((prev) => [...prev, ...songs]);
        }
        setHasMore(songs.length === 50);
        setPage(p);

        // Enrich art via iTunes in background
        const enriched = await enrichSongsWithArt(songs);
        if (p === 1) {
          setResults(enriched);
        } else {
          setResults((prev) => {
            const updated = [...prev];
            enriched.forEach((song, i) => {
              const idx = prev.length - songs.length + i;
              if (idx >= 0) updated[idx] = song;
            });
            return updated;
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Import failed');
      } finally {
        setLoading(false);
      }
    },
    [username, mode, period],
  );

  const fetch = useCallback(() => fetchResults(1), [fetchResults]);
  const fetchMore = useCallback(() => fetchResults(page + 1), [fetchResults, page]);

  // Reset results when mode/period/username changes
  useEffect(() => {
    setResults([]);
    setPage(1);
    setHasMore(false);
  }, [mode, period, username]);

  return { username, setUsername, mode, setMode, period, setPeriod, results, loading, error, fetch, fetchMore, hasMore };
}
