import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Hash,
  ShieldCheck,
  FileText,
  Smartphone,
  Layers,
  Terminal,
  Code2,
  Check,
  Copy,
  AlertCircle,
  FileCheck,
  Info,
  ChevronRight,
} from 'lucide-react';
import { useScrollActiveIntoView } from '../../lib/useScrollActiveIntoView';
import { calculateSha256, calculateStringSha256, compareChecksums } from '../../lib/crypto';

interface DeveloperToolboxProps {
  initialToolId?: string;
  initialExpectedHash?: string;
  initialFilename?: string;
}

export const DeveloperToolbox: React.FC<DeveloperToolboxProps> = ({
  initialToolId = 'sha256',
  initialExpectedHash = '',
  initialFilename = '',
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialToolId);
  const { ref: tabRowRef, canScrollRight: tabRowMore, canScrollLeft: tabRowScrolled } = useScrollActiveIntoView<HTMLDivElement>(activeTab);

  // Sync if initial props change
  useEffect(() => {
    if (initialToolId) setActiveTab(initialToolId);
  }, [initialToolId]);

  // 1. SHA-256 Calculator State
  const [calcMode, setCalcMode] = useState<'file' | 'text'>('file');
  const [calcText, setCalcText] = useState('');
  const [calcFile, setCalcFile] = useState<File | null>(null);
  const [calcHash, setCalcHash] = useState<string>('');
  const [calcProgress, setCalcProgress] = useState<number>(0);
  const [calcLoading, setCalcLoading] = useState<boolean>(false);

  // 2. File Checksum Verifier State
  const [verifyFile, setVerifyFile] = useState<File | null>(null);
  const [expectedHash, setExpectedHash] = useState<string>(initialExpectedHash);
  const [actualHash, setActualHash] = useState<string>('');
  const [verifyProgress, setVerifyProgress] = useState<number>(0);
  const [verifyLoading, setVerifyLoading] = useState<boolean>(false);
  const [verifyResult, setVerifyResult] = useState<'match' | 'mismatch' | null>(null);

  useEffect(() => {
    if (initialExpectedHash) {
      setExpectedHash(initialExpectedHash);
      setActiveTab('verifier');
    }
  }, [initialExpectedHash]);

  // 3. Build.prop Viewer State
  const [buildPropText, setBuildPropText] = useState<string>(`# Sample Android build.prop
ro.build.version.release=14
ro.build.version.sdk=34
ro.build.version.security_patch=2024-04-05
ro.product.model=Pixel 8a
ro.product.device=akita
ro.product.manufacturer=Google
ro.product.cpu.abi=arm64-v8a
ro.product.cpu.abilist=arm64-v8a
ro.treble.enabled=true
ro.build.ab_update=true
ro.boot.dynamic_partitions=true
ro.build.fingerprint=google/akita/akita:14/AP2A.240405.002/11481092:user/release-keys
`);
  const [buildPropFilter, setBuildPropFilter] = useState('');

  // 4. OTA Payload properties viewer
  const [payloadText, setPayloadText] = useState<string>(`FILE_HASH=ffeba9979e7e060ce2e860be75e6d92d785b01d0cf4d964fa13487b7dbe32fe1
FILE_SIZE=1498626624
METADATA_HASH=c83df0fd755791ca50556f05a606d88f49d1ffd7
METADATA_SIZE=142240
`);

  // 5. Firmware Build ID Parser
  const [buildIdInput, setBuildIdInput] = useState<string>('AP2A.240805.005');

  // 6. JSON Formatter
  const [jsonInput, setJsonInput] = useState<string>('{"model":"akita","oem":"Google","sdk":34,"treble":true}');
  const [jsonOutput, setJsonOutput] = useState<string>('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Handlers for SHA-256 Calculator
  const handleCalculateFileHash = async (file: File) => {
    setCalcFile(file);
    setCalcLoading(true);
    setCalcProgress(0);
    try {
      const hash = await calculateSha256(file, (p) => setCalcProgress(p.percentage));
      setCalcHash(hash);
    } catch (err) {
      console.warn('Calculation error:', err);
    } finally {
      setCalcLoading(false);
    }
  };

  const handleCalculateTextHash = async () => {
    if (!calcText) return;
    const hash = await calculateStringSha256(calcText);
    setCalcHash(hash);
  };

  // Handlers for File Checksum Verifier
  const handleRunVerification = async () => {
    if (!verifyFile || !expectedHash.trim()) return;
    setVerifyLoading(true);
    setVerifyProgress(0);
    setVerifyResult(null);

    try {
      const computed = await calculateSha256(verifyFile, (p) => setVerifyProgress(p.percentage));
      setActualHash(computed);
      const isMatch = compareChecksums(computed, expectedHash);
      setVerifyResult(isMatch ? 'match' : 'mismatch');
    } catch (err) {
      console.warn('Verify error:', err);
    } finally {
      setVerifyLoading(false);
    }
  };

  // Parse build.prop lines
  const parsedBuildProp = React.useMemo(() => {
    const lines = buildPropText.split('\n');
    const result: { key: string; value: string; isImportant: boolean }[] = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim();
        const value = trimmed.slice(eqIdx + 1).trim();
        const isImportant =
          key.includes('fingerprint') ||
          key.includes('version.sdk') ||
          key.includes('version.release') ||
          key.includes('security_patch') ||
          key.includes('treble') ||
          key.includes('dynamic_partitions') ||
          key.includes('ab_update');
        result.push({ key, value, isImportant });
      }
    }
    return result;
  }, [buildPropText]);

  // Parse Google Build ID: e.g. AP2A.240805.005
  const parsedBuildId = React.useMemo(() => {
    const id = buildIdInput.trim();
    // Google pattern: [Branch][YearQuarter][Date].[BuildNum]
    if (/^[A-Z0-9]{4}\.\d{6}\.\d{3}$/.test(id)) {
      const branch = id.slice(0, 4);
      const yymmdd = id.slice(5, 11);
      const year = '20' + yymmdd.slice(0, 2);
      const month = yymmdd.slice(2, 4);
      const day = yymmdd.slice(4, 6);
      const sub = id.slice(12);
      return {
        brand: 'Google / Pixel standard',
        branch,
        date: `${year}-${month}-${day}`,
        revision: sub,
      };
    }
    return {
      brand: 'Custom / OEM format',
      branch: id,
      date: 'N/A',
      revision: 'N/A',
    };
  }, [buildIdInput]);

  // Material 3 Expressive styling shared by every tool panel (visual only).
  const toolCard = 'm3-pane p-4 sm:p-6';
  const toolIcon = 'm3-icon-well m3-icon-well-primary';
  const toolTitle = 'type-title-lg-emph text-on-surface flex items-center gap-3';
  const toolDesc = 'type-body-md text-on-surface-variant';
  const terminal =
    'p-3 rounded-shape-md bg-surface-container-highest text-on-surface font-mono type-body-sm select-all overflow-x-auto';
  const dropzone =
    'm3-tile m3-state text-center cursor-pointer border-2 border-dashed border-outline-variant hover:border-primary transition-colors';
  const tableHead = 'bg-surface-container-highest text-on-surface-variant type-label-lg';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
            <Wrench className="w-6 h-6" />
          </span>
          <span>Android Developer Toolbox</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          Client-side cryptographic verification and firmware analysis utilities. Calculations execute locally in your browser.
        </p>
      </div>

      {/* Tabs navigation */}
      <div className="m3-pane relative p-2 sm:p-3">
        <div ref={tabRowRef} className={`flex items-center gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap p-1 -m-1 max-sm:pr-10 ${tabRowMore && tabRowScrolled ? 'max-sm:scroll-fade-x-both' : tabRowMore ? 'max-sm:scroll-fade-x' : tabRowScrolled ? 'max-sm:scroll-fade-x-start' : ''} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
          {[
            { id: 'sha256', label: '1. SHA-256 Calculator', icon: Hash },
            { id: 'verifier', label: '2. Checksum Verifier', icon: ShieldCheck },
            { id: 'buildprop', label: '3. Build.prop Viewer', icon: FileText },
            { id: 'androidversions', label: '4. Android API Levels', icon: Smartphone },
            { id: 'payload', label: '5. OTA Payload Props', icon: Layers },
            { id: 'buildparser', label: '6. Build ID Parser', icon: Code2 },
            { id: 'fastboot', label: '7. Fastboot Helper', icon: Terminal },
            { id: 'json', label: '8. JSON Formatter', icon: Code2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                data-active={isActive}
                aria-pressed={isActive}
                onClick={() => setActiveTab(tab.id)}
                className="m3-chip-filter shrink-0"
              >
                {isActive ? <Check className="w-4.5 h-4.5" /> : <Icon className="w-4.5 h-4.5" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        {tabRowMore && (
          <span
            aria-hidden="true"
            className="sm:hidden pointer-events-none absolute right-0 inset-y-0 w-28 rounded-r-shape-xl bg-linear-to-l from-surface-container from-45% to-transparent flex items-center justify-end pr-3"
          >
            <span className="w-8 h-8 rounded-shape-full bg-surface-container-highest text-on-surface-variant shadow-elevation-1 flex items-center justify-center">
              <ChevronRight className="w-4 h-4" />
            </span>
          </span>
        )}
      </div>

      {/* TOOL 1: SHA-256 Calculator */}
      {activeTab === 'sha256' && (
        <div className={`${toolCard} space-y-6 motion-safe:animate-m3-fade-in`}>
          <div className="space-y-2">
            <h2 className={toolTitle}>
              <span className={toolIcon} aria-hidden="true"><Hash className="w-5 h-5" /></span>
              <span>Client-Side SHA-256 Calculator</span>
            </h2>
            <p className={toolDesc}>
              Computes standard cryptographic 256-bit hash using the native browser Web Crypto API. Files are never transmitted over the network.
            </p>
          </div>

          <div className="m3-segmented max-w-full">
            <button
              aria-pressed={calcMode === 'file'}
              onClick={() => {
                setCalcMode('file');
                setCalcHash('');
              }}
            >
              {calcMode === 'file' && <Check />}
              File Hash (Drag & Drop)
            </button>
            <button
              aria-pressed={calcMode === 'text'}
              onClick={() => {
                setCalcMode('text');
                setCalcHash('');
              }}
            >
              {calcMode === 'text' && <Check />}
              Text String
            </button>
          </div>

          {calcMode === 'file' ? (
            <div className="space-y-4">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files[0]) {
                    handleCalculateFileHash(e.dataTransfer.files[0]);
                  }
                }}
                className={`${dropzone} p-8`}
                onClick={() => document.getElementById('calc-file-input')?.click()}
              >
                <input
                  id="calc-file-input"
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleCalculateFileHash(e.target.files[0]);
                  }}
                />
                <div className="m3-shape-cookie w-16 h-16 bg-primary-container text-on-primary-container flex items-center justify-center mx-auto mb-3" aria-hidden="true">
                  <Hash className="w-7 h-7" />
                </div>
                <div className="type-title-sm-emph text-on-surface [overflow-wrap:anywhere]">
                  {calcFile ? calcFile.name : 'Click to select ROM zip, boot image, or drag & drop here'}
                </div>
                <div className="type-body-sm text-on-surface-variant mt-1">
                  Supports large firmware zip files (1GB - 4GB+)
                </div>
              </div>

              {calcLoading && (
                <div className="space-y-2">
                  <div className="flex justify-between type-body-sm text-on-surface-variant">
                    <span>Hashing progress...</span>
                    <span>{calcProgress}%</span>
                  </div>
                  <div
                    className="m3-progress-linear w-full"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={calcProgress}
                  >
                    <span style={{ width: `${calcProgress}%` }} />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={calcText}
                onChange={(e) => setCalcText(e.target.value)}
                placeholder="Paste string or text payload..."
                rows={4}
                className="m3-field-outlined w-full type-body-md font-mono"
              />
              <button
                onClick={handleCalculateTextHash}
                className="m3-btn-filled"
              >
                Compute SHA-256
              </button>
            </div>
          )}

          {calcHash && (
            <div className="m3-tile p-4 space-y-2 motion-safe:animate-m3-scale-in">
              <div className="type-label-lg-emph text-primary">
                Computed digest (hex)
              </div>
              <div className="flex items-center justify-between gap-3">
                <code className="font-mono type-body-md-emph text-on-surface break-all select-all">
                  {calcHash}
                </code>
                <button
                  onClick={() => navigator.clipboard.writeText(calcHash)}
                  className="m3-btn-tonal m3-btn-xs shrink-0"
                >
                  <Copy />
                  <span>Copy</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOOL 2: Checksum Verifier */}
      {activeTab === 'verifier' && (
        <div className={`${toolCard} space-y-6 motion-safe:animate-m3-fade-in`}>
          <div className="space-y-2">
            <h2 className={toolTitle}>
              <span className={toolIcon} aria-hidden="true"><ShieldCheck className="w-5 h-5" /></span>
              <span>ROM File Checksum Verifier</span>
            </h2>
            <p className={toolDesc}>
              Verify your downloaded LineageOS ZIP against the official published digest before flashing to prevent corrupted flashes.
            </p>
          </div>

          <div className="space-y-4">
            {/* Expected Hash Input */}
            <div>
              <label className="m3-field-label">
                Expected Official SHA-256 Hash
              </label>
              <input
                type="text"
                value={expectedHash}
                onChange={(e) => {
                  setExpectedHash(e.target.value);
                  setVerifyResult(null);
                }}
                placeholder="Paste published 64-character SHA-256 string from download page..."
                className="m3-field-outlined w-full type-body-md font-mono"
              />
            </div>

            {/* File Dropzone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files[0]) {
                  setVerifyFile(e.dataTransfer.files[0]);
                  setVerifyResult(null);
                }
              }}
              onClick={() => document.getElementById('verify-file-input')?.click()}
              className={`${dropzone} p-6`}
            >
              <input
                id="verify-file-input"
                type="file"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    setVerifyFile(e.target.files[0]);
                    setVerifyResult(null);
                  }
                }}
              />
              <div className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg mx-auto mb-3" aria-hidden="true">
                <FileCheck className="w-6 h-6" />
              </div>
              <div className="type-title-sm-emph text-on-surface [overflow-wrap:anywhere]">
                {verifyFile ? verifyFile.name : 'Select or drop downloaded ROM file to verify'}
              </div>
              <div className="type-body-sm text-on-surface-variant mt-1">
                {verifyFile ? `${(verifyFile.size / (1024 * 1024)).toFixed(1)} MB` : 'No file loaded yet'}
              </div>
            </div>

            {/* Run Button */}
            <button
              onClick={handleRunVerification}
              disabled={!verifyFile || !expectedHash.trim() || verifyLoading}
              className="m3-btn-filled m3-btn-md w-full"
            >
              {verifyLoading ? `Verifying bytes... (${verifyProgress}%)` : 'Verify Checksum'}
            </button>

            {verifyLoading && (
              <div
                className="m3-progress-linear w-full"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={verifyProgress}
              >
                <span style={{ width: `${verifyProgress}%` }} />
              </div>
            )}

            {/* Verification Result Card */}
            {verifyResult === 'match' && (
              <div className="p-4 rounded-shape-lg bg-success-container text-on-success-container space-y-2 motion-safe:animate-m3-pop">
                <div className="flex items-center gap-2 type-title-sm-emph">
                  <Check className="w-5 h-5 shrink-0" />
                  <span>CHECKSUM VERIFIED — INTEGRITY CONFIRMED</span>
                </div>
                <p className="type-body-md">
                  The downloaded file's SHA-256 matches the expected digest exactly. The package is authentic and intact.
                </p>
              </div>
            )}

            {verifyResult === 'mismatch' && (
              <div className="p-4 rounded-shape-lg bg-error-container text-on-error-container space-y-2 motion-safe:animate-m3-pop">
                <div className="flex items-center gap-2 type-title-sm-emph">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>CHECKSUM MISMATCH — DO NOT FLASH</span>
                </div>
                <p className="type-body-md">
                  The file digest does NOT match the expected value. The download may be corrupted, truncated, or tampered with. Delete the file and re-download.
                </p>
                <div className="type-body-sm font-mono break-all pt-1">
                  <div>Computed: {actualHash}</div>
                  <div>Expected: {expectedHash}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOOL 3: Build.prop Viewer */}
      {activeTab === 'buildprop' && (
        <div className={`${toolCard} space-y-6 motion-safe:animate-m3-fade-in`}>
          <div className="space-y-2">
            <h2 className={toolTitle}>
              <span className={toolIcon} aria-hidden="true"><FileText className="w-5 h-5" /></span>
              <span>Android build.prop Inspector</span>
            </h2>
            <p className={toolDesc}>
              Upload or paste <code className="font-mono">build.prop</code> to parse system properties, Treble support, API level, and fingerprint.
            </p>
          </div>

          <div className="space-y-3">
            <textarea
              value={buildPropText}
              onChange={(e) => setBuildPropText(e.target.value)}
              rows={6}
              placeholder="Paste contents of build.prop..."
              className="m3-field-outlined w-full type-body-md font-mono"
            />

            <input
              type="text"
              value={buildPropFilter}
              onChange={(e) => setBuildPropFilter(e.target.value)}
              placeholder="Filter properties (e.g. treble, abi, fingerprint, sdk)..."
              className="m3-field-search w-full type-body-md"
            />
          </div>

          {/* Parsed properties table */}
          <div className="m3-tile overflow-hidden max-h-80 overflow-y-auto">
            <table className="w-full text-left type-body-sm">
              <thead className={`${tableHead} sticky top-0`}>
                <tr>
                  <th className="py-3 px-4">Property Key</th>
                  <th className="py-3 px-4">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-mono">
                {parsedBuildProp
                  .filter((p) =>
                    !buildPropFilter ||
                    p.key.toLowerCase().includes(buildPropFilter.toLowerCase()) ||
                    p.value.toLowerCase().includes(buildPropFilter.toLowerCase())
                  )
                  .map((prop, idx) => (
                    <tr
                      key={idx}
                      className={
                        prop.isImportant
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'text-on-surface'
                      }
                    >
                      <td className={`py-2 px-4 select-all font-semibold ${prop.isImportant ? '' : 'text-on-surface-variant'}`}>
                        {prop.key}
                      </td>
                      <td className="py-2 px-4 select-all break-all">
                        {prop.value}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TOOL 4: Android Version & API Level Reference */}
      {activeTab === 'androidversions' && (
        <div className={`${toolCard} space-y-6 motion-safe:animate-m3-fade-in`}>
          <div className="space-y-2">
            <h2 className={toolTitle}>
              <span className={toolIcon} aria-hidden="true"><Smartphone className="w-5 h-5" /></span>
              <span>Android API Level & Architecture Reference</span>
            </h2>
            <p className={toolDesc}>
              Official timeline of Android releases, API levels, and major platform architectural milestones.
            </p>
          </div>

          <div className="m3-tile overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left type-body-sm">
              <thead className={tableHead}>
                <tr>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">API Level</th>
                  <th className="py-3 px-4">Codename</th>
                  <th className="py-3 px-4">Release Year</th>
                  <th className="py-3 px-4">Architecture Milestones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-mono">
                {[
                  { v: 'Android 15', api: '35', code: 'Vanilla Ice Cream', year: '2024', milestone: '16KB page size support, Private Space' },
                  { v: 'Android 14', api: '34', code: 'Upside Down Cake', year: '2023', milestone: 'Selected photo access, Predictive back' },
                  { v: 'Android 13', api: '33', code: 'Tiramisu', year: '2022', milestone: 'Per-app language, Notification runtime permissions' },
                  { v: 'Android 12L / 12', api: '32 / 31', code: 'Snow Cone', year: '2021', milestone: 'Material You, Dynamic Color, Mic/Camera indicators' },
                  { v: 'Android 11', api: '30', code: 'Red Velvet Cake', year: '2020', milestone: 'Virtual A/B OTA, Scoped storage enforcement' },
                  { v: 'Android 10', api: '29', code: 'Quince Tart (Q)', year: '2019', milestone: 'Dynamic Partitions (super), System-as-Root requirement' },
                  { v: 'Android 9', api: '28', code: 'Pie', year: '2018', milestone: 'VNDK enforcement, Display notch support' },
                  { v: 'Android 8.1 / 8.0', api: '27 / 26', code: 'Oreo', year: '2017', milestone: 'Project Treble introduced (HAL/Framework separation)' },
                  { v: 'Android 7.1 / 7.0', api: '25 / 24', code: 'Nougat', year: '2016', milestone: 'Seamless A/B updates, File-based encryption' },
                  { v: 'Android 6.0', api: '23', code: 'Marshmallow', year: '2015', milestone: 'Runtime permissions, Adoptable storage' },
                ].map((row, idx) => (
                  <tr key={idx} className="text-on-surface">
                    <td className="py-3 px-4 font-sans type-body-md-emph whitespace-nowrap">
                      {row.v}
                    </td>
                    <td className="py-3 px-4 font-bold text-primary whitespace-nowrap">
                      {row.api}
                    </td>
                    <td className="py-3 px-4">
                      {row.code}
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant">{row.year}</td>
                    <td className="py-3 px-4 font-sans type-body-md">
                      {row.milestone}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TOOL 5: OTA Payload Properties */}
      {activeTab === 'payload' && (
        <div className={`${toolCard} space-y-6 motion-safe:animate-m3-fade-in`}>
          <div className="space-y-2">
            <h2 className={toolTitle}>
              <span className={toolIcon} aria-hidden="true"><Layers className="w-5 h-5" /></span>
              <span>OTA Payload Properties Parser</span>
            </h2>
            <p className={toolDesc}>
              Inspect parameters extracted from Android OTA <code className="font-mono">payload_properties.txt</code> files.
            </p>
          </div>

          <textarea
            value={payloadText}
            onChange={(e) => setPayloadText(e.target.value)}
            rows={5}
            className="m3-field-outlined w-full type-body-md font-mono"
          />

          <div className="m3-tile p-4 space-y-3">
            <div className="type-title-sm-emph text-on-surface">Parsed Payload Metadata</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono type-body-sm">
              {payloadText.split('\n').filter((l) => l.includes('=')).map((line, idx) => {
                const [k, v] = line.split('=');
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-shape-md bg-surface-container-highest"
                  >
                    <span className="text-on-surface-variant font-bold">{k}:</span>{' '}
                    <span className="text-on-surface break-all">{v}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 6: Build ID Parser */}
      {activeTab === 'buildparser' && (
        <div className={`${toolCard} space-y-6 motion-safe:animate-m3-fade-in`}>
          <div className="space-y-2">
            <h2 className={toolTitle}>
              <span className={toolIcon} aria-hidden="true"><Code2 className="w-5 h-5" /></span>
              <span>Android Build ID / Fingerprint Breakdown</span>
            </h2>
            <p className={toolDesc}>
              Decode official Google Pixel release IDs and decipher compilation dates and branch tags.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={buildIdInput}
              onChange={(e) => setBuildIdInput(e.target.value)}
              placeholder="e.g. AP2A.240805.005 or UQ1A.240205.004"
              className="m3-field-outlined w-full type-body-md font-mono"
            />
          </div>

          <div className="p-4 rounded-shape-lg bg-primary-container text-on-primary-container space-y-2">
            <div className="type-title-sm-emph">
              Decoded Build Specifications
            </div>
            <div className="space-y-1 font-mono type-body-sm">
              <div>Format Style: <span className="font-bold">{parsedBuildId.brand}</span></div>
              <div>Source Branch: <span className="font-bold">{parsedBuildId.branch}</span></div>
              <div>Build Date: <span className="font-bold">{parsedBuildId.date}</span></div>
              <div>Revision / Sub-build: <span className="font-bold">{parsedBuildId.revision}</span></div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 7: Fastboot & Command Helper */}
      {activeTab === 'fastboot' && (
        <div className={`${toolCard} space-y-6 motion-safe:animate-m3-fade-in`}>
          <div className="space-y-2">
            <h2 className={toolTitle}>
              <span className={toolIcon} aria-hidden="true"><Terminal className="w-5 h-5" /></span>
              <span>Fastboot & Recovery Command Builder</span>
            </h2>
            <p className={toolDesc}>
              Standard ADB and Fastboot command generator for common flashing workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="m3-tile p-4 space-y-3">
              <div className="type-title-sm-emph text-on-surface">LineageOS Sideload</div>
              <pre className={terminal}>
                adb reboot sideload{"\n"}
                adb sideload lineage-*.zip
              </pre>
            </div>

            <div className="m3-tile p-4 space-y-3">
              <div className="type-title-sm-emph text-on-surface">Dynamic GSI Flash (fastbootd)</div>
              <pre className={terminal}>
                fastboot reboot fastboot{"\n"}
                fastboot flash system system.img{"\n"}
                fastboot -w
              </pre>
            </div>

            <div className="m3-tile p-4 space-y-3">
              <div className="type-title-sm-emph text-on-surface">Recovery Image Flash</div>
              <pre className={terminal}>
                fastboot flash recovery recovery.img{"\n"}
                fastboot reboot recovery
              </pre>
            </div>

            <div className="m3-tile p-4 space-y-3">
              <div className="type-title-sm-emph text-on-surface">Modern Boot / Vendor Boot</div>
              <pre className={terminal}>
                fastboot flash boot boot.img{"\n"}
                fastboot flash vendor_boot vendor_boot.img
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 8: JSON Formatter & Validator */}
      {activeTab === 'json' && (
        <div className={`${toolCard} space-y-6 motion-safe:animate-m3-fade-in`}>
          <div className="space-y-2">
            <h2 className={toolTitle}>
              <span className={toolIcon} aria-hidden="true"><Code2 className="w-5 h-5" /></span>
              <span>JSON Formatter & Validator</span>
            </h2>
            <p className={toolDesc}>
              Format, validate, and minify device specifications and API responses.
            </p>
          </div>

          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={5}
            aria-invalid={jsonError ? true : undefined}
            className="m3-field-outlined w-full type-body-md font-mono"
          />

          <div className="m3-btn-group flex-wrap">
            <button
              onClick={() => {
                try {
                  const parsed = JSON.parse(jsonInput);
                  setJsonOutput(JSON.stringify(parsed, null, 2));
                  setJsonError(null);
                } catch (err: any) {
                  setJsonError(err.message);
                }
              }}
              className="m3-btn-filled"
            >
              Format & Pretty Print
            </button>
            <button
              onClick={() => {
                try {
                  const parsed = JSON.parse(jsonInput);
                  setJsonOutput(JSON.stringify(parsed));
                  setJsonError(null);
                } catch (err: any) {
                  setJsonError(err.message);
                }
              }}
              className="m3-btn-tonal"
            >
              Minify
            </button>
          </div>

          {jsonError && (
            <div className="m3-field-supporting m3-field-supporting-error type-body-md">{jsonError}</div>
          )}

          {jsonOutput && (
            <pre className="p-4 rounded-shape-lg bg-surface-container-highest text-on-surface type-body-md font-mono overflow-x-auto select-all">
              {jsonOutput}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
