import { BudgetSection } from '@/components/budget/BudgetSection';
import { ProfileSwitcher } from '@/components/profile/ProfileSwitcher';
import { InvestmentSection } from '@/components/projection/InvestmentSection';
import { useBudgetStore } from '@/store/useBudgetStore';

export function App() {
  const reset = useBudgetStore((s) => s.resetCurrentProfile);
  const currentProfile = useBudgetStore((s) => s.getCurrentProfile());

  const handleReset = () => {
    if (window.confirm(`Reset "${currentProfile.name}" to its defaults?`)) {
      reset();
    }
  };

  return (
    <div className="min-h-screen bg-bg-base text-text-primary">
      <header className="border-b border-border bg-bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              FinDash
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <ProfileSwitcher />
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
              >
                Reset to defaults
              </button>
            </div>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            {currentProfile.name} — personal budget and investment projection
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <BudgetSection />

          <InvestmentSection />
        </div>
      </main>

      <footer className="border-t border-border bg-bg-surface py-6">
        <div className="mx-auto max-w-7xl px-4 text-xs text-text-secondary sm:px-6 lg:px-8">
          Steady-average returns are an assumption; real markets fluctuate. This is an estimate,
          not financial advice.
        </div>
      </footer>
    </div>
  );
}
