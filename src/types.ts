export type PlatformId = 'facebook' | 'instagram' | 'tiktok' | 'linkedin' | 'kofi';

export interface PlatformSpec {
  id: PlatformId;
  name: string;
  limit: number;
  fieldLabel: string;
  accentHex: string;
}

export const PLATFORM_SPECS: PlatformSpec[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    limit: 101,
    fieldLabel: 'Page Intro',
    accentHex: '#1877F2',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    limit: 150,
    fieldLabel: 'Profile Bio',
    accentHex: '#E1306C',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    limit: 80,
    fieldLabel: 'Short Bio',
    accentHex: '#111111',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    limit: 220,
    fieldLabel: 'Headline',
    accentHex: '#0A66C2',
  },
  {
    id: 'kofi',
    name: 'Ko-fi',
    limit: 250,
    fieldLabel: 'Creator About',
    accentHex: '#FF5E5B',
  },
];

export type TypographyMode = 'sans' | 'serif' | 'mono';
export type SurfaceStyle = 'notion' | 'pixel' | '3d' | 'holo';
export type AnimatedBgMode = 'none' | 'grid' | 'dots' | 'aurora' | 'gradient';

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  accent: string;
  accentText: string;
  border: string;
}

export interface CrispNotionThemeV5 {
  schema: 'crisp_notion_theme_v5';
  id: string;
  name: string;
  typography: TypographyMode;
  surface: SurfaceStyle;
  animatedBackground: AnimatedBgMode;
  colors: ThemeColors;
}

export interface LinkBlock {
  id: string;
  title: string;
  url: string;
  note: string;
  enabled: boolean;
}

export interface ProfileState {
  displayName: string;
  handle: string;
  role: string;
  location: string;
  website: string;
  avatarDataUrl: string;
  masterBio: string;
  platformBios: Partial<Record<PlatformId, string>>;
  links: LinkBlock[];
}

export type RightPanelTab = 'preview' | 'themes' | 'share';
