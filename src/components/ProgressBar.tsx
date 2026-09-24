import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

interface ProgressBarProps {
  aspectRatio: '9:16' | '16:9';
  gradient: string;
  glowColor?: string;
  totalDurationFrames?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  aspectRatio,
  gradient,
  glowColor = '#38bdf8',
  totalDurationFrames,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const total = totalDurationFrames || durationInFrames;
  const progressPercent = interpolate(frame, [0, total], [0, 100], {
    extrapolateRight: 'clamp',
  });

  const isVertical = aspectRatio === '9:16';
  const barHeight = isVertical ? '5px' : '4px';

  return (
    <div
      className="absolute top-0 left-0 right-0 w-full z-50 pointer-events-none"
      style={{ height: barHeight }}
    >
      {/* Track Background */}
      <div className="w-full h-full bg-black/40 backdrop-blur-sm">
        {/* Animated Filled Gradient */}
        <div
          className="h-full relative rounded-r-full transition-all"
          style={{
            width: `${progressPercent}%`,
            background: gradient,
            boxShadow: `0 0 12px ${glowColor}aa`,
          }}
        >
          {/* Glowing head / leading indicator */}
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
            style={{
              backgroundColor: '#ffffff',
              boxShadow: `0 0 8px #ffffff, 0 0 16px ${glowColor}`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
