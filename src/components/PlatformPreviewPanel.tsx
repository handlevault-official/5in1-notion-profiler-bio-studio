import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  MapPin,
} from 'lucide-react';
import {
  CrispNotionThemeV5,
  PLATFORM_SPECS,
  PlatformId,
  ProfileState,
} from '../types';
import {
  formatSafeUrl,
  getEffectivePlatformBio,
  getInitials,
  smartTrimBio,
} from '../utils/profileUtils';

interface PlatformPreviewPanelProps {
  profile: ProfileState;
  theme: CrispNotionThemeV5;
}

export const PlatformPreviewPanel: React.FC<PlatformPreviewPanelProps> = ({
  profile,
  theme,
}) => {
  const [selectedView, setSelectedView] = useState<'all' | 'notion' | PlatformId>(
    'all'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fontClass =
    theme.typography === 'serif'
      ? 'font-studio-serif'
      : theme.typography === 'mono'
        ? 'font-studio-mono'
        : 'font-studio-sans';

  const surfaceClass =
    theme.surface === 'pixel'
      ? 'surface-pixel'
      : theme.surface === '3d'
        ? 'surface-3d'
        : theme.surface === 'holo'
          ? 'surface-holo'
          : 'surface-notion';

  const bgAnimClass =
    theme.animatedBackground === 'grid'
      ? 'anim-bg-grid'
      : theme.animatedBackground === 'dots'
        ? 'anim-bg-dots'
        : theme.animatedBackground === 'gradient'
          ? 'anim-bg-gradient'
          : '';

  const enabledLinks = profile.links.filter((l) => l.enabled && l.title.trim());

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const renderNotionBioCard = () => (
    <div
      className={`relative overflow-hidden rounded-xl border border-stone-200 p-6 sm:p-8 ${fontClass}`}
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
    >
      {bgAnimClass && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${bgAnimClass}`}
        />
      )}
      {theme.animatedBackground === 'aurora' && (
        <div
          aria-hidden="true"
          className="anim-bg-aurora-orb pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full opacity-35 blur-3xl"
          style={{ backgroundColor: theme.colors.accent }}
        />
      )}

      <div
        className={`relative mx-auto max-w-md p-6 ${surfaceClass}`}
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          color: theme.colors.text,
        }}
      >
        <div className="flex items-start gap-4">
          {profile.avatarDataUrl ? (
            <img
              src={profile.avatarDataUrl}
              alt={`${profile.displayName || 'Profile'} avatar`}
              className="h-14 w-14 shrink-0 rounded-lg object-cover border"
              style={{ borderColor: theme.colors.border }}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg text-base font-bold"
              style={{
                backgroundColor: theme.colors.accent,
                color: theme.colors.accentText,
              }}
            >
              {getInitials(profile.displayName)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-bold tracking-tight">
              {profile.displayName || 'Untitled Creator'}
            </h3>
            <p
              className="truncate text-xs"
              style={{ color: theme.colors.mutedText }}
            >
              {profile.handle || '@handle'}
              {profile.role ? ` · ${profile.role}` : ''}
            </p>
            <div
              className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
              style={{ color: theme.colors.mutedText }}
            >
              {profile.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {profile.location}
                </span>
              )}
              {profile.website && (
                <span className="inline-flex items-center gap-1 truncate">
                  <Globe className="h-3 w-3" />
                  {profile.website.replace(/^https?:\/\//, '')}
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed">
          {profile.masterBio || 'Add a master bio on the left panel to preview.'}
        </p>

        <div className="mt-5 space-y-2.5">
          {enabledLinks.map((link) => (
            <a
              key={link.id}
              href={formatSafeUrl(link.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-transform duration-150 hover:-translate-y-0.5"
              style={{
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.background,
                color: theme.colors.text,
              }}
            >
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold">
                  {link.title}
                </div>
                {link.note && (
                  <div
                    className="truncate text-[11px]"
                    style={{ color: theme.colors.mutedText }}
                  >
                    {link.note}
                  </div>
                )}
              </div>
              <ExternalLink
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: theme.colors.accent }}
              />
            </a>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPlatformCard = (spec: (typeof PLATFORM_SPECS)[number]) => {
    const raw = getEffectivePlatformBio(profile, spec.id);
    const isOver = raw.length > spec.limit;
    const displayBio = isOver ? smartTrimBio(raw, spec.limit) : raw;

    return (
      <article
        key={spec.id}
        className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4"
      >
        <div>
          {/* Platform Card Header */}
          <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: spec.accentHex }}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-stone-900">
                {spec.name}
              </span>
              <span className="text-xs text-stone-400">·</span>
              <span className="text-xs text-stone-500">{spec.fieldLabel}</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`font-mono text-xs tabular-nums ${
                  isOver ? 'font-semibold text-amber-700' : 'text-stone-500'
                }`}
              >
                {raw.length}/{spec.limit}
              </span>
              <button
                type="button"
                onClick={() => handleCopyText(spec.id, displayBio)}
                className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap shrink-0"
              >
                {copiedId === spec.id ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Platform Mockup Body */}
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center gap-3">
              {profile.avatarDataUrl ? (
                <img
                  src={profile.avatarDataUrl}
                  alt={profile.displayName || spec.name}
                  className="h-10 w-10 shrink-0 rounded-full border border-stone-200 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: spec.accentHex }}
                >
                  {getInitials(profile.displayName)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-stone-900">
                  {profile.displayName || 'Untitled Creator'}
                </div>
                <div className="truncate text-xs text-stone-500">
                  {profile.handle || '@handle'}
                  {spec.id === 'linkedin' && profile.role
                    ? ` · ${profile.role}`
                    : ''}
                </div>
              </div>
              <span
                className="rounded-md px-2.5 py-1 text-xs font-medium text-white whitespace-nowrap shrink-0"
                style={{ backgroundColor: spec.accentHex }}
              >
                {spec.id === 'kofi'
                  ? 'Support'
                  : spec.id === 'linkedin'
                    ? 'Connect'
                    : 'Follow'}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-stone-800">
              {displayBio || 'No bio provided.'}
            </p>

            {isOver && (
              <p className="text-[11px] font-medium text-amber-700">
                Preview auto-fitted to {spec.limit} chars. Use Auto-Trim in the editor to save this trimmed copy.
              </p>
            )}
          </div>
        </div>

        {/* Footer link hint */}
        {profile.website && (
          <div className="mt-3 border-t border-stone-100 pt-2.5 text-[11px] font-medium text-stone-500 truncate">
            {profile.website.replace(/^https?:\/\//, '')}
          </div>
        )}
      </article>
    );
  };

  const visiblePlatforms =
    selectedView === 'all' || selectedView === 'notion'
      ? PLATFORM_SPECS
      : PLATFORM_SPECS.filter((p) => p.id === selectedView);

  return (
    <div className="space-y-6">
      {/* Sub-navigation filter */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-100/80 p-1">
        <button
          type="button"
          onClick={() => setSelectedView('all')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            selectedView === 'all'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          All 5 + Notion Card
        </button>
        <button
          type="button"
          onClick={() => setSelectedView('notion')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            selectedView === 'notion'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Notion Card Only
        </button>
        {PLATFORM_SPECS.map((spec) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => setSelectedView(spec.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedView === spec.id
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {spec.name}
          </button>
        ))}
      </div>

      {/* Notion Theme Card Preview */}
      {(selectedView === 'all' || selectedView === 'notion') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>
              Live Notion Theme Preview · {theme.name} ({theme.surface},{' '}
              {theme.typography})
            </span>
          </div>
          {renderNotionBioCard()}
        </div>
      )}

      {/* 5-Platform Preview Cards */}
      {selectedView !== 'notion' && (
        <div
          className={
            selectedView === 'all'
              ? 'grid grid-cols-1 gap-4 xl:grid-cols-2'
              : 'grid grid-cols-1 gap-4'
          }
        >
          {visiblePlatforms.map(renderPlatformCard)}
        </div>
      )}
    </div>
  );
};
