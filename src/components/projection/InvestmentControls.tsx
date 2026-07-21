import { useId } from 'react';
import { NumberInput } from '../ui/NumberInput';
import { useBudgetStore } from '@/store/useBudgetStore';
import { monthlyLeftover } from '@/lib/budget';

const MIN_YEARS = 1;
const MAX_YEARS = 40;

export function InvestmentControls() {
  const income = useBudgetStore((s) => s.income);
  const categories = useBudgetStore((s) => s.categories);
  const vacation = useBudgetStore((s) => s.vacation);
  const projector = useBudgetStore((s) => s.projector);
  const setProjector = useBudgetStore((s) => s.setProjector);

  const monthlyContribution = Math.max(0, monthlyLeftover(income, categories, vacation));
  const yearsId = useId();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-bg-base px-4 py-3">
        <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
          Monthly contribution
        </p>
        <p className="mt-1 font-display text-lg font-semibold text-text-primary">
          {monthlyContribution > 0
            ? `$${monthlyContribution.toLocaleString()}/mo`
            : '$0/mo'}
        </p>
        <p className="mt-0.5 text-xs text-text-secondary">
          From monthly leftover, clamped to $0 when spending exceeds income.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <NumberInput
          label="Current balance"
          value={projector.currentBalance}
          onChange={(value) => setProjector({ currentBalance: value })}
          prefix="$"
          placeholder="0"
        />
        <NumberInput
          label="Average yearly return"
          value={projector.annualReturn}
          onChange={(value) => setProjector({ annualReturn: value })}
          step={0.1}
          suffix="%"
          placeholder="6"
        />
        <NumberInput
          label="Average inflation"
          value={projector.annualInflation}
          onChange={(value) => setProjector({ annualInflation: value })}
          step={0.1}
          suffix="%"
          placeholder="2.5"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor={yearsId} className="text-sm font-medium text-text-secondary">
            Projection years
          </label>
          <span className="font-display text-lg font-semibold text-accent">
            {projector.years}
          </span>
        </div>
        <input
          id={yearsId}
          type="range"
          min={MIN_YEARS}
          max={MAX_YEARS}
          step={1}
          value={projector.years}
          onChange={(e) => setProjector({ years: Number(e.target.value) })}
          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-border accent-accent"
        />
        <div className="mt-1 flex justify-between text-xs text-text-secondary">
          <span>{MIN_YEARS} year</span>
          <span>{MAX_YEARS} years</span>
        </div>
      </div>
    </div>
  );
}
