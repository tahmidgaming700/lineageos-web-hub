/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  DownloadCloud,
  ExternalLink,
  FileCheck2,
  Info,
  ShieldCheck,
  Terminal,
  Tv,
} from 'lucide-react';
import { OsLogo } from '../brand/OsLogo';
import {
  APP_CATEGORIES,
  APPS_MIN_ANDROID,
  APPS_README,
  APPS_SOURCE_URL,
  APPS_SUMS,
  APPS_TAG,
  APPS_TARGET_SDK,
  APPS_VERSION,
  APPS_ZIP,
  AppCategory,
  EXPERIENCE_APPS,
  ExperienceApp,
  ReleaseAsset,
  SUPPORT_LABEL,
  SupportLevel,
  TV_APP_INFO,
  TV_TAG,
  appFileUrl,
  formatBytes,
  selectTvFiles,
  sha256Of,
} from '../../data/experienceAppsData';
import { ReleaseState, useRelease } from '../../lib/githubRelease';

interface ExperienceAppsCenterProps {
  onNavigateToExperienceUi?: () => void;
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

const iconBase = `${import.meta.env.BASE_URL}assets/apps/`;

/* ------------------------------------------------------------------------------------------
 * Small building blocks
 * ---------------------------------------------------------------------------------------- */

// Focus: the glass base layer draws a teal :focus-visible outline on every link, button and [tabindex];
// no ring utilities here, because a ring would replace the glass rim/depth box-shadow.

/** Primary action: teal glass pill (AA in both themes). */
const primaryBtn = 'glass-btn-primary font-bold';

/** Secondary action: neutral glass pill. */
const pillBtn = 'glass-btn';

/** Tinted status chip (semantic hue as translucent glass; -800 text in light, -200 in dark). */
const tint = {
  emerald: 'bg-emerald-500/12 border-emerald-600/25 text-emerald-800 dark:bg-emerald-400/12 dark:border-emerald-300/25 dark:text-emerald-200',
  teal: 'bg-teal-500/12 border-teal-600/25 text-teal-800 dark:bg-teal-400/12 dark:border-teal-300/25 dark:text-teal-200',
  amber: 'bg-amber-500/14 border-amber-600/30 text-amber-800 dark:bg-amber-400/12 dark:border-amber-300/25 dark:text-amber-200',
  orange: 'bg-orange-500/12 border-orange-600/25 text-orange-800 dark:bg-orange-400/12 dark:border-orange-300/25 dark:text-orange-200',
  slate: 'text-slate-800 dark:text-slate-200',
} as const;

/** A shell command on its own line: never wrapped, scrolls sideways if it is wider than the screen. */
const Command: React.FC<{ children: string }> = ({ children }) => (
  // tabIndex: keyboard users can scroll a command that is wider than the screen.
  <pre tabIndex={0} className="glass-inset mt-1.5 max-w-full overflow-x-auto whitespace-pre rounded-[0.75rem] px-3 py-2 font-mono text-[11px] text-slate-800 dark:text-slate-200">
    <code>{children}</code>
  </pre>
);

const SUPPORT_STYLE: Record<SupportLevel, string> = {
  full: tint.emerald,
  works: tint.teal,
  mostly: tint.amber,
  limited: tint.orange,
  preview: tint.slate,
};

const AppIcon: React.FC<{ icon: string; size: number; eager?: boolean }> = ({ icon, size, eager }) => (
  <img
    src={iconBase + icon}
    alt=""
    width={size}
    height={size}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    className="shrink-0 rounded-[24%] shadow-[0_1px_2px_rgba(15,23,42,0.1),0_6px_14px_-6px_rgba(15,23,42,0.35)]"
    style={{ width: size, height: size }}
  />
);

const CopyButton: React.FC<{ text: string; label: string }> = ({ text, label }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          })
          .catch(() => undefined);
      }}
      className="glass-btn p-1.5 shrink-0 text-slate-600 hover:text-slate-900 dark:text-[#a1a8b3] dark:hover:text-white"
      aria-label={copied ? 'Copied' : label}
      title={copied ? 'Copied' : label}
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
};

/* ------------------------------------------------------------------------------------------
 * App card
 * ---------------------------------------------------------------------------------------- */

interface AppCardProps {
  app: ExperienceApp;
  asset?: ReleaseAsset;
  /** True when the live release was read and this file is not in it. */
  missing: boolean;
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

const AppCard: React.FC<AppCardProps> = ({ app, asset, missing, onNavigateToVerifier }) => {
  const [open, setOpen] = useState(false);
  const sha = sha256Of(asset);
  const size = asset ? formatBytes(asset.size) : undefined;
  const href = asset?.browser_download_url ?? appFileUrl(app.file);
  const detailsId = `app-details-${app.module}`;
  const category = APP_CATEGORIES.find((c) => c.id === app.category)?.label;

  return (
    <article
      className="glass p-5 sm:p-6 hover:border-violet-400/45 dark:hover:border-violet-300/25 transition-colors flex flex-col gap-3.5 min-w-0"
      aria-labelledby={`app-name-${app.module}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <AppIcon icon={app.icon} size={56} />
        <div className="min-w-0 flex-1">
          <h3 id={`app-name-${app.module}`} className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {app.name}
          </h3>
          <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] mt-0.5 flex flex-wrap gap-x-1.5">
            <span>{category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono [overflow-wrap:anywhere]">{app.file}</span>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed">{app.description}</p>

      <div className="glass-inset rounded-[1rem] px-3 py-2.5 text-[11px] leading-relaxed text-slate-600 dark:text-[#a1a8b3]">
        <span className={`glass-chip mr-1.5 px-2 py-0.5 text-[10.5px] font-bold align-[1px] ${SUPPORT_STYLE[app.support]}`}>
          {SUPPORT_LABEL[app.support]}
        </span>
        <span className="sr-only">on stock Android 9: </span>
        {app.supportNote}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        {missing ? (
          <span className="glass-chip px-3.5 py-2 text-xs text-slate-600 dark:text-[#a1a8b3]">
            Not in the current release
          </span>
        ) : (
          <a
            href={href}
            download={app.file}
            className={`${primaryBtn} px-3.5 py-2 text-xs`}
            aria-label={`Download ${app.name} (${app.file}${size ? `, ${size}` : ''})`}
          >
            <DownloadCloud className="w-4 h-4" aria-hidden="true" />
            <span>Download{size ? ` · ${size}` : ''}</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={detailsId}
          className={`${pillBtn} px-3 py-2 text-xs`}
        >
          <span>Details</span>
          <span className="sr-only"> for {app.name}</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>

      {sha && (
        <div className="text-[10px] font-mono text-slate-600 dark:text-[#a1a8b3] truncate" title={`SHA-256 ${sha}`}>
          SHA-256 {sha.slice(0, 16)}…
        </div>
      )}

      <div id={detailsId} hidden={!open} className="pt-3.5 border-t border-glass space-y-3 text-xs min-w-0">
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5">
            <dt className="text-slate-600 dark:text-[#a1a8b3]">Package</dt>
            <dd className="font-mono [overflow-wrap:anywhere] text-slate-800 dark:text-slate-200">{app.packageName}</dd>
            <dt className="text-slate-600 dark:text-[#a1a8b3]">Version</dt>
            <dd className="text-slate-800 dark:text-slate-200">{APPS_VERSION}</dd>
            <dt className="text-slate-600 dark:text-[#a1a8b3]">Min Android</dt>
            <dd className="text-slate-800 dark:text-slate-200">{APPS_MIN_ANDROID}</dd>
            <dt className="text-slate-600 dark:text-[#a1a8b3]">Target SDK</dt>
            <dd className="text-slate-800 dark:text-slate-200">{APPS_TARGET_SDK} (Android 11)</dd>
            {size && (
              <>
                <dt className="text-slate-600 dark:text-[#a1a8b3]">Size</dt>
                <dd className="text-slate-800 dark:text-slate-200">
                  {size} ({asset!.size.toLocaleString('en-US')} bytes)
                </dd>
              </>
            )}
          </dl>

          {sha ? (
            <div className="space-y-1.5">
              <div className="text-slate-600 dark:text-[#a1a8b3]">SHA-256</div>
              <div className="flex items-start gap-2">
                <code className="flex-1 min-w-0 font-mono text-[11px] break-all text-slate-800 dark:text-slate-200">{sha}</code>
                <CopyButton text={sha} label={`Copy SHA-256 of ${app.file}`} />
              </div>
              {onNavigateToVerifier && (
                <button
                  type="button"
                  onClick={() => onNavigateToVerifier(sha, app.file)}
                  className={`${pillBtn} px-3 py-1.5 text-[11px]`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Verify a downloaded copy</span>
                </button>
              )}
            </div>
          ) : (
            <p className="text-slate-600 dark:text-[#a1a8b3]">
              SHA-256 unavailable right now; it is listed in{' '}
              <a href={appFileUrl(APPS_SUMS)} download={APPS_SUMS} className="underline font-semibold rounded text-teal-700 dark:text-teal-300">
                SHA256SUMS
              </a>
              .
            </p>
          )}

          <div className="space-y-1.5">
            <div className="text-slate-600 dark:text-[#a1a8b3]">Install</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
              <li>Open the APK on the phone and allow "Install unknown apps" for your browser or file manager.</li>
              <li>
                Or from a computer:
                <Command>{`adb install -r ${app.file}`}</Command>
              </li>
              {app.module === 'launcher' && (
                <li>
                  Then choose it as the Home app (on stock Android 9: Settings › Apps & notifications › Default apps ›
                  Home app).
                </li>
              )}
              {app.module === 'setupwizard' && <li>Open "Setup preview" from the app drawer.</li>}
              <li>
                On Experience UI this app is already built in as a system app; see "Updating" below.
              </li>
            </ul>
          </div>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------------------------------
 * Android TV edition (only when its release exists)
 * ---------------------------------------------------------------------------------------- */

const TvSection: React.FC<{ state: ReleaseState }> = ({ state }) => {
  if (state.status === 'missing') {
    return (
      <section
        aria-label="Android TV edition"
        className="glass-inset rounded-[1.75rem] border-dashed border-slate-400/45 dark:border-white/15 px-5 py-4 text-xs text-slate-600 dark:text-[#a1a8b3] flex items-center gap-2"
      >
        <Tv className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Android TV edition: coming soon.</span>
      </section>
    );
  }
  if (state.status !== 'ok') return null;

  const { release } = state;
  const files = selectTvFiles(release);
  if (!files) return null;
  const { image, zip, sums, apks } = files;
  const notBootTested = /not boot-tested/i.test(release.body ?? '');

  const fileRow = (asset: ReleaseAsset, title: string, note: string) => (
    <li key={asset.name} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3 transition-colors hover:bg-glass-hover">
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold text-slate-900 dark:text-white">{title}</div>
        <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] font-mono [overflow-wrap:anywhere]">{asset.name}</div>
        <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] mt-0.5">{note}</div>
      </div>
      <a
        href={asset.browser_download_url}
        download={asset.name}
        className={`${primaryBtn} px-3.5 py-2 text-xs self-start sm:self-center`}
        aria-label={`Download ${asset.name} (${formatBytes(asset.size)})`}
      >
        <DownloadCloud className="w-4 h-4" aria-hidden="true" />
        <span>{formatBytes(asset.size)}</span>
      </a>
    </li>
  );

  return (
    <section aria-labelledby="tv-heading" className="glass p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3">
        <AppIcon icon="tvlauncher.svg" size={48} />
        <div className="min-w-0">
          <h2 id="tv-heading" className="text-lg font-bold flex flex-wrap items-center gap-2">
            <span>Experience UI for Android TV</span>
            {release.prerelease && (
              <span className={`glass-chip px-2 py-0.5 text-[10px] font-bold ${tint.amber}`}>
                Pre-release
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed mt-1">
            Experience TV Home and eight Experience apps on the LineageOS 18.1 Android TV GSI (Android 11). For Treble
            TV boxes with A/B partitions and a 32-bit userspace with 64-bit binder (arm32_binder64 / a64), vendor Android
            11 or older. Not for phones or arm64 devices.
          </p>
        </div>
      </div>

      {notBootTested && (
        <div className="flex items-start gap-2 rounded-[1rem] border border-amber-600/25 bg-amber-500/12 text-amber-900 dark:border-amber-300/25 dark:bg-amber-400/10 dark:text-amber-100 px-3.5 py-2.5 text-xs">
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>The release notes say this image has not been boot-tested on any TV device yet. Keep your stock images.</span>
        </div>
      )}

      <ul className="glass-inset divide-y divide-glass overflow-hidden">
        {image && fileRow(image, 'System image (GSI)', 'xz -d, then fastboot flash system on an unlocked device.')}
        {zip && fileRow(zip, 'Recovery installer', 'For custom recoveries on devices with a plain system partition.')}
        {apks.map((a) => {
          const info = TV_APP_INFO[a.name];
          return (
            <li key={a.name} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3 transition-colors hover:bg-glass-hover">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {info && <AppIcon icon={info.icon} size={36} />}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{info?.name ?? a.name}</div>
                  <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] font-mono [overflow-wrap:anywhere]">{a.name}</div>
                  {info?.description && <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3]">{info.description}</div>}
                </div>
              </div>
              <a
                href={a.browser_download_url}
                download={a.name}
                className={`${primaryBtn} px-3.5 py-2 text-xs self-start sm:self-center`}
                aria-label={`Download ${a.name} (${formatBytes(a.size)})`}
              >
                <DownloadCloud className="w-4 h-4" aria-hidden="true" />
                <span>{formatBytes(a.size)}</span>
              </a>
            </li>
          );
        })}
      </ul>

      {apks.length > 0 && (
        <p className="text-[11px] text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
          The TV apps are built for Android TV 11 (min SDK 30); Experience TV Home requires an Android TV (leanback)
          device.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {sums && (
          <a href={sums.browser_download_url} download="SHA256SUMS" className={`${pillBtn} px-3 py-1.5 text-xs`}>
            <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>SHA256SUMS</span>
          </a>
        )}
        {release.html_url && (
          <a href={release.html_url} target="_blank" rel="noopener noreferrer" className={`${pillBtn} px-3 py-1.5 text-xs`}>
            <span>Release notes</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------------------------------
 * Page
 * ---------------------------------------------------------------------------------------- */

export const ExperienceAppsCenter: React.FC<ExperienceAppsCenterProps> = ({
  onNavigateToExperienceUi,
  onNavigateToVerifier,
}) => {
  const appsState = useRelease(APPS_TAG);
  const tvState = useRelease(TV_TAG);
  const [filter, setFilter] = useState<AppCategory | 'all'>('all');

  const assets = useMemo(() => {
    const map = new Map<string, ReleaseAsset>();
    if (appsState.status === 'ok') for (const a of appsState.release.assets) map.set(a.name, a);
    return map;
  }, [appsState]);

  const live = appsState.status === 'ok';
  const zip = assets.get(APPS_ZIP);
  const zipSha = sha256Of(zip);
  const visible = filter === 'all' ? EXPERIENCE_APPS : EXPERIENCE_APPS.filter((a) => a.category === filter);
  const countFor = (id: AppCategory | 'all') =>
    id === 'all' ? EXPERIENCE_APPS.length : EXPERIENCE_APPS.filter((a) => a.category === id).length;

  return (
    <div className="space-y-8 sm:space-y-10 max-w-6xl mx-auto pb-24 text-slate-900 dark:text-white">
      {onNavigateToExperienceUi && (
        <button
          type="button"
          onClick={onNavigateToExperienceUi}
          className="glass-btn px-3.5 py-1.5 text-xs gap-1.5 text-slate-700 hover:text-slate-900 dark:text-[#c3c8d0] dark:hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Experience UI</span>
        </button>
      )}

      {/* Hero */}
      <section className="glass rounded-[2rem] p-6 sm:p-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-28 -right-24 w-80 h-80 rounded-full bg-linear-to-br from-indigo-500/25 via-violet-500/20 to-pink-500/20 dark:from-indigo-400/20 dark:via-violet-400/15 dark:to-pink-400/15 blur-3xl pointer-events-none"
        />
        <div className="relative flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1 space-y-4 min-w-0">
            <div className="glass-chip gap-2 pl-1.5 pr-3 py-1 text-xs bg-linear-to-r from-indigo-500/12 via-violet-500/12 to-pink-500/12 border-violet-500/25 text-violet-800 dark:border-violet-300/25 dark:text-violet-200">
              <OsLogo os="experienceui" size={18} loading="eager" />
              <span>Experience apps · {APPS_VERSION}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">15 apps for Android 9 and later</h1>
            <p className="text-sm text-slate-600 dark:text-[#a1a8b3] max-w-2xl leading-relaxed">
              The Experience UI app suite, including Experience Desktop, as standalone APKs (min SDK 28, target SDK 30)
              with the One UI × Liquid Glass design. They are made to run as system apps inside Experience UI (Android 11);
              on other phones they install and open, and anything that needs Android 10/11 APIs or Experience UI's system
              integration is disabled or limited, as noted on each app.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={zip?.browser_download_url ?? appFileUrl(APPS_ZIP)}
                download={APPS_ZIP}
                className={`${primaryBtn} px-5 py-2.5 text-sm`}
                aria-label={`Download all 15 apps as ${APPS_ZIP}${zip ? `, ${formatBytes(zip.size)}` : ''}`}
              >
                <DownloadCloud className="w-4 h-4" aria-hidden="true" />
                <span>Download all (zip){zip ? ` · ${formatBytes(zip.size)}` : ''}</span>
              </a>
              <a href={appFileUrl(APPS_SUMS)} download={APPS_SUMS} className={`${pillBtn} px-4 py-2.5 text-xs`}>
                <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                <span>SHA256SUMS</span>
              </a>
            </div>
            <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] space-y-1.5">
              {zipSha && (
                <div className="flex items-start gap-2 min-w-0">
                  <span className="shrink-0">Zip SHA-256</span>
                  <code className="font-mono break-all min-w-0">{zipSha}</code>
                  <CopyButton text={zipSha} label={`Copy SHA-256 of ${APPS_ZIP}`} />
                </div>
              )}
              <div role="status" aria-live="polite">
                {appsState.status === 'loading' && 'Reading sizes and checksums from GitHub…'}
                {live && 'Sizes and SHA-256 are read live from the GitHub release. Downloads start directly from GitHub.'}
                {(appsState.status === 'error' || appsState.status === 'missing') &&
                  'Sizes and checksums could not be read from GitHub right now, so none are shown. The download links still work.'}
              </div>
            </div>
          </div>
          <div className="glass-inset hidden md:grid grid-cols-4 gap-3 shrink-0 p-4 rounded-[1.5rem]" aria-hidden="true">
            {EXPERIENCE_APPS.slice(0, 12).map((a) => (
              <AppIcon key={a.module} icon={a.icon} size={52} eager />
            ))}
          </div>
        </div>
      </section>

      {/* Filters */}
      <div
        role="group"
        aria-label="Filter apps by category"
        className="glass rounded-[1.375rem] sm:rounded-full p-1.5 flex flex-wrap gap-1 w-fit max-w-full"
      >
        {APP_CATEGORIES.map((c) => {
          const active = filter === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              aria-pressed={active}
              className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'glass-selected text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-600 dark:text-[#a1a8b3] hover:text-slate-900 dark:hover:text-white hover:bg-white/55 dark:hover:bg-white/[0.06]'
              }`}
            >
              {c.label} <span className="font-mono font-medium text-slate-600 dark:text-[#a1a8b3]">{countFor(c.id)}</span>
            </button>
          );
        })}
      </div>

      {/* App grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 [&:has([aria-expanded=true])]:items-start">
        {visible.map((app) => (
          <AppCard
            key={app.module}
            app={app}
            asset={assets.get(app.file)}
            missing={live && !assets.has(app.file)}
            onNavigateToVerifier={onNavigateToVerifier}
          />
        ))}
      </div>

      {/* How to install */}
      <section
        aria-labelledby="install-heading"
        className="glass p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8"
      >
        <div className="space-y-3 min-w-0">
          <h2 id="install-heading" className="text-base font-bold flex items-center gap-2">
            <Terminal className="w-4 h-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
            <span>How to install</span>
          </h2>
          <ol className="list-decimal pl-5 text-xs text-slate-600 dark:text-[#a1a8b3] space-y-2 leading-relaxed marker:font-bold marker:text-slate-600 dark:marker:text-[#a1a8b3]">
            <li>Download one APK, or the zip with all 15 (extract it first).</li>
            <li>
              Check the file: compare its SHA-256 with the one shown on the card or in{' '}
              <a href={appFileUrl(APPS_SUMS)} download={APPS_SUMS} className="underline font-semibold rounded text-teal-700 dark:text-teal-300">
                SHA256SUMS
              </a>
              . In the extracted folder:
              <Command>sha256sum -c SHA256SUMS</Command>
            </li>
            <li>
              Open the APK on the phone. When Android asks, allow <strong>Install unknown apps</strong> for the browser or
              file manager you opened it from.
            </li>
            <li>
              Google Play Protect may warn about or offer to scan an app that does not come from the Play Store. These APKs
              are not distributed through Play; install anyway only if the checksum matches.
            </li>
            <li>
              Android may say the app was built for an older version of Android. That is only a notice (target SDK 30).
            </li>
            <li>
              From a computer instead, one app:
              <Command>adb install -r ExperienceCalculator.apk</Command>
              or all of them, in the extracted folder:
              <Command>{'for f in *.apk; do adb install -r "$f"; done'}</Command>
            </li>
          </ol>
        </div>

        <div className="space-y-3 min-w-0">
          <h3 className="text-base font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>Updating</span>
          </h3>
          <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-[#a1a8b3] space-y-2 leading-relaxed">
            <li>
              The APKs are signed with a test key, not a store key, and each release build is signed with its own key. To
              install a newer build over an older one you may need to uninstall the old one first (which removes its data).
            </li>
            <li>
              On Experience UI for phones and tablets (the GSI and the Galaxy Tab S build) these apps are already built in
              as platform-signed system apps, so Android will not install these differently signed APKs over them. The
              built-in copies are updated by installing a newer Experience UI build: Experience Settings › System updates
              shows it, with the download, its SHA-256 and the flashing steps (it does not flash anything itself).
            </li>
            <li>
              The published APKs are launch-tested on an Android 11 emulator. Android 9 and 10 are supported by the build
              but not run-tested.
            </li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <a href={appFileUrl(APPS_README)} download={APPS_README} className={`${pillBtn} px-3 py-1.5 text-xs`}>
              <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Release README</span>
            </a>
            <a href={APPS_SOURCE_URL} target="_blank" rel="noopener noreferrer" className={`${pillBtn} px-3 py-1.5 text-xs`}>
              <span>Source code</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <TvSection state={tvState} />

      <p className="text-[11px] text-slate-600 dark:text-[#a1a8b3] leading-relaxed px-1">
        App icons are each app's own adaptive launcher icon from its source, converted for the web.
      </p>
    </div>
  );
};
