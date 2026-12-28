import React from 'react';

/** Picks the word worth colouring: the first with a digit, else the longest. */
const pickEmphasis = (words: string[]) => {
  const numeric = words.findIndex((w) => /\d/.test(w));
  if (numeric >= 0) return numeric;
  return words.reduce((best, w, i) => (w.length > words[best].length ? i : best), 0);
};

export const Headline: React.FC<{ text: string; size: number; maxWidth: number }> = ({
  text,
  size,
  maxWidth,
}) => {
  const words = text.split(/\s+/).filter(Boolean);
  const longest = Math.max(...words.map((w) => w.length), 1);
  const emphasis = pickEmphasis(words);

  return (
    <h1
      className="font-black text-center text-white"
      style={{
        // Inter Black averages ~0.66em per character; keep the longest word on one line.
        fontSize: Math.min(size, maxWidth / (longest * 0.66)),
        lineHeight: 1.05,
        letterSpacing: '-0.03em',
        textWrap: 'balance',
        textShadow: '0 6px 30px rgba(0,0,0,0.7)',
      }}
    >
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span
            className="whitespace-nowrap"
            style={i === emphasis ? { color: 'var(--accent)' } : undefined}
          >
            {w}
          </span>{' '}
        </React.Fragment>
      ))}
    </h1>
  );
};
