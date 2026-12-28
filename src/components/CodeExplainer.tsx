import React, { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import { AspectRatio, CodeExplainerProps } from '../types';
import { createHighlighter, Highlighter } from 'shiki';
import { useBeats } from '../motion';

const THEME = 'github-dark-default';
let cachedHighlighter: Highlighter | null = null;

export const CodeExplainer: React.FC<CodeExplainerProps & { aspectRatio: AspectRatio }> = ({
  code,
  language = 'python',
  filename = 'main.py',
  highlightLines = [],
  lineNotes = [],
  aspectRatio,
}) => {
  const [highlighter, setHighlighter] = useState<Highlighter | null>(cachedHighlighter);
  const [handle] = useState(() => (cachedHighlighter ? null : delayRender('Shiki highlighter loading')));

  useEffect(() => {
    if (handle === null) return;

    createHighlighter({
      themes: [THEME],
      langs: [
        'python', 'javascript', 'typescript', 'jsx', 'tsx', 'json', 'bash', 'c', 'cpp', 'rust',
        'sql', 'css', 'dockerfile', 'yaml', 'go',
      ],
    })
      .then((h) => {
        cachedHighlighter = h;
        setHighlighter(h);
      })
      .catch((err) => console.error('Highlighter error:', err))
      .finally(() => continueRender(handle));
  }, [handle]);

  const isVertical = aspectRatio === '9:16';
  const lines = code.trim().split('\n');
  const notes = [...lineNotes].sort((a, b) => a.line - b.line);
  // Beat 0 shows the code alone, then each note lands in turn.
  const beats = useBeats(notes.length + 1);

  // As large as the longest line allows; past the minimum, lines wrap instead.
  const longest = Math.max(...lines.map((l) => l.length), 1);
  const fontSize = Math.max(28, Math.min(40, (isVertical ? 830 : 1480) / (longest * 0.6)));

  const renderLine = (line: string) => {
    if (!highlighter || !highlighter.getLoadedLanguages().includes(language)) return line;
    const { tokens } = highlighter.codeToTokens(line, { lang: language as any, theme: THEME });
    return tokens[0]?.map((t, i) => (
      <span key={i} style={{ color: t.color }}>
        {t.content}
      </span>
    ));
  };

  return (
    <div
      className="w-full rounded-3xl overflow-hidden border-[3px]"
      style={{ background: '#0d1117', borderColor: 'var(--accent)' }}
    >
      <div
        className="font-black"
        style={{
          background: 'var(--accent)',
          color: '#080c14',
          fontSize: isVertical ? 42 : 34,
          padding: '18px 32px',
        }}
      >
        {filename}
      </div>

      <div className="font-code font-semibold" style={{ fontSize, lineHeight: 1.45, padding: '24px 0' }}>
        {lines.map((line, idx) => {
          const lineNum = idx + 1;
          const isHighlighted = highlightLines.includes(lineNum);
          const noteIdx = notes.findIndex((n) => n.line === lineNum);
          const p = noteIdx >= 0 ? beats.progress(noteIdx + 1) : 0;

          return (
            <div
              key={idx}
              style={{
                padding: '2px 28px',
                borderLeft: `8px solid ${isHighlighted ? 'var(--accent)' : 'transparent'}`,
                background: isHighlighted ? 'rgba(255,255,255,0.09)' : undefined,
              }}
            >
              <div className="text-slate-200" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', minHeight: '1.45em' }}>
                {renderLine(line)}
              </div>
              {noteIdx >= 0 && (
                <div
                  className="font-sans font-extrabold inline-block rounded-xl"
                  style={{
                    background: '#fde047',
                    color: '#080c14',
                    fontSize: isVertical ? 34 : 28,
                    lineHeight: 1.2,
                    padding: '8px 18px',
                    margin: '4px 0 10px',
                    opacity: Math.min(p, 1),
                    transform: `translateX(${(1 - p) * -40}px)`,
                  }}
                >
                  {notes[noteIdx].note}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
