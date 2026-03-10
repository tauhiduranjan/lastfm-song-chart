# SongChart

SongChart is a Topster-style music chart builder for **individual songs** — not albums. Pick any track regardless of whether it dropped as a single, came buried in an album, appeared on a mixtape, or was a B-side. Search Last.fm's full catalog or pull directly from your own listening history, drag songs into a grid, customise the layout, and export your chart as a PNG to share wherever you want.

---

## Technologies

| Tool | Role |
|------|------|
| **Next.js 16 (App Router)** | React framework, Vercel deployment target |
| **TypeScript** (strict) | Type safety throughout the entire codebase |
| **Tailwind CSS v4** | Dark-first utility styling, CSS variable theming |
| **@dnd-kit** | Accessible drag and drop — sortable grid + cross-context drag from sidebar |
| **Last.fm API** | Track search, `track.getInfo` album relationships, user scrobble import |
| **iTunes Search API** | Album artwork fallback source — no key required |
| **Deezer API** | Album artwork fallback — broader indie catalog coverage |
| **MusicBrainz + Cover Art Archive** | Final artwork fallback via recording search |
| **Canvas 2D API** | PNG export — no third-party screenshot library |
| **localStorage** | Client-side persistence, zero backend |

---

## Features

- **Search any song** — debounced search against Last.fm's full global catalog
- **Import from Last.fm** — pull your top tracks (all time or by period), recent scrobbles, or loved tracks by username
- **Drag to add** — drag any result from the sidebar directly into a chart slot
- **Click to add** — click `+` on any result to drop it into the next empty slot
- **Drag to reorder** — rearrange tiles within the grid by dragging
- **Remove tiles** — hover a tile and click ×
- **Override artwork** — hover a tile and click the image icon to paste a URL or drop an image file from your computer
- **Grid layout** — customisable columns × rows (1–10 each)
- **Ranked layout** — single-column numbered list with title and artist beside each tile
- **Tile customisation** — tile size (60–240 px), gap between tiles, show/hide song labels, background colour
- **PNG export** — 2× retina-quality chart download via Canvas 2D
- **Auto-save** — chart state persists in `localStorage` automatically on every change

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Tab` | Move focus between all interactive elements |
| `Space` / `Enter` | Activate a drag handle to begin keyboard reordering |
| `Arrow keys` | Move a grabbed tile to a new position |
| `Space` / `Enter` | Drop the tile at the current position |
| `Escape` | Cancel an active drag or close a modal |

Drag and drop is fully keyboard accessible via @dnd-kit's built-in `KeyboardSensor`.

---

## The Process

### Why I built this

I use Topster regularly to make album charts, but I always wanted to do the same for individual songs. A song can mean something completely separate from the rest of the record it came on — a deep cut, a collab that doesn't fit the album's tone, a single that defined a moment. SongChart is the tool I wanted to exist.

### How I built it

**Stack choices**

The app is fully client-side. The only server-side piece is a single Next.js API route (`/api/proxy-image`) that proxies external album art during PNG export to sidestep browser CORS restrictions. No database, no authentication, no user accounts — everything lives in `localStorage`.

Chart state is managed with `useReducer`. The reducer handles six actions: `ADD_SONG`, `REMOVE_SONG`, `MOVE_SONG`, `RESIZE_GRID`, `UPDATE_SETTINGS`, and `CLEAR_CHART`. State auto-saves to `localStorage` on every change via `useEffect`.

`@dnd-kit`'s `DndContext` wraps the entire app — not just the chart — so songs can be dragged from the sidebar results directly into chart slots, not just reordered within the grid.

**Artwork sourcing**

Last.fm deprecated image serving from their API around 2019. `track.search` returns empty image arrays for most songs. To work around this, artwork is fetched in parallel from four sources using `Promise.any` (returns as soon as the first source succeeds):

1. **`track.getInfo` (Last.fm)** — uses Last.fm's own curated track→album editorial relationship. Tries Last.fm's `album.image` first, then uses `album.mbid` to go straight to the Cover Art Archive without a separate MusicBrainz search.
2. **iTunes Search API** — mainstream catalog, CORS-friendly, no key required.
3. **Deezer Search API** — broader catalog with strong indie coverage, no key required.
4. **MusicBrainz + Cover Art Archive** — last resort: searches MusicBrainz for the recording, gets the release MBID, then hits CAA.

Users can also override artwork for any tile manually by dropping a local image file or pasting an image URL.

**PNG export**

The initial implementation used `html2canvas`. It crashed immediately because Tailwind CSS v4 generates `oklch()` colour values in computed styles and html2canvas v1 has no parser for that syntax. The fix was to replace it entirely with a manual Canvas 2D draw: compute tile positions from chart settings, load images via the proxy route, draw everything to a `<canvas>` element, and download. No CSS parsing involved.

**Hydration fix**

Reading `localStorage` inside a `useReducer` lazy initialiser caused a React hydration mismatch: the server rendered the default 5×5 grid, but the client immediately hydrated with the user's saved state (e.g. a 3×3 grid at 190 px tiles). The fix: always initialise with the default state so server and client first renders match, then load from `localStorage` in a `useEffect` after mount.

---

## What I Learned

- **Last.fm's image deprecation** is undocumented and easy to miss. Building a multi-source fallback chain with `Promise.any` was the right approach — it's fast (parallel), gracefully degrading, and trivial to extend with new sources.

- **Tailwind CSS v4's `oklch` colour space** silently breaks screenshot libraries that re-parse computed CSS. Native Canvas 2D is more code but far more reliable and gives you full control over the output layout.

- **Next.js hydration mismatches with `localStorage`** are a well-known footgun. The correct pattern is always render defaults on first paint, then load persisted state in `useEffect`. I'll apply this by default from now on.

- **`Promise.any`** is an underused primitive. For "try multiple sources, take the first that works" patterns it's cleaner and faster than sequentially awaiting each source.

- **`track.getInfo` vs `track.search`**: the search endpoint is designed to be lightweight and returns sparse metadata. `getInfo` is the right call when you need the full editorial album relationship, including the MusicBrainz MBID that gives you direct access to the Cover Art Archive.

---

## What Could Be Improved

- **Shareable URLs** — encode chart state into a URL hash so a chart can be shared without a backend
- **Multiple saved charts** — name and switch between different charts in localStorage
- **Spotify import** — pull listening history for users without a Last.fm account
- **Mobile layout** — the current sidebar + canvas split is too cramped on small screens
- **Label customisation** — font size, colour, position (above, below, overlay)
- **Chart templates** — common presets like 3×3, 5×5, top 42 iceberg
- **MusicBrainz rate limit handling** — 1 req/sec limit; a small request queue would prevent silent failures when enriching large import batches

---

## Running the Project

**Requirements:** Node.js 18+, a free Last.fm API key ([register here](https://www.last.fm/api/account/create))

```bash
# 1. Install dependencies
npm install

# 2. Set your API key
echo "NEXT_PUBLIC_LASTFM_API_KEY=your_key_here" > .env.local

# 3. Start the dev server
npm run dev
# Open http://localhost:3000
```

**Production build**

```bash
npm run build
npm start
```

## Demo

> A screen recording will be added once the project is deployed.
<!-- https://youtu.be/XzUjXL5i5KI -->
