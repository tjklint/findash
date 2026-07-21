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

export interface Profile {
  id: string;
  name: string;
  income: number;
  categories: Category[];
  vacation: number;
  projector: ProjectorSettings;
}

export interface BudgetState {
  profiles: Profile[];
  currentProfileId: string;
  getCurrentProfile: () => Profile;
  setCurrentProfile: (id: string) => void;
  addProfile: (name: string) => void;
  renameProfile: (id: string, name: string) => void;
  duplicateProfile: (id: string, name: string) => void;
  deleteProfile: (id: string) => void;
  importProfile: (json: string, name?: string) => void;
  exportProfile: (id: string) => string;
  combineProfiles: (jsonA: string, jsonB: string, name: string) => void;
  setIncome: (income: number) => void;
  setVacation: (vacation: number) => void;
  setCategoryAmount: (id: string, amount: number) => void;
  setCategoryName: (id: string, name: string) => void;
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  setProjector: (patch: Partial<ProjectorSettings>) => void;
  resetCurrentProfile: () => void;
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

export function createId(): string {
  return `id-${crypto.randomUUID()}`;
}

export function createCategory(name: string, amount = 0): Category {
  return {
    id: createId(),
    name,
    amount,
  };
}

export function createProfile(name: string, overrides: Partial<Profile> = {}): Profile {
  return {
    id: createId(),
    name,
    income: 0,
    categories: defaultCategories.map((cat) => ({ ...cat })),
    vacation: 0,
    projector: { ...defaultProjector },
    ...overrides,
  };
}

export function getCurrentProfile(state: Pick<BudgetState, 'profiles' | 'currentProfileId'>): Profile {
  return (
    state.profiles.find((p) => p.id === state.currentProfileId) ?? state.profiles[0]
  );
}

function updateCurrentProfile(
  state: Pick<BudgetState, 'profiles' | 'currentProfileId'>,
  updater: (profile: Profile) => Partial<Profile>
): Profile[] {
  const current = getCurrentProfile(state);
  return state.profiles.map((p) =>
    p.id === current.id ? { ...p, ...updater(p) } : p
  );
}

export const useBudgetStore = create<BudgetState>()(
  persist(
    (set, get) => {
      const initialProfile = createProfile('My budget');

      return {
        profiles: [initialProfile],
        currentProfileId: initialProfile.id,
        getCurrentProfile: () => getCurrentProfile(get()),
        setCurrentProfile: (id) => set({ currentProfileId: id }),
        addProfile: (name) =>
          set((state) => {
            const profile = createProfile(name);
            return {
              profiles: [...state.profiles, profile],
              currentProfileId: profile.id,
            };
          }),
        renameProfile: (id, name) =>
          set((state) => ({
            profiles: state.profiles.map((p) =>
              p.id === id ? { ...p, name } : p
            ),
          })),
        duplicateProfile: (id, name) =>
          set((state) => {
            const source = state.profiles.find((p) => p.id === id);
            if (!source) return state;
            const copy: Profile = {
              ...source,
              id: createId(),
              name,
              categories: source.categories.map((cat) => ({ ...cat, id: createId() })),
            };
            return {
              profiles: [...state.profiles, copy],
              currentProfileId: copy.id,
            };
          }),
        deleteProfile: (id) =>
          set((state) => {
            const remaining = state.profiles.filter((p) => p.id !== id);
            if (remaining.length === 0) {
              const fallback = createProfile('My budget');
              return { profiles: [fallback], currentProfileId: fallback.id };
            }
            const nextId =
              state.currentProfileId === id
                ? remaining[0].id
                : state.currentProfileId;
            return { profiles: remaining, currentProfileId: nextId };
          }),
        importProfile: (json, name) =>
          set((state) => {
            const parsed = JSON.parse(json) as Profile;
            const profile = createProfile(name ?? parsed.name ?? 'Imported budget', {
              income: parsed.income ?? 0,
              categories: parsed.categories?.map((cat) => ({
                ...cat,
                id: createId(),
              })) ?? defaultCategories.map((cat) => ({ ...cat })),
              vacation: parsed.vacation ?? 0,
              projector: { ...defaultProjector, ...parsed.projector },
            });
            return {
              profiles: [...state.profiles, profile],
              currentProfileId: profile.id,
            };
          }),
        exportProfile: (id) => {
          const profile = get().profiles.find((p) => p.id === id);
          if (!profile) throw new Error('Profile not found');
          return JSON.stringify(profile, null, 2);
        },
        combineProfiles: (jsonA, jsonB, name) =>
          set((state) => {
            const a = JSON.parse(jsonA) as Profile;
            const b = JSON.parse(jsonB) as Profile;

            const mergedCategories = new Map<string, number>();
            const addCategories = (categories: Category[]) => {
              for (const cat of categories) {
                const key = cat.name.trim().toLowerCase();
                mergedCategories.set(key, (mergedCategories.get(key) ?? 0) + cat.amount);
              }
            };
            addCategories(a.categories ?? []);
            addCategories(b.categories ?? []);

            const categories = Array.from(mergedCategories.entries()).map(([name, amount]) =>
              createCategory(name, amount)
            );

            const profile = createProfile(name, {
              income: (a.income ?? 0) + (b.income ?? 0),
              categories,
              vacation: (a.vacation ?? 0) + (b.vacation ?? 0),
              projector: { ...defaultProjector, ...(a.projector ?? {}) },
            });

            return {
              profiles: [...state.profiles, profile],
              currentProfileId: profile.id,
            };
          }),
        setIncome: (income) =>
          set((state) => ({ profiles: updateCurrentProfile(state, () => ({ income })) })),
        setVacation: (vacation) =>
          set((state) => ({ profiles: updateCurrentProfile(state, () => ({ vacation })) })),
        setCategoryAmount: (id, amount) =>
          set((state) => ({
            profiles: updateCurrentProfile(state, (p) => ({
              categories: p.categories.map((cat) =>
                cat.id === id ? { ...cat, amount } : cat
              ),
            })),
          })),
        setCategoryName: (id, name) =>
          set((state) => ({
            profiles: updateCurrentProfile(state, (p) => ({
              categories: p.categories.map((cat) =>
                cat.id === id ? { ...cat, name } : cat
              ),
            })),
          })),
        addCategory: (name) =>
          set((state) => ({
            profiles: updateCurrentProfile(state, (p) => ({
              categories: [...p.categories, createCategory(name)],
            })),
          })),
        deleteCategory: (id) =>
          set((state) => ({
            profiles: updateCurrentProfile(state, (p) => ({
              categories: p.categories.filter((cat) => cat.id !== id),
            })),
          })),
        setProjector: (patch) =>
          set((state) => ({
            profiles: updateCurrentProfile(state, (p) => ({
              projector: { ...p.projector, ...patch },
            })),
          })),
        resetCurrentProfile: () =>
          set((state) => {
            const current = getCurrentProfile(state);
            return {
              profiles: state.profiles.map((p) =>
                p.id === current.id
                  ? createProfile(p.name, {
                      id: p.id,
                    })
                  : p
              ),
            };
          }),
      };
    },
    {
      name: 'findash-v1',
      version: 2,
      migrate: (persistedState, version) => {
        if (version === 1) {
          const old = persistedState as Omit<
            BudgetState,
            | 'profiles'
            | 'currentProfileId'
            | 'getCurrentProfile'
            | 'setCurrentProfile'
            | 'addProfile'
            | 'renameProfile'
            | 'duplicateProfile'
            | 'deleteProfile'
            | 'importProfile'
            | 'exportProfile'
            | 'combineProfiles'
            | 'resetCurrentProfile'
          > & {
            income: number;
            categories: Category[];
            vacation: number;
            projector: ProjectorSettings;
          };
          const profile = createProfile('My budget', {
            income: old.income,
            categories: old.categories,
            vacation: old.vacation,
            projector: old.projector,
          });
          return {
            profiles: [profile],
            currentProfileId: profile.id,
          };
        }
        return persistedState as Pick<BudgetState, 'profiles' | 'currentProfileId'>;
      },
    }
  )
);
