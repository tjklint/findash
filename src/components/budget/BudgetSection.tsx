import { CategoryList } from './CategoryList';
import { IncomeInput } from './IncomeInput';
import { VacationInput } from './VacationInput';

export function BudgetSection() {
  return (
    <section className="rounded-2xl border border-border bg-bg-surface p-6 shadow-sm">
      <h2 className="font-display text-xl font-semibold">Monthly budget</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <IncomeInput />
        <VacationInput />
      </div>
      <div className="mt-6">
        <CategoryList />
      </div>
    </section>
  );
}
