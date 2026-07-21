import { type ReactNode } from 'react';

interface SummaryCardProps {
  label: string;
  value: ReactNode;
  tone?: 'neutral' | 'positive' | 'negative' | 'accent';
}

const toneClasses = {
  neutral: 'text-text-primary',
  positive: 'text-success',
  negative: 'text-danger',
  accent: 'text-accent',
};

export function SummaryCard({ label, value, tone = 'neutral' }: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-border bg-bg-base p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
        {label}
      </p>
      <p className={`mt-1 font-display text-2xl font-semibold tracking-tight ${toneClasses[tone]}`}>
        {value}
      </p>
    </div>
  );
}
