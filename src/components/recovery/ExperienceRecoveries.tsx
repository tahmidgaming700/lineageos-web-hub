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

// Material 3 Expressive. Focus: the base layer draws the M3 focus ring (3px secondary outline) on every
// link, button and [tabindex]; no ring utilities here.

/** Primary action: filled button (one per card). */
const primaryBtn = 'm3-btn-filled';

/** Secondary action: tonal button. */
const tonalBtn = 'm3-btn-tonal m3-btn-xs';

/** Low-emphasis file links: outlined buttons. */
const fileBtn = 'm3-btn-outlined m3-btn-xs';

/** Status labels as M3 tags (warning / error containers; neutral for the rest). */
const tagTone = {
  warning: 'm3-tag-warning',
  error: 'm3-tag-error',
  neutral: '',
} as const;
const noteWarning = 'bg-warning-container text-on-warning-container';
const noteError = 'bg-error-container text-on-error-container';

/** A shell command on its own line: never wrapped; scrolls sideways inside its box on narrow screens. */
const Command: React.FC<{ children: string }> = ({ children }) => (
  <div className="mt-2 flex items-center gap-2 min-w-0">
    <pre
      tabIndex={0}
      className="flex-1 min-w-0 overflow-x-auto whitespace-pre rounded-shape-sm bg-surface-container-highest px-3 py-2 font-mono type-body-sm text-on-surface"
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
      className="m3-icon-btn m3-btn-xs shrink-0"
      aria-label={copied ? 'Copied' : label}
      title={copied ? 'Copied' : label}
    >
      {copied ? <Check className="text-success" /> : <Copy />}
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
        className={fileBtn}
        aria-label={`Download ${name}${asset ? ` (${formatBytes(asset.size)})` : ''}`}
      >
        {role === 'sums' ? <FileCheck2 aria-hidden="true" /> : <FileText aria-hidden="true" />}
        <span className="[overflow-wrap:anywhere]">{label}</span>
      </a>
    );
  };

  // Tablet renders are landscape: a wide tile lets them fill it instead of shrinking to a sliver.
  const isTablet = /\btab\b/i.test(recovery.deviceName);

  return (
    <article
      id={`recovery-${recovery.id}`}
      aria-labelledby={headingId}
      className="m3-pane scroll-mt-24 p-4 sm:p-6 space-y-6 min-w-0"
    >
      {/* Device */}
      <div className="flex items-start gap-3 sm:gap-4 min-w-0">
        <DevicePhoto
          codename={recovery.codename}
          name={recovery.deviceName}
          width={isTablet ? 192 : 96}
          height={isTablet ? 128 : 160}
          padded={!isTablet}
          className={`${isTablet ? 'w-28 h-20 sm:w-36 sm:h-24' : 'w-16 h-28 sm:w-20 sm:h-32'} rounded-shape-lg shrink-0`}
        />
        <div className="min-w-0 flex-1 space-y-2">
          <h3 id={headingId} className="type-title-md-emph sm:type-title-lg-emph text-on-surface">
            {recovery.deviceName}
          </h3>
          <div className="type-body-sm text-on-surface-variant">
            <span className="font-mono font-semibold text-on-surface">{recovery.models[0]}</span>
            {recovery.models.length > 1 && <span> · also {recovery.models.slice(1).join(', ')}</span>}
            <span> · codename </span>
            <span className="font-mono">{recovery.codename}</span>
          </div>
          {recovery.alsoKnownAs && (
            <div className="type-body-sm text-on-surface-variant">{recovery.alsoKnownAs}</div>
          )}
          <ul className="flex flex-wrap gap-2 pt-1" aria-label="Status">
            {badges.map((b) => (
              <li
                key={b}
                className={`m3-tag ${
                  b === 'Pre-release' ? tagTone.warning : b === recovery.untestedLabel ? tagTone.error : tagTone.neutral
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
          className={`flex items-start gap-3 rounded-shape-lg ${noteWarning} p-4 type-body-md`}
        >
          <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <div className="space-y-1 min-w-0">
            <div className="type-title-sm-emph">{badges.join(' · ')}</div>
            {recovery.checked && <p>{recovery.checked}</p>}
          </div>
        </div>
      )}

      {recovery.requirement && (
        <div className={`flex items-start gap-3 rounded-shape-lg ${noteError} p-4 type-body-md`}>
          <LockKeyhole className="w-5 h-5 shrink-0" aria-hidden="true" />
          <div className="space-y-1 min-w-0">
            <div className="type-title-sm-emph">{recovery.requirement.title}</div>
            <p>{recovery.requirement.text}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 min-w-0">
        {/* Facts + downloads */}
        <div className="m3-tile p-4 space-y-4 min-w-0">
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 type-body-md">
            {recovery.soc && (
              <>
                <dt className="text-on-surface-variant">SoC</dt>
                <dd className="text-on-surface">{recovery.soc}</dd>
              </>
            )}
            <dt className="text-on-surface-variant">Recovery</dt>
            <dd className="text-on-surface">
              ExperienceTWRP · TWRP {status.version}
              {recovery.versionString && (
                <span className="block font-mono type-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                  {recovery.versionString}
                </span>
              )}
            </dd>
            <dt className="text-on-surface-variant">Partition</dt>
            <dd className="font-mono text-on-surface">{recovery.partition}</dd>
            {recovery.firmware && (
              <>
                <dt className="text-on-surface-variant">Firmware</dt>
                <dd className="text-on-surface">{recovery.firmware}</dd>
              </>
            )}
            <dt className="text-on-surface-variant">Made from</dt>
            <dd className="text-on-surface">{recovery.basis}</dd>
            <dt className="text-on-surface-variant">Image</dt>
            <dd className="text-on-surface min-w-0">
              <span className="font-mono [overflow-wrap:anywhere]">{imageName}</span>
              {image && (
                <span className="block type-body-sm text-on-surface-variant">
                  {size} ({image.size.toLocaleString('en-US')} bytes)
                </span>
              )}
            </dd>
          </dl>

          {sha && (
            <div className="space-y-2 type-body-md pt-4 border-t border-outline-variant">
              <div className="type-label-lg text-on-surface-variant">SHA-256</div>
              <div className="flex items-start gap-2 min-w-0">
                <code className="flex-1 min-w-0 font-mono type-body-sm break-all text-on-surface">{sha}</code>
                <CopyButton text={sha} label={`Copy SHA-256 of ${imageName}`} />
              </div>
              {onNavigateToVerifier && (
                <button
                  type="button"
                  onClick={() => onNavigateToVerifier(sha, imageName)}
                  className={tonalBtn}
                >
                  <ShieldCheck aria-hidden="true" />
                  <span>Verify a downloaded copy</span>
                </button>
              )}
            </div>
          )}

          <div className="space-y-3">
            {status.missing ? (
              <p className="type-body-md text-on-surface-variant">This recovery is not published right now.</p>
            ) : status.imageMissing ? (
              <p className="type-body-md text-on-surface-variant">
                The image is not in the release right now (it may be being rebuilt). Try again in a few minutes.
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              {canDownload && hrefFor('image') && (
                <a
                  href={hrefFor('image')}
                  download={imageName}
                  className={primaryBtn}
                  aria-label={`Download ${imageName}${size ? `, ${size}` : ''}`}
                >
                  <DownloadCloud aria-hidden="true" />
                  <span>Download .img{size ? ` · ${size}` : ''}</span>
                </a>
              )}
              {recovery.files.odin && hrefFor('odin') && (
                <a
                  href={hrefFor('odin')}
                  download={recovery.files.odin}
                  className="m3-btn-tonal"
                  aria-label={`Download ${recovery.files.odin} for Odin${assets.odin ? `, ${formatBytes(assets.odin.size)}` : ''}`}
                >
                  <DownloadCloud aria-hidden="true" />
                  <span>Odin .tar.md5{assets.odin ? ` · ${formatBytes(assets.odin.size)}` : ''}</span>
                </a>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {RECOVERY_EXTRA_FILE_ROLES.map(fileLink)}
              {release?.html_url && (
                <a href={release.html_url} target="_blank" rel="noopener noreferrer" className={fileBtn}>
                  <span>Release notes</span>
                  <ExternalLink aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Flashing guide */}
        <div className="space-y-3 min-w-0 lg:p-2">
          <h4 className="type-title-md-emph flex items-center gap-2 text-on-surface">
            <Terminal className="w-5 h-5 text-primary" aria-hidden="true" />
            <span>How to flash</span>
          </h4>
          {status.flashCommandInNotes === false && (
            <p className={`type-body-sm rounded-shape-md ${noteWarning} px-3 py-2`}>
              The current release notes no longer show the command below. Follow the README attached to the release.
            </p>
          )}
          <ol className="list-decimal pl-5 space-y-3 type-body-md text-on-surface-variant marker:font-bold marker:text-primary">
            {recovery.steps.map((step, i) => (
              <li key={i} className="min-w-0">
                {step.text}
                {step.command && <Command>{step.command}</Command>}
              </li>
            ))}
          </ol>
          {recovery.never && (
            <p className={`type-body-sm rounded-shape-md ${noteError} px-3 py-2`}>
              {recovery.never}
            </p>
          )}
          {recovery.critical?.map((c) => (
            <p
              key={c}
              role="note"
              className={`flex items-start gap-2 type-body-sm rounded-shape-md ${noteError} px-3 py-2`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">{c}</span>
            </p>
          ))}
          <div className="space-y-2">
            <div className="type-title-sm-emph flex items-center gap-2 text-on-surface">
              <RotateCcw className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>{recovery.restoreTitle ?? 'Back to stock'}</span>
            </div>
            {recovery.restore.map((step, i) => (
              <div key={i} className="type-body-md text-on-surface-variant min-w-0">
                {step.text}
                {step.command && <Command>{step.command}</Command>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Limits */}
      <div className="border-t border-outline-variant pt-4">
        <button
          type="button"
          onClick={() => setLimitsOpen((v) => !v)}
          aria-expanded={limitsOpen}
          aria-controls={limitsId}
          className="m3-btn-text m3-btn-xs -ml-3"
        >
          <span>What to expect</span>
          <span className="sr-only"> on the {recovery.deviceName}</span>
          <ChevronDown className={`transition-transform duration-(--md-sys-motion-spatial-fast-duration) ease-spatial-fast ${limitsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <ul id={limitsId} hidden={!limitsOpen} className="mt-3 list-disc pl-5 space-y-2 type-body-md text-on-surface-variant">
          {recovery.limits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>

      <p className="type-body-sm text-on-surface-variant">
        Credits:{' '}
        {recovery.credits.map((c, i) => (
          <React.Fragment key={c.label}>
            {i > 0 && '; '}
            {c.href ? (
              <a href={c.href} target="_blank" rel="noopener noreferrer" className="underline font-semibold rounded-shape-xs text-primary">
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
      <div className="space-y-2 px-1">
        <h2 id="experience-recoveries-heading" className="type-title-lg-emph sm:type-headline-sm-emph flex items-center gap-3 text-on-surface">
          <span className="m3-icon-well m3-icon-well-tertiary" aria-hidden="true">
            <OsLogo os="experienceui" size={22} alt="" loading="eager" />
          </span>
          <span>Experience recoveries</span>
        </h2>
        <p className="type-body-md text-on-surface-variant max-w-3xl">
          ExperienceTWRP is <a href={TWRP_URL} target="_blank" rel="noopener noreferrer" className="underline font-semibold rounded-shape-xs text-primary">TWRP</a>{' '}
          (by Team Win Recovery Project) with the Experience theme, for specific devices. These are unofficial community
          builds, not made or endorsed by TeamWin, Huawei or Samsung. Flash only the image made for your device.
        </p>
        <p role="status" aria-live="polite" className="type-body-sm text-on-surface-variant">
          {list.status === 'loading' && 'Reading sizes, checksums and release status from GitHub…'}
          {list.status === 'ok' && 'Sizes, SHA-256 and pre-release status are read live from the GitHub releases. Downloads start directly from GitHub.'}
          {list.status === 'error' &&
            'Sizes and checksums could not be read from GitHub right now, so none are shown. The download links still work.'}
        </p>
      </div>
      <div className="space-y-6">
        {EXPERIENCE_RECOVERIES.map((r) => (
          <RecoveryCard key={r.id} recovery={r} list={list} onNavigateToVerifier={onNavigateToVerifier} />
        ))}
      </div>
    </section>
  );
};

export default ExperienceRecoveries;
