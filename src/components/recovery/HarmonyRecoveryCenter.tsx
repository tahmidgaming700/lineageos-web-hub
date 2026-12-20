import React, { useState } from 'react';
import {
  ShieldCheck,
  Terminal,
  Copy,
  Check,
  AlertTriangle,
  ExternalLink,
  Code2,
  HardDrive,
  Cpu,
} from 'lucide-react';
import { ExperienceRecoveries } from './ExperienceRecoveries';
import { InternetRecoveryGuideCard } from './InternetRecoveryGuideCard';

interface HarmonyRecoveryCenterProps {
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
  /** Recovery card to scroll to (set by the command palette). */
  focusRecovery?: { id: string; n: number } | null;
  onFocusRecoveryHandled?: () => void;
}

export const HarmonyRecoveryCenter: React.FC<HarmonyRecoveryCenterProps> = ({ onNavigateToVerifier, focusRecovery, onFocusRecoveryHandled }) => {
  const [manifestUrl, setManifestUrl] = useState('https://github.com/LineageOS/android');
  const [branch, setBranch] = useState('lineage-21.0');
  const [codename, setCodename] = useState('akita');
  const [lunchTarget, setLunchTarget] = useState('lineage_akita-userdebug');
  const [buildTarget, setBuildTarget] = useState('recoveryimage');
  const [script, setScript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerateScript = () => {
    // Regex validations matching HarmonyRecoveryBuildScreen.kt from Android app
    const validUrl = /^https:\/\/[A-Za-z0-9.-]+(?::[0-9]+)?\/[A-Za-z0-9._~:/-]+$/.test(manifestUrl);
    const validBranch =
      /^[A-Za-z0-9._/-]+$/.test(branch) && !branch.startsWith('-') && !branch.includes('..');
    const validCodename = /^[A-Za-z0-9_-]+$/.test(codename);
    const validLunch = /^[A-Za-z0-9_.-]+$/.test(lunchTarget);
    const validTarget = /^[A-Za-z0-9_.-]+$/.test(buildTarget);

    if (!validUrl || !validBranch || !validCodename || !validLunch || !validTarget) {
      setError(
        'Check every field. Use an HTTPS manifest URL and simple branch, codename, lunch-target, and build-target values without shell metacharacters.'
      );
      setScript('');
      return;
    }

    setError(null);
    const generated = `#!/usr/bin/env bash
set -euo pipefail
# Harmony Recovery build plan for device: ${codename}
# Run only on a Linux build host with the required toolchain and disk space.
# Confirm the manifest, branch, device tree and build target with the project maintainers.
WORKDIR="\${HOME}/harmony-recovery-${codename}"
mkdir -p "$WORKDIR"
cd "$WORKDIR"
repo init -u '${manifestUrl}' -b '${branch}'
repo sync -c --force-sync -j"\$(nproc)"
source build/envsetup.sh
lunch '${lunchTarget}'
mka '${buildTarget}'
echo "Build command finished. Locate the output using the source tree's documented output path."
`;
    setScript(generated);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Page header */}
      <div className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
            <ShieldCheck className="w-6 h-6" />
          </span>
          <span>Recoveries</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          ExperienceTWRP recovery images for specific devices, and the Harmony Recovery build planner.
        </p>
      </div>

      {/* Internet Recovery guide (static pages in public/recovery/) */}
      <InternetRecoveryGuideCard />

      {/* ExperienceTWRP downloads */}
      <ExperienceRecoveries onNavigateToVerifier={onNavigateToVerifier} focus={focusRecovery} onFocusHandled={onFocusRecoveryHandled} />

      {/* Harmony Recovery header */}
      <div className="space-y-2 pt-4 px-1">
        <h2 className="type-title-lg-emph sm:type-headline-sm-emph text-on-surface flex items-center gap-3">
          <span className="m3-shape-cookie w-12 h-12 bg-primary-container text-on-primary-container flex items-center justify-center shrink-0" aria-hidden="true">
            <ShieldCheck className="w-6 h-6" />
          </span>
          <span>Harmony Recovery Centre & Build Lab</span>
        </h2>
        <p className="type-body-md text-on-surface-variant">
          Android utility for recovery release tracking, reproducible Linux build script generation, and verified ROM handoff.
        </p>
      </div>

      {/* Overview & Project Identity Card */}
      <div className="m3-pane p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-outline-variant">
          <div>
            <h2 className="type-title-lg-emph text-on-surface">
              Harmony Recovery Project Overview
            </h2>
            <div className="type-body-md text-on-surface-variant mt-1">
              Source Version <strong>2.0.1 (In Preparation)</strong> · Previous Release:{' '}
              <a
                href="https://github.com/tahmidgaming700/lineageos-archive-downloader/releases/tag/v2.0.0"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-semibold underline-offset-2 hover:underline"
              >
                v2.0.0
              </a>
            </div>
          </div>

          <a
            href="https://github.com/tahmidgaming700/lineageos-archive-downloader"
            target="_blank"
            rel="noopener noreferrer"
            className="m3-btn-tonal self-start sm:self-auto"
          >
            <span>Repository Documentation</span>
            <ExternalLink />
          </a>
        </div>

        <p className="type-body-md text-on-surface-variant">
          Harmony Recovery works alongside the native Android application (<code className="font-mono type-body-sm text-primary">com.tahmidgaming.lineageupdater</code>) to manage custom recovery release discovery, automated build script planning, and root-only verified flashing handoffs.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="m3-tile p-4 space-y-1">
            <div className="type-title-sm-emph text-on-surface">Minimum OS Target</div>
            <div className="type-body-md text-on-surface-variant">Android 6.0 (API 23) or higher</div>
          </div>
          <div className="m3-tile p-4 space-y-1">
            <div className="type-title-sm-emph text-on-surface">Architecture Support</div>
            <div className="type-body-md text-on-surface-variant">ARM64-v8a & ARM (armeabi-v7a)</div>
          </div>
          <div className="m3-tile p-4 space-y-1">
            <div className="type-title-sm-emph text-on-surface">Security Model</div>
            <div className="type-body-md text-on-surface-variant">SHA-256 byte digest verification</div>
          </div>
        </div>
      </div>

      {/* Linux Build Script Lab (From HarmonyRecoveryBuildScreen.kt) */}
      <div className="m3-pane p-4 sm:p-6 space-y-6">
        <div className="space-y-2">
          <h2 className="type-title-lg-emph text-on-surface flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-primary" aria-hidden="true">
              <Code2 className="w-5 h-5" />
            </span>
            <span>Harmony Recovery Build Script Planner</span>
          </h2>
          <p className="type-body-md text-on-surface-variant">
            Prepare a reproducible recovery-image build script for a real Linux build host. This utility does not compile or fabricate an image on the phone or in the browser. Use only trusted manifest sources and verified device trees.
          </p>
        </div>

        {/* Warning banner */}
        <div className="rounded-shape-lg bg-error-container text-on-error-container p-4 flex items-start gap-3 type-body-md">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div>
            Recovery builds require <strong>100+ GB of free storage</strong>, 16+ GB RAM, Java/JDK 17 toolchains, and hours of compilation time. The exact lunch target and build target depend on your target device's source tree.
          </div>
        </div>

        {/* Form Inputs */}
        <div className="space-y-4">
          <div>
            <label className="m3-field-label">
              Manifest Repository URL (HTTPS)
            </label>
            <input
              type="text"
              value={manifestUrl}
              onChange={(e) => {
                setManifestUrl(e.target.value);
                setScript('');
                setError(null);
              }}
              placeholder="https://github.com/owner/manifest"
              className="m3-field-outlined w-full type-body-md font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="m3-field-label">
                Manifest Branch
              </label>
              <input
                type="text"
                value={branch}
                onChange={(e) => {
                  setBranch(e.target.value);
                  setScript('');
                  setError(null);
                }}
                placeholder="e.g. lineage-21.0"
                className="m3-field-outlined w-full type-body-md font-mono"
              />
            </div>

            <div>
              <label className="m3-field-label">
                Device Codename
              </label>
              <input
                type="text"
                value={codename}
                onChange={(e) => {
                  setCodename(e.target.value);
                  setScript('');
                  setError(null);
                }}
                placeholder="e.g. akita, alioth"
                className="m3-field-outlined w-full type-body-md font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="m3-field-label">
                Exact Lunch Target
              </label>
              <input
                type="text"
                value={lunchTarget}
                onChange={(e) => {
                  setLunchTarget(e.target.value);
                  setScript('');
                  setError(null);
                }}
                placeholder="e.g. lineage_akita-userdebug"
                className="m3-field-outlined w-full type-body-md font-mono"
              />
            </div>

            <div>
              <label className="m3-field-label">
                Build Target
              </label>
              <input
                type="text"
                value={buildTarget}
                onChange={(e) => {
                  setBuildTarget(e.target.value);
                  setScript('');
                  setError(null);
                }}
                placeholder="recoveryimage"
                className="m3-field-outlined w-full type-body-md font-mono"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="m3-field-supporting m3-field-supporting-error type-body-md">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerateScript}
            className="m3-btn-filled m3-btn-md w-full"
          >
            Generate Linux Build Script
          </button>
        </div>

        {/* Script Output Box */}
        {script && (
          <div className="space-y-3 pt-4 border-t border-outline-variant motion-safe:animate-m3-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="type-title-sm-emph text-on-surface">
                Generated Build Script
              </span>
              <div className="m3-btn-group">
                <button
                  onClick={handleCopy}
                  className="m3-btn-tonal m3-btn-xs"
                >
                  {copied ? (
                    <>
                      <Check />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy />
                      <span>Copy Script</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => setScript('')}
                  className="m3-btn-text m3-btn-xs"
                >
                  Clear
                </button>
              </div>
            </div>

            <pre className="p-4 rounded-shape-lg bg-surface-container-highest text-on-surface type-body-sm font-mono overflow-x-auto select-all">
              {script}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
