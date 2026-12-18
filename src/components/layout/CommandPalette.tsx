import React, { useState, useEffect, useRef } from 'react';
import { Search, Smartphone, Wrench, BookOpen, X, ArrowRight, LifeBuoy } from 'lucide-react';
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command search palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/25 dark:bg-black/55 motion-safe:animate-[glass-fade_0.2s_ease-out]"
      onClick={onClose}
    >
      <div
        className="glass-strong w-full max-w-xl rounded-[1.75rem] overflow-hidden text-slate-900 dark:text-white flex flex-col max-h-[80vh] motion-safe:animate-[glass-pop_0.32s_cubic-bezier(0.34,1.4,0.64,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-glass">
          <Search className="w-5 h-5 text-teal-700 dark:text-teal-300 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search devices, codenames (e.g. akita, alioth), tools, guides..."
            className="w-full bg-transparent text-sm focus:outline-hidden placeholder:text-slate-500 dark:placeholder:text-[#8E95A0]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-900/5 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results Container */}
        <div className="overflow-y-auto flex-1 p-2">
          {loading && (
            <div className="py-8 text-center text-xs text-slate-600 dark:text-[#a1a8b3]">Searching ecosystem...</div>
          )}

          {!loading && query && results.length === 0 && (
            <div className="py-8 px-4 text-center text-xs text-slate-600 dark:text-[#a1a8b3]">
              No matching records found for "{query}". Try searching by codename (e.g. "shiba", "aston") or tool name.
            </div>
          )}

          {!loading && !query && (
            <div className="p-3 sm:p-4 text-xs text-slate-600 dark:text-[#a1a8b3]">
              <div className="font-semibold text-slate-700 dark:text-slate-300 mb-2">Popular Searches</div>
              <div className="flex flex-wrap gap-1.5">
                {['akita', 'alioth', 'aston', 'bramble', 'SHA-256', 'build.prop', 'GSI Flash', 'Experience apps', 'TWRP'].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => setQuery(chip)}
                    className="glass-chip px-3 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-white/90 dark:hover:bg-white/[0.12] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <div
                key={`${item.type}-${item.title}-${idx}`}
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`flex items-center justify-between p-3 rounded-[1.125rem] border cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-teal-500/12 dark:bg-teal-400/12 border-teal-600/20 dark:border-teal-300/20 text-teal-950 dark:text-teal-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                    : 'border-transparent hover:bg-white/50 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="glass-inset p-2 rounded-xl text-slate-600 dark:text-slate-300 shrink-0">
                    {item.type === 'device' && <Smartphone className="w-4 h-4 text-teal-700 dark:text-teal-300" />}
                    {item.type === 'gsi' && <OsLogo os="android" size={16} loading="eager" alt="" />}
                    {item.type === 'tool' && (item.targetSection === 'apps' || item.targetSection === 'experienceui') && (
                      <OsLogo os="experienceui" size={16} loading="eager" alt="" />
                    )}
                    {item.type === 'tool' && item.targetSection === 'recovery' && (
                      <LifeBuoy className="w-4 h-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                    )}
                    {item.type === 'tool' &&
                      item.targetSection !== 'apps' &&
                      item.targetSection !== 'experienceui' &&
                      item.targetSection !== 'recovery' && <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400" />}
                    {item.type === 'guide' && <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{item.title}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 ml-2" />
              </div>
            );
          })}
        </div>

        {/* Footer shortcuts */}
        <div className="px-5 py-2.5 border-t border-glass text-[10px] text-slate-600 dark:text-[#8E95A0] flex items-center justify-between">
          <span>Navigate with ↑ ↓ and Enter</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
