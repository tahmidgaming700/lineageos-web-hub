import React, { useRef, useState } from 'react';
import {
  BookmarkCheck,
  Smartphone,
  DownloadCloud,
  Trash2,
  Edit3,
  HardDrive,
  Save,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { UserPreferences, LineageDevice } from '../../types';
import {
  exportFileName,
  exportPreferences,
  mergePreferences,
  MAX_IMPORT_BYTES,
  parseImport,
  summarizePreferences,
} from '../../lib/preferences';
import { IS_NATIVE_BUILD } from '../../lib/platform';
import { useModalDialog } from '../../lib/useModalDialog';

interface BookmarksViewProps {
  preferences: UserPreferences;
  /** Returns false when the browser could not store the change. */
  onUpdatePreferences: (newPrefs: UserPreferences) => boolean | void;
  devices: LineageDevice[];
  onSelectDeviceForDownload: (codename: string) => void;
}

type Status = { kind: 'ok' | 'error'; text: string } | null;

const countText = (c: { devices: number; bookmarks: number; notes: number }) =>
  `${c.devices} device${c.devices === 1 ? '' : 's'}, ${c.bookmarks} bookmark${c.bookmarks === 1 ? '' : 's'} and ${c.notes} note${c.notes === 1 ? '' : 's'}`;

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  preferences,
  onUpdatePreferences,
  devices,
  onSelectDeviceForDownload,
}) => {
  const [activeNoteDevice, setActiveNoteDevice] = useState<string>('');
  const [noteContent, setNoteContent] = useState<string>('');
  const [pendingImport, setPendingImport] = useState<{ name: string; prefs: UserPreferences } | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importDialogRef = useRef<HTMLDivElement>(null);
  const importCancelRef = useRef<HTMLButtonElement>(null);
  const noteDialogRef = useRef<HTMLDivElement>(null);
  const noteFieldRef = useRef<HTMLTextAreaElement>(null);
  useModalDialog(!!pendingImport, importDialogRef, () => setPendingImport(null), importCancelRef);
  useModalDialog(!!activeNoteDevice, noteDialogRef, () => setActiveNoteDevice(''), noteFieldRef);

  const savedDeviceList = devices.filter((d) =>
    preferences.savedDevices.includes(d.model)
  );
  // Saved codenames the device list does not know (e.g. from an imported file). They are listed too,
  // so the page and the Saved badge always count the same items. Only once the list has loaded.
  const knownModels = new Set(devices.map((d) => d.model));
  const unknownSaved = devices.length ? preferences.savedDevices.filter((c) => !knownModels.has(c)) : [];
  const savedTotal = savedDeviceList.length + unknownSaved.length;

  const handleRemoveDevice = (codename: string) => {
    onUpdatePreferences({
      ...preferences,
      savedDevices: preferences.savedDevices.filter((c) => c !== codename),
    });
  };

  const handleRemoveBuild = (filename: string) => {
    onUpdatePreferences({
      ...preferences,
      bookmarkedBuilds: preferences.bookmarkedBuilds.filter((b) => b.filename !== filename),
    });
  };

  const handleOpenNote = (codename: string) => {
    setActiveNoteDevice(codename);
    setNoteContent(preferences.personalNotes[codename] || '');
  };

  const handleSaveNote = () => {
    if (!activeNoteDevice) return;
    onUpdatePreferences({
      ...preferences,
      personalNotes: {
        ...preferences.personalNotes,
        [activeNoteDevice]: noteContent,
      },
    });
    setActiveNoteDevice('');
  };

  const handleExportJson = async () => {
    const summary = countText(summarizePreferences(preferences));
    if (IS_NATIVE_BUILD) {
      // The app's web view has no download manager (Android drops blob: downloads silently), so the
      // app shares the file where the system offers that, and otherwise copies the JSON.
      const json = exportPreferences(preferences);
      try {
        const file = new File([json], exportFileName(), { type: 'application/json' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: 'DroidROM Web Hub saved items' });
          setStatus({ kind: 'ok', text: `Shared ${summary}. Save the file, then Import it on your other device.` });
          return;
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return; // share sheet dismissed
      }
      try {
        await navigator.clipboard.writeText(json);
        setStatus({
          kind: 'ok',
          text: `Copied ${summary} to the clipboard as JSON. Paste it into a file named ${exportFileName()} and Import that file on your other device.`,
        });
      } catch {
        setStatus({ kind: 'error', text: 'The app could not share or copy the export. Open the website in a browser to export.' });
      }
      return;
    }
    try {
      const blob = new Blob([exportPreferences(preferences)], { type: 'application/json' });
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = exportFileName();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
      setStatus({ kind: 'ok', text: `Exported ${summary}. Import this file on your other device.` });
    } catch {
      setStatus({ kind: 'error', text: 'The export could not be created in this browser.' });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be picked again
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setStatus({ kind: 'error', text: 'This file is too large to be a DroidROM Web Hub export.' });
      return;
    }
    let text = '';
    try {
      text = await file.text();
    } catch {
      setStatus({ kind: 'error', text: 'The file could not be read.' });
      return;
    }
    const result = parseImport(text);
    if (!result.ok) {
      setStatus({ kind: 'error', text: result.error });
      return;
    }
    setStatus(null);
    setPendingImport({ name: file.name, prefs: result.prefs });
  };

  const applyImport = (mode: 'merge' | 'replace') => {
    if (!pendingImport) return;
    const next =
      mode === 'merge'
        ? mergePreferences(preferences, pendingImport.prefs)
        : { ...pendingImport.prefs, theme: preferences.theme };
    const saved = onUpdatePreferences(next);
    setPendingImport(null);
    setStatus(
      saved === false
        ? { kind: 'error', text: 'Imported for this visit, but the browser would not store it (storage full or blocked).' }
        : { kind: 'ok', text: `${mode === 'merge' ? 'Merged' : 'Replaced with'} ${countText(summarizePreferences(next))} now saved on this device.` },
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
              <BookmarkCheck className="w-6 h-6" />
            </span>
            <span>Saved & Notes</span>
          </h1>
          <p className="type-body-md sm:type-body-lg text-on-surface-variant">
            Your saved devices, bookmarked ROM releases and hardware notes. They are stored only in this browser on this device.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:shrink-0">
          <div className="m3-tag m3-tag-outline">
            <HardDrive />
            <span>Stored on this device</span>
          </div>

          <div className="m3-btn-group">
            <button
              onClick={handleExportJson}
              className="m3-btn-tonal"
              title="Download your saved devices, bookmarks and notes as a JSON file"
            >
              <Download />
              <span>Export</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="m3-btn-tonal"
              title="Load saved devices, bookmarks and notes from an exported JSON file"
            >
              <Upload />
              <span>Import</span>
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="Import a DroidROM Web Hub export file"
            onChange={handleImportFile}
          />
        </div>
      </div>

      <p className="type-body-sm text-on-surface-variant -mt-2">
        To move them to another phone or computer, choose <strong className="text-on-surface">Export</strong> here, then <strong className="text-on-surface">Import</strong> the file on the other device.
      </p>

      {status && (
        <div
          role={status.kind === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-3 p-4 rounded-shape-lg type-body-md motion-safe:animate-m3-pop ${
            status.kind === 'error'
              ? 'bg-error-container text-on-error-container'
              : 'bg-success-container text-on-success-container'
          }`}
        >
          {status.kind === 'error' ? <AlertTriangle className="w-5 h-5 shrink-0" /> : <CheckCircle2 className="w-5 h-5 shrink-0" />}
          <span>{status.text}</span>
        </div>
      )}

      {/* Saved Devices Section */}
      <div className="space-y-3">
        <h2 className="type-title-lg-emph text-on-surface flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-primary" />
          <span>Saved Devices ({savedTotal})</span>
        </h2>

        {savedTotal > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {savedDeviceList.map((dev) => {
              const hasNote = !!preferences.personalNotes[dev.model];
              return (
                <div
                  key={dev.model}
                  className="m3-card-outlined p-4 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="type-label-md text-on-surface-variant">{dev.oem}</div>
                        <h3 className="type-title-md-emph text-on-surface">
                          {dev.name}
                        </h3>
                      </div>
                      <button
                        onClick={() => handleRemoveDevice(dev.model)}
                        className="m3-icon-btn hover:text-error shrink-0 -mr-2 -mt-2"
                        title="Remove device"
                        aria-label="Remove device"
                      >
                        <Trash2 />
                      </button>
                    </div>

                    <div className="mt-2 type-body-sm font-mono text-primary">
                      codename: <strong>{dev.model}</strong>
                    </div>

                    {/* Note Preview */}
                    {hasNote && (
                      <div className="m3-tile rounded-shape-md mt-3 p-3 type-body-sm text-on-surface-variant italic">
                        "{preferences.personalNotes[dev.model]}"
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-outline-variant">
                    <button
                      onClick={() => onSelectDeviceForDownload(dev.model)}
                      className="m3-btn-tonal flex-1"
                    >
                      <DownloadCloud />
                      <span>View ROMs</span>
                    </button>
                    <button
                      onClick={() => handleOpenNote(dev.model)}
                      className="m3-icon-btn-tonal"
                      title="Add or edit personal device note"
                      aria-label="Add or edit personal device note"
                    >
                      <Edit3 />
                    </button>
                  </div>
                </div>
              );
            })}
            {unknownSaved.map((codename) => (
              <div key={codename} className="m3-card-outlined p-4 sm:p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex items-center gap-3">
                      <span className="m3-icon-well m3-icon-well-surface w-10 h-10 rounded-shape-md" aria-hidden="true">
                        <HelpCircle className="w-5 h-5" />
                      </span>
                      <h3 className="type-title-md-emph text-on-surface">Unknown device</h3>
                    </div>
                    <button
                      onClick={() => handleRemoveDevice(codename)}
                      className="m3-icon-btn hover:text-error shrink-0 -mr-2 -mt-2"
                      title="Remove device"
                      aria-label={`Remove ${codename}`}
                    >
                      <Trash2 />
                    </button>
                  </div>
                  <div className="mt-2 type-body-sm font-mono text-primary">
                    codename: <strong>{codename}</strong>
                  </div>
                  <p className="mt-2 type-body-sm text-on-surface-variant">
                    This codename is not in the device list, so it has no builds here.
                  </p>
                  {preferences.personalNotes[codename] && (
                    <div className="m3-tile rounded-shape-md mt-3 p-3 type-body-sm text-on-surface-variant italic">
                      "{preferences.personalNotes[codename]}"
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-outline-variant">
                  <button
                    onClick={() => handleOpenNote(codename)}
                    className="m3-btn-tonal flex-1"
                  >
                    <Edit3 />
                    <span>Note</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="m3-pane px-6 py-8 flex flex-col items-center gap-3 text-center">
            <span className="m3-icon-well m3-icon-well-surface w-12 h-12 rounded-shape-lg" aria-hidden="true">
              <Smartphone className="w-6 h-6" />
            </span>
            <p className="type-body-md text-on-surface-variant max-w-md">
              No devices saved yet. Click the bookmark icon on any card in the Device Explorer to pin your phone here.
            </p>
          </div>
        )}
      </div>

      {/* Bookmarked ROM Builds */}
      <div className="space-y-3 pt-4">
        <h2 className="type-title-lg-emph text-on-surface flex items-center gap-2">
          <DownloadCloud className="w-5 h-5 text-primary" />
          <span>Bookmarked ROM Packages ({preferences.bookmarkedBuilds.length})</span>
        </h2>

        {preferences.bookmarkedBuilds.length > 0 ? (
          <div className="m3-pane p-2 sm:p-3 space-y-2">
            {preferences.bookmarkedBuilds.map((build, idx) => (
              <div
                key={idx}
                className="m3-tile p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 type-body-sm">
                    <span className="font-mono font-bold text-primary">
                      {build.codename}
                    </span>
                    <span className="text-on-surface-variant" aria-hidden="true">·</span>
                    <span className="text-on-surface-variant">{build.date}</span>
                  </div>
                  <div className="font-mono type-body-md-emph text-on-surface mt-0.5 truncate max-w-lg">
                    {build.filename}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {build.url && (
                    <a
                      href={build.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="m3-btn-tonal m3-btn-xs"
                    >
                      <DownloadCloud />
                      <span>Download</span>
                    </a>
                  )}
                  <button
                    onClick={() => handleRemoveBuild(build.filename)}
                    className="m3-icon-btn hover:text-error"
                    title="Remove bookmark"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="m3-pane px-6 py-8 flex flex-col items-center gap-3 text-center">
            <span className="m3-icon-well m3-icon-well-surface w-12 h-12 rounded-shape-lg" aria-hidden="true">
              <DownloadCloud className="w-6 h-6" />
            </span>
            <p className="type-body-md text-on-surface-variant max-w-md">
              No ROM packages bookmarked. Click the bookmark icon on any build in the ROM Download Centre.
            </p>
          </div>
        )}
      </div>

      {/* Import confirmation */}
      {pendingImport && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-title"
          className="m3-scrim fixed inset-0 z-50 flex items-center justify-center p-4 motion-safe:animate-m3-fade-in"
        >
          <div ref={importDialogRef} className="m3-dialog w-full max-w-md motion-safe:animate-m3-scale-in">
            <h3 id="import-title" className="m3-dialog-headline">
              Import {pendingImport.name}?
            </h3>
            <p className="m3-dialog-body">
              The file has {countText(summarizePreferences(pendingImport.prefs))}. This device has{' '}
              {countText(summarizePreferences(preferences))}.
            </p>
            <ul className="m3-dialog-body mt-3 space-y-1 list-disc pl-5">
              <li><strong className="text-on-surface">Merge</strong> keeps everything here and adds what is new from the file.</li>
              <li><strong className="text-on-surface">Replace</strong> deletes what is saved here and uses only the file.</li>
            </ul>
            <div className="m3-dialog-actions">
              <button ref={importCancelRef} onClick={() => setPendingImport(null)} className="m3-btn-text">
                Cancel
              </button>
              <button
                onClick={() => applyImport('replace')}
                className="m3-btn-text text-error"
              >
                Replace
              </button>
              <button onClick={() => applyImport('merge')} className="m3-btn-filled">
                Merge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Note Editing Modal */}
      {activeNoteDevice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-title"
          className="m3-scrim fixed inset-0 z-50 flex items-center justify-center p-4 motion-safe:animate-m3-fade-in"
        >
          <div ref={noteDialogRef} className="m3-dialog w-full max-w-md motion-safe:animate-m3-scale-in">
            <h3 id="note-title" className="m3-dialog-headline">
              Hardware Notes for {activeNoteDevice}
            </h3>
            <textarea
              ref={noteFieldRef}
              aria-label={`Notes for ${activeNoteDevice}`}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="e.g. Requires Magisk v27.0 with zygisk-lsposed. Stock firmware needed: V14.0.5.0."
              rows={4}
              className="m3-field-outlined mt-4 w-full type-body-md resize-y"
            />
            <div className="m3-dialog-actions">
              <button
                onClick={() => setActiveNoteDevice('')}
                className="m3-btn-text"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNote}
                className="m3-btn-filled"
              >
                <Save />
                <span>Save Note</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
