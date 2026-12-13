"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  RotateCcw,
  Search,
  Share2,
  X,
} from "lucide-react";
import { LESSONS, type LessonId } from "../data/lessons";
import {
  calculateEmi,
  calculateFreedomPlan,
  calculateSipSeries,
  currencySymbol,
  DEFAULT_NUMBERS,
  formatCompact,
  formatInputNumber,
  formatMoney,
  inflatedCost,
  parseNumericInput,
  realPurchasingPower,
  RISK_RETURNS,
  type Currency,
  type RiskStyle,
  type UserNumbers,
} from "../lib/finance";
import { BundleSection } from "./BundleSection";
import { BrandMark, LessonArt } from "./LessonArt";
import { LessonStage } from "./LessonStage";

type ModalKind = "how" | "checkout" | "sponsor" | null;

interface PlaybookStats {
  heroLabel: string;
  heroValue: string;
  heroUnit: string;
  heroSub: string;
  readinessLabel: string;
  readinessPct: number;
  readinessFoot: string;
  readoutA: { label: string; value: string };
  readoutB: { label: string; value: string };
  breakdownTitle: string;
  breakdownSegments: Array<{ label: string; value: string; pct: number; colorIdx: number }>;
}

function getTone(pct: number): "building" | "close" | "ready" {
  if (pct >= 100) return "ready";
  if (pct >= 50) return "close";
  return "building";
}

function computePlaybookStats(lessonId: LessonId, n: UserNumbers): PlaybookStats {
  const surplus = Math.max(0, n.monthlyIncome - n.monthlySpend);
  const savingsRate = n.monthlyIncome > 0 ? (surplus / n.monthlyIncome) * 100 : 0;
  const yearsLeft = Math.max(1, n.goalAge - n.age);
  const freedom = calculateFreedomPlan(n);

  switch (lessonId) {
    case "cashflow": {
      const needs = Math.round(n.monthlySpend * 0.65);
      const wants = Math.max(0, n.monthlySpend - needs);
      const needsPct = n.monthlyIncome > 0 ? Math.round((needs / n.monthlyIncome) * 100) : 0;
      const wantsPct = n.monthlyIncome > 0 ? Math.round((wants / n.monthlyIncome) * 100) : 0;
      const invPct = Math.max(0, 100 - needsPct - wantsPct);
      const targetPct = Math.min(100, Math.round((savingsRate / 25) * 100));
      return {
        heroLabel: "Money you can invest",
        heroValue: formatCompact(surplus * 12, n.currency),
        heroUnit: "/ year",
        heroSub: `You save ${savingsRate.toFixed(0)}% of your monthly income`,
        readinessLabel: "Progress toward 25% savings goal",
        readinessPct: targetPct,
        readinessFoot: `${formatMoney(surplus, n.currency)} left over every month.`,
        readoutA: { label: "Saved each month", value: formatMoney(surplus, n.currency) },
        readoutB: { label: "Savings rate", value: `${savingsRate.toFixed(0)}%` },
        breakdownTitle: "Where your salary goes",
        breakdownSegments: [
          { label: "Must-pay bills", value: formatMoney(needs, n.currency), pct: needsPct, colorIdx: 0 },
          { label: "Fun & lifestyle", value: formatMoney(wants, n.currency), pct: wantsPct, colorIdx: 1 },
          { label: "Saved to invest", value: formatMoney(surplus, n.currency), pct: invPct, colorIdx: 3 },
        ],
      };
    }
    case "emergency": {
      const runway = n.monthlySpend > 0 ? n.currentSavings / n.monthlySpend : 0;
      const target6 = n.monthlySpend * 6;
      const pct = Math.min(100, Math.round((runway / 6) * 100));
      return {
        heroLabel: "Your savings can cover",
        heroValue: runway.toFixed(1),
        heroUnit: "months",
        heroSub: "If your paycheck stopped today",
        readinessLabel: "6-month backup cash goal",
        readinessPct: pct,
        readinessFoot: `You need ${formatCompact(target6, n.currency)} to cover 6 full months.`,
        readoutA: { label: "Months covered", value: `${runway.toFixed(1)} mo` },
        readoutB: { label: "6-month goal", value: formatCompact(target6, n.currency) },
        breakdownTitle: "Where to keep backup cash",
        breakdownSegments: [
          { label: "Bank account (2 mo)", value: formatMoney(n.monthlySpend * 2, n.currency), pct: 33, colorIdx: 2 },
          { label: "Liquid fund (4 mo)", value: formatMoney(n.monthlySpend * 4, n.currency), pct: 67, colorIdx: 3 },
        ],
      };
    }
    case "inflation": {
      const futureSpend = inflatedCost(n.monthlySpend, n.inflation, 20);
      const cashReal = realPurchasingPower(100000, 3, n.inflation, 20);
      const indexReal = realPurchasingPower(100000, n.annualReturn, n.inflation, 20);
      const doubleYrs = n.inflation > 0 ? Math.round(72 / n.inflation) : 0;
      const beatPct = Math.min(100, Math.round((n.annualReturn / Math.max(1, n.inflation * 2)) * 100));
      return {
        heroLabel: "Prices double every",
        heroValue: `${doubleYrs}`,
        heroUnit: "years",
        heroSub: `When prices rise ${n.inflation}% each year`,
        readinessLabel: "Beating rising prices",
        readinessPct: beatPct,
        readinessFoot: `Today's ${formatMoney(n.monthlySpend, n.currency)} bills become ${formatMoney(futureSpend, n.currency)} in 20 years.`,
        readoutA: { label: "Bills in 20 yrs", value: formatMoney(futureSpend, n.currency) },
        readoutB: { label: "Growth above inflation", value: `+${(n.annualReturn - n.inflation).toFixed(1)}%` },
        breakdownTitle: "What 100k buys after 20 years",
        breakdownSegments: [
          { label: "Bank (3%)", value: formatCompact(cashReal, n.currency), pct: 20, colorIdx: 0 },
          { label: "FD (7%)", value: formatCompact(realPurchasingPower(100000, 7, n.inflation, 20), n.currency), pct: 30, colorIdx: 1 },
          { label: `Index (${n.annualReturn}%)`, value: formatCompact(indexReal, n.currency), pct: 50, colorIdx: 3 },
        ],
      };
    }
    case "compounding": {
      const series = calculateSipSeries(surplus, n.currentSavings, n.annualReturn, yearsLeft);
      const last = series[series.length - 1] ?? { invested: n.currentSavings, total: n.currentSavings, gain: 0 };
      const gainShare = last.total > 0 ? Math.round((last.gain / last.total) * 100) : 0;
      return {
        heroLabel: `Estimated money at age ${n.goalAge}`,
        heroValue: formatCompact(last.total, n.currency),
        heroUnit: "",
        heroSub: `Investing ${formatMoney(surplus, n.currency)}/month for ${yearsLeft} years`,
        readinessLabel: "Portion made from profits",
        readinessPct: gainShare,
        readinessFoot: `${gainShare}% of your final money comes from investment growth.`,
        readoutA: { label: `Total at age ${n.goalAge}`, value: formatCompact(last.total, n.currency) },
        readoutB: { label: "Total profit", value: formatCompact(last.gain, n.currency) },
        breakdownTitle: "What you put in vs profit",
        breakdownSegments: [
          { label: "Money you put in", value: formatCompact(last.invested, n.currency), pct: 100 - gainShare, colorIdx: 1 },
          { label: "Profit earned", value: formatCompact(last.gain, n.currency), pct: gainShare, colorIdx: 3 },
        ],
      };
    }
    case "allocation": {
      const eq = n.riskStyle === "Growth" ? 80 : n.riskStyle === "Balanced" ? 65 : 35;
      const dt = n.riskStyle === "Growth" ? 10 : n.riskStyle === "Balanced" ? 25 : 55;
      const gd = 10;
      const pct = Math.min(100, Math.round((n.annualReturn / 14) * 100));
      return {
        heroLabel: "Expected yearly growth",
        heroValue: `${n.annualReturn}%`,
        heroUnit: "/ year",
        heroSub: `${n.riskStyle} mix of index funds, FDs, and gold`,
        readinessLabel: "Growth speed",
        readinessPct: pct,
        readinessFoot: "Check your mix once a year and bring it back to target.",
        readoutA: { label: "Plan style", value: n.riskStyle },
        readoutB: { label: "Yearly growth", value: `${n.annualReturn}%` },
        breakdownTitle: `Simple ${n.riskStyle.toLowerCase()} starter mix`,
        breakdownSegments: [
          { label: "Stock index funds", value: `${eq}%`, pct: eq, colorIdx: 3 },
          { label: "Safe FDs & debt", value: `${dt}%`, pct: dt, colorIdx: 2 },
          { label: "Gold", value: `${gd}%`, pct: gd, colorIdx: 1 },
        ],
      };
    }
    case "debt": {
      const sampleLoan = n.currency === "USD" ? 12000 : 600000;
      const { emi, totalInterest } = calculateEmi(sampleLoan, 11, 48);
      const emiShare = n.monthlyIncome > 0 ? Math.round((emi / n.monthlyIncome) * 100) : 0;
      const health = Math.max(0, Math.min(100, 100 - emiShare * 2));
      return {
        heroLabel: "Max safe monthly EMIs",
        heroValue: formatMoney(n.monthlyIncome * 0.25, n.currency),
        heroUnit: "/ month",
        heroSub: "Keep all loan payments under 25% of income",
        readinessLabel: "Room in your budget",
        readinessPct: health,
        readinessFoot: `A 4-year ${formatCompact(sampleLoan, n.currency)} loan at 11% adds ${formatCompact(totalInterest, n.currency)} in bank interest.`,
        readoutA: { label: "Safe EMI limit", value: formatMoney(n.monthlyIncome * 0.25, n.currency) },
        readoutB: { label: "Credit card interest", value: "36%/yr" },
        breakdownTitle: "Which loans to pay off first",
        breakdownSegments: [
          { label: "Credit cards (36%)", value: "Pay 1st", pct: 45, colorIdx: 0 },
          { label: "Personal loans (14%)", value: "Pay 2nd", pct: 35, colorIdx: 1 },
          { label: "Home loan (8.5%)", value: "Invest alongside", pct: 20, colorIdx: 3 },
        ],
      };
    }
    case "freedom": {
      return {
        heroLabel: "On track for goal",
        heroValue: `${freedom.readinessPct}%`,
        heroUnit: `by age ${n.goalAge}`,
        heroSub: freedom.freedomAge
          ? `You could stop working around age ${freedom.freedomAge}`
          : "Try saving a bit more or setting a later goal age",
        readinessLabel: "Progress to your quit number",
        readinessPct: freedom.readinessPct,
        readinessFoot: `Goal is ${formatCompact(freedom.targetFuture, n.currency)} by age ${n.goalAge}.`,
        readoutA: { label: "Quit target", value: formatCompact(freedom.targetFuture, n.currency) },
        readoutB: { label: "On track for", value: formatCompact(freedom.projectedAtGoal, n.currency) },
        breakdownTitle: "How you reach it",
        breakdownSegments: [
          { label: "Saved already", value: formatCompact(n.currentSavings, n.currency), pct: 15, colorIdx: 2 },
          { label: "Future SIP + profit", value: formatCompact(Math.max(0, freedom.projectedAtGoal - n.currentSavings), n.currency), pct: 60, colorIdx: 3 },
          { label: "Still needed", value: formatCompact(Math.max(0, freedom.targetFuture - freedom.projectedAtGoal), n.currency), pct: 25, colorIdx: 0 },
        ],
      };
    }
  }
}

export function CourseAtlas() {
  const [numbers, setNumbers] = useState<UserNumbers>(DEFAULT_NUMBERS);
  const [activeId, setActiveId] = useState<LessonId>("cashflow");
  const [completed, setCompleted] = useState<Record<LessonId, boolean>>({
    cashflow: false,
    emergency: false,
    inflation: false,
    compounding: false,
    allocation: false,
    debt: false,
    freedom: false,
  });
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [modal, setModal] = useState<ModalKind>(null);
  const [copied, setCopied] = useState(false);
  const [checkoutSubmitted, setCheckoutSubmitted] = useState(false);

  const popoverRef = useRef<HTMLDivElement>(null);

  const activeIndex = LESSONS.findIndex((l) => l.id === activeId);
  const activeLesson = LESSONS[activeIndex] ?? LESSONS[0];
  const completedCount = Object.values(completed).filter(Boolean).length;
  const stats = computePlaybookStats(activeId, numbers);
  const readinessTone = getTone(stats.readinessPct);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPopoverOpen(false);
        setModal(null);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    }
    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function updateNumbers(patch: Partial<UserNumbers>) {
    setNumbers((prev) => ({ ...prev, ...patch }));
  }

  function handleRiskChange(style: RiskStyle) {
    setNumbers((prev) => ({
      ...prev,
      riskStyle: style,
      annualReturn: RISK_RETURNS[style],
    }));
  }

  function handleCurrencyChange(currency: Currency) {
    if (currency === numbers.currency) return;
    if (currency === "USD") {
      setNumbers((prev) => ({
        ...prev,
        currency: "USD",
        monthlyIncome: 5200,
        monthlySpend: 3100,
        currentSavings: 18000,
        inflation: 3,
        annualReturn: 9.5,
      }));
    } else {
      setNumbers(DEFAULT_NUMBERS);
    }
  }

  function markLessonDone(id: LessonId) {
    setCompleted((prev) => ({ ...prev, [id]: true }));
  }

  function goNextLesson() {
    markLessonDone(activeId);
    const next = LESSONS[(activeIndex + 1) % LESSONS.length];
    setActiveId(next.id);
  }

  function handleShareSnapshot() {
    const text = `Money & Investing From Scratch | ${activeLesson.title}: ${stats.heroLabel} ${stats.heroValue} ${stats.heroUnit}`.trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const sym = currencySymbol(numbers.currency);

  return (
    <>
      <header className="site-top">
        <div className="site-inner top-inner">
          <a href="#top" className="brand" id="top">
            <BrandMark />
            <span>money from scratch</span>
          </a>

          <div className="top-actions">
            <button type="button" className="method-button" onClick={() => setModal("how")}>
              How it works
            </button>
            <a href="#bundle" className="bundle-pill">
              $9 Tracker Bundle
            </a>
          </div>
        </div>
      </header>

      <main className="site-inner">
        <section className="intro" aria-labelledby="site-title">
          <h1 id="site-title">money &amp; investing from scratch</h1>
          <p>if nobody taught you how money actually works, thank me later.</p>
        </section>

        <div className="atlas-grid">
          {/* LEFT COLUMN: YOUR NUMBERS */}
          <section className="scenario-panel" aria-labelledby="numbers-title">
            <div className="panel-heading">
              <div>
                <h2 id="numbers-title">Your numbers</h2>
                <p>Type yours to update every lesson.</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Reset example inputs"
                title="Reset example inputs"
                onClick={() => setNumbers(DEFAULT_NUMBERS)}
              >
                <RotateCcw size={15} />
              </button>
            </div>

            <label className="field">
              <span>Monthly income (after tax)</span>
              <span className="field-control">
                <span className="prefix" aria-hidden="true">{sym}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatInputNumber(numbers.monthlyIncome, numbers.currency)}
                  onChange={(e) =>
                    updateNumbers({
                      monthlyIncome: parseNumericInput(e.target.value, 100000000),
                    })
                  }
                />
              </span>
            </label>

            <div className="input-pair">
              <label className="field">
                <span>Your age</span>
                <span className="field-control">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={numbers.age || ""}
                    onChange={(e) =>
                      updateNumbers({
                        age: Math.max(16, Math.min(80, parseNumericInput(e.target.value, 80))),
                      })
                    }
                  />
                </span>
              </label>

              <label className="field">
                <span>Monthly spend</span>
                <span className="field-control">
                  <span className="prefix" aria-hidden="true">{sym}</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatInputNumber(numbers.monthlySpend, numbers.currency)}
                    onChange={(e) =>
                      updateNumbers({
                        monthlySpend: parseNumericInput(e.target.value, 100000000),
                      })
                    }
                  />
                </span>
              </label>
            </div>

            <label className="field">
              <span>Money saved so far</span>
              <span className="field-control">
                <span className="prefix" aria-hidden="true">{sym}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatInputNumber(numbers.currentSavings, numbers.currency)}
                  onChange={(e) =>
                    updateNumbers({
                      currentSavings: parseNumericInput(e.target.value, 10000000000),
                    })
                  }
                />
              </span>
            </label>

            <fieldset className="field">
              <legend>Investing style</legend>
              <div className="segmented-control" role="group" aria-label="Investing style">
                {(["Safe", "Balanced", "Growth"] as RiskStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    aria-pressed={numbers.riskStyle === style}
                    onClick={() => handleRiskChange(style)}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </fieldset>

            <p className="field-help">
              Assumes about {RISK_RETURNS[numbers.riskStyle]}% yearly growth.
            </p>

            <details className="assumptions">
              <summary>
                More settings
                <ChevronDown size={15} className="details-chevron" />
              </summary>
              <div className="advanced-fields">
                <div className="input-pair">
                  <label className="field">
                    <span>Yearly return</span>
                    <span className="field-control">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={numbers.annualReturn}
                        onChange={(e) =>
                          updateNumbers({
                            annualReturn: parseNumericInput(e.target.value, 30),
                          })
                        }
                      />
                      <span className="suffix">%</span>
                    </span>
                  </label>
                  <label className="field">
                    <span>Price rise</span>
                    <span className="field-control">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={numbers.inflation}
                        onChange={(e) =>
                          updateNumbers({
                            inflation: parseNumericInput(e.target.value, 20),
                          })
                        }
                      />
                      <span className="suffix">%</span>
                    </span>
                  </label>
                </div>

                <div className="input-pair">
                  <label className="field">
                    <span>Goal age</span>
                    <span className="field-control">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={numbers.goalAge}
                        onChange={(e) =>
                          updateNumbers({
                            goalAge: Math.max(
                              numbers.age + 1,
                              Math.min(90, parseNumericInput(e.target.value, 90))
                            ),
                          })
                        }
                      />
                    </span>
                  </label>
                  <label className="field">
                    <span>Currency</span>
                    <span className="field-control">
                      <select
                        value={numbers.currency}
                        onChange={(e) => handleCurrencyChange(e.target.value as Currency)}
                      >
                        <option value="INR">₹ INR</option>
                        <option value="USD">$ USD</option>
                      </select>
                    </span>
                  </label>
                </div>
              </div>
            </details>

            <div className="funded-ticket">
              <b>
                {completedCount}/{LESSONS.length}
              </b>
              <span>
                lessons done
                <small>All math uses your numbers</small>
              </span>
            </div>
          </section>

          {/* CENTER COLUMN: INTERACTIVE COURSE STAGE */}
          <section className="stage-frame" aria-label="Interactive course workspace">
            <header className="stage-header">
              <div className="stage-heading">
                <h2>Lessons</h2>
                <span>7 short interactive steps</span>
              </div>

              <div className="stage-find-wrap" ref={popoverRef}>
                <button
                  type="button"
                  className="stage-find-button"
                  aria-expanded={popoverOpen}
                  onClick={() => setPopoverOpen((v) => !v)}
                >
                  <Search size={14} />
                  Pick a lesson
                </button>

                {popoverOpen && (
                  <div className="lesson-popover" role="dialog" aria-label="All lessons">
                    <ul className="lesson-popover-list">
                      {LESSONS.map((l) => {
                        const tone = completed[l.id]
                          ? "ready"
                          : l.id === activeId
                          ? "close"
                          : "building";
                        return (
                          <li key={l.id}>
                            <button
                              type="button"
                              className="lesson-popover-item"
                              aria-current={l.id === activeId ? "true" : undefined}
                              onClick={() => {
                                setActiveId(l.id);
                                setPopoverOpen(false);
                              }}
                            >
                              <span className="tone-swatch" data-tone={tone} />
                              <span className="lesson-popover-num">{l.num}</span>
                              <span>
                                {l.title}
                                <small>{l.tagline}</small>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </header>

            <div className="stage-canvas">
              <div className="lesson-tabs" role="tablist" aria-label="Course lessons">
                {LESSONS.map((l) => {
                  const tone = completed[l.id]
                    ? "ready"
                    : l.id === activeId
                    ? "close"
                    : "building";
                  return (
                    <button
                      key={l.id}
                      type="button"
                      role="tab"
                      className="lesson-tab"
                      aria-selected={l.id === activeId}
                      onClick={() => setActiveId(l.id)}
                    >
                      <span className="tone-swatch" data-tone={tone} />
                      <code>{l.num}</code>
                      <span>{l.shortTitle}</span>
                    </button>
                  );
                })}
              </div>

              <LessonStage
                lesson={activeLesson}
                numbers={numbers}
                isCompleted={completed[activeId]}
                onComplete={() => markLessonDone(activeId)}
                onUpdateNumbers={updateNumbers}
              />
            </div>

            <div className="stage-notes">
              <ul className="stage-legend" aria-label="Lesson status legend">
                <li>
                  <span className="tone-swatch" data-tone="building" />
                  To do
                </li>
                <li>
                  <span className="tone-swatch" data-tone="close" />
                  Reading now
                </li>
                <li>
                  <span className="tone-swatch" data-tone="ready" />
                  Done
                </li>
              </ul>
              <span>Free · No login needed</span>
            </div>

            <div className="stage-readout">
              <div className="stage-current" data-tone={completed[activeId] ? "ready" : "close"}>
                <span className="tone-swatch" data-tone={completed[activeId] ? "ready" : "close"} />
                <div>
                  <strong>{activeLesson.shortTitle}</strong>
                  <small>
                    Step {activeLesson.num} · {completed[activeId] ? "Done" : "In progress"}
                  </small>
                </div>
              </div>

              <dl className="stage-figures">
                <div className="figure-highlight">
                  <dt>{stats.readoutA.label}</dt>
                  <dd>{stats.readoutA.value}</dd>
                </div>
                <div>
                  <dt>{stats.readoutB.label}</dt>
                  <dd>{stats.readoutB.value}</dd>
                </div>
              </dl>

              <button type="button" className="next-lesson-btn" onClick={goNextLesson}>
                {activeIndex === LESSONS.length - 1 ? "Start over" : "Next lesson"}
                <ArrowRight size={14} />
              </button>
            </div>
          </section>

          {/* RIGHT COLUMN: LIVE PLAYBOOK CARD */}
          <article className="playbook-card" aria-labelledby="playbook-title">
            <header className="playbook-masthead">
              <span className="playbook-eyebrow">
                Step {activeLesson.num} of 0{LESSONS.length}
              </span>
              <h2 id="playbook-title">{activeLesson.title}</h2>
              <LessonArt id={activeLesson.id} />
            </header>

            <div className="playbook-pad">
              <div className="hero-metric" aria-live="polite">
                <span>{stats.heroLabel}</span>
                <strong>
                  {stats.heroValue}{" "}
                  {stats.heroUnit && <small>{stats.heroUnit}</small>}
                </strong>
                <p>{stats.heroSub}</p>
              </div>

              <div className="readiness-block" data-tone={readinessTone}>
                <div className="readiness-row">
                  <span>{stats.readinessLabel}</span>
                  <b>{stats.readinessPct}%</b>
                </div>
                <div className="meter-track" role="progressbar" aria-valuenow={stats.readinessPct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="meter-fill" style={{ width: `${stats.readinessPct}%` }} />
                </div>
                <p className="small-print">{stats.readinessFoot}</p>
              </div>

              <button
                type="button"
                className="primary-cta"
                onClick={completed[activeId] ? goNextLesson : () => markLessonDone(activeId)}
              >
                {completed[activeId] ? (
                  <>
                    Go to next lesson
                    <ArrowRight size={15} />
                  </>
                ) : (
                  <>
                    <Check size={15} />
                    Mark step done
                  </>
                )}
              </button>

              <button
                type="button"
                className="secondary-cta"
                style={{ width: "100%", marginTop: 8 }}
                onClick={handleShareSnapshot}
              >
                <Share2 size={14} />
                {copied ? "Copied!" : "Copy my result"}
              </button>
            </div>

            <section className="playbook-section">
              <h3>{stats.breakdownTitle}</h3>

              <div className="cost-strip" aria-hidden="true">
                {stats.breakdownSegments.map((seg) => (
                  <div
                    key={seg.label}
                    className={`cost-color-${seg.colorIdx}`}
                    style={{ width: `${Math.max(4, seg.pct)}%` }}
                  />
                ))}
              </div>

              <dl className="detail-list">
                {stats.breakdownSegments.map((seg) => (
                  <div key={seg.label}>
                    <dt>
                      <i className={`cost-color-${seg.colorIdx}`} />
                      {seg.label}
                    </dt>
                    <dd>{seg.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="playbook-section">
              <h3>3 rules to remember</h3>
              <ul className="rule-list">
                {activeLesson.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>

              <details className="source-details">
                <summary>
                  How this math works
                  <ChevronDown size={14} className="details-chevron" />
                </summary>
                <p className="small-print" style={{ paddingBottom: 6 }}>
                  {activeLesson.formulaNote}
                </p>
              </details>
            </section>
          </article>

          {/* BOTTOM WIDE CARD: $9 BUNDLE + SPONSORS */}
          <BundleSection
            numbers={numbers}
            onOpenCheckout={() => {
              setCheckoutSubmitted(false);
              setModal("checkout");
            }}
            onOpenSponsorModal={() => setModal("sponsor")}
          />
        </div>

        <footer className="site-footer">
          <p>For learning only. Real returns change over time.</p>
          <div className="footer-links">
            <button type="button" onClick={() => setModal("how")}>
              How it works
            </button>
            <button type="button" onClick={() => setModal("sponsor")}>
              Sponsor this course
            </button>
          </div>
        </footer>
      </main>

      {/* PAPER MODALS */}
      {modal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setModal(null)}
        >
          <div className="paper-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modal === "how" && "How this course works"}
                {modal === "checkout" && "Budget & SIP Tracker Bundle"}
                {modal === "sponsor" && "Sponsor Money From Scratch"}
              </h2>
              <button
                type="button"
                className="icon-button"
                aria-label="Close modal"
                onClick={() => setModal(null)}
              >
                <X size={16} />
              </button>
            </div>

            {modal === "how" && (
              <div style={{ display: "grid", gap: 10, fontSize: 13 }}>
                <p style={{ margin: 0 }}>
                  Put in your monthly income, spend, and savings on the left. Every lesson updates to show your own numbers.
                </p>
                <p style={{ margin: 0 }}>
                  Go through all 7 steps from splitting your salary to finding when you can stop working. Everything runs locally in your browser.
                </p>
                <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>
                  Default is Indian Rupees (₹). You can switch to US Dollars ($) inside More settings.
                </p>
              </div>
            )}

            {modal === "checkout" && (
              <div style={{ display: "grid", gap: 12, fontSize: 13 }}>
                <p style={{ margin: 0 }}>
                  Get all 3 ready-to-use templates for <strong>$9 once</strong>: Monthly Budget Sheet, SIP Growth Planner, and Net Worth Tracker (Google Sheets, Excel, and Notion).
                </p>

                {checkoutSubmitted ? (
                  <div
                    style={{
                      background: "var(--sage-bg)",
                      border: "1px solid var(--sage-border)",
                      borderRadius: 6,
                      padding: "11px 13px",
                      fontWeight: 650,
                    }}
                  >
                    Checkout ready. Link your Stripe or Gumroad payment URL here when you launch.
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setCheckoutSubmitted(true);
                    }}
                    style={{ display: "grid", gap: 10 }}
                  >
                    <label className="field" style={{ margin: 0 }}>
                      <span>Email for your download link</span>
                      <span className="field-control">
                        <input type="email" required placeholder="you@example.com" />
                      </span>
                    </label>
                    <button type="submit" className="primary-cta" style={{ marginTop: 2 }}>
                      Continue to $9 checkout
                    </button>
                  </form>
                )}
              </div>
            )}

            {modal === "sponsor" && (
              <div style={{ display: "grid", gap: 10, fontSize: 13 }}>
                <p style={{ margin: 0 }}>
                  Put your fintech product in front of first-time investors learning how budgets, SIPs, and index funds work.
                </p>
                <dl className="detail-list">
                  <div>
                    <dt>Partner spots</dt>
                    <dd>3 max</dd>
                  </div>
                  <div>
                    <dt>Where you appear</dt>
                    <dd>Course homepage + tracker bundle</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className="primary-cta"
                  onClick={() => setModal(null)}
                >
                  Got it
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
