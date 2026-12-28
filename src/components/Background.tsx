import React from 'react';
import { useCurrentFrame } from 'remotion';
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

  const glowY = Math.sin(frame / 50) * 90;
  const glowX = Math.cos(frame / 65) * 90;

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
        className="absolute w-[1300px] h-[1300px] rounded-full pointer-events-none opacity-40"
        style={{
          background: `radial-gradient(circle, ${theme.glowTop} 0%, rgba(0, 0, 0, 0) 70%)`,
          top: `-350px`,
          right: `-350px`,
          transform: `translate(${glowX}px, ${glowY}px)`,
        }}
      />

      {/* Bottom-Left Thematic Radial Glow */}
      <div
        className="absolute w-[1300px] h-[1300px] rounded-full pointer-events-none opacity-40"
        style={{
          background: `radial-gradient(circle, ${theme.glowBottom} 0%, rgba(0, 0, 0, 0) 70%)`,
          bottom: `-350px`,
          left: `-350px`,
          transform: `translate(${-glowX}px, ${-glowY}px)`,
        }}
      />
    </div>
  );
};
