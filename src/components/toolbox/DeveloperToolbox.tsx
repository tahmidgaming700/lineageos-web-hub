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

  // Shared glass styling for every tool panel (visual only).
  const toolCard = 'glass p-5 sm:p-6';
  const toolIcon = 'w-5 h-5 text-teal-700 dark:text-teal-300';
  const toolTitle = 'text-base font-bold text-slate-900 dark:text-white flex items-center gap-2';
  const toolDesc = 'text-xs text-slate-600 dark:text-[#a1a8b3]';
  const terminal =
    'p-3 rounded-xl bg-slate-950/90 text-slate-100 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] font-mono text-[11px] select-all overflow-x-auto';
  const segBtn = (active: boolean) =>
    `px-3.5 py-1.5 rounded-full border font-semibold cursor-pointer transition-colors ${
      active
        ? 'glass-selected text-slate-900 dark:text-white'
        : 'border-transparent text-slate-600 dark:text-[#a1a8b3] hover:bg-white/55 dark:hover:bg-white/[0.06]'
    }`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Wrench className="w-6 h-6 text-teal-700 dark:text-teal-300" />
          <span>Android Developer Toolbox</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#a1a8b3]">
          Client-side cryptographic verification and firmware analysis utilities. Calculations execute locally in your browser.
        </p>
      </div>

      {/* Tabs navigation */}
      <div className="glass relative rounded-full sm:rounded-[1.5rem] p-1.5">
        <div ref={tabRowRef} className={`flex items-center gap-1 overflow-x-auto sm:overflow-visible sm:flex-wrap text-xs p-1 -m-1 max-sm:pr-10 ${tabRowMore && tabRowScrolled ? 'max-sm:scroll-fade-x-both' : tabRowMore ? 'max-sm:scroll-fade-x' : tabRowScrolled ? 'max-sm:scroll-fade-x-start' : ''} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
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
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full border whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'glass-selected text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent font-medium text-slate-600 dark:text-[#a1a8b3] hover:bg-white/55 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-700 dark:text-teal-300' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        {tabRowMore && (
          <span
            aria-hidden="true"
            className="sm:hidden pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full glass-chip p-0 justify-center bg-white/95 dark:bg-[#252a31] text-slate-600 dark:text-[#a1a8b3]"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      {/* TOOL 1: SHA-256 Calculator */}
      {activeTab === 'sha256' && (
        <div className={`${toolCard} space-y-5`}>
          <div className="space-y-1">
            <h2 className={toolTitle}>
              <Hash className={toolIcon} />
              <span>Client-Side SHA-256 Calculator</span>
            </h2>
            <p className={toolDesc}>
              Computes standard cryptographic 256-bit hash using the native browser Web Crypto API. Files are never transmitted over the network.
            </p>
          </div>

          <div className="glass-inset inline-flex items-center gap-1 p-1 rounded-full text-xs">
            <button
              onClick={() => {
                setCalcMode('file');
                setCalcHash('');
              }}
              className={segBtn(calcMode === 'file')}
            >
              File Hash (Drag & Drop)
            </button>
            <button
              onClick={() => {
                setCalcMode('text');
                setCalcHash('');
              }}
              className={segBtn(calcMode === 'text')}
            >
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
                className="glass-inset p-8 border-2 border-dashed border-slate-400/45 dark:border-white/15 hover:border-teal-600/60 dark:hover:border-teal-300/50 hover:bg-white/65 dark:hover:bg-white/[0.07] rounded-[1.25rem] text-center cursor-pointer transition-colors"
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
                <div className="glass-chip w-12 h-12 p-0 justify-center mx-auto mb-3">
                  <Hash className="w-6 h-6 text-teal-700 dark:text-teal-300" />
                </div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {calcFile ? calcFile.name : 'Click to select ROM zip, boot image, or drag & drop here'}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] mt-1">
                  Supports large firmware zip files (1GB - 4GB+)
                </div>
              </div>

              {calcLoading && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-600 dark:text-[#a1a8b3]">
                    <span>Hashing progress...</span>
                    <span>{calcProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-900/10 dark:bg-white/10 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-linear-to-r from-teal-600 to-cyan-500 dark:from-teal-400 dark:to-cyan-300 h-full rounded-full transition-all duration-150"
                      style={{ width: `${calcProgress}%` }}
                    />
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
                className="glass-input w-full p-3 rounded-2xl text-xs font-mono"
              />
              <button
                onClick={handleCalculateTextHash}
                className="glass-btn-primary px-4 py-2 text-xs font-bold"
              >
                Compute SHA-256
              </button>
            </div>
          )}

          {calcHash && (
            <div className="glass-inset p-4 space-y-2">
              <div className="text-[11px] font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider">
                Computed Digest (Hex)
              </div>
              <div className="flex items-center justify-between gap-3">
                <code className="font-mono text-xs font-bold text-slate-900 dark:text-white break-all select-all">
                  {calcHash}
                </code>
                <button
                  onClick={() => navigator.clipboard.writeText(calcHash)}
                  className="glass-btn px-3 py-1.5 text-xs shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOOL 2: Checksum Verifier */}
      {activeTab === 'verifier' && (
        <div className={`${toolCard} space-y-5`}>
          <div className="space-y-1">
            <h2 className={toolTitle}>
              <ShieldCheck className={toolIcon} />
              <span>ROM File Checksum Verifier</span>
            </h2>
            <p className={toolDesc}>
              Verify your downloaded LineageOS ZIP against the official published digest before flashing to prevent corrupted flashes.
            </p>
          </div>

          <div className="space-y-4">
            {/* Expected Hash Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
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
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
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
              className="glass-inset p-6 border-2 border-dashed border-slate-400/45 dark:border-white/15 hover:border-teal-600/60 dark:hover:border-teal-300/50 hover:bg-white/65 dark:hover:bg-white/[0.07] rounded-[1.25rem] text-center cursor-pointer transition-colors"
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
              <div className="glass-chip w-11 h-11 p-0 justify-center mx-auto mb-2.5">
                <FileCheck className="w-5 h-5 text-teal-700 dark:text-teal-300" />
              </div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {verifyFile ? verifyFile.name : 'Select or drop downloaded ROM file to verify'}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                {verifyFile ? `${(verifyFile.size / (1024 * 1024)).toFixed(1)} MB` : 'No file loaded yet'}
              </div>
            </div>

            {/* Run Button */}
            <button
              onClick={handleRunVerification}
              disabled={!verifyFile || !expectedHash.trim() || verifyLoading}
              className="glass-btn-primary w-full py-3 text-xs font-bold"
            >
              {verifyLoading ? `Verifying bytes... (${verifyProgress}%)` : 'Verify Checksum'}
            </button>

            {/* Verification Result Card */}
            {verifyResult === 'match' && (
              <div className="p-4 rounded-[1.25rem] border bg-emerald-500/12 border-emerald-600/25 dark:bg-emerald-400/12 dark:border-emerald-300/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] text-emerald-950 dark:text-emerald-100 space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Check className="w-5 h-5 text-emerald-700 dark:text-emerald-300" />
                  <span>CHECKSUM VERIFIED — INTEGRITY CONFIRMED</span>
                </div>
                <p className="text-xs text-emerald-800 dark:text-emerald-200">
                  The downloaded file's SHA-256 matches the expected digest exactly. The package is authentic and intact.
                </p>
              </div>
            )}

            {verifyResult === 'mismatch' && (
              <div className="p-4 rounded-[1.25rem] border bg-rose-500/12 border-rose-600/25 dark:bg-rose-400/12 dark:border-rose-300/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] text-rose-950 dark:text-rose-100 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-rose-700 dark:text-rose-300">
                  <AlertCircle className="w-5 h-5" />
                  <span>CHECKSUM MISMATCH — DO NOT FLASH</span>
                </div>
                <p className="text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
                  The file digest does NOT match the expected value. The download may be corrupted, truncated, or tampered with. Delete the file and re-download.
                </p>
                <div className="text-[11px] font-mono break-all text-slate-700 dark:text-slate-300 pt-1">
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
        <div className={`${toolCard} space-y-5`}>
          <div className="space-y-1">
            <h2 className={toolTitle}>
              <FileText className={toolIcon} />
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
              className="glass-input w-full p-3.5 rounded-2xl text-xs font-mono"
            />

            <input
              type="text"
              value={buildPropFilter}
              onChange={(e) => setBuildPropFilter(e.target.value)}
              placeholder="Filter properties (e.g. treble, abi, fingerprint, sdk)..."
              className="glass-input w-full px-4 py-2.5 rounded-full text-xs"
            />
          </div>

          {/* Parsed properties table */}
          <div className="glass-inset overflow-hidden max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/90 dark:bg-[#1a1f27]/95 text-slate-700 dark:text-slate-300 font-semibold sticky top-0 border-b border-glass">
                <tr>
                  <th className="py-2.5 px-4">Property Key</th>
                  <th className="py-2.5 px-4">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glass font-mono">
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
                          ? 'bg-teal-500/[0.09] dark:bg-teal-400/[0.08]'
                          : 'hover:bg-glass-hover'
                      }
                    >
                      <td className="py-2 px-4 text-slate-600 dark:text-[#a1a8b3] select-all font-semibold">
                        {prop.key}
                      </td>
                      <td className="py-2 px-4 text-slate-900 dark:text-slate-100 select-all break-all">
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
        <div className={`${toolCard} space-y-4`}>
          <div className="space-y-1">
            <h2 className={toolTitle}>
              <Smartphone className={toolIcon} />
              <span>Android API Level & Architecture Reference</span>
            </h2>
            <p className={toolDesc}>
              Official timeline of Android releases, API levels, and major platform architectural milestones.
            </p>
          </div>

          <div className="glass-inset overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-xs">
              <thead className="bg-white/55 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 font-semibold border-b border-glass">
                <tr>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">API Level</th>
                  <th className="py-3 px-4">Codename</th>
                  <th className="py-3 px-4">Release Year</th>
                  <th className="py-3 px-4">Architecture Milestones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glass font-mono text-[11px]">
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
                  <tr key={idx} className="hover:bg-glass-hover transition-colors">
                    <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white font-sans whitespace-nowrap">
                      {row.v}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                      {row.api}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                      {row.code}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-[#a1a8b3]">{row.year}</td>
                    <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 font-sans">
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
        <div className={`${toolCard} space-y-4`}>
          <div className="space-y-1">
            <h2 className={toolTitle}>
              <Layers className={toolIcon} />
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
            className="glass-input w-full p-3.5 rounded-2xl text-xs font-mono"
          />

          <div className="glass-inset p-4 space-y-3 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-100">Parsed Payload Metadata</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[11px]">
              {payloadText.split('\n').filter((l) => l.includes('=')).map((line, idx) => {
                const [k, v] = line.split('=');
                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-white/60 dark:bg-white/[0.04] border border-glass shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                  >
                    <span className="text-slate-600 dark:text-[#a1a8b3] font-bold">{k}:</span>{' '}
                    <span className="text-slate-900 dark:text-white break-all">{v}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 6: Build ID Parser */}
      {activeTab === 'buildparser' && (
        <div className={`${toolCard} space-y-4`}>
          <div className="space-y-1">
            <h2 className={toolTitle}>
              <Code2 className={toolIcon} />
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
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
            />
          </div>

          <div className="p-4 rounded-[1.25rem] border bg-teal-500/10 border-teal-600/25 dark:bg-teal-400/10 dark:border-teal-300/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] text-xs space-y-2">
            <div className="font-bold text-teal-950 dark:text-teal-100">
              Decoded Build Specifications
            </div>
            <div className="space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
              <div>Format Style: <span className="font-bold text-slate-900 dark:text-white">{parsedBuildId.brand}</span></div>
              <div>Source Branch: <span className="font-bold text-slate-900 dark:text-white">{parsedBuildId.branch}</span></div>
              <div>Build Date: <span className="font-bold text-teal-800 dark:text-teal-200">{parsedBuildId.date}</span></div>
              <div>Revision / Sub-build: <span className="font-bold text-slate-900 dark:text-white">{parsedBuildId.revision}</span></div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 7: Fastboot & Command Helper */}
      {activeTab === 'fastboot' && (
        <div className={`${toolCard} space-y-4`}>
          <div className="space-y-1">
            <h2 className={toolTitle}>
              <Terminal className={toolIcon} />
              <span>Fastboot & Recovery Command Builder</span>
            </h2>
            <p className={toolDesc}>
              Standard ADB and Fastboot command generator for common flashing workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="glass-inset p-4 space-y-2.5">
              <div className="font-bold text-slate-900 dark:text-white">LineageOS Sideload</div>
              <pre className={terminal}>
                adb reboot sideload{"\n"}
                adb sideload lineage-*.zip
              </pre>
            </div>

            <div className="glass-inset p-4 space-y-2.5">
              <div className="font-bold text-slate-900 dark:text-white">Dynamic GSI Flash (fastbootd)</div>
              <pre className={terminal}>
                fastboot reboot fastboot{"\n"}
                fastboot flash system system.img{"\n"}
                fastboot -w
              </pre>
            </div>

            <div className="glass-inset p-4 space-y-2.5">
              <div className="font-bold text-slate-900 dark:text-white">Recovery Image Flash</div>
              <pre className={terminal}>
                fastboot flash recovery recovery.img{"\n"}
                fastboot reboot recovery
              </pre>
            </div>

            <div className="glass-inset p-4 space-y-2.5">
              <div className="font-bold text-slate-900 dark:text-white">Modern Boot / Vendor Boot</div>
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
        <div className={`${toolCard} space-y-4`}>
          <div className="space-y-1">
            <h2 className={toolTitle}>
              <Code2 className={toolIcon} />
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
            className="glass-input w-full p-3.5 rounded-2xl text-xs font-mono"
          />

          <div className="flex flex-wrap gap-2">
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
              className="glass-btn-primary px-4 py-2 text-xs font-bold"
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
              className="glass-btn px-4 py-2 text-xs"
            >
              Minify
            </button>
          </div>

          {jsonError && (
            <div className="text-xs text-rose-700 dark:text-rose-300 font-medium">{jsonError}</div>
          )}

          {jsonOutput && (
            <pre className="p-4 rounded-[1.25rem] bg-slate-950/90 text-slate-100 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] text-xs font-mono overflow-x-auto select-all">
              {jsonOutput}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
