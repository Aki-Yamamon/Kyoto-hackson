import React from 'react';
import { TIME_OPTIONS } from '../../data/spots';
import { OmikujiRouteItem, Spot } from '../../types/travel';
import { calcRouteTotal, formatYen } from '../../utils/route';
import { GsiRouteMap } from '../GsiRouteMap';
import { RouteTimeline } from '../RouteTimeline';

interface Props {
  spots: Spot[];
  omikujiRoute: OmikujiRouteItem[] | null;
  timeIndex: number;
  startTime: string;
  onBack: () => void;
  onSave: () => void;
  onMoveOrder: (index: number, dir: -1 | 1) => void;
}

export const NotebookView: React.FC<Props> = ({
  spots,
  omikujiRoute,
  timeIndex,
  startTime,
  onBack,
  onSave,
  onMoveOrder,
}) => {
  const calc = calcRouteTotal(spots);
  const core = omikujiRoute?.find((x) => x.isCore)?.spot;

  return (
    <div className="main">
      <button className="btn-back" onClick={onBack}>
        {omikujiRoute ? '← おみくじにもどる' : '← 穴場一覧にもどる'}
      </button>

      <div className="nb-header">
        <h1>この経路でいいですか？</h1>
        <p className="nb-lead">
          {core
            ? `おみくじの秘境「${core.name}」を軸にした経路です。`
            : `${TIME_OPTIONS[timeIndex]}で巡る${spots.length}か所の経路です。`}
        </p>
        <div className="nb-summary">
          <div className="nb-stat">
            <small>訪問</small>
            <strong>{spots.length}か所</strong>
          </div>
          <div className="nb-stat">
            <small>交通費の目安</small>
            <strong>{formatYen(calc.fare)}</strong>
          </div>
          <div className="nb-stat">
            <small>合計の目安</small>
            <strong>{formatYen(calc.total)}</strong>
          </div>
        </div>
      </div>

      {spots.length > 0 ? (
        <>
          <div className="map-box">
            <div className="map-head">
              <b>周遊ルート図</b>
              <small>地図データ：国土地理院</small>
            </div>
            <GsiRouteMap spots={spots} />
          </div>

          <RouteTimeline
            spots={spots}
            roles={omikujiRoute?.map((x) => x.role)}
            startTime={startTime}
            renderExtra={
              !omikujiRoute && spots.length > 1
                ? (_s, i) => (
                    <div className="reorder">
                      <button
                        type="button"
                        className="btn-select"
                        disabled={i === 0}
                        onClick={() => onMoveOrder(i, -1)}
                      >
                        ↑ 早める
                      </button>
                      <button
                        type="button"
                        className="btn-select"
                        disabled={i === spots.length - 1}
                        onClick={() => onMoveOrder(i, 1)}
                      >
                        ↓ 遅らせる
                      </button>
                    </div>
                  )
                : undefined
            }
          />

          <div className="decide-area">
            <button className="decide-btn" onClick={onSave}>
              この経路を保存して旅に出る
            </button>
            <p className="save-note">
              保存した経路は旅モードからいつでも開けます。写真クエストも旅モードで進めます。
            </p>
          </div>
        </>
      ) : (
        <div className="empty">
          行きたい場所がまだ選ばれていません。
          <br />
          前の画面で、旅先に加えるスポットを選んでください。
        </div>
      )}
    </div>
  );
};
