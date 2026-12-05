import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Scissors,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { LinkBlock, PLATFORM_SPECS, PlatformId, ProfileState } from '../types';
import {
  getEffectivePlatformBio,
  getInitials,
  smartTrimBio,
} from '../utils/profileUtils';

interface ProfileEditorProps {
  profile: ProfileState;
  onChange: (next: ProfileState) => void;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({
  profile,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [expandedPlatform, setExpandedPlatform] = useState<PlatformId | null>(
    null
  );
  const [copiedPlatform, setCopiedPlatform] = useState<PlatformId | null>(null);

  const updateField = <K extends keyof ProfileState>(
    key: K,
    value: ProfileState[K]
  ) => {
    onChange({ ...profile, [key]: value });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('avatarDataUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAutoTrim = (platformId: PlatformId, limit: number) => {
    const source = getEffectivePlatformBio(profile, platformId);
    const trimmed = smartTrimBio(source, limit);
    onChange({
      ...profile,
      platformBios: {
        ...profile.platformBios,
        [platformId]: trimmed,
      },
    });
  };

  const handleAutoTrimAll = () => {
    const nextOverrides: Partial<Record<PlatformId, string>> = {
      ...profile.platformBios,
    };
    for (const spec of PLATFORM_SPECS) {
      const current = getEffectivePlatformBio(profile, spec.id);
      if (current.length > spec.limit) {
        nextOverrides[spec.id] = smartTrimBio(current, spec.limit);
      }
    }
    onChange({ ...profile, platformBios: nextOverrides });
  };

  const handlePlatformBioChange = (platformId: PlatformId, value: string) => {
    onChange({
      ...profile,
      platformBios: {
        ...profile.platformBios,
        [platformId]: value,
      },
    });
  };

  const handleResetPlatformBio = (platformId: PlatformId) => {
    const next = { ...profile.platformBios };
    delete next[platformId];
    onChange({ ...profile, platformBios: next });
  };

  const handleCopyPlatformBio = async (platformId: PlatformId) => {
    const text = getEffectivePlatformBio(profile, platformId);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPlatform(platformId);
      setTimeout(() => setCopiedPlatform(null), 1600);
    } catch {
      // Clipboard blocked in non-HTTPS contexts; ignore silently
    }
  };

  const handleAddLink = () => {
    const nextLink: LinkBlock = {
      id: `link-${Date.now()}`,
      title: 'New Resource Link',
      url: 'https://',
      note: '',
      enabled: true,
    };
    updateField('links', [...profile.links, nextLink]);
  };

  const handleUpdateLink = (
    id: string,
    patch: Partial<LinkBlock>
  ) => {
    updateField(
      'links',
      profile.links.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      )
    );
  };

  const handleMoveLink = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= profile.links.length) return;
    const copy = [...profile.links];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    updateField('links', copy);
  };

  const handleDeleteLink = (id: string) => {
    updateField(
      'links',
      profile.links.filter((item) => item.id !== id)
    );
  };

  const anyOverLimit = PLATFORM_SPECS.some(
    (spec) => getEffectivePlatformBio(profile, spec.id).length > spec.limit
  );

  return (
    <div className="space-y-8">
      {/* Section 1: Profile Identity */}
      <section aria-labelledby="identity-heading" className="space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
          <div>
            <h2
              id="identity-heading"
              className="text-base font-semibold text-stone-900"
            >
              Profile Identity
            </h2>
            <p className="text-xs text-stone-500">
              Core identity synced across all 5 social previews and Notion export.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {profile.avatarDataUrl ? (
            <img
              src={profile.avatarDataUrl}
              alt={`${profile.displayName || 'Profile'} avatar`}
              className="h-16 w-16 shrink-0 rounded-xl border border-stone-200 object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-stone-100 text-lg font-semibold text-stone-700">
              {getInitials(profile.displayName)}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Avatar
            </button>
            {profile.avatarDataUrl && (
              <button
                type="button"
                onClick={() => updateField('avatarDataUrl', '')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-700">
              Display Name
            </span>
            <input
              type="text"
              value={profile.displayName}
              onChange={(e) => updateField('displayName', e.target.value)}
              placeholder="e.g. Maya Lin Studio"
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-700">Handle</span>
            <input
              type="text"
              value={profile.handle}
              onChange={(e) => updateField('handle', e.target.value)}
              placeholder="@yourhandle"
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-stone-700">
              Role or Tagline
            </span>
            <input
              type="text"
              value={profile.role}
              onChange={(e) => updateField('role', e.target.value)}
              placeholder="Creator, brand, or digital shop category"
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-700">
              Location
            </span>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="City, Country"
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-700">
              Primary Website
            </span>
            <input
              type="url"
              value={profile.website}
              onChange={(e) => updateField('website', e.target.value)}
              placeholder="https://ko-fi.com/yourshop"
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* Section 2: Master Bio & 5-Platform Bio Character Fit */}
      <section aria-labelledby="bio-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h2
              id="bio-heading"
              className="text-base font-semibold text-stone-900"
            >
              Master Bio &amp; 5-Platform Character Fit
            </h2>
            <p className="text-xs text-stone-500">
              Write once and auto-trim or customize per platform limit.
            </p>
          </div>
          {anyOverLimit && (
            <button
              type="button"
              onClick={handleAutoTrimAll}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-stone-800 whitespace-nowrap shrink-0"
            >
              <Scissors className="h-3.5 w-3.5" />
              Auto-Trim Overages
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-stone-700">Master Bio</span>
            <span className="font-mono tabular-nums text-stone-500">
              {profile.masterBio.length} chars
            </span>
          </div>
          <textarea
            rows={4}
            value={profile.masterBio}
            onChange={(e) => updateField('masterBio', e.target.value)}
            placeholder="Describe what you build, share, or offer..."
            className="w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
        </div>

        {/* 5-Platform Fit Rows */}
        <div className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {PLATFORM_SPECS.map((spec) => {
            const effective = getEffectivePlatformBio(profile, spec.id);
            const len = effective.length;
            const isOver = len > spec.limit;
            const isCustom = profile.platformBios[spec.id] !== undefined;
            const isExpanded = expandedPlatform === spec.id;
            const pct = Math.min(100, Math.round((len / spec.limit) * 100));

            return (
              <div key={spec.id} className="p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-stone-900">
                      {spec.name}
                    </span>
                    <span className="text-xs text-stone-400">·</span>
                    <span className="text-xs text-stone-500">
                      {spec.fieldLabel}
                    </span>
                    {isCustom && (
                      <>
                        <span className="text-xs text-stone-400">·</span>
                        <span className="text-xs font-medium text-stone-700">
                          Custom
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isOver
                          ? 'font-semibold text-red-700'
                          : 'text-stone-600'
                      }`}
                    >
                      {len}/{spec.limit}{' '}
                      {isOver ? `(Over by ${len - spec.limit})` : '(Fits)'}
                    </span>

                    {isOver && (
                      <button
                        type="button"
                        onClick={() => handleAutoTrim(spec.id, spec.limit)}
                        className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0"
                      >
                        <Scissors className="h-3 w-3" />
                        Auto-Trim
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopyPlatformBio(spec.id)}
                      aria-label={`Copy ${spec.name} bio`}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-600 transition-colors hover:text-stone-900 whitespace-nowrap shrink-0"
                    >
                      {copiedPlatform === spec.id ? (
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

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedPlatform(isExpanded ? null : spec.id)
                      }
                      className="rounded-md px-2 py-1 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 whitespace-nowrap shrink-0"
                    >
                      {isExpanded ? 'Done' : 'Edit'}
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className={`h-full transition-all duration-150 ${
                      isOver ? 'bg-red-600' : 'bg-stone-800'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {isExpanded && (
                  <div className="mt-3 space-y-2 border-t border-stone-100 pt-3">
                    <textarea
                      rows={3}
                      value={effective}
                      onChange={(e) =>
                        handlePlatformBioChange(spec.id, e.target.value)
                      }
                      className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs leading-relaxed text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-stone-500">
                        Editing {spec.name} bio independently
                      </span>
                      <div className="flex items-center gap-2">
                        {isOver && (
                          <button
                            type="button"
                            onClick={() => handleAutoTrim(spec.id, spec.limit)}
                            className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50"
                          >
                            <Scissors className="h-3 w-3" />
                            Trim to {spec.limit}
                          </button>
                        )}
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleResetPlatformBio(spec.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-600 hover:text-stone-900"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Sync with Master
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Link Blocks */}
      <section aria-labelledby="links-heading" className="space-y-4">
        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
          <div>
            <h2
              id="links-heading"
              className="text-base font-semibold text-stone-900"
            >
              Link Blocks
            </h2>
            <p className="text-xs text-stone-500">
              Reorder, toggle, or annotate links for your Notion bio page and Markdown export.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddLink}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-50 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Link
          </button>
        </div>

        {profile.links.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white p-6 text-center">
            <p className="text-sm font-medium text-stone-700">
              No link blocks yet
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Add your Ko-fi shop, portfolio, or Notion templates.
            </p>
            <button
              type="button"
              onClick={handleAddLink}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-stone-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Add First Link
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {profile.links.map((link, index) => (
              <div
                key={link.id}
                className={`rounded-xl border border-stone-200 bg-white p-3.5 transition-opacity ${
                  link.enabled ? 'opacity-100' : 'opacity-65'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-2.5">
                  <span className="font-mono text-xs tabular-nums text-stone-500">
                    Block {index + 1} · {link.enabled ? 'Visible' : 'Hidden'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveLink(index, -1)}
                      disabled={index === 0}
                      aria-label="Move link up"
                      className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveLink(index, 1)}
                      disabled={index === profile.links.length - 1}
                      aria-label="Move link down"
                      className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateLink(link.id, { enabled: !link.enabled })
                      }
                      aria-label={link.enabled ? 'Hide link' : 'Show link'}
                      className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                    >
                      {link.enabled ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLink(link.id)}
                      aria-label="Delete link"
                      className="rounded-md p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={link.title}
                    onChange={(e) =>
                      handleUpdateLink(link.id, { title: e.target.value })
                    }
                    placeholder="Link title"
                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) =>
                      handleUpdateLink(link.id, { url: e.target.value })
                    }
                    placeholder="https://..."
                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 font-mono text-xs text-stone-800 focus:border-stone-900 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={link.note}
                    onChange={(e) =>
                      handleUpdateLink(link.id, { note: e.target.value })
                    }
                    placeholder="Optional short description"
                    className="sm:col-span-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-700 focus:border-stone-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
