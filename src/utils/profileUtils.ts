import {
  AnimatedBgMode,
  CrispNotionThemeV5,
  PLATFORM_SPECS,
  PlatformId,
  ProfileState,
  SurfaceStyle,
  TypographyMode,
} from '../types';

export function smartTrimBio(text: string, limit: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= limit) return normalized;
  if (limit <= 1) return normalized.slice(0, limit);

  const slice = normalized.slice(0, limit - 1);
  const lastSpace = slice.lastIndexOf(' ');
  if (lastSpace > Math.floor(limit * 0.55)) {
    return `${slice.slice(0, lastSpace).replace(/[.,;:!?-]+$/, '')}…`;
  }
  return `${slice.trimEnd()}…`;
}

export function getEffectivePlatformBio(
  profile: ProfileState,
  platformId: PlatformId
): string {
  const custom = profile.platformBios[platformId];
  return custom !== undefined ? custom : profile.masterBio;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatSafeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function generateNotionMarkdown(profile: ProfileState): string {
  const lines: string[] = [];
  lines.push(`# ${profile.displayName || 'Untitled Profile'}`);
  lines.push('');
  const meta: string[] = [];
  if (profile.handle) meta.push(`**Handle:** ${profile.handle}`);
  if (profile.role) meta.push(`**Role:** ${profile.role}`);
  if (profile.location) meta.push(`**Location:** ${profile.location}`);
  if (profile.website) meta.push(`**Website:** ${profile.website}`);
  if (meta.length > 0) {
    lines.push(meta.join(' · '));
    lines.push('');
  }

  lines.push('## Master Bio');
  lines.push('');
  lines.push(`> ${profile.masterBio || '_No bio set yet._'}`);
  lines.push('');

  lines.push('## 5-Platform Bio Fit');
  lines.push('');
  for (const spec of PLATFORM_SPECS) {
    const raw = getEffectivePlatformBio(profile, spec.id);
    const fitted = smartTrimBio(raw, spec.limit);
    lines.push(
      `- **${spec.name}** (${fitted.length}/${spec.limit} chars — ${spec.fieldLabel}): ${fitted}`
    );
  }
  lines.push('');

  const enabledLinks = profile.links.filter((l) => l.enabled && l.title.trim());
  lines.push('## Link Blocks');
  lines.push('');
  if (enabledLinks.length === 0) {
    lines.push('_No active link blocks._');
  } else {
    for (const link of enabledLinks) {
      const safeUrl = formatSafeUrl(link.url);
      const notePart = link.note.trim() ? ` — ${link.note.trim()}` : '';
      lines.push(`- [${link.title.trim()}](${safeUrl})${notePart}`);
    }
  }

  return lines.join('\n');
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const binary = atob(b64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export interface EncodedSharePayload {
  v: 1;
  profile: Omit<ProfileState, 'avatarDataUrl'>;
  theme: CrispNotionThemeV5;
}

export function encodeShareUrl(
  profile: ProfileState,
  theme: CrispNotionThemeV5
): string {
  const { avatarDataUrl: _omitted, ...compactProfile } = profile;
  const payload: EncodedSharePayload = {
    v: 1,
    profile: compactProfile,
    theme,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?p=${encoded}`;
}

export function decodeShareUrl(
  search: string
): { profile: Partial<ProfileState>; theme?: CrispNotionThemeV5 } | null {
  try {
    const params = new URLSearchParams(search);
    const token = params.get('p');
    if (!token) return null;
    const parsed = JSON.parse(fromBase64Url(token)) as Partial<EncodedSharePayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) return null;
    return {
      profile: parsed.profile,
      theme: isValidThemeObject(parsed.theme) ? parsed.theme : undefined,
    };
  } catch {
    return null;
  }
}

const VALID_TYPOGRAPHY: TypographyMode[] = ['sans', 'serif', 'mono'];
const VALID_SURFACES: SurfaceStyle[] = ['notion', 'pixel', '3d', 'holo'];
const VALID_BG: AnimatedBgMode[] = ['none', 'grid', 'dots', 'aurora', 'gradient'];

export function isValidThemeObject(obj: unknown): obj is CrispNotionThemeV5 {
  if (!obj || typeof obj !== 'object') return false;
  const t = obj as Record<string, unknown>;
  if (t.schema !== 'crisp_notion_theme_v5') return false;
  if (typeof t.name !== 'string' || !t.name.trim()) return false;
  if (!t.colors || typeof t.colors !== 'object') return false;
  const c = t.colors as Record<string, unknown>;
  const colorKeys = [
    'background',
    'surface',
    'text',
    'mutedText',
    'accent',
    'accentText',
    'border',
  ];
  for (const key of colorKeys) {
    if (typeof c[key] !== 'string' || !c[key]) return false;
  }
  return true;
}

export function normalizeThemeObject(raw: CrispNotionThemeV5): CrispNotionThemeV5 {
  return {
    schema: 'crisp_notion_theme_v5',
    id:
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `theme-${Date.now()}`,
    name: raw.name.trim(),
    typography: VALID_TYPOGRAPHY.includes(raw.typography)
      ? raw.typography
      : 'sans',
    surface: VALID_SURFACES.includes(raw.surface) ? raw.surface : 'notion',
    animatedBackground: VALID_BG.includes(raw.animatedBackground)
      ? raw.animatedBackground
      : 'none',
    colors: { ...raw.colors },
  };
}

export function parseThemePackJson(rawText: string): {
  themes: CrispNotionThemeV5[];
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(isValidThemeObject).map(normalizeThemeObject);
      if (valid.length === 0) {
        return {
          themes: [],
          error: 'No valid crisp_notion_theme_v5 entries found in JSON array.',
        };
      }
      return { themes: valid };
    }

    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      if (Array.isArray(obj.themes)) {
        const valid = obj.themes
          .filter(isValidThemeObject)
          .map(normalizeThemeObject);
        if (valid.length === 0) {
          return {
            themes: [],
            error: 'Theme pack "themes" array contained no valid crisp_notion_theme_v5 items.',
          };
        }
        return { themes: valid };
      }

      if (isValidThemeObject(parsed)) {
        return { themes: [normalizeThemeObject(parsed)] };
      }
    }

    return {
      themes: [],
      error: 'Invalid JSON schema. Expected schema: "crisp_notion_theme_v5".',
    };
  } catch (err) {
    return {
      themes: [],
      error: err instanceof Error ? err.message : 'Unable to parse JSON.',
    };
  }
}
