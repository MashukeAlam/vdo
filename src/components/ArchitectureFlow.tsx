import React from 'react';
import { ArchitectureFlowProps, AspectRatio } from '../types';
import { useBeats } from '../motion';
import { Headline } from './Headline';

export const ArchitectureFlow: React.FC<
  ArchitectureFlowProps & { aspectRatio: AspectRatio }
> = ({ title, steps, activeStepIndex, aspectRatio }) => {
  const isVertical = aspectRatio === '9:16';
  const beats = useBeats(steps.length);

  return (
    <div className="flex flex-col items-center">
      <Headline text={title} size={isVertical ? 80 : 72} maxWidth={isVertical ? 900 : 1500} />

      <div className={`flex w-full mt-12 gap-6 ${isVertical ? 'flex-col' : 'flex-row'}`}>
        {steps.map((step, idx) => {
          const isCurrent = idx === beats.current;
          const reached = idx <= beats.current;
          const isKey = idx === activeStepIndex;
          const pop = isCurrent ? beats.progress(idx) : 0;

          return (
            <div
              key={idx}
              className="flex-1 flex items-center gap-7 rounded-3xl border-[3px]"
              style={{
                padding: isVertical ? '26px 32px' : '28px',
                background: isCurrent ? 'var(--accent)' : 'rgba(15, 23, 42, 0.92)',
                borderColor:
                  isCurrent || (reached && isKey) ? 'var(--accent)' : 'rgba(148,163,184,0.25)',
                color: isCurrent ? '#080c14' : '#f8fafc',
                opacity: reached ? 1 : 0.35,
                transform: `scale(${1 + pop * 0.03})`,
              }}
            >
              <div
                className="font-black shrink-0 text-center"
                style={{ fontSize: isVertical ? 76 : 60, width: isVertical ? 64 : 48, lineHeight: 1 }}
              >
                {idx + 1}
              </div>
              <div className="text-left">
                <h3
                  className="font-extrabold"
                  style={{ fontSize: isVertical ? 46 : 34, lineHeight: 1.1 }}
                >
                  {step.title.replace(/^\d+\.\s*/, '')}
                </h3>
                {step.desc && (
                  <p
                    className="font-semibold mt-2"
                    style={{ fontSize: isVertical ? 32 : 24, lineHeight: 1.25, opacity: 0.85 }}
                  >
                    {step.desc}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
