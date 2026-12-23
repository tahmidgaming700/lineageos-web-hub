import React from 'react';
import { ExternalLink, ShieldAlert, Heart } from 'lucide-react';
import { AppSection } from '../../types';
import { OsLogo } from '../brand/OsLogo';
import { ArtworkCredits } from './ArtworkCredits';
import { IS_NATIVE_BUILD } from '../../lib/platform';
import { recoveryGuideHref } from '../../lib/recoveryGuide';

interface FooterProps {
  onNavigate: (section: AppSection) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-auto bg-surface-container-low text-on-surface-variant rounded-t-shape-xl px-5 sm:px-8 pt-10 pb-[calc(64px+96px+env(safe-area-inset-bottom))] md:pb-24 type-body-sm">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between gap-8">
        {/* Brand & Mission */}
        <div className="max-w-2xl lg:max-w-md space-y-2">
          <div className="type-title-lg-emph text-on-surface flex items-center gap-2">
            <span>DroidROM Web Hub</span>
          </div>
          <p className="type-body-md text-on-surface-variant">
            An open Android community platform providing verified LineageOS build discovery, dotOS bespoke aesthetic releases, Pixel UI / PixelOS ports, Treble GSI compatibility tooling, and browser-based firmware verification utilities.
          </p>
          <div className="type-body-sm text-on-surface-variant pt-1">
            Material 3 Expressive design. Saved items stay in your browser. The ROM Assistant answers offline from this site's guides.
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-6 type-body-md lg:shrink-0">
          <div>
            <div className="type-title-sm text-on-surface mb-3">Ecosystems</div>
            <ul className="space-y-2 pointer-coarse:space-y-0 [&_button]:text-left [&_:is(a,button)]:pointer-coarse:min-h-12 [&_:is(a,button)]:pointer-coarse:inline-flex [&_:is(a,button)]:pointer-coarse:items-center">
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('devices')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  Device Explorer
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('downloads')} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  <OsLogo os="lineageos" size={14} />
                  <span>LineageOS Builds</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dotos')} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  <OsLogo os="dotos" size={14} />
                  <span>dotOS Ecosystem</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('pixelui')} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  <OsLogo os="pixelui" size={14} />
                  <span>Pixel UI / PixelOS</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('experienceui')} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  <OsLogo os="experienceui" size={14} />
                  <span>Experience UI</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('apps')} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  <img src={`${import.meta.env.BASE_URL}assets/apps/launcher.svg`} alt="" width={14} height={14} loading="lazy" decoding="async" className="w-3.5 h-3.5 rounded-[4px]" />
                  <span>Experience apps</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('desktopos')} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  <img src={`${import.meta.env.BASE_URL}assets/desktopos/mark.svg`} alt="" width={14} height={14} loading="lazy" decoding="async" className="w-3.5 h-3.5" />
                  <span>Experience Desktop OS</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('altura')} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  <img src={`${import.meta.env.BASE_URL}assets/altura/mark.svg`} alt="" width={14} height={14} loading="lazy" decoding="async" className="w-3.5 h-3.5" />
                  <span>Altura OS</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('gsi')} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  <OsLogo os="android" size={14} />
                  <span>Treble GSI</span>
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="type-title-sm text-on-surface mb-3">Developer Tools</div>
            <ul className="space-y-2 pointer-coarse:space-y-0 [&_button]:text-left [&_:is(a,button)]:pointer-coarse:min-h-12 [&_:is(a,button)]:pointer-coarse:inline-flex [&_:is(a,button)]:pointer-coarse:items-center">
              <li>
                <button onClick={() => onNavigate('toolbox')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  SHA-256 Calculator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('toolbox')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  Build.prop Viewer
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('compatibility')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  GSI Compatibility Lab
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('recovery')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  Experience recoveries (TWRP)
                </button>
              </li>
              <li>
                <a href={recoveryGuideHref(import.meta.env.BASE_URL, IS_NATIVE_BUILD)} className="hover:text-primary hover:underline underline-offset-4">
                  Internet Recovery guide
                </a>
              </li>
              <li>
                <button onClick={() => onNavigate('recovery')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  Harmony Recovery Planner
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('guides')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  Installation Guides
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('releases')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  Release Tracker
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('archive')} className="hover:text-primary hover:underline underline-offset-4 cursor-pointer">
                  Historical Archives
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="type-title-sm text-on-surface mb-3">Upstream Projects</div>
            <ul className="space-y-2 pointer-coarse:space-y-0 [&_button]:text-left [&_:is(a,button)]:pointer-coarse:min-h-12 [&_:is(a,button)]:pointer-coarse:inline-flex [&_:is(a,button)]:pointer-coarse:items-center">
              <li>
                <a
                  href="https://download.lineageos.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-primary hover:underline underline-offset-4"
                >
                  <OsLogo os="lineageos" size={14} className="mr-0.5" />
                  LineageOS Official <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/DotOS"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-primary hover:underline underline-offset-4"
                >
                  <OsLogo os="dotos" size={14} className="mr-0.5" />
                  dotOS Project <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://pixelos.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-primary hover:underline underline-offset-4"
                >
                  <OsLogo os="pixelos" size={14} className="mr-0.5" />
                  PixelOS Official <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://lineage-archive.timschumi.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-primary hover:underline underline-offset-4"
                >
                  TimSchumi Archive <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Legal & Safety Disclaimer */}
      <div className="max-w-7xl mx-auto mt-10 pt-5 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4 type-body-sm text-on-surface-variant">
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-warning shrink-0" />
          <span>Independent community utility. Not affiliated with or endorsed by LineageOS, dotOS, PixelOS, Team Win (TWRP), Huawei, Samsung, or Google LLC. Android is a trademark of Google LLC.</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="m3-btn-tonal m3-btn-xs bg-rose-container text-on-rose-container"
          >
            <Heart className="w-4 h-4" aria-hidden="true" /> Support / Donate
          </button>
          <ArtworkCredits />
          <span>Created for the Android enthusiast community</span>
        </div>
      </div>
    </footer>
  );
};
