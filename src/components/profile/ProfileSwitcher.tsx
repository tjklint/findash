import { useState } from 'react';
import { useBudgetStore } from '@/store/useBudgetStore';
import { PageManager } from './PageManager';

export function ProfileSwitcher() {
  const profiles = useBudgetStore((s) => s.profiles);
  const currentProfileId = useBudgetStore((s) => s.currentProfileId);
  const setCurrentProfile = useBudgetStore((s) => s.setCurrentProfile);
  const currentProfile = profiles.find((p) => p.id === currentProfileId) ?? profiles[0];
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex max-w-[12rem] items-center gap-2 rounded-lg border border-border bg-bg-base px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:border-accent hover:text-accent"
        >
          <span className="truncate">{currentProfile?.name ?? 'My budget'}</span>
          <span className="text-text-secondary">▾</span>
        </button>
      </div>
      <PageManager open={open} onClose={() => setOpen(false)} />
    </>
  );
}
