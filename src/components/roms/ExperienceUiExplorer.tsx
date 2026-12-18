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

  // Tinted glass badge per release type (text is the -800 shade in light, -200 in dark for AA).
  const kindBadge = (kind: ExperienceUiBuild['kind']) =>
    kind === 'GSI'
      ? 'bg-violet-500/12 border-violet-600/25 text-violet-800 dark:bg-violet-400/12 dark:border-violet-300/25 dark:text-violet-200'
      : kind === 'Device'
        ? 'bg-pink-500/12 border-pink-600/25 text-pink-800 dark:bg-pink-400/12 dark:border-pink-300/25 dark:text-pink-200'
        : 'bg-teal-500/12 border-teal-600/25 text-teal-800 dark:bg-teal-400/12 dark:border-teal-300/25 dark:text-teal-200';

  // Glass styling helpers (visual only).
  const inlineCode =
    'font-mono px-1.5 py-0.5 rounded-md box-decoration-clone bg-slate-900/[0.06] dark:bg-white/[0.08] border border-glass text-slate-800 dark:text-slate-200';

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-24 text-slate-900 dark:text-white transition-colors">
      {/* Editorial Hero Header */}
      <div className="space-y-4">
        <div className="glass-chip gap-2 px-3 py-1 text-xs bg-linear-to-r from-indigo-500/12 via-violet-500/10 to-pink-500/12 border-violet-600/25 dark:border-violet-300/25 text-violet-800 dark:text-violet-200">
          <OsLogo os="experienceui" size={18} loading="eager" />
          <span>Experience UI · One UI × Liquid Glass</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          A glass-clear Android 11, built on LineageOS.
        </h1>

        <p className="text-sm sm:text-base text-glass-muted max-w-2xl leading-relaxed">
          Experience UI reskins LineageOS 18.1 with a One UI-inspired layout and a Liquid Glass material — 15 native Compose
          apps, a One UI Home-style launcher, dynamic colour on Android 11, and a DeX / macOS-style Desktop Mode you can cast
          to a TV or PC. Ships as a Treble GSI, a Galaxy Tab S 10.5 build, and a standalone app bundle for Android 9+.
        </p>
      </div>

      {/* Experience apps download page */}
      {onNavigateToApps && (
        <div className="glass rounded-[1.75rem] p-5 sm:p-6 bg-linear-to-r from-indigo-500/12 via-violet-500/10 to-pink-500/12 dark:from-indigo-500/14 dark:via-violet-500/12 dark:to-pink-500/14 flex flex-col sm:flex-row sm:items-center gap-4">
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
                className="w-9 h-9 rounded-[24%] ring-2 ring-white/90 dark:ring-[#1c2029] shadow-[0_2px_6px_-2px_rgba(15,23,42,0.25)]"
              />
            ))}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold">Experience apps for Android 9 and later</h2>
            <p className="text-xs text-glass-muted leading-relaxed mt-0.5">
              All 15 apps, including Experience Desktop, as standalone APKs with per-app compatibility notes and checksums. Some features are limited outside Experience UI.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToApps}
            className="glass-btn-primary px-4 py-2.5 text-xs font-bold shrink-0"
          >
            <span>Download Experience apps</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* ExperienceTWRP recoveries (status read live from the same cached releases list) */}
      {onNavigateToRecoveries && (
        <div className="glass rounded-[1.75rem] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="glass-inset p-2.5 rounded-[0.875rem] bg-teal-500/12 border-teal-600/20 dark:bg-teal-400/10 dark:border-teal-300/20 text-teal-700 dark:text-teal-300 shrink-0 self-start sm:self-center" aria-hidden="true">
            <LifeBuoy className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold">Experience recoveries (ExperienceTWRP)</h2>
            <ul className="text-xs text-glass-muted leading-relaxed mt-1 space-y-0.5">
              {EXPERIENCE_RECOVERIES.map((r) => (
                <li key={r.id}>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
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
            className="glass-btn px-4 py-2.5 text-xs font-bold shrink-0"
          >
            <span>Recovery downloads</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Featured release showcase with the glass wallpaper and boot animation */}
      <div className="glass rounded-[2rem] p-6 sm:p-8 flex flex-col md:flex-row items-center gap-8">
        <div className="w-full md:w-1/3 max-w-[260px] aspect-[9/16] rounded-[1.5rem] overflow-hidden bg-slate-200 dark:bg-[#17191D] relative border border-white/40 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_28px_-14px_rgba(15,23,42,0.35)] shrink-0">
          <img src={`${assetBase}wallpaper-glass.jpg`} alt="Experience UI Liquid Glass wallpaper" width={720} height={1280} decoding="async" className="w-full h-full object-cover" />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/75 border border-white/15 text-[11px] font-mono font-bold text-white">
            {selectedBuild.device}
          </div>
          <div className="absolute bottom-3 left-3 right-3 rounded-[1rem] bg-slate-900/45 border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] px-3 py-2 text-[11px] text-white font-semibold">
            Liquid Glass · default wallpaper
          </div>
        </div>

        <div className="flex-1 space-y-4 w-full min-w-0">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Featured release · {selectedBuild.oem}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{selectedBuild.deviceName}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-glass-muted">
              <span className={`glass-chip px-2 py-0.5 font-bold ${kindBadge(selectedBuild.kind)}`}>{selectedBuild.kind}</span>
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

          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedBuild.features.map((f, i) => (
              <span key={i} className="glass-chip leading-snug text-slate-700 dark:text-slate-300">
                {f}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <a href={selectedBuild.downloadUrl} download={selectedBuild.filename} className="glass-btn-primary">
              <DownloadCloud className="w-4 h-4" />
              <span>Download ({selectedBuild.fileSize})</span>
            </a>
            {selectedBuild.sha256 && onNavigateToVerifier && (
              <button onClick={() => onNavigateToVerifier(selectedBuild.sha256!, selectedBuild.filename)} className="glass-btn">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Verify SHA-256</span>
              </button>
            )}
            {selectedBuild.sha256 && (
              <button
                onClick={() => handleCopy(selectedBuild.sha256!)}
                className="glass-btn p-2.5 text-slate-600 dark:text-[#a1a8b3] hover:text-slate-900 dark:hover:text-white"
                title="Copy SHA-256 Hash"
              >
                {copiedHash === selectedBuild.sha256 ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Every asset of the selected release, live from GitHub */}
          {selectedAssets.length > 0 && (
            <div className="pt-2 space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-glass-muted">All files in this release</div>
              <ul className="glass-inset text-xs divide-y divide-glass overflow-hidden">
                {selectedAssets.map((a) => (
                  <li key={a.name} className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-glass-hover transition-colors">
                    <span className="font-mono min-w-0 [overflow-wrap:anywhere] sm:truncate text-slate-800 dark:text-slate-200">{a.name}</span>
                    <span className="shrink-0 flex items-center gap-3">
                      <span className="text-glass-muted">{formatBytes(a.size)}</span>
                      <a href={a.browser_download_url} download={a.name} className="text-violet-700 dark:text-violet-300 font-bold hover:underline">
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
      <div className="glass rounded-[1.75rem] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
        <div className="md:col-span-3 rounded-[1.25rem] overflow-hidden border border-white/10 bg-black shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <video src={`${assetBase}boot-animation.mp4`} className="w-full h-auto" autoPlay muted loop playsInline controls />
        </div>
        <div className="md:col-span-2 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-pink-700 dark:text-pink-300">Boot animation</div>
          <h3 className="text-lg font-bold">Android TV-style reveal</h3>
          <p className="text-xs text-glass-muted leading-relaxed">
            "powered by Experience UI" dissolves into the four Experience blobs, which float across the screen while the system boots,
            then merge into a pink → violet gradient that reveals the Experience UI logo. Generated deterministically from code in the
            repository, with the Setup Wizard welcome clip mirroring it.
          </p>
        </div>
      </div>

      {/* Signature features */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">What makes Experience UI different</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {EXPERIENCE_UI_HIGHLIGHT_FEATURES.map((item, idx) => (
            <div key={idx} className="glass rounded-[1.75rem] p-5 sm:p-6 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-violet-700 dark:text-violet-300">{item.category}</span>
                <span className="text-[11px] text-glass-muted">{item.tag}</span>
              </div>
              <h3 className="text-base font-bold">{item.title}</h3>
              <p className="text-xs text-glass-muted leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Builds table */}
      <div className="glass rounded-[1.75rem] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Experience UI releases</h2>
            <p className="text-xs text-glass-muted">
              Stable 1.0.1 releases built and tested in GitHub Actions from LineageOS 18.1 bases. Downloads start directly from GitHub; sizes and SHA-256 are read live.
            </p>
          </div>
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-[#8E95A0] pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by device, OEM or type..."
              className="glass-input w-full pl-9 pr-3 py-2 text-xs rounded-full"
            />
          </div>
        </div>

        <div className="glass-inset overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-glass text-glass-muted font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">Target</th>
                <th className="py-3 px-3">Codename</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Android</th>
                <th className="py-3 px-3">Size</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glass">
              {filteredBuilds.map((build) => {
                const isSelected = selectedBuild.id === build.id;
                return (
                  <tr
                    key={build.id}
                    onClick={() => setSelectedId(build.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-violet-500/[0.08] dark:bg-violet-400/10 [&>td:first-child]:shadow-[inset_3px_0_0_0_rgba(124,58,237,0.7)] dark:[&>td:first-child]:shadow-[inset_3px_0_0_0_rgba(196,181,253,0.75)]'
                        : 'hover:bg-glass-hover'
                    }`}
                  >
                    <td className="py-3.5 px-3 font-bold">{build.deviceName}</td>
                    <td className="py-3.5 px-3 font-mono text-teal-800 dark:text-teal-300">{build.device}</td>
                    <td className="py-3.5 px-3">
                      <span className={`glass-chip px-2 py-0.5 text-[10px] font-bold ${kindBadge(build.kind)}`}>{build.kind}</span>
                    </td>
                    <td className="py-3.5 px-3 text-glass-muted">{build.androidVersion}</td>
                    <td className="py-3.5 px-3 font-mono text-glass-muted">{build.fileSize}</td>
                    <td className="py-3.5 px-3 text-right">
                      <a
                        href={build.downloadUrl}
                        download={build.filename}
                        className="glass-btn-primary gap-1 px-3 py-1.5 text-[11px] font-bold"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DownloadCloud className="w-3.5 h-3.5" />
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <div className="glass rounded-[1.75rem] p-6 space-y-3">
          <h3 className="text-base font-bold flex items-center gap-2">
            <FileCode className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span>Flash the GSI (Treble devices)</span>
          </h3>
          <ol className="list-decimal list-inside text-xs text-glass-muted space-y-1.5 leading-relaxed">
            <li>Unlock the bootloader and confirm Treble support (arm64, A/B) in the Compatibility Lab.</li>
            <li>Extract the <code className={inlineCode}>.img.xz</code>, then <code className={inlineCode}>fastboot flash system system.img</code> (or <code className={inlineCode}>fastboot -w</code> on first install).</li>
            <li>Alternatively sideload the flashable zip from a custom recovery.</li>
            <li>Reboot; the Experience Setup Wizard runs on first boot.</li>
          </ol>
        </div>
        <div className="glass rounded-[1.75rem] p-6 space-y-3">
          <h3 className="text-base font-bold flex items-center gap-2">
            <MonitorSmartphone className="w-4 h-4 text-pink-600 dark:text-pink-400" />
            <span>Galaxy Tab S 10.5 (chagalllte)</span>
          </h3>
          <DevicePhoto
            codename="chagalllte"
            name="Samsung Galaxy Tab S 10.5 LTE"
            width={480}
            height={253}
            backdrop={false}
            className="glass-inset w-full h-32 sm:h-36"
          />
          <ol className="list-decimal list-inside text-xs text-glass-muted space-y-1.5 leading-relaxed">
            <li>Flash the Experience TWRP <code className={inlineCode}>.tar.md5</code> with Odin (AP slot), or <code className={`${inlineCode} [overflow-wrap:anywhere]`}>heimdall flash --RECOVERY ExperienceTWRP-chagalllte-3.7.0_9.img</code>.</li>
            <li>Boot to recovery, wipe data / cache, then install the Experience UI zip.</li>
            <li>Reboot to system. Desktop Mode is under Settings → Desktop Mode.</li>
          </ol>
          <a href={EXPERIENCE_REPO_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline">
            Source, build scripts and release notes <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
