/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  DownloadCloud,
  Search,
  Copy,
  Check,
  ShieldCheck,
  ExternalLink,
  Archive,
  AlertCircle,
  FileCode,
  Calendar,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
} from 'lucide-react';
import { LineageBuild, LineageDevice, CustomRomId } from '../../types';
import { fetchBuilds, fetchDevices } from '../../lib/api';
import { DevicePhoto } from '../devices/DevicePhoto';
import { OsLogo } from '../brand/OsLogo';
import { DOTOS_BUILDS } from '../../data/dotosData';
import { PIXEL_UI_BUILDS } from '../../data/pixeluiData';

interface RomDownloadCenterProps {
  initialCodename?: string;
  onNavigateToArchive: (codename: string) => void;
  onNavigateToVerifier: (expectedHash: string, filename: string) => void;
  bookmarkedBuilds: any[];
  onToggleBookmarkBuild: (buildInfo: any) => void;
}

export const RomDownloadCenter: React.FC<RomDownloadCenterProps> = ({
  initialCodename = 'akita',
  onNavigateToArchive,
  onNavigateToVerifier,
  bookmarkedBuilds,
  onToggleBookmarkBuild,
}) => {
  const [selectedRom, setSelectedRom] = useState<CustomRomId>('lineageos');
  const [deviceCodename, setDeviceCodename] = useState<string>(initialCodename);
  const [searchInput, setSearchInput] = useState<string>(initialCodename);
  const [availableDevices, setAvailableDevices] = useState<LineageDevice[]>([]);
  const [builds, setBuilds] = useState<LineageBuild[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  useEffect(() => {
    fetchDevices()
      .then(setAvailableDevices)
      .catch((err) => console.warn('Failed to load device list:', err));
  }, []);

  useEffect(() => {
    if (initialCodename) {
      setDeviceCodename(initialCodename);
      setSearchInput(initialCodename);
    }
  }, [initialCodename]);

  useEffect(() => {
    if (!deviceCodename) return;

    let mounted = true;
    setLoading(true);
    setError(null);

    fetchBuilds(deviceCodename)
      .then((data) => {
        if (mounted) {
          setBuilds(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message || 'Could not load official builds for this device');
          setBuilds([]);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [deviceCodename]);

  const handleSelectDevice = (code: string) => {
    setDeviceCodename(code);
    setSearchInput(code);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const currentDevice = availableDevices.find(
    (d) => d.model.toLowerCase() === deviceCodename.toLowerCase()
  );

  // Filter dotOS builds for current device
  const deviceDotOsBuilds = DOTOS_BUILDS.filter(
    (b) => b.device.toLowerCase() === deviceCodename.toLowerCase()
  );

  // Filter Pixel UI builds for current device
  const devicePixelUiBuilds = PIXEL_UI_BUILDS.filter(
    (b) => b.device.toLowerCase() === deviceCodename.toLowerCase()
  );

  // Glass styling helpers (visual only).
  const romTabClass = (active: boolean) =>
    `px-2 sm:px-4 py-2.5 sm:py-2 rounded-[1.125rem] sm:rounded-full border text-[11px] sm:text-xs leading-tight font-bold text-center transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
      active
        ? 'glass-selected text-slate-900 dark:text-white'
        : 'border-transparent text-slate-600 dark:text-[#a1a8b3] hover:text-slate-900 dark:hover:text-white hover:bg-white/55 dark:hover:bg-white/[0.06]'
    }`;
  const buildCardClass = 'glass rounded-[1.75rem] p-6 sm:p-8 space-y-5';
  const emptyCardClass = 'glass rounded-[1.75rem] p-8 sm:p-10 text-center space-y-3';
  const digestWellClass =
    'glass-inset p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs';
  const copyBtnClass = 'glass-btn px-3 py-1 text-[11px] gap-1 shrink-0 self-start sm:self-auto';
  const featureChipClass = 'glass-chip leading-snug text-slate-700 dark:text-slate-300';

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20 text-slate-900 dark:text-white transition-colors">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Downloads
        </h1>
        <p className="text-xs sm:text-sm text-glass-muted">
          Official builds with cryptographic integrity digests for LineageOS, dotOS, and Pixel UI.
        </p>
      </div>

      {/* ROM Selector Tabs (glass segmented control) */}
      <div className="glass rounded-[1.5rem] sm:rounded-full grid grid-cols-3 sm:flex sm:flex-wrap items-stretch sm:items-center gap-1 p-1.5 w-full sm:w-fit max-w-full">
        <button
          onClick={() => setSelectedRom('lineageos')}
          className={romTabClass(selectedRom === 'lineageos')}
        >
          <OsLogo os="lineageos" size={16} loading="eager" />
          <span>LineageOS Official</span>
        </button>
        <button
          onClick={() => setSelectedRom('dotos')}
          className={romTabClass(selectedRom === 'dotos')}
        >
          <OsLogo os="dotos" size={16} loading="eager" />
          <span>dotOS Bespoke</span>
        </button>
        <button
          onClick={() => setSelectedRom('pixelui')}
          className={romTabClass(selectedRom === 'pixelui')}
        >
          <OsLogo os="pixelui" size={16} loading="eager" />
          <span>Pixel UI / PixelOS</span>
        </button>
      </div>

      {/* Target Device Selector Bar with the device's wiki render */}
      <div className="glass rounded-[2rem] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Device render from the LineageOS Wiki */}
          <div className="glass-inset w-28 sm:w-32 aspect-square rounded-[1.25rem] overflow-hidden relative shrink-0">
            <DevicePhoto
              codename={currentDevice?.model ?? deviceCodename}
              name={currentDevice?.name}
              className="w-full h-full"
              eager
              backdrop={false}
            />
            <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-slate-900/80 border border-white/15 text-[9px] font-mono text-white">
              {deviceCodename}
            </div>
          </div>

          <div className="flex-1 space-y-4 w-full">
            <div className="text-xs font-bold uppercase tracking-wider text-glass-muted">
              Target Device Hardware
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-[#8E95A0] pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchInput.trim()) {
                      handleSelectDevice(searchInput.trim());
                    }
                  }}
                  placeholder="Enter device codename (e.g. akita, alioth, sweet, kebab)..."
                  className="glass-input w-full pl-11 pr-24 py-3 rounded-full text-xs sm:text-sm"
                />
                <button
                  onClick={() => searchInput.trim() && handleSelectDevice(searchInput.trim())}
                  className="glass-btn-primary absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 text-xs font-bold"
                >
                  Select
                </button>
              </div>

              {/* Quick select pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible sm:flex-wrap text-xs -my-1 py-1 -mx-6 px-6 max-sm:pr-10 max-sm:scroll-fade-x sm:-m-1 sm:p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {['akita', 'alioth', 'sweet', 'kebab', 'vayu', 'bramble'].map((code) => (
                  <button
                    key={code}
                    onClick={() => handleSelectDevice(code)}
                    className={`px-3 py-2 rounded-full border font-mono text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                      deviceCodename.toLowerCase() === code
                        ? 'glass-selected text-slate-900 dark:text-white font-bold'
                        : 'glass-chip text-slate-600 dark:text-[#a1a8b3] hover:text-slate-900 dark:hover:text-white hover:bg-white/85 dark:hover:bg-white/[0.12]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            {/* Current Device Details Strip */}
            {currentDevice && (
              <div className="pt-3 border-t border-glass flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                    {currentDevice.name}
                  </span>
                  <span className="text-glass-subtle">·</span>
                  <span className="text-glass-muted">{currentDevice.oem}</span>
                  <span className="text-glass-subtle">·</span>
                  <span className="font-mono text-teal-700 dark:text-teal-300 font-bold">{currentDevice.model}</span>
                  {currentDevice.cpu && (
                    <>
                      <span className="text-glass-subtle">·</span>
                      <span className="text-glass-muted">{currentDevice.cpu}</span>
                    </>
                  )}
                  {currentDevice.screen && (
                    <>
                      <span className="text-glass-subtle">·</span>
                      <span className="text-glass-muted">{currentDevice.screen}</span>
                    </>
                  )}
                </div>

                {currentDevice.wiki_url && (
                  <a
                    href={currentDevice.wiki_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-300 font-semibold hover:underline"
                  >
                    <span>Wiki & Specs</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* VIEW 1: LINEAGEOS */}
      {selectedRom === 'lineageos' && (
        <>
          {loading && (
            <div className="glass rounded-[1.75rem] p-12 sm:p-16 text-center text-xs text-glass-muted space-y-3">
              <div className="w-7 h-7 border-2 border-teal-600 dark:border-teal-300 border-t-transparent dark:border-t-transparent rounded-full motion-safe:animate-spin mx-auto" />
              <div>Contacting official LineageOS build cluster for {deviceCodename}...</div>
            </div>
          )}

          {!loading && (error || builds.length === 0) && (
            <div className="glass rounded-[1.75rem] p-8 sm:p-10 text-center space-y-4">
              <div className="glass-inset w-16 h-16 rounded-[1.125rem] mx-auto flex items-center justify-center bg-amber-500/12 border-amber-600/25 dark:bg-amber-400/10 dark:border-amber-300/20">
                <AlertCircle className="w-8 h-8 text-amber-600 dark:text-amber-300" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  No Current Official LineageOS Nightlies for "{deviceCodename}"
                </h3>
                <p className="text-xs text-glass-muted max-w-md mx-auto leading-relaxed">
                  LineageOS only builds current nightlies for active branches. Discontinued devices are preserved in the TimSchumi Historical Archive, or you can check dotOS and Pixel UI tabs above!
                </p>
              </div>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={() => onNavigateToArchive(deviceCodename)}
                  className="glass-btn-primary max-w-full whitespace-normal text-center"
                >
                  <Archive className="w-4 h-4 shrink-0" />
                  <span>Search Historical Archive for {deviceCodename}</span>
                </button>
              </div>
            </div>
          )}

          {!loading && builds.length > 0 && (
            <div className="space-y-5">
              <div className="text-xs font-bold text-glass-muted uppercase tracking-wider">
                Available LineageOS Nightly Releases ({builds.length})
              </div>

              {builds.map((build, index) => {
                const romZip = build.files.find((f) => f.filename.endsWith('.zip')) || build.files[0];
                const companionFiles = build.files.filter((f) => f.filename !== romZip.filename);
                const isBookmarked = bookmarkedBuilds.some((b) => b.filename === romZip.filename);

                const romSizeFormatted = romZip.size
                  ? (romZip.size / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
                  : 'Unknown';

                return (
                  <div
                    key={build.datetime || index}
                    className={buildCardClass}
                  >
                    {/* Header row */}
                    <div className="flex items-start sm:items-center justify-between gap-3 pb-4 border-b border-glass">
                      <div className="flex items-center gap-3 min-w-0">
                        <OsLogo os="lineageos" size={40} />
                        <div className="min-w-0">
                          <div className="text-base font-bold text-slate-900 dark:text-white">
                            LineageOS {build.version || '21.0'} Nightly · {build.date}
                          </div>
                          <div className="text-xs text-glass-muted font-mono mt-0.5">
                            {deviceCodename} · SDK {romZip.os_sdk_level || 34} · Patch {romZip.os_patch_level || 'Latest'}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          onToggleBookmarkBuild({
                            codename: deviceCodename,
                            filename: romZip.filename,
                            version: build.version || 'Nightly',
                            date: build.date,
                            url: romZip.url,
                            romType: 'lineageos',
                          })
                        }
                        className="glass-btn p-2.5 shrink-0 text-slate-600 dark:text-[#a1a8b3] hover:text-teal-700 dark:hover:text-teal-300"
                        title={isBookmarked ? 'Remove bookmark' : 'Bookmark build'}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="w-5 h-5 text-teal-700 dark:text-teal-300 fill-teal-600/20" />
                        ) : (
                          <Bookmark className="w-5 h-5" />
                        )}
                      </button>
                    </div>

                    {/* Primary ROM Image metadata & Pill Buttons */}
                    <div className="space-y-3">
                      <div className="text-xs text-glass-muted font-mono">
                        ROM ZIP · {romSizeFormatted} · Signed Official Package
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {romZip.url && (
                          <a
                            href={romZip.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-btn-primary"
                          >
                            <DownloadCloud className="w-4 h-4" />
                            <span>Download LineageOS 21.0</span>
                          </a>
                        )}

                        {/* Quick Companion Flash Images */}
                        {companionFiles.slice(0, 2).map((comp) => (
                          <a
                            key={comp.filename}
                            href={comp.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-btn max-w-full min-w-0"
                          >
                            <DownloadCloud className="w-4 h-4 shrink-0" />
                            <span className="truncate">{comp.filename}</span>
                          </a>
                        ))}

                        <button
                          onClick={() => onNavigateToVerifier(romZip.sha256 || '', romZip.filename)}
                          className="text-xs font-semibold text-slate-600 dark:text-[#a1a8b3] hover:text-teal-700 dark:hover:text-teal-300 transition-colors inline-flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <span>Verify Checksum</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* SHA-256 Digest Bar */}
                    {romZip.sha256 && (
                      <div className={digestWellClass}>
                        <div className="flex items-center gap-2 min-w-0">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="font-mono text-[10px] text-glass-muted uppercase font-bold shrink-0">SHA-256:</span>
                          <code className="font-mono text-[11px] text-slate-800 dark:text-slate-200 truncate select-all">
                            {romZip.sha256}
                          </code>
                        </div>

                        <button
                          onClick={() => handleCopy(romZip.sha256!)}
                          className={copyBtnClass}
                        >
                          {copiedHash === romZip.sha256 ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Hash</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* VIEW 2: DOTOS */}
      {selectedRom === 'dotos' && (
        <div className="space-y-5">
          <div className="glass rounded-[1.75rem] p-6 space-y-2 bg-linear-to-r from-red-500/12 via-amber-500/6 to-transparent dark:from-red-500/14 dark:via-amber-500/5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <OsLogo os="dotos" size={24} />
              <span>dotOS for {currentDevice?.name || deviceCodename}</span>
            </h2>
            <p className="text-xs text-glass-muted">
              DroidOnTime OS delivers bespoke SystemUI aesthetics, circular categories, and ambient art lockscreens.
            </p>
          </div>

          {deviceDotOsBuilds.length === 0 ? (
            <div className={emptyCardClass}>
              <OsLogo os="dotos" size={32} className="mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No Specific dotOS Port Found for "{deviceCodename}"
              </h3>
              <p className="text-xs text-glass-muted max-w-md mx-auto leading-relaxed">
                dotOS is officially verified on popular models including alioth, sweet, vayu, redfin, bramble, sunfish, and kebab. You can explore all dotOS releases or flash a Generic System Image (GSI).
              </p>
            </div>
          ) : (
            deviceDotOsBuilds.map((build) => (
              <div
                key={build.id}
                className={buildCardClass}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-glass">
                  <div className="flex items-center gap-3 min-w-0">
                    <OsLogo os="dotos" size={40} />
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900 dark:text-white">
                        dotOS v{build.version} ({build.androidVersion}) · {build.releaseDate}
                      </div>
                      <div className="text-xs text-glass-muted font-mono mt-0.5 break-all">
                        {build.filename} · {build.fileSize} · {build.packageType}
                      </div>
                    </div>
                  </div>

                  <a
                    href={build.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-btn-primary self-start sm:self-auto shrink-0"
                  >
                    <DownloadCloud className="w-4 h-4" />
                    <span>Download dotOS ({build.fileSize})</span>
                  </a>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {build.features.map((feat, i) => (
                    <span key={i} className={featureChipClass}>
                      {feat}
                    </span>
                  ))}
                </div>

                {build.sha256 && (
                  <div className={digestWellClass}>
                    <div className="flex items-center gap-2 min-w-0">
                      <ShieldCheck className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                      <span className="font-mono text-[10px] text-glass-muted uppercase font-bold shrink-0">SHA-256:</span>
                      <code className="font-mono text-[11px] text-slate-800 dark:text-slate-200 truncate select-all">
                        {build.sha256}
                      </code>
                    </div>

                    <button
                      onClick={() => handleCopy(build.sha256!)}
                      className={copyBtnClass}
                    >
                      {copiedHash === build.sha256 ? 'Copied' : 'Copy Hash'}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* VIEW 3: PIXEL UI */}
      {selectedRom === 'pixelui' && (
        <div className="space-y-5">
          <div className="glass rounded-[1.75rem] p-6 space-y-2 bg-linear-to-r from-blue-500/12 via-teal-500/6 to-transparent dark:from-blue-500/14 dark:via-teal-500/5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <OsLogo os="pixelui" size={24} />
              <span>Pixel UI & PixelOS for {currentDevice?.name || deviceCodename}</span>
            </h2>
            <p className="text-xs text-glass-muted">
              Full Google Pixel experience: Pixel Launcher, At a Glance, unlimited Google Photos backup, and offline Now Playing.
            </p>
          </div>

          {devicePixelUiBuilds.length === 0 ? (
            <div className={emptyCardClass}>
              <OsLogo os="pixelui" size={32} className="mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No Specific PixelOS Port Found for "{deviceCodename}"
              </h3>
              <p className="text-xs text-glass-muted max-w-md mx-auto leading-relaxed">
                PixelOS is officially verified on models including akita, shiba, panther, alioth, sweet, vayu, marble, and kebab. You can also flash a Pixel GSI via Treble.
              </p>
            </div>
          ) : (
            devicePixelUiBuilds.map((build) => (
              <div
                key={build.id}
                className={buildCardClass}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-glass">
                  <div className="flex items-center gap-3 min-w-0">
                    <OsLogo os="pixelui" size={40} />
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900 dark:text-white">
                        {build.romName} · {build.version} · {build.releaseDate}
                      </div>
                      <div className="text-xs text-glass-muted font-mono mt-0.5 break-all">
                        {build.filename} · {build.fileSize}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={build.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-btn-primary"
                    >
                      <DownloadCloud className="w-4 h-4" />
                      <span>Download {build.romName}</span>
                    </a>
                    {build.recoveryUrl && (
                      <a
                        href={build.recoveryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-btn"
                      >
                        <span>Recovery</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {build.features.map((feat, i) => (
                    <span key={i} className={featureChipClass}>
                      {feat}
                    </span>
                  ))}
                </div>

                {build.sha256 && (
                  <div className={digestWellClass}>
                    <div className="flex items-center gap-2 min-w-0">
                      <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span className="font-mono text-[10px] text-glass-muted uppercase font-bold shrink-0">SHA-256:</span>
                      <code className="font-mono text-[11px] text-slate-800 dark:text-slate-200 truncate select-all">
                        {build.sha256}
                      </code>
                    </div>

                    <button
                      onClick={() => handleCopy(build.sha256!)}
                      className={copyBtnClass}
                    >
                      {copiedHash === build.sha256 ? 'Copied' : 'Copy Hash'}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
