import { useEffect, useId, useState } from 'react';
import { useBudgetStore } from '@/store/useBudgetStore';
import { Modal } from '../ui/Modal';
import { copyToClipboard, downloadText, readFile } from '@/lib/files';

const tabs = ['Pages', 'New', 'Import', 'Combine'] as const;
type Tab = (typeof tabs)[number];

export function PageManager({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profiles = useBudgetStore((s) => s.profiles);
  const currentProfileId = useBudgetStore((s) => s.currentProfileId);
  const setCurrentProfile = useBudgetStore((s) => s.setCurrentProfile);
  const addProfile = useBudgetStore((s) => s.addProfile);
  const renameProfile = useBudgetStore((s) => s.renameProfile);
  const duplicateProfile = useBudgetStore((s) => s.duplicateProfile);
  const deleteProfile = useBudgetStore((s) => s.deleteProfile);
  const importProfile = useBudgetStore((s) => s.importProfile);
  const exportProfile = useBudgetStore((s) => s.exportProfile);
  const combineProfiles = useBudgetStore((s) => s.combineProfiles);

  const [tab, setTab] = useState<Tab>('Pages');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [importName, setImportName] = useState('');
  const [importText, setImportText] = useState('');
  const [combineName, setCombineName] = useState('');
  const [combineA, setCombineA] = useState('');
  const [combineB, setCombineB] = useState('');

  const importFileId = useId();
  const combineAFileId = useId();
  const combineBFileId = useId();

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccess(null);
    setNewName('');
    setImportName('');
    setImportText('');
    setCombineName('');
    setCombineA('');
    setCombineB('');
  }, [open, tab]);

  const handleError = (message: string) => {
    setError(message);
    setSuccess(null);
  };

  const handleSuccess = (message: string) => {
    setSuccess(message);
    setError(null);
  };

  const handleCreate = () => {
    const name = newName.trim() || 'New page';
    addProfile(name);
    handleSuccess(`Created page "${name}"`);
    setNewName('');
  };

  const handleImport = () => {
    try {
      if (!importText.trim()) throw new Error('Paste a JSON profile or upload a file first.');
      const name = importName.trim();
      importProfile(importText, name || undefined);
      handleSuccess('Imported page');
      setImportText('');
      setImportName('');
    } catch (err) {
      handleError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const handleCombine = () => {
    try {
      if (!combineA.trim() || !combineB.trim()) {
        throw new Error('Paste or upload both JSON profiles.');
      }
      const name = combineName.trim() || 'Combined budget';
      combineProfiles(combineA, combineB, name);
      handleSuccess(`Created combined page "${name}"`);
      setCombineA('');
      setCombineB('');
      setCombineName('');
    } catch (err) {
      handleError(err instanceof Error ? err.message : 'Could not combine profiles');
    }
  };

  const handleDownload = (id: string) => {
    const profile = profiles.find((p) => p.id === id);
    if (!profile) return;
    const json = exportProfile(id);
    downloadText(`${profile.name.replace(/\s+/g, '-').toLowerCase()}-findash.json`, json);
  };

  const handleCopy = async (id: string) => {
    try {
      const json = exportProfile(id);
      await copyToClipboard(json);
      handleSuccess('Copied page JSON to clipboard');
    } catch {
      handleError('Could not copy to clipboard');
    }
  };

  const handleFileRead = async (
    file: File | undefined,
    setter: (value: string) => void
  ) => {
    if (!file) return;
    try {
      const text = await readFile(file);
      setter(text);
      handleSuccess(`Loaded ${file.name}`);
    } catch {
      handleError('Could not read file');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Manage pages">
      <div className="flex gap-1 border-b border-border pb-1">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-t-lg px-3 py-2 text-sm font-medium transition-colors ${
              tab === t
                ? 'text-accent'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            aria-current={tab === t ? 'true' : undefined}
          >
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
          {success}
        </div>
      )}

      {tab === 'Pages' && (
        <div className="mt-4 space-y-3">
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className={`rounded-xl border p-3 ${
                profile.id === currentProfileId
                  ? 'border-accent/30 bg-accent-soft'
                  : 'border-border bg-bg-base'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => renameProfile(profile.id, e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-border bg-bg-surface px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
                {profile.id === currentProfileId && (
                  <span className="text-xs font-medium text-accent">Active</span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentProfile(profile.id)}
                  disabled={profile.id === currentProfileId}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-accent-soft hover:text-accent disabled:opacity-50"
                >
                  Switch to
                </button>
                <button
                  type="button"
                  onClick={() => duplicateProfile(profile.id, `${profile.name} copy`)}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(profile.id)}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                >
                  Download JSON
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(profile.id)}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                >
                  Copy JSON
                </button>
                <button
                  type="button"
                  onClick={() => deleteProfile(profile.id)}
                  disabled={profiles.length === 1}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'New' && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-text-secondary">Create a blank budget page.</p>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Page name"
            className="w-full rounded-lg border border-border bg-bg-base px-3 py-2 text-text-primary placeholder:text-text-secondary/50 focus:border-accent focus:outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreate();
            }}
          />
          <button
            type="button"
            onClick={handleCreate}
            className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent/90"
          >
            Create page
          </button>
        </div>
      )}

      {tab === 'Import' && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-text-secondary">
            Import a page from a JSON file someone shared with you.
          </p>
          <input
            type="text"
            value={importName}
            onChange={(e) => setImportName(e.target.value)}
            placeholder="Name for imported page (optional)"
            className="w-full rounded-lg border border-border bg-bg-base px-3 py-2 text-text-primary placeholder:text-text-secondary/50 focus:border-accent focus:outline-none"
          />
          <div className="space-y-1">
            <label htmlFor={importFileId} className="text-xs text-text-secondary">
              Upload JSON file
            </label>
            <input
              id={importFileId}
              type="file"
              accept=".json,application/json"
              onChange={(e) => handleFileRead(e.target.files?.[0], setImportText)}
              className="w-full text-sm text-text-secondary file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
            />
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Or paste JSON here"
            rows={5}
            className="w-full rounded-lg border border-border bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent focus:outline-none"
          />
          <button
            type="button"
            onClick={handleImport}
            className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent/90"
          >
            Import page
          </button>
        </div>
      )}

      {tab === 'Combine' && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-text-secondary">
            Combine two budget pages into one. Incomes and matching categories are summed.
          </p>
          <input
            type="text"
            value={combineName}
            onChange={(e) => setCombineName(e.target.value)}
            placeholder="Name for combined page"
            className="w-full rounded-lg border border-border bg-bg-base px-3 py-2 text-text-primary placeholder:text-text-secondary/50 focus:border-accent focus:outline-none"
          />

          <div className="space-y-2">
            <label htmlFor={combineAFileId} className="text-xs text-text-secondary">
              First JSON
            </label>
            <input
              id={combineAFileId}
              type="file"
              accept=".json,application/json"
              onChange={(e) => handleFileRead(e.target.files?.[0], setCombineA)}
              className="w-full text-sm text-text-secondary file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
            />
            <textarea
              value={combineA}
              onChange={(e) => setCombineA(e.target.value)}
              placeholder="Or paste first JSON here"
              rows={3}
              className="w-full rounded-lg border border-border bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={combineBFileId} className="text-xs text-text-secondary">
              Second JSON
            </label>
            <input
              id={combineBFileId}
              type="file"
              accept=".json,application/json"
              onChange={(e) => handleFileRead(e.target.files?.[0], setCombineB)}
              className="w-full text-sm text-text-secondary file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
            />
            <textarea
              value={combineB}
              onChange={(e) => setCombineB(e.target.value)}
              placeholder="Or paste second JSON here"
              rows={3}
              className="w-full rounded-lg border border-border bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleCombine}
            className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent/90"
          >
            Combine pages
          </button>
        </div>
      )}
    </Modal>
  );
}
