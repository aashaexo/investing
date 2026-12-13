"use client";

import { useState } from "react";
import type { LessonMeta } from "../data/lessons";
import {
  calculateEmi,
  calculateFreedomPlan,
  calculateSipSeries,
  formatCompact,
  formatMoney,
  inflatedCost,
  realPurchasingPower,
  type UserNumbers,
} from "../lib/finance";

interface LessonStageProps {
  lesson: LessonMeta;
  numbers: UserNumbers;
  isCompleted: boolean;
  onComplete: () => void;
  onUpdateNumbers: (patch: Partial<UserNumbers>) => void;
}

export function LessonStage({
  lesson,
  numbers,
  isCompleted,
  onComplete,
  onUpdateNumbers,
}: LessonStageProps) {
  const [selectedQuiz, setSelectedQuiz] = useState<Record<string, number>>({});

  const [needsPct, setNeedsPct] = useState(50);
  const [wantsPct, setWantsPct] = useState(25);
  const [delayYears, setDelayYears] = useState(false);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const [equityPct, setEquityPct] = useState(70);
  const [debtPct, setDebtPct] = useState(20);
  const [loanAmount, setLoanAmount] = useState(600000);
  const [loanRate, setLoanRate] = useState(11);
  const [loanMonths, setLoanMonths] = useState(48);
  const [inflationYears, setInflationYears] = useState(20);

  const investPct = Math.max(0, 100 - needsPct - wantsPct);
  const goldPct = Math.max(0, 100 - equityPct - debtPct);

  const pickedOption = selectedQuiz[lesson.id];

  function handleQuizPick(index: number) {
    setSelectedQuiz((prev) => ({ ...prev, [lesson.id]: index }));
    if (index === lesson.quiz.correctIndex) {
      onComplete();
    }
  }

  return (
    <>
      <div className="sim-surface">
        {/* Plain-English 1-line summary at top of every lesson */}
        <p
          style={{
            margin: 0,
            padding: "8px 11px",
            background: "#f9f1da",
            borderLeft: "3px solid #e6b344",
            borderRadius: "0 5px 5px 0",
            fontSize: 12.5,
            lineHeight: 1.4,
            color: "var(--ink)",
          }}
        >
          {lesson.plainSummary}
        </p>

        {lesson.id === "cashflow" && (
          <CashflowSimulator
            numbers={numbers}
            needsPct={needsPct}
            wantsPct={wantsPct}
            investPct={investPct}
            onNeedsChange={(v) => {
              const clamped = Math.min(v, 95 - wantsPct);
              setNeedsPct(clamped);
            }}
            onWantsChange={(v) => {
              const clamped = Math.min(v, 95 - needsPct);
              setWantsPct(clamped);
            }}
            onApplySplit={() => {
              const newSpend = Math.round(numbers.monthlyIncome * ((needsPct + wantsPct) / 100));
              onUpdateNumbers({ monthlySpend: newSpend });
            }}
          />
        )}

        {lesson.id === "emergency" && <EmergencySimulator numbers={numbers} />}

        {lesson.id === "inflation" && (
          <InflationSimulator
            numbers={numbers}
            years={inflationYears}
            onYearsChange={setInflationYears}
          />
        )}

        {lesson.id === "compounding" && (
          <CompoundingSimulator
            numbers={numbers}
            delayYears={delayYears}
            onToggleDelay={() => setDelayYears((d) => !d)}
            hoveredYear={hoveredYear}
            onHoverYear={setHoveredYear}
          />
        )}

        {lesson.id === "allocation" && (
          <AllocationSimulator
            numbers={numbers}
            equityPct={equityPct}
            debtPct={debtPct}
            goldPct={goldPct}
            onEquityChange={(v) => {
              const clamped = Math.min(v, 100 - debtPct);
              setEquityPct(clamped);
            }}
            onDebtChange={(v) => {
              const clamped = Math.min(v, 100 - equityPct);
              setDebtPct(clamped);
            }}
          />
        )}

        {lesson.id === "debt" && (
          <DebtSimulator
            numbers={numbers}
            loanAmount={loanAmount}
            loanRate={loanRate}
            loanMonths={loanMonths}
            onLoanAmountChange={setLoanAmount}
            onLoanRateChange={setLoanRate}
            onLoanMonthsChange={setLoanMonths}
          />
        )}

        {lesson.id === "freedom" && <FreedomSimulator numbers={numbers} />}
      </div>

      {/* Interactive Quick Check */}
      <div className="quick-check">
        <div className="quick-check-head">
          <span className="quick-check-label">Quick check</span>
          {isCompleted && (
            <span
              data-tone="ready"
              style={{ fontSize: 11, fontWeight: 700, color: "var(--tone-text)" }}
            >
              Done
            </span>
          )}
        </div>
        <p className="quick-check-q">{lesson.quiz.question}</p>
        <div className="quick-check-options">
          {lesson.quiz.options.map((opt, idx) => {
            let state: "correct" | "wrong" | undefined;
            if (pickedOption !== undefined) {
              if (idx === lesson.quiz.correctIndex) state = "correct";
              else if (idx === pickedOption) state = "wrong";
            }
            return (
              <button
                key={opt}
                type="button"
                className="quiz-option"
                data-state={state}
                onClick={() => handleQuizPick(idx)}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {pickedOption !== undefined && (
          <p className="quiz-feedback">{lesson.quiz.explanation}</p>
        )}
      </div>
    </>
  );
}

/* ---------------- 01: SALARY SPLIT ---------------- */
function CashflowSimulator({
  numbers,
  needsPct,
  wantsPct,
  investPct,
  onNeedsChange,
  onWantsChange,
  onApplySplit,
}: {
  numbers: UserNumbers;
  needsPct: number;
  wantsPct: number;
  investPct: number;
  onNeedsChange: (v: number) => void;
  onWantsChange: (v: number) => void;
  onApplySplit: () => void;
}) {
  const needsAmt = (numbers.monthlyIncome * needsPct) / 100;
  const wantsAmt = (numbers.monthlyIncome * wantsPct) / 100;
  const investAmt = (numbers.monthlyIncome * investPct) / 100;
  const tenYearSip = calculateSipSeries(investAmt, 0, numbers.annualReturn, 10)[9]?.total ?? 0;

  return (
    <>
      <div className="sim-top">
        <h3>Try splitting your monthly income</h3>
        <span className="tabular">{formatMoney(numbers.monthlyIncome, numbers.currency)} / month</span>
      </div>

      <div
        style={{
          display: "flex",
          height: 34,
          borderRadius: 6,
          overflow: "hidden",
          border: "1px solid #454a36",
        }}
      >
        <div
          style={{
            width: `${needsPct}%`,
            background: "#dc8a6d",
            display: "grid",
            placeItems: "center",
            fontSize: 11,
            fontWeight: 700,
            transition: "width 160ms var(--ease-out)",
          }}
        >
          {needsPct >= 14 ? `Bills ${needsPct}%` : ""}
        </div>
        <div
          style={{
            width: `${wantsPct}%`,
            background: "#e6b344",
            display: "grid",
            placeItems: "center",
            fontSize: 11,
            fontWeight: 700,
            transition: "width 160ms var(--ease-out)",
          }}
        >
          {wantsPct >= 14 ? `Fun ${wantsPct}%` : ""}
        </div>
        <div
          style={{
            width: `${investPct}%`,
            background: "#85a477",
            display: "grid",
            placeItems: "center",
            fontSize: 11,
            fontWeight: 700,
            transition: "width 160ms var(--ease-out)",
          }}
        >
          {investPct >= 14 ? `Save ${investPct}%` : ""}
        </div>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            <span>Must-pay bills (rent, food, travel)</span>
            <span className="tabular">
              {needsPct}% · {formatMoney(needsAmt, numbers.currency)}
            </span>
          </div>
          <input
            type="range"
            className="atlas-slider"
            min={20}
            max={85}
            value={needsPct}
            onChange={(e) => onNeedsChange(Number(e.target.value))}
          />
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            <span>Fun &amp; lifestyle (eating out, shopping)</span>
            <span className="tabular">
              {wantsPct}% · {formatMoney(wantsAmt, numbers.currency)}
            </span>
          </div>
          <input
            type="range"
            className="atlas-slider"
            min={0}
            max={65}
            value={wantsPct}
            onChange={(e) => onWantsChange(Number(e.target.value))}
          />
        </div>
      </div>

      <div
        style={{
          marginTop: "auto",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          background: "#f4f8eb",
          border: "1px solid #789077",
          borderRadius: 6,
          padding: "10px 12px",
        }}
      >
        <div>
          <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>
            Left to invest every month ({investPct}%)
          </div>
          <div className="tabular" style={{ font: "700 22px/1.15 var(--display)", color: "#2d5232" }}>
            {formatMoney(investAmt, numbers.currency)} / month
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)" }}>
            Can grow to <strong className="tabular">{formatCompact(tenYearSip, numbers.currency)}</strong> in 10 years
          </div>
        </div>
        <button type="button" className="secondary-cta" onClick={onApplySplit}>
          Use this split
        </button>
      </div>
    </>
  );
}

/* ---------------- 02: EMERGENCY CASH ---------------- */
function EmergencySimulator({ numbers }: { numbers: UserNumbers }) {
  const spend = Math.max(1, numbers.monthlySpend);
  const runwayMonths = numbers.currentSavings / spend;
  const target6 = spend * 6;
  const gap = Math.max(0, target6 - numbers.currentSavings);
  const surplus = Math.max(1, numbers.monthlyIncome - numbers.monthlySpend);
  const monthsToFill = gap > 0 ? Math.ceil(gap / surplus) : 0;

  return (
    <>
      <div className="sim-top">
        <h3>How many months your savings can pay your bills</h3>
        <span className="tabular">Goal: 6 months ({formatCompact(target6, numbers.currency)})</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 5 }}>
        {Array.from({ length: 12 }).map((_, idx) => {
          const monthNum = idx + 1;
          const filled = runwayMonths >= monthNum;
          const partial = !filled && runwayMonths > idx;
          const isTarget = monthNum <= 6;
          return (
            <div
              key={monthNum}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: 54,
                  borderRadius: 4,
                  border: isTarget ? "1.5px solid #454a36" : "1px dashed #b9ae8d",
                  background: filled
                    ? monthNum <= 6
                      ? "#85a477"
                      : "#71acaa"
                    : partial
                    ? "#f8ce55"
                    : "#f4edd9",
                  transition: "background-color 180ms var(--ease-out)",
                }}
              />
              <span style={{ font: "500 10px var(--mono)", color: "var(--muted)" }}>
                M{monthNum}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ background: "#fff9e9", border: "1px solid var(--line)", borderRadius: 6, padding: "9px 11px" }}>
          <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>Keep 2 months in your bank</div>
          <div className="tabular" style={{ font: "700 18px/1.2 var(--display)", marginTop: 2 }}>
            {formatMoney(spend * 2, numbers.currency)}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Ready right away via UPI or ATM</div>
        </div>
        <div style={{ background: "#fff9e9", border: "1px solid var(--line)", borderRadius: 6, padding: "9px 11px" }}>
          <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>Keep 4 months in a liquid fund</div>
          <div className="tabular" style={{ font: "700 18px/1.2 var(--display)", marginTop: 2 }}>
            {formatMoney(spend * 4, numbers.currency)}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Safe, earns ~6.5%, back in 1 day</div>
        </div>
      </div>

      <div
        style={{
          marginTop: "auto",
          background: gap === 0 ? "#e0e9c9" : "#f9e4c2",
          border: `1px solid ${gap === 0 ? "#789077" : "#9a795d"}`,
          borderRadius: 6,
          padding: "9px 12px",
          fontSize: 12.5,
          fontWeight: 600,
        }}
      >
        {gap === 0
          ? `You are covered for ${runwayMonths.toFixed(1)} months. Your safety net is ready, so you can invest new savings.`
          : `Save ${formatMoney(gap, numbers.currency)} more to reach 6 months. At your current pace, that takes ${monthsToFill} months.`}
      </div>
    </>
  );
}

/* ---------------- 03: RISING PRICES ---------------- */
function InflationSimulator({
  numbers,
  years,
  onYearsChange,
}: {
  numbers: UserNumbers;
  years: number;
  onYearsChange: (v: number) => void;
}) {
  const baseAmt = Math.max(numbers.currentSavings, 100000);
  const cashReal = realPurchasingPower(baseAmt, 3, numbers.inflation, years);
  const fdReal = realPurchasingPower(baseAmt, 7, numbers.inflation, years);
  const indexReal = realPurchasingPower(baseAmt, numbers.annualReturn, numbers.inflation, years);
  const maxVal = Math.max(baseAmt, indexReal, 1);

  const futureSpend = inflatedCost(numbers.monthlySpend, numbers.inflation, years);

  const rows = [
    { label: "Normal bank account (3%/yr)", value: cashReal, color: "#dc8a6d" },
    { label: "Bank FD (7%/yr)", value: fdReal, color: "#e6b344" },
    { label: `Index fund (${numbers.annualReturn}%/yr)`, value: indexReal, color: "#85a477" },
  ];

  return (
    <>
      <div className="sim-top">
        <h3>What {formatCompact(baseAmt, numbers.currency)} can actually buy in {years} years</h3>
        <span className="tabular">{numbers.inflation}% yearly price rise</span>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
          <span>Years from now</span>
          <span className="tabular">{years} years</span>
        </div>
        <input
          type="range"
          className="atlas-slider"
          min={5}
          max={35}
          value={years}
          onChange={(e) => onYearsChange(Number(e.target.value))}
        />
      </div>

      <div style={{ display: "grid", gap: 9 }}>
        {rows.map((row) => {
          const pct = Math.max(8, Math.min(100, (row.value / maxVal) * 100));
          const ratio = ((row.value / baseAmt) * 100).toFixed(0);
          return (
            <div key={row.label}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                <span>{row.label}</span>
                <span className="tabular">
                  Buys {formatCompact(row.value, numbers.currency)} worth ({ratio}%)
                </span>
              </div>
              <div style={{ height: 20, background: "#efe7d1", borderRadius: 4, overflow: "hidden", border: "1px solid #c9c0a4" }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: row.color,
                    transition: "width 200ms var(--ease-out)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: "auto",
          background: "#fff9e9",
          border: "1px solid var(--line)",
          borderRadius: 6,
          padding: "9px 12px",
          fontSize: 12,
        }}
      >
        Your <strong className="tabular">{formatMoney(numbers.monthlySpend, numbers.currency)}/month</strong>{" "}
        bills today will cost{" "}
        <strong className="tabular" style={{ color: "var(--terracotta)" }}>
          {formatMoney(futureSpend, numbers.currency)}/month
        </strong>{" "}
        in {years} years.
      </div>
    </>
  );
}

/* ---------------- 04: MONTHLY SIP ---------------- */
function CompoundingSimulator({
  numbers,
  delayYears,
  onToggleDelay,
  hoveredYear,
  onHoverYear,
}: {
  numbers: UserNumbers;
  delayYears: boolean;
  onToggleDelay: () => void;
  hoveredYear: number | null;
  onHoverYear: (y: number | null) => void;
}) {
  const years = Math.max(5, Math.min(35, numbers.goalAge - numbers.age));
  const monthlySip = Math.max(1000, numbers.monthlyIncome - numbers.monthlySpend);
  const fullSeries = calculateSipSeries(monthlySip, numbers.currentSavings, numbers.annualReturn, years);
  const delayedYears = Math.max(1, years - 5);
  const delayedSeries = calculateSipSeries(monthlySip, numbers.currentSavings, numbers.annualReturn, delayedYears);

  const activeSeries = delayYears ? delayedSeries : fullSeries;
  const maxTotal = fullSeries[fullSeries.length - 1]?.total || 1;
  const inspected =
    hoveredYear !== null
      ? activeSeries[Math.min(hoveredYear, activeSeries.length - 1)]
      : activeSeries[activeSeries.length - 1];

  const finalNow = fullSeries[fullSeries.length - 1]?.total ?? 0;
  const finalDelayed = delayedSeries[delayedSeries.length - 1]?.total ?? 0;
  const costOfWaiting = Math.max(0, finalNow - finalDelayed);

  const step = Math.max(1, Math.ceil(activeSeries.length / 14));
  const bars = activeSeries.filter((_, i) => i % step === 0 || i === activeSeries.length - 1);

  return (
    <>
      <div className="sim-top">
        <h3>Your money over {years} years (hover any bar)</h3>
        <button
          type="button"
          className="secondary-cta"
          style={{ minHeight: 30, padding: "4px 9px", fontSize: 11, background: delayYears ? "var(--yellow)" : "#fff9e9" }}
          onClick={onToggleDelay}
        >
          {delayYears ? "Showing: Wait 5 years" : "What if I wait 5 years?"}
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${bars.length}, 1fr)`,
          gap: 5,
          alignItems: "end",
          height: 138,
          paddingTop: 8,
          borderBottom: "1px solid var(--line)",
        }}
      >
        {bars.map((row) => {
          const totalH = Math.max(6, (row.total / maxTotal) * 116);
          const investedH = Math.max(3, (row.invested / maxTotal) * 116);
          const gainH = Math.max(0, totalH - investedH);
          const isActive = inspected?.year === row.year;
          return (
            <button
              key={row.year}
              type="button"
              onMouseEnter={() => onHoverYear(row.year - 1)}
              onFocus={() => onHoverYear(row.year - 1)}
              onMouseLeave={() => onHoverYear(null)}
              style={{
                border: 0,
                background: "transparent",
                padding: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                height: "100%",
              }}
              aria-label={`Year ${row.year}: ${formatCompact(row.total, numbers.currency)}`}
            >
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  borderRadius: "3px 3px 0 0",
                  overflow: "hidden",
                  outline: isActive ? "1.5px solid #272b21" : "none",
                }}
              >
                <div style={{ height: gainH, background: "#85a477", transition: "height 200ms var(--ease-out)" }} />
                <div style={{ height: investedH, background: "#e6b344", transition: "height 200ms var(--ease-out)" }} />
              </div>
              <span style={{ font: "500 9.5px var(--mono)", color: "var(--muted)", marginTop: 4 }}>
                Y{row.year}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ fontSize: 12 }}>
        <span style={{ color: "var(--muted)" }}>After {inspected?.year} years: </span>
        <strong className="tabular">{formatCompact(inspected?.total ?? 0, numbers.currency)}</strong>
        <span style={{ color: "var(--muted)" }} className="tabular">
          {" "}
          (You put in {formatCompact(inspected?.invested ?? 0, numbers.currency)} · Profit{" "}
          {formatCompact(inspected?.gain ?? 0, numbers.currency)})
        </span>
      </div>

      <div
        style={{
          marginTop: "auto",
          background: delayYears ? "#f8ddd4" : "#e0e9c9",
          border: `1px solid ${delayYears ? "#a14b38" : "#789077"}`,
          borderRadius: 6,
          padding: "9px 12px",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        Waiting 5 years to start this {formatMoney(monthlySip, numbers.currency)}/month SIP costs you{" "}
        <strong className="tabular">{formatCompact(costOfWaiting, numbers.currency)}</strong> in missed growth.
      </div>
    </>
  );
}

/* ---------------- 05: WHERE TO INVEST ---------------- */
function AllocationSimulator({
  numbers,
  equityPct,
  debtPct,
  goldPct,
  onEquityChange,
  onDebtChange,
}: {
  numbers: UserNumbers;
  equityPct: number;
  debtPct: number;
  goldPct: number;
  onEquityChange: (v: number) => void;
  onDebtChange: (v: number) => void;
}) {
  const blendedReturn = (equityPct * 12.5 + debtPct * 7 + goldPct * 9) / 100;
  const maxDrop = Math.round((equityPct * 35 + debtPct * 2 + goldPct * 12) / 100);
  const surplus = Math.max(1000, numbers.monthlyIncome - numbers.monthlySpend);
  const fifteenYr = calculateSipSeries(surplus, numbers.currentSavings, blendedReturn, 15)[14]?.total ?? 0;

  return (
    <>
      <div className="sim-top">
        <h3>Try mixing safe and growth investments</h3>
        <span className="tabular">About {blendedReturn.toFixed(1)}% / year</span>
      </div>

      <div
        style={{
          display: "flex",
          height: 28,
          borderRadius: 5,
          overflow: "hidden",
          border: "1px solid #454a36",
        }}
      >
        <div style={{ width: `${equityPct}%`, background: "#85a477", transition: "width 160ms var(--ease-out)" }} />
        <div style={{ width: `${debtPct}%`, background: "#71acaa", transition: "width 160ms var(--ease-out)" }} />
        <div style={{ width: `${goldPct}%`, background: "#e6b344", transition: "width 160ms var(--ease-out)" }} />
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            <span>Stock Index Funds (long-term growth)</span>
            <span className="tabular">{equityPct}%</span>
          </div>
          <input
            type="range"
            className="atlas-slider"
            min={0}
            max={100}
            value={equityPct}
            onChange={(e) => onEquityChange(Number(e.target.value))}
          />
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            <span>Safe FDs &amp; Debt (steady, low risk)</span>
            <span className="tabular">{debtPct}%</span>
          </div>
          <input
            type="range"
            className="atlas-slider"
            min={0}
            max={100}
            value={debtPct}
            onChange={(e) => onDebtChange(Number(e.target.value))}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: "auto" }}>
        <div style={{ background: "#fff9e9", border: "1px solid var(--line)", borderRadius: 6, padding: "8px 10px" }}>
          <div style={{ fontSize: 10.5, color: "var(--muted)" }}>Gold share</div>
          <div className="tabular" style={{ font: "700 18px/1.15 var(--display)" }}>{goldPct}%</div>
        </div>
        <div style={{ background: "#fff9e9", border: "1px solid var(--line)", borderRadius: 6, padding: "8px 10px" }}>
          <div style={{ fontSize: 10.5, color: "var(--muted)" }}>Worst-year dip</div>
          <div className="tabular" style={{ font: "700 18px/1.15 var(--display)", color: "var(--terracotta)" }}>-{maxDrop}%</div>
        </div>
        <div style={{ background: "#e0e9c9", border: "1px solid #789077", borderRadius: 6, padding: "8px 10px" }}>
          <div style={{ fontSize: 10.5, color: "#4d6048" }}>Value in 15 years</div>
          <div className="tabular" style={{ font: "700 18px/1.15 var(--display)" }}>{formatCompact(fifteenYr, numbers.currency)}</div>
        </div>
      </div>
    </>
  );
}

/* ---------------- 06: LOANS & EMIS ---------------- */
function DebtSimulator({
  numbers,
  loanAmount,
  loanRate,
  loanMonths,
  onLoanAmountChange,
  onLoanRateChange,
  onLoanMonthsChange,
}: {
  numbers: UserNumbers;
  loanAmount: number;
  loanRate: number;
  loanMonths: number;
  onLoanAmountChange: (v: number) => void;
  onLoanRateChange: (v: number) => void;
  onLoanMonthsChange: (v: number) => void;
}) {
  const displayLoan = numbers.currency === "USD" ? Math.round(loanAmount / 50) : loanAmount;
  const { emi, totalPaid, totalInterest } = calculateEmi(displayLoan, loanRate, loanMonths);
  const sipSameEmi =
    calculateSipSeries(emi, 0, numbers.annualReturn, Math.max(1, Math.round(loanMonths / 12))).slice(-1)[0]?.total ?? 0;

  return (
    <>
      <div className="sim-top">
        <h3>Paying a loan EMI vs investing that same cash</h3>
        <span className="tabular">{loanMonths} months at {loanRate}%</span>
      </div>

      <div style={{ display: "grid", gap: 9 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            <span>Loan amount</span>
            <span className="tabular">{formatMoney(displayLoan, numbers.currency)}</span>
          </div>
          <input
            type="range"
            className="atlas-slider"
            min={100000}
            max={2500000}
            step={50000}
            value={loanAmount}
            onChange={(e) => onLoanAmountChange(Number(e.target.value))}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              <span>Interest rate</span>
              <span className="tabular">{loanRate}%</span>
            </div>
            <input
              type="range"
              className="atlas-slider"
              min={7}
              max={36}
              value={loanRate}
              onChange={(e) => onLoanRateChange(Number(e.target.value))}
            />
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              <span>Months to repay</span>
              <span className="tabular">{loanMonths} mo</span>
            </div>
            <input
              type="range"
              className="atlas-slider"
              min={12}
              max={84}
              step={12}
              value={loanMonths}
              onChange={(e) => onLoanMonthsChange(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: "auto" }}>
        <div style={{ background: "#f8ddd4", border: "1px solid #a14b38", borderRadius: 6, padding: "9px 11px" }}>
          <div style={{ fontSize: 11, color: "#753022", fontWeight: 600 }}>Your monthly EMI</div>
          <div className="tabular" style={{ font: "700 22px/1.15 var(--display)", color: "#863e30" }}>
            {formatMoney(emi, numbers.currency)}
          </div>
          <div style={{ fontSize: 11, color: "#753022", marginTop: 3 }}>
            Extra interest to bank: <strong className="tabular">{formatCompact(totalInterest, numbers.currency)}</strong> (Total {formatCompact(totalPaid, numbers.currency)})
          </div>
        </div>

        <div style={{ background: "#e0e9c9", border: "1px solid #789077", borderRadius: 6, padding: "9px 11px" }}>
          <div style={{ fontSize: 11, color: "#375837", fontWeight: 600 }}>If you invested that EMI</div>
          <div className="tabular" style={{ font: "700 22px/1.15 var(--display)", color: "#2d5232" }}>
            {formatCompact(sipSameEmi, numbers.currency)}
          </div>
          <div style={{ fontSize: 11, color: "#375837", marginTop: 3 }}>
            You would own this in {Math.round(loanMonths / 12)} years instead
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------------- 07: QUIT NUMBER ---------------- */
function FreedomSimulator({ numbers }: { numbers: UserNumbers }) {
  const plan = calculateFreedomPlan(numbers);
  const milestones = [
    { label: "Today", age: numbers.age, value: numbers.currentSavings },
    {
      label: "In 5 yrs",
      age: numbers.age + 5,
      value: calculateSipSeries(plan.monthlySurplus, numbers.currentSavings, numbers.annualReturn, 5)[4]?.total ?? 0,
    },
    {
      label: "In 15 yrs",
      age: numbers.age + 15,
      value: calculateSipSeries(plan.monthlySurplus, numbers.currentSavings, numbers.annualReturn, 15)[14]?.total ?? 0,
    },
    { label: `Age ${numbers.goalAge}`, age: numbers.goalAge, value: plan.projectedAtGoal },
  ];

  return (
    <>
      <div className="sim-top">
        <h3>Your path to living off investments</h3>
        <span className="tabular">Goal age: {numbers.goalAge} ({plan.yearsLeft} years left)</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ background: "#fff9e9", border: "1px solid var(--line)", borderRadius: 6, padding: "9px 11px" }}>
          <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>Amount needed at age {numbers.goalAge}</div>
          <div className="tabular" style={{ font: "700 23px/1.15 var(--display)", marginTop: 3 }}>
            {formatCompact(plan.targetFuture, numbers.currency)}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>
            In today&apos;s money: {formatCompact(plan.targetToday, numbers.currency)}
          </div>
        </div>

        <div style={{ background: "#e0e9c9", border: "1px solid #789077", borderRadius: 6, padding: "9px 11px" }}>
          <div style={{ fontSize: 11, color: "#375837", fontWeight: 600 }}>What you are on track to have</div>
          <div className="tabular" style={{ font: "700 23px/1.15 var(--display)", color: "#2d5232", marginTop: 3 }}>
            {formatCompact(plan.projectedAtGoal, numbers.currency)}
          </div>
          <div style={{ fontSize: 11, color: "#375837", marginTop: 3 }}>
            {plan.freedomAge
              ? `You can stop working around age ${plan.freedomAge}`
              : "Save a bit more each month or push goal age"}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 7, marginTop: "auto" }}>
        {milestones.map((m) => (
          <div
            key={m.label}
            style={{
              background: "#fffdf6",
              border: "1px solid var(--line)",
              borderRadius: 6,
              padding: "8px 9px",
            }}
          >
            <div style={{ font: "600 10px var(--mono)", color: "var(--muted)" }}>
              {m.label} · Age {m.age}
            </div>
            <div className="tabular" style={{ font: "700 15px/1.2 var(--display)", marginTop: 4 }}>
              {formatCompact(m.value, numbers.currency)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
