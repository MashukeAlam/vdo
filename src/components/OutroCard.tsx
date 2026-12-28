import React from 'react';
import { AspectRatio, OutroCardProps } from '../types';
import { AtSign, Bell, ThumbsUp } from 'lucide-react';
import { useBeats } from '../motion';
import { Headline } from './Headline';

export const OutroCard: React.FC<OutroCardProps & { aspectRatio: AspectRatio }> = ({
  title = 'Thanks for Watching!',
  subtitle,
  twitterHandle = '@mashukjim',
  youtubePrompt = 'Like & Subscribe',
  aspectRatio,
}) => {
  const isVertical = aspectRatio === '9:16';
  const beats = useBeats(3);

  const rows = [
    { icon: ThumbsUp, text: youtubePrompt, background: '#dc2626', beat: 0 },
    { icon: AtSign, text: `X: ${twitterHandle}`, background: '#1e293b', beat: 1 },
  ];

  return (
    <div className="flex flex-col items-center text-center">
      <Headline text={title} size={isVertical ? 112 : 104} maxWidth={isVertical ? 900 : 1500} />
      {subtitle && (
        <p
          className="font-semibold text-slate-200 mt-8"
          style={{ fontSize: isVertical ? 42 : 38, lineHeight: 1.25, textWrap: 'balance' }}
        >
          {subtitle}
        </p>
      )}

      <div className="w-full flex flex-col gap-7 mt-14" style={{ maxWidth: 900 }}>
        {rows.map(({ icon: Icon, text, background, beat }) => {
          const p = beats.progress(beat);
          return (
            <div
              key={text}
              className="flex items-center justify-center gap-7 rounded-3xl font-black text-white"
              style={{
                background,
                padding: '36px 30px',
                fontSize: 60,
                lineHeight: 1.1,
                opacity: Math.min(p, 1),
                transform: `scale(${0.8 + p * 0.2})`,
              }}
            >
              <Icon size={64} strokeWidth={2.5} />
              <span>{text}</span>
              {beat === 0 && <Bell size={64} strokeWidth={2.5} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
