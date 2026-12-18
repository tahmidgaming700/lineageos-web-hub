import React, { useState } from 'react';
import {
  BookOpen,
  Unlock,
  Sparkles,
  AlertTriangle,
  ExternalLink,
  Terminal,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import { osIcon } from '../brand/OsLogo';
import { useScrollActiveIntoView } from '../../lib/useScrollActiveIntoView';

const LineageOsIcon = osIcon('lineageos', 14);
const AndroidTrebleIcon = osIcon('android', 14);

export const InstallationGuides: React.FC = () => {
  const [activeGuide, setActiveGuide] = useState<string>('lineageos');
  const { ref: tabRowRef, canScrollRight: tabRowMore, canScrollLeft: tabRowScrolled } = useScrollActiveIntoView<HTMLDivElement>(activeGuide);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
            <BookOpen className="w-6 h-6" />
          </span>
          <span>Installation & Recovery Guides</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          Official procedures, bootloader unlocking references, and recovery workflows for LineageOS and GSI.
        </p>
      </div>

      {/* Guide Selector Tabs */}
      <div className="m3-pane relative p-2 sm:p-3">
        <div ref={tabRowRef} className={`flex items-center gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap p-1 -m-1 max-sm:pr-10 ${tabRowMore && tabRowScrolled ? 'max-sm:scroll-fade-x-both' : tabRowMore ? 'max-sm:scroll-fade-x' : tabRowScrolled ? 'max-sm:scroll-fade-x-start' : ''} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
        {[
          { id: 'lineageos', label: '1. Official LineageOS Install', icon: LineageOsIcon },
          { id: 'bootloader', label: '2. Unlocking Bootloaders', icon: Unlock },
          { id: 'recovery', label: '3. Recovery & Boot Images', icon: Terminal },
          { id: 'gsi', label: '4. GSI Flashing via Fastbootd', icon: AndroidTrebleIcon },
          { id: 'addons', label: '5. GApps & Root Addons', icon: Sparkles },
          { id: 'troubleshooting', label: '6. Bootloops & Unbricking', icon: AlertTriangle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeGuide === tab.id;
          return (
            <button
              key={tab.id}
              data-active={isActive}
              aria-pressed={isActive}
              onClick={() => setActiveGuide(tab.id)}
              className="m3-chip-filter shrink-0"
            >
              <Icon className="w-4.5 h-4.5" />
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

      {/* Guide Content Card */}
      <div className="m3-pane p-4 sm:p-8 space-y-6 text-on-surface">
        {/* GUIDE 1: Official LineageOS Install */}
        {activeGuide === 'lineageos' && (
          <div className="space-y-6 motion-safe:animate-m3-fade-in">
            <div className="border-b border-outline-variant pb-4">
              <h2 className="type-headline-sm-emph text-on-surface">
                Official LineageOS Installation Procedure
              </h2>
              <p className="type-body-md text-on-surface-variant mt-1">
                Standard clean installation workflow recommended by the LineageOS maintainer team.
              </p>
            </div>

            <div className="space-y-4 type-body-md">
              <div className="space-y-2">
                <h3 className="type-title-md-emph text-on-surface">Prerequisites:</h3>
                <ul className="list-disc pl-5 space-y-1 text-on-surface-variant marker:text-primary">
                  <li>ADB & Fastboot installed on your computer.</li>
                  <li>Device bootloader unlocked (see unlocking guide).</li>
                  <li>Target LineageOS ROM zip file downloaded and SHA-256 verified.</li>
                  <li>Official Lineage Recovery or verified custom recovery installed.</li>
                  <li>All personal data backed up off-device.</li>
                </ul>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="type-title-md-emph text-on-surface">Step 1: Booting into Recovery</h3>
                <p className="text-on-surface-variant">
                  Power down your device and hold the device-specific hardware key combination (usually Power + Volume Down or Power + Volume Up) to enter fastboot/bootloader mode, then select <strong>Recovery Mode</strong>. Alternatively, run:
                </p>
                <pre className="p-4 rounded-shape-md bg-surface-container-highest text-on-surface font-mono type-body-sm select-all overflow-x-auto">
                  adb reboot recovery
                </pre>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="type-title-md-emph text-on-surface">Step 2: Factory Reset & Format Data</h3>
                <p className="text-on-surface-variant">
                  In Lineage Recovery, tap <strong>Factory reset</strong>, then tap <strong>Format data / factory reset</strong> and confirm. This step formats <code className="font-mono text-primary">/data</code> and removes encryption pins from the previous OS.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="type-title-md-emph text-on-surface">Step 3: Sideloading the ROM</h3>
                <p className="text-on-surface-variant">
                  From the recovery main menu, select <strong>Apply update</strong> → <strong>Apply from ADB</strong>. Connect your USB cable and execute:
                </p>
                <pre className="p-4 rounded-shape-md bg-surface-container-highest text-on-surface font-mono type-body-sm select-all overflow-x-auto">
                  adb sideload lineage-*.zip
                </pre>
                <div className="type-body-sm text-on-surface-variant italic">
                  Note: ADB sideload will typically pause around 47% or display "Total xfer: 1.00x". This is normal completion.
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="type-title-md-emph text-on-surface">Step 4: Optional Addons (GApps / Magisk)</h3>
                <p className="text-on-surface-variant">
                  If you want Google Play Services, sideload MindTheGapps <strong>immediately before rebooting to system</strong>. In recovery, select <strong>Advanced</strong> → <strong>Reboot to recovery</strong>, then sideload the MindTheGapps package.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* GUIDE 2: Bootloader Unlocking */}
        {activeGuide === 'bootloader' && (
          <div className="space-y-6 motion-safe:animate-m3-fade-in">
            <div className="border-b border-outline-variant pb-4">
              <h2 className="type-headline-sm-emph text-on-surface">
                Unlocking Bootloaders by Manufacturer
              </h2>
              <p className="type-body-md text-on-surface-variant mt-1">
                Summary of bootloader unlocking protocols across Android manufacturers.
              </p>
            </div>

            <div className="space-y-4 type-body-md">
              <div className="m3-tile p-4 space-y-2">
                <div className="type-title-md-emph text-on-surface">Google Pixel</div>
                <p className="text-on-surface-variant">
                  1. Enable Developer Options: Tap Build Number 7 times.<br />
                  2. Enable "OEM unlocking" and "USB debugging".<br />
                  3. Reboot to bootloader: <code className="font-mono font-semibold text-primary">adb reboot bootloader</code>.<br />
                  4. Execute: <code className="font-mono font-semibold text-primary">fastboot flashing unlock</code> and confirm on screen.
                </p>
              </div>

              <div className="m3-tile p-4 space-y-2">
                <div className="type-title-md-emph text-on-surface">Xiaomi / Redmi / POCO</div>
                <p className="text-on-surface-variant">
                  Requires Mi Community account linking and the official Mi Unlock Tool on Windows. Xiaomi imposes an intentional waiting period (typically 168 hours / 7 days) before unlock verification tokens are authorized on the server.
                </p>
              </div>

              <div className="m3-tile p-4 space-y-2">
                <div className="type-title-md-emph text-on-surface">OnePlus</div>
                <p className="text-on-surface-variant">
                  Enable "OEM unlocking" in developer options, reboot into fastboot, and execute <code className="font-mono font-semibold text-primary">fastboot flashing unlock</code> or <code className="font-mono font-semibold text-primary">fastboot oem unlock</code>.
                </p>
              </div>

              <div className="m3-tile p-4 space-y-2">
                <div className="type-title-md-emph text-on-surface">Motorola</div>
                <p className="text-on-surface-variant">
                  Requires retrieving the unlock data string via <code className="font-mono font-semibold text-primary">fastboot oem get_unlock_data</code>, pasting into Motorola's official unlock portal to receive an unlock key, and running <code className="font-mono font-semibold text-primary">fastboot oem unlock &lt;KEY&gt;</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* GUIDE 3: Recovery Installation */}
        {activeGuide === 'recovery' && (
          <div className="space-y-6 motion-safe:animate-m3-fade-in">
            <div className="border-b border-outline-variant pb-4">
              <h2 className="type-headline-sm-emph text-on-surface">
                Flashing Custom Recovery Images
              </h2>
              <p className="type-body-md text-on-surface-variant mt-1">
                Modern Android devices differ by partition architecture (dedicated recovery vs boot/init_boot/vendor_boot ramdisk).
              </p>
            </div>

            <div className="space-y-4 type-body-md">
              <div className="space-y-2">
                <h3 className="type-title-md-emph text-on-surface">Case A: Device with dedicated recovery partition</h3>
                <pre className="p-4 rounded-shape-md bg-surface-container-highest text-on-surface font-mono type-body-sm select-all overflow-x-auto">
                  fastboot flash recovery recovery.img{"\n"}
                  fastboot reboot recovery
                </pre>
              </div>

              <div className="space-y-2 pt-2">
                <h3 className="type-title-md-emph text-on-surface">Case B: Modern A/B device (recovery inside boot/vendor_boot)</h3>
                <p className="text-on-surface-variant">
                  On devices shipping with Android 11+ or Tensor/Snapdragon 8+ Gen 1, the recovery kernel and ramdisk live inside <code className="font-mono">boot.img</code> or <code className="font-mono">vendor_boot.img</code>:
                </p>
                <pre className="p-4 rounded-shape-md bg-surface-container-highest text-on-surface font-mono type-body-sm select-all overflow-x-auto">
                  fastboot flash boot boot.img{"\n"}
                  fastboot flash vendor_boot vendor_boot.img{"\n"}
                  fastboot reboot recovery
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* GUIDE 4: GSI via fastbootd */}
        {activeGuide === 'gsi' && (
          <div className="space-y-6 motion-safe:animate-m3-fade-in">
            <div className="border-b border-outline-variant pb-4">
              <h2 className="type-headline-sm-emph text-on-surface">
                Flashing Treble GSI with Fastbootd
              </h2>
              <p className="type-body-md text-on-surface-variant mt-1">
                Mandatory steps for flashing generic system images onto Dynamic Partition devices.
              </p>
            </div>

            <div className="space-y-4 type-body-md">
              <div className="p-4 rounded-shape-lg bg-warning-container text-on-warning-container">
                <strong>Crucial Distinction:</strong> <code className="font-mono">fastbootd</code> is a userspace mode running from recovery kernel, allowing dynamic resizing of partitions inside the <code className="font-mono">super</code> container. Bootloader fastboot cannot resize logical partitions!
              </div>

              <div className="space-y-2">
                <h3 className="type-title-md-emph text-on-surface">Commands:</h3>
                <pre className="p-4 rounded-shape-lg bg-surface-container-highest text-on-surface font-mono type-body-sm select-all overflow-x-auto">
                  # 1. Unpack .img.xz to raw system.img{"\n"}
                  unxz lineage-*.img.xz{"\n\n"}
                  # 2. Enter fastbootd mode{"\n"}
                  fastboot reboot fastboot{"\n\n"}
                  # 3. Flash system partition{"\n"}
                  fastboot flash system system.img{"\n\n"}
                  # 4. Optional: Flash empty vbmeta if verity check fails{"\n"}
                  fastboot --disable-verity --disable-verification flash vbmeta vbmeta.img{"\n\n"}
                  # 5. Factory reset userdata{"\n"}
                  fastboot -w{"\n\n"}
                  # 6. Reboot system{"\n"}
                  fastboot reboot
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* GUIDE 5: Addon packages */}
        {activeGuide === 'addons' && (
          <div className="space-y-6 motion-safe:animate-m3-fade-in">
            <div className="border-b border-outline-variant pb-4">
              <h2 className="type-headline-sm-emph text-on-surface">
                GApps & Magisk Addon Packages
              </h2>
              <p className="type-body-md text-on-surface-variant mt-1">
                Official Google Apps packages and Magisk systemless root suite.
              </p>
            </div>

            <div className="space-y-4 type-body-md">
              <div className="m3-tile p-4 space-y-2">
                <div className="type-title-md-emph text-on-surface">MindTheGapps</div>
                <p className="text-on-surface-variant">
                  The officially recommended Google Apps package by LineageOS. Contains Google Play Services, Play Store, and minimal setup wizard. Sideload via ADB in Lineage Recovery before the first boot into system.
                </p>
              </div>

              <div className="m3-tile p-4 space-y-2">
                <div className="type-title-md-emph text-on-surface">Magisk (TopJohnWu)</div>
                <p className="text-on-surface-variant">
                  Systemless root suite and Zygisk module environment. Can be installed by renaming <code className="font-mono font-semibold text-primary">Magisk-v27.0.apk</code> to <code className="font-mono font-semibold text-primary">Magisk-v27.0.zip</code> and sideloading in recovery, or patching <code className="font-mono">init_boot.img</code> / <code className="font-mono">boot.img</code> in the Magisk app.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* GUIDE 6: Troubleshooting */}
        {activeGuide === 'troubleshooting' && (
          <div className="space-y-6 motion-safe:animate-m3-fade-in">
            <div className="border-b border-outline-variant pb-4">
              <h2 className="type-headline-sm-emph text-on-surface">
                Troubleshooting Bootloops & Unbricking
              </h2>
              <p className="type-body-md text-on-surface-variant mt-1">
                Steps to recover when a device fails to boot or gets stuck in recovery.
              </p>
            </div>

            <div className="space-y-4 type-body-md">
              <div className="space-y-2">
                <h3 className="type-title-md-emph text-on-surface">Common Cause 1: Unformatted / Encrypted Data</h3>
                <p className="text-on-surface-variant">
                  If coming from stock OEM firmware (One UI, MIUI, OxygenOS), stock encryption keys will cause custom ROMs to bootloop. Perform <strong>Format Data / Factory Reset</strong> in recovery.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <h3 className="type-title-md-emph text-on-surface">Common Cause 2: Firmware Vendor Mismatch</h3>
                <p className="text-on-surface-variant">
                  LineageOS builds specify a minimum required stock vendor firmware version. If the device was on an older Android version prior to flashing, modem or audio HALs will crash. Flash the latest official stock firmware before flashing LineageOS.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <h3 className="type-title-md-emph text-on-surface">Common Cause 3: Reading Recovery Logs</h3>
                <p className="text-on-surface-variant">
                  In Lineage Recovery, tap <strong>Advanced</strong> → <strong>Enable ADB</strong>, then pull the crash log from your computer:
                </p>
                <pre className="p-4 rounded-shape-md bg-surface-container-highest text-on-surface font-mono type-body-sm select-all overflow-x-auto">
                  adb pull /tmp/recovery.log
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Upstream documentation link */}
        <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 type-body-md">
          <span className="text-on-surface-variant">Official Upstream References:</span>
          <a
            href="https://wiki.lineageos.org"
            target="_blank"
            rel="noopener noreferrer"
            className="m3-btn-tonal"
          >
            <span>Visit LineageOS Wiki</span>
            <ExternalLink />
          </a>
        </div>
      </div>
    </div>
  );
};
