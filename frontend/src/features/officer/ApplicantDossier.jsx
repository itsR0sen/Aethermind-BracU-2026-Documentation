import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { formatBdt, getRoutingMeta } from '../../utils/formatters';
import { WashTradeGraph } from '../../components/WashTradeGraph';
import { ShapWaterfallChart } from '../../components/ShapWaterfallChart';

export const ApplicantDossier = () => {
  const {
    applicants,
    selectedApplicant,
    setSelectedApplicantId,
    setPdfModalApplicantId,
  } = useLoanScout();

  const meta = getRoutingMeta(selectedApplicant.routingBand);
  const mfsTotal = Math.max(selectedApplicant.mfs.totalInflowBdt, 1);
  const utilityBills = selectedApplicant.forensics.utilityBills || [];

  return (
    <div className="space-y-6">
      {/* Applicant Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {applicants.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => setSelectedApplicantId(app.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                app.id === selectedApplicant.id
                  ? 'bg-[#0E5A47] text-white'
                  : 'border border-[#DDE2DD] bg-white text-[#121A17] hover:bg-[#F1F3EF]'
              }`}
            >
              {app.shopName} ({app.pillars.weightedConfidence}%)
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPdfModalApplicantId(selectedApplicant.id)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#DDE2DD] bg-white px-3.5 py-2 text-xs font-semibold text-[#121A17] hover:bg-[#F1F3EF]"
        >
          <FileText className="h-4 w-4 text-[#0E5A47]" />
          <span>Preview appraisal PDF</span>
        </button>
      </div>

      {/* Applicant Banner */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-[#DDE2DD] bg-white p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-semibold text-[#121A17]">
              {selectedApplicant.shopName}
            </h2>
            <span
              className={`rounded-sm border px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#5A6661]">
            Owner: <strong className="text-[#121A17]">{selectedApplicant.applicantName}</strong> —{' '}
            {selectedApplicant.shopCategory}, {selectedApplicant.area} ({selectedApplicant.yearsOperating} years operating) · NID{' '}
            <span className="font-mono">{selectedApplicant.nidNumber || 'N/A'}</span> · Market day:{' '}
            <strong className="text-[#121A17]">
              {selectedApplicant.credit.preferredMarketDay || 'Thursday'}
            </strong>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#5A6661]">Weighted evidence confidence</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0E5A47]">
            {selectedApplicant.pillars.weightedConfidence}%
          </p>
        </div>
      </div>

      {/* Unified 3-Column Signal Weighting Strip */}
      <div className="grid grid-cols-1 divide-y divide-[#DDE2DD] rounded-lg border border-[#DDE2DD] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
        {[
          {
            title: 'Mobile money and bank trail',
            weight: '45% weight',
            score: selectedApplicant.pillars.mfsScore,
            note: selectedApplicant.pillars.mfsNote,
            barColor: 'bg-[#0E5A47]',
          },
          {
            title: 'Electricity meter and tenure',
            weight: '35% weight',
            score: selectedApplicant.pillars.utilityTenureScore,
            note: selectedApplicant.pillars.utilityTenureNote,
            barColor: 'bg-[#121A17]',
          },
          {
            title: 'Wholesale supplier challans',
            weight: '20% weight',
            score: selectedApplicant.pillars.challanScore,
            note: selectedApplicant.pillars.challanNote,
            barColor: 'bg-[#B45309]',
          },
        ].map((p) => (
          <div key={p.title} className="p-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#121A17]">{p.title}</span>
              <span className="rounded-sm bg-[#F1F3EF] px-2 py-0.5 font-medium text-[#5A6661]">
                {p.weight}
              </span>
            </div>
            <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
              {p.score}
              <span className="text-sm font-normal text-[#5A6661]">/100</span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F3EF]">
              <div
                className={`h-full rounded-full ${p.barColor}`}
                style={{ width: `${p.score}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#5A6661]">
              {p.note}
            </p>
          </div>
        ))}
      </div>

      {/* Main Split: Forensics & Tables + Graph & Scoring */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-lg border border-[#DDE2DD] bg-white p-5 lg:col-span-7">
          <h3 className="text-sm font-semibold text-[#121A17]">
            Statement disentanglement and document verification
          </h3>

          {/* MFS Breakdown */}
          <div className="rounded-md border border-[#DDE2DD] bg-[#F6F7F4] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#121A17]">
                {selectedApplicant.mfs.provider}
              </span>
              <span className="font-mono tabular-nums font-semibold text-[#121A17]">
                Total inflow {formatBdt(selectedApplicant.mfs.totalInflowBdt)}
              </span>
            </div>
            <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#DDE2DD]">
              <div
                className="bg-[#0E5A47]"
                style={{
                  width: `${Math.round(
                    (selectedApplicant.mfs.retailSalesBdt / mfsTotal) * 100
                  )}%`,
                }}
              />
              <div
                className="bg-[#4A7C6F]"
                style={{
                  width: `${Math.round(
                    (selectedApplicant.mfs.eveningAgentCashInBdt / mfsTotal) * 100
                  )}%`,
                }}
              />
              <div
                className="bg-[#9BA5A0]"
                style={{
                  width: `${Math.round(
                    (selectedApplicant.mfs.personalRemittanceExcludedBdt /
                      mfsTotal) *
                      100
                  )}%`,
                }}
              />
              <div
                className="bg-[#B91C1C]"
                style={{
                  width: `${Math.round(
                    (selectedApplicant.mfs.washTradeStrippedBdt / mfsTotal) * 100
                  )}%`,
                }}
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#5A6661]">
              <span className="font-mono tabular-nums flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0E5A47]" />
                Retail {formatBdt(selectedApplicant.mfs.retailSalesBdt)}
              </span>
              <span className="font-mono tabular-nums flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#4A7C6F]" />
                Agent cash-in {formatBdt(selectedApplicant.mfs.eveningAgentCashInBdt)}
              </span>
              <span className="font-mono tabular-nums flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#9BA5A0]" />
                Personal excluded {formatBdt(selectedApplicant.mfs.personalRemittanceExcludedBdt)}
              </span>
              <span className="font-mono tabular-nums flex items-center gap-1.5">
                Supplier payouts {formatBdt(selectedApplicant.mfs.supplierOutflowBdt)}
              </span>
              <span className="font-mono tabular-nums flex items-center gap-1.5">
                Utility payouts {formatBdt(selectedApplicant.mfs.utilityOutflowBdt || 0)}
              </span>
              {selectedApplicant.mfs.washTradeStrippedBdt > 0 && (
                <span className="font-mono tabular-nums flex items-center gap-1.5 font-semibold text-[#B91C1C]">
                  <span className="h-2 w-2 rounded-full bg-[#B91C1C]" />
                  Wash-trade stripped {formatBdt(selectedApplicant.mfs.washTradeStrippedBdt)}
                </span>
              )}
            </div>
          </div>

          {/* 4 Verification Checks */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                title: 'Running-balance PDF checksum',
                ok: selectedApplicant.forensics.pdfChecksumPassed,
                detail: selectedApplicant.forensics.pdfChecksumDetail,
              },
              {
                title: 'Circular transfer filter',
                ok: !selectedApplicant.forensics.washTradeDetected,
                detail: selectedApplicant.forensics.washTradeDetail,
              },
              {
                title: `Occupancy and ${selectedApplicant.forensics.meterType}`,
                ok: selectedApplicant.forensics.entityLinkStatus === 'VERIFIED',
                warn: selectedApplicant.forensics.entityLinkStatus === 'PARTIAL_MATCH',
                detail: selectedApplicant.forensics.entityLinkDetail,
              },
              {
                title: 'Electricity load consistency',
                ok:
                  selectedApplicant.forensics.physicalConsistencyStatus ===
                  'COHERENT',
                detail: selectedApplicant.forensics.physicalConsistencyDetail,
              },
            ].map((chk) => (
              <div
                key={chk.title}
                className={`rounded-md border p-3 text-xs ${
                  chk.ok
                    ? 'border-[#B7D6CB] bg-[#EAF3F0]/50'
                    : chk.warn
                    ? 'border-[#F2D49B] bg-[#FEF7E6]/60'
                    : 'border-[#F3C2C2] bg-[#FDF0F0]/70'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold text-[#121A17]">
                  {chk.ok ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0E5A47]" />
                  ) : chk.warn ? (
                    <AlertCircle className="h-3.5 w-3.5 text-[#B45309]" />
                  ) : (
                    <ShieldAlert className="h-3.5 w-3.5 text-[#B91C1C]" />
                  )}
                  <span>{chk.title}</span>
                </div>
                <p className="mt-1 leading-relaxed text-[#5A6661]">{chk.detail}</p>
              </div>
            ))}
          </div>

          {/* Synced Challans */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#5A6661]">
              Submitted challans ({selectedApplicant.forensics.challans.length})
            </h4>
            <div className="overflow-x-auto rounded-md border border-[#DDE2DD]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#DDE2DD] bg-[#F6F7F4] text-[#5A6661]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Supplier and slip</th>
                    <th className="px-3 py-2 font-medium">Amount</th>
                    <th className="px-3 py-2 font-medium">OCR</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE2DD]">
                  {selectedApplicant.forensics.challans.map((c) => (
                    <tr key={c.id}>
                      <td className="px-3 py-2">
                        <p className="font-semibold text-[#121A17]">{c.supplierName}</p>
                        <p className="font-mono text-[11px] text-[#5A6661]">
                          #{c.challanNo} ({c.date}, {c.type})
                        </p>
                      </td>
                      <td className="font-mono tabular-nums px-3 py-2 font-semibold text-[#121A17]">
                        {formatBdt(c.amountBdt)}
                      </td>
                      <td className="font-mono tabular-nums px-3 py-2 text-[#121A17]">
                        {c.ocrConfidence}%
                      </td>
                      <td className="px-3 py-2">
                        {c.hashStatus === 'DUPLICATE_CROSS_MERCHANT' ? (
                          <span className="rounded-sm bg-[#FDF0F0] px-1.5 py-0.5 text-[11px] font-medium text-[#B91C1C]">
                            Duplicate hash
                          </span>
                        ) : c.mfsCrossMatched ? (
                          <span className="rounded-sm bg-[#EAF3F0] px-1.5 py-0.5 text-[11px] font-medium text-[#0E5A47]">
                            MFS matched
                          </span>
                        ) : (
                          <span className="rounded-sm bg-[#FEF7E6] px-1.5 py-0.5 text-[11px] font-medium text-[#B45309]">
                            Needs check
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Synced Electricity Bills */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#5A6661]">
              Electricity bill receipts ({utilityBills.length})
            </h4>
            <div className="overflow-x-auto rounded-md border border-[#DDE2DD]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#DDE2DD] bg-[#F6F7F4] text-[#5A6661]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Provider and meter</th>
                    <th className="px-3 py-2 font-medium">Month</th>
                    <th className="px-3 py-2 font-medium">Units</th>
                    <th className="px-3 py-2 font-medium">Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE2DD]">
                  {utilityBills.map((b) => (
                    <tr key={b.id}>
                      <td className="px-3 py-2">
                        <p className="font-semibold text-[#121A17]">{b.provider}</p>
                        <p className="font-mono text-[11px] text-[#5A6661]">
                          {b.meterNumber}
                        </p>
                      </td>
                      <td className="px-3 py-2 text-[#121A17]">{b.billingMonth}</td>
                      <td className="font-mono tabular-nums px-3 py-2 text-[#121A17]">
                        {b.kwh} kWh
                      </td>
                      <td className="font-mono tabular-nums px-3 py-2 font-semibold text-[#0E5A47]">
                        {formatBdt(b.amountBdt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Graph + Risk & Loan Sizing */}
        <div className="space-y-5 lg:col-span-5">
          <WashTradeGraph graph={selectedApplicant.washGraph} />

          <div className="rounded-lg border border-[#DDE2DD] bg-white p-5">
            <h3 className="text-sm font-semibold text-[#121A17]">
              Risk and safe loan sizing
            </h3>

            <div className="mt-3 grid grid-cols-3 divide-x divide-[#DDE2DD] rounded-md border border-[#DDE2DD]">
              <div className="p-3">
                <p className="text-[11px] text-[#5A6661]">12m default risk</p>
                <p className="font-mono tabular-nums mt-1 text-lg font-bold text-[#121A17]">
                  {selectedApplicant.credit.calibratedPdPct}%
                </p>
                <p className="font-mono tabular-nums text-[11px] text-[#5A6661]">
                  ECL {formatBdt(selectedApplicant.credit.eclWithCgsBdt)}
                </p>
              </div>
              <div className="p-3">
                <p className="text-[11px] text-[#5A6661]">Slow-month DSCR</p>
                <p className="font-mono tabular-nums mt-1 text-lg font-bold text-[#121A17]">
                  {selectedApplicant.credit.downsideDscr}x
                </p>
                <p className="font-mono tabular-nums text-[11px] text-[#5A6661]">
                  P25 {formatBdt(selectedApplicant.credit.p25SlowMonthSurplusBdt)}
                </p>
              </div>
              <div className="bg-[#EAF3F0] p-3">
                <p className="text-[11px] font-medium text-[#0E5A47]">
                  Safe limit
                </p>
                <p className="font-mono tabular-nums mt-1 text-lg font-bold text-[#0B3B32]">
                  {formatBdt(selectedApplicant.credit.recommendedLimitBdt)}
                </p>
                <p className="text-[11px] text-[#0E5A47]">
                  {selectedApplicant.credit.trancheType}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold text-[#5A6661]">
                Primary score drivers
              </p>
              <ShapWaterfallChart factors={selectedApplicant.credit.shapFactors} />
            </div>

            <div className="mt-5 rounded-md border border-[#DDE2DD] bg-[#F6F7F4] p-3.5">
              <p className="text-xs font-semibold text-[#5A6661]">
                Borrower summary (Bangla)
              </p>
              <p className="font-bangla mt-1 text-xs leading-relaxed text-[#121A17]">
                {selectedApplicant.credit.plainBanglaSummary}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
