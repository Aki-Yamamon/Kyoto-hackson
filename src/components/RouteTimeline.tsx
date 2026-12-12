import React from 'react';
import { Spot } from '../types/travel';
import { buildSchedule, formatYen } from '../utils/route';
import { SpotPhoto } from './SpotPhoto';

interface Props {
  spots: Spot[];
  roles?: (string | undefined)[];
  startTime: string;
  currentId?: string | null;
  doneIds?: Set<string>;
  renderExtra?: (spot: Spot, index: number) => React.ReactNode;
}

export const RouteTimeline: React.FC<Props> = ({
  spots,
  roles,
  startTime,
  currentId,
  doneIds,
  renderExtra,
}) => {
  const { rows, returnArrive } = buildSchedule(spots, startTime);
  const last = spots[spots.length - 1];
  return (
    <div className="timeline">
      <div className="tl-title">
        <span>{startTime}発の行程</span>
        <small>市バスは使いません</small>
      </div>
      <div className="tl-item">
        <div className="tl-dot st" />
        <b>{startTime} 京都駅</b>
        <div className="tl-meta">出発</div>
      </div>
      {rows.map(({ spot, arrive, depart, gmapUrl, moveLabel }, i) => {
        const cls = `tl-item${doneIds?.has(spot.id) ? ' done' : ''}${
          currentId === spot.id ? ' now' : ''
        }`;
        return (
          <div className={cls} key={spot.id}>
            <div className="tl-dot" />
            <div className="tl-move">
              {moveLabel}
              <a href={gmapUrl} target="_blank" rel="noopener noreferrer" className="tl-link">
                乗換案内
              </a>
            </div>
            <div className="tl-spot">
              <SpotPhoto spot={spot} size="thumb" />
              <div className="tl-name">
                <b>{spot.name}</b>
                <span className="tl-time">
                  {arrive}〜{depart}／{spot.price ? formatYen(spot.price) : '無料'}
                </span>
                {roles?.[i] && <span className="tag-role">{roles[i]}</span>}
                {currentId === spot.id && <span className="now-tag">次はここ</span>}
              </div>
            </div>
            <details className="tl-more">
              <summary>
                <span className="lbl-closed">スポットの詳細を見る</span>
                <span className="lbl-open">詳細を閉じる</span>
                <i className="chev" aria-hidden="true" />
              </summary>
              <p className="spot-line">{spot.catchcopy}</p>
              <p className="tl-meta">{spot.exitInfo}</p>
              <p className="solo-tip">
                <b>ひとり旅のコツ</b>
                {spot.soloMemo}
              </p>
            </details>
            {renderExtra?.(spot, i)}
          </div>
        );
      })}
      {last && (
        <div className="tl-item">
          <div className="tl-dot st" />
          <div className="tl-move">
            {last.fare === 0 ? '徒歩で戻る' : `${last.line}で戻る（目安 ${formatYen(last.fare)}）`}
          </div>
          <b>{returnArrive} 京都駅</b>
          <div className="tl-meta">到着・解散</div>
        </div>
      )}
    </div>
  );
};
