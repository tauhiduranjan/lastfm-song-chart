import type { ChartState } from '@/types';

const PADDING = 16;
const LABEL_HEIGHT = 32; // px reserved for 2 lines of text (title + artist)
const RANK_COL_WIDTH = 36; // px for rank number column in ranked layout
const RANKED_TEXT_WIDTH = 220; // px for title/artist text in ranked layout

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();

    // data: URLs are self-contained — use directly, no proxy needed
    if (src.startsWith('data:')) {
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
      return;
    }

    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `/api/proxy-image?url=${encodeURIComponent(src)}`;
  });
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 0 && ctx.measureText(truncated + '…').width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return truncated + '…';
}

export async function exportChart(state: ChartState): Promise<void> {
  const { slots, settings } = state;
  const { cols, rows, layout, showTitles, backgroundColor, tileSize, tileGap } = settings;
  const tileWithLabel = showTitles ? tileSize + LABEL_HEIGHT : tileSize;

  // Compute canvas dimensions
  let canvasWidth: number;
  let canvasHeight: number;

  if (layout === 'grid') {
    canvasWidth = PADDING * 2 + cols * tileSize + (cols - 1) * tileGap;
    canvasHeight = PADDING * 2 + rows * tileWithLabel + (rows - 1) * tileGap;
  } else {
    const textWidth = showTitles ? RANKED_TEXT_WIDTH + 12 : 0;
    canvasWidth = PADDING * 2 + RANK_COL_WIDTH + tileSize + textWidth;
    canvasHeight = PADDING * 2 + slots.length * tileSize + (slots.length - 1) * tileGap;
  }

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth * scale;
  canvas.height = canvasHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(scale, scale);

  // Fill background
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Load all images in parallel
  const images = await Promise.all(
    slots.map((slot) => (slot?.artUrl ? loadImage(slot.artUrl) : Promise.resolve(null))),
  );

  // Draw each slot
  slots.forEach((slot, i) => {
    let imgX: number;
    let imgY: number;

    if (layout === 'grid') {
      const col = i % cols;
      const row = Math.floor(i / cols);
      imgX = PADDING + col * (tileSize + tileGap);
      imgY = PADDING + row * (tileWithLabel + tileGap);
    } else {
      imgX = PADDING + RANK_COL_WIDTH;
      imgY = PADDING + i * (tileSize + tileGap);
    }

    if (!slot) {
      // Empty slot — dashed border
      ctx.save();
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(imgX + 1, imgY + 1, tileSize - 2, tileSize - 2);
      ctx.restore();
      return;
    }

    const img = images[i];
    if (img) {
      ctx.drawImage(img, imgX, imgY, tileSize, tileSize);
    } else {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(imgX, imgY, tileSize, tileSize);
    }

    if (layout === 'ranked') {
      // Rank number
      ctx.save();
      ctx.fillStyle = '#71717a';
      ctx.font = `bold 12px system-ui, sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), PADDING + RANK_COL_WIDTH - 6, imgY + tileSize / 2);
      ctx.restore();

      if (showTitles) {
        const textX = imgX + tileSize + 12;
        ctx.save();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.font = `bold 13px system-ui, sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(truncateText(ctx, slot.title, RANKED_TEXT_WIDTH), textX, imgY + tileSize / 2 - 6);
        ctx.font = `12px system-ui, sans-serif`;
        ctx.fillStyle = '#a1a1aa';
        ctx.fillText(truncateText(ctx, slot.artist, RANKED_TEXT_WIDTH), textX, imgY + tileSize / 2 + 10);
        ctx.restore();
      }
    } else if (showTitles) {
      // Title + artist centered below tile
      const centerX = imgX + tileSize / 2;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `bold 11px system-ui, sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(truncateText(ctx, slot.title, tileSize - 4), centerX, imgY + tileSize + 14);
      ctx.font = `10px system-ui, sans-serif`;
      ctx.fillStyle = '#a1a1aa';
      ctx.fillText(truncateText(ctx, slot.artist, tileSize - 4), centerX, imgY + tileSize + 27);
      ctx.restore();
    }
  });

  // Download as PNG
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `song-chart-${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
