/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  DownloadCloud,
  ExternalLink,
  FileCheck2,
  FileText,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { OsLogo } from '../brand/OsLogo';
import { DevicePhoto } from '../devices/DevicePhoto';
import { ReleaseAsset, formatBytes, sha256Of } from '../../data/experienceAppsData';
import {
  EXPERIENCE_RECOVERIES,
  ExperienceRecovery,
  RECOVERY_EXTRA_FILE_ROLES,
  RecoveryFileRole,
  TWRP_URL,
  recoveryBadges,
  recoveryFileUrl,
  recoveryStatus,
  selectRecoveryFiles,
} from '../../data/experienceRecoveryData';
import { ReleaseListState, releaseFromList, useReleaseList } from '../../lib/githubRelease';

// Focus: the glass base layer draws a teal :focus-visible outline on every link, button and [tabindex];
// no ring utilities here, because a ring would replace the glass rim/depth box-shadow.

/** Primary action: teal glass pill (AA in both themes). */
const primaryBtn = 'glass-btn-primary font-bold';

/** Secondary action: neutral glass pill. */
const pillBtn = 'glass-btn gap-1.5';

/** Tinted status surfaces (semantic hue as translucent glass; dark text in light, light text in dark). */
const chipTint = {
  amber: 'bg-amber-500/14 border-amber-600/30 text-amber-800 dark:bg-amber-400/12 dark:border-amber-300/25 dark:text-amber-200',
  rose: 'bg-rose-500/10 border-rose-600/25 text-rose-800 dark:bg-rose-400/12 dark:border-rose-300/25 dark:text-rose-200',
  slate: 'text-slate-800 dark:text-slate-200',
} as const;
const noteAmber = 'border border-amber-600/25 bg-amber-500/12 dark:border-amber-300/20 dark:bg-amber-400/10';
const noteRose = 'border border-rose-600/20 bg-rose-500/10 dark:border-rose-300/20 dark:bg-rose-400/10';

/** A shell command on its own line: never wrapped; scrolls sideways inside its box on narrow screens. */
const Command: React.FC<{ children: string }> = ({ children }) => (
  <div className="mt-1.5 flex items-start gap-1.5 min-w-0">
    <pre
      tabIndex={0}
      className="glass-inset flex-1 min-w-0 overflow-x-auto whitespace-pre rounded-[0.75rem] px-3 py-2 font-mono text-[11px] text-slate-800 dark:text-slate-200"
    >
      <code>{children}</code>
    </pre>
    <CopyButton text={children} label="Copy command" />
  </div>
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

const FILE_LABEL: Partial<Record<RecoveryFileRole, string>> = {
  readme: 'README',
  sources: 'Sources',
  licenses: 'Licences',
  checks: 'Check report',
  deviceTree: 'Device tree',
  manifest: 'Manifest',
};

/* ------------------------------------------------------------------------------------------
 * One device card
 * ---------------------------------------------------------------------------------------- */

interface RecoveryCardProps {
  recovery: ExperienceRecovery;
  list: ReleaseListState;
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

const RecoveryCard: React.FC<RecoveryCardProps> = ({ recovery, list, onNavigateToVerifier }) => {
  const [limitsOpen, setLimitsOpen] = useState(false);
  const state = releaseFromList(list, recovery.tag);
  const release = state.status === 'ok' ? state.release : undefined;
  const status = recoveryStatus(recovery, state);
  const badges = recoveryBadges(recovery, status);
  const assets = selectRecoveryFiles(recovery, release);
  const image = assets.image;
  const imageName = recovery.files.image!;
  const sha = sha256Of(image);
  const size = image ? formatBytes(image.size) : undefined;
  const headingId = `recovery-name-${recovery.id}`;
  const limitsId = `recovery-limits-${recovery.id}`;
  const canDownload = !status.missing && !status.imageMissing;

  /** Live asset URL when read, otherwise the permanent direct URL of the same file. */
  const hrefFor = (role: RecoveryFileRole): string | undefined => {
    const name = recovery.files[role];
    if (!name) return undefined;
    if (status.live) return assets[role]?.browser_download_url;
    return status.missing ? undefined : recoveryFileUrl(recovery, name);
  };

  const fileLink = (role: RecoveryFileRole) => {
    const href = hrefFor(role);
    const name = recovery.files[role];
    // The checksum file is shown by its real name (SHA256SUMS, or e.g. ExperienceTWRP-chagalllte.sha256).
    const label = role === 'sums' ? name : FILE_LABEL[role];
    if (!href || !name || !label) return null;
    const asset: ReleaseAsset | undefined = assets[role];
    return (
      <a
        key={role}
        href={href}
        download={name}
        className={`${pillBtn} px-3 py-1.5 text-[11px]`}
        aria-label={`Download ${name}${asset ? ` (${formatBytes(asset.size)})` : ''}`}
      >
        {role === 'sums' ? <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" /> : <FileText className="w-3.5 h-3.5" aria-hidden="true" />}
        <span className="[overflow-wrap:anywhere]">{label}</span>
      </a>
    );
  };

  return (
    <article
      id={`recovery-${recovery.id}`}
      aria-labelledby={headingId}
      className="glass scroll-mt-24 p-5 sm:p-7 space-y-5 min-w-0"
    >
      {/* Device */}
      <div className="flex items-start gap-3 sm:gap-4 min-w-0">
        <DevicePhoto
          codename={recovery.codename}
          name={recovery.deviceName}
          width={96}
          height={160}
          className="w-16 h-28 sm:w-20 sm:h-32 rounded-2xl shrink-0"
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 id={headingId} className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {recovery.deviceName}
          </h3>
          <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{recovery.models[0]}</span>
            {recovery.models.length > 1 && <span> · also {recovery.models.slice(1).join(', ')}</span>}
            <span> · codename </span>
            <span className="font-mono">{recovery.codename}</span>
          </div>
          {recovery.alsoKnownAs && (
            <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3]">{recovery.alsoKnownAs}</div>
          )}
          <ul className="flex flex-wrap gap-1.5 pt-0.5" aria-label="Status">
            {badges.map((b) => (
              <li
                key={b}
                className={`glass-chip text-[10px] px-2 py-0.5 font-bold ${
                  b === 'Pre-release' ? chipTint.amber : b === recovery.untestedLabel ? chipTint.rose : chipTint.slate
                }`}
              >
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Prominent status line */}
      {(status.untested || status.prerelease) && (
        <div
          role="note"
          className={`flex items-start gap-2.5 rounded-[1.25rem] ${noteAmber} px-3.5 py-3 text-xs text-amber-950 dark:text-amber-100`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <div className="space-y-1 leading-relaxed min-w-0">
            <div className="font-bold">{badges.join(' · ')}</div>
            {recovery.checked && <p className="text-amber-900/90 dark:text-amber-200/90">{recovery.checked}</p>}
          </div>
        </div>
      )}

      {recovery.requirement && (
        <div className={`flex items-start gap-2.5 rounded-[1.25rem] ${noteRose} px-3.5 py-3 text-xs text-rose-900 dark:text-rose-200`}>
          <LockKeyhole className="w-4 h-4 shrink-0 mt-0.5 text-rose-700 dark:text-rose-300" aria-hidden="true" />
          <div className="space-y-1 leading-relaxed min-w-0">
            <div className="font-bold">{recovery.requirement.title}</div>
            <p>{recovery.requirement.text}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 min-w-0">
        {/* Facts + downloads */}
        <div className="glass-inset p-4 space-y-4 min-w-0">
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-xs">
            {recovery.soc && (
              <>
                <dt className="text-slate-600 dark:text-[#a1a8b3]">SoC</dt>
                <dd className="text-slate-800 dark:text-slate-200">{recovery.soc}</dd>
              </>
            )}
            <dt className="text-slate-600 dark:text-[#a1a8b3]">Recovery</dt>
            <dd className="text-slate-800 dark:text-slate-200">
              ExperienceTWRP · TWRP {status.version}
              {recovery.versionString && (
                <span className="block font-mono text-[11px] text-slate-600 dark:text-[#a1a8b3] [overflow-wrap:anywhere]">
                  {recovery.versionString}
                </span>
              )}
            </dd>
            <dt className="text-slate-600 dark:text-[#a1a8b3]">Partition</dt>
            <dd className="font-mono text-slate-800 dark:text-slate-200">{recovery.partition}</dd>
            {recovery.firmware && (
              <>
                <dt className="text-slate-600 dark:text-[#a1a8b3]">Firmware</dt>
                <dd className="text-slate-800 dark:text-slate-200">{recovery.firmware}</dd>
              </>
            )}
            <dt className="text-slate-600 dark:text-[#a1a8b3]">Made from</dt>
            <dd className="text-slate-800 dark:text-slate-200">{recovery.basis}</dd>
            <dt className="text-slate-600 dark:text-[#a1a8b3]">Image</dt>
            <dd className="text-slate-800 dark:text-slate-200 min-w-0">
              <span className="font-mono [overflow-wrap:anywhere]">{imageName}</span>
              {image && (
                <span className="block text-[11px] text-slate-600 dark:text-[#a1a8b3]">
                  {size} ({image.size.toLocaleString('en-US')} bytes)
                </span>
              )}
            </dd>
          </dl>

          {sha && (
            <div className="space-y-1.5 text-xs pt-3.5 border-t border-glass">
              <div className="text-slate-600 dark:text-[#a1a8b3]">SHA-256</div>
              <div className="flex items-start gap-2 min-w-0">
                <code className="flex-1 min-w-0 font-mono text-[11px] break-all text-slate-800 dark:text-slate-200">{sha}</code>
                <CopyButton text={sha} label={`Copy SHA-256 of ${imageName}`} />
              </div>
              {onNavigateToVerifier && (
                <button
                  type="button"
                  onClick={() => onNavigateToVerifier(sha, imageName)}
                  className={`${pillBtn} px-3 py-1.5 text-[11px]`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Verify a downloaded copy</span>
                </button>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            {status.missing ? (
              <p className="text-xs text-slate-600 dark:text-[#a1a8b3]">This recovery is not published right now.</p>
            ) : status.imageMissing ? (
              <p className="text-xs text-slate-600 dark:text-[#a1a8b3]">
                The image is not in the release right now (it may be being rebuilt). Try again in a few minutes.
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              {canDownload && hrefFor('image') && (
                <a
                  href={hrefFor('image')}
                  download={imageName}
                  className={`${primaryBtn} px-4 py-2.5 text-xs`}
                  aria-label={`Download ${imageName}${size ? `, ${size}` : ''}`}
                >
                  <DownloadCloud className="w-4 h-4" aria-hidden="true" />
                  <span>Download .img{size ? ` · ${size}` : ''}</span>
                </a>
              )}
              {recovery.files.odin && hrefFor('odin') && (
                <a
                  href={hrefFor('odin')}
                  download={recovery.files.odin}
                  className={`${pillBtn} px-3.5 py-2 text-xs`}
                  aria-label={`Download ${recovery.files.odin} for Odin${assets.odin ? `, ${formatBytes(assets.odin.size)}` : ''}`}
                >
                  <DownloadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Odin .tar.md5{assets.odin ? ` · ${formatBytes(assets.odin.size)}` : ''}</span>
                </a>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {RECOVERY_EXTRA_FILE_ROLES.map(fileLink)}
              {release?.html_url && (
                <a href={release.html_url} target="_blank" rel="noopener noreferrer" className={`${pillBtn} px-3 py-1.5 text-[11px]`}>
                  <span>Release notes</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Flashing guide */}
        <div className="space-y-3 min-w-0 p-1 lg:p-2">
          <h4 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-white">
            <Terminal className="w-4 h-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
            <span>How to flash</span>
          </h4>
          {status.flashCommandInNotes === false && (
            <p className={`text-[11px] rounded-[0.875rem] ${noteAmber} text-amber-900 dark:text-amber-200 px-3 py-2`}>
              The current release notes no longer show the command below. Follow the README attached to the release.
            </p>
          )}
          <ol className="list-decimal pl-5 space-y-2.5 text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed marker:font-bold marker:text-slate-600 dark:marker:text-[#a1a8b3]">
            {recovery.steps.map((step, i) => (
              <li key={i} className="min-w-0">
                {step.text}
                {step.command && <Command>{step.command}</Command>}
              </li>
            ))}
          </ol>
          {recovery.never && (
            <p className={`text-[11px] rounded-[0.875rem] ${noteRose} text-rose-800 dark:text-rose-200 px-3 py-2 leading-relaxed`}>
              {recovery.never}
            </p>
          )}
          {recovery.critical?.map((c) => (
            <p
              key={c}
              role="note"
              className={`flex items-start gap-2 text-[11px] rounded-[0.875rem] ${noteRose} text-rose-800 dark:text-rose-200 px-3 py-2 leading-relaxed`}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-700 dark:text-rose-300" aria-hidden="true" />
              <span className="min-w-0">{c}</span>
            </p>
          ))}
          <div className="space-y-1.5">
            <div className="text-xs font-bold flex items-center gap-1.5 text-slate-900 dark:text-white">
              <RotateCcw className="w-3.5 h-3.5 text-teal-700 dark:text-teal-300" aria-hidden="true" />
              <span>{recovery.restoreTitle ?? 'Back to stock'}</span>
            </div>
            {recovery.restore.map((step, i) => (
              <div key={i} className="text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed min-w-0">
                {step.text}
                {step.command && <Command>{step.command}</Command>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Limits */}
      <div className="border-t border-glass pt-4">
        <button
          type="button"
          onClick={() => setLimitsOpen((v) => !v)}
          aria-expanded={limitsOpen}
          aria-controls={limitsId}
          className={`${pillBtn} px-3 py-1.5 text-[11px]`}
        >
          <span>What to expect</span>
          <span className="sr-only"> on the {recovery.deviceName}</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${limitsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <ul id={limitsId} hidden={!limitsOpen} className="mt-3 list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
          {recovery.limits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>

      <p className="text-[11px] text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
        Credits:{' '}
        {recovery.credits.map((c, i) => (
          <React.Fragment key={c.label}>
            {i > 0 && '; '}
            {c.href ? (
              <a href={c.href} target="_blank" rel="noopener noreferrer" className="underline font-semibold rounded text-teal-700 dark:text-teal-300">
                {c.label}
              </a>
            ) : (
              <strong className="font-semibold">{c.label}</strong>
            )}{' '}
            {c.note}
          </React.Fragment>
        ))}
        . Not an official TWRP (TeamWin) or {recovery.maker} release.
      </p>
    </article>
  );
};

/* ------------------------------------------------------------------------------------------
 * Block
 * ---------------------------------------------------------------------------------------- */

interface ExperienceRecoveriesProps {
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
  /** Scroll this recovery card into view (from the command palette). */
  focus?: { id: string; n: number } | null;
  /** Called once the card has been scrolled to, so a later visit does not scroll again. */
  onFocusHandled?: () => void;
}

export const ExperienceRecoveries: React.FC<ExperienceRecoveriesProps> = ({ onNavigateToVerifier, focus, onFocusHandled }) => {
  const list = useReleaseList();

  useEffect(() => {
    if (!focus) return;
    const t = window.setTimeout(() => {
      document.getElementById(`recovery-${focus.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      onFocusHandled?.();
    }, 50);
    return () => window.clearTimeout(t);
  }, [focus, onFocusHandled]);

  return (
    <section aria-labelledby="experience-recoveries-heading" className="space-y-4">
      <div className="space-y-1.5 px-1">
        <h2 id="experience-recoveries-heading" className="text-lg sm:text-xl font-bold tracking-tight flex items-center gap-2 text-slate-900 dark:text-white">
          <OsLogo os="experienceui" size={22} alt="" loading="eager" />
          <span>Experience recoveries</span>
        </h2>
        <p className="text-xs text-slate-600 dark:text-[#a1a8b3] leading-relaxed max-w-3xl">
          ExperienceTWRP is <a href={TWRP_URL} target="_blank" rel="noopener noreferrer" className="underline font-semibold rounded text-teal-700 dark:text-teal-300">TWRP</a>{' '}
          (by Team Win Recovery Project) with the Experience theme, for specific devices. These are unofficial community
          builds, not made or endorsed by TeamWin, Huawei or Samsung. Flash only the image made for your device.
        </p>
        <p role="status" aria-live="polite" className="text-[11px] text-slate-600 dark:text-[#a1a8b3]">
          {list.status === 'loading' && 'Reading sizes, checksums and release status from GitHub…'}
          {list.status === 'ok' && 'Sizes, SHA-256 and pre-release status are read live from the GitHub releases. Downloads start directly from GitHub.'}
          {list.status === 'error' &&
            'Sizes and checksums could not be read from GitHub right now, so none are shown. The download links still work.'}
        </p>
      </div>
      <div className="space-y-5 sm:space-y-6">
        {EXPERIENCE_RECOVERIES.map((r) => (
          <RecoveryCard key={r.id} recovery={r} list={list} onNavigateToVerifier={onNavigateToVerifier} />
        ))}
      </div>
    </section>
  );
};

export default ExperienceRecoveries;
