/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  DownloadCloud,
  Search,
  ExternalLink,
  ShieldCheck,
  FileCode,
  Copy,
  Check,
  MonitorSmartphone,
  ArrowRight,
  LifeBuoy,
} from 'lucide-react';
import {
  EXPERIENCE_UI_BUILDS,
  EXPERIENCE_UI_HIGHLIGHT_FEATURES,
  EXPERIENCE_REPO_URL,
} from '../../data/experienceuiData';
import { ReleaseInfo, formatBytes } from '../../data/experienceAppsData';
import { releaseFromList, useReleaseList } from '../../lib/githubRelease';
import { ExperienceUiBuild } from '../../types';
import { OsLogo } from '../brand/OsLogo';
import { DevicePhoto } from '../devices/DevicePhoto';
import { EXPERIENCE_RECOVERIES, recoveryBadges, recoveryStatus } from '../../data/experienceRecoveryData';

interface ExperienceUiExplorerProps {
  onSelectDeviceForDownload?: (codename: string) => void;
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
  onNavigateToApps?: () => void;
  onNavigateToRecoveries?: () => void;
}

const APP_ICON_PREVIEW = ['launcher', 'desktop', 'notes', 'camera', 'gallery', 'dialer', 'messages', 'clock'];

const assetBase = `${import.meta.env.BASE_URL}assets/experience/`;

export const ExperienceUiExplorer: React.FC<ExperienceUiExplorerProps> = ({
  onNavigateToVerifier,
  onNavigateToApps,
  onNavigateToRecoveries,
}) => {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(EXPERIENCE_UI_BUILDS[0].id);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const releaseList = useReleaseList();

  // Download links are permanent direct file URLs; sizes, dates and SHA-256 are read live from one
  // shared, cached request for the releases list (src/lib/githubRelease.ts).
  const live = useMemo(() => {
    const next: Record<string, ReleaseInfo> = {};
    for (const tag of new Set(EXPERIENCE_UI_BUILDS.map((b) => b.tag))) {
      const state = releaseFromList(releaseList, tag);
      if (state.status === 'ok') next[tag] = state.release;
    }
    return next;
  }, [releaseList]);

  /** Static build merged with the live asset for its primary download. */
  const builds = useMemo(
    () =>
      EXPERIENCE_UI_BUILDS.map((b) => {
        const rel = live[b.tag];
        const re = new RegExp(b.primaryAsset);
        const primary = rel?.assets.find((a) => re.test(a.name));
        return primary
          ? {
              ...b,
              filename: primary.name,
              fileSize: formatBytes(primary.size),
              downloadUrl: primary.browser_download_url,
              sha256: primary.digest?.startsWith('sha256:') ? primary.digest.slice(7) : b.sha256,
              releaseDate: rel?.published_at ? rel.published_at.slice(0, 10) : b.releaseDate,
            }
          : b;
      }),
    [live]
  );

  const selectedBuild = builds.find((b) => b.id === selectedId) ?? builds[0];
  const selectedAssets = live[selectedBuild.tag]?.assets ?? [];

  const filteredBuilds = builds.filter(
    (b) =>
      b.deviceName.toLowerCase().includes(search.toLowerCase()) ||
      b.device.toLowerCase().includes(search.toLowerCase()) ||
      b.oem.toLowerCase().includes(search.toLowerCase()) ||
      b.kind.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Status tag per release type (M3 container roles).
  const kindBadge = (kind: ExperienceUiBuild['kind']) =>
    kind === 'GSI' ? 'm3-tag-tertiary' : kind === 'Device' ? 'm3-tag-rose' : 'm3-tag-primary';

  // Material 3 Expressive styling helpers (visual only).
  const inlineCode =
    'font-mono px-1.5 py-0.5 rounded-shape-xs box-decoration-clone bg-surface-container-highest text-on-surface';

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-24 text-on-surface">
      {/* Editorial Hero Header */}
      <div className="space-y-4">
        <div className="m3-tag m3-tag-tertiary gap-2 pl-1 pr-3 py-1 type-label-lg">
          <OsLogo os="experienceui" size={20} loading="eager" />
          <span>Experience UI · One UI × glass design</span>
        </div>

        <h1 className="type-headline-lg-emph sm:type-display-md-emph text-balance">
          A glass-clear Android 11, built on LineageOS.
        </h1>

        <p className="type-body-lg text-on-surface-variant max-w-2xl">
          Experience UI reskins LineageOS 18.1 with a One UI-inspired layout and a glass-design material — 15 native Compose
          apps, a One UI Home-style launcher, dynamic colour on Android 11, and a DeX / macOS-style Desktop Mode you can cast
          to a TV or PC. Ships as a Treble GSI, a Galaxy Tab S 10.5 build, and a standalone app bundle for Android 9+.
        </p>
      </div>

      {/* Experience apps download page */}
      {onNavigateToApps && (
        <div className="rounded-shape-xl p-5 sm:p-6 bg-tertiary-container text-on-tertiary-container flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex -space-x-2 shrink-0" aria-hidden="true">
            {APP_ICON_PREVIEW.map((m) => (
              <img
                key={m}
                src={`${import.meta.env.BASE_URL}assets/apps/${m}.svg`}
                alt=""
                width={36}
                height={36}
                loading="lazy"
                decoding="async"
                className="w-9 h-9 rounded-[24%] ring-2 ring-tertiary-container shadow-elevation-1"
              />
            ))}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="type-title-md-emph">Experience apps for Android 9 and later</h2>
            <p className="type-body-sm mt-1">
              All 15 apps, including Experience Desktop, as standalone APKs with per-app compatibility notes and checksums. Some features are limited outside Experience UI.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToApps}
            className="m3-btn-filled bg-on-tertiary-container text-tertiary-container shrink-0 self-start sm:self-center"
          >
            <span>Download Experience apps</span>
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      )}

      {/* ExperienceTWRP recoveries (status read live from the same cached releases list) */}
      {onNavigateToRecoveries && (
        <div className="m3-pane p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg shrink-0 self-start sm:self-center" aria-hidden="true">
            <LifeBuoy className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="type-title-md-emph">Experience recoveries (ExperienceTWRP)</h2>
            <ul className="type-body-sm text-on-surface-variant mt-1 space-y-0.5">
              {EXPERIENCE_RECOVERIES.map((r) => (
                <li key={r.id}>
                  <span className="type-body-sm-emph text-on-surface">
                    {r.deviceName} ({r.models[0]})
                  </span>
                  {' · '}
                  {recoveryBadges(r, recoveryStatus(r, releaseFromList(releaseList, r.tag))).join(' · ')}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={onNavigateToRecoveries}
            className="m3-btn-tonal shrink-0 self-start sm:self-center"
          >
            <span>Recovery downloads</span>
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Featured release showcase with the glass-design wallpaper and boot animation */}
      <div className="m3-pane p-5 sm:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8">
        <div className="w-full md:w-1/3 max-w-[260px] aspect-[9/16] rounded-shape-xl overflow-hidden bg-surface-container-highest relative shadow-elevation-2 shrink-0">
          <img src={`${assetBase}wallpaper-glass.jpg`} alt="Experience UI glass-design wallpaper" width={720} height={1280} decoding="async" className="w-full h-full object-cover" />
          <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-shape-full bg-inverse-surface text-inverse-on-surface type-label-md font-mono">
            {selectedBuild.device}
          </div>
          <div className="absolute bottom-3 left-3 right-3 rounded-shape-lg bg-inverse-surface/85 text-inverse-on-surface px-3 py-2 type-label-md">
            Glass design · default wallpaper
          </div>
        </div>

        <div className="flex-1 space-y-4 w-full min-w-0">
          <div>
            <div className="type-label-lg text-tertiary">
              Featured release · {selectedBuild.oem}
            </div>
            <h2 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface mt-1">{selectedBuild.deviceName}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-2 type-body-sm text-on-surface-variant">
              <span className={`m3-tag ${kindBadge(selectedBuild.kind)}`}>{selectedBuild.kind}</span>
              <span>·</span>
              <span>{selectedBuild.version}</span>
              <span>·</span>
              <span>{selectedBuild.androidVersion}</span>
              <span>·</span>
              <span>{selectedBuild.fileSize}</span>
              <span>·</span>
              <span>{selectedBuild.releaseDate}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {selectedBuild.features.map((f, i) => (
              <span key={i} className="m3-tag whitespace-normal">
                {f}
              </span>
            ))}
          </div>

          <div className="m3-btn-group flex-wrap pt-2">
            <a href={selectedBuild.downloadUrl} download={selectedBuild.filename} className="m3-btn-filled">
              <DownloadCloud />
              <span>Download ({selectedBuild.fileSize})</span>
            </a>
            {selectedBuild.sha256 && onNavigateToVerifier && (
              <button onClick={() => onNavigateToVerifier(selectedBuild.sha256!, selectedBuild.filename)} className="m3-btn-tonal">
                <ShieldCheck />
                <span>Verify SHA-256</span>
              </button>
            )}
            {selectedBuild.sha256 && (
              <button
                onClick={() => handleCopy(selectedBuild.sha256!)}
                className="m3-icon-btn-outlined"
                title="Copy SHA-256 Hash"
                aria-label="Copy SHA-256 Hash"
              >
                {copiedHash === selectedBuild.sha256 ? <Check className="text-success" /> : <Copy />}
              </button>
            )}
          </div>

          {/* Every asset of the selected release, live from GitHub */}
          {selectedAssets.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="type-label-md text-on-surface-variant">All files in this release</div>
              <ul className="m3-tile type-body-sm divide-y divide-outline-variant overflow-hidden">
                {selectedAssets.map((a) => (
                  <li key={a.name} className="flex items-center justify-between gap-3 pl-4 pr-2 py-1.5">
                    <span className="font-mono min-w-0 [overflow-wrap:anywhere] sm:truncate text-on-surface">{a.name}</span>
                    <span className="shrink-0 flex items-center gap-2">
                      <span className="text-on-surface-variant">{formatBytes(a.size)}</span>
                      <a href={a.browser_download_url} download={a.name} className="m3-btn-text m3-btn-xs">
                        Download
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Boot animation preview */}
      <div className="m3-pane p-5 sm:p-6 grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
        <div className="md:col-span-3 rounded-shape-lg overflow-hidden bg-surface-container-highest">
          <video src={`${assetBase}boot-animation.mp4`} className="w-full h-auto block" autoPlay muted loop playsInline controls />
        </div>
        <div className="md:col-span-2 space-y-2">
          <div className="type-label-lg text-rose">Boot animation</div>
          <h3 className="type-title-lg-emph">Android TV-style reveal</h3>
          <p className="type-body-md text-on-surface-variant">
            "powered by Experience UI" dissolves into the four Experience blobs, which float across the screen while the system boots,
            then merge into a pink → violet gradient that reveals the Experience UI logo. Generated deterministically from code in the
            repository, with the Setup Wizard welcome clip mirroring it.
          </p>
        </div>
      </div>

      {/* Signature features */}
      <div className="space-y-4">
        <h2 className="type-headline-sm-emph">What makes Experience UI different</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXPERIENCE_UI_HIGHLIGHT_FEATURES.map((item, idx) => (
            <div key={idx} className="m3-card-outlined p-5 sm:p-6 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="type-label-lg text-tertiary">{item.category}</span>
                <span className="m3-tag">{item.tag}</span>
              </div>
              <h3 className="type-title-md-emph">{item.title}</h3>
              <p className="type-body-md text-on-surface-variant">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Builds table */}
      <div className="m3-pane p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="type-title-lg-emph">Experience UI releases</h2>
            <p className="type-body-sm text-on-surface-variant">
              Stable 1.0.1 releases built and tested in GitHub Actions from LineageOS 18.1 bases. Downloads start directly from GitHub; sizes and SHA-256 are read live.
            </p>
          </div>
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by device, OEM or type..."
              className="m3-field-search w-full min-h-10 py-2 pl-12 pr-4 type-body-md"
            />
          </div>
        </div>

        <div className="m3-card-outlined overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left type-body-sm border-collapse">
            <thead>
              <tr className="border-b border-outline-variant type-label-lg text-on-surface-variant">
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Codename</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Android</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredBuilds.map((build) => {
                const isSelected = selectedBuild.id === build.id;
                return (
                  <tr
                    key={build.id}
                    onClick={() => setSelectedId(build.id)}
                    className={`cursor-pointer transition-colors duration-(--md-sys-motion-effects-fast-duration) ${
                      isSelected
                        ? 'bg-surface-container-highest [&>td:first-child]:shadow-[inset_4px_0_0_0_var(--md-sys-color-primary)]'
                        : 'hover:bg-on-surface/8'
                    }`}
                  >
                    <td className="py-3 px-4 type-title-sm-emph">{build.deviceName}</td>
                    <td className="py-3 px-4 font-mono text-primary">{build.device}</td>
                    <td className="py-3 px-4">
                      <span className={`m3-tag ${kindBadge(build.kind)}`}>{build.kind}</span>
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant whitespace-nowrap">{build.androidVersion}</td>
                    <td className="py-3 px-4 font-mono text-on-surface-variant whitespace-nowrap">{build.fileSize}</td>
                    <td className="py-2 px-4 text-right">
                      <a
                        href={build.downloadUrl}
                        download={build.filename}
                        className="m3-btn-tonal m3-btn-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DownloadCloud />
                        <span>Download</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Install guides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m3-pane p-6 space-y-4">
          <h3 className="type-title-md-emph flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-tertiary">
              <FileCode className="w-5 h-5" />
            </span>
            <span>Flash the GSI (Treble devices)</span>
          </h3>
          <ol className="list-decimal list-inside type-body-md text-on-surface-variant space-y-2">
            <li>Unlock the bootloader and confirm Treble support (arm64, A/B) in the Compatibility Lab.</li>
            <li>Extract the <code className={inlineCode}>.img.xz</code>, then <code className={inlineCode}>fastboot flash system system.img</code> (or <code className={inlineCode}>fastboot -w</code> on first install).</li>
            <li>Alternatively sideload the flashable zip from a custom recovery.</li>
            <li>Reboot; the Experience Setup Wizard runs on first boot.</li>
          </ol>
        </div>
        <div className="m3-pane p-6 space-y-4">
          <h3 className="type-title-md-emph flex items-center gap-3">
            <span className="m3-icon-well bg-rose-container text-on-rose-container">
              <MonitorSmartphone className="w-5 h-5" />
            </span>
            <span>Galaxy Tab S 10.5 (chagalllte)</span>
          </h3>
          <DevicePhoto
            codename="chagalllte"
            name="Samsung Galaxy Tab S 10.5 LTE"
            width={480}
            height={253}
            backdrop={false}
            className="bg-surface-container-high rounded-shape-lg w-full h-32 sm:h-36"
          />
          <ol className="list-decimal list-inside type-body-md text-on-surface-variant space-y-2">
            <li>Flash the Experience TWRP <code className={inlineCode}>.tar.md5</code> with Odin (AP slot), or <code className={`${inlineCode} [overflow-wrap:anywhere]`}>heimdall flash --RECOVERY ExperienceTWRP-chagalllte-3.7.0_9.img</code>.</li>
            <li>Boot to recovery, wipe data / cache, then install the Experience UI zip.</li>
            <li>Reboot to system. Desktop Mode is under Settings → Desktop Mode.</li>
          </ol>
          <a href={EXPERIENCE_REPO_URL} target="_blank" rel="noopener noreferrer" className="m3-btn-text m3-btn-xs -ml-3 max-w-full whitespace-normal">
            Source, build scripts and release notes <ExternalLink />
          </a>
        </div>
      </div>
    </div>
  );
};
