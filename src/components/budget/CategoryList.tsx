import { useId, useState } from 'react';
import { useBudgetStore } from '@/store/useBudgetStore';
import { NumberInput } from '../ui/NumberInput';

export function CategoryList() {
  const categories = useBudgetStore((s) => s.getCurrentProfile().categories);
  const setCategoryName = useBudgetStore((s) => s.setCategoryName);
  const setCategoryAmount = useBudgetStore((s) => s.setCategoryAmount);
  const addCategory = useBudgetStore((s) => s.addCategory);
  const deleteCategory = useBudgetStore((s) => s.deleteCategory);
  const [newName, setNewName] = useState('');
  const newId = useId();

  const total = categories.reduce((sum, cat) => sum + cat.amount, 0);

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (trimmed === '') return;
    addCategory(trimmed);
    setNewName('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleAdd();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-text-secondary">Expense categories</h3>
        <span className="text-sm text-text-secondary">Total: ${total.toLocaleString()}</span>
      </div>

      <div className="space-y-2">
        {categories.map((cat) => (
          <div key={cat.id} className="flex items-center gap-2">
            <input
              type="text"
              value={cat.name}
              onChange={(e) => setCategoryName(cat.id, e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-border bg-bg-base px-3 py-2 text-sm text-text-primary transition-colors hover:border-text-secondary/30 focus:border-accent focus:outline-none"
              aria-label={`Category name for ${cat.name}`}
            />
            <div className="w-28 shrink-0 sm:w-36">
              <NumberInput
                label=""
                value={cat.amount}
                onChange={(amount) => setCategoryAmount(cat.id, amount)}
                prefix="$"
                placeholder="0"
              />
            </div>
            <button
              type="button"
              onClick={() => deleteCategory(cat.id)}
              className="shrink-0 rounded-lg p-2 text-text-secondary transition-colors hover:bg-danger/10 hover:text-danger"
              aria-label={`Delete ${cat.name}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <label htmlFor={newId} className="sr-only">
          New category name
        </label>
        <input
          id={newId}
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="New category"
          className="min-w-0 flex-1 rounded-lg border border-border bg-bg-base px-3 py-2 text-sm text-text-primary transition-colors placeholder:text-text-secondary/50 hover:border-text-secondary/30 focus:border-accent focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={newName.trim() === ''}
          className="shrink-0 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </div>
  );
}
