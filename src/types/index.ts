export interface Song {
  id: string;
  title: string;
  artist: string;
  albumTitle?: string;
  artUrl?: string;
  lastfmUrl?: string;
}

export type ChartLayout = 'grid' | 'ranked';

export interface ChartSettings {
  cols: number;
  rows: number;
  layout: ChartLayout;
  showTitles: boolean;
  backgroundColor: string;
  tileSize: number;
  tileGap: number;
}

export interface ChartState {
  slots: (Song | null)[];
  settings: ChartSettings;
}

export const DEFAULT_SETTINGS: ChartSettings = {
  cols: 5,
  rows: 5,
  layout: 'grid',
  showTitles: true,
  backgroundColor: '#111111',
  tileSize: 120,
  tileGap: 4,
};

export type ImportMode = 'top' | 'recent' | 'loved';
export type LastfmPeriod = 'overall' | '7day' | '1month' | '3month' | '6month' | '12month';

export interface LastfmImage {
  '#text': string;
  size: string;
}

export interface LastfmTrack {
  mbid?: string;
  name: string;
  artist: { name: string } | string;
  url?: string;
  image?: LastfmImage[];
  album?: { title?: string; '#text'?: string; image?: LastfmImage[] };
}
