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


  // Material 3 Expressive option tiles (visual only): selected = secondary container with a
  // rounder shape, idle = container-high tile. Both carry a state layer.
  const optionTile = (active: boolean) =>
    `m3-state text-left cursor-pointer transition-[border-radius,background-color] duration-(--md-sys-motion-spatial-fast-duration) ease-spatial-fast ${
      active
        ? 'bg-secondary-container text-on-secondary-container rounded-shape-xl'
        : 'bg-surface-container-high text-on-surface rounded-shape-lg'
    }`;
  const optionSub = (active: boolean) =>
    `type-body-sm mt-1 ${active ? 'text-on-secondary-container' : 'text-on-surface-variant'}`;
  const fieldLabel = 'm3-field-label';
  const sectionTitle = 'type-title-md-emph text-on-surface flex items-center gap-3';
  const terminal =
    'p-4 rounded-shape-lg bg-surface-container-highest text-on-surface font-mono type-body-sm space-y-2 select-all overflow-x-auto';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
            <Cpu className="w-6 h-6" />
          </span>
          <span>GSI Compatibility Lab</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          Determine theoretical GSI variant requirements, partition configurations, and flashing methods for your target device.
        </p>
      </div>

      {/* Warning Notice */}
      <div className="rounded-shape-xl bg-warning-container text-on-warning-container p-4 sm:p-6 flex items-start gap-4">
        <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="type-title-sm-emph">Theoretical Compatibility vs Verified Support</div>
          <p className="type-body-md">
            This tool provides theoretical compatibility analysis based on Android specifications. Even if your hardware matches the architecture and Treble rules, proprietary vendor blobs, custom camera HALs, display refresh rates, or cellular radio stacks may fail to initialize. Consult your device's XDA / GitHub forum thread for verified reports.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Column (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="m3-pane p-4 sm:p-6 space-y-6">
            <h2 className={sectionTitle}>
              <span>1. Device Hardware Properties</span>
            </h2>

            {/* Model & Codename */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={fieldLabel}>
                  Device Model Name
                </label>
                <input
                  type="text"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  placeholder="e.g. Pixel 8a, POCO F3, Galaxy A52"
                  className="m3-field-outlined w-full type-body-md"
                />
              </div>

              <div>
                <label className={fieldLabel}>
                  Device Codename
                </label>
                <input
                  type="text"
                  value={codename}
                  onChange={(e) => setCodename(e.target.value)}
                  placeholder="e.g. akita, alioth, a52sxq"
                  className="m3-field-outlined w-full type-body-md font-mono"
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
                    aria-pressed={arch === item.id}
                    onClick={() => setArch(item.id as any)}
                    className={`p-3 ${optionTile(arch === item.id)}`}
                  >
                    <div className="type-label-lg-emph">{item.label}</div>
                    <div className={optionSub(arch === item.id)}>{item.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Shipped Android Version */}
            <div>
              <label className={`${fieldLabel} mb-2`}>
                Shipped / Stock Base Android Version
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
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
                    aria-pressed={androidVersion === item.v}
                    onClick={() => setAndroidVersion(item.v as any)}
                    className="m3-chip-filter justify-center px-2"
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
                  <button
                    type="button"
                    key={item.id}
                    aria-pressed={partitionLayout === item.id}
                    onClick={() => setPartitionLayout(item.id as any)}
                    className={`block w-full p-4 ${optionTile(partitionLayout === item.id)}`}
                  >
                    <div className="type-title-sm-emph">{item.title}</div>
                    <div className={optionSub(partitionLayout === item.id)}>{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* VNDK Status */}
            <div>
              <label className={`${fieldLabel} mb-2`}>
                Vendor Interface (VNDK)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  aria-pressed={vndkStatus === 'standard'}
                  onClick={() => setVndkStatus('standard')}
                  className={`p-3 ${optionTile(vndkStatus === 'standard')}`}
                >
                  <div className="type-label-lg-emph">Standard System</div>
                  <div className={optionSub(vndkStatus === 'standard')}>Most modern devices</div>
                </button>
                <button
                  aria-pressed={vndkStatus === 'vndklite'}
                  onClick={() => setVndkStatus('vndklite')}
                  className={`p-3 ${optionTile(vndkStatus === 'vndklite')}`}
                >
                  <div className="type-label-lg-emph">VNDK-Lite Compatible</div>
                  <div className={optionSub(vndkStatus === 'vndklite')}>RW permissions required</div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results / Recommendation Column (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="m3-pane p-4 sm:p-6 space-y-6">
            <h2 className={sectionTitle}>
              <span className="m3-icon-well bg-success-container text-on-success-container" aria-hidden="true">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <span>2. Compatibility Analysis</span>
            </h2>

            {/* Recommended Variant Box */}
            <div className="p-4 sm:p-6 rounded-shape-xl bg-primary-container text-on-primary-container space-y-2">
              <div className="type-label-lg-emph">
                Recommended GSI target variant
              </div>
              <div className="font-mono type-title-md-emph sm:type-title-lg-emph break-words">
                {recommendedVariant}
              </div>
              <p className="type-body-sm">
                Matches CPU ABI ({arch.toUpperCase()}), partition configuration ({partitionLayout}), and VNDK requirement.
              </p>
            </div>

            {/* Flashing Protocol Instruction */}
            <div className="space-y-2">
              <div className="type-title-sm-emph text-on-surface flex items-center gap-2">
                <Terminal className="w-4 h-4 text-primary" />
                <span>Required Flashing Mode</span>
              </div>

              {isDynamic ? (
                <div className={terminal}>
                  <div className="text-warning font-sans type-label-md-emph">
                    <AlertTriangle className="inline w-4 h-4 mr-1 -mt-0.5" aria-hidden="true" />Dynamic Partitions detected — DO NOT flash in bootloader fastboot!
                  </div>
                  <p className="text-on-surface-variant"># Reboot to userspace fastbootd:</p>
                  <div>fastboot reboot fastboot</div>
                  <p className="text-on-surface-variant"># Flash uncompressed system image:</p>
                  <div>fastboot flash system system.img</div>
                  <p className="text-on-surface-variant"># Wipe userdata before first boot:</p>
                  <div>fastboot -w</div>
                </div>
              ) : (
                <div className={terminal}>
                  <p className="text-on-surface-variant"># Standard fastboot flash:</p>
                  <div>fastboot flash system system.img</div>
                  <div>fastboot -w</div>
                </div>
              )}
            </div>

            {/* Known Quirks & Checklist */}
            <div className="m3-tile p-4 space-y-2">
              <div className="type-title-sm-emph text-on-surface">Hardware Checklist:</div>
              <ul className="space-y-2 type-body-md text-on-surface-variant">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>Ensure bootloader is unlocked and USB debugging is enabled.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>Extract compressed <code>.img.xz</code> to raw <code>.img</code> before flashing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>Back up all personal data — factory reset is required.</span>
                </li>
              </ul>
            </div>

            {/* Action button to GSI discovery */}
            <button
              onClick={onNavigateToGsi}
              className="m3-btn-filled m3-btn-md w-full whitespace-normal text-center"
            >
              <span>Browse Matching GSI Images in Discovery</span>
              <ArrowRight className="shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
