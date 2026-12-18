/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  DownloadCloud,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Smartphone,
  HardDrive,
  Cpu,
  Layers,
  Archive,
  Terminal,
  Shield,
  Lock,
  Zap,
  Check,
  Palette,
} from 'lucide-react';
import { AppSection } from '../../types';
import { fetchDevices, fetchBuilds } from '../../lib/api';
import { OsLogo } from '../brand/OsLogo';
import { DevicePhoto } from '../devices/DevicePhoto';
import { SupportCard } from '../support/SupportHub';

interface HomeDashboardProps {
  onNavigate: (section: AppSection, meta?: any) => void;
  onOpenSearch: () => void;
  onOpenAssistant: () => void;
  onSelectDeviceForDownload: (codename: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  onNavigate,
  onOpenSearch,
  onOpenAssistant,
  onSelectDeviceForDownload,
}) => {
  const [deviceCount, setDeviceCount] = useState<number>(641);

  useEffect(() => {
    let mounted = true;

    fetchDevices()
      .then((devs) => {
        if (mounted && devs.length > 0) setDeviceCount(devs.length);
      })
      .catch((err) => console.warn('Dashboard devices fetch error:', err));

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-16 sm:space-y-20 max-w-5xl mx-auto pb-24 text-slate-900 dark:text-white transition-colors">
      {/* =========================================================================
          SECTION 1: HERO (Umbrel "Install on your own hardware" with three LineageOS Wiki device renders)
          ========================================================================= */}
      <section className="text-center pt-6 sm:pt-10 space-y-6">
        {/* Version Badge Pill */}
        <div className="glass-chip gap-2 px-3.5 py-1.5 text-xs text-slate-800 dark:text-slate-100">
          <span className="w-2 h-2 rounded-full bg-teal-500 shadow-[0_0_0_3px_rgba(20,184,166,0.18)] motion-safe:animate-pulse" />
          <span>DroidROM Web Hub · LineageOS · dotOS · Pixel UI</span>
        </div>

        {/* Big Bold Headline */}
        <div className="space-y-1">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] text-balance">
            Install Custom Android<br />
            <span className="text-slate-500 dark:text-[#8E95A0] font-normal">on your</span><br />
            own hardware.
          </h1>
        </div>

        {/* Subhead */}
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
          The unified platform for discovering official LineageOS nightlies, dotOS bespoke aesthetic releases, Pixel UI Tensor experiences, and Project Treble GSIs with cryptographic hash validation.
        </p>

        {/* Three real supported phones (LineageOS Wiki renders) */}
        <div className="pt-2 max-w-4xl mx-auto">
          <div className="relative rounded-[2rem] overflow-hidden border border-white/10 bg-[#060708] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_4px_rgba(15,23,42,0.08),0_30px_60px_-28px_rgba(15,23,42,0.55)]">
            <div className="relative w-full aspect-[4/5] sm:aspect-16/9 bg-[radial-gradient(ellipse_at_50%_35%,rgba(45,212,191,0.16),transparent_65%)]">
              <div className="absolute inset-x-3 sm:inset-x-10 top-6 sm:top-8 bottom-32 sm:bottom-24 flex items-end justify-center gap-1 sm:gap-4">
                <DevicePhoto
                  codename="akita"
                  name="Google Pixel 8a"
                  backdrop={false}
                  eager
                  width={232}
                  height={480}
                  className="h-[84%] flex-1 min-w-0 -rotate-3 origin-bottom"
                />
                <DevicePhoto
                  codename="lemonadep"
                  name="OnePlus 9 Pro"
                  backdrop={false}
                  eager
                  width={380}
                  height={480}
                  className="h-full flex-[1.15] min-w-0 z-10"
                />
                <DevicePhoto
                  codename="a52sxq"
                  name="Samsung Galaxy A52s 5G"
                  backdrop={false}
                  eager
                  width={380}
                  height={480}
                  className="h-[84%] flex-1 min-w-0 rotate-3 origin-bottom"
                />
              </div>
            </div>
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent flex items-end p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 w-full text-white text-xs">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="font-bold flex items-center gap-1.5">
                    <OsLogo os="lineageos" size={16} loading="eager" />
                    LineageOS 21.0
                  </span>
                  <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
                  <span className="font-bold flex items-center gap-1.5">
                    <OsLogo os="dotos" size={16} loading="eager" />
                    dotOS Bespoke v5.2
                  </span>
                  <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
                  <span className="font-bold flex items-center gap-1.5">
                    <OsLogo os="pixelui" size={16} loading="eager" />
                    Pixel UI & PixelOS
                  </span>
                  <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
                  <span className="font-bold flex items-center gap-1.5">
                    <OsLogo os="experienceui" size={16} loading="eager" />
                    Experience UI
                  </span>
                </div>
                <button
                  onClick={() => onNavigate('downloads')}
                  className="glass-btn-primary text-xs px-3.5 py-1.5"
                >
                  Browse All Builds →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Four Ecosystem Cards (2 x 2 from md up) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto text-left pt-4">
          {/* Card 1: LineageOS */}
          <div
            onClick={() => onNavigate('downloads')}
            className="glass glass-interactive p-6 space-y-3 hover:border-teal-500/50 group"
          >
            <OsLogo os="lineageos" size={40} />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                LineageOS Official
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-1.5 leading-relaxed">
                Clean, unbloated AOSP with privacy protection, monthly security bulletins, and verified hardware maintenance.
              </p>
            </div>
          </div>

          {/* Card 2: dotOS */}
          <div
            onClick={() => onNavigate('dotos')}
            className="glass glass-interactive p-6 space-y-3 hover:border-red-500/50 group"
          >
            <OsLogo os="dotos" size={40} />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-300 transition-colors">
                dotOS Bespoke UI
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-1.5 leading-relaxed">
                Handcrafted Control Center, circular settings hierarchy, artistic lockscreens, and dynamic accent monetization.
              </p>
            </div>
          </div>

          {/* Card 3: Pixel UI */}
          <div
            onClick={() => onNavigate('pixelui')}
            className="glass glass-interactive p-6 space-y-3 hover:border-blue-500/50 group"
          >
            <OsLogo os="pixelui" size={40} />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                Pixel UI & PixelOS
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-1.5 leading-relaxed">
                Native Pixel Launcher, At a Glance, unlimited Google Photos cloud backups, and offline Now Playing music ID.
              </p>
            </div>
          </div>

          {/* Card 4: Experience UI */}
          <div
            onClick={() => onNavigate('experienceui')}
            className="glass glass-interactive p-6 space-y-3 hover:border-violet-500/50 group"
          >
            <OsLogo os="experienceui" size={40} />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors">
                Experience UI
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-1.5 leading-relaxed">
                One UI × Liquid Glass on LineageOS 18.1: 15 native apps, a One UI Home launcher, Desktop Mode, and a Treble GSI plus a Galaxy Tab S build.
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('apps');
              }}
              className="glass-btn-primary px-3.5 py-2 text-xs font-bold"
            >
              <img src={`${import.meta.env.BASE_URL}assets/apps/launcher.svg`} alt="" width={16} height={16} loading="lazy" decoding="async" className="w-4 h-4 rounded-[5px]" />
              <span>Get the Experience apps</span>
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: "What will our ROMs run on?" (Bento Grid with device renders)
          ========================================================================= */}
      <section className="space-y-6">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          What will our ROMs run on?
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
          {/* Bento Card 1: Google Pixel */}
          <div
            onClick={() => onSelectDeviceForDownload('akita')}
            className="glass glass-interactive p-5 sm:p-6 hover:border-teal-500/50 flex flex-col justify-between gap-5 group"
          >
            <DevicePhoto
              codename="akita"
              name="Google Pixel 8a"
              width={64}
              height={64}
              className="w-16 h-16 rounded-[1.125rem] border border-glass motion-safe:group-hover:scale-105 transition-transform duration-300"
            />
            <div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                Google Pixel
              </div>
              <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                Pixel 8a, 8 Pro, 7a, 6, 5 & 4a
              </div>
              <div className="text-[10px] text-teal-700 dark:text-teal-300 font-bold mt-1">
                LineageOS · dotOS · PixelOS
              </div>
            </div>
          </div>

          {/* Bento Card 2: Xiaomi & POCO */}
          <div
            onClick={() => onSelectDeviceForDownload('alioth')}
            className="glass glass-interactive p-5 sm:p-6 hover:border-teal-500/50 flex flex-col justify-between gap-5 group"
          >
            <DevicePhoto
              codename="alioth"
              name="POCO F3"
              width={64}
              height={64}
              className="w-16 h-16 rounded-[1.125rem] border border-glass motion-safe:group-hover:scale-105 transition-transform duration-300"
            />
            <div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                Xiaomi & POCO
              </div>
              <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                POCO F3, X3 Pro, Redmi Note 10 Pro
              </div>
              <div className="text-[10px] text-teal-700 dark:text-teal-300 font-bold mt-1">
                LineageOS · dotOS · PixelOS
              </div>
            </div>
          </div>

          {/* Bento Card 3: OnePlus Flagships */}
          <div
            onClick={() => onSelectDeviceForDownload('aston')}
            className="glass glass-interactive p-5 sm:p-6 hover:border-teal-500/50 flex flex-col justify-between gap-5 group"
          >
            <DevicePhoto
              codename="aston"
              name="OnePlus 12R"
              width={64}
              height={64}
              className="w-16 h-16 rounded-[1.125rem] border border-glass motion-safe:group-hover:scale-105 transition-transform duration-300"
            />
            <div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                OnePlus Flagships
              </div>
              <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                OnePlus 12R, 9 Pro, 8T, 7 Pro
              </div>
              <div className="text-[10px] text-teal-700 dark:text-teal-300 font-bold mt-1">
                LineageOS · dotOS · PixelOS
              </div>
            </div>
          </div>

          {/* Bento Card 4: Samsung Galaxy */}
          <div
            onClick={() => onSelectDeviceForDownload('a52sxq')}
            className="glass glass-interactive p-5 sm:p-6 hover:border-teal-500/50 flex flex-col justify-between gap-5 group"
          >
            <DevicePhoto
              codename="a52sxq"
              name="Samsung Galaxy A52s 5G"
              width={64}
              height={64}
              className="w-16 h-16 rounded-[1.125rem] border border-glass motion-safe:group-hover:scale-105 transition-transform duration-300"
            />
            <div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                Samsung Galaxy
              </div>
              <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                A52s 5G, S10, Note 10, S9
              </div>
              <div className="text-[10px] text-teal-700 dark:text-teal-300 font-bold mt-1">
                LineageOS · PixelOS Ports
              </div>
            </div>
          </div>

          {/* Bento Card 5: Treble GSI */}
          <div
            onClick={() => onNavigate('gsi')}
            className="glass glass-interactive p-5 sm:p-6 hover:border-teal-500/50 flex flex-col justify-between gap-5 group"
          >
            <OsLogo os="android" size={64} className="motion-safe:group-hover:scale-105 transition-transform duration-300" />
            <div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                Treble GSI
              </div>
              <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                Generic System Images (ARM64)
              </div>
              <div className="text-[10px] text-amber-700 dark:text-amber-300 font-bold mt-1">
                Any Treble-compliant device
              </div>
            </div>
          </div>

          {/* Bento Card 6: Something else? */}
          <div
            onClick={() => onNavigate('devices')}
            className="glass glass-interactive p-5 sm:p-6 hover:border-teal-500/50 flex flex-col justify-between gap-5 group"
          >
            <div className="glass-inset w-16 h-16 rounded-[1.125rem] flex items-center justify-center text-3xl text-teal-700 dark:text-teal-300 motion-safe:group-hover:scale-105 transition-transform duration-300">
              🔍
            </div>
            <div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                Something else?
              </div>
              <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                Browse all {deviceCount}+ devices
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-bold mt-1">
                OEMs & Legacy Archives
              </div>
            </div>
          </div>
        </div>

        {/* Featured Hardware Hero Card */}
        <div className="relative overflow-hidden p-7 sm:p-10 rounded-[2rem] bg-[radial-gradient(90%_120%_at_0%_0%,rgba(45,212,191,0.16),transparent_55%),radial-gradient(70%_100%_at_100%_100%,rgba(139,92,246,0.16),transparent_60%),linear-gradient(180deg,#14171A,#0A0B0C)] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_4px_rgba(15,23,42,0.08),0_30px_60px_-28px_rgba(15,23,42,0.5)] text-white space-y-6">
          <div className="max-w-xl space-y-3">
            <span className="text-xs font-mono font-bold tracking-wider uppercase text-teal-300">
              Verified Open Architecture
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Designed for open hardware freedom.
            </h3>
            <p className="text-xs sm:text-sm text-[#a1a8b3] leading-relaxed">
              Every build in our hub is verified against upstream source repositories with cryptographic integrity digests. Whether you prefer the clean foundation of LineageOS, the visual artistry of dotOS, or the AI perks of Pixel UI, your phone is in your control.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigate('devices')}
              className="glass-btn-primary"
            >
              Explore Verified Devices
            </button>
            <button
              onClick={() => onNavigate('dotos')}
              className="glass-btn bg-white/[0.08] bg-none hover:bg-white/[0.14] border-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              Explore dotOS
            </button>
            <button
              onClick={() => onNavigate('pixelui')}
              className="glass-btn bg-white/[0.08] bg-none hover:bg-white/[0.14] border-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              Explore Pixel UI
            </button>
            <button
              onClick={() => onNavigate('experienceui')}
              className="glass-btn bg-white/[0.08] bg-none hover:bg-white/[0.14] border-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              Explore Experience UI
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: DOWNLOADS HIGHLIGHTS (with device renders)
          ========================================================================= */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Popular Downloads
          </h2>
          <button
            onClick={() => onNavigate('downloads')}
            className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline"
          >
            See all builds →
          </button>
        </div>

        <div className="space-y-4">
          {/* Target 1: Google Pixel 8a */}
          <div className="glass p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <DevicePhoto
                  codename="akita"
                  name="Google Pixel 8a"
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-2xl border border-glass shrink-0"
                />
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Google Pixel 8a <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-300">akita</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-1 max-w-lg leading-relaxed">
                    Official LineageOS 21.0 & PixelOS Android 14 builds for Tensor G3. Full recovery, boot.img, vendor_boot, and OTA payload verification.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
              <span className="text-teal-700 dark:text-teal-300 font-bold">LineageOS 21.0 Nightly</span>
              <span>·</span>
              <span className="text-blue-700 dark:text-blue-300 font-bold">PixelOS 14 (QPR3)</span>
              <span>·</span>
              <span>Tensor G3 · 120Hz OLED</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onSelectDeviceForDownload('akita')}
                className="glass-btn-primary"
              >
                <DownloadCloud className="w-4 h-4" />
                <span>Get akita Builds</span>
              </button>

              <button
                onClick={() => onNavigate('guides')}
                className="text-xs font-semibold text-slate-600 dark:text-[#a1a8b3] hover:text-teal-700 dark:hover:text-teal-300 inline-flex items-center gap-1 ml-auto cursor-pointer transition-colors"
              >
                <span>Install guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Target 2: POCO F3 */}
          <div className="glass p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <DevicePhoto
                  codename="alioth"
                  name="POCO F3"
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-2xl border border-glass shrink-0"
                />
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    POCO F3 / Redmi K40 <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-300">alioth</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-1 max-w-lg leading-relaxed">
                    Flagship Snapdragon 870 support across LineageOS, dotOS v5.2, and PixelOS. 120Hz display refresh calibration and dual stereo audio.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
              <span className="text-teal-700 dark:text-teal-300 font-bold">LineageOS 21.0</span>
              <span>·</span>
              <span className="text-red-700 dark:text-red-300 font-bold">dotOS 5.2</span>
              <span>·</span>
              <span className="text-blue-700 dark:text-blue-300 font-bold">PixelOS 14</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onSelectDeviceForDownload('alioth')}
                className="glass-btn-primary"
              >
                <DownloadCloud className="w-4 h-4" />
                <span>Get alioth Builds</span>
              </button>

              <button
                onClick={() => onNavigate('guides')}
                className="text-xs font-semibold text-slate-600 dark:text-[#a1a8b3] hover:text-teal-700 dark:hover:text-teal-300 inline-flex items-center gap-1 ml-auto cursor-pointer transition-colors"
              >
                <span>Install guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: PHILOSOPHY & CONTROL (Matching Umbrel's "Your data, in your control")
          ========================================================================= */}
      <section className="space-y-10 pt-10 border-t border-glass-strong">
        <div className="space-y-4">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Your phone, in your <span className="italic font-serif">control</span>.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#a1a8b3] max-w-2xl leading-relaxed">
            You've been renting your digital life from surveillance-driven OEM skins and locked bootloaders. Time to own your phone with verified open-source operating systems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <div className="glass p-6 space-y-3">
            <div className="w-10 h-10 rounded-[0.875rem] bg-teal-500/12 border border-teal-600/20 dark:bg-teal-400/12 dark:border-teal-300/20 shadow-[inset_0_1px_0_0_var(--glass-specular-soft)] text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Zero Telemetry Bloat
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
              No manufacturer spyware, forced background telemetry, or unremovable third-party apps consuming RAM and battery.
            </p>
          </div>

          <div className="glass p-6 space-y-3">
            <div className="w-10 h-10 rounded-[0.875rem] bg-red-500/12 border border-red-600/20 dark:bg-red-400/12 dark:border-red-300/20 shadow-[inset_0_1px_0_0_var(--glass-specular-soft)] text-red-700 dark:text-red-300 flex items-center justify-center font-bold">
              <Palette className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Unrivaled Customization
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
              From dotOS bespoke Control Center tiles to Google Pixel Material You monetization, adapt every pixel of your interface.
            </p>
          </div>

          <div className="glass p-6 space-y-3">
            <div className="w-10 h-10 rounded-[0.875rem] bg-blue-500/12 border border-blue-600/20 dark:bg-blue-400/12 dark:border-blue-300/20 shadow-[inset_0_1px_0_0_var(--glass-specular-soft)] text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Hardware Longevity
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
              Keep your devices running smoothly years after official manufacturer support expires with modern Android updates.
            </p>
          </div>
        </div>
      </section>

      <SupportCard onOpen={() => onNavigate('support')} />
    </div>
  );
};
