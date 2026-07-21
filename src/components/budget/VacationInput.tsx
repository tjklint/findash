import { NumberInput } from '../ui/NumberInput';
import { useBudgetStore } from '@/store/useBudgetStore';

export function VacationInput() {
  const vacation = useBudgetStore((s) => s.getCurrentProfile().vacation);
  const setVacation = useBudgetStore((s) => s.setVacation);

  return (
    <NumberInput
      label="Vacation savings"
      value={vacation}
      onChange={setVacation}
      prefix="$"
      placeholder="0"
    />
  );
}
