import React, { useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AnimatedBgMode,
  CrispNotionThemeV5,
  SurfaceStyle,
  ThemeColors,
  TypographyMode,
} from '../types';
import { BUILT_IN_THEMES } from '../data/presets';
import { parseThemePackJson } from '../utils/profileUtils';

interface ThemeStudioPanelProps {
  theme: CrispNotionThemeV5;
  savedThemes: CrispNotionThemeV5[];
  onChangeTheme: (next: CrispNotionThemeV5) => void;
  onSaveThemeToLibrary: (themeToSave: CrispNotionThemeV5) => void;
  onDeleteSavedTheme: (id: string) => void;
}

const TYPOGRAPHY_OPTIONS: { id: TypographyMode; label: string }[] = [
  { id: 'sans', label: 'Sans' },
  { id: 'serif', label: 'Serif' },
  { id: 'mono', label: 'Mono' },
];

const SURFACE_OPTIONS: { id: SurfaceStyle; label: string }[] = [
  { id: 'notion', label: 'Notion' },
  { id: 'pixel', label: 'Pixel' },
  { id: '3d', label: '3D' },
  { id: 'holo', label: 'Holo' },
];

const ANIMATED_BG_OPTIONS: { id: AnimatedBgMode; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'grid', label: 'Grid' },
  { id: 'dots', label: 'Dots' },
  { id: 'aurora', label: 'Aurora' },
  { id: 'gradient', label: 'Gradient' },
];

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'background', label: 'Canvas Background' },
  { key: 'surface', label: 'Card Surface' },
  { key: 'text', label: 'Primary Text' },
  { key: 'mutedText', label: 'Muted Text' },
  { key: 'accent', label: 'Accent Color' },
  { key: 'accentText', label: 'Accent Text' },
  { key: 'border', label: 'Border Line' },
];

export const ThemeStudioPanel: React.FC<ThemeStudioPanelProps> = ({
  theme,
  savedThemes,
  onChangeTheme,
  onSaveThemeToLibrary,
  onDeleteSavedTheme,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  const updateColor = (key: keyof ThemeColors, value: string) => {
    onChangeTheme({
      ...theme,
      colors: {
        ...theme.colors,
        [key]: value,
      },
    });
  };

  const handleSaveCurrent = () => {
    const cleanName = theme.name.trim() || 'Custom Notion Theme';
    const entry: CrispNotionThemeV5 = {
      ...theme,
      id: `custom-${Date.now()}`,
      name: cleanName,
    };
    onSaveThemeToLibrary(entry);
    setImportStatus({
      type: 'success',
      message: `Saved "${cleanName}" to browser theme library.`,
    });
  };

  const handleImportText = (rawText: string) => {
    const result = parseThemePackJson(rawText);
    if (result.error || result.themes.length === 0) {
      setImportStatus({
        type: 'error',
        message: result.error ?? 'Could not import theme JSON.',
      });
      return;
    }

    onChangeTheme(result.themes[0]);
    for (const item of result.themes) {
      onSaveThemeToLibrary(item);
    }
    setPasteText('');
    setImportStatus({
      type: 'success',
      message: `Loaded ${result.themes.length} crisp_notion_theme_v5 preset${
        result.themes.length > 1 ? 's' : ''
      } and applied "${result.themes[0].name}".`,
    });
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleImportText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportJson = () => {
    const jsonString = JSON.stringify(theme, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (theme.name || 'notion-theme')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.download = `${slug}.crisp_notion_theme_v5.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(theme, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-8">
      {/* Presets & Saved Library */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Built-in &amp; Saved Theme Packs
            </h3>
            <p className="text-xs text-stone-500">
              One-click presets or themes saved locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveCurrent}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-stone-800 whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Save Current
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {BUILT_IN_THEMES.map((preset) => {
            const active = theme.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeTheme(preset)}
                className={`flex items-center justify-between rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-stone-900 bg-stone-50'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-stone-900">
                    {preset.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-500">
                    {preset.surface} · {preset.typography} · {preset.animatedBackground}
                  </div>
                </div>
                <div className="ml-3 flex shrink-0 items-center gap-1">
                  <span
                    className="h-4 w-4 rounded-full border border-stone-300"
                    style={{ backgroundColor: preset.colors.background }}
                  />
                  <span
                    className="h-4 w-4 rounded-full border border-stone-300"
                    style={{ backgroundColor: preset.colors.accent }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {savedThemes.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="text-xs font-medium text-stone-700">
              Your Saved Browser Library ({savedThemes.length})
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {savedThemes.map((item) => {
                const active = theme.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between rounded-xl border p-3 ${
                      active
                        ? 'border-stone-900 bg-stone-50'
                        : 'border-stone-200 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onChangeTheme(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-semibold text-stone-900">
                        {item.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-stone-500">
                        {item.surface} · {item.typography}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedTheme(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="ml-2 rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Theme Customizer */}
      <section className="space-y-5">
        <div className="border-b border-stone-200 pb-3">
          <h3 className="text-base font-semibold text-stone-900">
            Notion-Style Theme Engine
          </h3>
          <p className="text-xs text-stone-500">
            Customize typography, UI surface geometry, animated canvas, and palette.
          </p>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-700">Theme Name</span>
          <input
            type="text"
            value={theme.name}
            onChange={(e) => onChangeTheme({ ...theme, name: e.target.value })}
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-stone-700">
              Typography
            </span>
            <div className="flex rounded-lg border border-stone-200 bg-stone-100 p-1">
              {TYPOGRAPHY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTheme({ ...theme, typography: opt.id })}
                  className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                    theme.typography === opt.id
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-stone-700">
              UI Surface
            </span>
            <div className="flex rounded-lg border border-stone-200 bg-stone-100 p-1">
              {SURFACE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTheme({ ...theme, surface: opt.id })}
                  className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                    theme.surface === opt.id
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-stone-700">
            Animated Background
          </span>
          <div className="flex flex-wrap rounded-lg border border-stone-200 bg-stone-100 p-1">
            {ANIMATED_BG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeTheme({ ...theme, animatedBackground: opt.id })
                }
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  theme.animatedBackground === opt.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {COLOR_FIELDS.map((field) => {
            const val = theme.colors[field.key];
            const hexSafe = /^#[0-9a-fA-F]{6}$/.test(val) ? val : '#ffffff';
            return (
              <label
                key={field.key}
                className="flex items-center gap-2.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2"
              >
                <input
                  type="color"
                  value={hexSafe}
                  onChange={(e) => updateColor(field.key, e.target.value)}
                  className="h-6 w-6 shrink-0 cursor-pointer rounded border border-stone-200 bg-transparent p-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11px] font-medium text-stone-700">
                    {field.label}
                  </div>
                  <div className="truncate font-mono text-[10px] text-stone-500">
                    {val}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Import / Export .json Theme Packs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Import &amp; Export Theme Packs (.json)
            </h3>
            <p className="text-xs text-stone-500">
              Supports <span className="font-mono">crisp_notion_theme_v5</span> single themes or packs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              Import .json
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 whitespace-nowrap shrink-0"
            >
              {copiedJson ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy JSON
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export .json
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <textarea
            rows={4}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder='Paste crisp_notion_theme_v5 JSON here and click "Load Pasted JSON"...'
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono text-xs text-stone-800 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <a
              href="https://ko-fi.com/handlevaultofficial"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-stone-600 underline underline-offset-2 hover:text-stone-900"
            >
              Explore curated Theme Packs on Ko-fi
            </a>
            <button
              type="button"
              disabled={!pasteText.trim()}
              onClick={() => handleImportText(pasteText)}
              className="rounded-lg border border-stone-300 bg-stone-100 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-200 disabled:opacity-40"
            >
              Load Pasted JSON
            </button>
          </div>
        </div>

        {importStatus && (
          <div
            role="status"
            className={`rounded-lg border px-3 py-2 text-xs ${
              importStatus.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {importStatus.message}
          </div>
        )}
      </section>
    </div>
  );
};
