import React, { useState } from 'react';
import { TIME_OPTIONS } from '../../data/spots';
import { OmamoriSpec, TagName } from '../../types/travel';
import { formatYen } from '../../utils/route';
import { OmamoriSvg } from '../OmamoriSvg';

interface Props {
  omamori: OmamoriSpec;
  tags: TagName[];
  budget: number;
  timeIndex: number;
  onBack: () => void;
  onOpenGuide: () => void;
}

export const OmamoriView: React.FC<Props> = ({
  omamori,
  tags,
  budget,
  timeIndex,
  onBack,
  onOpenGuide,
}) => {
  const [hit, setHit] = useState(false);

  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleTouch = () => {
    if (hit) return;
    setHit(true);
    setTimeout(() => {
      onOpenGuide();
    }, reduced ? 0 : 1050);
  };

  return (
    <div className="main omv" style={{ paddingBottom: '24px' }}>
      <button className="btn-back" onClick={onBack}>
        ← 条件にもどる
      </button>

      <h2 className="oh">お守りが授かりました</h2>
      <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--fg-mute)' }}>
        お守りの色に呼応して境内の灯籠が灯ります。触れて導きを開きましょう
      </p>

      <div className="om-stage">
        <div className="om-ring" aria-hidden="true" />
        <button
          className={`omb${hit ? ' hit' : ''}`}
          style={{ '--gl': omamori.accent } as React.CSSProperties}
          aria-label="お守りをタップして穴場を見る"
          onClick={handleTouch}
        >
          <OmamoriSvg spec={omamori} width={204} big />
          <span className="om-tap-pill">お守りに触れて開く</span>
        </button>
      </div>

      <div className="plate omi">
        <span className="plate-label">
          奉製番号 第{omamori.serialNo}番（{omamori.name}）
        </span>
        選択条件：{tags.join('、') || 'おまかせ'} ／ {formatYen(budget)}まで ／{' '}
        {TIME_OPTIONS[timeIndex]}
      </div>
    </div>
  );
};
