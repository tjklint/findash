import { useId } from 'react';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number | string;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  invalid?: boolean;
  invalidMessage?: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  placeholder,
  prefix,
  suffix,
  invalid,
  invalidMessage,
}: NumberInputProps) {
  const id = useId();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    if (raw === '' || raw === '-') {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) {
      onChange(0);
      return;
    }
    let clamped = parsed;
    if (clamped < min) clamped = min;
    if (max !== undefined && clamped > max) clamped = max;
    onChange(clamped);
  };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <div className={`relative ${label ? 'mt-1' : ''}`}>
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={step}
          value={value === 0 ? '' : value}
          placeholder={placeholder}
          onChange={handleChange}
          aria-invalid={invalid}
          aria-describedby={invalid && invalidMessage ? `${id}-error` : undefined}
          className={`w-full rounded-lg border bg-bg-base px-3 py-2 text-text-primary transition-colors placeholder:text-text-secondary/50 focus:border-accent focus:outline-none ${
            prefix ? 'pl-7' : ''
          } ${suffix ? 'pr-10' : ''} ${
            invalid
              ? 'border-danger/50 focus:border-danger'
              : 'border-border hover:border-text-secondary/30'
          }`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary">
            {suffix}
          </span>
        )}
      </div>
      {invalid && invalidMessage && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {invalidMessage}
        </p>
      )}
    </div>
  );
}
