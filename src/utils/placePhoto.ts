import { Spot } from '../types/travel';

export interface PlacePhoto {
  url: string;
  credit: string;
}

const KEY: string | undefined = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY;
const STORE = 'hitori_kyoto_photos_v1';
const memory = new Map<string, PlacePhoto | null>();
const pending = new Map<string, Promise<PlacePhoto | null>>();

const readStore = (): Record<string, PlacePhoto> => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}');
  } catch {
    return {};
  }
};

export const hasPhotoKey = Boolean(KEY);

export function cachedPhoto(spot: Spot): PlacePhoto | null {
  return memory.get(spot.id) ?? readStore()[spot.id] ?? null;
}

/** Google Places API (New) の Text Search で写真を1枚取得する */
export function fetchSpotPhoto(spot: Spot): Promise<PlacePhoto | null> {
  const hit = cachedPhoto(spot);
  if (hit) return Promise.resolve(hit);
  if (!KEY || memory.get(spot.id) === null) return Promise.resolve(null);
  const running = pending.get(spot.id);
  if (running) return running;

  const task = fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'places.photos',
    },
    body: JSON.stringify({
      textQuery: `${spot.name} 京都`,
      languageCode: 'ja',
      maxResultCount: 1,
      locationBias: {
        circle: { center: { latitude: spot.lat, longitude: spot.lng }, radius: 800 },
      },
    }),
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      const photo = json?.places?.[0]?.photos?.[0];
      if (!photo?.name) {
        memory.set(spot.id, null);
        return null;
      }
      const result: PlacePhoto = {
        url: `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=640&key=${KEY}`,
        credit: photo.authorAttributions?.[0]?.displayName ?? '',
      };
      memory.set(spot.id, result);
      try {
        localStorage.setItem(STORE, JSON.stringify({ ...readStore(), [spot.id]: result }));
      } catch {
        /* 保存できなくても表示は続ける */
      }
      return result;
    })
    .catch(() => {
      memory.set(spot.id, null);
      return null;
    })
    .finally(() => pending.delete(spot.id));
  pending.set(spot.id, task);
  return task;
}
