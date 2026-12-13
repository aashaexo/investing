export type Currency = "INR" | "USD";
export type RiskStyle = "Safe" | "Balanced" | "Growth";

export interface UserNumbers {
  monthlyIncome: number;
  monthlySpend: number;
  currentSavings: number;
  age: number;
  goalAge: number;
  riskStyle: RiskStyle;
  annualReturn: number;
  inflation: number;
  currency: Currency;
}

export const DEFAULT_NUMBERS: UserNumbers = {
  monthlyIncome: 85000,
  monthlySpend: 48000,
  currentSavings: 350000,
  age: 26,
  goalAge: 50,
  riskStyle: "Balanced",
  annualReturn: 12,
  inflation: 6,
  currency: "INR",
};

export const RISK_RETURNS: Record<RiskStyle, number> = {
  Safe: 7.5,
  Balanced: 12,
  Growth: 14.5,
};

export function currencySymbol(currency: Currency): string {
  return currency === "INR" ? "₹" : "$";
}

export function formatMoney(amount: number, currency: Currency): string {
  const safe = Math.max(0, Math.round(amount));
  const sym = currencySymbol(currency);
  if (currency === "INR") {
    return `${sym}${safe.toLocaleString("en-IN")}`;
  }
  return `${sym}${safe.toLocaleString("en-US")}`;
}

export function formatCompact(amount: number, currency: Currency): string {
  const safe = Math.max(0, amount);
  const sym = currencySymbol(currency);
  if (currency === "INR") {
    if (safe >= 1e7) {
      return `${sym}${(safe / 1e7).toFixed(safe >= 1e8 ? 1 : 2)} cr`;
    }
    if (safe >= 1e5) {
      return `${sym}${(safe / 1e5).toFixed(safe >= 1e6 ? 1 : 2)} L`;
    }
    if (safe >= 1e3) {
      return `${sym}${(safe / 1e3).toFixed(1)}k`;
    }
    return `${sym}${Math.round(safe)}`;
  }
  if (safe >= 1e6) {
    return `${sym}${(safe / 1e6).toFixed(2)}M`;
  }
  if (safe >= 1e3) {
    return `${sym}${(safe / 1e3).toFixed(1)}k`;
  }
  return `${sym}${Math.round(safe)}`;
}

export function formatInputNumber(value: number, currency: Currency): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return currency === "INR"
    ? Math.round(value).toLocaleString("en-IN")
    : Math.round(value).toLocaleString("en-US");
}

export function parseNumericInput(raw: string, max: number): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(parsed, max);
}

/** Future value of a monthly SIP + starting lump sum after `years` */
export function calculateSipSeries(
  monthlySip: number,
  startingSavings: number,
  annualReturnPct: number,
  years: number
): Array<{ year: number; invested: number; total: number; gain: number }> {
  const safeYears = Math.max(1, Math.min(50, Math.round(years)));
  const r = annualReturnPct / 100 / 12;
  const rows: Array<{ year: number; invested: number; total: number; gain: number }> = [];

  for (let y = 1; y <= safeYears; y++) {
    const months = y * 12;
    const lumpFv = startingSavings * Math.pow(1 + r, months);
    const sipFv =
      r === 0
        ? monthlySip * months
        : monthlySip * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
    const total = lumpFv + sipFv;
    const invested = startingSavings + monthlySip * months;
    rows.push({
      year: y,
      invested,
      total,
      gain: Math.max(0, total - invested),
    });
  }
  return rows;
}

/** Real purchasing power of an amount after inflation */
export function realPurchasingPower(
  amount: number,
  annualReturnPct: number,
  inflationPct: number,
  years: number
): number {
  const nominal = amount * Math.pow(1 + annualReturnPct / 100, years);
  const priceLevel = Math.pow(1 + inflationPct / 100, years);
  return nominal / priceLevel;
}

/** Future monthly spend adjusted for inflation */
export function inflatedCost(
  monthlySpend: number,
  inflationPct: number,
  years: number
): number {
  return monthlySpend * Math.pow(1 + inflationPct / 100, years);
}

/** Monthly EMI formula */
export function calculateEmi(
  principal: number,
  annualRatePct: number,
  months: number
): { emi: number; totalPaid: number; totalInterest: number } {
  const r = annualRatePct / 100 / 12;
  const n = Math.max(1, months);
  const emi =
    r === 0
      ? principal / n
      : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPaid = emi * n;
  return {
    emi,
    totalPaid,
    totalInterest: Math.max(0, totalPaid - principal),
  };
}

/** 25x Freedom Number (today's money + inflation-adjusted at goal age) */
export function calculateFreedomPlan(numbers: UserNumbers) {
  const yearsLeft = Math.max(1, numbers.goalAge - numbers.age);
  const monthlySurplus = Math.max(0, numbers.monthlyIncome - numbers.monthlySpend);
  const annualSpendNow = numbers.monthlySpend * 12;
  const targetToday = annualSpendNow * 25;
  const targetFuture = targetToday * Math.pow(1 + numbers.inflation / 100, yearsLeft);

  const series = calculateSipSeries(
    monthlySurplus,
    numbers.currentSavings,
    numbers.annualReturn,
    yearsLeft
  );
  const projectedAtGoal = series[series.length - 1]?.total ?? numbers.currentSavings;
  const readinessPct =
    targetFuture > 0 ? Math.min(100, Math.round((projectedAtGoal / targetFuture) * 100)) : 0;

  // Estimate freedom age (up to age 85)
  let freedomAge: number | null = null;
  const longSeries = calculateSipSeries(
    monthlySurplus,
    numbers.currentSavings,
    numbers.annualReturn,
    Math.max(1, 85 - numbers.age)
  );
  for (const row of longSeries) {
    const neededThatYear = targetToday * Math.pow(1 + numbers.inflation / 100, row.year);
    if (row.total >= neededThatYear) {
      freedomAge = numbers.age + row.year;
      break;
    }
  }

  return {
    yearsLeft,
    monthlySurplus,
    targetToday,
    targetFuture,
    projectedAtGoal,
    readinessPct,
    freedomAge,
  };
}

/** Generate a real downloadable CSV pre-filled with the user's live numbers */
export function buildSampleTrackerCsv(numbers: UserNumbers): string {
  const surplus = Math.max(0, numbers.monthlyIncome - numbers.monthlySpend);
  const needs = Math.round(numbers.monthlyIncome * 0.5);
  const wants = Math.max(0, numbers.monthlySpend - needs);
  const months = [
    "Month 1",
    "Month 2",
    "Month 3",
    "Month 4",
    "Month 5",
    "Month 6",
    "Month 7",
    "Month 8",
    "Month 9",
    "Month 10",
    "Month 11",
    "Month 12",
  ];
  const r = numbers.annualReturn / 100 / 12;
  let runningCorpus = numbers.currentSavings;

  const lines = [
    "Month,Income,Needs,Wants,Monthly SIP,Projected Corpus",
  ];

  months.forEach((m) => {
    runningCorpus = (runningCorpus + surplus) * (1 + r);
    lines.push(
      `${m},${Math.round(numbers.monthlyIncome)},${needs},${wants},${Math.round(surplus)},${Math.round(runningCorpus)}`
    );
  });

  return lines.join("\n");
}
