export interface ProjectionPoint {
  year: number;
  nominal: number;
  real: number;
  contributed: number;
}

export function project(
  startingBalance: number,
  monthlyContribution: number,
  annualReturnPercent: number,
  annualInflationPercent: number,
  years: number
): ProjectionPoint[] {
  const annualReturn = annualReturnPercent / 100;
  const annualInflation = annualInflationPercent / 100;
  const monthlyRate = annualReturn / 12;
  const months = years * 12;
  const contribution = Math.max(0, monthlyContribution);

  const points: ProjectionPoint[] = [
    {
      year: 0,
      nominal: startingBalance,
      real: startingBalance,
      contributed: startingBalance,
    },
  ];

  let balance = startingBalance;
  let contributed = startingBalance;

  for (let month = 1; month <= months; month++) {
    balance = balance * (1 + monthlyRate) + contribution;
    contributed += contribution;

    if (month % 12 === 0) {
      const year = month / 12;
      const real = balance / Math.pow(1 + annualInflation, year);
      points.push({ year, nominal: balance, real, contributed });
    }
  }

  return points;
}

export function finalProjection(projection: ProjectionPoint[]): ProjectionPoint | undefined {
  return projection[projection.length - 1];
}
