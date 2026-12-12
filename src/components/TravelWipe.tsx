import React from 'react';
import { ViewStep } from '../types/travel';

const WIPE_LABELS: Record<ViewStep, string> = {
  4: '旅のしおりを編んでいます',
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
  const isTrain = targetView === 1 || targetView === 3 || targetView === 4;
  const symbolId = isTrain ? 'train' : 'gis';
  const viewBox = isTrain ? '0 0 216 54' : '0 0 150 72';

  return (
    <>
      <div className="wipe" style={{ '--d': '1.25s' } as React.CSSProperties}>
        <div className="wipe-text">{WIPE_LABELS[targetView]}</div>
      </div>
      <div
        className={`veh${reverse ? ' rev' : ''}`}
        style={{ '--d': '1.25s' } as React.CSSProperties}
      >
        <svg viewBox={viewBox}>
          <use href={`#${symbolId}`} />
        </svg>
      </div>
    </>
  );
};
