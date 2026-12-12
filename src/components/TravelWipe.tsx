import React from 'react';
import { ViewStep } from '../types/travel';

const WIPE_LABELS: Record<ViewStep, string> = {
  5: '旅の経路をひらいています',
  4: '経路をまとめています',
  3: 'お守りの導きを辿っています',
  2: 'お守りを授かっています',
  1: '朝の駅前へ移動しています',
  0: '鳥居へもどっています',
};

interface Props {
  targetView: ViewStep | null;
  reverse: boolean;
}

export const TravelWipe: React.FC<Props> = ({ targetView, reverse }) => {
  if (targetView === null) return null;
  return (
    <>
      <div className="wipe" style={{ '--d': '1.25s' } as React.CSSProperties}>
        <div className="wipe-text">{WIPE_LABELS[targetView]}</div>
      </div>
      <div className={`veh${reverse ? ' rev' : ''}`} style={{ '--d': '1.25s' } as React.CSSProperties}>
        <svg viewBox="0 0 216 54">
          <use href="#train" />
        </svg>
      </div>
    </>
  );
};
