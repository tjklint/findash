import type { Category } from '@/store/useBudgetStore';

export function totalExpenses(categories: Category[]): number {
  return categories.reduce((sum, cat) => sum + cat.amount, 0);
}

export function monthlyLeftover(
  income: number,
  categories: Category[],
  vacation: number
): number {
  return income - totalExpenses(categories) - vacation;
}

export function savingsRate(
  income: number,
  categories: Category[],
  vacation: number
): number {
  if (income <= 0) return 0;
  const leftover = monthlyLeftover(income, categories, vacation);
  return (leftover + vacation) / income;
}

export function vacationFundByYearEnd(vacation: number): number {
  return vacation * 12;
}

export function totalSavedOverYear(
  income: number,
  categories: Category[],
  vacation: number
): number {
  const leftover = monthlyLeftover(income, categories, vacation);
  return (leftover + vacation) * 12;
}

export interface MonthlySavingsPoint {
  month: number;
  label: string;
  cumulative: number;
}

export function cumulativeMonthlySavings(
  income: number,
  categories: Category[],
  vacation: number
): MonthlySavingsPoint[] {
  const leftover = monthlyLeftover(income, categories, vacation);
  const monthlySaved = leftover + vacation;
  const points: MonthlySavingsPoint[] = [];
  let cumulative = 0;

  const monthLabels = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  for (let i = 0; i < 12; i++) {
    cumulative += monthlySaved;
    points.push({ month: i + 1, label: monthLabels[i], cumulative });
  }

  return points;
}
