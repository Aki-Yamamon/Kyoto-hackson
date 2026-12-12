import React from 'react';
import { Mode } from '../types/travel';

interface Props {
  mode: Mode;
  savedCount: number;
  onSelect: (m: Mode) => void;
}

export const ModeBar: React.FC<Props> = ({ mode, savedCount, onSelect }) => (
  <nav className="modebar" aria-label="モード切り替え">
    <div className="seg">
      <button aria-current={mode === 'search' ? 'page' : undefined} onClick={() => onSelect('search')}>
        探す
      </button>
      <button aria-current={mode === 'travel' ? 'page' : undefined} onClick={() => onSelect('travel')}>
        旅
        {savedCount > 0 && <span className="seg-badge">{savedCount}</span>}
      </button>
    </div>
  </nav>
);
