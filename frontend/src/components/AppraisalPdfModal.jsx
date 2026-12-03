import React from 'react';
import { Printer, ShieldCheck, X } from 'lucide-react';
import { useLoanScout } from '../context/LoanScoutContext';
import { formatBdt, getRoutingMeta } from '../utils/formatters';

export const AppraisalPdfModal = () => {
  const { applicants, pdfModalApplicantId, setPdfModalApplicantId } =
    useLoanScout();

  if (!pdfModalApplicantId) return null;
  const applicant = applicants.find((a) => a.id === pdfModalApplicantId);
  if (!applicant) return null;

  const statusMeta = getRoutingMeta(applicant.routingBand);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121A17]/50 p-4 backdrop-blur-[2px]">
      <div className="print-only-sheet max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#DDE2DD] bg-white p-6 shadow-xl sm:p-8">
        <div className="no-print mb-5 flex items-center justify-between border-b border-[#DDE2DD] pb-4">
          <span className="text-xs font-semibold text-[#5A6661]">
            Credit appraisal and guarantee summary
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0E5A47] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A4637]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print or save PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setPdfModalApplicantId(null)}
              className="rounded-md border border-[#DDE2DD] p-1.5 text-[#5A6661] hover:bg-[#F1F3EF] hover:text-[#121A17]"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-6 text-[#121A17]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DDE2DD] pb-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-7 w-7 text-[#0E5A47]" />
              <div>
                <h2 className="text-lg font-bold">
                  LoanScout Credit Appraisal Dossier
                </h2>
                <p className="text-xs text-[#5A6661]">
                  IFRS-9 risk calculation and Bangladesh Bank CGS eligibility record
                </p>
              </div>
            </div>
            <span
              className={`rounded-sm border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
          </div>

          <div className="grid grid-cols-2 divide-y divide-[#DDE2DD] rounded-lg border border-[#DDE2DD] bg-[#F6F7F4] text-xs sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="p-3.5">
              <p className="text-[#5A6661]">Applicant and shop</p>
              <p className="mt-1 font-semibold">{applicant.applicantName}</p>
              <p className="text-[#5A6661]">{applicant.shopName}</p>
            </div>
            <div className="p-3.5">
              <p className="text-[#5A6661]">Location and tenure</p>
              <p className="mt-1 font-semibold">{applicant.area}</p>
              <p className="text-[#5A6661]">{applicant.yearsOperating} years active</p>
            </div>
            <div className="p-3.5">
              <p className="text-[#5A6661]">Weighted confidence</p>
              <p className="font-mono tabular-nums mt-1 text-base font-bold">
                {applicant.pillars.weightedConfidence}%
              </p>
              <p className="text-[#5A6661]">45 / 35 / 20 signal model</p>
            </div>
            <div className="p-3.5">
              <p className="text-[#5A6661]">Recommended limit</p>
              <p className="font-mono tabular-nums mt-1 text-base font-bold text-[#0E5A47]">
                {formatBdt(applicant.credit.recommendedLimitBdt)}
              </p>
              <p className="text-[#5A6661]">{applicant.credit.trancheType}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-[#DDE2DD] p-3.5">
              <p className="text-xs font-medium text-[#5A6661]">
                12-month calibrated PD
              </p>
              <p className="font-mono tabular-nums mt-1 text-xl font-bold">
                {applicant.credit.calibratedPdPct}%
              </p>
              <p className="font-mono tabular-nums mt-1 text-xs text-[#5A6661]">
                ECL: {formatBdt(applicant.credit.eclStandardBdt)} reduced to{' '}
                <strong className="text-[#0E5A47]">
                  {formatBdt(applicant.credit.eclWithCgsBdt)}
                </strong>{' '}
                with CGS
              </p>
            </div>
            <div className="rounded-lg border border-[#DDE2DD] p-3.5">
              <p className="text-xs font-medium text-[#5A6661]">
                Downside coverage (P25)
              </p>
              <p className="font-mono tabular-nums mt-1 text-xl font-bold">
                {applicant.credit.downsideDscr}x DSCR
              </p>
              <p className="font-mono tabular-nums mt-1 text-xs text-[#5A6661]">
                Installment: {formatBdt(applicant.credit.recommendedInstallmentBdt)} ({applicant.credit.installmentFrequency})
              </p>
            </div>
            <div className="rounded-lg border border-[#DDE2DD] p-3.5">
              <p className="text-xs font-medium text-[#5A6661]">
                CGS guarantee status
              </p>
              <p className="mt-1 text-sm font-semibold">
                {applicant.credit.cgsEligible
                  ? applicant.isWomanLed
                    ? 'Eligible — Woman SME (up to ৳25L)'
                    : 'Eligible — General CMSME (up to ৳5L)'
                  : 'Ineligible (risk hold)'}
              </p>
              <p className="font-mono tabular-nums mt-1 text-xs text-[#5A6661]">
                LGD shifts {applicant.credit.lgdPct}% to {applicant.credit.cgsLgdPct}%
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold text-[#5A6661]">
              Verification and consistency checks
            </h3>
            <ul className="space-y-1.5 text-xs text-[#121A17]">
              <li>
                <strong>Statement checksum:</strong>{' '}
                {applicant.forensics.pdfChecksumDetail}
              </li>
              <li>
                <strong>Circular transfer check:</strong>{' '}
                {applicant.forensics.washTradeDetail}
              </li>
              <li>
                <strong>Shop-meter linkage:</strong>{' '}
                {applicant.forensics.entityLinkDetail}
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold text-[#5A6661]">
              Decision audit trail
            </h3>
            <div className="divide-y divide-[#DDE2DD] rounded-lg border border-[#DDE2DD] bg-[#F6F7F4] text-xs">
              {applicant.auditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start justify-between gap-4 px-3.5 py-2.5"
                >
                  <div>
                    <span className="font-semibold">{entry.action}</span>{' '}
                    <span className="text-[#5A6661]">by {entry.actor}</span>
                    <p className="mt-0.5 text-[#5A6661]">{entry.note}</p>
                  </div>
                  <span className="shrink-0 text-[#5A6661]">{entry.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
