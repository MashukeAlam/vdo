import React, { useRef } from 'react';
import katex from 'katex';
import { AspectRatio, MathVisualizerProps } from '../types';
import { useBeats } from '../motion';
import { useFit } from '../useFit';
import { Headline } from './Headline';

const toHtml = (tex: string, displayMode: boolean) =>
  katex.renderToString(tex, { displayMode, throwOnError: false });

export const MathVisualizer: React.FC<MathVisualizerProps & { aspectRatio: AspectRatio }> = ({
  title,
  formula,
  explanation,
  variables = [],
  aspectRatio,
}) => {
  const isVertical = aspectRatio === '9:16';
  const beats = useBeats(variables.length + 1);

  // Formulas cannot wrap, so scale them to the card width.
  const box = useRef<HTMLDivElement>(null);
  const tex = useRef<HTMLDivElement>(null);
  const fit = useFit(box, tex, 'offsetWidth');

  return (
    <div className="flex flex-col items-center">
      {title && (
        <Headline text={title} size={isVertical ? 88 : 76} maxWidth={isVertical ? 900 : 1500} />
      )}

      <div
        className="w-full rounded-3xl border-[3px] mt-12 text-center text-white"
        style={{ borderColor: 'var(--accent)', background: 'rgba(15, 23, 42, 0.92)', padding: '30px 36px' }}
      >
        <div ref={box} className="w-full flex justify-center">
          <div
            ref={tex}
            className="shrink-0 w-max"
            style={{ fontSize: 60, transform: `scale(${fit})` }}
            dangerouslySetInnerHTML={{ __html: toHtml(formula, true) }}
          />
        </div>
        {explanation && (
          <p className="font-bold" style={{ fontSize: 36, lineHeight: 1.25 }}>
            {explanation}
          </p>
        )}
      </div>

      <div className={`grid gap-5 w-full mt-8 ${isVertical ? 'grid-cols-1' : 'grid-cols-3'}`}>
        {variables.map((item, idx) => {
          const p = beats.progress(idx + 1);
          return (
            <div
              key={idx}
              className="flex items-center gap-7 rounded-3xl"
              style={{
                background: 'rgba(15, 23, 42, 0.92)',
                padding: '20px 30px',
                opacity: Math.min(p, 1),
                transform: `translateY(${(1 - p) * 50}px)`,
              }}
            >
              <div
                className="shrink-0"
                style={{ fontSize: 48, color: 'var(--accent)' }}
                dangerouslySetInnerHTML={{ __html: toHtml(item.symbol, false) }}
              />
              <div className="font-bold text-white" style={{ fontSize: 36, lineHeight: 1.2 }}>
                {item.meaning}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
