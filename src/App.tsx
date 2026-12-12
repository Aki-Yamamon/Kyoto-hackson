import React, { useEffect, useMemo, useState } from 'react';
import { SPOTS, TIME_OPTIONS } from './data/spots';
import {
  OmikujiResult,
  OmikujiRouteItem,
  SavedRoute,
  SavedTripState,
  Spot,
  TagName,
  ViewStep,
} from './types/travel';
import { generateTripPrologue, judgeMissionPhoto } from './utils/gemini';
import { createOmamori } from './utils/omamori';
import { buildOmikujiRoute, singleSpotCost } from './utils/route';
import { ModeBar } from './components/ModeBar';
import { SceneBackdrop } from './components/SceneBackdrop';
import { TravelWipe } from './components/TravelWipe';
import { ConditionView } from './components/views/ConditionView';
import { IntroView } from './components/views/IntroView';
import { NotebookView } from './components/views/NotebookView';
import { OmamoriView } from './components/views/OmamoriView';
import { SpotListView } from './components/views/SpotListView';
import { stampKey, TravelView } from './components/views/TravelView';

const STORAGE_KEY = 'hitori_kyoto_trip_v1';

function loadSavedState(): SavedTripState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedTripState) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [view, setView] = useState<ViewStep>(0);
  const [wipeTarget, setWipeTarget] = useState<ViewStep | null>(null);
  const [wipeReverse, setWipeReverse] = useState(false);

  const [budget, setBudget] = useState<number>(saved?.budget ?? 2000);
  const [timeIndex, setTimeIndex] = useState<number>(saved?.timeIndex ?? 1);
  const [startTime, setStartTime] = useState<string>(saved?.startTime ?? '09:30');
  const [tags, setTags] = useState<TagName[]>(
    saved?.tags ?? ['神社・お寺', '静かな場所']
  );
  const [likedIds, setLikedIds] = useState<string[]>(saved?.likedIds ?? []);
  const [omikujiRoute, setOmikujiRoute] = useState<OmikujiRouteItem[] | null>(
    () => {
      if (!saved?.omikujiRouteIds) return null;
      return saved.omikujiRouteIds
        .map((item): OmikujiRouteItem | null => {
          const spot = SPOTS.find((s) => s.id === item.id);
          return spot ? { spot, role: item.role, isCore: item.isCore } : null;
        })
        .filter((x): x is OmikujiRouteItem => x !== null);
    }
  );
  const [omikujiResult, setOmikujiResult] = useState<OmikujiResult | null>(
    saved?.omikujiResult ?? null
  );

  const [stamps, setStamps] = useState<Record<string, string>>(saved?.stamps ?? {});
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [judging, setJudging] = useState<Record<string, boolean>>({});
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>(saved?.savedRoutes ?? []);
  const [activeRouteId, setActiveRouteId] = useState<string | null>(
    saved?.activeRouteId ?? null
  );

  useEffect(() => {
    const payload: SavedTripState = {
      budget,
      timeIndex,
      startTime,
      tags,
      likedIds,
      omikujiRouteIds: omikujiRoute
        ? omikujiRoute.map((x) => ({
            id: x.spot.id,
            role: x.role,
            isCore: x.isCore,
          }))
        : null,
      omikujiResult,
      stamps,
      savedRoutes,
      activeRouteId,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [
    budget,
    timeIndex,
    startTime,
    tags,
    likedIds,
    omikujiRoute,
    omikujiResult,
    stamps,
    savedRoutes,
    activeRouteId,
  ]);

  const omamori = useMemo(
    () => createOmamori(tags, budget, timeIndex),
    [tags, budget, timeIndex]
  );

  const matchedSpots = useMemo(() => {
    const hitCount = (s: Spot) =>
      tags.filter(
        (t) =>
          t === (['神社・お寺', 'カフェ', '雑貨屋'][s.genre] as TagName) ||
          s.tags.includes(t)
      ).length;
    return SPOTS.filter(
      (s) => (!tags.length || hitCount(s) > 0) && singleSpotCost(s) <= budget
    ).sort((a, b) => hitCount(b) - hitCount(a) || singleSpotCost(a) - singleSpotCost(b));
  }, [tags, budget]);

  const plannedSpots = useMemo(() => {
    if (omikujiRoute) return omikujiRoute.map((x) => x.spot);
    return likedIds
      .map((id) => SPOTS.find((s) => s.id === id))
      .filter((s): s is Spot => Boolean(s));
  }, [omikujiRoute, likedIds]);

  const travelTo = (nextView: ViewStep) => {
    if (wipeTarget !== null) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setView(nextView);
      window.scrollTo(0, 0);
      return;
    }
    setWipeReverse(nextView < view);
    setWipeTarget(nextView);
    setTimeout(() => {
      setView(nextView);
      window.scrollTo(0, 0);
    }, 575);
    setTimeout(() => {
      setWipeTarget(null);
    }, 1300);
  };

  const handleSaveRoute = () => {
    if (!plannedSpots.length) return;
    const ids = plannedSpots.map((x) => x.id).join(',');
    const dup = savedRoutes.find(
      (r) => r.items.map((i) => i.id).join(',') === ids && r.startTime === startTime
    );
    if (dup) {
      setActiveRouteId(dup.id);
      travelTo(5);
      return;
    }
    const core = omikujiRoute?.find((x) => x.isCore)?.spot;
    const first = plannedSpots[0].name;
    const id = `r${Date.now()}`;
    const route: SavedRoute = {
      id,
      name: core
        ? `${core.name}を軸にした旅`
        : `${first}${plannedSpots.length > 1 ? 'ほか' : ''}を巡る${TIME_OPTIONS[timeIndex]}の旅`,
      createdAt: Date.now(),
      startTime,
      items: plannedSpots.map((x, i) => ({
        id: x.id,
        role: omikujiRoute?.[i]?.role,
        isCore: omikujiRoute?.[i]?.isCore,
      })),
      prologue: '',
    };
    setSavedRoutes((prev) => [route, ...prev]);
    setActiveRouteId(id);
    travelTo(5);
    generateTripPrologue(plannedSpots, startTime)
      .then((text) =>
        setSavedRoutes((prev) => prev.map((r) => (r.id === id ? { ...r, prologue: text } : r)))
      )
      .catch(() => {});
  };

  const handleDeleteRoute = (id: string) => {
    setSavedRoutes((prev) => prev.filter((r) => r.id !== id));
    setStamps((prev) =>
      Object.fromEntries(Object.entries(prev).filter(([k]) => !k.startsWith(`${id}:`)))
    );
    if (activeRouteId === id) setActiveRouteId(null);
  };

  const latestRoute = savedRoutes.find((r) => r.id === activeRouteId) ?? savedRoutes[0];

  const handleMoveOrder = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= likedIds.length) return;
    const next = [...likedIds];
    [next[index], next[target]] = [next[target], next[index]];
    setLikedIds(next);
  };

  const handleJudgePhoto = async (routeId: string, spot: Spot, file: File) => {
    const key = stampKey(routeId, spot.id);
    if (photos[key]) URL.revokeObjectURL(photos[key]);
    setPhotos((prev) => ({ ...prev, [key]: URL.createObjectURL(file) }));
    setJudging((prev) => ({ ...prev, [key]: true }));
    const comment = await judgeMissionPhoto(spot, file);
    setJudging((prev) => ({ ...prev, [key]: false }));
    setStamps((prev) => ({ ...prev, [key]: comment }));
  };

  return (
    <>
      <SceneBackdrop activeView={view} />
      <TravelWipe targetView={wipeTarget} reverse={wipeReverse} />
      <ModeBar
        mode={view === 5 ? 'travel' : 'search'}
        savedCount={savedRoutes.length}
        onSelect={(m) => {
          if (m === 'travel' && view !== 5) travelTo(5);
          if (m === 'search' && view === 5) travelTo(0);
        }}
      />

      <div id="app">
        {view === 0 && (
          <IntroView
            omikujiResult={omikujiResult}
            resumeName={latestRoute?.name}
            onResume={() => {
              if (!latestRoute) return;
              setActiveRouteId(latestRoute.id);
              travelTo(5);
            }}
            onDrawOmikuji={(res, core) => {
              const built = buildOmikujiRoute(core);
              setOmikujiResult(res);
              setOmikujiRoute(built);
              setLikedIds(built.map((x) => x.spot.id));
                    }}
            onResetOmikuji={() => {
              setOmikujiResult(null);
              setOmikujiRoute(null);
              setLikedIds([]);
                    }}
            onOpenShop={() => {
              setOmikujiResult(null);
              setOmikujiRoute(null);
                      travelTo(1);
            }}
            onDepartOmikuji={() => travelTo(4)}
          />
        )}

        {view === 1 && (
          <ConditionView
            budget={budget}
            timeIndex={timeIndex}
            startTime={startTime}
            tags={tags}
            matchedCount={matchedSpots.length}
            onChangeBudget={(b) => {
              setBudget(b);
                    }}
            onChangeTime={(t) => {
              setTimeIndex(t);
                    }}
            onChangeStartTime={(st) => {
              setStartTime(st);
                    }}
            onToggleTag={(tag) => {
              setTags((prev) =>
                prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
              );
                    }}
            onBack={() => travelTo(0)}
            onNext={() => travelTo(2)}
          />
        )}

        {view === 2 && (
          <OmamoriView
            omamori={omamori}
            tags={tags}
            budget={budget}
            timeIndex={timeIndex}
            onBack={() => travelTo(1)}
            onOpenGuide={() => travelTo(3)}
          />
        )}

        {view === 3 && (
          <SpotListView
            omamori={omamori}
            spots={matchedSpots}
            likedIds={likedIds}
            timeIndex={timeIndex}
            onToggleLike={(id) => {
              setLikedIds((prev) => {
                if (prev.includes(id)) return prev.filter((x) => x !== id);
                return [...prev, id];
              });
                    }}
            onBack={() => travelTo(1)}
            onOpenNotebook={() => travelTo(4)}
          />
        )}

        {view === 4 && (
          <NotebookView
            spots={plannedSpots}
            omikujiRoute={omikujiRoute}
            timeIndex={timeIndex}
            startTime={startTime}
            onBack={() => travelTo(omikujiRoute ? 0 : 3)}
            onSave={handleSaveRoute}
            onMoveOrder={handleMoveOrder}
          />
        )}

        {view === 5 && (
          <TravelView
            routes={savedRoutes}
            activeId={activeRouteId}
            photos={photos}
            stamps={stamps}
            judging={judging}
            onSelect={setActiveRouteId}
            onDelete={handleDeleteRoute}
            onGoSearch={() => travelTo(0)}
            onJudgePhoto={handleJudgePhoto}
          />
        )}
      </div>
    </>
  );
}
