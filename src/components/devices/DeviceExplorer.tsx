/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Search,
  Smartphone,
  ExternalLink,
  DownloadCloud,
  Cpu,
  Bookmark,
  BookmarkCheck,
  Check,
  Filter,
} from 'lucide-react';
import { LineageDevice, CustomRomId } from '../../types';
import { fetchDevices } from '../../lib/api';
import { DevicePhoto } from './DevicePhoto';
import { OsLogo } from '../brand/OsLogo';

interface DeviceExplorerProps {
  onSelectDeviceForDownload: (codename: string) => void;
  onSelectDeviceForCompatibility: (device: LineageDevice) => void;
  savedDevices: string[];
  onToggleSaveDevice: (codename: string) => void;
}

export const DeviceExplorer: React.FC<DeviceExplorerProps> = ({
  onSelectDeviceForDownload,
  onSelectDeviceForCompatibility,
  savedDevices,
  onToggleSaveDevice,
}) => {
  const [devices, setDevices] = useState<LineageDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedOem, setSelectedOem] = useState('all');
  const [selectedArch, setSelectedArch] = useState('all');
  const [selectedRom, setSelectedRom] = useState<'all' | CustomRomId>('all');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchDevices();
        if (mounted) {
          setDevices(data);
        }
      } catch (err) {
        console.warn('Failed loading devices:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Compute unique OEMs for filtering
  const oemList = ['all', ...Array.from(new Set(devices.map((d) => d.oem))).sort()];

  const filtered = devices.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.model.toLowerCase().includes(search.toLowerCase()) ||
      d.oem.toLowerCase().includes(search.toLowerCase()) ||
      (d.soc && d.soc.toLowerCase().includes(search.toLowerCase()));

    const matchesOem = selectedOem === 'all' || d.oem.toLowerCase() === selectedOem.toLowerCase();
    const matchesArch = selectedArch === 'all' || (d.architecture || 'arm64') === selectedArch;
    const matchesRom =
      selectedRom === 'all' ||
      (d.supportedRoms ? d.supportedRoms.includes(selectedRom) : selectedRom === 'lineageos');

    return matchesSearch && matchesOem && matchesArch && matchesRom;
  });

  // Filter pills: the active one is a bright glass pill (tinted with the ROM's brand colour),
  // inactive ones are bare text on the filter panel until hovered.
  const pillBase =
    'px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors cursor-pointer border';
  const pillIdle =
    'border-transparent text-slate-600 dark:text-[#a1a8b3] hover:bg-white/55 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-slate-900 dark:text-white transition-colors">
      {/* Header & Subtitle */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <Smartphone className="w-6 h-6 text-teal-700 dark:text-teal-300" />
          <span>Device Explorer</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#a1a8b3]">
          Search over {devices.length || 640} verified Android devices with device renders from the LineageOS Wiki, hardware specifications, and multi-ROM support.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by device name, codename (e.g. akita, alioth), or processor..."
              className="glass-input rounded-full w-full pl-11 pr-4 py-3 text-xs sm:text-sm"
            />
          </div>

          <div className="flex items-center gap-2 [&_option]:bg-white [&_option]:text-slate-900 dark:[&_option]:bg-[#161a21] dark:[&_option]:text-white">
            <select
              value={selectedArch}
              onChange={(e) => setSelectedArch(e.target.value)}
              className="glass-input rounded-full w-full sm:w-auto px-4 py-3 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <option value="all">All Architectures</option>
              <option value="arm64">ARM64 (64-bit)</option>
              <option value="arm">ARM (32-bit)</option>
              <option value="x86_64">x86_64</option>
            </select>
          </div>
        </div>

        {/* ROM Type Filter Tabs */}
        <div className="pt-1 border-t border-glass">
        <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible sm:flex-wrap text-xs py-1 -mx-4 px-4 max-sm:pr-10 max-sm:scroll-fade-x sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-[#a1a8b3] uppercase tracking-wider shrink-0 mr-1">
            ROM Support:
          </span>
          <button
            onClick={() => setSelectedRom('all')}
            className={`${pillBase} ${
              selectedRom === 'all'
                ? 'glass-selected text-slate-900 dark:text-white'
                : pillIdle
            }`}
          >
            All ROMs
          </button>
          <button
            onClick={() => setSelectedRom('lineageos')}
            className={`${pillBase} inline-flex items-center gap-1.5 shrink-0 ${
              selectedRom === 'lineageos'
                ? 'glass-selected bg-teal-50/90 border-teal-600/30 text-teal-800 dark:bg-teal-400/15 dark:border-teal-300/30 dark:text-teal-200'
                : pillIdle
            }`}
          >
            <OsLogo os="lineageos" size={14} loading="eager" />
            <span>LineageOS</span>
          </button>
          <button
            onClick={() => setSelectedRom('dotos')}
            className={`${pillBase} inline-flex items-center gap-1.5 shrink-0 ${
              selectedRom === 'dotos'
                ? 'glass-selected bg-red-50/90 border-red-600/30 text-red-800 dark:bg-red-400/15 dark:border-red-300/30 dark:text-red-200'
                : pillIdle
            }`}
          >
            <OsLogo os="dotos" size={14} loading="eager" />
            <span>dotOS Verified</span>
          </button>
          <button
            onClick={() => setSelectedRom('pixelui')}
            className={`${pillBase} inline-flex items-center gap-1.5 shrink-0 ${
              selectedRom === 'pixelui'
                ? 'glass-selected bg-blue-50/90 border-blue-600/30 text-blue-800 dark:bg-blue-400/15 dark:border-blue-300/30 dark:text-blue-200'
                : pillIdle
            }`}
          >
            <OsLogo os="pixelui" size={14} loading="eager" />
            <span>Pixel UI Verified</span>
          </button>
          <button
            onClick={() => setSelectedRom('experienceui')}
            className={`${pillBase} inline-flex items-center gap-1.5 shrink-0 ${
              selectedRom === 'experienceui'
                ? 'glass-selected bg-violet-50/90 border-violet-600/30 text-violet-800 dark:bg-violet-400/15 dark:border-violet-300/30 dark:text-violet-200'
                : pillIdle
            }`}
          >
            <OsLogo os="experienceui" size={14} loading="eager" />
            <span>Experience UI</span>
          </button>
        </div>
        </div>

        {/* OEM Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto sm:overflow-visible sm:flex-wrap py-1 -mx-4 px-4 max-sm:pr-10 max-sm:scroll-fade-x sm:mx-0 sm:px-0 text-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {oemList.slice(0, 15).map((oem) => (
            <button
              key={oem}
              onClick={() => setSelectedOem(oem)}
              className={`px-3 py-1.5 rounded-full capitalize whitespace-nowrap transition-colors cursor-pointer border ${
                selectedOem.toLowerCase() === oem.toLowerCase()
                  ? 'glass-selected text-slate-900 dark:text-white font-bold'
                  : 'border-transparent font-medium text-slate-600 dark:text-[#a1a8b3] hover:bg-white/55 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {oem === 'all' ? 'All OEMs' : oem}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count & Status */}
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-[#a1a8b3] px-1">
        <div>
          Showing <span className="font-semibold text-slate-900 dark:text-white">{filtered.length}</span> devices
        </div>
        {(search || selectedRom !== 'all' || selectedOem !== 'all') && (
          <button
            onClick={() => {
              setSearch('');
              setSelectedOem('all');
              setSelectedRom('all');
            }}
            className="font-semibold text-teal-700 dark:text-teal-300 hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="glass h-48 motion-safe:animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Device Cards Grid with LineageOS Wiki device renders */}
      {/* Hundreds of results: one blurred glass panel holds non-blurred inset tiles (cheap to render). */}
      {!loading && filtered.length > 0 && (
        <div className="glass p-2 sm:p-4 rounded-[1.5rem] sm:rounded-[1.75rem] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
          {filtered.map((device) => {
            const isSaved = savedDevices.includes(device.model);

            return (
              <div
                key={device.model}
                className="glass-inset p-4 sm:p-5 rounded-[1rem] sm:rounded-[1.25rem] bg-white/55 dark:bg-white/[0.045] hover:bg-white/75 dark:hover:bg-white/[0.07] hover:border-slate-900/15 dark:hover:border-white/20 transition-colors flex flex-col justify-between space-y-4 group"
              >
                <div>
                  {/* Top row with device render thumbnail & bookmark */}
                  <div className="flex items-start gap-4">
                    <DevicePhoto
                      codename={device.model}
                      name={device.name}
                      width={64}
                      height={64}
                      className="w-16 h-16 rounded-2xl border border-glass shrink-0 motion-safe:group-hover:scale-105 transition-transform duration-300"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-600 dark:text-[#a1a8b3]">
                        {device.oem}
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 tracking-tight truncate">
                        {device.name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-1 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-teal-700 dark:text-teal-300">{device.model}</span>
                        <span>·</span>
                        <span>{device.architecture ? device.architecture.toUpperCase() : 'ARM64'}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleSaveDevice(device.model)}
                      className="p-2 rounded-full hover:bg-white/80 dark:hover:bg-white/[0.08] transition-colors text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer shrink-0"
                      title={isSaved ? 'Remove from saved' : 'Save device'}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-teal-700 dark:text-teal-300 fill-teal-600/20" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Multi-ROM Support Badges */}
                  <div className="mt-3.5 flex items-center gap-1.5 flex-wrap">
                    <span className="glass-chip gap-1 text-[10px] font-bold pl-1 pr-2.5 py-0.5 bg-teal-500/12 border-teal-600/25 text-teal-800 dark:bg-teal-400/12 dark:border-teal-300/25 dark:text-teal-200">
                      <OsLogo os="lineageos" size={12} alt="" />
                      LineageOS
                    </span>
                    {device.supportedRoms?.includes('dotos') && (
                      <span className="glass-chip gap-1 text-[10px] font-bold pl-1 pr-2.5 py-0.5 bg-red-500/12 border-red-600/25 text-red-800 dark:bg-red-400/12 dark:border-red-300/25 dark:text-red-200">
                        <OsLogo os="dotos" size={12} alt="" />
                        dotOS
                      </span>
                    )}
                    {device.supportedRoms?.includes('pixelui') && (
                      <span className="glass-chip gap-1 text-[10px] font-bold pl-1 pr-2.5 py-0.5 bg-blue-500/12 border-blue-600/25 text-blue-800 dark:bg-blue-400/12 dark:border-blue-300/25 dark:text-blue-200">
                        <OsLogo os="pixelui" size={12} alt="" />
                        Pixel UI
                      </span>
                    )}
                    {device.supportedRoms?.includes('experienceui') && (
                      <span className="glass-chip gap-1 text-[10px] font-bold pl-1 pr-2.5 py-0.5 bg-violet-500/12 border-violet-600/25 text-violet-800 dark:bg-violet-400/12 dark:border-violet-300/25 dark:text-violet-200">
                        <OsLogo os="experienceui" size={12} alt="" />
                        Experience UI
                      </span>
                    )}
                  </div>

                  {/* Hardware specs preview */}
                  {(device.cpu || device.ram || device.screen) && (
                    <div className="mt-3.5 text-xs text-slate-600 dark:text-[#a1a8b3] space-y-1 border-t border-glass pt-2.5">
                      {device.cpu && (
                        <div className="truncate">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">SoC:</span> {device.cpu}
                        </div>
                      )}
                      {device.screen && (
                        <div className="truncate">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">Display:</span> {device.screen}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-glass flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectDeviceForDownload(device.model)}
                    className="glass-btn-primary flex-1 py-2 px-4 text-xs font-bold"
                  >
                    <DownloadCloud className="w-3.5 h-3.5" />
                    <span>Get Builds</span>
                  </button>

                  <button
                    onClick={() => onSelectDeviceForCompatibility(device)}
                    className="glass-btn p-2 text-slate-700 dark:text-slate-200"
                    title="Check GSI compatibility for this device"
                  >
                    <Cpu className="w-4 h-4 text-sky-700 dark:text-sky-300" />
                  </button>

                  {device.wiki_url && (
                    <a
                      href={device.wiki_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-btn p-2 text-slate-700 dark:text-slate-200"
                      title="View Official LineageOS Wiki documentation"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="glass py-16 px-6 text-center text-slate-600 dark:text-[#a1a8b3]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">No devices matched your query.</p>
          <p className="text-xs mt-1 text-slate-600 dark:text-[#a1a8b3]">Try searching with a broader term or different ROM / OEM filter.</p>
        </div>
      )}
    </div>
  );
};
