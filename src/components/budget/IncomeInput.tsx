import { NumberInput } from '../ui/NumberInput';
import { useBudgetStore } from '@/store/useBudgetStore';

export function IncomeInput() {
  const income = useBudgetStore((s) => s.income);
  const setIncome = useBudgetStore((s) => s.setIncome);

  return (
    <NumberInput
      label="Monthly income"
      value={income}
      onChange={setIncome}
      prefix="$"
      placeholder="0"
    />
  );
}
