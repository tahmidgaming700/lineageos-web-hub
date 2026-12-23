import React, { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import { Bot } from 'lucide-react';
import { AppSection, LineageDevice, UserPreferences } from './types';
import { applyTheme, initThemeWatcher, ThemeMode } from './lib/theme';
import { loadPreferences, savePreferences } from './lib/preferences';
import { fetchDevices } from './lib/api';

import { Header } from './components/layout/Header';
import { NavigationRail } from './components/layout/NavigationRail';
import { BottomNav } from './components/layout/BottomNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { Footer } from './components/layout/Footer';

// Loaded on first visit to the section, so it stays out of the main bundle.
const ExperienceAppsCenter = lazy(() =>
  import('./components/apps/ExperienceAppsCenter').then((m) => ({ default: m.ExperienceAppsCenter }))
);
const ExperienceDesktopOsPage = lazy(() =>
  import('./components/desktopos/ExperienceDesktopOsPage').then((m) => ({ default: m.ExperienceDesktopOsPage }))
);
const AlturaOsPage = lazy(() => import('./components/altura/AlturaOsPage').then((m) => ({ default: m.AlturaOsPage })));
const HarmonyRecoveryCenter = lazy(() =>
  import('./components/recovery/HarmonyRecoveryCenter').then((m) => ({ default: m.HarmonyRecoveryCenter }))
);

import { HomeDashboard } from './components/dashboard/HomeDashboard';
import { DeviceExplorer } from './components/devices/DeviceExplorer';
import { RomDownloadCenter } from './components/downloads/RomDownloadCenter';
import { DotOsExplorer } from './components/roms/DotOsExplorer';
import { PixelUiExplorer } from './components/roms/PixelUiExplorer';
import { ExperienceUiExplorer } from './components/roms/ExperienceUiExplorer';
import { HistoricalArchiveExplorer } from './components/archive/HistoricalArchiveExplorer';
import { GsiDiscoveryCenter } from './components/gsi/GsiDiscoveryCenter';
import { GsiCompatibilityLab } from './components/gsi/GsiCompatibilityLab';
import { DeveloperToolbox } from './components/toolbox/DeveloperToolbox';
import { InstallationGuides } from './components/guides/InstallationGuides';
import { ReleaseTracker } from './components/releases/ReleaseTracker';
import { BookmarksView } from './components/bookmarks/BookmarksView';
import { RomAssistantModal } from './components/assistant/RomAssistantModal';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { SupportHub } from './components/support/SupportHub';

const RAIL_KEY = 'droidrom-rail-expanded';

function loadRailExpanded(): boolean {
  try {
    const stored = localStorage.getItem(RAIL_KEY);
    if (stored === '1' || stored === '0') return stored === '1';
  } catch {
    /* storage blocked: fall through to the screen-width default */
  }
  return typeof window !== 'undefined' && window.matchMedia?.('(min-width: 1280px)').matches === true;
}

/** Tracks a CSS media query (e.g. the lg breakpoint) so layout choices can follow the window size. */
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia?.(query).matches === true,
  );
  useEffect(() => {
    const mql = window.matchMedia?.(query);
    if (!mql) return;
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, [query]);
  return matches;
}

/** Loading state for lazily loaded sections: M3 Expressive wavy progress indicator. */
const SectionLoading: React.FC<{ label: string }> = ({ label }) => (
  <div role="status" className="max-w-6xl mx-auto py-20 flex flex-col items-center gap-4 text-center">
    <div className="m3-progress-wavy w-40" aria-hidden="true" />
    <span className="type-body-md text-on-surface-variant">{label}</span>
  </div>
);

export default function App() {
  const [currentSection, setCurrentSection] = useState<AppSection>('dashboard');
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [selectedDeviceCodename, setSelectedDeviceCodename] = useState<string>('akita');
  const [selectedDeviceObject, setSelectedDeviceObject] = useState<LineageDevice | null>(null);
  const [archiveTargetDevice, setArchiveTargetDevice] = useState<string>('');
  const [focusRecovery, setFocusRecovery] = useState<{ id: string; n: number } | null>(null);
  const [toolboxParams, setToolboxParams] = useState<{
    toolId?: string;
    expectedHash?: string;
    filename?: string;
  }>({});

  // Navigation rail: expanded (icons + full labels) or collapsed (icon pills). Defaults to expanded on
  // wide screens; the reader's choice is remembered in this browser.
  const [railExpanded, setRailExpanded] = useState<boolean>(loadRailExpanded);
  // Medium windows (768–1023px) always get the collapsed 96px rail; the expanded rail needs lg.
  const isLargeWindow = useMediaQuery('(min-width: 1024px)');
  const handleToggleRail = () => {
    setRailExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(RAIL_KEY, next ? '1' : '0');
      } catch {
        /* storage blocked: the choice lasts for this visit only */
      }
      return next;
    });
  };

  const [devices, setDevices] = useState<LineageDevice[]>([]);
  // Saved devices, bookmarks, notes and theme live in this browser only (see src/lib/preferences.ts).
  const [preferences, setPreferences] = useState<UserPreferences>(loadPreferences);
  // Every saved codename and bookmark; the Saved page lists each of them (unknown codenames included).
  const savedCount = preferences.savedDevices.length + preferences.bookmarkedBuilds.length;

  useEffect(() => {
    if (preferences.theme) {
      setTheme(preferences.theme);
      applyTheme(preferences.theme);
    }

    fetchDevices()
      .then(setDevices)
      .catch((err) => console.warn('App fetch devices error:', err));

    const cleanup = initThemeWatcher(() => {
      if (theme === 'system') applyTheme('system');
    });

    return cleanup;
  }, []);

  // Update theme
  const handleToggleTheme = () => {
    const nextTheme: ThemeMode =
      theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system';
    setTheme(nextTheme);
    applyTheme(nextTheme);
    const updated = { ...preferences, theme: nextTheme };
    setPreferences(updated);
    savePreferences(updated);
  };

  // Keyboard shortcut for Command Palette (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  /** Saves and reports whether the browser kept it (false when storage is full or blocked). */
  const handleUpdatePreferences = (newPrefs: UserPreferences): boolean => {
    setPreferences(newPrefs);
    return savePreferences(newPrefs);
  };

  const handleToggleSaveDevice = (codename: string) => {
    const exists = preferences.savedDevices.includes(codename);
    const updated = {
      ...preferences,
      savedDevices: exists
        ? preferences.savedDevices.filter((c) => c !== codename)
        : [...preferences.savedDevices, codename],
    };
    handleUpdatePreferences(updated);
  };

  const handleToggleBookmarkBuild = (buildInfo: any) => {
    const exists = preferences.bookmarkedBuilds.some((b) => b.filename === buildInfo.filename);
    const updated = {
      ...preferences,
      bookmarkedBuilds: exists
        ? preferences.bookmarkedBuilds.filter((b) => b.filename !== buildInfo.filename)
        : [...preferences.bookmarkedBuilds, buildInfo],
    };
    handleUpdatePreferences(updated);
  };

  const clearFocusRecovery = useCallback(() => setFocusRecovery(null), []);

  // Global Navigation Helper
  const handleNavigate = (section: AppSection, meta?: any) => {
    if (meta?.toolId) {
      setToolboxParams({ toolId: meta.toolId });
    }
    if (meta?.codename) {
      setSelectedDeviceCodename(meta.codename);
    }
    if (typeof meta?.recoveryId === 'string') {
      setFocusRecovery((prev) => ({ id: meta.recoveryId, n: (prev?.n ?? 0) + 1 }));
    } else {
      // A plain visit (sidebar, footer, links) must not replay an old palette jump.
      setFocusRecovery(null);
    }
    setCurrentSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Target jumps
  const handleSelectDeviceForDownload = (codename: string) => {
    setSelectedDeviceCodename(codename);
    setCurrentSection('downloads');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDeviceForCompatibility = (device: LineageDevice) => {
    setSelectedDeviceObject(device);
    setSelectedDeviceCodename(device.model);
    setCurrentSection('compatibility');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToArchive = (codename: string) => {
    setArchiveTargetDevice(codename);
    setCurrentSection('archive');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToVerifier = (expectedHash: string, filename: string) => {
    setToolboxParams({
      toolId: 'verifier',
      expectedHash,
      filename,
    });
    setCurrentSection('toolbox');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* M3 top app bar with search bar */}
      <Header
        currentSection={currentSection}
        onNavigate={handleNavigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        savedCount={savedCount}
        railExpanded={railExpanded}
        onToggleRail={handleToggleRail}
      />

      {/* Navigation rail (desktop) + content */}
      <div className="flex-1 flex w-full">
        <NavigationRail
          currentSection={currentSection}
          onNavigate={handleNavigate}
          savedCount={savedCount}
          expanded={railExpanded && isLargeWindow}
        />

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-4 pb-8 lg:pt-6 max-w-7xl w-full mx-auto min-h-[calc(100vh-64px)]">
          {currentSection === 'dashboard' && (
            <HomeDashboard
              onNavigate={handleNavigate}
              onOpenSearch={() => setIsSearchOpen(true)}
              onOpenAssistant={() => setIsAssistantOpen(true)}
              onSelectDeviceForDownload={handleSelectDeviceForDownload}
            />
          )}

          {currentSection === 'devices' && (
            <DeviceExplorer
              onSelectDeviceForDownload={handleSelectDeviceForDownload}
              onSelectDeviceForCompatibility={handleSelectDeviceForCompatibility}
              savedDevices={preferences.savedDevices}
              onToggleSaveDevice={handleToggleSaveDevice}
            />
          )}

          {currentSection === 'downloads' && (
            <RomDownloadCenter
              initialCodename={selectedDeviceCodename}
              onNavigateToArchive={handleNavigateToArchive}
              onNavigateToVerifier={handleNavigateToVerifier}
              bookmarkedBuilds={preferences.bookmarkedBuilds}
              onToggleBookmarkBuild={handleToggleBookmarkBuild}
            />
          )}

          {currentSection === 'dotos' && (
            <DotOsExplorer
              onSelectDeviceForDownload={handleSelectDeviceForDownload}
              onNavigateToVerifier={handleNavigateToVerifier}
            />
          )}

          {currentSection === 'pixelui' && (
            <PixelUiExplorer
              onSelectDeviceForDownload={handleSelectDeviceForDownload}
              onNavigateToVerifier={handleNavigateToVerifier}
            />
          )}

          {currentSection === 'experienceui' && (
            <ExperienceUiExplorer
              onSelectDeviceForDownload={handleSelectDeviceForDownload}
              onNavigateToVerifier={handleNavigateToVerifier}
              onNavigateToApps={() => handleNavigate('apps')}
              onNavigateToRecoveries={() => handleNavigate('recovery')}
            />
          )}

          {currentSection === 'apps' && (
            <Suspense fallback={<SectionLoading label="Loading Experience apps…" />}>
              <ExperienceAppsCenter
                onNavigateToExperienceUi={() => handleNavigate('experienceui')}
                onNavigateToVerifier={handleNavigateToVerifier}
              />
            </Suspense>
          )}

          {currentSection === 'desktopos' && (
            <Suspense fallback={<SectionLoading label="Loading Experience Desktop OS…" />}>
              <ExperienceDesktopOsPage onNavigateToVerifier={handleNavigateToVerifier} />
            </Suspense>
          )}

          {currentSection === 'altura' && (
            <Suspense fallback={<SectionLoading label="Loading Altura OS…" />}>
              <AlturaOsPage onNavigateToVerifier={handleNavigateToVerifier} />
            </Suspense>
          )}

          {currentSection === 'archive' && (
            <HistoricalArchiveExplorer
              initialDevice={archiveTargetDevice}
              onNavigateToVerifier={handleNavigateToVerifier}
            />
          )}

          {currentSection === 'gsi' && (
            <GsiDiscoveryCenter
              onNavigateToLab={() => setCurrentSection('compatibility')}
              onNavigateToVerifier={handleNavigateToVerifier}
            />
          )}

          {currentSection === 'compatibility' && (
            <GsiCompatibilityLab
              initialDevice={selectedDeviceObject}
              onNavigateToGsi={() => setCurrentSection('gsi')}
            />
          )}

          {currentSection === 'recovery' && (
            <Suspense fallback={<SectionLoading label="Loading recoveries…" />}>
              <HarmonyRecoveryCenter onNavigateToVerifier={handleNavigateToVerifier} focusRecovery={focusRecovery} onFocusRecoveryHandled={clearFocusRecovery} />
            </Suspense>
          )}

          {currentSection === 'toolbox' && (
            <DeveloperToolbox
              initialToolId={toolboxParams.toolId || 'sha256'}
              initialExpectedHash={toolboxParams.expectedHash || ''}
              initialFilename={toolboxParams.filename || ''}
            />
          )}

          {currentSection === 'guides' && <InstallationGuides />}

          {currentSection === 'releases' && <ReleaseTracker />}

          {currentSection === 'bookmarks' && (
            <BookmarksView
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              devices={devices}
              onSelectDeviceForDownload={handleSelectDeviceForDownload}
            />
          )}

          {currentSection === 'support' && <SupportHub />}
        </main>
      </div>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Mobile Bottom Navigation */}
      <BottomNav currentSection={currentSection} onNavigate={handleNavigate} savedCount={savedCount} />

      {/* Global Command Search Overlay */}
      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={handleNavigate}
      />

      {/* ROM Assistant: M3 FAB above the navigation bar on phones, extended FAB on desktop (lg+) */}
      <button
        onClick={() => setIsAssistantOpen(true)}
        className="m3-fab fixed z-40 right-4 sm:right-6 bottom-[calc(64px+16px+env(safe-area-inset-bottom))] md:bottom-6 lg:w-auto lg:pl-4 lg:pr-5"
        title="Open ROM Assistant"
        aria-label="Open ROM Assistant"
      >
        <span className="relative inline-flex">
          <Bot className="w-6 h-6" aria-hidden="true" />
          <span className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-success ring-2 ring-primary-container" aria-hidden="true" />
        </span>
        <span className="hidden lg:inline type-title-sm">ROM Assistant</span>
      </button>

      {/* ROM Assistant Slide-Over Drawer */}
      <RomAssistantModal
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        activeDeviceCodename={selectedDeviceCodename}
        onNavigate={handleNavigate}
      />

      {/* Offline Status Toast */}
      <OfflineIndicator />
    </div>
  );
}
