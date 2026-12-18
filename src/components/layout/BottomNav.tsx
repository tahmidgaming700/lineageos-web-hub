import React, { useRef, useState } from 'react';
import {
  LayoutDashboard,
  Smartphone,
  DownloadCloud,
  Layers,
  Wrench,
  Ellipsis,
  X,
} from 'lucide-react';
import { AppSection } from '../../types';
import { navItems, NavItem, NAV_ECOSYSTEM_COUNT } from './NavigationRail';
import { useModalDialog } from '../../lib/useModalDialog';

interface BottomNavProps {
  currentSection: AppSection;
  onNavigate: (section: AppSection) => void;
  savedCount: number;
}

/** Destinations in the bar itself. Monochrome glyphs only (coloured OS logos stay in page content). */
const BAR_ITEMS: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'devices', label: 'Devices', icon: Smartphone },
  { id: 'downloads', label: 'ROMs', icon: DownloadCloud },
  { id: 'gsi', label: 'GSI', icon: Layers },
  { id: 'toolbox', label: 'Toolbox', icon: Wrench },
];

/**
 * M3 Expressive navigation bar (phones, below md). 64px + the bottom safe area.
 * "More" opens a modal sheet with every section, so nothing is out of reach on a phone, and it is
 * shown as selected whenever the current section is not one of the bar's own destinations.
 */
export const BottomNav: React.FC<BottomNavProps> = ({ currentSection, onNavigate, savedCount }) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeMore = () => setMoreOpen(false);
  useModalDialog(moreOpen, sheetRef, closeMore);

  const inBar = BAR_ITEMS.some((item) => item.id === currentSection);
  const all = navItems(savedCount);

  const go = (section: AppSection) => {
    setMoreOpen(false);
    onNavigate(section);
  };

  const renderSheetItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = currentSection === item.id;
    const hasBadge = item.badge !== undefined && item.badge > 0;
    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => go(item.id)}
          aria-current={isActive ? 'page' : undefined}
          aria-label={hasBadge ? `${item.label} (${item.badge})` : undefined}
          className="m3-nav-rail-item min-h-16"
        >
          <span className="m3-nav-indicator">
            <span className="relative inline-flex">
              <Icon className="w-6 h-6 shrink-0" />
              {hasBadge && <span className="m3-badge-large absolute -top-1.5 left-3.5 font-mono" aria-hidden="true">{item.badge}</span>}
            </span>
          </span>
          <span className="max-w-full px-1 type-label-md">{item.label}</span>
        </button>
      </li>
    );
  };

  return (
    <>
      <nav aria-label="Main sections" className="m3-nav-bar md:hidden fixed bottom-0 inset-x-0 z-40 px-1">
        {BAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="m3-nav-bar-item"
            >
              <span className="m3-nav-indicator w-14 max-w-[calc(100%-8px)]">
                <Icon className="w-6 h-6 shrink-0" />
              </span>
              <span className="max-w-full px-0.5 truncate">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          data-selected={!inBar}
          className="m3-nav-bar-item"
        >
          <span className="m3-nav-indicator w-14 max-w-[calc(100%-8px)]">
            <Ellipsis className="w-6 h-6 shrink-0" />
          </span>
          <span className="max-w-full px-0.5 truncate">More</span>
        </button>
      </nav>

      {moreOpen && (
        <div
          className="m3-scrim fixed inset-0 z-50 flex items-end md:hidden motion-safe:animate-m3-fade-in"
          onClick={closeMore}
        >
          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="more-sections-title"
            onClick={(e) => e.stopPropagation()}
            className="m3-bottom-sheet w-full max-h-[85vh] overflow-y-auto px-2 pb-[calc(16px+env(safe-area-inset-bottom))] motion-safe:animate-m3-slide-up"
          >
            <div className="m3-drag-handle" aria-hidden="true" />
            <div className="flex items-center justify-between pl-4 pr-1">
              <h2 id="more-sections-title" className="type-title-lg-emph text-on-surface">All sections</h2>
              <button type="button" onClick={closeMore} className="m3-icon-btn" aria-label="Close">
                <X />
              </button>
            </div>
            <h3 className="m3-nav-rail-heading">Android Ecosystem</h3>
            <ul className="grid grid-cols-3 gap-y-2">{all.slice(0, NAV_ECOSYSTEM_COUNT).map(renderSheetItem)}</ul>
            <h3 className="m3-nav-rail-heading mt-2">Tools &amp; References</h3>
            <ul className="grid grid-cols-3 gap-y-2">{all.slice(NAV_ECOSYSTEM_COUNT).map(renderSheetItem)}</ul>
          </div>
        </div>
      )}
    </>
  );
};
