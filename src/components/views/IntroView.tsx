import React, { useRef, useState } from 'react';
import { SPOTS } from '../../data/spots';
import { OmikujiResult, Spot } from '../../types/travel';
import { GENRE_ROLE_NOTES } from '../../utils/route';

const RANKS = [
  ['大吉', '旅の神さまも味方です。'],
  ['中吉', '寄り道が当たりの日。'],
  ['小吉', 'ゆっくり歩くほど良い日。'],
  ['末吉', '迷ったら右へ曲がろう。'],
] as const;

interface Props {
  omikujiResult: OmikujiResult | null;
  onDrawOmikuji: (result: OmikujiResult, coreSpot: Spot) => void;
  onResetOmikuji: () => void;
  onOpenShop: () => void;
  onDepartOmikuji: () => void;
  resumeName?: string;
  onResume?: () => void;
}

export const IntroView: React.FC<Props> = ({
  omikujiResult,
  onDrawOmikuji,
  onResetOmikuji,
  onOpenShop,
  onDepartOmikuji,
  resumeName,
  onResume,
}) => {
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const [shaking, setShaking] = useState(false);
  const [stickOut, setStickOut] = useState(Boolean(omikujiResult));
  const [stallOpen, setStallOpen] = useState(false);
  const [locked, setLocked] = useState(false);

  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleDraw = () => {
    if (locked || omikujiResult) return;
    setLocked(true);
    setShaking(true);

    setTimeout(() => {
      setShaking(false);
      setStickOut(true);

      setTimeout(() => {
        const coreSpot = SPOTS[Math.floor(Math.random() * SPOTS.length)];
        const [rank, message] =
          RANKS[Math.floor(Math.random() * RANKS.length)];
        const number = 1 + Math.floor(Math.random() * 99);

        onDrawOmikuji(
          {
            rank,
            message,
            number,
            coreSpot,
            genreNote: GENRE_ROLE_NOTES[coreSpot.genre] || '',
          },
          coreSpot
        );
        setLocked(false);
      }, reduced ? 0 : 600);
    }, reduced ? 0 : 700);
  };

  const handleShop = () => {
    if (locked) return;
    setLocked(true);
    setStallOpen(true);
    setTimeout(() => {
      setLocked(false);
      onOpenShop();
    }, reduced ? 0 : 1050);
  };

  const drawn = Boolean(omikujiResult);

  return (
    <section>
      <div className="s1">
        <div className="hd">
          <h1 className="ttl" aria-label="ひとり、京へ。">
            {[...'ひとり、京へ。'].map((char, idx) => (
              <i
                key={idx}
                aria-hidden="true"
                style={{ animationDelay: `${0.25 + idx * 0.2}s` }}
              >
                {char}
              </i>
            ))}
          </h1>
          <p className="sub">
            住む人も、訪れる人も、うれしい。
            <br />
            知られざる京の秘境へ。
          </p>
        </div>

        <button
          className="cue"
          aria-label="下へ進む"
          onClick={() =>
            s2Ref.current?.scrollIntoView({
              behavior: reduced ? 'auto' : 'smooth',
            })
          }
        >
          <svg viewBox="0 0 24 40" width="24" aria-hidden="true">
            <path
              d="M12 4v26M4 22l8 10 8-10"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
          </svg>
          <span>境内へ進む</span>
        </button>
      </div>

      <div className="s2" ref={s2Ref}>
        <div className="pair">
          <button
            className="ic"
            aria-label="おみくじを引く"
            disabled={drawn}
            onClick={handleDraw}
          >
            <svg
              className={`box${shaking ? ' shake' : ''}${
                stickOut || drawn ? ' out' : ''
              }`}
              viewBox="0 0 84 120"
              aria-hidden="true"
            >
              <g className="stick">
                <rect x="36" y="8" width="10" height="46" fill="#E9D9A8" />
                <rect x="36" y="8" width="10" height="8" fill="#C4361D" />
              </g>
              <rect x="18" y="26" width="48" height="90" rx="2" fill="#B5894E" />
              <rect x="18" y="26" width="48" height="8" fill="#8E6A38" />
              <rect x="18" y="104" width="48" height="12" fill="#8E6A38" />
              <rect x="30" y="48" width="24" height="44" fill="#C4361D" />
              <text
                x="42"
                y="78"
                fontSize="18"
                fill="#fff"
                textAnchor="middle"
                fontFamily="serif"
              >
                運
              </text>
            </svg>
            <span className="cap">
              おみくじ<small>運任せでルート生成</small>
            </span>
          </button>

          <button
            className="ic"
            aria-label="授与所へ行く"
            onClick={handleShop}
          >
            <svg
              className={`stall${stallOpen ? ' open' : ''}`}
              viewBox="0 0 150 120"
              aria-hidden="true"
            >
              <rect x="14" y="38" width="6" height="72" fill="#6B4A2E" />
              <rect x="130" y="38" width="6" height="72" fill="#6B4A2E" />
              <rect x="20" y="40" width="110" height="52" fill="#4A2F26" />
              <rect x="30" y="48" width="90" height="34" fill="#F6E3A8" />
              <g>
                <path
                  d="M44 48v10M75 48v14M104 48v8"
                  stroke="#8E6A38"
                  strokeWidth="1.5"
                />
                <rect x="39" y="58" width="10" height="14" rx="1" fill="#C4361D" />
                <rect x="70" y="62" width="10" height="14" rx="1" fill="#3F6B5C" />
                <rect x="99" y="56" width="10" height="14" rx="1" fill="#B8801A" />
              </g>
              <g className="shut">
                <rect x="30" y="48" width="90" height="34" fill="#8E6A38" />
                <path
                  d="M30 56h90M30 64h90M30 72h90"
                  stroke="#6B4A2E"
                  strokeWidth="1.5"
                />
              </g>
              <rect x="10" y="84" width="130" height="9" fill="#B5894E" />
              <g className="pop">
                <path d="M75 86v6" stroke="#8E6A38" strokeWidth="1.5" />
                <rect x="68" y="92" width="14" height="19" rx="2" fill="#C4361D" />
                <path d="M71 99h8" stroke="#fff" strokeWidth="1.5" />
              </g>
              <path d="M2 42L75 10l73 32z" fill="#2B4A3C" />
              <g className="nor">
                <path
                  d="M32 42h26v12H32zM62 42h26v12H62zM92 42h26v12H92z"
                  fill="#C4361D"
                />
              </g>
            </svg>
            <span className="cap">
              授与所<small>予算と気分から選ぶ</small>
            </span>
          </button>
        </div>

        {omikujiResult && (
          <div className="after">
            <div className="slip">
              <div className="r">{omikujiResult.rank}</div>
              <div className="d">
                <small>第{omikujiResult.number}番</small>
                <br />
                今日の秘境
                <br />
                <b>{omikujiResult.coreSpot.name}</b>
                <br />
                {omikujiResult.genreNote}
                <br />
                <small>{omikujiResult.message}</small>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="depart" onClick={onDepartOmikuji}>
                この経路を確認する
              </button>
              <button
                className="btn-back"
                style={{ marginBottom: 0, minHeight: '50px' }}
                onClick={() => {
                  setStickOut(false);
                  onResetOmikuji();
                }}
              >
                引き直す
              </button>
            </div>
          </div>
        )}
        {resumeName && (
          <button className="ema" onClick={onResume} aria-label={`保存した経路「${resumeName}」で旅を続ける`}>
            <i className="ema-cord" aria-hidden="true" />
            <span className="ema-body">
              <small>旅のつづき</small>
              <b>{resumeName}</b>
              <em aria-hidden="true">旅</em>
            </span>
          </button>
        )}
      </div>
    </section>
  );
};
