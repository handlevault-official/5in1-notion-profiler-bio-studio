import { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import {
  CrispNotionThemeV5,
  ProfileState,
  RightPanelTab,
} from './types';
import { BUILT_IN_THEMES, DEFAULT_PROFILE } from './data/presets';
import {
  decodeShareUrl,
  generateNotionMarkdown,
  isValidThemeObject,
} from './utils/profileUtils';
import { ProfileEditor } from './components/ProfileEditor';
import { PlatformPreviewPanel } from './components/PlatformPreviewPanel';
import { ThemeStudioPanel } from './components/ThemeStudioPanel';
import { ShareExportPanel } from './components/ShareExportPanel';

const STORAGE_PROFILE_KEY = 'hv_notion_profiler_profile_v1';
const STORAGE_THEME_KEY = 'hv_notion_profiler_theme_v1';
const STORAGE_LIBRARY_KEY = 'hv_notion_profiler_library_v1';

function loadInitialProfile(): {
  profile: ProfileState;
  fromShareLink: boolean;
} {
  if (typeof window !== 'undefined') {
    const shared = decodeShareUrl(window.location.search);
    if (shared?.profile) {
      return {
        profile: {
          ...DEFAULT_PROFILE,
          ...shared.profile,
          avatarDataUrl: '',
          links: Array.isArray(shared.profile.links)
            ? shared.profile.links
            : DEFAULT_PROFILE.links,
          platformBios: shared.profile.platformBios ?? {},
        },
        fromShareLink: true,
      };
    }

    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ProfileState>;
        return {
          profile: {
            ...DEFAULT_PROFILE,
            ...parsed,
            links: Array.isArray(parsed.links)
              ? parsed.links
              : DEFAULT_PROFILE.links,
            platformBios: parsed.platformBios ?? {},
          },
          fromShareLink: false,
        };
      }
    } catch {
      // Ignore corrupt localStorage
    }
  }
  return { profile: DEFAULT_PROFILE, fromShareLink: false };
}

function loadInitialTheme(): CrispNotionThemeV5 {
  if (typeof window !== 'undefined') {
    const shared = decodeShareUrl(window.location.search);
    if (shared?.theme && isValidThemeObject(shared.theme)) {
      return shared.theme;
    }

    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (isValidThemeObject(parsed)) return parsed;
      }
    } catch {
      // Ignore corrupt localStorage
    }
  }
  return BUILT_IN_THEMES[0];
}

function loadSavedLibrary(): CrispNotionThemeV5[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_LIBRARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidThemeObject);
  } catch {
    return [];
  }
}

export function App() {
  const initialProfileInfo = loadInitialProfile();
  const [profile, setProfile] = useState<ProfileState>(
    initialProfileInfo.profile
  );
  const [isViewingSharedLink, setIsViewingSharedLink] = useState<boolean>(
    initialProfileInfo.fromShareLink
  );
  const [theme, setTheme] = useState<CrispNotionThemeV5>(loadInitialTheme);
  const [savedThemes, setSavedThemes] = useState<CrispNotionThemeV5[]>(
    loadSavedLibrary
  );
  const [activeTab, setActiveTab] = useState<RightPanelTab>('preview');

  useEffect(() => {
    if (isViewingSharedLink) return;
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }, [profile, isViewingSharedLink]);

  useEffect(() => {
    if (isViewingSharedLink) return;
    try {
      localStorage.setItem(STORAGE_THEME_KEY, JSON.stringify(theme));
    } catch {
      // Ignore quota errors
    }
  }, [theme, isViewingSharedLink]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIBRARY_KEY, JSON.stringify(savedThemes));
    } catch {
      // Ignore quota errors
    }
  }, [savedThemes]);

  const handleSaveThemeToLibrary = (themeToSave: CrispNotionThemeV5) => {
    setSavedThemes((prev) => {
      const filtered = prev.filter((item) => item.id !== themeToSave.id);
      return [themeToSave, ...filtered];
    });
  };

  const handleDeleteSavedTheme = (id: string) => {
    setSavedThemes((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAdoptSharedToWorkspace = () => {
    setIsViewingSharedLink(false);
    window.history.replaceState({}, '', window.location.pathname);
  };

  const handleResetDemo = () => {
    setIsViewingSharedLink(false);
    setProfile(DEFAULT_PROFILE);
    setTheme(BUILT_IN_THEMES[0]);
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleQuickExportMarkdown = () => {
    const md = generateNotionMarkdown(profile);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (profile.handle || profile.displayName || 'notion-profile')
      .replace(/[^a-zA-Z0-9_-]+/g, '')
      .toLowerCase();
    a.download = `${slug || 'notion-profile'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#1F1F1D]">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-8">
          <a
            href="/"
            className="text-base font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
          >
            Notion Profiler
          </a>

          <nav
            aria-label="Studio sections"
            className="hidden items-center gap-6 text-sm font-medium text-stone-600 md:flex"
          >
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className="transition-colors hover:text-stone-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              5-Platform Preview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('themes')}
              className="transition-colors hover:text-stone-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Theme Engine
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('share')}
              className="transition-colors hover:text-stone-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Share &amp; QR
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="transition-colors hover:text-stone-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleQuickExportMarkdown}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export .md
            </button>
          </div>
        </div>
      </header>

      {/* Shared Link Notice Banner (only when opened via ?p= URL) */}
      {isViewingSharedLink && (
        <div className="border-b border-stone-200 bg-stone-100">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-8">
            <span className="font-medium text-stone-800">
              Viewing a shared profile link. Changes are temporary until saved to your workspace.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAdoptSharedToWorkspace}
                className="rounded-md bg-stone-900 px-3 py-1.5 font-medium text-white hover:bg-stone-800 whitespace-nowrap"
              >
                Save to My Workspace
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-1.5 font-medium text-stone-700 hover:text-stone-900 whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Default
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900 text-balance">
              5-in-1 Notion Profiler &amp; Bio Studio
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Craft once for Facebook, Instagram, TikTok, LinkedIn, and Ko-fi with Notion themes, offline QR codes, and Markdown export.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-stone-500 md:hidden">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 font-medium text-stone-700 underline underline-offset-2"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Demo
            </button>
          </div>
        </div>

        {/* 2-Column Split Studio */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Panel: Editor */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 lg:col-span-5">
            <ProfileEditor profile={profile} onChange={setProfile} />
          </div>

          {/* Right Panel: Tabbed Preview / Themes / Share & Export */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 lg:col-span-7">
            <div
              role="tablist"
              aria-label="Studio workspace views"
              className="mb-6 flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'preview'}
                onClick={() => setActiveTab('preview')}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'preview'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                5-Platform Preview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'themes'}
                onClick={() => setActiveTab('themes')}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'themes'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Theme Engine &amp; Packs
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'share'}
                onClick={() => setActiveTab('share')}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'share'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Share, QR &amp; Markdown
              </button>
            </div>

            {activeTab === 'preview' && (
              <PlatformPreviewPanel profile={profile} theme={theme} />
            )}

            {activeTab === 'themes' && (
              <ThemeStudioPanel
                theme={theme}
                savedThemes={savedThemes}
                onChangeTheme={setTheme}
                onSaveThemeToLibrary={handleSaveThemeToLibrary}
                onDeleteSavedTheme={handleDeleteSavedTheme}
              />
            )}

            {activeTab === 'share' && (
              <ShareExportPanel profile={profile} theme={theme} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
