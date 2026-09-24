import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { WordTimestamp } from '../types';

interface SubtitleOverlayProps {
  words?: WordTimestamp[];
  aspectRatio: '9:16' | '16:9';
  narrationFallback?: string;
  accentColor?: string;
}

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  words,
  aspectRatio,
  narrationFallback,
  accentColor = '#f59e0b',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const isVertical = aspectRatio === '9:16';

  if (!words || words.length === 0) {
    if (!narrationFallback) return null;
    return (
      <div
        className={`absolute w-full px-8 flex justify-center text-center pointer-events-none z-30 ${
          isVertical ? 'bottom-28' : 'bottom-12'
        }`}
      >
        <div className="bg-slate-950/85 backdrop-blur-md px-6 py-3 rounded-2xl border border-slate-700/60 shadow-2xl">
          <p className="text-white text-xl md:text-2xl font-bold tracking-wide">
            {narrationFallback}
          </p>
        </div>
      </div>
    );
  }

  // Find active word index
  let activeIndex = -1;
  for (let i = 0; i < words.length; i++) {
    if (currentSec >= words[i].start && currentSec <= words[i].end + 0.12) {
      activeIndex = i;
      break;
    }
  }

  // Fast-paced 3-word chunks for vertical Shorts (max retention), 6-word for landscape
  const chunkSize = isVertical ? 3 : 6;
  const chunkIndex = activeIndex >= 0 ? Math.floor(activeIndex / chunkSize) : 0;
  const currentChunk = words.slice(chunkIndex * chunkSize, (chunkIndex + 1) * chunkSize);

  return (
    <div
      className={`absolute w-full px-6 flex justify-center text-center pointer-events-none z-30 ${
        isVertical ? 'bottom-28' : 'bottom-10'
      }`}
    >
      <div className="bg-black/75 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.8)] flex flex-wrap items-center justify-center gap-2 max-w-[92%]">
        {currentChunk.map((w, idx) => {
          const globalIdx = chunkIndex * chunkSize + idx;
          const isActive = globalIdx === activeIndex;
          const isPast = globalIdx < activeIndex;

          const wordStartFrame = Math.round(w.start * fps);
          const popSpring = spring({
            frame: frame - wordStartFrame,
            fps,
            config: { damping: 10, mass: 0.6, stiffness: 180 },
          });

          const activeScale = isActive
            ? interpolate(popSpring, [0, 1], [0.95, 1.14])
            : 1;

          // Detect metric or high-contrast keywords (numbers, %, GB, MB, ms)
          const isMetric = /^[0-9]+([.,][0-9]+)?(%|gb|mb|kb|ms|s)?$/i.test(w.word.replace(/[^0-9a-zA-Z%]/g, ''));

          return (
            <span
              key={globalIdx}
              className={`inline-block px-1.5 py-0.5 rounded-lg font-black tracking-wide ${
                isVertical ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'
              } ${
                isActive
                  ? isMetric
                    ? 'bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 shadow-lg shadow-emerald-500/50'
                    : 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950 shadow-lg shadow-yellow-500/40'
                  : isPast
                  ? 'text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]'
                  : 'text-slate-400/60'
              }`}
              style={{
                transform: `scale(${activeScale})`,
                transition: 'transform 0.08s ease-out',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
