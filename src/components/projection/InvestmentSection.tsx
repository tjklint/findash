import { InvestmentControls } from './InvestmentControls';
import { ProjectionSummary } from './ProjectionSummary';

export function InvestmentSection() {
  return (
    <section className="rounded-2xl border border-border bg-bg-surface p-6 shadow-sm">
      <h2 className="font-display text-xl font-semibold">If I kept this up</h2>
      <div className="mt-6">
        <InvestmentControls />
      </div>
      <div className="mt-6">
        <h3 className="text-sm font-medium text-text-secondary">Projection summary</h3>
        <div className="mt-3">
          <ProjectionSummary />
        </div>
      </div>
      <div className="mt-6">
        <p className="text-xs text-text-secondary">
          Projection chart coming next.
        </p>
      </div>
    </section>
  );
}
