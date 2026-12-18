import React, { useState } from 'react';
import {
  Cpu,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  Terminal,
  ShieldAlert,
  Info,
} from 'lucide-react';
import { LineageDevice } from '../../types';

interface GsiCompatibilityLabProps {
  initialDevice?: LineageDevice | null;
  onNavigateToGsi: () => void;
}

export const GsiCompatibilityLab: React.FC<GsiCompatibilityLabProps> = ({
  initialDevice,
  onNavigateToGsi,
}) => {
  const [deviceModel, setDeviceModel] = useState(initialDevice?.name || '');
  const [codename, setCodename] = useState(initialDevice?.model || '');
  const [arch, setArch] = useState<'arm64' | 'arm' | 'x86_64'>('arm64');
  const [androidVersion, setAndroidVersion] = useState<'14' | '13' | '12' | '11' | '10' | '9' | '8'>('14');
  const [trebleStatus, setTrebleStatus] = useState<'supported' | 'unsupported' | 'unknown'>('supported');
  const [partitionLayout, setPartitionLayout] = useState<'dynamic' | 'ab_sar' | 'a_only'>('dynamic');
  const [vndkStatus, setVndkStatus] = useState<'standard' | 'vndklite'>('standard');

  // Compute recommended GSI variant
  let recommendedVariant = '';
  let partitionLetter = 'b'; // default modern A/B
  if (partitionLayout === 'a_only') {
    partitionLetter = 'a';
  }

  if (vndkStatus === 'vndklite') {
    recommendedVariant = `${arch}_bvN-vndklite or ${arch}_bgN-vndklite`;
  } else {
    recommendedVariant = `${arch}_${partitionLetter}gN (with GApps) or ${arch}_${partitionLetter}vN (Vanilla)`;
  }

  const isDynamic = partitionLayout === 'dynamic';


  // Glass option tiles (visual only): selected = bright teal-tinted pill, idle = inset tile.
  const optionTile = (active: boolean) =>
    active
      ? 'glass-selected bg-teal-100/70 dark:bg-teal-400/15 border-teal-600/45 dark:border-teal-300/40 text-teal-900 dark:text-teal-50'
      : 'glass-inset hover:bg-white/75 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-300';
  const fieldLabel = 'block text-xs font-semibold text-slate-700 dark:text-slate-300';
  const terminal =
    'p-3.5 rounded-[1.25rem] bg-slate-950/90 text-slate-100 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] font-mono text-[11px] space-y-2 select-all overflow-x-auto';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Cpu className="w-6 h-6 text-teal-700 dark:text-teal-300" />
          <span>GSI Compatibility Lab</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#a1a8b3]">
          Determine theoretical GSI variant requirements, partition configurations, and flashing methods for your target device.
        </p>
      </div>

      {/* Warning Notice */}
      <div className="glass rounded-[1.5rem] bg-amber-50/80 dark:bg-amber-400/[0.08] border-amber-500/35 dark:border-amber-300/20 p-4 sm:p-5 flex items-start gap-4 text-xs text-amber-950 dark:text-amber-100">
        <ShieldAlert className="w-5 h-5 shrink-0 text-amber-700 dark:text-amber-300 mt-0.5" />
        <div className="space-y-1 leading-relaxed text-amber-900 dark:text-amber-200">
          <div className="font-bold text-sm text-amber-950 dark:text-amber-100">Theoretical Compatibility vs Verified Support</div>
          <p>
            This tool provides theoretical compatibility analysis based on Android specifications. Even if your hardware matches the architecture and Treble rules, proprietary vendor blobs, custom camera HALs, display refresh rates, or cellular radio stacks may fail to initialize. Consult your device's XDA / GitHub forum thread for verified reports.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Input Form Column (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass p-5 sm:p-6 space-y-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              1. Device Hardware Properties
            </h2>

            {/* Model & Codename */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={`${fieldLabel} mb-1.5`}>
                  Device Model Name
                </label>
                <input
                  type="text"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  placeholder="e.g. Pixel 8a, POCO F3, Galaxy A52"
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className={`${fieldLabel} mb-1.5`}>
                  Device Codename
                </label>
                <input
                  type="text"
                  value={codename}
                  onChange={(e) => setCodename(e.target.value)}
                  placeholder="e.g. akita, alioth, a52sxq"
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            {/* CPU Architecture */}
            <div>
              <label className={`${fieldLabel} mb-2`}>
                CPU Architecture (Primary ABI)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'arm64', label: 'ARM64-v8a', sub: '64-bit modern' },
                  { id: 'arm', label: 'ARM / armeabi-v7a', sub: '32-bit legacy' },
                  { id: 'x86_64', label: 'x86_64', sub: 'PC / Emulator' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setArch(item.id as any)}
                    className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${optionTile(
                      arch === item.id
                    )} ${arch === item.id ? 'font-semibold' : ''}`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-slate-600 dark:text-[#a1a8b3] mt-0.5">{item.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Shipped Android Version */}
            <div>
              <label className={`${fieldLabel} mb-2`}>
                Shipped / Stock Base Android Version
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {[
                  { v: '14', name: 'A14' },
                  { v: '13', name: 'A13' },
                  { v: '12', name: 'A12' },
                  { v: '11', name: 'A11' },
                  { v: '10', name: 'A10' },
                  { v: '9', name: 'A9' },
                  { v: '8', name: 'A8' },
                ].map((item) => (
                  <button
                    key={item.v}
                    onClick={() => setAndroidVersion(item.v as any)}
                    className={`py-2 px-1 text-center rounded-full border text-xs font-bold transition-colors cursor-pointer ${optionTile(
                      androidVersion === item.v
                    )}`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Partition Configuration */}
            <div>
              <label className={`${fieldLabel} mb-2`}>
                Partition Scheme & Layout
              </label>
              <div className="space-y-2">
                {[
                  {
                    id: 'dynamic',
                    title: 'Dynamic Partitions (super partition)',
                    desc: 'Standard on Android 10+ devices. Requires fastbootd to flash system.',
                  },
                  {
                    id: 'ab_sar',
                    title: 'Standard A/B System-as-Root (no dynamic super)',
                    desc: 'Typical for Android 9/early 10 devices with physical system_a and system_b.',
                  },
                  {
                    id: 'a_only',
                    title: 'Legacy A-only (single system partition)',
                    desc: 'Rare on devices newer than Android 8.0 Oreo.',
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setPartitionLayout(item.id as any)}
                    className={`p-3.5 rounded-2xl border text-xs cursor-pointer transition-colors ${optionTile(
                      partitionLayout === item.id
                    )} ${partitionLayout === item.id ? 'font-medium' : ''}`}
                  >
                    <div className="font-bold text-slate-900 dark:text-white">{item.title}</div>
                    <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] mt-0.5">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* VNDK Status */}
            <div>
              <label className={`${fieldLabel} mb-2`}>
                Vendor Interface (VNDK)
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => setVndkStatus('standard')}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-colors ${optionTile(
                    vndkStatus === 'standard'
                  )} ${vndkStatus === 'standard' ? 'font-semibold' : ''}`}
                >
                  <div>Standard System</div>
                  <div className="text-[10px] text-slate-600 dark:text-[#a1a8b3] font-normal">Most modern devices</div>
                </button>
                <button
                  onClick={() => setVndkStatus('vndklite')}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-colors ${optionTile(
                    vndkStatus === 'vndklite'
                  )} ${vndkStatus === 'vndklite' ? 'font-semibold' : ''}`}
                >
                  <div>VNDK-Lite Compatible</div>
                  <div className="text-[10px] text-slate-600 dark:text-[#a1a8b3] font-normal">RW permissions required</div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results / Recommendation Column (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass p-5 sm:p-6 space-y-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />
              <span>2. Compatibility Analysis</span>
            </h2>

            {/* Recommended Variant Box */}
            <div className="p-4 rounded-[1.25rem] border bg-teal-500/10 border-teal-600/25 dark:bg-teal-400/10 dark:border-teal-300/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                Recommended GSI Target Variant
              </div>
              <div className="font-mono text-sm sm:text-base font-bold text-teal-950 dark:text-teal-50 break-words">
                {recommendedVariant}
              </div>
              <p className="text-[11px] text-teal-900 dark:text-teal-200 leading-relaxed">
                Matches CPU ABI ({arch.toUpperCase()}), partition configuration ({partitionLayout}), and VNDK requirement.
              </p>
            </div>

            {/* Flashing Protocol Instruction */}
            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-teal-700 dark:text-teal-300" />
                <span>Required Flashing Mode</span>
              </div>

              {isDynamic ? (
                <div className={terminal}>
                  <div className="text-amber-300 font-sans text-[10px] font-bold">
                    ⚠️ Dynamic Partitions detected — DO NOT flash in bootloader fastboot!
                  </div>
                  <p className="text-slate-400 text-[10px]"># Reboot to userspace fastbootd:</p>
                  <div>fastboot reboot fastboot</div>
                  <p className="text-slate-400 text-[10px]"># Flash uncompressed system image:</p>
                  <div>fastboot flash system system.img</div>
                  <p className="text-slate-400 text-[10px]"># Wipe userdata before first boot:</p>
                  <div>fastboot -w</div>
                </div>
              ) : (
                <div className={terminal}>
                  <p className="text-slate-400 text-[10px]"># Standard fastboot flash:</p>
                  <div>fastboot flash system system.img</div>
                  <div>fastboot -w</div>
                </div>
              )}
            </div>

            {/* Known Quirks & Checklist */}
            <div className="glass-inset p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <div className="font-bold text-slate-900 dark:text-white">Hardware Checklist:</div>
              <ul className="space-y-1.5 text-[11px]">
                <li className="flex items-start gap-2">
                  <span className="text-teal-700 dark:text-teal-300 font-bold">✓</span>
                  <span>Ensure bootloader is unlocked and USB debugging is enabled.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-teal-700 dark:text-teal-300 font-bold">✓</span>
                  <span>Extract compressed <code>.img.xz</code> to raw <code>.img</code> before flashing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-teal-700 dark:text-teal-300 font-bold">✓</span>
                  <span>Back up all personal data — factory reset is required.</span>
                </li>
              </ul>
            </div>

            {/* Action button to GSI discovery */}
            <button
              onClick={onNavigateToGsi}
              className="glass-btn-primary w-full py-3 text-xs font-bold whitespace-normal text-center"
            >
              <span>Browse Matching GSI Images in Discovery</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
