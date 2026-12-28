import React, { useRef } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { AspectRatio } from '../types';
import { useFit } from '../useFit';

/**
 * Regions kept clear of captions and of the Shorts player UI, which covers
 * roughly the bottom 400px and the right-hand edge of a 1080x1920 frame.
 */
const INSETS = {
  '9:16': { top: 130, bottom: 640, left: 80, right: 80 },
  '16:9': { top: 60, bottom: 190, left: 160, right: 160 },
};

/** Places a scene in the safe region and shrinks it if its content is too tall. */
export const SafeArea: React.FC<{
  aspectRatio: AspectRatio;
  zoom?: number;
  children: React.ReactNode;
}> = ({ aspectRatio, zoom = 1, children }) => {
  const frame = useCurrentFrame();
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const fit = useFit(outer, inner, 'offsetHeight');

  // Opaque from frame 0: a fade-in would open the Short on a near-black frame.
  const punch = interpolate(frame, [0, 10], [1.07, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      ref={outer}
      className="absolute flex items-center justify-center"
      style={INSETS[aspectRatio]}
    >
      <div
        ref={inner}
        className="w-full shrink-0"
        style={{ transform: `scale(${fit * punch})` }}
      >
        <div style={{ zoom }}>{children}</div>
      </div>
    </div>
  );
};
