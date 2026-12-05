import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Flame,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLoanScout } from '../../context/LoanScoutContext';
import { formatBdt } from '../../utils/formatters';

export const EwsRadar = () => {
  const {
    ewsBorrowers,
    selectedEwsId,
    setSelectedEwsId,
    shockSimulated,
    setShockSimulated,
    applyEwsIntervention,
  } = useLoanScout();

  const selected =
    ewsBorrowers.find((b) => b.id === selectedEwsId) ?? ewsBorrowers[0];

  const chartSeries = selected.series.map((pt, idx) => {
    if (!shockSimulated || idx < 3) return pt;
    const shockedActual = Math.round(pt.actualBdt * (idx === 3 ? 0.72 : 0.58));
    const shockedCusum = Number(
      ((pt.cusumScore || 0.4) + (idx === 3 ? 2.4 : 3.9)).toFixed(1)
    );
    return {
      ...pt,
      actualBdt: shockedActual,
      cusumScore: shockedCusum,
    };
  });

  const latestCusum = chartSeries[chartSeries.length - 1]?.cusumScore ?? 0;

  const effectiveDropPct = shockSimulated
    ? Math.min(selected.cusumDropPct - 24, -46)
    : selected.cusumDropPct;

  const greenCount = ewsBorrowers.filter((b) => b.status === 'GREEN').length;
  const amberCount = ewsBorrowers.filter((b) => b.status === 'AMBER').length;
  const redCount = ewsBorrowers.filter((b) => b.status === 'RED').length;

  return (
    <div className="space-y-6">
      {/* Portfolio Status & Shock Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#DDE2DD] bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono tabular-nums inline-flex items-center gap-1.5 rounded-sm border border-[#B7D6CB] bg-[#EAF3F0] px-2.5 py-1 text-xs font-semibold text-[#0E5A47]">
            <span className="h-2 w-2 rounded-full bg-[#0E5A47]" />
            {greenCount} Healthy
          </span>
          <span className="font-mono tabular-nums inline-flex items-center gap-1.5 rounded-sm border border-[#F2D49B] bg-[#FEF7E6] px-2.5 py-1 text-xs font-semibold text-[#B45309]">
            <span className="h-2 w-2 rounded-full bg-[#B45309]" />
            {amberCount} Early watch
          </span>
          <span className="font-mono tabular-nums inline-flex items-center gap-1.5 rounded-sm border border-[#F3C2C2] bg-[#FDF0F0] px-2.5 py-1 text-xs font-semibold text-[#B91C1C]">
            <span className="h-2 w-2 rounded-full bg-[#B91C1C]" />
            {redCount} Urgent
          </span>
          <span className="text-xs text-[#5A6661]">
            CUSUM change-point monitor against each shop&apos;s own baseline
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShockSimulated(!shockSimulated)}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
            shockSimulated
              ? 'bg-[#B91C1C] text-white hover:bg-[#991B1B]'
              : 'border border-[#F2D49B] bg-[#FEF7E6] text-[#92400E] hover:bg-[#FDECC8]'
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          <span>
            {shockSimulated
              ? 'Stop local shock simulation'
              : 'Simulate 14-day local shock'}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Borrower List */}
        <div className="divide-y divide-[#DDE2DD] overflow-hidden rounded-lg border border-[#DDE2DD] bg-white lg:col-span-5">
          {ewsBorrowers.map((b) => {
            const isSelected = b.id === selected.id;
            const badgeStyle =
              b.status === 'GREEN'
                ? 'border-[#B7D6CB] bg-[#EAF3F0] text-[#0E5A47]'
                : b.status === 'AMBER'
                ? 'border-[#F2D49B] bg-[#FEF7E6] text-[#B45309]'
                : 'border-[#F3C2C2] bg-[#FDF0F0] text-[#B91C1C]';

            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedEwsId(b.id)}
                className={`w-full border-l-2 p-4 text-left transition ${
                  isSelected
                    ? 'border-l-[#0E5A47] bg-[#F6F7F4]'
                    : 'border-l-transparent bg-white hover:bg-[#F6F7F4]/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#121A17]">
                      {b.shopName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5A6661]">
                      {b.borrowerName}, {b.area} ({b.repaymentCadence})
                    </p>
                  </div>
                  <span
                    className={`rounded-sm border px-2 py-0.5 text-[11px] font-semibold ${badgeStyle}`}
                  >
                    {b.status === 'GREEN'
                      ? 'Healthy'
                      : b.status === 'AMBER'
                      ? 'Watch'
                      : 'Urgent'}
                  </span>
                </div>

                {b.merchantGraceRequested && (
                  <div className="mt-2 inline-flex items-center gap-1 rounded-sm border border-[#F2D49B] bg-[#FEF7E6] px-2 py-0.5 text-[11px] font-medium text-[#92400E]">
                    <BellRing className="h-3 w-3" />
                    <span>Grace request: {b.merchantGraceReason}</span>
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-mono tabular-nums text-[#5A6661]">
                    Balance{' '}
                    <strong className="text-[#121A17]">
                      {formatBdt(b.remainingBalanceBdt)}
                    </strong>
                  </span>
                  <span className="font-mono tabular-nums font-medium text-[#121A17]">
                    {b.daysBeforeNplCliff}d before 90d cliff
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Borrower Velocity + CUSUM Drift Charts & Intervention */}
        <div className="rounded-lg border border-[#DDE2DD] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DDE2DD] pb-4">
            <div>
              <h3 className="text-base font-semibold text-[#121A17]">
                {selected.shopName}
              </h3>
              <p className="font-mono tabular-nums mt-0.5 text-xs text-[#5A6661]">
                Loan {formatBdt(selected.loanAmountBdt)} ({selected.repaymentCadence} schedule)
              </p>
            </div>
            <div className="flex items-center gap-5 text-right">
              <div>
                <p className="text-xs text-[#5A6661]">CUSUM drift</p>
                <p
                  className={`font-mono tabular-nums text-xl font-bold ${
                    latestCusum >= 4.5
                      ? 'text-[#B91C1C]'
                      : latestCusum >= 2.5
                      ? 'text-[#B45309]'
                      : 'text-[#0E5A47]'
                  }`}
                >
                  {latestCusum}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6661]">Velocity shift</p>
                <p
                  className={`font-mono tabular-nums text-xl font-bold ${
                    effectiveDropPct <= -25 ? 'text-[#B91C1C]' : 'text-[#0E5A47]'
                  }`}
                >
                  {effectiveDropPct > 0
                    ? `+${effectiveDropPct}%`
                    : `${effectiveDropPct}%`}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartSeries}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E5E9E6"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#5A6661' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#5A6661' }}
                  tickFormatter={(v) => `৳${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => [formatBdt(value), '']}
                  contentStyle={{
                    borderRadius: '6px',
                    borderColor: '#DDE2DD',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="baselineBdt"
                  name="Personal baseline"
                  stroke="#9BA5A0"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="actualBdt"
                  name="Actual MFS & utility velocity"
                  stroke={effectiveDropPct <= -25 ? '#B91C1C' : '#0E5A47'}
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Unsupervised CUSUM Change-Point Score */}
          <div className="mt-4 border-t border-[#DDE2DD] pt-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#121A17]">
                Unsupervised CUSUM drift statistic
              </span>
              <span className="font-mono text-[11px] text-[#5A6661]">
                Amber ≥ 2.5 · Red ≥ 4.5
              </span>
            </div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSeries}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E5E9E6"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#5A6661' }}
                  />
                  <YAxis
                    domain={[0, 8]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#5A6661' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '6px',
                      borderColor: '#DDE2DD',
                      fontSize: '12px',
                    }}
                  />
                  <ReferenceLine
                    y={2.5}
                    stroke="#B45309"
                    strokeDasharray="3 3"
                  />
                  <ReferenceLine
                    y={4.5}
                    stroke="#B91C1C"
                    strokeDasharray="3 3"
                  />
                  <Area
                    type="monotone"
                    dataKey="cusumScore"
                    name="CUSUM score"
                    stroke={latestCusum >= 4.5 ? '#B91C1C' : '#B45309'}
                    fill={latestCusum >= 4.5 ? '#FDF0F0' : '#FEF7E6'}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 space-y-3 rounded-md border border-[#DDE2DD] bg-[#F6F7F4] p-4">
            <div className="flex items-start gap-2">
              {selected.status === 'RED' ? (
                <Flame className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />
              ) : selected.status === 'AMBER' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0E5A47]" />
              )}
              <div className="text-xs">
                <p className="font-semibold text-[#121A17]">Signal observation</p>
                <p className="mt-0.5 text-[#5A6661]">
                  {selected.triggerSummary}
                </p>
              </div>
            </div>

            <div className="border-t border-[#DDE2DD] pt-3">
              <p className="text-xs font-semibold text-[#121A17]">
                Recommended action
              </p>
              <p className="mt-0.5 text-xs text-[#5A6661]">
                {selected.recommendedIntervention}
              </p>

              {selected.interventionApplied ? (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#B7D6CB] bg-[#EAF3F0] px-3 py-1.5 text-xs font-semibold text-[#0B3B32]">
                  <CheckCircle2 className="h-4 w-4 text-[#0E5A47]" />
                  <span>{selected.interventionApplied}</span>
                </div>
              ) : selected.status === 'GREEN' ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applyEwsIntervention(selected.id, 'STEP_UP_LIMIT')
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#0E5A47] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E5A47] hover:bg-[#EAF3F0]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    <span>Approve starter-to-full step-up</span>
                  </button>
                </div>
              ) : selected.status === 'AMBER' ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applyEwsIntervention(selected.id, 'GRACE_7D')
                    }
                    className="rounded-md border border-[#DDE2DD] bg-white px-3.5 py-2 text-xs font-semibold text-[#121A17] hover:bg-[#F1F3EF]"
                  >
                    Approve 7-day grace
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyEwsIntervention(selected.id, 'GRACE_14D_SPLIT')
                    }
                    className="rounded-md bg-[#0E5A47] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A4637]"
                  >
                    Approve 14-day grace &amp; micro-split
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applyEwsIntervention(selected.id, 'EXTEND_30D')
                    }
                    className="rounded-md bg-[#B91C1C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
                  >
                    Extend tenure by 30 days
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyEwsIntervention(selected.id, 'GRACE_14D_SPLIT')
                    }
                    className="rounded-md border border-[#DDE2DD] bg-white px-3.5 py-2 text-xs font-semibold text-[#121A17] hover:bg-[#F1F3EF]"
                  >
                    Approve 14-day grace split
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
