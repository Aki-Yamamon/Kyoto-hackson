import React from 'react';
import { ViewStep } from '../types/travel';

interface Props {
  activeView: ViewStep;
}

const Hills: React.FC<{ far: string; mid: string; near: string }> = ({ far, mid, near }) => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
    <path d="M0 170Q60 128 130 156T260 140T400 158V300H0z" fill={far} />
    <g fill="#C4361D" opacity=".5">
      <rect x="291" y="142" width="3" height="30" />
      <rect x="311" y="142" width="3" height="30" />
      <rect x="287" y="140" width="31" height="3" />
      <rect x="292" y="149" width="21" height="2" />
    </g>
    <path d="M0 202Q90 166 190 192T400 178V300H0z" fill={mid} />
    <path d="M0 238Q120 214 240 234T400 226V300H0z" fill={near} />
    <rect y="262" width="400" height="38" fill={near} />
    <path d="M0 270H400" stroke="#7F9E91" strokeWidth="2" />
    <g className="idle-train" opacity=".75">
      <use href="#train" x="0" y="238" width="108" height="27" />
    </g>
  </svg>
);

export const SceneBackdrop: React.FC<Props> = ({ activeView }) => {
  const car = (x: number) => (
    <g key={x}>
      <rect x={x} y="10" width="100" height="34" rx="4" fill="#6F9A7C" />
      <rect x={x} y="31" width="100" height="5" fill="#F4F0E6" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={x + 8 + i * 23}
          y="16"
          width="16"
          height="11"
          rx="1"
          fill="#F6E3A8"
        />
      ))}
      {[14, 78].map((c) => (
        <circle key={c} cx={x + c} cy="47" r="5" fill="#14221B" />
      ))}
      <path
        d={`M${x + 40} 10l6-8h14`}
        stroke="#14221B"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <symbol id="train" viewBox="0 0 216 54">
            {car(4)}
            {car(112)}
            <rect x="104" y="22" width="8" height="4" fill="#14221B" />
          </symbol>
        </defs>
      </svg>
      <div className="scene" aria-hidden="true">
        <div className={`bg-layer bg-search${activeView !== 5 ? ' active' : ''}`}>
          <div className="sun-soft" />
          <Hills far="#D3E3DC" mid="#BCD3CA" near="#A9C5B9" />
        </div>
        <div className={`bg-layer bg-travel${activeView === 5 ? ' active' : ''}`}>
          <div className="sun-soft" />
          <Hills far="#DCE6D6" mid="#C6D8C4" near="#B1CBB5" />
        </div>
      </div>
    </>
  );
};
