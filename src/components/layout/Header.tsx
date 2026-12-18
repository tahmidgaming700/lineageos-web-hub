import React, { useEffect, useState } from 'react';
import { Search, Moon, Sun, Monitor, Bookmark, Menu } from 'lucide-react';
import { AppSection } from '../../types';
import { ThemeMode } from '../../lib/theme';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface HeaderProps {
  currentSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onOpenSearch: () => void;
  onOpenAssistant: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  savedCount?: number;
  /** Navigation rail state (desktop); the menu button toggles it. */
  railExpanded?: boolean;
  onToggleRail?: () => void;
}

/**
 * M3 small top app bar: brand, search bar (opens the command palette) and actions.
 * Turns surface-container once the page scrolls under it. Section links live in the
 * navigation rail (desktop) and navigation bar (phone).
 */
export const Header: React.FC<HeaderProps> = ({
  onNavigate,
  onOpenSearch,
  theme,
  onToggleTheme,
  savedCount = 0,
  railExpanded = false,
  onToggleRail,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;

  return (
    <header
      data-scrolled={scrolled}
      className="m3-top-app-bar sticky top-0 z-40 h-16 gap-1 sm:gap-2 pl-2 pr-2 sm:pl-3 sm:pr-3 lg:pl-5"
    >
      {/* Rail toggle (desktop) */}
      {onToggleRail && (
        <button
          type="button"
          onClick={onToggleRail}
          className="m3-icon-btn hidden lg:inline-flex mr-3"
          aria-label={railExpanded ? 'Collapse navigation' : 'Expand navigation'}
          aria-expanded={railExpanded}
          title={railExpanded ? 'Collapse navigation' : 'Expand navigation'}
        >
          <Menu />
        </button>
      )}

      {/* Brand: public/icon.svg, the same file as the favicon, PWA icon and development page */}
      <button
        onClick={() => onNavigate('dashboard')}
        className="m3-state flex items-center gap-3 min-w-0 shrink-0 rounded-full pl-1 pr-3 py-1 cursor-pointer text-left"
      >
        <img
          src={`${import.meta.env.BASE_URL}icon.svg`}
          alt=""
          width={36}
          height={36}
          decoding="async"
          draggable={false}
          className="w-9 h-9 rounded-shape-md shrink-0"
        />
        <span className="flex flex-col min-w-0">
          <span className="type-title-md-emph text-on-surface leading-tight truncate">DroidROM Hub</span>
          <span className="hidden sm:block type-label-sm text-on-surface-variant truncate">Lineage · dotOS · Pixel UI · Experience UI</span>
        </span>
      </button>

      {/* Search bar (md and up) */}
      <div className="flex-1 min-w-0 flex justify-center px-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="m3-search-bar hidden md:flex w-full max-w-xl min-h-12"
          title="Search devices & builds (Cmd+K)"
        >
          <Search className="w-5 h-5" aria-hidden="true" />
          <span className="flex-1 truncate">Search devices &amp; builds</span>
          <kbd className="type-label-sm font-mono px-2 py-0.5 rounded-shape-sm bg-surface-container-highest text-on-surface-variant">⌘K</kbd>
        </button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="m3-icon-btn md:hidden"
          title="Search devices & builds (Cmd+K)"
          aria-label="Search"
        >
          <Search />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('bookmarks')}
          className="m3-icon-btn"
          title="View saved devices & bookmarks"
          aria-label={`Saved devices & bookmarks (${savedCount})`}
        >
          <span className="relative inline-flex">
            <Bookmark className="w-6 h-6" />
            {savedCount > 0 && (
              <span className="m3-badge-large absolute -top-1.5 left-3.5 font-mono">{savedCount}</span>
            )}
          </span>
        </button>

        <button type="button" onClick={onToggleTheme} className="m3-icon-btn" title={`Theme: ${theme}`} aria-label={`Theme: ${theme}`}>
          <ThemeIcon />
        </button>

        <PWAInstallButton />
      </div>
    </header>
  );
};
