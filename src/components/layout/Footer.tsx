import React from 'react';
import { ExternalLink, ShieldAlert, Heart } from 'lucide-react';
import { AppSection } from '../../types';
import { OsLogo } from '../brand/OsLogo';
import { ArtworkCredits } from './ArtworkCredits';

interface FooterProps {
  onNavigate: (section: AppSection) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="glass mt-auto mx-2 sm:mx-4 mb-[calc(9.5rem+env(safe-area-inset-bottom))] lg:mb-[5.5rem] rounded-[2rem] px-5 sm:px-8 pt-8 pb-6 lg:pb-7 text-xs text-slate-600 dark:text-[#a1a8b3]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-8">
        {/* Brand & Mission */}
        <div className="max-w-md space-y-2">
          <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>DroidROM Web Hub</span>
          </div>
          <p className="leading-relaxed text-[11px] text-slate-600 dark:text-[#a1a8b3]">
            An open Android community platform providing verified LineageOS build discovery, dotOS bespoke aesthetic releases, Pixel UI / PixelOS ports, Treble GSI compatibility tooling, and browser-based firmware verification utilities.
          </p>
          <div className="text-[10px] text-slate-600 dark:text-[#a1a8b3] pt-1">
            Built with Puter.js and a Google Material 3-inspired design. ROM Assistant powered by Claude (via Puter).
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-[11px]">
          <div>
            <div className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Ecosystems</div>
            <ul className="space-y-1.5">
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('devices')} className="hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  Device Explorer
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('downloads')} className="inline-flex items-center gap-1.5 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  <OsLogo os="lineageos" size={14} />
                  <span>LineageOS Builds</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dotos')} className="inline-flex items-center gap-1.5 hover:text-red-600 dark:hover:text-red-400 cursor-pointer">
                  <OsLogo os="dotos" size={14} />
                  <span>dotOS Ecosystem</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('pixelui')} className="inline-flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  <OsLogo os="pixelui" size={14} />
                  <span>Pixel UI / PixelOS</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('experienceui')} className="inline-flex items-center gap-1.5 hover:text-violet-600 dark:hover:text-violet-400 cursor-pointer">
                  <OsLogo os="experienceui" size={14} />
                  <span>Experience UI</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('apps')} className="inline-flex items-center gap-1.5 hover:text-violet-600 dark:hover:text-violet-400 cursor-pointer">
                  <img src={`${import.meta.env.BASE_URL}assets/apps/launcher.svg`} alt="" width={14} height={14} loading="lazy" decoding="async" className="w-3.5 h-3.5 rounded-[4px]" />
                  <span>Experience apps</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('gsi')} className="inline-flex items-center gap-1.5 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  <OsLogo os="android" size={14} />
                  <span>Treble GSI</span>
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Developer Tools</div>
            <ul className="space-y-1.5">
              <li>
                <button onClick={() => onNavigate('toolbox')} className="hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  SHA-256 Calculator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('toolbox')} className="hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  Build.prop Viewer
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('compatibility')} className="hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  GSI Compatibility Lab
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('recovery')} className="hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  Experience recoveries (TWRP)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('recovery')} className="hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  Harmony Recovery Planner
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('guides')} className="hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer">
                  Installation Guides
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Upstream Projects</div>
            <ul className="space-y-1.5">
              <li>
                <a
                  href="https://download.lineageos.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-teal-700 dark:hover:text-teal-300"
                >
                  <OsLogo os="lineageos" size={14} className="mr-0.5" />
                  LineageOS Official <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/DotOS"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-red-600 dark:hover:text-red-400"
                >
                  <OsLogo os="dotos" size={14} className="mr-0.5" />
                  dotOS Project <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://pixelos.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <OsLogo os="pixelos" size={14} className="mr-0.5" />
                  PixelOS Official <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://lineage-archive.timschumi.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-teal-700 dark:hover:text-teal-300"
                >
                  TimSchumi Archive <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Legal & Safety Disclaimer */}
      <div className="max-w-7xl mx-auto mt-8 pt-4 border-t border-glass flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-600 dark:text-[#a1a8b3]">
        <div className="flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>Independent community utility. Not affiliated with or endorsed by LineageOS, dotOS, PixelOS, Team Win (TWRP), Huawei, Samsung, or Google LLC. Android is a trademark of Google LLC.</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-300 hover:text-rose-800 dark:hover:text-rose-200 hover:underline cursor-pointer"
          >
            <Heart className="w-3 h-3" /> Support / Donate
          </button>
          <ArtworkCredits />
          <span>Created for the Android enthusiast community</span>
        </div>
      </div>
    </footer>
  );
};
