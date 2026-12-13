"use client";

import { Check, Download, FileSpreadsheet, Layers, TrendingUp } from "lucide-react";
import {
  buildSampleTrackerCsv,
  calculateSipSeries,
  formatCompact,
  formatMoney,
  type UserNumbers,
} from "../lib/finance";

interface BundleSectionProps {
  numbers: UserNumbers;
  onOpenCheckout: () => void;
  onOpenSponsorModal: () => void;
}

const MONTH_LABELS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const SPONSORS = [
  {
    name: "ZeroFee Index",
    tag: "Direct Mutual Funds",
    copy: "Zero-commission Nifty 50 and global index SIPs with auto step-up.",
  },
  {
    name: "Vault Liquid",
    tag: "Emergency Cash",
    copy: "Park your 6-month safety net in instant-redemption liquid funds.",
  },
  {
    name: "LedgerTax",
    tag: "Simple Filing",
    copy: "Auto-import broker statements and file capital gains in 5 minutes.",
  },
];

export function BundleSection({
  numbers,
  onOpenCheckout,
  onOpenSponsorModal,
}: BundleSectionProps) {
  const surplus = Math.max(0, numbers.monthlyIncome - numbers.monthlySpend);
  const oneYear = calculateSipSeries(surplus, numbers.currentSavings, numbers.annualReturn, 1)[0]?.total ?? 0;

  // Build 12-month preview bar heights
  const r = numbers.annualReturn / 100 / 12;
  const monthlyPoints: number[] = [];
  let running = numbers.currentSavings;
  for (let i = 0; i < 12; i++) {
    running = (running + surplus) * (1 + r);
    monthlyPoints.push(running);
  }
  const maxPoint = Math.max(...monthlyPoints, 1);

  function handleDownloadSample() {
    const csv = buildSampleTrackerCsv(numbers);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "money-from-scratch-sample-tracker.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <section className="bundle-card" id="bundle" aria-labelledby="bundle-title">
        <header className="bundle-heading">
          <div>
            <h2 id="bundle-title">Budget &amp; SIP Tracker Bundle</h2>
            <p className="small-print" style={{ marginTop: 3 }}>
              Simple Google Sheets and Excel trackers to run this plan every month.
            </p>
          </div>
          <span className="bundle-price-tag">$9 once</span>
        </header>

        <div className="bundle-body">
          {/* Left: Live 12-month preview mirroring the climate bar chart */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 11.5 }}>
              <strong>Your next 12 months</strong>
              <span style={{ font: "500 10.5px var(--mono)", color: "var(--muted)" }} className="tabular">
                {formatCompact(numbers.currentSavings, numbers.currency)} to {formatCompact(oneYear, numbers.currency)}
              </span>
            </div>

            <div className="mini-chart" aria-label="12-month projected savings growth">
              {monthlyPoints.map((val, idx) => {
                const heightPx = Math.max(8, Math.round((val / maxPoint) * 34));
                return (
                  <div key={MONTH_LABELS[idx] + idx} className="mini-chart-col">
                    <span
                      className="mini-chart-bar"
                      data-accent={idx < 3 ? "true" : "false"}
                      style={{ height: `${heightPx}px` }}
                    />
                    {MONTH_LABELS[idx]}
                  </div>
                );
              })}
            </div>

            <dl className="detail-list">
              <div>
                <dt>Auto-filled monthly SIP</dt>
                <dd>{formatMoney(surplus, numbers.currency)}</dd>
              </div>
              <div>
                <dt>Formats included</dt>
                <dd>Google Sheets · Excel · CSV</dd>
              </div>
            </dl>

            <div className="bundle-actions">
              <button
                type="button"
                className="primary-cta"
                style={{ width: "auto", marginTop: 0, paddingInline: 16 }}
                onClick={onOpenCheckout}
              >
                Get the bundle ($9)
              </button>
              <button type="button" className="secondary-cta" onClick={handleDownloadSample}>
                <Download size={14} />
                Free sample CSV
              </button>
            </div>
          </div>

          {/* Right: What's inside */}
          <div>
            <div className="bundle-item">
              <FileSpreadsheet size={16} />
              <div>
                <h3>Monthly 50/30/20 Budget Sheet</h3>
                <p>Track income, fixed bills, wants, and real savings rate in 2 minutes a week.</p>
              </div>
            </div>

            <div className="bundle-item">
              <TrendingUp size={16} />
              <div>
                <h3>SIP Step-Up &amp; Compounding Planner</h3>
                <p>Model yearly salary raises, inflation, and your exact freedom age.</p>
              </div>
            </div>

            <div className="bundle-item">
              <Layers size={16} />
              <div>
                <h3>Emergency Fund &amp; Net Worth Log</h3>
                <p>One clean dashboard for bank cash, liquid funds, index funds, and debt.</p>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginTop: 12,
                fontSize: 11,
                color: "#375837",
                fontWeight: 650,
              }}
            >
              <Check size={13} />
              Instant download. Yours forever.
            </div>
          </div>
        </div>
      </section>

      {/* Fintech Sponsors Strip (placed in full-width container by parent) */}
      <section className="sponsors-strip" aria-labelledby="sponsors-title" style={{ gridColumn: "1 / -1" }}>
        <div className="sponsors-head">
          <h2 id="sponsors-title">Fintech sponsors keeping this course free</h2>
          <button type="button" onClick={onOpenSponsorModal}>
            Sponsor this course
          </button>
        </div>
        <div className="sponsors-grid">
          {SPONSORS.map((sp) => (
            <div key={sp.name} className="sponsor-tile">
              <div className="sponsor-meta">
                <span className="sponsor-name">{sp.name}</span>
                <span className="sponsor-tag">{sp.tag}</span>
              </div>
              <p>{sp.copy}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
