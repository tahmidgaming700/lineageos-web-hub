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
    <header className="sticky top-0 z-40 flex items-center justify-between gap-3 sm:gap-6 px-4 sm:px-8 py-3.5 bg-white/85 dark:bg-[#060708]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 transition-colors">
      {/* Zone 1: DroidROM Hub brand mark (public/icon.svg, the same file as the favicon, PWA icon and development page) */}
      <button
        onClick={() => onNavigate('dashboard')}
        className="min-w-0 text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap hover:opacity-80 transition-opacity flex items-center gap-2.5 cursor-pointer"
      >
        <img
          src={`${import.meta.env.BASE_URL}icon.svg`}
          alt=""
          width={32}
          height={32}
          decoding="async"
          draggable={false}
          className="w-8 h-8 rounded-[10px] shrink-0 shadow-xs"
        />
        <div className="flex flex-col text-left min-w-0">
          <span className="font-extrabold tracking-tight leading-tight truncate">DroidROM Hub</span>
          <span className="hidden sm:block truncate text-[10px] text-slate-400 font-medium tracking-normal -mt-0.5">Lineage · dotOS · Pixel UI · Experience UI</span>
        </div>
      </button>

      {/* Zone 2: Navigation Links */}
      <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-[#8E95A0]">
        <button
          onClick={() => onNavigate('devices')}
          className={`hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
            currentSection === 'devices' ? 'text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          Devices
        </button>
        <button
          onClick={() => onNavigate('downloads')}
          className={`hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
            currentSection === 'downloads' ? 'text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          Downloads
        </button>
        <button
          onClick={() => onNavigate('dotos')}
          className={`hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${
            currentSection === 'dotos' ? 'text-red-500 font-bold' : ''
          }`}
        >
          <span className="hidden xl:inline-flex"><OsLogo os="dotos" size={14} loading="eager" alt="" /></span>
          <span>dotOS</span>
        </button>
        <button
          onClick={() => onNavigate('pixelui')}
          className={`hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${
            currentSection === 'pixelui' ? 'text-blue-500 font-bold' : ''
          }`}
        >
          <span className="hidden xl:inline-flex"><OsLogo os="pixelui" size={14} loading="eager" alt="" /></span>
          <span>Pixel UI</span>
        </button>
        <button
          onClick={() => onNavigate('experienceui')}
          className={`hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${
            currentSection === 'experienceui' || currentSection === 'apps' ? 'text-violet-500 font-bold' : ''
          }`}
        >
          <span className="hidden xl:inline-flex"><OsLogo os="experienceui" size={14} loading="eager" alt="" /></span>
          <span>Experience UI</span>
        </button>
        <button
          onClick={() => onNavigate('gsi')}
          className={`hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${
            currentSection === 'gsi' || currentSection === 'compatibility' ? 'text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          <span className="hidden xl:inline-flex"><OsLogo os="android" size={14} loading="eager" alt="" /></span>
          <span>Treble GSI</span>
        </button>
        <button
          onClick={() => onNavigate('toolbox')}
          className={`hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
            currentSection === 'toolbox' ? 'text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          Toolbox
        </button>
        <button
          onClick={() => onNavigate('guides')}
          className={`hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
            currentSection === 'guides' ? 'text-slate-900 dark:text-white font-bold' : ''
          }`}
        >
          Guides
        </button>
      </nav>

      {/* Zone 3: Actions & Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Search trigger */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#15171A] hover:bg-slate-200 dark:hover:bg-[#1E2226] border border-slate-200 dark:border-white/10 rounded-full transition-colors cursor-pointer"
          title="Search devices & builds (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden md:inline text-[9px] font-mono px-1 py-0.2 bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 rounded-sm">
            ⌘K
          </kbd>
        </button>

        {/* Bookmarks Counter Button */}
        <button
          onClick={() => onNavigate('bookmarks')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-100 dark:bg-[#15171A] hover:bg-slate-200 dark:hover:bg-[#1E2226] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          title="View saved devices & bookmarks"
        >
          <Bookmark className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span className="font-mono text-[11px]">{savedCount}</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E2226] border border-transparent dark:border-white/5 transition-colors cursor-pointer"
          title={`Theme: ${theme}`}
        >
          {theme === 'dark' ? (
            <Moon className="w-4 h-4 text-slate-200" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
        </button>

        {/* Puter User Profile */}
        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-white/10">
            <span className="text-xs font-bold text-slate-900 dark:text-white max-w-[80px] truncate">
              {user.username}
            </span>
            <button
              onClick={onSignOutPuter}
              className="p-1 text-slate-400 hover:text-rose-500 rounded-full transition-colors cursor-pointer"
              title="Sign out of Puter"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onSignInPuter}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-100 dark:bg-[#15171A] hover:bg-slate-200 dark:hover:bg-[#1E2226] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            title="Sign in with Puter"
          >
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span>Puter Sync</span>
          </button>
        )}

        {/* PWA Install Button */}
        <PWAInstallButton />
      </div>
    </header>
  );
};
