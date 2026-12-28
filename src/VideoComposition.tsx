import React from 'react';
import { Audio, Series, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ProjectData, SceneData, SceneType } from './types';
import { Background } from './components/Background';
import { ProgressBar } from './components/ProgressBar';
import { TitleCard } from './components/TitleCard';
import { CodeExplainer } from './components/CodeExplainer';
import { ArchitectureFlow } from './components/ArchitectureFlow';
import { MathVisualizer } from './components/MathVisualizer';
import { ComparisonCard } from './components/ComparisonCard';
import { SummaryList } from './components/SummaryList';
import { OutroCard } from './components/OutroCard';
import { TerminalSplit } from './components/TerminalSplit';
import { ClassifierCard } from './components/ClassifierCard';
import { ClusterGrid } from './components/ClusterGrid';
import { SafeArea } from './components/SafeArea';
import { SubtitleOverlay } from './components/SubtitleOverlay';
import { resolveTheme } from './themes';

// Scenes authored at desktop text sizes, enlarged to stay readable on a phone.
const SCENE_ZOOM: Partial<Record<SceneType, number>> = {
  TerminalSplit: 1.6,
  ClassifierCard: 1.6,
  ClusterGrid: 1.6,
};

const SceneMotionWrapper: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();

  // Subtle continuous camera drift / Ken Burns micro-zoom (1.0 -> 1.035)
  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.035], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      className="w-full h-full relative z-10"
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </div>
  );
};

export const VideoComposition: React.FC<{ project: ProjectData }> = ({ project }) => {
  const { scenes, aspectRatio } = project;

  // Resolve dynamic theme palette based on explicit theme, title, or tags
  const titleCardScene = scenes.find((s) => s.type === 'TitleCard');
  const tags: string[] = (titleCardScene?.props as any)?.tags || [];
  const themeConfig = resolveTheme(project.theme, project.title, tags);

  const renderSceneContent = (scene: SceneData) => {
    switch (scene.type) {
      case 'TitleCard':
        return <TitleCard {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'CodeExplainer':
        return <CodeExplainer {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'ArchitectureFlow':
        return <ArchitectureFlow {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'MathVisualizer':
        return <MathVisualizer {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'ComparisonCard':
        return <ComparisonCard {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'SummaryList':
        return <SummaryList {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'OutroCard':
        return <OutroCard {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'TerminalSplit':
        return <TerminalSplit {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'ClassifierCard':
        return <ClassifierCard {...(scene.props as any)} aspectRatio={aspectRatio} />;
      case 'ClusterGrid':
        return <ClusterGrid {...(scene.props as any)} aspectRatio={aspectRatio} />;
      default:
        return null;
    }
  };

  return (
    <div
      className="w-full h-full relative overflow-hidden font-sans select-none"
      style={{ backgroundColor: themeConfig.baseBg, '--accent': themeConfig.accent } as React.CSSProperties}
    >
      {/* 1. Dynamic Thematic Ambient Background */}
      <Background aspectRatio={aspectRatio} theme={themeConfig} />

      {/* 2. Top-edge Animated Retention Progress Bar */}
      <ProgressBar
        aspectRatio={aspectRatio}
        gradient={themeConfig.progressGradient}
        glowColor={themeConfig.accent}
        totalDurationFrames={project.totalDurationFrames}
      />

      {/* 3. Ambient Lo-Fi Background Music (Ducked) */}
      {project.bgm !== false && (
        <Audio
          src={staticFile(
            typeof project.bgm === 'string' ? project.bgm : 'audio/bgm_ambient.mp3'
          )}
          volume={0.06}
          loop
        />
      )}

      {/* 4. Sequential Scenes with Camera Motion & Subtitles */}
      <Series>
        {scenes.map((scene) => {
          const duration = scene.durationInFrames || 90;

          return (
            <Series.Sequence key={scene.id} durationInFrames={duration}>
              <SceneMotionWrapper durationInFrames={duration}>
                <SafeArea aspectRatio={aspectRatio} zoom={SCENE_ZOOM[scene.type]}>
                  {renderSceneContent(scene)}
                </SafeArea>
              </SceneMotionWrapper>

              <SubtitleOverlay words={scene.words} aspectRatio={aspectRatio} />

              {/* Scene Voiceover Audio */}
              {scene.audioFile && (
                <Audio src={staticFile(scene.audioFile)} />
              )}
            </Series.Sequence>
          );
        })}
      </Series>
    </div>
  );
};
