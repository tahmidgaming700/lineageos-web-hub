import React from 'react';
import { Search, Bot, Moon, Sun, Monitor, User, LogOut, Bookmark } from 'lucide-react';
import { AppSection } from '../../types';
import { ThemeMode } from '../../lib/theme';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { OsLogo } from '../brand/OsLogo';

interface HeaderProps {
  currentSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onOpenSearch: () => void;
  onOpenAssistant: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  user: { username: string; email?: string } | null;
  onSignInPuter: () => void;
  onSignOutPuter: () => void;
  savedCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentSection,
  onNavigate,
  onOpenSearch,
  onOpenAssistant,
  theme,
  onToggleTheme,
  user,
  onSignInPuter,
  onSignOutPuter,
  savedCount = 0,
}) => {
  return (
    <header className="glass-strong sticky top-2 sm:top-3 z-40 mx-2 sm:mx-4 mt-2 sm:mt-3 rounded-[1.5rem] flex items-center justify-between gap-3 sm:gap-6 pl-2.5 pr-2 sm:pl-3 sm:pr-2.5 py-2">
      {/* Zone 1: DroidROM Hub brand mark (public/icon.svg, the same file as the favicon, PWA icon and development page) */}
      <button
        onClick={() => onNavigate('dashboard')}
        className="min-w-9 text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap hover:opacity-80 transition-opacity flex items-center gap-2.5 cursor-pointer rounded-2xl pr-1"
      >
        <img
          src={`${import.meta.env.BASE_URL}icon.svg`}
          alt=""
          width={32}
          height={32}
          decoding="async"
          draggable={false}
          className="w-9 h-9 rounded-[12px] shrink-0 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.25),inset_0_1px_0_rgba(255,255,255,0.4)] ring-1 ring-black/5 dark:ring-white/10"
        />
        <div className="flex flex-col text-left min-w-0">
          <span className="font-extrabold tracking-tight leading-tight truncate">DroidROM Hub</span>
          <span className="hidden sm:block truncate text-[10px] text-slate-600 dark:text-[#a1a8b3] font-medium tracking-normal -mt-0.5">Lineage · dotOS · Pixel UI · Experience UI</span>
        </div>
      </button>

      {/* Zone 2: Navigation Links */}
      <nav className="hidden lg:flex items-center gap-0 xl:gap-0.5 text-xs font-semibold text-slate-600 dark:text-[#a1a8b3]">
        <button
          onClick={() => onNavigate('devices')}
          className={`whitespace-nowrap px-1.5 xl:px-2.5 2xl:px-3 py-1.5 rounded-full border border-transparent hover:bg-white/50 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
            currentSection === 'devices' ? 'glass-selected text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          Devices
        </button>
        <button
          onClick={() => onNavigate('downloads')}
          className={`whitespace-nowrap px-1.5 xl:px-2.5 2xl:px-3 py-1.5 rounded-full border border-transparent hover:bg-white/50 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
            currentSection === 'downloads' ? 'glass-selected text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          Downloads
        </button>
        <button
          onClick={() => onNavigate('dotos')}
          className={`whitespace-nowrap px-1.5 xl:px-2.5 2xl:px-3 py-1.5 rounded-full border border-transparent hover:bg-white/50 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${
            currentSection === 'dotos' ? 'glass-selected text-red-600 dark:text-red-300 font-bold' : ''
          }`}
        >
          <span className="hidden xl:inline-flex"><OsLogo os="dotos" size={14} loading="eager" alt="" /></span>
          <span>dotOS</span>
        </button>
        <button
          onClick={() => onNavigate('pixelui')}
          className={`whitespace-nowrap px-1.5 xl:px-2.5 2xl:px-3 py-1.5 rounded-full border border-transparent hover:bg-white/50 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${
            currentSection === 'pixelui' ? 'glass-selected text-blue-600 dark:text-blue-300 font-bold' : ''
          }`}
        >
          <span className="hidden xl:inline-flex"><OsLogo os="pixelui" size={14} loading="eager" alt="" /></span>
          <span>Pixel UI</span>
        </button>
        <button
          onClick={() => onNavigate('experienceui')}
          className={`whitespace-nowrap px-1.5 xl:px-2.5 2xl:px-3 py-1.5 rounded-full border border-transparent hover:bg-white/50 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${
            currentSection === 'experienceui' || currentSection === 'apps' ? 'glass-selected text-violet-600 dark:text-violet-300 font-bold' : ''
          }`}
        >
          <span className="hidden xl:inline-flex"><OsLogo os="experienceui" size={14} loading="eager" alt="" /></span>
          <span>Experience UI</span>
        </button>
        <button
          onClick={() => onNavigate('gsi')}
          className={`whitespace-nowrap px-1.5 xl:px-2.5 2xl:px-3 py-1.5 rounded-full border border-transparent hover:bg-white/50 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${
            currentSection === 'gsi' || currentSection === 'compatibility' ? 'glass-selected text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          <span className="hidden xl:inline-flex"><OsLogo os="android" size={14} loading="eager" alt="" /></span>
          <span>Treble GSI</span>
        </button>
        <button
          onClick={() => onNavigate('toolbox')}
          className={`whitespace-nowrap px-1.5 xl:px-2.5 2xl:px-3 py-1.5 rounded-full border border-transparent hover:bg-white/50 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
            currentSection === 'toolbox' ? 'glass-selected text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          Toolbox
        </button>
        <button
          onClick={() => onNavigate('guides')}
          className={`whitespace-nowrap px-1.5 xl:px-2.5 2xl:px-3 py-1.5 rounded-full border border-transparent hover:bg-white/50 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
            currentSection === 'guides' ? 'glass-selected text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          Guides
        </button>
      </nav>

      {/* Zone 3: Actions & Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Search trigger */}
        <button
          onClick={onOpenSearch}
          className="glass-btn gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
          title="Search devices & builds (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden md:inline text-[9px] font-mono px-1.5 py-px rounded-md bg-slate-900/[0.06] dark:bg-white/10 border border-glass text-slate-600 dark:text-slate-300">
            ⌘K
          </kbd>
        </button>

        {/* Bookmarks Counter Button */}
        <button
          onClick={() => onNavigate('bookmarks')}
          className="glass-btn gap-1.5 px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
          title="View saved devices & bookmarks"
        >
          <Bookmark className="w-3.5 h-3.5 text-teal-700 dark:text-teal-300" />
          <span className="font-mono text-[11px]">{savedCount}</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="glass-btn p-2 text-slate-700 dark:text-slate-200"
          title={`Theme: ${theme}`}
        >
          {theme === 'dark' ? (
            <Moon className="w-4 h-4 text-slate-200" />
          ) : (
            <Sun className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          )}
        </button>

        {/* Puter User Profile */}
        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-glass-strong">
            <span className="text-xs font-bold text-slate-900 dark:text-white max-w-[80px] truncate">
              {user.username}
            </span>
            <button
              onClick={onSignOutPuter}
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-full transition-colors cursor-pointer"
              title="Sign out of Puter"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onSignInPuter}
            className="glass-btn hidden sm:inline-flex gap-1.5 px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
            title="Sign in with Puter"
          >
            <User className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Puter Sync</span>
          </button>
        )}

        {/* PWA Install Button */}
        <PWAInstallButton />
      </div>
    </header>
  );
};
