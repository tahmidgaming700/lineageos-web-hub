import React from 'react';
import {
  LayoutDashboard,
  Smartphone,
  DownloadCloud,
  Archive,
  Cpu,
  ShieldCheck,
  Wrench,
  BookOpen,
  Activity,
  BookmarkCheck,
} from 'lucide-react';
import { AppSection } from '../../types';
import { osIcon } from '../brand/OsLogo';

const DotOsIcon = osIcon('dotos');
const PixelOsIcon = osIcon('pixelui');
const ExperienceUiIcon = osIcon('experienceui');
const AndroidTrebleIcon = osIcon('android');

/** The Experience Launcher's own launcher icon, like the OS logos next to it. */
const ExperienceAppsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <img
    src={`${import.meta.env.BASE_URL}assets/apps/launcher.svg`}
    alt=""
    width={16}
    height={16}
    decoding="async"
    className={`${className ?? ''} rounded-[4px]`}
  />
);

interface NavigationRailProps {
  currentSection: AppSection;
  onNavigate: (section: AppSection) => void;
  savedCount: number;
}

interface NavItem {
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const NavigationRail: React.FC<NavigationRailProps> = ({
  currentSection,
  onNavigate,
  savedCount,
}) => {
  const items: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'devices', label: 'Device Explorer', icon: Smartphone },
    { id: 'downloads', label: 'ROM Downloads', icon: DownloadCloud },
    { id: 'dotos', label: 'dotOS Ecosystem', icon: DotOsIcon },
    { id: 'pixelui', label: 'Pixel UI / PixelOS', icon: PixelOsIcon },
    { id: 'experienceui', label: 'Experience UI', icon: ExperienceUiIcon },
    { id: 'apps', label: 'Experience apps', icon: ExperienceAppsIcon },
    { id: 'gsi', label: 'Treble GSI', icon: AndroidTrebleIcon },
    { id: 'compatibility', label: 'Compatibility Lab', icon: Cpu },
    { id: 'archive', label: 'Historical Archives', icon: Archive },
    { id: 'recovery', label: 'Recoveries', icon: ShieldCheck },
    { id: 'toolbox', label: 'Dev Toolbox', icon: Wrench },
    { id: 'guides', label: 'Installation Guides', icon: BookOpen },
    { id: 'releases', label: 'Release Tracker', icon: Activity },
    { id: 'bookmarks', label: 'Saved & Notes', icon: BookmarkCheck, badge: savedCount },
  ];

  return (
    <aside className="glass hidden lg:flex flex-col w-64 shrink-0 self-start sticky top-[5.25rem] ml-4 mt-3 max-h-[calc(100vh-6.25rem)] overflow-y-auto rounded-[1.75rem] p-2.5 select-none">
      <div className="flex flex-col gap-0.5 flex-1">
        <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-[#a1a8b3]">
          Android Ecosystem
        </div>
        {items.slice(0, 9).map((item) => {
          const Icon = item.icon;
          const isActive = currentSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full border text-xs font-medium transition-[background-color,color,transform] duration-300 text-left cursor-pointer active:scale-[0.98] motion-reduce:active:scale-100 ${
                isActive
                  ? 'glass-selected text-slate-900 dark:text-white font-bold'
                  : 'border-transparent text-slate-600 dark:text-[#a1a8b3] hover:bg-white/55 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700 dark:text-teal-300' : ''}`} />
              <span className="truncate flex-1">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`text-[10px] px-1.5 py-px rounded-full font-mono ${isActive ? 'bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950' : 'bg-teal-700 text-white dark:bg-teal-400/20 dark:text-teal-200'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="mt-3 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-[#a1a8b3]">
          Tools & References
        </div>
        {items.slice(9).map((item) => {
          const Icon = item.icon;
          const isActive = currentSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full border text-xs font-medium transition-[background-color,color,transform] duration-300 text-left cursor-pointer active:scale-[0.98] motion-reduce:active:scale-100 ${
                isActive
                  ? 'glass-selected text-slate-900 dark:text-white font-bold'
                  : 'border-transparent text-slate-600 dark:text-[#a1a8b3] hover:bg-white/55 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700 dark:text-teal-300' : ''}`} />
              <span className="truncate flex-1">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`text-[10px] px-1.5 py-px rounded-full font-mono ${isActive ? 'bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950' : 'bg-teal-700 text-white dark:bg-teal-400/20 dark:text-teal-200'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Disclaimers & Info */}
      <div className="mt-auto pt-3 pb-1.5 mx-1 border-t border-glass px-2 text-[11px] text-slate-600 dark:text-[#a1a8b3] leading-normal">
        <div>Independent community platform.</div>
        <div className="text-[10px] text-slate-600 dark:text-[#a1a8b3]">Powered by Puter.js & Material 3</div>
      </div>
    </aside>
  );
};
