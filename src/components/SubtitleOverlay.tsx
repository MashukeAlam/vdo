import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AspectRatio, WordTimestamp } from '../types';

const CHAR_WIDTH = 0.68; // average advance of uppercase Inter Black, in em

/** Groups words into captions short enough to stay on a single line. */
const toCaptions = (words: WordTimestamp[], maxWords: number, maxChars: number) => {
  const captions: { start: number; words: WordTimestamp[] }[] = [];
  let chars = 0;
  words.forEach((w, i) => {
    const last = captions[captions.length - 1];
    if (last && last.words.length < maxWords && chars + 1 + w.word.length <= maxChars) {
      last.words.push(w);
      chars += 1 + w.word.length;
    } else {
      captions.push({ start: i, words: [w] });
      chars = w.word.length;
    }
  });
  return captions;
};

export const SubtitleOverlay: React.FC<{
  words?: WordTimestamp[];
  aspectRatio: AspectRatio;
}> = ({ words, aspectRatio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!words || words.length === 0) return null;

  const isVertical = aspectRatio === '9:16';
  const currentSec = frame / fps;

  // Last word that has started, so the final caption holds through scene padding.
  let activeIndex = 0;
  words.forEach((w, i) => {
    if (w.start <= currentSec) activeIndex = i;
  });

  const size = isVertical ? 78 : 56;
  const width = isVertical ? 900 : 1600;
  const captions = toCaptions(words, isVertical ? 3 : 6, Math.floor(width / (size * CHAR_WIDTH)));
  const { start: chunkStart, words: chunk } = captions.filter((c) => c.start <= activeIndex).pop()!;
  const chars = chunk.map((w) => w.word).join(' ').length;

  const pop = interpolate(frame - words[activeIndex].start * fps, [0, 4], [1.06, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      className="absolute inset-x-0 flex items-center whitespace-nowrap justify-center text-center font-black uppercase pointer-events-none z-30"
      style={{
        // Vertical offset clears the Shorts title/channel overlay.
        bottom: isVertical ? 440 : 70,
        columnGap: '0.4em',
        fontSize: Math.min(size, width / (chars * CHAR_WIDTH)),
        lineHeight: 1.15,
        letterSpacing: '-0.01em',
        WebkitTextStroke: '14px #000',
        paintOrder: 'stroke fill',
        textShadow: '0 8px 24px rgba(0,0,0,0.8)',
      }}
    >
      {chunk.map((w, i) => {
        const isActive = chunkStart + i === activeIndex;
        return (
          <span
            key={chunkStart + i}
            className="inline-block"
            style={{
              color: isActive ? '#fde047' : '#ffffff',
              transform: isActive ? `scale(${pop})` : undefined,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
