import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useBudgetStore } from '@/store/useBudgetStore';
import { cumulativeMonthlySavings } from '@/lib/budget';

function formatCurrency(value: number): string {
  return `$${Math.round(value).toLocaleString()}`;
}

export function SavingsYearChart() {
  const income = useBudgetStore((s) => s.income);
  const categories = useBudgetStore((s) => s.categories);
  const vacation = useBudgetStore((s) => s.vacation);
  const data = cumulativeMonthlySavings(income, categories, vacation);

  const max = Math.max(...data.map((d) => d.cumulative), 0);
  const min = Math.min(...data.map((d) => d.cumulative), 0);
  const hasNegative = min < 0;
  const domainMax = Math.max(max * 1.1, 100);
  const domainMin = hasNegative ? min * 1.1 : 0;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-text-secondary">Cumulative savings this year</h3>
      <div
        className="h-64 w-full rounded-xl border border-border bg-bg-base p-2"
        role="img"
        aria-label="Cumulative savings across the 12 months of the year"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
            <defs>
              <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}k`}
              domain={[domainMin, domainMax]}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const point = payload[0].payload as { label: string; cumulative: number };
                return (
                  <div className="rounded-lg border border-border bg-bg-surface px-3 py-2 shadow-sm">
                    <p className="text-xs text-text-secondary">{point.label}</p>
                    <p className="font-display font-semibold text-text-primary">
                      {formatCurrency(point.cumulative)}
                    </p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="cumulative"
              stroke="var(--color-accent)"
              strokeWidth={2}
              fill="url(#savingsGradient)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
