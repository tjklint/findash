import { type ReactNode } from 'react';

interface SummaryCardProps {
  label: string;
  value: ReactNode;
  tone?: 'neutral' | 'positive' | 'negative' | 'accent';
  highlight?: boolean;
}

const toneClasses = {
  neutral: 'text-text-primary',
  positive: 'text-success',
  negative: 'text-danger',
  accent: 'text-accent',
};

export function SummaryCard({ label, value, tone = 'neutral', highlight = false }: SummaryCardProps) {
  return (
    <div className={`rounded-xl border border-border bg-bg-base p-4 ${highlight ? 'border-accent/30 bg-accent-soft' : ''}`}>
      <p className={`font-medium uppercase tracking-wide text-text-secondary ${highlight ? 'text-sm' : 'text-xs'}`}>
        {label}
      </p>
      <p className={`mt-1 break-words font-display font-semibold tracking-tight ${toneClasses[tone]} ${highlight ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>
        {value}
      </p>
    </div>
  );
}
