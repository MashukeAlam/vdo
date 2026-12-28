import React from 'react';
import { AspectRatio, SummaryListProps } from '../types';
import { useBeats } from '../motion';
import { Headline } from './Headline';

export const SummaryList: React.FC<SummaryListProps & { aspectRatio: AspectRatio }> = ({
  title,
  items,
  aspectRatio,
}) => {
  const isVertical = aspectRatio === '9:16';
  const beats = useBeats(items.length);

  return (
    <div className="flex flex-col items-center">
      <Headline text={title} size={isVertical ? 88 : 76} maxWidth={isVertical ? 900 : 1500} />

      <div className="w-full flex flex-col gap-6 mt-12">
        {items.map((item, idx) => {
          const p = beats.progress(idx);
          const isCurrent = idx === beats.current;
          return (
            <div
              key={idx}
              className="flex items-center gap-8 rounded-3xl"
              style={{
                padding: '28px 34px',
                background: 'rgba(15, 23, 42, 0.92)',
                border: `3px solid ${isCurrent ? 'var(--accent)' : 'rgba(148,163,184,0.25)'}`,
                opacity: Math.min(p, 1),
                transform: `translateY(${(1 - p) * 60}px)`,
              }}
            >
              <span
                className="font-black shrink-0 text-center"
                style={{ fontSize: 72, width: 56, lineHeight: 1, color: 'var(--accent)' }}
              >
                {idx + 1}
              </span>
              <p
                className="font-bold text-white"
                style={{ fontSize: isVertical ? 42 : 36, lineHeight: 1.2 }}
              >
                {item}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
