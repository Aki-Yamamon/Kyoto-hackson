import React, { useEffect, useState } from 'react';
import { ViewStep } from '../types/travel';

interface Props {
  activeView: ViewStep;
}

export const SceneBackdrop: React.FC<Props> = ({ activeView }) => {
  const [shrineProgress, setShrineProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (activeView === 0) {
        const p = Math.min(
          1,
          Math.max(0, window.scrollY / (window.innerHeight * 0.7))
        );
        setShrineProgress(p);
      } else {
        setShrineProgress(0);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeView]);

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
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute' }}
        aria-hidden="true"
      >
        <defs>
          <symbol id="train" viewBox="0 0 216 54">
            {car(4)}
            {car(112)}
            <rect x="104" y="22" width="8" height="4" fill="#14221B" />
          </symbol>
          <symbol id="gis" viewBox="0 0 150 72">
            <g fill="#2E2A26">
              <ellipse cx="38" cy="40" rx="22" ry="12" />
              <circle cx="12" cy="34" r="8" />
              <rect x="22" y="48" width="5" height="16" />
              <rect x="46" y="48" width="5" height="16" />
            </g>
            <path d="M6 28l-5-8M16 27l2-9" stroke="#F4F0E6" strokeWidth="3" />
            <path d="M54 40H88" stroke="#4A2F26" strokeWidth="3" />
            <rect x="82" y="14" width="62" height="30" fill="#4A2F26" />
            <path d="M76 14l36-12 38 12z" fill="#2B4A3C" />
            <path d="M90 20h46v18H90z" fill="#F4F0E6" opacity=".9" />
            <path
              d="M98 20v18M114 20v18M128 20v18"
              stroke="#C4361D"
              strokeWidth="2"
            />
            <circle
              cx="114"
              cy="52"
              r="16"
              fill="none"
              stroke="#2A1D16"
              strokeWidth="4"
            />
            <path
              d="M98 52h32M114 36v32M103 41l22 22M125 41L103 63"
              stroke="#2A1D16"
              strokeWidth="2"
            />
          </symbol>
        </defs>
      </svg>

      <div
        className="scene"
        aria-hidden="true"
        style={{ '--sh': shrineProgress } as React.CSSProperties}
      >
        <div className={`bg-layer bg-intro${activeView === 0 ? ' active' : ''}`}>
          <div className="sun-intro" />
          <svg className="land" viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice">
            <path
              d="M0 80Q50 40 110 70T230 64T330 58T400 72V150H0z"
              fill="#587A68"
              opacity=".8"
            />
            <g fill="#2D4A3B">
              <rect x="298" y="26" width="4" height="52" />
              <path d="M286 36h28l-4 5h-20zM288 48h24l-3 5h-18zM290 60h20l-3 5h-14zM292 70h16l-3 5h-10z" />
            </g>
            <path d="M0 100Q80 78 170 96T400 90V150H0z" fill="#2A4A3A" />
            <rect y="118" width="400" height="32" fill="#14221B" />
            <path d="M0 124H400" stroke="#0B140F" strokeWidth="2" />
            <path
              d="M0 128H400"
              stroke="#0B140F"
              strokeWidth="3"
              strokeDasharray="2 6"
            />
            <g className="idle-train">
              <use href="#train" x="0" y="97" width="108" height="27" />
            </g>
          </svg>
          <div className="shrine-scroll">
            <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
              <defs>
                <g id="lan-intro">
                  <circle cy="18" r="22" fill="#F6D28B" opacity=".28" className="glow" />
                  <rect x="-14" y="56" width="28" height="7" fill="#5E6F5C" />
                  <rect x="-5" y="30" width="10" height="26" fill="#6E7F6A" />
                  <rect x="-10" y="12" width="20" height="18" fill="#F6D28B" />
                  <path d="M-16 12L0 0l16 12z" fill="#5E6F5C" />
                </g>
              </defs>
              <path
                d="M-10 300V110L12 20 34 110V300zM30 300V150L50 60 70 150V300z"
                fill="#0F1F19"
              />
              <path
                d="M330 300V140L352 50 374 140V300zM366 300V100L388 10 410 100V300z"
                fill="#0F1F19"
              />
              <path d="M0 190Q100 150 200 170T400 160V300H0z" fill="#1E3A2F" />
              <path d="M136 152Q200 122 264 152l8 6H128z" fill="#14231B" />
              <rect x="146" y="158" width="108" height="34" fill="#2A3F33" />
              <rect
                x="178"
                y="164"
                width="44"
                height="28"
                fill="#F6D28B"
                opacity=".5"
                className="glow"
              />
              <path
                d="M152 158v34M248 158v34M176 158v34M224 158v34"
                stroke="#C4361D"
                strokeWidth="4"
              />
              <path d="M118 300L170 192H230L282 300z" fill="#8DA08A" opacity=".5" />
              <path
                d="M128 276H272M137 256H263M146 236H254M156 216H244"
                stroke="#3E5247"
                strokeWidth="2"
              />
              <path d="M0 300V272Q200 254 400 272V300z" fill="#14221B" />
              <rect x="148" y="170" width="9" height="130" fill="#C4361D" />
              <rect x="243" y="170" width="9" height="130" fill="#C4361D" />
              <rect x="158" y="190" width="84" height="8" fill="#C4361D" />
              <path
                d="M134 160Q200 146 266 160L266 172Q200 160 134 172z"
                fill="#C4361D"
              />
              <path
                d="M130 156Q200 142 270 156L270 160Q200 147 130 160z"
                fill="#16110E"
              />
              <use href="#lan-intro" x="92" y="226" />
              <use href="#lan-intro" x="308" y="226" />
            </svg>
          </div>
        </div>

        <div className={`bg-layer bg-morning${activeView === 1 ? ' active' : ''}`}>
          <div className="sun-morning" />
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
            <path
              d="M0 175Q70 138 155 162T310 148T400 166V300H0z"
              fill="#B5C9BE"
              opacity="0.65"
            />
            <path
              d="M0 198Q110 172 220 190T400 182V300H0z"
              fill="#8FA899"
              opacity="0.75"
            />
            <path d="M-10 128L135 152V162L-10 142z" fill="#465950" />
            <rect x="28" y="144" width="6" height="106" fill="#5D7067" />
            <rect x="98" y="154" width="6" height="96" fill="#5D7067" />
            <circle
              cx="64"
              cy="166"
              r="10"
              fill="#FAF6EA"
              stroke="#465950"
              strokeWidth="2"
            />
            <path
              d="M64 166v-5M64 166l4 2"
              stroke="#465950"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <rect
              x="18"
              y="184"
              width="46"
              height="18"
              rx="2"
              fill="#FAF6EA"
              stroke="#5D7067"
              strokeWidth="1.5"
            />
            <line
              x1="18"
              y1="195"
              x2="64"
              y2="195"
              stroke="#4F8A6B"
              strokeWidth="2.5"
            />
            <rect x="0" y="246" width="150" height="54" fill="#CFC8B8" />
            <line
              x1="0"
              y1="248"
              x2="150"
              y2="248"
              stroke="#D9A94E"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            <rect x="0" y="264" width="400" height="36" fill="#9AA39C" />
            <line x1="0" y1="272" x2="400" y2="272" stroke="#5D6862" strokeWidth="2" />
            <line
              x1="0"
              y1="282"
              x2="400"
              y2="282"
              stroke="#5D6862"
              strokeWidth="3"
              strokeDasharray="3 7"
            />
            <g className="idle-train" opacity="0.85">
              <use href="#train" x="0" y="245" width="108" height="27" />
            </g>
          </svg>
        </div>

        <div className={`bg-layer bg-night${activeView === 2 ? ' active' : ''}`}>
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
            <defs>
              <g id="lan-night">
                <circle cy="18" r="28" className="lantern-aura" />
                <rect x="-14" y="56" width="28" height="7" fill="#3D4D42" />
                <rect x="-5" y="30" width="10" height="26" fill="#4E5F52" />
                <rect x="-10" y="12" width="20" height="18" rx="2" className="lantern-core" />
                <path d="M-16 12L0 0l16 12z" fill="#3D4D42" />
              </g>
            </defs>
            <path
              d="M-10 300V110L12 20 34 110V300zM30 300V150L50 60 70 150V300z"
              fill="#091310"
            />
            <path
              d="M330 300V140L352 50 374 140V300zM366 300V100L388 10 410 100V300z"
              fill="#091310"
            />
            <path d="M0 190Q100 150 200 170T400 160V300H0z" fill="#162C24" />
            <path d="M136 152Q200 122 264 152l8 6H128z" fill="#0E1A14" />
            <rect x="146" y="158" width="108" height="34" fill="#1E3027" />
            <rect
              x="178"
              y="164"
              width="44"
              height="28"
              opacity="0.55"
              className="lantern-core"
            />
            <path
              d="M152 158v34M248 158v34M176 158v34M224 158v34"
              stroke="#C4361D"
              strokeWidth="4"
            />
            <path d="M118 300L170 192H230L282 300z" fill="#6D806B" opacity="0.4" />
            <path
              d="M128 276H272M137 256H263M146 236H254M156 216H244"
              stroke="#2D3E35"
              strokeWidth="2"
            />
            <path d="M0 300V272Q200 254 400 272V300z" fill="#0E1A14" />
            <rect x="148" y="170" width="9" height="130" fill="#C4361D" />
            <rect x="243" y="170" width="9" height="130" fill="#C4361D" />
            <rect x="158" y="190" width="84" height="8" fill="#C4361D" />
            <path
              d="M134 160Q200 146 266 160L266 172Q200 160 134 172z"
              fill="#C4361D"
            />
            <path
              d="M130 156Q200 142 270 156L270 160Q200 147 130 160z"
              fill="#120E0B"
            />
            <use href="#lan-night" x="88" y="222" />
            <use href="#lan-night" x="312" y="222" />
          </svg>
        </div>

        <div className={`bg-layer bg-noon${activeView === 3 ? ' active' : ''}`}>
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
            <path
              d="M0 190Q120 155 240 182T400 170V300H0z"
              fill="#C5D5C8"
              opacity="0.65"
            />
            <path d="M-10 142L108 176V300H-10z" fill="#DDD3BE" />
            <path d="M-10 136L114 172L110 180L-10 146z" fill="#5D6B63" />
            <rect x="16" y="174" width="38" height="18" fill="#7D7261" />
            <path
              d="M22 174v18M28 174v18M34 174v18M40 174v18M46 174v18"
              stroke="#DDD3BE"
              strokeWidth="2"
            />
            <rect x="14" y="210" width="56" height="58" fill="#9E8B70" opacity="0.6" />
            <path
              d="M22 210v58M30 210v58M38 210v58M46 210v58M54 210v58M62 210v58"
              stroke="#6E5D47"
              strokeWidth="1.5"
            />
            <path d="M410 148L294 180V300H410z" fill="#D6CCB6" />
            <path d="M410 142L288 176L292 184L410 152z" fill="#5D6B63" />
            <rect x="314" y="214" width="44" height="24" fill="#5F8270" opacity="0.8" />
            <path d="M328 214v24M344 214v24" stroke="#D6CCB6" strokeWidth="1.5" />
            <path d="M84 300L168 205H232L316 300z" fill="#CFC8B8" opacity="0.75" />
            <path
              d="M126 272H274M144 248H256M158 226H242"
              stroke="#ABA392"
              strokeWidth="1.5"
            />
            <circle cx="340" cy="110" r="64" fill="#9BB89E" opacity="0.38" />
            <circle cx="378" cy="136" r="52" fill="#7FA184" opacity="0.35" />
            <circle cx="48" cy="96" r="58" fill="#9BB89E" opacity="0.32" />
          </svg>
        </div>

        <div className={`bg-layer bg-sunset${activeView === 4 ? ' active' : ''}`}>
          <div className="sun-sunset" />
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
            <path
              d="M0 192Q85 152 180 180T340 162T400 176V300H0z"
              fill="#B67B5C"
              opacity="0.72"
            />
            <g fill="#6B473B" opacity="0.85">
              <rect x="314" y="106" width="4" height="92" />
              <path d="M296 124h40l-6 7h-28zM298 139h36l-5 7h-26zM300 154h32l-5 7h-22zM302 169h28l-4 7h-20zM304 184h24l-4 7h-16z" />
            </g>
            <path
              d="M0 224Q110 198 225 218T400 208V300H0z"
              fill="#7D5242"
              opacity="0.82"
            />
            <path d="M0 256Q180 242 400 254V300H0z" fill="#52362C" opacity="0.9" />
          </svg>
        </div>
      </div>
    </>
  );
};
