import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Category {
  id: string;
  name: string;
  amount: number;
}

export interface ProjectorSettings {
  currentBalance: number;
  annualReturn: number;
  annualInflation: number;
  years: number;
}

export interface BudgetState {
  income: number;
  categories: Category[];
  vacation: number;
  projector: ProjectorSettings;
  setIncome: (income: number) => void;
  setVacation: (vacation: number) => void;
  setCategoryAmount: (id: string, amount: number) => void;
  setCategoryName: (id: string, name: string) => void;
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  setProjector: (patch: Partial<ProjectorSettings>) => void;
  reset: () => void;
}

export const defaultCategories: Category[] = [
  { id: 'cat-1', name: 'Rent / housing', amount: 0 },
  { id: 'cat-2', name: 'Groceries', amount: 0 },
  { id: 'cat-3', name: 'Bills & subscriptions', amount: 0 },
  { id: 'cat-4', name: 'Transport', amount: 0 },
  { id: 'cat-5', name: 'Fun / everything else', amount: 0 },
];

export const defaultProjector: ProjectorSettings = {
  currentBalance: 0,
  annualReturn: 6,
  annualInflation: 2.5,
  years: 10,
};

export const initialState: Omit<BudgetState, 'reset'> = {
  income: 0,
  categories: defaultCategories,
  vacation: 0,
  projector: defaultProjector,
};

export function createCategory(name: string, amount = 0): Category {
  return {
    id: `cat-${crypto.randomUUID()}`,
    name,
    amount,
  };
}

export const useBudgetStore = create<BudgetState>()(
  persist(
    (set) => ({
      ...initialState,
      setIncome: (income) => set({ income }),
      setVacation: (vacation) => set({ vacation }),
      setCategoryAmount: (id, amount) =>
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === id ? { ...cat, amount } : cat
          ),
        })),
      setCategoryName: (id, name) =>
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === id ? { ...cat, name } : cat
          ),
        })),
      addCategory: (name) =>
        set((state) => ({
          categories: [...state.categories, createCategory(name)],
        })),
      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((cat) => cat.id !== id),
        })),
      setProjector: (patch) =>
        set((state) => ({
          projector: { ...state.projector, ...patch },
        })),
      reset: () => set(initialState),
    }),
    {
      name: 'findash-v1',
      version: 1,
      migrate: (persistedState, version) => {
        if (version === 0) {
          // Future migrations go here.
          return persistedState as Omit<BudgetState, 'reset'>;
        }
        return persistedState as Omit<BudgetState, 'reset'>;
      },
    }
  )
);
