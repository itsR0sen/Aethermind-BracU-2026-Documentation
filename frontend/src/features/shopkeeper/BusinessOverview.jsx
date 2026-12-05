import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HeartHandshake,
  Upload,
} from 'lucide-react';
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
    ewsBorrowers,
    setShopkeeperTab,
    recordLoanInstallmentPayment,
    submitMerchantGraceRequest,
    resolveClarificationRequest,
  } = useLoanScout();

  const t = SHOPKEEPER_TEXT[language].overview;
  const applyT = SHOPKEEPER_TEXT[language].apply;
  const statusMeta = getRoutingMeta(activeShopkeeperRecord.routingBand, language);

  const [kistiToast, setKistiToast] = useState(false);
  const [graduatedToast, setGraduatedToast] = useState(false);
  const [graceOpen, setGraceOpen] = useState(false);
  const [graceIdx, setGraceIdx] = useState(0);
  const [graceSent, setGraceSent] = useState(false);
  const [clarNote, setClarNote] = useState('');
  const [clarFile, setClarFile] = useState('');
  const [clarSent, setClarSent] = useState(false);

  const latestMonth =
    shopkeeperBusinessTrend[shopkeeperBusinessTrend.length - 1];

  const ledger = activeShopkeeperRecord.loanLedger;
  const nextUpcoming = ledger?.schedule?.find((s) => s.status === 'UPCOMING');
  const linkedEws = ewsBorrowers.find(
    (b) => b.linkedApplicantId === activeShopkeeperRecord.id
  );

  const handlePayInstallment = () => {
    const res = recordLoanInstallmentPayment();
    setKistiToast(true);
    if (res?.graduatedJustNow) {
      setGraduatedToast(true);
    }
  };

  const handleGrace = () => {
    submitMerchantGraceRequest(t.reasons[graceIdx] || t.reasons[0]);
    setGraceSent(true);
    setGraceOpen(false);
  };

  const handleClarificationSubmit = (e) => {
    e.preventDefault();
    resolveClarificationRequest({
      responseNote: clarNote.trim() || 'Uploaded verification file',
      fileName: clarFile,
    });
    setClarNote('');
    setClarFile('');
    setClarSent(true);
  };

  const cyclesCompleted = ledger?.onTimeCyclesCompleted || 0;
  const targetCycles = ledger?.targetGraduationCycles || 6;
  const progressPct = Math.min(100, Math.round((cyclesCompleted / targetCycles) * 100));

  const localizedFrequency =
    applyT.frequencies?.[ledger?.frequency || activeShopkeeperRecord.credit.installmentFrequency] ||
    ledger?.frequency ||
    activeShopkeeperRecord.credit.installmentFrequency;

  const localizedMarketDay =
    applyT.days?.[ledger?.preferredMarketDay || activeShopkeeperRecord.credit.preferredMarketDay] ||
    ledger?.preferredMarketDay ||
    activeShopkeeperRecord.credit.preferredMarketDay;

  return (
    <div className="space-y-6">
      {/* Two-way Officer Clarification Banner */}
      {activeShopkeeperRecord.clarificationRequest && (
        <div className="rounded-lg border border-[#F2D49B] bg-[#FEF7E6] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
              <div>
                <h2 className="text-sm font-semibold text-[#121A17]">
                  {t.clarificationTitle}
                </h2>
                <p className="mt-1 text-xs text-[#5A6661]">
                  {activeShopkeeperRecord.clarificationRequest.officerName} (
                  {activeShopkeeperRecord.clarificationRequest.requestedAt}):{' '}
                  <strong className="text-[#121A17]">
                    {activeShopkeeperRecord.clarificationRequest.message}
                  </strong>
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleClarificationSubmit}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12"
          >
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[#D9B166] bg-white px-3 py-2 text-xs font-medium text-[#121A17] hover:bg-[#FFFDF7] sm:col-span-4">
              <Upload className="h-3.5 w-3.5 text-[#B45309]" />
              <span className="truncate">{clarFile || t.clarificationDocLabel}</span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) =>
                  setClarFile(e.target.files?.[0]?.name || 'clarification_proof.pdf')
                }
              />
            </label>
            <input
              type="text"
              value={clarNote}
              onChange={(e) => setClarNote(e.target.value)}
              placeholder={t.clarificationNotePlaceholder}
              className="rounded-md border border-[#F2D49B] bg-white px-3 py-2 text-xs text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:outline-none sm:col-span-5"
            />
            <button
              type="submit"
              className="rounded-md bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E] sm:col-span-3"
            >
              {t.clarificationBtn}
            </button>
          </form>
        </div>
      )}

      {clarSent && !activeShopkeeperRecord.clarificationRequest && (
        <p className="flex items-center gap-2 rounded-md border border-[#B7D6CB] bg-[#EAF3F0] px-4 py-2.5 text-xs font-medium text-[#0B3B32]">
          <CheckCircle2 className="h-4 w-4 text-[#0E5A47]" />
          <span>{t.clarificationSent}</span>
        </p>
      )}

      {/* Unified 4-Column Ledger KPI Strip */}
      <div className="grid grid-cols-1 divide-y divide-[#DDE2DD] rounded-lg border border-[#DDE2DD] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">{t.monthlySales}</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {formatBdt(latestMonth.totalSalesBdt)}
          </p>
          <p className="font-mono tabular-nums mt-1 text-xs text-[#0E5A47]">
            {t.mfsPrefix} {formatBdt(latestMonth.mfsSalesBdt)}
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">{t.netSurplus}</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {formatBdt(activeShopkeeperRecord.credit.reconstructedMonthlyNetBdt)}
          </p>
          <p className="font-mono tabular-nums mt-1 text-xs text-[#5A6661]">
            {t.slowMonthFloor}{' '}
            {formatBdt(activeShopkeeperRecord.credit.p25SlowMonthSurplusBdt)}
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">{t.utilityStreak}</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {activeShopkeeperRecord.forensics.onTimeStreakMonths} {t.monthsUnit}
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
            {t.addChallanLink}
          </button>
        </div>
      </div>

      {/* Main Split: Cash-Flow Ledger Chart + Active Loan & Grace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-lg border border-[#DDE2DD] bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#DDE2DD] pb-3">
              <h2 className="text-sm font-semibold text-[#121A17]">
                {t.trendTitle}
              </h2>
              <div className="flex items-center gap-4 text-xs text-[#5A6661]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#0E5A47]" />
                  {t.legendSales}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#121A17]" />
                  {t.legendRestock}
                </span>
              </div>
            </div>

            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shopkeeperBusinessTrend} barGap={4}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E5E9E6"
                    vertical={false}
                  />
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
                    name={t.salesBarLabel}
                    fill="#0E5A47"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="restockBdt"
                    name={t.restockBarLabel}
                    fill="#121A17"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Concrete Repayment Schedule Table */}
          {ledger?.isActive && (
            <div className="rounded-lg border border-[#DDE2DD] bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#121A17]">
                  {t.scheduleTitle}
                </h3>
                {ledger.activeInterventionLabel && (
                  <span className="rounded-sm border border-[#B7D6CB] bg-[#EAF3F0] px-2 py-0.5 text-[11px] font-medium text-[#0E5A47]">
                    {t.graceApprovedPrefix} {ledger.activeInterventionLabel}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto rounded-md border border-[#DDE2DD]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#DDE2DD] bg-[#F6F7F4] text-[#5A6661]">
                    <tr>
                      <th className="px-3 py-2 font-medium">{t.scheduleCols.cycle}</th>
                      <th className="px-3 py-2 font-medium">{t.scheduleCols.dueDate}</th>
                      <th className="px-3 py-2 font-medium">{t.scheduleCols.marketDay}</th>
                      <th className="px-3 py-2 font-medium">{t.scheduleCols.amount}</th>
                      <th className="px-3 py-2 font-medium">{t.scheduleCols.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE2DD]">
                    {ledger.schedule.slice(0, 8).map((row) => (
                      <tr key={row.id}>
                        <td className="font-mono tabular-nums px-3 py-2 font-semibold text-[#121A17]">
                          #{row.cycleNo}
                        </td>
                        <td className="font-mono tabular-nums px-3 py-2 text-[#121A17]">
                          {row.dueDate}
                        </td>
                        <td className="px-3 py-2 text-[#5A6661]">
                          {applyT.days?.[row.marketDay] || row.marketDay}
                        </td>
                        <td className="font-mono tabular-nums px-3 py-2 font-semibold text-[#121A17]">
                          {formatBdt(row.amountBdt)}
                        </td>
                        <td className="px-3 py-2">
                          {row.status === 'PAID' ? (
                            <span className="rounded-sm bg-[#EAF3F0] px-2 py-0.5 text-[11px] font-medium text-[#0E5A47]">
                              {t.paidLabel} ({row.trxId})
                            </span>
                          ) : (
                            <span className="rounded-sm bg-[#F1F3EF] px-2 py-0.5 text-[11px] font-medium text-[#5A6661]">
                              {t.upcomingLabel}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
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
                {ledger?.graduatedToFull ? t.fullLimitBadge : t.starterBadge}
              </p>
              <p className="font-mono tabular-nums mt-1 text-3xl font-bold text-[#0B3B32]">
                {formatBdt(
                  ledger?.creditLimitBdt ??
                    activeShopkeeperRecord.credit.recommendedLimitBdt
                )}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#121A17]">
                {activeShopkeeperRecord.credit.plainBanglaSummary}
              </p>
            </div>

            {ledger?.isActive ? (
              <div className="mt-4 space-y-3 border-t border-[#DDE2DD] pt-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#5A6661]">
                      {t.remainingBalanceLabel}
                    </span>
                    <p className="font-mono tabular-nums mt-0.5 font-semibold text-[#121A17]">
                      {formatBdt(ledger.remainingBalanceBdt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[#5A6661]">{t.scheduleMetaLabel}</span>
                    <p className="mt-0.5 font-semibold text-[#121A17]">
                      {localizedFrequency} ({localizedMarketDay})
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5A6661]">{t.nextKisti}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#121A17]">
                    {nextUpcoming
                      ? `${formatBdt(nextUpcoming.amountBdt)} (${nextUpcoming.dueDate})`
                      : '—'}
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F3EF]">
                  <div
                    className="h-full rounded-full bg-[#0E5A47] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="font-mono tabular-nums text-xs text-[#5A6661]">
                  {cyclesCompleted} {t.graduationProgress} (
                  {formatBdt(ledger.maxFullLimitBdt)})
                </p>

                <button
                  type="button"
                  disabled={!nextUpcoming}
                  onClick={handlePayInstallment}
                  className="w-full rounded-md bg-[#0E5A47] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0A4637] disabled:cursor-not-allowed disabled:bg-[#C6CFCB]"
                >
                  {nextUpcoming
                    ? `${t.payKistiBtn}: ${formatBdt(nextUpcoming.amountBdt)}`
                    : t.allCyclesPaid}
                </button>

                {kistiToast && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#0E5A47]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{t.kistiSuccess}</span>
                  </p>
                )}

                {(graduatedToast || ledger.graduatedToFull) && (
                  <p className="rounded-md border border-[#B7D6CB] bg-[#EAF3F0] px-3 py-2 text-xs font-medium text-[#0B3B32]">
                    {t.graduatedBanner}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3 border-t border-[#DDE2DD] pt-4">
                <p className="text-xs leading-relaxed text-[#5A6661]">
                  {t.noActiveLoanDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setShopkeeperTab('apply')}
                  className="w-full rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-4 py-2 text-xs font-semibold text-[#121A17] hover:bg-[#EAF3F0]"
                >
                  {t.goToApplyBtn}
                </button>
              </div>
            )}
          </div>

          {/* 1-Tap Grace Request (Linked strictly to logged-in shopkeeper) */}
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

            {linkedEws?.interventionApplied && (
              <p className="mt-3 rounded-md border border-[#B7D6CB] bg-white px-3 py-2 text-xs font-semibold text-[#0E5A47]">
                {t.graceApprovedPrefix} {linkedEws.interventionApplied}
              </p>
            )}

            {!graceOpen && !graceSent && !linkedEws?.merchantGraceRequested && (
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

            {(graceSent || (linkedEws?.merchantGraceRequested && !linkedEws?.interventionApplied)) && (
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
