import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { ThemeConfig, THEME_CONFIGS } from '../themes';

interface BackgroundProps {
  aspectRatio: '9:16' | '16:9';
  theme?: ThemeConfig;
}

export const Background: React.FC<BackgroundProps> = ({
  aspectRatio,
  theme = THEME_CONFIGS['cloud-cyan'],
}) => {
  const frame = useCurrentFrame();

  // Subtle floating ambient motion
  const glowY = interpolate(frame, [0, 300], [0, 40], {
    extrapolateRight: 'wrap',
  });
  const glowX = interpolate(frame, [0, 300], [0, -30], {
    extrapolateRight: 'wrap',
  });

  return (
    <div
      className="absolute inset-0 w-full h-full overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: theme.baseBg }}
    >
      {/* Dynamic Background Grid */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: `
            linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px),
            linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)
          `,
          backgroundSize: aspectRatio === '9:16' ? '40px 40px' : '60px 60px',
        }}
      />

      {/* Top-Right Thematic Radial Glow */}
      <div
        className="absolute w-[650px] h-[650px] rounded-full blur-[140px] pointer-events-none opacity-25"
        style={{
          background: `radial-gradient(circle, ${theme.glowTop} 0%, rgba(0, 0, 0, 0) 70%)`,
          top: `-100px`,
          right: `-100px`,
          transform: `translate(${glowX}px, ${glowY}px)`,
        }}
      />

      {/* Bottom-Left Thematic Radial Glow */}
      <div
        className="absolute w-[650px] h-[650px] rounded-full blur-[150px] pointer-events-none opacity-25"
        style={{
          background: `radial-gradient(circle, ${theme.glowBottom} 0%, rgba(0, 0, 0, 0) 70%)`,
          bottom: `-100px`,
          left: `-100px`,
          transform: `translate(${-glowX}px, ${-glowY}px)`,
        }}
      />

      {/* Subtle vignette border matching theme */}
      <div
        className="absolute inset-0 pointer-events-none border"
        style={{ borderColor: theme.borderColor }}
      />
    </div>
  );
};
