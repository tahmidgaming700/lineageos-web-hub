import React from 'react';
import {
  LayoutDashboard,
  Smartphone,
  DownloadCloud,
  Wrench,
  BookOpen,
} from 'lucide-react';
import { AppSection } from '../../types';
import { osIcon } from '../brand/OsLogo';

const AndroidTrebleIcon = osIcon('android');

interface BottomNavProps {
  currentSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentSection, onNavigate }) => {
  const items: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'devices', label: 'Devices', icon: Smartphone },
    { id: 'downloads', label: 'ROMs', icon: DownloadCloud },
    { id: 'gsi', label: 'GSI', icon: AndroidTrebleIcon },
    { id: 'toolbox', label: 'Toolbox', icon: Wrench },
    { id: 'guides', label: 'Guides', icon: BookOpen },
  ];

  return (
    <nav className="glass-strong lg:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[min(32rem,calc(100%-1.5rem))] z-40 rounded-[1.75rem] p-1.5 flex items-center justify-between gap-0.5">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = currentSection === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 min-w-0 rounded-[1.25rem] border transition-[background-color,color,transform] duration-300 cursor-pointer active:scale-95 motion-reduce:active:scale-100 ${
              isActive
                ? 'glass-selected text-slate-900 dark:text-white font-bold'
                : 'border-transparent text-slate-600 dark:text-[#a1a8b3]'
            }`}
          >
            <div
              className={`p-0.5 rounded-full transition-colors ${
                isActive ? 'text-teal-700 dark:text-teal-300' : 'bg-transparent'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-full">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
