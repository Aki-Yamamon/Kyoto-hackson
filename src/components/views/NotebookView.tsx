import React from 'react';
import { GENRES, KYOTO_STATION, TIME_OPTIONS } from '../../data/spots';
import { OmikujiRouteItem, Spot } from '../../types/travel';
import {
  addMinutes,
  calcRouteTotal,
  estimateMoveMinutes,
  formatYen,
} from '../../utils/route';
import { GsiRouteMap } from '../GsiRouteMap';

interface Props {
  spots: Spot[];
  omikujiRoute: OmikujiRouteItem[] | null;
  timeIndex: number;
  startTime: string;
  routeConfirmed: boolean;
  aiPrologue: string;
  photos: Record<string, string>;
  stamps: Record<string, string>;
  judging: Record<string, boolean>;
  onBack: () => void;
  onConfirm: () => void;
  onMoveOrder: (index: number, dir: -1 | 1) => void;
  onJudgePhoto: (spot: Spot, file: File) => void;
}

export const NotebookView: React.FC<Props> = ({
  spots,
  omikujiRoute,
  timeIndex,
  startTime,
  routeConfirmed,
  aiPrologue,
  photos,
  stamps,
  judging,
  onBack,
  onConfirm,
  onMoveOrder,
  onJudgePhoto,
}) => {
  const calc = calcRouteTotal(spots);
  const coreSpot = omikujiRoute?.find((x) => x.isCore)?.spot;

  let cursor = startTime;
  const schedule = spots.map((s, idx) => {
    const prev = idx > 0 ? spots[idx - 1] : null;
    const moveMins = estimateMoveMinutes(prev, s);
    const arrive = addMinutes(cursor, moveMins);
    const depart = addMinutes(arrive, s.stayMinutes);
    cursor = depart;
    const originName = prev ? prev.name : KYOTO_STATION.name;
    const gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      originName
    )}&destination=${encodeURIComponent(s.name)}&travelmode=transit`;
    return { spot: s, moveMins, arrive, depart, gmapUrl };
  });

  const lastSpot = spots[spots.length - 1];
  const returnArrive = lastSpot
    ? addMinutes(cursor, estimateMoveMinutes(lastSpot, { ...lastSpot, fare: lastSpot.fare }))
    : startTime;

  return (
    <div className="main">
      <button className="btn-back" onClick={onBack}>
        {omikujiRoute ? '← おみくじにもどる' : '← 穴場一覧にもどる'}
      </button>

      <div className="nb-header">
        <h1>旅の手帳（行程表）</h1>
        <p style={{ margin: 0, fontSize: '13px', color: 'var(--fg-mute)' }}>
          {coreSpot
            ? `おみくじの秘境「${coreSpot.name}」を軸に組んだ周遊経路`
            : `${TIME_OPTIONS[timeIndex]}で巡る全${spots.length}か所の周遊経路`}
        </p>
        {aiPrologue && (
          <p
            style={{
              margin: '10px 0 0',
              padding: '8px 12px',
              background: 'rgba(255,255,255,0.45)',
              borderRadius: '4px',
              fontSize: '13px',
              lineHeight: 1.65,
            }}
          >
            {aiPrologue}
          </p>
        )}
        <div className="nb-summary">
          <div className="nb-stat">
            <small>訪問スポット</small>
            <strong>{spots.length} か所</strong>
          </div>
          <div className="nb-stat">
            <small>交通費目安</small>
            <strong>{formatYen(calc.fare)}</strong>
          </div>
          <div className="nb-stat">
            <small>合計予算目安</small>
            <strong>{formatYen(calc.total)}</strong>
          </div>
        </div>
      </div>

      {spots.length > 0 ? (
        <>
          <div className="timeline">
            <div className="tl-title">
              <span>周遊タイムライン（{startTime}発）</span>
              <small>市バス不使用ルート</small>
            </div>

            <div className="tl-item">
              <div className="tl-dot st" />
              <b>{startTime} 京都駅</b>
              <div className="tl-meta">出発地点</div>
            </div>

            {schedule.map(({ spot, moveMins, arrive, depart, gmapUrl }, i) => {
              const prev = spots[i - 1];
              let moveLabel = '';
              if (!prev) {
                moveLabel =
                  spot.fare === 0
                    ? `徒歩で約${moveMins}分`
                    : `${spot.line}で移動（約${moveMins}分・目安 ${formatYen(spot.fare)}）`;
              } else if (prev.station === spot.station) {
                moveLabel = `同じ駅周辺のため徒歩移動（約${moveMins}分）`;
              } else if (prev.area === spot.area) {
                moveLabel = `同エリア内移動（約${moveMins}分）`;
              } else {
                moveLabel = `${spot.line}でエリア間移動（約${moveMins}分）`;
              }
              const rt = omikujiRoute?.[i];

              return (
                <div className="tl-item" key={spot.id}>
                  <div className="tl-dot" />
                  <div className="tl-move">
                    {moveLabel}{' '}
                    <a
                      href={gmapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--shu)', marginLeft: '6px' }}
                    >
                      経路を見る↗
                    </a>
                  </div>
                  <div className="tl-spot">
                    <div>
                      <b>
                        {arrive}〜{depart} {i + 1}. {spot.name}
                      </b>
                      {rt && <span className="tag-role">{rt.role}</span>}
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: 700 }}>
                      {spot.price ? formatYen(spot.price) : '無料'}
                    </span>
                  </div>
                  <div className="tl-meta">
                    {GENRES[spot.genre]} ／ {spot.exitInfo}
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      marginTop: '4px',
                      color: '#2B3630',
                      background: 'rgba(28,36,32,0.05)',
                      padding: '4px 8px',
                      borderRadius: '3px',
                    }}
                  >
                    一人旅メモ：{spot.soloMemo}
                  </div>
                  {!omikujiRoute && spots.length > 1 && (
                    <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                      <button
                        type="button"
                        className="btn-select"
                        style={{ minHeight: '28px', padding: '2px 8px', fontSize: '11px' }}
                        disabled={i === 0}
                        onClick={() => onMoveOrder(i, -1)}
                      >
                        ↑ 順番を早める
                      </button>
                      <button
                        type="button"
                        className="btn-select"
                        style={{ minHeight: '28px', padding: '2px 8px', fontSize: '11px' }}
                        disabled={i === spots.length - 1}
                        onClick={() => onMoveOrder(i, 1)}
                      >
                        ↓ 順番を遅らせる
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="tl-item">
              <div className="tl-dot st" />
              <div className="tl-move">
                {lastSpot.fare === 0
                  ? '徒歩で戻る'
                  : `${lastSpot.line}で戻る（目安 ${formatYen(lastSpot.fare)}）`}
              </div>
              <b>{returnArrive} 京都駅</b>
              <div className="tl-meta">到着・解散</div>
            </div>
          </div>

          <div className="decide-area">
            {!routeConfirmed ? (
              <button className="decide-btn" onClick={onConfirm}>
                この経路で確定し、地図を表示する
              </button>
            ) : (
              <button className="decide-btn confirmed" disabled>
                経路確定済み（下に周遊地図を表示中）
              </button>
            )}
          </div>

          {routeConfirmed && (
            <div className="map-box" id="map-section">
              <div className="map-head">
                <b>周遊ルート図</b>
                <small>地図データ：国土地理院</small>
              </div>
              <GsiRouteMap spots={spots} />
              <div className="map-legend">
                <span>
                  <i className="leg-dot" style={{ background: '#1C2420' }} />
                  京都駅（発着）
                </span>
                <span>
                  <i className="leg-dot" style={{ background: '#C4361D' }} />
                  訪問順スポット
                </span>
              </div>
            </div>
          )}

          <div className="mis-box">
            <div className="tl-title">
              <span>現地での写真ミッション</span>
              <small>旅の記録</small>
            </div>
            {spots.map((s) => (
              <div className="mis" key={s.id}>
                {photos[s.id] && <img src={photos[s.id]} alt={s.name} />}
                <div className="t">
                  <b>{s.name}</b>
                  <small>お題：{s.mission}</small>
                  <small
                    aria-live="polite"
                    style={{ color: 'var(--shu)', fontWeight: 700 }}
                  >
                    {judging[s.id] ? '判定中…' : stamps[s.id] || ''}
                  </small>
                </div>
                {stamps[s.id] ? (
                  <span className="ok">達成済</span>
                ) : (
                  <label className="pick">
                    写真を記録
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onJudgePhoto(s, file);
                      }}
                    />
                  </label>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="empty" style={{ marginTop: '16px' }}>
          スポットがまだ選ばれていません。
          <br />
          前の画面に戻り、行きたい場所を選択してください。
        </div>
      )}
    </div>
  );
};
