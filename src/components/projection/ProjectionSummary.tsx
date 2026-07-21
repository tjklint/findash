import { useBudgetStore } from '@/store/useBudgetStore';
import { monthlyLeftover } from '@/lib/budget';
import { project } from '@/lib/projection';
import { formatCurrency } from '@/lib/format';
import { SummaryCard } from '../ui/SummaryCard';

export function ProjectionSummary() {
  const income = useBudgetStore((s) => s.income);
  const categories = useBudgetStore((s) => s.categories);
  const vacation = useBudgetStore((s) => s.vacation);
  const projector = useBudgetStore((s) => s.projector);

  const contribution = Math.max(0, monthlyLeftover(income, categories, vacation));
  const projection = project(
    projector.currentBalance,
    contribution,
    projector.annualReturn,
    projector.annualInflation,
    projector.years
  );
  const final = projection[projection.length - 1];

  if (!final) return null;

  const growth = final.nominal - final.contributed;
  const inflationLoss = final.nominal - final.real;

  return (
    <div className="space-y-3">
      <SummaryCard
        label="Value in today's dollars"
        value={formatCurrency(final.real)}
        tone="accent"
        highlight
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SummaryCard label="Final value" value={formatCurrency(final.nominal)} />
        <SummaryCard label="Total contributed" value={formatCurrency(final.contributed)} />
        <SummaryCard
          label="Growth from returns"
          value={formatCurrency(growth)}
          tone={growth > 0 ? 'positive' : 'neutral'}
        />
        <SummaryCard
          label="Lost to inflation"
          value={formatCurrency(inflationLoss)}
          tone={inflationLoss > 0 ? 'negative' : 'neutral'}
        />
      </div>
    </div>
  );
}
