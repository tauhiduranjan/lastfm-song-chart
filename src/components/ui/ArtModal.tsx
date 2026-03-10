'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Upload, Link } from 'lucide-react';
import { clsx } from 'clsx';
import Button from './Button';
import Input from './Input';
import type { Song } from '@/types';

interface ArtModalProps {
  song: Song;
  onApply: (artUrl: string) => void;
  onClose: () => void;
}

export default function ArtModal({ song, onApply, onClose }: ArtModalProps) {
  const [pendingUrl, setPendingUrl] = useState(song.artUrl ?? '');
  const [previewUrl, setPreviewUrl] = useState(song.artUrl ?? '');
  const [previewError, setPreviewError] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleId = 'art-modal-title';

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Debounce URL preview update
  useEffect(() => {
    if (!pendingUrl) {
      setPreviewUrl('');
      setPreviewError(false);
      return;
    }
    const t = setTimeout(() => {
      setPreviewError(false);
      setPreviewUrl(pendingUrl);
    }, 400);
    return () => clearTimeout(t);
  }, [pendingUrl]);

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPendingUrl(dataUrl);
      setPreviewUrl(dataUrl);
      setPreviewError(false);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) loadFile(file);
    },
    [loadFile],
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) loadFile(file);
    },
    [loadFile],
  );

  const handleApply = () => {
    if (pendingUrl) onApply(pendingUrl);
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-hidden="false"
    >
      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md rounded-xl bg-zinc-900 border border-zinc-700 shadow-2xl p-6 flex flex-col gap-5 mx-4"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-sm font-semibold text-white">
              Edit Artwork
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5 truncate max-w-[280px]">
              {song.title}
              {song.artist && <span className="text-zinc-500"> · {song.artist}</span>}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-zinc-500 hover:text-white hover:bg-zinc-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
          >
            <X size={16} />
          </button>
        </div>

        {/* File drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          aria-label="Drop an image file or click to browse"
          onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          className={clsx(
            'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent)',
            isDragOver
              ? 'border-(--accent) bg-zinc-800'
              : 'border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/50',
          )}
        >
          <Upload size={20} className="text-zinc-500" aria-hidden />
          <p className="text-xs text-zinc-400 text-center">
            Drop an image here
            <br />
            <span className="text-zinc-500">or click to browse</span>
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileChange}
            tabIndex={-1}
          />
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-zinc-800" />
          <span className="text-xs text-zinc-600 flex items-center gap-1.5">
            <Link size={11} aria-hidden /> or paste a URL
          </span>
          <div className="flex-1 h-px bg-zinc-800" />
        </div>

        {/* URL input */}
        <Input
          value={pendingUrl.startsWith('data:') ? '' : pendingUrl}
          onChange={(e) => setPendingUrl(e.target.value)}
          placeholder="https://example.com/cover.jpg"
          aria-label="Image URL"
        />

        {/* Preview */}
        {previewUrl && (
          <div className="flex items-center gap-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-zinc-800 border border-zinc-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Artwork preview"
                width={64}
                height={64}
                className="h-full w-full object-cover"
                onError={() => setPreviewError(true)}
                onLoad={() => setPreviewError(false)}
              />
            </div>
            <p className={clsx('text-xs', previewError ? 'text-red-400' : 'text-zinc-400')}>
              {previewError ? 'Could not load image — check the URL' : 'Preview'}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleApply}
            disabled={!pendingUrl || previewError}
            autoFocus
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
