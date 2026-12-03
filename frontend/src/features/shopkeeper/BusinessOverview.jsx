import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLoanScout } from '../../context/LoanScoutContext';
import { SHOPKEEPER_TEXT } from '../../i18n/translations';
import { formatBdt, getRoutingMeta } from '../../utils/formatters';

export const BusinessOverview = () => {
  const {
    language,
    activeShopkeeperRecord,
    shopkeeperBusinessTrend,
    setShopkeeperTab,
    submitMerchantGraceRequest,
  } = useLoanScout();

  const t = SHOPKEEPER_TEXT[language].overview;
  const statusMeta = getRoutingMeta(activeShopkeeperRecord.routingBand);

  const [kistiPaidCount, setKistiPaidCount] = useState(5);
  const [kistiToast, setKistiToast] = useState(false);
  const [graceOpen, setGraceOpen] = useState(false);
  const [graceIdx, setGraceIdx] = useState(0);
  const [graceSent, setGraceSent] = useState(false);

  const latestMonth =
    shopkeeperBusinessTrend[shopkeeperBusinessTrend.length - 1];

  const handleGrace = () => {
    submitMerchantGraceRequest(t.reasons[graceIdx] || t.reasons[0]);
    setGraceSent(true);
    setGraceOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Unified 4-Column Ledger KPI Strip */}
      <div className="grid grid-cols-1 divide-y divide-[#DDE2DD] rounded-lg border border-[#DDE2DD] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">{t.monthlySales}</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {formatBdt(latestMonth.totalSalesBdt)}
          </p>
          <p className="font-mono tabular-nums mt-1 text-xs text-[#0E5A47]">
            MFS {formatBdt(latestMonth.mfsSalesBdt)}
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">{t.netSurplus}</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {formatBdt(activeShopkeeperRecord.credit.reconstructedMonthlyNetBdt)}
          </p>
          <p className="font-mono tabular-nums mt-1 text-xs text-[#5A6661]">
            Slow-month floor{' '}
            {formatBdt(activeShopkeeperRecord.credit.p25SlowMonthSurplusBdt)}
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">{t.utilityStreak}</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {activeShopkeeperRecord.forensics.onTimeStreakMonths} mos
          </p>
          <p className="mt-1 text-xs text-[#5A6661]">
            {activeShopkeeperRecord.forensics.utilityProvider}
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">{t.challanCount}</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {activeShopkeeperRecord.forensics.challans.length}
          </p>
          <button
            type="button"
            onClick={() => setShopkeeperTab('challans')}
            className="mt-1 text-xs font-semibold text-[#0E5A47] hover:underline"
          >
            Record new challan
          </button>
        </div>
      </div>

      {/* Main Split: Cash-Flow Ledger Chart + Loan & Grace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#DDE2DD] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#DDE2DD] pb-3">
            <h2 className="text-sm font-semibold text-[#121A17]">
              {t.trendTitle}
            </h2>
            <div className="flex items-center gap-4 text-xs text-[#5A6661]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0E5A47]" />
                Sales
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#121A17]" />
                Restock
              </span>
            </div>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shopkeeperBusinessTrend} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E6" vertical={false} />
                <XAxis
                  dataKey="month"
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
                  formatter={(v) => [formatBdt(v), '']}
                  contentStyle={{
                    borderRadius: '6px',
                    borderColor: '#DDE2DD',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="totalSalesBdt"
                  name="Total shop sales"
                  fill="#0E5A47"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="restockBdt"
                  name="Wholesale restock"
                  fill="#121A17"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Loan Status & Grace */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-lg border border-[#DDE2DD] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#121A17]">
                {t.activeLoanTitle}
              </h2>
              <span
                className={`rounded-sm border px-2 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>

            <div className="mt-4 rounded-md border border-[#B7D6CB] bg-[#EAF3F0] p-4">
              <p className="text-xs font-medium text-[#0E5A47]">
                {t.starterBadge}
              </p>
              <p className="font-mono tabular-nums mt-1 text-3xl font-bold text-[#0B3B32]">
                {formatBdt(activeShopkeeperRecord.credit.recommendedLimitBdt)}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#121A17]">
                {activeShopkeeperRecord.credit.plainBanglaSummary}
              </p>
            </div>

            <div className="mt-4 space-y-3 border-t border-[#DDE2DD] pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6661]">{t.nextKisti}</span>
                <span className="font-mono tabular-nums font-semibold text-[#121A17]">
                  {formatBdt(activeShopkeeperRecord.credit.recommendedInstallmentBdt)}
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F3EF]">
                <div
                  className="h-full rounded-full bg-[#0E5A47] transition-all"
                  style={{ width: `${Math.min(100, kistiPaidCount * 12)}%` }}
                />
              </div>
              <p className="font-mono tabular-nums text-xs text-[#5A6661]">
                {kistiPaidCount} of 8 on-time payments toward{' '}
                {formatBdt(activeShopkeeperRecord.credit.maxSafeCapacityBdt)} full
                limit
              </p>

              <button
                type="button"
                onClick={() => {
                  setKistiPaidCount((c) => Math.min(8, c + 1));
                  setKistiToast(true);
                }}
                className="w-full rounded-md bg-[#0E5A47] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0A4637]"
              >
                {t.payKistiBtn}
              </button>

              {kistiToast && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#0E5A47]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{t.kistiSuccess}</span>
                </p>
              )}
            </div>
          </div>

          {/* 1-Tap Grace Request */}
          <div className="rounded-lg border border-[#F2D49B] bg-[#FEF7E6] p-4">
            <div className="flex items-start gap-2.5">
              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
              <div>
                <h3 className="text-sm font-semibold text-[#121A17]">
                  {t.graceTitle}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-[#5A6661]">
                  {t.graceDesc}
                </p>
              </div>
            </div>

            {!graceOpen && !graceSent && (
              <button
                type="button"
                onClick={() => setGraceOpen(true)}
                className="mt-3 w-full rounded-md border border-[#F2D49B] bg-white px-3 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FFFDF7]"
              >
                {t.graceBtn}
              </button>
            )}

            {graceOpen && (
              <div className="mt-3 space-y-2 rounded-md border border-[#F2D49B] bg-white p-3">
                {t.reasons.map((r, idx) => (
                  <label
                    key={r}
                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-xs font-medium text-[#121A17] hover:bg-[#F6F7F4]"
                  >
                    <input
                      type="radio"
                      name="grace-reason"
                      checked={graceIdx === idx}
                      onChange={() => setGraceIdx(idx)}
                      className="accent-[#0E5A47]"
                    />
                    <span>{r}</span>
                  </label>
                ))}
                <button
                  type="button"
                  onClick={handleGrace}
                  className="w-full rounded-md bg-[#B45309] px-3 py-2 text-xs font-semibold text-white hover:bg-[#92400E]"
                >
                  {t.sendGrace}
                </button>
              </div>
            )}

            {graceSent && (
              <p className="mt-3 rounded-md border border-[#F2D49B] bg-white px-3 py-2 text-xs font-medium text-[#92400E]">
                {t.graceSent}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
