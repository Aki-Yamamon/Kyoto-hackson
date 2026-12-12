import React, { useState } from 'react';
import { SPOTS } from '../../data/spots';
import { SavedRoute, Spot } from '../../types/travel';
import { formatYen, calcRouteTotal } from '../../utils/route';
import { GsiRouteMap } from '../GsiRouteMap';
import { RouteTimeline } from '../RouteTimeline';

export const stampKey = (routeId: string, spotId: string) => `${routeId}:${spotId}`;

interface Props {
  routes: SavedRoute[];
  activeId: string | null;
  photos: Record<string, string>;
  stamps: Record<string, string>;
  judging: Record<string, boolean>;
  onSelect: (id: string | null) => void;
  onDelete: (id: string) => void;
  onGoSearch: () => void;
  onJudgePhoto: (routeId: string, spot: Spot, file: File) => void;
}

const spotsOf = (r: SavedRoute) =>
  r.items.map((i) => SPOTS.find((s) => s.id === i.id)).filter((s): s is Spot => Boolean(s));

export const TravelView: React.FC<Props> = ({
  routes,
  activeId,
  photos,
  stamps,
  judging,
  onSelect,
  onDelete,
  onGoSearch,
  onJudgePhoto,
}) => {
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const route = routes.find((r) => r.id === activeId) ?? null;
  const doneCount = (r: SavedRoute) => r.items.filter((i) => stamps[stampKey(r.id, i.id)]).length;

  if (!route) {
    return (
      <div className="main">
        <h1 className="page-title">保存した経路</h1>
        {routes.length === 0 ? (
          <div className="empty">
            保存した経路はまだありません。
            <br />
            探すモードで経路をつくって保存すると、ここから旅に出られます。
            <div style={{ marginTop: 14 }}>
              <button className="decide-btn" onClick={onGoSearch}>
                探すモードではじめる
              </button>
            </div>
          </div>
        ) : (
          routes.map((r) => {
            const total = r.items.length;
            const done = doneCount(r);
            return (
              <article className="ticket" key={r.id}>
                <div className="ticket-in">
                  <button className="ticket-main" onClick={() => onSelect(r.id)}>
                    <small>京都駅 {r.startTime}発</small>
                    <b>{r.name}</b>
                    <span>
                      {total}か所を巡る／写真クエスト {done}/{total}
                    </span>
                  </button>
                  <div className="ticket-stub">
                    <button className="tk-go" onClick={() => onSelect(r.id)}>
                      乗車
                    </button>
                    {confirmDel === r.id ? (
                      <span className="route-del">
                        <button className="tk-sub" onClick={() => { onDelete(r.id); setConfirmDel(null); }}>
                          削除する
                        </button>
                        <button className="tk-sub" onClick={() => setConfirmDel(null)}>
                          やめる
                        </button>
                      </span>
                    ) : (
                      <button className="tk-sub" onClick={() => setConfirmDel(r.id)}>
                        削除
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    );
  }

  const spots = spotsOf(route);
  const isDone = (id: string) => Boolean(stamps[stampKey(route.id, id)]);
  const doneIds = new Set(spots.filter((s) => isDone(s.id)).map((s) => s.id));
  const current = spots.find((s) => !isDone(s.id))?.id ?? null;
  const pct = spots.length ? Math.round((doneIds.size / spots.length) * 100) : 0;
  const calc = calcRouteTotal(spots);

  return (
    <div className="main">
      <button className="btn-back" onClick={() => onSelect(null)}>
        ← 保存した経路
      </button>

      <div className="nb-header">
        <h1>{route.name}</h1>
        {route.prologue && <p className="nb-lead">{route.prologue}</p>}
        <div className="prog" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="写真クエストの進み具合">
          <i style={{ width: `${pct}%` }} />
        </div>
        <p className="prog-text">
          写真クエスト {doneIds.size}/{spots.length}　予算の目安 {formatYen(calc.total)}
        </p>
      </div>

      {!current && spots.length > 0 && (
        <div className="done-card">全てのクエストを達成しました。京都駅へ戻って、旅を締めくくりましょう。</div>
      )}

      <div className="map-box">
        <div className="map-head">
          <b>周遊ルート図</b>
          <small>地図データ：国土地理院</small>
        </div>
        <GsiRouteMap spots={spots} />
      </div>

      <RouteTimeline
        spots={spots}
        roles={route.items.map((i) => i.role)}
        startTime={route.startTime}
        currentId={current}
        doneIds={doneIds}
        renderExtra={(s) => {
          const key = stampKey(route.id, s.id);
          return (
            <div className="quest">
              {photos[key] && <img src={photos[key]} alt={`${s.name}で撮った写真`} />}
              <div className="t">
                <b>写真クエスト：{s.mission}</b>
                <small aria-live="polite">
                  {judging[key] ? '判定中…' : stamps[key] || '着いたら撮影して記録しましょう'}
                </small>
              </div>
              {stamps[key] ? (
                <span className="ok">達成</span>
              ) : (
                <label className="pick">
                  写真を選ぶ
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onJudgePhoto(route.id, s, f);
                    }}
                  />
                </label>
              )}
            </div>
          );
        }}
      />
    </div>
  );
};
