/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  DownloadCloud,
  Search,
  ExternalLink,
  ShieldCheck,
  Camera,
  Music,
  Cloud,
  FileCode,
  Copy,
  Check,
} from 'lucide-react';
import { PIXEL_UI_BUILDS, PIXEL_UI_HIGHLIGHT_FEATURES } from '../../data/pixeluiData';
import { OsLogo } from '../brand/OsLogo';
import { DevicePhoto } from '../devices/DevicePhoto';
import { PixelUiBuild } from '../../types';

interface PixelUiExplorerProps {
  onSelectDeviceForDownload?: (codename: string) => void;
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

export const PixelUiExplorer: React.FC<PixelUiExplorerProps> = ({
  onSelectDeviceForDownload,
  onNavigateToVerifier,
}) => {
  const [search, setSearch] = useState('');
  const [selectedBuild, setSelectedBuild] = useState<PixelUiBuild>(PIXEL_UI_BUILDS[0]);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const filteredBuilds = PIXEL_UI_BUILDS.filter(
    (b) =>
      b.deviceName.toLowerCase().includes(search.toLowerCase()) ||
      b.device.toLowerCase().includes(search.toLowerCase()) ||
      b.oem.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Glass styling helpers (visual only).
  const inlineCode =
    'font-mono px-1.5 py-0.5 rounded-md box-decoration-clone bg-slate-900/[0.06] dark:bg-white/[0.08] border border-glass text-slate-800 dark:text-slate-200';
  const blueBadge =
    'glass-chip bg-blue-500/12 border-blue-600/25 text-blue-800 dark:bg-blue-400/12 dark:border-blue-300/25 dark:text-blue-200';

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-24 text-slate-900 dark:text-white transition-colors">
      {/* Editorial Hero Header */}
      <div className="space-y-4">
        <div className="glass-chip gap-2 px-3 py-1 text-xs bg-linear-to-r from-blue-500/12 via-teal-500/10 to-indigo-500/12 border-blue-600/25 dark:border-blue-300/25 text-blue-800 dark:text-blue-200">
          <OsLogo os="pixelui" size={18} loading="eager" />
          <span>Pixel UI & PixelOS Ecosystem</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Pure Google Pixel software. On any hardware.
        </h1>

        <p className="text-sm sm:text-base text-glass-muted max-w-2xl leading-relaxed">
          Experience Android the way Google intended: Pixel Launcher with At a Glance, full Material You monetization, unlimited Google Photos cloud backups, Now Playing ambient song identification, and Google Camera HDR+ pipeline.
        </p>
      </div>

      {/* Featured device render (LineageOS Wiki) */}
      <div className="glass rounded-[2rem] p-6 sm:p-8 flex flex-col md:flex-row items-center gap-8">
        <div className="glass-inset w-full md:w-1/3 max-w-[260px] aspect-square rounded-[1.5rem] overflow-hidden relative shrink-0">
          <DevicePhoto
            codename={selectedBuild.device}
            name={selectedBuild.deviceName}
            className="w-full h-full pt-10"
            eager
            backdrop={false}
          />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/80 border border-white/15 text-[11px] font-mono font-bold text-white">
            {selectedBuild.device}
          </div>
        </div>

        <div className="flex-1 space-y-4 w-full">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              Featured Pixel Release · {selectedBuild.oem}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {selectedBuild.deviceName}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-glass-muted">
              <span className="font-semibold text-slate-800 dark:text-slate-100">{selectedBuild.romName}</span>
              <span>·</span>
              <span>{selectedBuild.version}</span>
              <span>·</span>
              <span>{selectedBuild.fileSize}</span>
              <span>·</span>
              <span className={`${blueBadge} px-2 py-0.5 font-bold`}>Official Build</span>
            </div>
          </div>

          {/* Highlights */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedBuild.features.map((f, i) => (
              <span
                key={i}
                className="glass-chip leading-snug text-slate-700 dark:text-slate-300"
              >
                {f}
              </span>
            ))}
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-3 pt-3">
            <a
              href={selectedBuild.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn-primary"
            >
              <DownloadCloud className="w-4 h-4" />
              <span>Download {selectedBuild.romName} ({selectedBuild.fileSize})</span>
            </a>

            {selectedBuild.recoveryUrl && (
              <a
                href={selectedBuild.recoveryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-btn"
              >
                <DownloadCloud className="w-4 h-4" />
                <span>Pixel Recovery</span>
              </a>
            )}

            {selectedBuild.sha256 && onNavigateToVerifier && (
              <button
                onClick={() => onNavigateToVerifier(selectedBuild.sha256!, selectedBuild.filename)}
                className="glass-btn"
              >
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
                {copiedHash === selectedBuild.sha256 ? (
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Signature Pixel UI Features Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Exclusive Pixel Features Included
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {PIXEL_UI_HIGHLIGHT_FEATURES.map((item, idx) => (
            <div
              key={idx}
              className="glass rounded-[1.75rem] p-5 sm:p-6 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-blue-700 dark:text-blue-300">{item.category}</span>
                <span className="text-[11px] text-glass-muted">{item.tag}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-xs text-glass-muted leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Pixel Builds Table */}
      <div className="glass rounded-[1.75rem] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Official PixelOS & Pixel Experience Builds
            </h2>
            <p className="text-xs text-glass-muted">
              Regularly maintained Android 14 builds passing Google Play Integrity out of the box.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-[#8E95A0] pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by device or OEM..."
              className="glass-input w-full pl-9 pr-3 py-2 text-xs rounded-full"
            />
          </div>
        </div>

        <div className="glass-inset overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-glass text-glass-muted font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">Device</th>
                <th className="py-3 px-3">Codename</th>
                <th className="py-3 px-3">ROM Name</th>
                <th className="py-3 px-3">Version</th>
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
                    onClick={() => setSelectedBuild(build)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-500/[0.08] dark:bg-blue-400/10 [&>td:first-child]:shadow-[inset_3px_0_0_0_rgba(37,99,235,0.7)] dark:[&>td:first-child]:shadow-[inset_3px_0_0_0_rgba(147,197,253,0.75)]'
                        : 'hover:bg-glass-hover'
                    }`}
                  >
                    <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">
                      {build.deviceName}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-teal-700 dark:text-teal-300">
                      {build.device}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`${blueBadge} px-2 py-0.5 text-[10px] font-bold whitespace-nowrap`}>
                        {build.romName}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-glass-muted">
                      {build.version}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-glass-muted">{build.fileSize}</td>
                    <td className="py-3.5 px-3 text-right space-x-2">
                      <a
                        href={build.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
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

      {/* Pixel Installation Guide */}
      <div className="glass rounded-[1.75rem] p-6 space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileCode className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>How to Flash PixelOS</span>
        </h3>
        <ol className="list-decimal list-inside text-xs text-glass-muted space-y-1.5 leading-relaxed">
          <li>Flash recommended vendor firmware and PixelOS recovery via fastboot: <code className={inlineCode}>fastboot flash boot boot.img</code> and <code className={inlineCode}>fastboot flash vendor_boot vendor_boot.img</code> (if required).</li>
          <li>Boot into PixelOS Recovery and perform a factory reset / format data.</li>
          <li>Select "Apply update from ADB" and sideload: <code className={inlineCode}>adb sideload PixelOS_device-14.0.zip</code></li>
          <li>Reboot to system. Setup your Google account and enjoy native Pixel features on your device!</li>
        </ol>
      </div>
    </div>
  );
};
