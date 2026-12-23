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
  Search,
} from 'lucide-react';
import { AppSection } from '../../types';
import { fetchDevices, fetchBuilds } from '../../lib/api';
import { OsLogo } from '../brand/OsLogo';
import { DevicePhoto } from '../devices/DevicePhoto';
import { SupportCard } from '../support/SupportHub';
import { NativeAppsCard } from '../apps/NativeAppsCard';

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
    <div className="space-y-12 sm:space-y-16 max-w-5xl mx-auto pb-24 text-on-surface">
      {/* =========================================================================
          SECTION 1: HERO (Umbrel "Install on your own hardware" with three LineageOS Wiki device renders)
          ========================================================================= */}
      <section className="text-center pt-6 sm:pt-10 space-y-6">
        {/* Version Badge Pill */}
        <div className="m3-tag m3-tag-secondary gap-2 px-3 py-1 type-label-lg">
          <span className="w-2 h-2 rounded-shape-full bg-primary motion-safe:animate-pulse" aria-hidden="true" />
          <span>DroidROM Web Hub · LineageOS · dotOS · Pixel UI</span>
        </div>

        {/* Big Bold Headline */}
        <div className="space-y-1">
          <h1 className="type-display-sm-emph sm:type-display-lg-emph text-balance">
            Install Custom Android<br />
            <span className="text-on-surface-variant font-normal">on your</span><br />
            <span className="text-primary">own hardware.</span>
          </h1>
        </div>

        {/* Subhead */}
        <p className="max-w-2xl mx-auto type-body-lg sm:type-title-lg text-on-surface-variant">
          The unified platform for discovering official LineageOS nightlies, dotOS bespoke aesthetic releases, Pixel UI Tensor experiences, and Project Treble GSIs with cryptographic hash validation.
        </p>

        {/* Three real supported phones (LineageOS Wiki renders). The dark device showcase keeps
            its fixed dark stage in both themes (exempt from role colours, see the M3 guide). */}
        <div className="pt-2">
          <div className="relative rounded-shape-xl-plus sm:rounded-shape-2xl overflow-hidden bg-[#060708] shadow-elevation-2">
            <div className="relative w-full aspect-[4/5] sm:aspect-16/9 bg-[radial-gradient(ellipse_at_50%_35%,color-mix(in_srgb,var(--md-sys-color-primary-fixed-dim)_18%,transparent),transparent_65%)]">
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
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent flex items-end p-4 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 w-full text-white type-label-lg-emph">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="flex items-center gap-1.5">
                    <OsLogo os="lineageos" size={16} loading="eager" />
                    LineageOS 21.0
                  </span>
                  <span className="hidden sm:inline text-white/50" aria-hidden="true">·</span>
                  <span className="flex items-center gap-1.5">
                    <OsLogo os="dotos" size={16} loading="eager" />
                    dotOS Bespoke v5.2
                  </span>
                  <span className="hidden sm:inline text-white/50" aria-hidden="true">·</span>
                  <span className="flex items-center gap-1.5">
                    <OsLogo os="pixelui" size={16} loading="eager" />
                    Pixel UI & PixelOS
                  </span>
                  <span className="hidden sm:inline text-white/50" aria-hidden="true">·</span>
                  <span className="flex items-center gap-1.5">
                    <OsLogo os="experienceui" size={16} loading="eager" />
                    Experience UI
                  </span>
                </div>
                <button
                  onClick={() => onNavigate('downloads')}
                  className="m3-btn-filled bg-primary-fixed text-on-primary-fixed"
                >
                  Browse All Builds →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Four Ecosystem Cards (2 x 2 from md up) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-left pt-4">
          {/* Card 1: LineageOS */}
          <div
            onClick={() => onNavigate('downloads')}
            className="m3-card-outlined m3-card-interactive p-6 space-y-4"
          >
            <OsLogo os="lineageos" size={48} />
            <div>
              <h3 className="type-title-md-emph text-on-surface">
                LineageOS Official
              </h3>
              <p className="type-body-md text-on-surface-variant mt-1">
                Clean, unbloated AOSP with privacy protection, monthly security bulletins, and verified hardware maintenance.
              </p>
            </div>
          </div>

          {/* Card 2: dotOS */}
          <div
            onClick={() => onNavigate('dotos')}
            className="m3-card-outlined m3-card-interactive p-6 space-y-4"
          >
            <OsLogo os="dotos" size={48} />
            <div>
              <h3 className="type-title-md-emph text-on-surface">
                dotOS Bespoke UI
              </h3>
              <p className="type-body-md text-on-surface-variant mt-1">
                Handcrafted Control Center, circular settings hierarchy, artistic lockscreens, and dynamic accent monetization.
              </p>
            </div>
          </div>

          {/* Card 3: Pixel UI */}
          <div
            onClick={() => onNavigate('pixelui')}
            className="m3-card-outlined m3-card-interactive p-6 space-y-4"
          >
            <OsLogo os="pixelui" size={48} />
            <div>
              <h3 className="type-title-md-emph text-on-surface">
                Pixel UI & PixelOS
              </h3>
              <p className="type-body-md text-on-surface-variant mt-1">
                Native Pixel Launcher, At a Glance, unlimited Google Photos cloud backups, and offline Now Playing music ID.
              </p>
            </div>
          </div>

          {/* Card 4: Experience UI */}
          <div
            onClick={() => onNavigate('experienceui')}
            className="m3-card-outlined m3-card-interactive p-6 space-y-4"
          >
            <OsLogo os="experienceui" size={48} />
            <div>
              <h3 className="type-title-md-emph text-on-surface">
                Experience UI
              </h3>
              <p className="type-body-md text-on-surface-variant mt-1">
                One UI × glass design on LineageOS 18.1: 15 native apps, a One UI Home launcher, Desktop Mode, and a Treble GSI plus a Galaxy Tab S build.
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('apps');
              }}
              className="m3-btn-tonal"
            >
              <img src={`${import.meta.env.BASE_URL}assets/apps/launcher.svg`} alt="" width={20} height={20} loading="lazy" decoding="async" className="w-5 h-5 rounded-shape-xs" />
              <span>Get the Experience apps</span>
            </button>
          </div>

          {/* Wide card: Experience Desktop OS (PCs) */}
          <div
            onClick={() => onNavigate('desktopos')}
            className="md:col-span-2 m3-card-outlined m3-card-interactive p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6"
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/desktopos/mark.svg`}
              alt=""
              width={48}
              height={48}
              loading="lazy"
              decoding="async"
              className="w-12 h-12 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 className="type-title-md-emph text-on-surface">Experience Desktop OS</h3>
              <p className="type-body-md text-on-surface-variant mt-1">
                Android 13 for x86_64 PCs with the Experience Desktop shell and apps, based on BlissOS 16.9.7 FOSS. Pre-release, not yet tested on a real PC.
              </p>
            </div>
            <span className="m3-tag m3-tag-warning shrink-0 self-start sm:self-center">Pre-release</span>
          </div>

          {/* Wide card: Altura OS (PCs, Linux) */}
          <div
            onClick={() => onNavigate('altura')}
            className="md:col-span-2 m3-card-outlined m3-card-interactive p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6"
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/altura/mark.svg`}
              alt=""
              width={48}
              height={48}
              loading="lazy"
              decoding="async"
              className="w-12 h-12 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 className="type-title-md-emph text-on-surface">Altura OS</h3>
              <p className="type-body-md text-on-surface-variant mt-1">
                A desktop OS for x86_64 PCs in the Experience UI design, on Linux and Debian 13, with your PC maker’s own logo in the boot animation. Not Android. Pre-release, not yet tested on a real PC.
              </p>
            </div>
            <span className="m3-tag m3-tag-warning shrink-0 self-start sm:self-center">Pre-release</span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: "What will our ROMs run on?" (Bento Grid with device renders)
          ========================================================================= */}
      <section className="space-y-6">
        <h2 className="type-headline-md-emph sm:type-display-sm-emph text-on-surface">
          What will our ROMs run on?
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {/* Bento Card 1: Google Pixel */}
          <div
            onClick={() => onSelectDeviceForDownload('akita')}
            className="m3-card-outlined m3-card-interactive p-4 sm:p-6 flex flex-col justify-between gap-4 group"
          >
            <DevicePhoto
              codename="akita"
              name="Google Pixel 8a"
              width={64}
              height={64}
              className="w-16 h-16 rounded-shape-lg transition-[border-radius] duration-(--md-sys-motion-spatial-default-duration) ease-spatial group-hover:rounded-shape-xl"
            />
            <div>
              <div className="type-title-sm-emph sm:type-title-md-emph text-on-surface">
                Google Pixel
              </div>
              <div className="type-body-sm text-on-surface-variant mt-0.5">
                Pixel 8a, 8 Pro, 7a, 6, 5 & 4a
              </div>
              <div className="type-label-md-emph text-primary mt-1">
                LineageOS · dotOS · PixelOS
              </div>
            </div>
          </div>

          {/* Bento Card 2: Xiaomi & POCO */}
          <div
            onClick={() => onSelectDeviceForDownload('alioth')}
            className="m3-card-outlined m3-card-interactive p-4 sm:p-6 flex flex-col justify-between gap-4 group"
          >
            <DevicePhoto
              codename="alioth"
              name="POCO F3"
              width={64}
              height={64}
              className="w-16 h-16 rounded-shape-lg transition-[border-radius] duration-(--md-sys-motion-spatial-default-duration) ease-spatial group-hover:rounded-shape-xl"
            />
            <div>
              <div className="type-title-sm-emph sm:type-title-md-emph text-on-surface">
                Xiaomi & POCO
              </div>
              <div className="type-body-sm text-on-surface-variant mt-0.5">
                POCO F3, X3 Pro, Redmi Note 10 Pro
              </div>
              <div className="type-label-md-emph text-primary mt-1">
                LineageOS · dotOS · PixelOS
              </div>
            </div>
          </div>

          {/* Bento Card 3: OnePlus Flagships */}
          <div
            onClick={() => onSelectDeviceForDownload('aston')}
            className="m3-card-outlined m3-card-interactive p-4 sm:p-6 flex flex-col justify-between gap-4 group"
          >
            <DevicePhoto
              codename="aston"
              name="OnePlus 12R"
              width={64}
              height={64}
              className="w-16 h-16 rounded-shape-lg transition-[border-radius] duration-(--md-sys-motion-spatial-default-duration) ease-spatial group-hover:rounded-shape-xl"
            />
            <div>
              <div className="type-title-sm-emph sm:type-title-md-emph text-on-surface">
                OnePlus Flagships
              </div>
              <div className="type-body-sm text-on-surface-variant mt-0.5">
                OnePlus 12R, 9 Pro, 8T, 7 Pro
              </div>
              <div className="type-label-md-emph text-primary mt-1">
                LineageOS · dotOS · PixelOS
              </div>
            </div>
          </div>

          {/* Bento Card 4: Samsung Galaxy */}
          <div
            onClick={() => onSelectDeviceForDownload('a52sxq')}
            className="m3-card-outlined m3-card-interactive p-4 sm:p-6 flex flex-col justify-between gap-4 group"
          >
            <DevicePhoto
              codename="a52sxq"
              name="Samsung Galaxy A52s 5G"
              width={64}
              height={64}
              className="w-16 h-16 rounded-shape-lg transition-[border-radius] duration-(--md-sys-motion-spatial-default-duration) ease-spatial group-hover:rounded-shape-xl"
            />
            <div>
              <div className="type-title-sm-emph sm:type-title-md-emph text-on-surface">
                Samsung Galaxy
              </div>
              <div className="type-body-sm text-on-surface-variant mt-0.5">
                A52s 5G, S10, Note 10, S9
              </div>
              <div className="type-label-md-emph text-primary mt-1">
                LineageOS · PixelOS Ports
              </div>
            </div>
          </div>

          {/* Bento Card 5: Treble GSI */}
          <div
            onClick={() => onNavigate('gsi')}
            className="m3-card-outlined m3-card-interactive p-4 sm:p-6 flex flex-col justify-between gap-4 group"
          >
            <OsLogo os="android" size={64} />
            <div>
              <div className="type-title-sm-emph sm:type-title-md-emph text-on-surface">
                Treble GSI
              </div>
              <div className="type-body-sm text-on-surface-variant mt-0.5">
                Generic System Images (ARM64)
              </div>
              <div className="type-label-md-emph text-warning mt-1">
                Any Treble-compliant device
              </div>
            </div>
          </div>

          {/* Bento Card 6: Something else? */}
          <div
            onClick={() => onNavigate('devices')}
            className="m3-card-outlined m3-card-interactive p-4 sm:p-6 flex flex-col justify-between gap-4 group"
          >
            <div className="m3-icon-well m3-icon-well-primary m3-shape-cookie w-16 h-16 transition-transform duration-(--md-sys-motion-spatial-default-duration) ease-spatial motion-safe:group-hover:scale-110" aria-hidden="true">
              <Search className="w-7 h-7" />
            </div>
            <div>
              <div className="type-title-sm-emph sm:type-title-md-emph text-on-surface">
                Something else?
              </div>
              <div className="type-body-sm text-on-surface-variant mt-0.5">
                Browse all {deviceCount}+ devices
              </div>
              <div className="type-label-md-emph text-on-surface-variant mt-1">
                OEMs & Legacy Archives
              </div>
            </div>
          </div>
        </div>

        {/* Featured Hardware Hero Card */}
        <div className="m3-pane relative overflow-hidden rounded-shape-xl-plus sm:rounded-shape-2xl p-6 sm:p-12">
          <div
            className="hidden md:flex absolute right-8 lg:right-12 top-1/2 -translate-y-1/2 w-40 h-40 lg:w-48 lg:h-48 m3-shape-sunny bg-primary-container text-on-primary-container items-center justify-center motion-safe:animate-m3-scale-in"
            aria-hidden="true"
          >
            <ShieldCheck className="w-16 h-16 lg:w-20 lg:h-20" strokeWidth={1.5} />
          </div>

          <div className="relative space-y-6 md:pr-48 lg:pr-60">
            <div className="max-w-xl space-y-3">
              <span className="type-label-lg-emph text-primary">
                Verified open architecture
              </span>
              <h3 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface">
                Designed for open hardware freedom.
              </h3>
              <p className="type-body-md sm:type-body-lg text-on-surface-variant">
                Every build in our hub is verified against upstream source repositories with cryptographic integrity digests. Whether you prefer the clean foundation of LineageOS, the visual artistry of dotOS, or the AI perks of Pixel UI, your phone is in your control.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('devices')}
                className="m3-btn-filled m3-btn-md"
              >
                Explore Verified Devices
              </button>
              <div className="m3-btn-group flex-wrap">
                <button
                  onClick={() => onNavigate('dotos')}
                  className="m3-btn-tonal"
                >
                  Explore dotOS
                </button>
                <button
                  onClick={() => onNavigate('pixelui')}
                  className="m3-btn-tonal"
                >
                  Explore Pixel UI
                </button>
                <button
                  onClick={() => onNavigate('experienceui')}
                  className="m3-btn-tonal"
                >
                  Explore Experience UI
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: DOWNLOADS HIGHLIGHTS (with device renders)
          ========================================================================= */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="type-headline-md-emph sm:type-display-sm-emph text-on-surface">
            Popular Downloads
          </h2>
          <button
            onClick={() => onNavigate('downloads')}
            className="m3-btn-text shrink-0"
          >
            See all builds →
          </button>
        </div>

        <div className="space-y-4">
          {/* Target 1: Google Pixel 8a */}
          <div className="m3-card-elevated p-4 sm:p-6 space-y-4">
            <div className="flex items-start gap-4">
              <DevicePhoto
                codename="akita"
                name="Google Pixel 8a"
                width={64}
                height={64}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-shape-lg shrink-0"
              />
              <div className="min-w-0">
                <h3 className="type-title-lg-emph text-on-surface">
                  Google Pixel 8a <span className="font-mono type-label-lg text-primary">akita</span>
                </h3>
                <p className="type-body-md text-on-surface-variant mt-1 max-w-lg">
                  Official LineageOS 21.0 & PixelOS Android 14 builds for Tensor G3. Full recovery, boot.img, vendor_boot, and OTA payload verification.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono">
              <span className="m3-tag m3-tag-primary">LineageOS 21.0 Nightly</span>
              <span className="m3-tag m3-tag-info">PixelOS 14 (QPR3)</span>
              <span className="m3-tag m3-tag-outline">Tensor G3 · 120Hz OLED</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onSelectDeviceForDownload('akita')}
                className="m3-btn-filled"
              >
                <DownloadCloud />
                <span>Get akita Builds</span>
              </button>

              <button
                onClick={() => onNavigate('guides')}
                className="m3-btn-text ml-auto"
              >
                <span>Install guide</span>
                <ArrowRight />
              </button>
            </div>
          </div>

          {/* Target 2: POCO F3 */}
          <div className="m3-card-elevated p-4 sm:p-6 space-y-4">
            <div className="flex items-start gap-4">
              <DevicePhoto
                codename="alioth"
                name="POCO F3"
                width={64}
                height={64}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-shape-lg shrink-0"
              />
              <div className="min-w-0">
                <h3 className="type-title-lg-emph text-on-surface">
                  POCO F3 / Redmi K40 <span className="font-mono type-label-lg text-primary">alioth</span>
                </h3>
                <p className="type-body-md text-on-surface-variant mt-1 max-w-lg">
                  Flagship Snapdragon 870 support across LineageOS, dotOS v5.2, and PixelOS. 120Hz display refresh calibration and dual stereo audio.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono">
              <span className="m3-tag m3-tag-primary">LineageOS 21.0</span>
              <span className="m3-tag m3-tag-rose">dotOS 5.2</span>
              <span className="m3-tag m3-tag-info">PixelOS 14</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onSelectDeviceForDownload('alioth')}
                className="m3-btn-filled"
              >
                <DownloadCloud />
                <span>Get alioth Builds</span>
              </button>

              <button
                onClick={() => onNavigate('guides')}
                className="m3-btn-text ml-auto"
              >
                <span>Install guide</span>
                <ArrowRight />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: PHILOSOPHY & CONTROL (Matching Umbrel's "Your data, in your control")
          ========================================================================= */}
      <section className="space-y-8 pt-12 border-t border-outline-variant">
        <div className="space-y-4">
          <h2 className="type-headline-lg-emph sm:type-display-md-emph text-on-surface">
            Your phone, in your <span className="italic text-primary">control</span>.
          </h2>
          <p className="type-body-lg text-on-surface-variant max-w-2xl">
            You've been renting your digital life from surveillance-driven OEM skins and locked bootloaders. Time to own your phone with verified open-source operating systems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          <div className="m3-pane p-6 space-y-3">
            <div className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="type-title-md-emph text-on-surface">
              Zero Telemetry Bloat
            </h3>
            <p className="type-body-md text-on-surface-variant">
              No manufacturer spyware, forced background telemetry, or unremovable third-party apps consuming RAM and battery.
            </p>
          </div>

          <div className="m3-pane p-6 space-y-3">
            <div className="m3-icon-well m3-icon-well-tertiary w-12 h-12 rounded-shape-lg">
              <Palette className="w-6 h-6" />
            </div>
            <h3 className="type-title-md-emph text-on-surface">
              Unrivaled Customization
            </h3>
            <p className="type-body-md text-on-surface-variant">
              From dotOS bespoke Control Center tiles to Google Pixel Material You monetization, adapt every pixel of your interface.
            </p>
          </div>

          <div className="m3-pane p-6 space-y-3">
            <div className="m3-icon-well  w-12 h-12 rounded-shape-lg">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="type-title-md-emph text-on-surface">
              Hardware Longevity
            </h3>
            <p className="type-body-md text-on-surface-variant">
              Keep your devices running smoothly years after official manufacturer support expires with modern Android updates.
            </p>
          </div>
        </div>
      </section>

      <NativeAppsCard />

      <SupportCard onOpen={() => onNavigate('support')} />
    </div>
  );
};
