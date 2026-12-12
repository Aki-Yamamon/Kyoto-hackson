import React, { useEffect, useRef, useState } from 'react';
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

const SWIPE_DISTANCE = 60;

export const OmamoriView: React.FC<Props> = ({
  omamori,
  tags,
  budget,
  timeIndex,
  onBack,
  onOpenGuide,
}) => {
  const [hit, setHit] = useState(false);
  const hitRef = useRef(false);
  const guideRef = useRef(onOpenGuide);
  guideRef.current = onOpenGuide;

  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [dy, setDy] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [dragging, setDragging] = useState(false);

  // tap: お守りが光ってから進む／swipe: 画面ごと上へ流れてから進む
  const go = (how: 'tap' | 'swipe') => {
    if (hitRef.current) return;
    hitRef.current = true;
    setHit(true);
    setDragging(false);
    if (how === 'swipe') setLeaving(true);
    setTimeout(() => guideRef.current(), reduced ? 0 : how === 'swipe' ? 600 : 1050);
  };
  const handleTouch = () => go('tap');

  // 画面のどこでも、上へスワイプ（指・マウスのドラッグ）。指に合わせて画面が動く
  useEffect(() => {
    let start: { x: number; y: number } | null = null;
    const move = (x: number, y: number, e?: Event) => {
      if (!start || hitRef.current) return;
      const dx = x - start.x;
      const d = y - start.y;
      if (d < -8 && Math.abs(d) > Math.abs(dx)) {
        setDragging(true);
        setDy(Math.max(-180, d));
        if (e?.cancelable) e.preventDefault();
      }
    };
    const end = (x: number, y: number) => {
      if (!start) return;
      const dx = x - start.x;
      const d = y - start.y;
      start = null;
      if (d <= -SWIPE_DISTANCE && Math.abs(d) > Math.abs(dx) * 1.2) go('swipe');
      else {
        setDragging(false);
        setDy(0);
      }
    };
    const ts = (e: TouchEvent) => (start = { x: e.touches[0].clientX, y: e.touches[0].clientY });
    const tm = (e: TouchEvent) => move(e.touches[0].clientX, e.touches[0].clientY, e);
    const te = (e: TouchEvent) => end(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    const tc = () => {
      start = null;
      setDragging(false);
      setDy(0);
    };
    const md = (e: MouseEvent) => (start = { x: e.clientX, y: e.clientY });
    const mm = (e: MouseEvent) => e.buttons === 1 && move(e.clientX, e.clientY);
    const mu = (e: MouseEvent) => end(e.clientX, e.clientY);
    const key = (e: KeyboardEvent) => e.key === 'ArrowUp' && go('swipe');

    const prev = document.body.style.touchAction;
    document.body.style.touchAction = 'none';
    window.addEventListener('touchstart', ts, { passive: true });
    window.addEventListener('touchmove', tm, { passive: false });
    window.addEventListener('touchend', te, { passive: true });
    window.addEventListener('touchcancel', tc);
    window.addEventListener('mousedown', md);
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.touchAction = prev;
      window.removeEventListener('touchstart', ts);
      window.removeEventListener('touchmove', tm);
      window.removeEventListener('touchend', te);
      window.removeEventListener('touchcancel', tc);
      window.removeEventListener('mousedown', md);
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      window.removeEventListener('keydown', key);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const slideStyle: React.CSSProperties = leaving
    ? { transform: 'translateY(-70vh)', opacity: 0, transition: 'transform 0.55s ease-in, opacity 0.55s ease-in' }
    : {
        transform: dy ? `translateY(${dy}px)` : undefined,
        opacity: dy ? Math.max(0.35, 1 - Math.abs(dy) / 300) : undefined,
        transition: dragging ? 'none' : 'transform 0.3s ease-out, opacity 0.3s ease-out',
      };

  return (
    <div className="main omv" style={{ paddingBottom: '24px', ...slideStyle }}>
      <button className="btn-back" onClick={onBack}>
        ← 条件にもどる
      </button>

      <h2 className="oh">お守りが授かりました</h2>
      <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--fg-mute)' }}>
        お守りに触れるか、画面を上へスワイプして、穴場へ進みましょう
      </p>

      <div className="om-stage">
        <div className="om-ring" aria-hidden="true" />
        <button
          className={`omb${hit ? ' hit' : ''}`}
          style={{ '--gl': omamori.accent } as React.CSSProperties}
          aria-label="お守りをタップするか、画面を上へスワイプして穴場を見る"
          onClick={handleTouch}
        >
          <OmamoriSvg spec={omamori} width={204} big />
          <span className="om-tap-pill">触れるか、画面を上へスワイプ</span>
        </button>
      </div>

      <div className={`swipe-cue${hit ? ' off' : ''}`} aria-hidden="true">
        <i />
        <span>上へスワイプ</span>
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
