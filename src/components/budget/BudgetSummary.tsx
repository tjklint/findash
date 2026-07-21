import { useBudgetStore } from '@/store/useBudgetStore';
import {
  cumulativeMonthlySavings,
  monthlyLeftover,
  savingsRate,
  totalSavedOverYear,
  vacationFundByYearEnd,
} from '@/lib/budget';
import { SummaryCard } from '../ui/SummaryCard';

function formatCurrency(value: number): string {
  return `$${Math.round(value).toLocaleString()}`;
}

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function BudgetSummary() {
  const income = useBudgetStore((s) => s.income);
  const categories = useBudgetStore((s) => s.categories);
  const vacation = useBudgetStore((s) => s.vacation);

  const leftover = monthlyLeftover(income, categories, vacation);
  const isNegative = leftover < 0;
  const rate = savingsRate(income, categories, vacation);
  const vacationFund = vacationFundByYearEnd(vacation);
  const totalSaved = totalSavedOverYear(income, categories, vacation);
  const chartData = cumulativeMonthlySavings(income, categories, vacation);
  const finalCumulative = chartData[chartData.length - 1]?.cumulative ?? 0;

  return (
    <div className="space-y-4">
      {isNegative && (
        <div
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
          role="alert"
        >
          Spending exceeds income. Projected contributions will be clamped to $0.
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SummaryCard
          label="Monthly leftover"
          value={formatCurrency(leftover)}
          tone={isNegative ? 'negative' : leftover > 0 ? 'positive' : 'neutral'}
        />
        <SummaryCard
          label="Savings rate"
          value={formatPercent(rate)}
          tone={rate > 0 ? 'positive' : 'neutral'}
        />
        <SummaryCard label="Vacation fund by year end" value={formatCurrency(vacationFund)} />
        <SummaryCard
          label="Total saved over the year"
          value={formatCurrency(totalSaved)}
          tone={finalCumulative > 0 ? 'accent' : 'neutral'}
        />
      </div>
    </div>
  );
}
