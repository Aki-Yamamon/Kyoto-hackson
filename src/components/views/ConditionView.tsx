import React from 'react';
import {
  ALL_TAGS,
  BUDGET_OPTIONS,
  MAX_SPOTS_BY_TIME,
  TIME_OPTIONS,
} from '../../data/spots';
import { TagName } from '../../types/travel';
import { formatYen } from '../../utils/route';

const START_TIMES = ['08:30', '09:30', '11:00', '13:30'];

interface Props {
  budget: number;
  timeIndex: number;
  startTime: string;
  tags: TagName[];
  matchedCount: number;
  onChangeBudget: (b: number) => void;
  onChangeTime: (t: number) => void;
  onChangeStartTime: (st: string) => void;
  onToggleTag: (tag: TagName) => void;
  onBack: () => void;
  onNext: () => void;
}

export const ConditionView: React.FC<Props> = ({
  budget,
  timeIndex,
  startTime,
  tags,
  matchedCount,
  onChangeBudget,
  onChangeTime,
  onChangeStartTime,
  onToggleTag,
  onBack,
  onNext,
}) => {
  return (
    <>
      <div className="main">
        <button className="btn-back" onClick={onBack}>
          ← 鳥居へもどる
        </button>

        <header className="page-head">
          <h1>旅の条件を選ぶ</h1>
          <p>
            朝の澄んだ空気のなか、予算・時間・気分からあなたのお守りを仕立てます。
          </p>
        </header>

        <section className="plate">
          <span className="plate-label" id="lbl-bud">
            予算の目安（1か所あたり）
          </span>
          <div className="row" role="group" aria-labelledby="lbl-bud">
            {BUDGET_OPTIONS.map((b) => (
              <button
                key={b}
                className="chip"
                aria-pressed={budget === b}
                onClick={() => onChangeBudget(b)}
              >
                {formatYen(b)}まで
              </button>
            ))}
          </div>
        </section>

        <section className="plate">
          <span className="plate-label" id="lbl-tm">
            所要時間と巡る数
          </span>
          <div className="row" role="group" aria-labelledby="lbl-tm">
            {TIME_OPTIONS.map((label, idx) => (
              <button
                key={label}
                className="chip"
                aria-pressed={timeIndex === idx}
                onClick={() => onChangeTime(idx)}
              >
                {label}（最大{MAX_SPOTS_BY_TIME[idx]}か所）
              </button>
            ))}
          </div>
        </section>

        <section className="plate">
          <span className="plate-label" id="lbl-st">
            京都駅の出発時刻
          </span>
          <div className="row" role="group" aria-labelledby="lbl-st">
            {START_TIMES.map((st) => (
              <button
                key={st}
                className="chip"
                aria-pressed={startTime === st}
                onClick={() => onChangeStartTime(st)}
              >
                {st} 発
              </button>
            ))}
          </div>
        </section>

        <section className="plate">
          <span className="plate-label" id="lbl-tag">
            今日の気分・テーマ
          </span>
          <div className="row" role="group" aria-labelledby="lbl-tag">
            {ALL_TAGS.map((tag) => (
              <button
                key={tag}
                className="chip"
                aria-pressed={tags.includes(tag)}
                onClick={() => onToggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>

        <div className="cnt" aria-live="polite">
          条件に合う穴場 <b>{matchedCount}</b> か所
        </div>
      </div>

      <div className="fab-wrap">
        <button className="fab-btn" onClick={onNext}>
          この条件でお守りを授かる
        </button>
      </div>
    </>
  );
};
