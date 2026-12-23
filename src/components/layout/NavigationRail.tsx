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
  Heart,
} from 'lucide-react';
import { AppSection } from '../../types';
import { osIcon } from '../brand/OsLogo';

const DotOsIcon = osIcon('dotos', 22);
const PixelOsIcon = osIcon('pixelui', 22);
const ExperienceUiIcon = osIcon('experienceui', 22);
const AndroidTrebleIcon = osIcon('android', 22);

/** The Experience mark (the four tonal shapes), as drawn by Experience Desktop OS's boot artwork. */
const ExperienceDesktopOsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <img
    src={`${import.meta.env.BASE_URL}assets/desktopos/mark.svg`}
    alt=""
    width={22}
    height={22}
    decoding="async"
    className={`${className ?? ''} w-[22px]! h-[22px]!`}
  />
);

/** The Altura OS mark (altura/branding in Experience-Ui-Apps). */
const AlturaOsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <img
    src={`${import.meta.env.BASE_URL}assets/altura/mark.svg`}
    alt=""
    width={22}
    height={22}
    decoding="async"
    className={`${className ?? ''} w-[22px]! h-[22px]!`}
  />
);

/** The Experience Launcher's own launcher icon, like the OS logos next to it. */
const ExperienceAppsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <img
    src={`${import.meta.env.BASE_URL}assets/apps/launcher.svg`}
    alt=""
    width={22}
    height={22}
    decoding="async"
    className={`${className ?? ''} w-[22px]! h-[22px]! rounded-[5px]`}
  />
);

interface NavigationRailProps {
  currentSection: AppSection;
  onNavigate: (section: AppSection) => void;
  savedCount: number;
  /** Expanded: icon + full label in one row. Collapsed: icon pill with a short label below. */
  expanded?: boolean;
}

export interface NavItem {
  id: AppSection;
  label: string;
  /** Label under the icon when the rail is collapsed. */
  short: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

/** Number of items in the first group ("Android Ecosystem"); the rest are "Tools & References". */
export const NAV_ECOSYSTEM_COUNT = 11;

/** Every section of the site, in navigation order. Shared by the rail and the phone "More" sheet. */
export const navItems = (savedCount: number): NavItem[] => [
  { id: 'dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { id: 'devices', label: 'Device Explorer', short: 'Devices', icon: Smartphone },
  { id: 'downloads', label: 'ROM Downloads', short: 'ROMs', icon: DownloadCloud },
  { id: 'dotos', label: 'dotOS Ecosystem', short: 'dotOS', icon: DotOsIcon },
  { id: 'pixelui', label: 'Pixel UI / PixelOS', short: 'Pixel UI', icon: PixelOsIcon },
  { id: 'experienceui', label: 'Experience UI', short: 'Exp. UI', icon: ExperienceUiIcon },
  { id: 'apps', label: 'Experience apps', short: 'Apps', icon: ExperienceAppsIcon },
  { id: 'desktopos', label: 'Experience Desktop OS', short: 'Desktop OS', icon: ExperienceDesktopOsIcon },
  { id: 'altura', label: 'Altura OS', short: 'Altura OS', icon: AlturaOsIcon },
  { id: 'gsi', label: 'Treble GSI', short: 'GSI', icon: AndroidTrebleIcon },
  { id: 'compatibility', label: 'Compatibility Lab', short: 'Lab', icon: Cpu },
  { id: 'archive', label: 'Historical Archives', short: 'Archive', icon: Archive },
  { id: 'recovery', label: 'Recoveries', short: 'Recovery', icon: ShieldCheck },
  { id: 'toolbox', label: 'Dev Toolbox', short: 'Toolbox', icon: Wrench },
  { id: 'guides', label: 'Installation Guides', short: 'Guides', icon: BookOpen },
  { id: 'releases', label: 'Release Tracker', short: 'Releases', icon: Activity },
  { id: 'bookmarks', label: 'Saved & Notes', short: 'Saved', icon: BookmarkCheck, badge: savedCount },
  { id: 'support', label: 'Support', short: 'Support', icon: Heart },
];

/**
 * M3 Expressive navigation rail. Shown from md (768px): collapsed (96px) on medium windows, and
 * expanded or collapsed (the reader's choice) from lg. Below md the navigation bar takes over.
 */
export const NavigationRail: React.FC<NavigationRailProps> = ({
  currentSection,
  onNavigate,
  savedCount,
  expanded = false,
}) => {
  const items = navItems(savedCount);

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = currentSection === item.id;
    const hasBadge = item.badge !== undefined && item.badge > 0;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onNavigate(item.id)}
        aria-current={isActive ? 'page' : undefined}
        title={expanded ? undefined : item.label}
        className="m3-nav-rail-item"
      >
        <span className="m3-nav-indicator">
          <span className="relative inline-flex">
            <Icon className="w-6 h-6 shrink-0" />
            {hasBadge && !expanded && (
              <span className="m3-badge-large absolute -top-1.5 left-3.5 font-mono">{item.badge}</span>
            )}
          </span>
          {expanded && (
            <>
              <span className="flex-1 truncate">{item.label}</span>
              {hasBadge && <span className="type-label-md font-mono">{item.badge}</span>}
            </>
          )}
        </span>
        {!expanded && <span className="max-w-full px-1 truncate">{item.short}</span>}
      </button>
    );
  };

  return (
    <nav
      aria-label="Sections"
      data-expanded={expanded}
      className={`m3-nav-rail hidden md:flex shrink-0 self-start sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto overflow-x-hidden select-none pb-4 [scrollbar-width:thin] ${
        expanded ? 'px-3 gap-0.5' : 'items-center px-2 gap-1 pt-1'
      }`}
    >
      {expanded && <div className="m3-nav-rail-heading">Android Ecosystem</div>}
      {items.slice(0, NAV_ECOSYSTEM_COUNT).map(renderItem)}

      {expanded ? (
        <div className="m3-nav-rail-heading mt-2">Tools &amp; References</div>
      ) : (
        <hr className="m3-divider w-10 my-2" aria-hidden="true" />
      )}
      {items.slice(NAV_ECOSYSTEM_COUNT).map(renderItem)}

      {/* Disclaimers & Info */}
      {expanded && (
        <div className="mt-auto pt-4 px-4 type-body-sm text-on-surface-variant">
          <div>Independent community platform.</div>
          <div>Your saved items stay on this device.</div>
        </div>
      )}
    </nav>
  );
};
