import React from 'react';
import { GENRES, MAX_SPOTS_BY_TIME, TIME_OPTIONS } from '../../data/spots';
import { OmamoriSpec, Spot } from '../../types/travel';
import { formatYen } from '../../utils/route';
import { OmamoriSvg } from '../OmamoriSvg';

interface Props {
  omamori: OmamoriSpec;
  spots: Spot[];
  likedIds: string[];
  timeIndex: number;
  onToggleLike: (id: string) => void;
  onBack: () => void;
  onOpenNotebook: () => void;
}

export const SpotListView: React.FC<Props> = ({
  omamori,
  spots,
  likedIds,
  timeIndex,
  onToggleLike,
  onBack,
  onOpenNotebook,
}) => {
  const maxAllowed = MAX_SPOTS_BY_TIME[timeIndex];
  const maxReached = likedIds.length >= maxAllowed;

  return (
    <>
      <div className="main">
        <button className="btn-back" onClick={onBack}>
          ← 条件を選びなおす
        </button>

        <header className="page-head omh">
          <span className="mini">
            <OmamoriSvg spec={omamori} width={46} />
          </span>
          <div>
            <h1 style={{ fontSize: '22px' }}>お守りが導く穴場</h1>
            <p>
              {TIME_OPTIONS[timeIndex]}コース：最大{maxAllowed}か所まで旅先に加えられます
            </p>
            {maxReached && (
              <div className="warn">
                選択上限（{maxAllowed}か所）に達しました。下部のボタンから行程表を作成できます。
              </div>
            )}
          </div>
        </header>

        <div className="cnt" aria-live="polite">
          該当する穴場 <b>{spots.length}</b> か所
        </div>

        {spots.length > 0 ? (
          spots.map((s, idx) => {
            const isLiked = likedIds.includes(s.id);
            const disabled = !isLiked && maxReached;
            return (
              <article className="card" key={s.id}>
                <div className="card-body">
                  <div className="card-tanzaku" aria-hidden="true">
                    <span>{s.name}</span>
                  </div>
                  <div>
                    <div className="card-meta">
                      {idx === 0 && <span className="badge-rec">いちおし</span>}
                      <span>{GENRES[s.genre]}</span>
                      <span>最寄：{s.station}</span>
                    </div>
                    <h3>{s.name}</h3>
                    <p>{s.catchcopy}</p>
                    <p
                      style={{
                        marginTop: '6px',
                        fontSize: '12.5px',
                        color: 'var(--sumi-mute)',
                      }}
                    >
                      一人旅メモ：{s.soloMemo}
                    </p>
                  </div>
                </div>
                <div className="card-foot">
                  <span>
                    往復 {s.fare ? formatYen(2 * s.fare) : '徒歩'} ＋ 現地{' '}
                    {s.price ? formatYen(s.price) : '無料'}
                  </span>
                  <button
                    className="btn-select"
                    aria-pressed={isLiked}
                    disabled={disabled}
                    onClick={() => onToggleLike(s.id)}
                  >
                    {isLiked ? '選択済み' : '旅先に加える'}
                  </button>
                </div>
              </article>
            );
          })
        ) : (
          <div className="empty">
            条件に合う穴場が見つかりませんでした。
            <br />
            予算の上限を上げるか、気分の選択を減らして再度お試しください。
          </div>
        )}
      </div>

      <div className="fab-wrap">
        <button className="fab-btn" onClick={onOpenNotebook}>
          旅の手帳（行程表）を開く{' '}
          <span className="badge">
            {likedIds.length} / {maxAllowed}か所
          </span>
        </button>
      </div>
    </>
  );
};
