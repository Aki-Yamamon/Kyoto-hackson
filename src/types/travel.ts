export type GenreId = 0 | 1 | 2;

export type TagName = '神社・お寺' | 'カフェ' | '雑貨屋' | '景色' | '静かな場所';

export type ViewStep = 0 | 1 | 2 | 3 | 4 | 5;
export type Mode = 'search' | 'travel';

export interface Spot {
  id: string;
  name: string;
  genre: GenreId;
  station: string;
  exitInfo: string;
  area: number;
  line: string;
  fare: number;
  price: number;
  stayMinutes: number;
  lat: number;
  lng: number;
  tags: TagName[];
  catchcopy: string;
  soloMemo: string;
  mission: string;
}

export interface OmikujiRouteItem {
  spot: Spot;
  role: string;
  isCore?: boolean;
}

export interface OmikujiResult {
  rank: string;
  message: string;
  number: number;
  coreSpot: Spot;
  genreNote: string;
}

export interface OmamoriSpec {
  name: string;
  base: string;
  dark: string;
  accent: string;
  rim: string;
  shapeIndex: number;
  patternIndex: number;
  chars: [string, string];
  serialNo: string;
}

export interface SavedRoute {
  id: string;
  name: string;
  createdAt: number;
  startTime: string;
  items: { id: string; role?: string; isCore?: boolean }[];
  prologue: string;
}

export interface SavedTripState {
  budget: number;
  timeIndex: number;
  startTime: string;
  tags: TagName[];
  likedIds: string[];
  omikujiRouteIds: { id: string; role: string; isCore?: boolean }[] | null;
  omikujiResult: OmikujiResult | null;
  stamps: Record<string, string>;
  routeConfirmed?: boolean;
  aiPrologue?: string;
  savedRoutes?: SavedRoute[];
  activeRouteId?: string | null;
}
