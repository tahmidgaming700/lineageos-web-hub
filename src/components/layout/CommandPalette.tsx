import React, { useState, useEffect, useRef } from 'react';
import { Search, Smartphone, Wrench, BookOpen, X, ArrowRight, ArrowLeft, LifeBuoy } from 'lucide-react';
import { OsLogo } from '../brand/OsLogo';
import { searchGlobal, SearchResult } from '../../lib/api';
import { AppSection } from '../../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: AppSection, targetMeta?: any) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchGlobal(query);
        setResults(data);
        setSelectedIndex(0);
      } catch (err) {
        console.warn('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  const handleSelect = (item: SearchResult) => {
    onClose();
    onNavigate(item.targetSection as AppSection, item.meta);
  };

  if (!isOpen) return null;

  const resultIcon = (item: SearchResult) => {
    if (item.type === 'device') return <Smartphone className="w-5 h-5" />;
    if (item.type === 'gsi') return <OsLogo os="android" size={20} loading="eager" alt="" />;
    if (item.type === 'tool' && (item.targetSection === 'apps' || item.targetSection === 'experienceui')) {
      return <OsLogo os="experienceui" size={20} loading="eager" alt="" />;
    }
    if (item.type === 'tool' && item.targetSection === 'recovery') return <LifeBuoy className="w-5 h-5" aria-hidden="true" />;
    if (item.type === 'tool' && item.targetSection === 'altura') {
      return <img src={`${import.meta.env.BASE_URL}assets/altura/mark.svg`} alt="" width={20} height={20} className="w-5 h-5" />;
    }
    if (item.type === 'tool' && item.targetSection === 'desktopos') {
      return <img src={`${import.meta.env.BASE_URL}assets/desktopos/mark.svg`} alt="" width={20} height={20} className="w-5 h-5" />;
    }
    if (item.type === 'tool') return <Wrench className="w-5 h-5" />;
    if (item.type === 'guide') return <BookOpen className="w-5 h-5" />;
    return null;
  };

  const wellTone = (item: SearchResult) =>
    item.type === 'device'
      ? 'm3-icon-well-primary'
      : item.type === 'guide'
        ? 'm3-icon-well-tertiary'
        : item.type === 'tool' && item.targetSection !== 'apps' && item.targetSection !== 'experienceui' && item.targetSection !== 'recovery' && item.targetSection !== 'desktopos' && item.targetSection !== 'altura'
          ? ''
          : 'm3-icon-well-surface';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command search palette"
      className="m3-scrim fixed inset-0 z-50 flex items-start justify-center sm:pt-20 sm:px-4 motion-safe:animate-m3-fade-in"
      onClick={onClose}
    >
      {/* M3 search view: full screen on phones, docked below the top app bar from sm up */}
      <div
        className="m3-search-view w-full h-full rounded-none sm:h-auto sm:max-w-2xl sm:max-h-[80vh] sm:rounded-shape-xl motion-safe:animate-m3-scale-in origin-top"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="m3-search-view-header pl-1 sm:pl-5">
          <button type="button" onClick={onClose} className="m3-icon-btn sm:hidden" aria-label="Close search">
            <ArrowLeft />
          </button>
          <Search className="hidden sm:block w-6 h-6 text-on-surface shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search devices, codenames (e.g. akita, alioth), tools, guides..."
            aria-label="Search"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="m3-icon-btn" aria-label="Clear search">
              <X />
            </button>
          )}
        </div>

        {/* Results */}
        <div className="overflow-y-auto flex-1 px-2 py-2">
          {loading && (
            <div className="py-10 flex flex-col items-center gap-3 type-body-md text-on-surface-variant" role="status">
              <span className="m3-progress-circular m3-progress-circular-sm" aria-hidden="true" />
              Searching ecosystem...
            </div>
          )}

          {!loading && query && results.length === 0 && (
            <div className="py-10 px-6 text-center type-body-md text-on-surface-variant">
              No matching records found for "{query}". Try searching by codename (e.g. "shiba", "aston") or tool name.
            </div>
          )}

          {!loading && !query && (
            <div className="px-3 pt-2 pb-4">
              <div className="type-title-sm text-on-surface-variant mb-3">Popular Searches</div>
              <div className="flex flex-wrap gap-2">
                {['akita', 'alioth', 'aston', 'bramble', 'SHA-256', 'build.prop', 'GSI Flash', 'Experience apps', 'TWRP'].map((chip) => (
                  <button key={chip} type="button" onClick={() => setQuery(chip)} className="m3-chip">
                    <Search aria-hidden="true" />
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.length > 0 && (
            <ul className="m3-list py-0" role="listbox" aria-label="Search results">
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <li key={`${item.type}-${item.title}-${idx}`} role="none">
                    <div
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className="m3-list-item m3-list-item-two"
                    >
                      <span className={`m3-icon-well ${wellTone(item)}`}>{resultIcon(item)}</span>
                      <span className="m3-list-content">
                        <span className="type-title-sm truncate">{item.title}</span>
                        <span className={`type-body-md truncate ${isSelected ? 'text-on-secondary-container' : 'text-on-surface-variant'}`}>
                          {item.subtitle}
                        </span>
                      </span>
                      <ArrowRight className="w-5 h-5 shrink-0 opacity-70" aria-hidden="true" />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="hidden sm:flex px-6 py-3 border-t border-outline-variant type-body-sm text-on-surface-variant items-center justify-between">
          <span>Navigate with ↑ ↓ and Enter</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
