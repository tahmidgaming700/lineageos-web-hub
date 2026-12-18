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

  // Material 3 Expressive styling helpers (visual only).
  const romTabClass =
    'm3-btn-tonal m3-btn-md max-sm:flex-1 max-sm:basis-0 max-sm:flex-col max-sm:gap-1 max-sm:px-2 max-sm:py-2 max-sm:whitespace-normal max-sm:type-label-md text-center';
  const buildCardClass = 'm3-pane p-5 sm:p-8 space-y-5';
  const emptyCardClass = 'm3-pane p-8 sm:p-10 text-center space-y-3';
  const digestWellClass =
    'm3-tile p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 type-body-sm';
  const copyBtnClass = 'm3-btn-tonal m3-btn-xs shrink-0 self-start sm:self-auto';
  const featureChipClass = 'm3-tag whitespace-normal';
  const digestLabelClass = 'font-mono type-label-sm text-on-surface-variant shrink-0';
  const digestCodeClass = 'font-mono type-body-sm text-on-surface truncate select-all';

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20 text-on-surface">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
            <DownloadCloud className="w-6 h-6" />
          </span>
          <span>Downloads</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          Official builds with cryptographic integrity digests for LineageOS, dotOS, and Pixel UI.
        </p>
      </div>

      {/* ROM selector: connected button group */}
      <div className="m3-btn-group-connected w-full sm:w-auto max-w-full">
        <button
          onClick={() => setSelectedRom('lineageos')}
          aria-pressed={selectedRom === 'lineageos'}
          className={romTabClass}
        >
          <OsLogo os="lineageos" size={20} loading="eager" />
          <span>LineageOS Official</span>
        </button>
        <button
          onClick={() => setSelectedRom('dotos')}
          aria-pressed={selectedRom === 'dotos'}
          className={romTabClass}
        >
          <OsLogo os="dotos" size={20} loading="eager" />
          <span>dotOS Bespoke</span>
        </button>
        <button
          onClick={() => setSelectedRom('pixelui')}
          aria-pressed={selectedRom === 'pixelui'}
          className={romTabClass}
        >
          <OsLogo os="pixelui" size={20} loading="eager" />
          <span>Pixel UI / PixelOS</span>
        </button>
      </div>

      {/* Target Device Selector Bar with the device's wiki render */}
      <div className="m3-pane p-5 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Device render from the LineageOS Wiki */}
          <div className="bg-surface-container-high rounded-shape-xl w-28 sm:w-32 aspect-square overflow-hidden relative shrink-0">
            <DevicePhoto
              codename={currentDevice?.model ?? deviceCodename}
              name={currentDevice?.name}
              className="w-full h-full"
              eager
              backdrop={false}
            />
            <div className="absolute bottom-1.5 right-1.5 px-2 rounded-shape-full bg-inverse-surface text-inverse-on-surface type-label-sm font-mono">
              {deviceCodename}
            </div>
          </div>

          <div className="flex-1 space-y-4 w-full min-w-0">
            <div className="type-title-sm text-on-surface-variant">
              Target Device Hardware
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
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
                  className="m3-field-search w-full pl-12 pr-24 type-body-md"
                />
                <button
                  onClick={() => searchInput.trim() && handleSelectDevice(searchInput.trim())}
                  className="m3-btn-filled m3-btn-xs absolute right-2 top-1/2 -translate-y-1/2"
                >
                  Select
                </button>
              </div>

              {/* Quick select chips */}
              <div className="flex items-center gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap -my-1 py-1 -mx-5 px-5 max-sm:pr-10 max-sm:scroll-fade-x sm:-m-1 sm:p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {['akita', 'alioth', 'sweet', 'kebab', 'vayu', 'bramble'].map((code) => (
                  <button
                    key={code}
                    onClick={() => handleSelectDevice(code)}
                    aria-pressed={deviceCodename.toLowerCase() === code}
                    className="m3-chip-filter shrink-0 font-mono"
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            {/* Current Device Details Strip */}
            {currentDevice && (
              <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-3 type-body-sm">
                <div className="flex items-center gap-2 flex-wrap text-on-surface-variant">
                  <span className="type-title-sm-emph text-on-surface">
                    {currentDevice.name}
                  </span>
                  <span>·</span>
                  <span>{currentDevice.oem}</span>
                  <span>·</span>
                  <span className="font-mono text-primary font-bold">{currentDevice.model}</span>
                  {currentDevice.cpu && (
                    <>
                      <span>·</span>
                      <span>{currentDevice.cpu}</span>
                    </>
                  )}
                  {currentDevice.screen && (
                    <>
                      <span>·</span>
                      <span>{currentDevice.screen}</span>
                    </>
                  )}
                </div>

                {currentDevice.wiki_url && (
                  <a
                    href={currentDevice.wiki_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="m3-btn-text m3-btn-xs"
                  >
                    <span>Wiki & Specs</span>
                    <ExternalLink />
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
            <div className="m3-pane p-12 sm:p-16 text-center type-body-md text-on-surface-variant space-y-4">
              <div className="m3-progress-wavy w-40 mx-auto" aria-hidden="true" />
              <div>Contacting official LineageOS build cluster for {deviceCodename}...</div>
            </div>
          )}

          {!loading && (error || builds.length === 0) && (
            <div className="m3-pane p-8 sm:p-10 text-center space-y-4">
              <div className="m3-shape-cookie w-20 h-20 mx-auto flex items-center justify-center bg-warning-container text-on-warning-container">
                <AlertCircle className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h3 className="type-title-lg-emph text-on-surface text-balance">
                  No Current Official LineageOS Nightlies for "{deviceCodename}"
                </h3>
                <p className="type-body-md text-on-surface-variant max-w-md mx-auto">
                  LineageOS only builds current nightlies for active branches. Discontinued devices are preserved in the TimSchumi Historical Archive, or you can check dotOS and Pixel UI tabs above!
                </p>
              </div>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={() => onNavigateToArchive(deviceCodename)}
                  className="m3-btn-filled max-w-full whitespace-normal text-center h-auto py-2"
                >
                  <Archive className="shrink-0" />
                  <span>Search Historical Archive for {deviceCodename}</span>
                </button>
              </div>
            </div>
          )}

          {!loading && builds.length > 0 && (
            <div className="space-y-4">
              <div className="type-title-sm text-on-surface-variant">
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
                    <div className="flex items-start sm:items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                      <div className="flex items-center gap-3 min-w-0">
                        <OsLogo os="lineageos" size={40} />
                        <div className="min-w-0">
                          <div className="type-title-md-emph text-on-surface">
                            LineageOS {build.version || '21.0'} Nightly · {build.date}
                          </div>
                          <div className="type-body-sm text-on-surface-variant font-mono mt-0.5">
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
                        className="m3-icon-btn shrink-0"
                        title={isBookmarked ? 'Remove bookmark' : 'Bookmark build'}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark build'}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="text-primary fill-primary/20" />
                        ) : (
                          <Bookmark />
                        )}
                      </button>
                    </div>

                    {/* Primary ROM Image metadata & action buttons */}
                    <div className="space-y-3">
                      <div className="type-body-sm text-on-surface-variant font-mono">
                        ROM ZIP · {romSizeFormatted} · Signed Official Package
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {romZip.url && (
                          <a
                            href={romZip.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={index === 0 ? 'm3-btn-filled' : 'm3-btn-tonal'}
                          >
                            <DownloadCloud />
                            <span>Download LineageOS {build.version || '21.0'}</span>
                          </a>
                        )}

                        {/* Quick Companion Flash Images */}
                        {companionFiles.slice(0, 2).map((comp) => (
                          <a
                            key={comp.filename}
                            href={comp.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="m3-btn-tonal max-w-full min-w-0"
                          >
                            <DownloadCloud className="shrink-0" />
                            <span className="truncate">{comp.filename}</span>
                          </a>
                        ))}

                        <button
                          onClick={() => onNavigateToVerifier(romZip.sha256 || '', romZip.filename)}
                          className="m3-btn-text ml-auto"
                        >
                          <span>Verify Checksum</span>
                          <ArrowRight />
                        </button>
                      </div>
                    </div>

                    {/* SHA-256 Digest Bar */}
                    {romZip.sha256 && (
                      <div className={digestWellClass}>
                        <div className="flex items-center gap-2 min-w-0">
                          <ShieldCheck className="w-5 h-5 text-success shrink-0" />
                          <span className={digestLabelClass}>SHA-256:</span>
                          <code className={digestCodeClass}>
                            {romZip.sha256}
                          </code>
                        </div>

                        <button
                          onClick={() => handleCopy(romZip.sha256!)}
                          className={copyBtnClass}
                        >
                          {copiedHash === romZip.sha256 ? (
                            <>
                              <Check />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy />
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
        <div className="space-y-4">
          <div className="m3-pane p-6 space-y-2">
            <h2 className="type-title-lg-emph text-on-surface flex items-center gap-3">
              <OsLogo os="dotos" size={32} />
              <span>dotOS for {currentDevice?.name || deviceCodename}</span>
            </h2>
            <p className="type-body-md text-on-surface-variant">
              DroidOnTime OS delivers bespoke SystemUI aesthetics, circular categories, and ambient art lockscreens.
            </p>
          </div>

          {deviceDotOsBuilds.length === 0 ? (
            <div className={emptyCardClass}>
              <OsLogo os="dotos" size={40} className="mx-auto" />
              <h3 className="type-title-md-emph text-on-surface text-balance">
                No Specific dotOS Port Found for "{deviceCodename}"
              </h3>
              <p className="type-body-md text-on-surface-variant max-w-md mx-auto">
                dotOS is officially verified on popular models including alioth, sweet, vayu, redfin, bramble, sunfish, and kebab. You can explore all dotOS releases or flash a Generic System Image (GSI).
              </p>
            </div>
          ) : (
            deviceDotOsBuilds.map((build) => (
              <div
                key={build.id}
                className={buildCardClass}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                  <div className="flex items-center gap-3 min-w-0">
                    <OsLogo os="dotos" size={40} />
                    <div className="min-w-0">
                      <div className="type-title-md-emph text-on-surface">
                        dotOS v{build.version} ({build.androidVersion}) · {build.releaseDate}
                      </div>
                      <div className="type-body-sm text-on-surface-variant font-mono mt-0.5 break-all">
                        {build.filename} · {build.fileSize} · {build.packageType}
                      </div>
                    </div>
                  </div>

                  <a
                    href={build.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="m3-btn-filled self-start sm:self-auto shrink-0"
                  >
                    <DownloadCloud />
                    <span>Download dotOS ({build.fileSize})</span>
                  </a>
                </div>

                <div className="flex flex-wrap gap-2">
                  {build.features.map((feat, i) => (
                    <span key={i} className={featureChipClass}>
                      {feat}
                    </span>
                  ))}
                </div>

                {build.sha256 && (
                  <div className={digestWellClass}>
                    <div className="flex items-center gap-2 min-w-0">
                      <ShieldCheck className="w-5 h-5 text-rose shrink-0" />
                      <span className={digestLabelClass}>SHA-256:</span>
                      <code className={digestCodeClass}>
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
        <div className="space-y-4">
          <div className="m3-pane p-6 space-y-2">
            <h2 className="type-title-lg-emph text-on-surface flex items-center gap-3">
              <OsLogo os="pixelui" size={32} />
              <span>Pixel UI & PixelOS for {currentDevice?.name || deviceCodename}</span>
            </h2>
            <p className="type-body-md text-on-surface-variant">
              Full Google Pixel experience: Pixel Launcher, At a Glance, unlimited Google Photos backup, and offline Now Playing.
            </p>
          </div>

          {devicePixelUiBuilds.length === 0 ? (
            <div className={emptyCardClass}>
              <OsLogo os="pixelui" size={40} className="mx-auto" />
              <h3 className="type-title-md-emph text-on-surface text-balance">
                No Specific PixelOS Port Found for "{deviceCodename}"
              </h3>
              <p className="type-body-md text-on-surface-variant max-w-md mx-auto">
                PixelOS is officially verified on models including akita, shiba, panther, alioth, sweet, vayu, marble, and kebab. You can also flash a Pixel GSI via Treble.
              </p>
            </div>
          ) : (
            devicePixelUiBuilds.map((build) => (
              <div
                key={build.id}
                className={buildCardClass}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                  <div className="flex items-center gap-3 min-w-0">
                    <OsLogo os="pixelui" size={40} />
                    <div className="min-w-0">
                      <div className="type-title-md-emph text-on-surface">
                        {build.romName} · {build.version} · {build.releaseDate}
                      </div>
                      <div className="type-body-sm text-on-surface-variant font-mono mt-0.5 break-all">
                        {build.filename} · {build.fileSize}
                      </div>
                    </div>
                  </div>

                  <div className="m3-btn-group flex-wrap shrink-0">
                    <a
                      href={build.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="m3-btn-filled"
                    >
                      <DownloadCloud />
                      <span>Download {build.romName}</span>
                    </a>
                    {build.recoveryUrl && (
                      <a
                        href={build.recoveryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="m3-btn-tonal"
                      >
                        <span>Recovery</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {build.features.map((feat, i) => (
                    <span key={i} className={featureChipClass}>
                      {feat}
                    </span>
                  ))}
                </div>

                {build.sha256 && (
                  <div className={digestWellClass}>
                    <div className="flex items-center gap-2 min-w-0">
                      <ShieldCheck className="w-5 h-5 text-info shrink-0" />
                      <span className={digestLabelClass}>SHA-256:</span>
                      <code className={digestCodeClass}>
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
