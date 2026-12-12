import { KYOTO_STATION, SPOTS } from '../data/spots';
import { OmikujiRouteItem, Spot } from '../types/travel';

export const formatYen = (n: number) => `${n.toLocaleString('ja-JP')}円`;

export const singleSpotCost = (s: Spot) => 2 * s.fare + s.price;

export function calcRouteTotal(spots: Spot[]) {
  if (!spots.length) return { fare: 0, place: 0, total: 0 };
  const place = spots.reduce((acc, s) => acc + s.price, 0);
  let fare = spots[0].fare;
  for (let i = 1; i < spots.length; i++) {
    const prev = spots[i - 1];
    const curr = spots[i];
    if (prev.station === curr.station) fare += 0;
    else if (prev.area === curr.area) fare += 180;
    else fare += prev.fare + curr.fare;
  }
  fare += spots[spots.length - 1].fare;
  return { fare, place, total: fare + place };
}

export function addMinutes(hhmm: string, mins: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = ((h || 9) * 60 + (m || 30) + mins) % (24 * 60);
  const nh = String(Math.floor(total / 60)).padStart(2, '0');
  const nm = String(total % 60).padStart(2, '0');
  return `${nh}:${nm}`;
}

export function estimateMoveMinutes(prev: Spot | null, curr: Spot): number {
  if (!prev) return curr.fare === 0 ? 12 : 22;
  if (prev.station === curr.station) return 10;
  if (prev.area === curr.area) return 18;
  return 32;
}

export const GENRE_ROLE_NOTES: Record<number, string> = {
  0: '神社・お寺は旅のメインディッシュ。ルートの中ほどに置きました。',
  1: 'カフェは旅のフィナーレ。最後にゆっくり味わいます。',
  2: '雑貨屋は旅の前菜。はじまりの楽しみに置きました。',
};

export function buildOmikujiRoute(core: Spot): OmikujiRouteItem[] {
  const score = (x: Spot) =>
    (x.area === core.area ? 4 : 0) +
    (x.station === core.station ? 2 : 0) -
    singleSpotCost(x) / 1000;

  const planSpec: [number, string][] = [
    [2, '前菜'],
    [0, 'メイン'],
    [1, 'フィナーレ'],
  ];

  return planSpec
    .map(([genre, role]) => {
      if (genre === core.genre) return { spot: core, role, isCore: true };
      const best = SPOTS.filter((x) => x.genre === genre).sort(
        (a, b) => score(b) - score(a)
      )[0];
      return best ? { spot: best, role } : null;
    })
    .filter((item): item is OmikujiRouteItem => item !== null);
}

export function describeMove(prev: Spot | null, s: Spot, mins: number): string {
  if (!prev)
    return s.fare === 0
      ? `徒歩で約${mins}分`
      : `${s.line}で移動（約${mins}分・目安 ${formatYen(s.fare)}）`;
  if (prev.station === s.station) return `同じ駅周辺のため徒歩（約${mins}分）`;
  if (prev.area === s.area) return `同エリア内を移動（約${mins}分）`;
  return `${s.line}でエリア間を移動（約${mins}分）`;
}

export function buildSchedule(spots: Spot[], startTime: string) {
  let cursor = startTime;
  const rows = spots.map((spot, i) => {
    const prev = i > 0 ? spots[i - 1] : null;
    const moveMins = estimateMoveMinutes(prev, spot);
    const arrive = addMinutes(cursor, moveMins);
    const depart = addMinutes(arrive, spot.stayMinutes);
    cursor = depart;
    const origin = prev ? prev.name : KYOTO_STATION.name;
    const gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      origin
    )}&destination=${encodeURIComponent(spot.name)}&travelmode=transit`;
    return { spot, arrive, depart, gmapUrl, moveLabel: describeMove(prev, spot, moveMins) };
  });
  const last = spots[spots.length - 1];
  const returnArrive = last ? addMinutes(cursor, estimateMoveMinutes(null, last)) : startTime;
  return { rows, returnArrive };
}
