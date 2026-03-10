import type { Song, LastfmPeriod, LastfmTrack, LastfmImage } from '@/types';

const BASE_URL = 'https://ws.audioscrobbler.com/2.0/';

function getApiKey(): string {
  const key = process.env.NEXT_PUBLIC_LASTFM_API_KEY;
  if (!key) throw new Error('NEXT_PUBLIC_LASTFM_API_KEY is not set');
  return key;
}

function buildUrl(params: Record<string, string>): string {
  const search = new URLSearchParams({
    ...params,
    api_key: getApiKey(),
    format: 'json',
  });
  return `${BASE_URL}?${search.toString()}`;
}

function getLargestImage(images?: LastfmImage[]): string | undefined {
  if (!images || images.length === 0) return undefined;
  // Last.fm image sizes: small, medium, large, extralarge, mega
  const preferred = ['extralarge', 'large', 'mega', 'medium'];
  for (const size of preferred) {
    const img = images.find((i) => i.size === size && i['#text']);
    if (img) return img['#text'];
  }
  return images.find((i) => i['#text'])?.['#text'];
}

function getArtistName(artist: LastfmTrack['artist']): string {
  if (typeof artist === 'string') return artist;
  return artist.name;
}

export function normalizeSong(raw: LastfmTrack): Song {
  const artUrl = getLargestImage(raw.image) ?? getLargestImage(raw.album?.image);
  return {
    id: raw.mbid || crypto.randomUUID(),
    title: raw.name,
    artist: getArtistName(raw.artist),
    albumTitle: raw.album?.title ?? raw.album?.['#text'],
    artUrl: artUrl || undefined,
    lastfmUrl: raw.url,
  };
}

export async function searchTracks(query: string, page = 1): Promise<Song[]> {
  const url = buildUrl({ method: 'track.search', track: query, page: String(page), limit: '30' });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Last.fm search failed: ${res.status}`);
  const data = await res.json();
  const matches = data?.results?.trackmatches?.track;
  if (!Array.isArray(matches)) return [];
  return matches.map(normalizeSong);
}

export async function getUserTopTracks(username: string, period: LastfmPeriod, page = 1): Promise<Song[]> {
  const url = buildUrl({
    method: 'user.getTopTracks',
    user: username,
    period,
    page: String(page),
    limit: '50',
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Last.fm user.getTopTracks failed: ${res.status}`);
  const data = await res.json();
  const tracks = data?.toptracks?.track;
  if (!Array.isArray(tracks)) return [];
  return tracks.map(normalizeSong);
}

export async function getUserRecentTracks(username: string, page = 1): Promise<Song[]> {
  const url = buildUrl({
    method: 'user.getRecentTracks',
    user: username,
    page: String(page),
    limit: '50',
    extended: '1',
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Last.fm user.getRecentTracks failed: ${res.status}`);
  const data = await res.json();
  const tracks = data?.recenttracks?.track;
  if (!Array.isArray(tracks)) return [];
  // Filter out the now-playing track (has @attr.nowplaying)
  return tracks
    .filter((t: LastfmTrack & { '@attr'?: { nowplaying?: string } }) => !t?.['@attr']?.nowplaying)
    .map(normalizeSong);
}

export async function getUserLovedTracks(username: string, page = 1): Promise<Song[]> {
  const url = buildUrl({
    method: 'user.getLovedTracks',
    user: username,
    page: String(page),
    limit: '50',
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Last.fm user.getLovedTracks failed: ${res.status}`);
  const data = await res.json();
  const tracks = data?.lovedtracks?.track;
  if (!Array.isArray(tracks)) return [];
  return tracks.map(normalizeSong);
}

async function fetchItunesArt(title: string, artist: string): Promise<string | undefined> {
  try {
    const term = encodeURIComponent(`${artist} ${title}`);
    const res = await fetch(
      `https://itunes.apple.com/search?term=${term}&entity=song&media=music&limit=1`,
    );
    if (!res.ok) return undefined;
    const data = await res.json();
    const artwork = data?.results?.[0]?.artworkUrl100 as string | undefined;
    return artwork?.replace('100x100bb', '600x600bb');
  } catch {
    return undefined;
  }
}

async function fetchDeezerArt(title: string, artist: string): Promise<string | undefined> {
  try {
    const q = encodeURIComponent(`artist:"${artist}" track:"${title}"`);
    const res = await fetch(`https://api.deezer.com/search?q=${q}&limit=1`);
    if (!res.ok) return undefined;
    const data = await res.json();
    const coverXl = data?.data?.[0]?.album?.cover_xl as string | undefined;
    return coverXl || undefined;
  } catch {
    return undefined;
  }
}

async function fetchMusicBrainzArt(title: string, artist: string): Promise<string | undefined> {
  try {
    // Step 1: Find release MBID via MusicBrainz recording search
    const query = encodeURIComponent(`recording:"${title}" AND artist:"${artist}"`);
    const mbRes = await fetch(
      `https://musicbrainz.org/ws/2/recording?query=${query}&fmt=json&limit=1`,
      { headers: { 'User-Agent': 'lastfm-song-chart/1.0 (open source music chart app)' } },
    );
    if (!mbRes.ok) return undefined;
    const mbData = await mbRes.json();
    const releaseMbid = mbData?.recordings?.[0]?.releases?.[0]?.id as string | undefined;
    if (!releaseMbid) return undefined;

    // Step 2: Check Cover Art Archive — follows redirect to actual image URL
    const caaRes = await fetch(`https://coverartarchive.org/release/${releaseMbid}/front-500`);
    if (!caaRes.ok) return undefined;
    return caaRes.url; // final CDN URL after following 307 redirect
  } catch {
    return undefined;
  }
}

async function fetchLastfmTrackArt(title: string, artist: string): Promise<string | undefined> {
  try {
    const url = buildUrl({ method: 'track.getInfo', artist, track: title, autocorrect: '1' });
    const res = await fetch(url);
    if (!res.ok) return undefined;
    const data = await res.json();
    const album = data?.track?.album;

    // Try Last.fm's own album image first (sometimes populated)
    const lastfmArt = getLargestImage(album?.image);
    if (lastfmArt) return lastfmArt;

    // Use Last.fm's curated album MBID to go straight to Cover Art Archive
    const albumMbid = album?.mbid as string | undefined;
    if (!albumMbid) return undefined;

    const caaRes = await fetch(`https://coverartarchive.org/release/${albumMbid}/front-500`);
    if (!caaRes.ok) return undefined;
    return caaRes.url; // final CDN URL after following 307 redirect
  } catch {
    return undefined;
  }
}

async function fetchArtFromSources(title: string, artist: string): Promise<string | undefined> {
  try {
    return await Promise.any([
      fetchLastfmTrackArt(title, artist).then((v) => v ?? Promise.reject(new Error('no art'))),
      fetchItunesArt(title, artist).then((v) => v ?? Promise.reject(new Error('no art'))),
      fetchDeezerArt(title, artist).then((v) => v ?? Promise.reject(new Error('no art'))),
      fetchMusicBrainzArt(title, artist).then((v) => v ?? Promise.reject(new Error('no art'))),
    ]);
  } catch {
    return undefined;
  }
}

export async function enrichSongsWithArt(songs: Song[]): Promise<Song[]> {
  const enriched = await Promise.all(
    songs.map(async (song) => {
      if (song.artUrl) return song;
      const artUrl = await fetchArtFromSources(song.title, song.artist);
      return artUrl ? { ...song, artUrl } : song;
    }),
  );
  return enriched;
}
