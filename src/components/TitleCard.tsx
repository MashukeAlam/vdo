import React from 'react';
import { AspectRatio, TitleCardProps } from '../types';
import { useBeats } from '../motion';
import { Headline } from './Headline';

export const TitleCard: React.FC<TitleCardProps & { aspectRatio: AspectRatio }> = ({
  title,
  subtitle,
  badge,
  aspectRatio,
}) => {
  const isVertical = aspectRatio === '9:16';
  const reveal = useBeats(3).progress(1);

  return (
    <div className="flex flex-col items-center text-center">
      {badge && (
        <div
          className="font-extrabold uppercase rounded-xl mb-10"
          style={{
            fontSize: isVertical ? 34 : 30,
            padding: '12px 28px',
            background: 'var(--accent)',
            color: '#080c14',
          }}
        >
          {badge}
        </div>
      )}

      <Headline
        text={title}
        size={isVertical ? 148 : 140}
        maxWidth={isVertical ? 900 : 1500}
      />

      {/* Second beat: the payoff line lands once the title has been read */}
      {subtitle && (
        <p
          className="font-bold mt-12 text-slate-100"
          style={{
            fontSize: isVertical ? 52 : 46,
            lineHeight: 1.25,
            textWrap: 'balance',
            opacity: Math.min(reveal, 1),
            transform: `translateY(${(1 - reveal) * 50}px)`,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
