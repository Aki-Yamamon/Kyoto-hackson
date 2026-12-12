import React, { useId } from 'react';
import { OmamoriSpec } from '../types/travel';

const SHAPES = [
  'M22 40Q22 34 28 34H92Q98 34 98 40V160Q98 166 92 166H28Q22 166 22 160Z',
  'M60 38a62 62 0 1 1 0 124a62 62 0 1 1 0-124z',
  'M40 34H80L104 58V142L80 166H40L16 142V58Z',
  'M20 36H100V120Q100 150 60 168Q20 150 20 120Z',
  'M60 34C100 34 106 70 106 100S100 166 60 166 14 130 14 100 20 34 60 34Z',
];
const TASSEL_Y = [166, 162, 166, 168, 166];
const PATTERN_SIZE = [0, 10, 8, 16, 20];

interface Props {
  spec: OmamoriSpec;
  width: number;
  big?: boolean;
}

export const OmamoriSvg: React.FC<Props> = ({ spec, width, big = false }) => {
  const patId = useId();
  const d = SHAPES[spec.shapeIndex];
  const y = TASSEL_Y[spec.shapeIndex];
  const size = PATTERN_SIZE[spec.patternIndex];

  const renderPatternContent = () => {
    switch (spec.patternIndex) {
      case 1:
        return <circle cx="5" cy="5" r="1.5" fill={spec.rim} opacity=".55" />;
      case 2:
        return <path d="M0 8L8 0" stroke={spec.rim} strokeWidth="2" opacity=".4" />;
      case 3:
        return <path d="M8 0L16 8L8 16L0 8z" fill="none" stroke={spec.rim} opacity=".45" />;
      case 4:
        return (
          <path
            d="M0 10a10 10 0 0 1 20 0M-10 20a10 10 0 0 1 20 0M10 20a10 10 0 0 1 20 0"
            fill="none"
            stroke={spec.rim}
            opacity=".4"
          />
        );
      default:
        return null;
    }
  };

  return (
    <svg
      className={`om${big ? ' big' : ''}`}
      width={width}
      viewBox="0 0 120 190"
      aria-hidden="true"
    >
      {spec.patternIndex > 0 && (
        <defs>
          <pattern id={patId} patternUnits="userSpaceOnUse" width={size} height={size}>
            {renderPatternContent()}
          </pattern>
        </defs>
      )}
      <path d="M48 38C48 8 72 8 72 38" fill="none" stroke={spec.accent} strokeWidth="3.5" />
      <path d={d} fill={spec.base} stroke={spec.dark} strokeWidth="3" />
      {spec.patternIndex > 0 && <path d={d} fill={`url(#${patId})`} />}
      <path
        className="rim"
        d={d}
        transform="translate(60 100) scale(.88) translate(-60 -100)"
        fill="none"
        stroke={spec.rim}
        strokeWidth="1.8"
        strokeDasharray="4 3"
      />
      <g className="rc">
        <rect
          x="43"
          y="68"
          width="34"
          height="62"
          rx="2"
          fill="#F4F0E6"
          stroke={spec.dark}
          strokeWidth="1.5"
        />
        <text
          x="60"
          y="94"
          textAnchor="middle"
          fontSize="22"
          fontWeight="700"
          fill="#1C2420"
          style={{ fontFamily: "'Kaisei Opti', 'Hiragino Mincho ProN', serif" }}
        >
          {spec.chars[0]}
        </text>
        <text
          x="60"
          y="121"
          textAnchor="middle"
          fontSize="22"
          fontWeight="700"
          fill="#1C2420"
          style={{ fontFamily: "'Kaisei Opti', 'Hiragino Mincho ProN', serif" }}
        >
          {spec.chars[1]}
        </text>
      </g>
      <circle cx="60" cy="145" r="4.5" fill={spec.accent} />
      <g stroke={spec.accent} strokeWidth="2.4" strokeLinecap="round">
        <path
          d={`M60 ${y}v18M52 ${y}l-3 16M68 ${y}l3 16M56 ${y}l-1 14M64 ${y}l1 14`}
        />
      </g>
      <circle cx="60" cy={y + 2} r="3.5" fill={spec.accent} />
    </svg>
  );
};
