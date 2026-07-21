import { useBudgetStore } from './store/useBudgetStore';

export function App() {
  const income = useBudgetStore((s) => s.income);
  const vacation = useBudgetStore((s) => s.vacation);

  return (
    <div className="min-h-screen bg-bg-base text-text-primary">
      <header className="border-b border-border bg-bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              FinDash
            </h1>
            <button
              type="button"
              onClick={() => useBudgetStore.getState().reset()}
              className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
            >
              Reset to defaults
            </button>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            Personal budget and investment projection
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-bg-surface p-6 shadow-sm">
            <h2 className="font-display text-xl font-semibold">Monthly budget</h2>
            <p className="mt-4 text-sm text-text-secondary">
              Income: {income} · Vacation: {vacation}
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-bg-surface p-6 shadow-sm">
            <h2 className="font-display text-xl font-semibold">If I kept this up</h2>
            <p className="mt-4 text-sm text-text-secondary">Projector coming soon.</p>
          </section>
        </div>
      </main>

      <footer className="border-t border-border bg-bg-surface py-6">
        <div className="mx-auto max-w-5xl px-4 text-xs text-text-secondary sm:px-6 lg:px-8">
          Steady-average returns are an assumption; real markets fluctuate. This is an estimate,
          not financial advice.
        </div>
      </footer>
    </div>
  );
}
