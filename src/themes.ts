import { ThemePalette } from './types';

export interface ThemeConfig {
  name: string;
  baseBg: string;
  gridColor: string;
  glowTop: string;
  glowBottom: string;
  accent: string;
  secondaryAccent: string;
  borderColor: string;
  progressGradient: string;
}

export const THEME_CONFIGS: Record<ThemePalette, ThemeConfig> = {
  'cloud-cyan': {
    name: 'Cloud Cyan',
    baseBg: '#080c14',
    gridColor: '#38bdf8',
    glowTop: '#06b6d4',
    glowBottom: '#6366f1',
    accent: '#06b6d4',
    secondaryAccent: '#38bdf8',
    borderColor: 'rgba(6, 182, 212, 0.25)',
    progressGradient: 'linear-gradient(90deg, #06b6d4 0%, #3b82f6 50%, #8b5cf6 100%)',
  },
  'cyberpunk-ai': {
    name: 'Cyberpunk AI',
    baseBg: '#0c0714',
    gridColor: '#f43f5e',
    glowTop: '#ec4899',
    glowBottom: '#8b5cf6',
    accent: '#ec4899',
    secondaryAccent: '#a855f7',
    borderColor: 'rgba(236, 72, 153, 0.25)',
    progressGradient: 'linear-gradient(90deg, #ec4899 0%, #a855f7 50%, #06b6d4 100%)',
  },
  'terminal-matrix': {
    name: 'Terminal Matrix',
    baseBg: '#05120c',
    gridColor: '#10b981',
    glowTop: '#10b981',
    glowBottom: '#06b6d4',
    accent: '#10b981',
    secondaryAccent: '#34d399',
    borderColor: 'rgba(16, 185, 129, 0.25)',
    progressGradient: 'linear-gradient(90deg, #10b981 0%, #14b8a6 50%, #06b6d4 100%)',
  },
  'incident-amber': {
    name: 'Incident Amber',
    baseBg: '#130a08',
    gridColor: '#f59e0b',
    glowTop: '#f43f5e',
    glowBottom: '#f59e0b',
    accent: '#f43f5e',
    secondaryAccent: '#fbbf24',
    borderColor: 'rgba(244, 63, 94, 0.25)',
    progressGradient: 'linear-gradient(90deg, #f43f5e 0%, #f97316 50%, #f59e0b 100%)',
  },
  'titanium-minimal': {
    name: 'Titanium Minimal',
    baseBg: '#0a0b0e',
    gridColor: '#94a3b8',
    glowTop: '#64748b',
    glowBottom: '#6366f1',
    accent: '#cbd5e1',
    secondaryAccent: '#818cf8',
    borderColor: 'rgba(148, 163, 184, 0.2)',
    progressGradient: 'linear-gradient(90deg, #94a3b8 0%, #818cf8 50%, #e2e8f0 100%)',
  },
  'dark-cyan': {
    name: 'Dark Cyan',
    baseBg: '#080c14',
    gridColor: '#38bdf8',
    glowTop: '#06b6d4',
    glowBottom: '#6366f1',
    accent: '#06b6d4',
    secondaryAccent: '#38bdf8',
    borderColor: 'rgba(6, 182, 212, 0.25)',
    progressGradient: 'linear-gradient(90deg, #06b6d4 0%, #3b82f6 50%, #8b5cf6 100%)',
  },
  cyberpunk: {
    name: 'Cyberpunk',
    baseBg: '#0c0714',
    gridColor: '#f43f5e',
    glowTop: '#ec4899',
    glowBottom: '#8b5cf6',
    accent: '#ec4899',
    secondaryAccent: '#a855f7',
    borderColor: 'rgba(236, 72, 153, 0.25)',
    progressGradient: 'linear-gradient(90deg, #ec4899 0%, #a855f7 50%, #06b6d4 100%)',
  },
  'minimal-dark': {
    name: 'Minimal Dark',
    baseBg: '#0a0b0e',
    gridColor: '#94a3b8',
    glowTop: '#64748b',
    glowBottom: '#6366f1',
    accent: '#cbd5e1',
    secondaryAccent: '#818cf8',
    borderColor: 'rgba(148, 163, 184, 0.2)',
    progressGradient: 'linear-gradient(90deg, #94a3b8 0%, #818cf8 50%, #e2e8f0 100%)',
  },
};

export function resolveTheme(
  explicitTheme?: ThemePalette,
  title: string = '',
  tags: string[] = []
): ThemeConfig {
  if (explicitTheme && THEME_CONFIGS[explicitTheme]) {
    return THEME_CONFIGS[explicitTheme];
  }

  const combined = `${title} ${tags.join(' ')}`.toLowerCase();

  // 1. Incident / Drift / Alert / Crash
  if (/(drift|cve|incident|crash|error|alert|security|vulnerability|ssh|outage|exploit)/i.test(combined)) {
    return THEME_CONFIGS['incident-amber'];
  }

  // 2. AI / LLM / Deep Learning / Neural / Jev / BitNet
  if (/(ai|llm|neural|gpt|claude|deepseek|jev|model|quant|bitnet|transformer|prompt)/i.test(combined)) {
    return THEME_CONFIGS['cyberpunk-ai'];
  }

  // 3. Database / SQL / SQLite / Rust / Linux / Low-level
  if (/(db|database|sql|sqlite|postgres|query|index|rust|linux|kernel|performance)/i.test(combined)) {
    return THEME_CONFIGS['terminal-matrix'];
  }

  // 4. Taste / Design / Minimal
  if (/(vibecoding|taste|design|craft|minimal|monoculture|ui|ux)/i.test(combined)) {
    return THEME_CONFIGS['titanium-minimal'];
  }

  // 5. Default: Cloud / Containers / DevOps / Infrastructure
  return THEME_CONFIGS['cloud-cyan'];
}
