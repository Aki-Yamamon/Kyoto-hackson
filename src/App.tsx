import React, { useEffect, useMemo, useState } from 'react';
import { MAX_SPOTS_BY_TIME, SPOTS } from './data/spots';
import {
  OmikujiResult,
  OmikujiRouteItem,
  SavedTripState,
  Spot,
  TagName,
  ViewStep,
} from './types/travel';
import { generateTripPrologue, judgeMissionPhoto } from './utils/gemini';
import { createOmamori } from './utils/omamori';
import { buildOmikujiRoute, singleSpotCost } from './utils/route';
import { SceneBackdrop } from './components/SceneBackdrop';
import { TravelWipe } from './components/TravelWipe';
import { ConditionView } from './components/views/ConditionView';
import { IntroView } from './components/views/IntroView';
import { NotebookView } from './components/views/NotebookView';
import { OmamoriView } from './components/views/OmamoriView';
import { SpotListView } from './components/views/SpotListView';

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
        .map((item) => {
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
  const [routeConfirmed, setRouteConfirmed] = useState<boolean>(
    saved?.routeConfirmed ?? false
  );
  const [aiPrologue, setAiPrologue] = useState<string>(saved?.aiPrologue ?? '');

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
      routeConfirmed,
      aiPrologue,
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
    routeConfirmed,
    aiPrologue,
  ]);

  const omamori = useMemo(
    () => createOmamori(tags, budget, timeIndex),
    [tags, budget, timeIndex]
  );

  useEffect(() => {
    const isLight = view === 1 || view === 3 || view === 4;
    document.body.classList.toggle('theme-light', isLight);
    document.documentElement.style.setProperty('--lantern-glow', omamori.accent);
  }, [view, omamori.accent]);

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

  const handleConfirmRoute = async () => {
    setRouteConfirmed(true);
    const prologue = await generateTripPrologue(plannedSpots, startTime);
    setAiPrologue(prologue);
  };

  const handleMoveOrder = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= likedIds.length) return;
    const next = [...likedIds];
    [next[index], next[target]] = [next[target], next[index]];
    setLikedIds(next);
    setRouteConfirmed(false);
  };

  const handleJudgePhoto = async (spot: Spot, file: File) => {
    if (photos[spot.id]) URL.revokeObjectURL(photos[spot.id]);
    const url = URL.createObjectURL(file);
    setPhotos((prev) => ({ ...prev, [spot.id]: url }));
    setJudging((prev) => ({ ...prev, [spot.id]: true }));

    const comment = await judgeMissionPhoto(spot, file);
    setJudging((prev) => ({ ...prev, [spot.id]: false }));
    setStamps((prev) => ({ ...prev, [spot.id]: comment }));
  };

  return (
    <>
      <SceneBackdrop activeView={view} />
      <TravelWipe targetView={wipeTarget} reverse={wipeReverse} />

      <div id="app">
        {view === 0 && (
          <IntroView
            omikujiResult={omikujiResult}
            onDrawOmikuji={(res, core) => {
              const built = buildOmikujiRoute(core);
              setOmikujiResult(res);
              setOmikujiRoute(built);
              setLikedIds(built.map((x) => x.spot.id));
              setRouteConfirmed(false);
              setAiPrologue('');
            }}
            onResetOmikuji={() => {
              setOmikujiResult(null);
              setOmikujiRoute(null);
              setLikedIds([]);
              setRouteConfirmed(false);
            }}
            onOpenShop={() => {
              setOmikujiResult(null);
              setOmikujiRoute(null);
              setRouteConfirmed(false);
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
              setRouteConfirmed(false);
            }}
            onChangeTime={(t) => {
              setTimeIndex(t);
              setLikedIds((prev) => prev.slice(0, MAX_SPOTS_BY_TIME[t]));
              setRouteConfirmed(false);
            }}
            onChangeStartTime={(st) => {
              setStartTime(st);
              setRouteConfirmed(false);
            }}
            onToggleTag={(tag) => {
              setTags((prev) =>
                prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
              );
              setRouteConfirmed(false);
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
                if (prev.length >= MAX_SPOTS_BY_TIME[timeIndex]) return prev;
                return [...prev, id];
              });
              setRouteConfirmed(false);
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
            routeConfirmed={routeConfirmed}
            aiPrologue={aiPrologue}
            photos={photos}
            stamps={stamps}
            judging={judging}
            onBack={() => travelTo(omikujiRoute ? 0 : 3)}
            onConfirm={handleConfirmRoute}
            onMoveOrder={handleMoveOrder}
            onJudgePhoto={handleJudgePhoto}
          />
        )}
      </div>
    </>
  );
}
