import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

const REVEAL_WINDOW = 0.85; // leave the tail of the scene for the complete picture

/**
 * Spreads `count` beats across the scene so something changes on screen every
 * few seconds while the narration runs. Beat 0 is visible on the first frame.
 */
export const useBeats = (count: number) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const interval = (durationInFrames * REVEAL_WINDOW) / Math.max(count, 1);

  return {
    current: Math.min(count - 1, Math.floor(frame / interval)),
    /** 0 -> 1 as beat `index` lands. */
    progress: (index: number) =>
      index === 0
        ? 1
        : interpolate(frame, [index * interval, index * interval + 9], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.back(1.4)),
          }),
  };
};
