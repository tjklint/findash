import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { project } from '../projection';

const dollars = fc.oneof(fc.constant(0), fc.double({ min: 0.01, max: 1_000_000, noNaN: true }));
const contribution = fc.oneof(fc.constant(0), fc.double({ min: 0.01, max: 100_000, noNaN: true }));
const positiveReturn = fc.double({ min: 0.001, max: 30, noNaN: true });
const nonNegativeReturn = fc.oneof(fc.constant(0), positiveReturn);
const annualInflation = fc.oneof(fc.constant(0), fc.double({ min: 0.001, max: 15, noNaN: true }));
const years = fc.integer({ min: 1, max: 40 });

function closeTo(actual: number, expected: number, relTolerance = 1e-9): void {
  const absoluteTolerance = Math.max(1e-9, Math.abs(expected) * relTolerance);
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(absoluteTolerance);
}

describe('projection math', () => {
  it('matches closed-form future value when the monthly rate is positive', () => {
    fc.assert(
      fc.property(dollars, contribution, positiveReturn, years, (start, c, ret, yrs) => {
        const monthlyRate = ret / 100 / 12;
        const n = yrs * 12;
        const final = project(start, c, ret, 0, yrs).pop()!;
        const expected =
          start * Math.pow(1 + monthlyRate, n) +
          c * ((Math.pow(1 + monthlyRate, n) - 1) / monthlyRate);
        closeTo(final.nominal, expected);
      }),
      { numRuns: 200 }
    );
  });

  it('matches linear accumulation when the annual return is zero', () => {
    fc.assert(
      fc.property(dollars, contribution, years, (start, c, yrs) => {
        const n = yrs * 12;
        const final = project(start, c, 0, 0, yrs).pop()!;
        closeTo(final.nominal, start + c * n);
      }),
      { numRuns: 200 }
    );
  });

  it('produces a non-decreasing nominal series with non-negative inputs', () => {
    fc.assert(
      fc.property(dollars, contribution, nonNegativeReturn, years, (start, c, ret, yrs) => {
        const points = project(start, c, ret, 0, yrs);
        for (let i = 1; i < points.length; i++) {
          expect(points[i].nominal).toBeGreaterThanOrEqual(points[i - 1].nominal);
        }
      }),
      { numRuns: 200 }
    );
  });

  it('never yields a lower final value with more years', () => {
    fc.assert(
      fc.property(dollars, contribution, nonNegativeReturn, years, (start, c, ret, yrs) => {
        const a = project(start, c, ret, 0, yrs).pop()!.nominal;
        const b = project(start, c, ret, 0, Math.min(yrs + 1, 40)).pop()!.nominal;
        expect(b).toBeGreaterThanOrEqual(a);
      }),
      { numRuns: 200 }
    );
  });

  it('reports total contributed as start + monthlyContribution × 12 × years', () => {
    fc.assert(
      fc.property(dollars, contribution, nonNegativeReturn, years, (start, c, ret, yrs) => {
        const final = project(start, c, ret, 0, yrs).pop()!;
        closeTo(final.contributed, start + c * 12 * yrs);
      }),
      { numRuns: 200 }
    );
  });

  it('clamps negative contributions to zero', () => {
    fc.assert(
      fc.property(
        dollars,
        fc.double({ min: -100_000, max: 0, noNaN: true }),
        nonNegativeReturn,
        years,
        (start, negativeC, ret, yrs) => {
          const negative = project(start, negativeC, ret, 0, yrs);
          const zero = project(start, 0, ret, 0, yrs);
          expect(negative).toHaveLength(zero.length);
          for (let i = 0; i < negative.length; i++) {
            closeTo(negative[i].nominal, zero[i].nominal);
            closeTo(negative[i].real, zero[i].real);
            closeTo(negative[i].contributed, zero[i].contributed);
          }
        }
      ),
      { numRuns: 200 }
    );
  });

  it('real value is never greater than nominal when inflation is non-negative', () => {
    fc.assert(
      fc.property(dollars, contribution, nonNegativeReturn, annualInflation, years, (start, c, ret, inf, yrs) => {
        const points = project(start, c, ret, inf, yrs);
        for (const point of points) {
          expect(point.real).toBeLessThanOrEqual(point.nominal);
        }
      }),
      { numRuns: 200 }
    );
  });

  it('real value equals nominal value when inflation is zero', () => {
    fc.assert(
      fc.property(dollars, contribution, nonNegativeReturn, years, (start, c, ret, yrs) => {
        const points = project(start, c, ret, 0, yrs);
        for (const point of points) {
          closeTo(point.real, point.nominal);
        }
      }),
      { numRuns: 200 }
    );
  });

  it('nominal value is invariant to the inflation input', () => {
    fc.assert(
      fc.property(
        dollars,
        contribution,
        nonNegativeReturn,
        annualInflation,
        annualInflation,
        years,
        (start, c, ret, inf1, inf2, yrs) => {
          const a = project(start, c, ret, inf1, yrs);
          const b = project(start, c, ret, inf2, yrs);
          expect(a).toHaveLength(b.length);
          for (let i = 0; i < a.length; i++) {
            closeTo(a[i].nominal, b[i].nominal);
            expect(a[i].year).toBe(b[i].year);
          }
        }
      ),
      { numRuns: 200 }
    );
  });

  it('regression: $2,000 start, $930/mo, 6%, 10 years', () => {
    const points = project(2_000, 930, 6, 2.5, 10);
    const final = points[points.length - 1];
    closeTo(final.nominal, 156_047, 1e-5);
    closeTo(final.real, 121_904, 1e-5);
  });
});
