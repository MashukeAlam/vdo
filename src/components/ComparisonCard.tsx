import React from 'react';
import { AspectRatio, ComparisonCardProps } from '../types';
import { useBeats } from '../motion';
import { Headline } from './Headline';

export const ComparisonCard: React.FC<
  ComparisonCardProps & { aspectRatio: AspectRatio }
> = ({ title, leftTitle, leftPoints, rightTitle, rightPoints, aspectRatio }) => {
  const isVertical = aspectRatio === '9:16';
  // One beat per point, left side first, so the right side arrives as the reveal.
  const beats = useBeats(leftPoints.length + rightPoints.length);
  const rightStart = leftPoints.length;
  const onRight = beats.current >= rightStart;

  const renderSide = (
    heading: string,
    points: string[],
    firstBeat: number,
    focused: boolean,
    color: string
  ) => (
    <div
      className="flex-1 rounded-3xl border-[3px] overflow-hidden"
      style={{
        borderColor: focused ? color : 'rgba(148,163,184,0.25)',
        background: 'rgba(15, 23, 42, 0.92)',
        opacity: focused ? 1 : 0.55,
      }}
    >
      <h3
        className="font-black"
        style={{
          fontSize: isVertical ? 48 : 42,
          lineHeight: 1.1,
          padding: '20px 32px',
          background: focused ? color : 'rgba(148,163,184,0.2)',
          color: focused ? '#080c14' : '#f8fafc',
        }}
      >
        {heading}
      </h3>
      <ul className="flex flex-col gap-4" style={{ padding: '26px 32px' }}>
        {points.map((point, idx) => {
          const p = beats.progress(firstBeat + idx);
          return (
            <li
              key={idx}
              className="flex items-start gap-5 font-bold text-white"
              style={{
                fontSize: isVertical ? 38 : 32,
                lineHeight: 1.2,
                opacity: Math.min(p, 1),
                transform: `translateX(${(1 - p) * -50}px)`,
              }}
            >
              <span
                className="shrink-0 rounded-full"
                style={{ width: 16, height: 16, marginTop: '0.36em', background: color }}
              />
              <span>{point}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="flex flex-col items-center">
      <Headline text={title} size={isVertical ? 80 : 72} maxWidth={isVertical ? 900 : 1500} />
      <div className={`flex w-full mt-12 gap-8 ${isVertical ? 'flex-col' : 'flex-row'}`}>
        {renderSide(leftTitle, leftPoints, 0, !onRight, '#e2e8f0')}
        {renderSide(rightTitle, rightPoints, rightStart, onRight, 'var(--accent)')}
      </div>
    </div>
  );
};
