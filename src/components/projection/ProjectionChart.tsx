import {
  Area,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useBudgetStore } from '@/store/useBudgetStore';
import { monthlyLeftover } from '@/lib/budget';
import { project } from '@/lib/projection';

interface ChartPoint {
  year: number;
  nominal: number;
  real: number;
  contributed: number;
  gap: number;
}

function formatCurrency(value: number): string {
  return `$${Math.round(value).toLocaleString()}`;
}

export function ProjectionChart() {
  const income = useBudgetStore((s) => s.income);
  const categories = useBudgetStore((s) => s.categories);
  const vacation = useBudgetStore((s) => s.vacation);
  const projector = useBudgetStore((s) => s.projector);

  const contribution = Math.max(0, monthlyLeftover(income, categories, vacation));
  const raw = project(
    projector.currentBalance,
    contribution,
    projector.annualReturn,
    projector.annualInflation,
    projector.years
  );

  const data: ChartPoint[] = raw.map((point) => ({
    ...point,
    gap: Math.max(0, point.nominal - point.real),
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-text-secondary">Growth projection</h3>
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <span className="inline-block h-2 w-4 rounded-sm bg-inflation/40" />
          Inflation gap
        </div>
      </div>

      <div
        className="h-80 w-full rounded-xl border border-border bg-bg-base p-2"
        role="img"
        aria-label="Line chart comparing nominal value, today's-dollar value, and total contributions over the projection years, with the inflation gap shaded between nominal and real value"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
            <defs>
              <linearGradient id="inflationGap" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-inflation)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-inflation)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="year"
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border)' }}
              tickLine={false}
              label={{
                value: 'Years',
                position: 'insideBottom',
                offset: -4,
                fill: 'var(--color-text-secondary)',
                fontSize: 12,
              }}
            />
            <YAxis
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}k`}
              width={60}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || payload.length === 0) return null;
                const values = payload[0].payload as ChartPoint;
                return (
                  <div className="rounded-lg border border-border bg-bg-surface px-3 py-2 shadow-sm">
                    <p className="mb-1 text-xs font-medium text-text-secondary">Year {label}</p>
                    <div className="space-y-1">
                      <p className="text-sm text-text-primary">
                        <span className="inline-block h-2 w-2 rounded-full bg-accent" />{' '}
                        Nominal: {formatCurrency(values.nominal)}
                      </p>
                      <p className="text-sm text-text-primary">
                        <span className="inline-block h-2 w-2 rounded-full bg-success" />{' '}
                        Today's dollars: {formatCurrency(values.real)}
                      </p>
                      <p className="text-sm text-text-primary">
                        <span className="inline-block h-2 w-2 rounded-full bg-text-secondary" />{' '}
                        Contributed: {formatCurrency(values.contributed)}
                      </p>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="real"
              stackId="gap"
              stroke="none"
              fill="transparent"
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="gap"
              stackId="gap"
              stroke="none"
              fill="url(#inflationGap)"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="contributed"
              stroke="var(--color-text-secondary)"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="real"
              stroke="var(--color-success)"
              strokeWidth={2}
              strokeDasharray="8 3 2 3"
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="nominal"
              stroke="var(--color-accent)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-6 bg-accent" />
          Nominal value
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-6 border-t-2 border-dashed border-success" />
          Today's dollars
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-6 border-t-2 border-dotted border-text-secondary" />
          Total contributions
        </span>
      </div>
    </div>
  );
}
