import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { formatBdt, getRoutingMeta } from '../../utils/formatters';

export const ApplicantsQueue = () => {
  const {
    applicants,
    setSelectedApplicantId,
    selectedApplicant,
    setOfficerTab,
    setPdfModalApplicantId,
    toggleChecklistItem,
    submitHitlDecision,
  } = useLoanScout();

  const [filter, setFilter] = useState('ALL');
  const [officerNote, setOfficerNote] = useState('');
  const [validationMsg, setValidationMsg] = useState('');

  const counts = useMemo(() => {
    const hitl = applicants.filter(
      (a) => a.routingBand === 'NEEDS_HUMAN_CONFIRMATION'
    ).length;
    const fast = applicants.filter((a) => a.routingBand === 'FAST_TRACK').length;
    const fraud = applicants.filter(
      (a) => a.routingBand === 'FRAUD_FLAGGED'
    ).length;
    return { hitl, fast, fraud };
  }, [applicants]);

  const filtered = useMemo(() => {
    return applicants.filter((a) => {
      if (filter === 'HITL') return a.routingBand === 'NEEDS_HUMAN_CONFIRMATION';
      if (filter === 'FAST_TRACK') return a.routingBand === 'FAST_TRACK';
      if (filter === 'FRAUD') return a.routingBand === 'FRAUD_FLAGGED';
      if (filter === 'DECIDED')
        return (
          a.routingBand === 'APPROVED_FULL' ||
          a.routingBand === 'APPROVED_STARTER' ||
          a.routingBand === 'DECLINED'
        );
      return true;
    });
  }, [applicants, filter]);

  const handleDecision = (decision) => {
    if (
      (decision === 'DECLINE' || decision === 'REQUEST_CLARIFICATION') &&
      officerNote.trim().length < 5
    ) {
      setValidationMsg(
        'Enter an audit note of at least 5 characters before logging a clarification or decline.'
      );
      return;
    }
    setValidationMsg('');
    submitHitlDecision(
      selectedApplicant.id,
      decision,
      officerNote ||
        (decision === 'APPROVE_STARTER'
          ? 'Checklist verified; starter limit confirmed by officer.'
          : 'Appraisal verified and approved for full limit.')
    );
    setOfficerNote('');
  };

  const activeMeta = getRoutingMeta(selectedApplicant.routingBand);
  const isFraud = selectedApplicant.routingBand === 'FRAUD_FLAGGED';

  return (
    <div className="space-y-6">
      {/* Unified 4-Column Triage Strip */}
      <div className="grid grid-cols-1 divide-y divide-[#DDE2DD] rounded-lg border border-[#DDE2DD] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="bg-[#FEF7E6]/50 p-4 sm:p-5">
          <p className="text-xs font-medium text-[#92400E]">
            Pending human confirmation
          </p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {counts.hitl}
          </p>
          <p className="mt-1 text-xs text-[#5A6661]">
            Moderate confidence (40–74%)
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">Fast-track ready</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#0E5A47]">
            {counts.fast}
          </p>
          <p className="mt-1 text-xs text-[#5A6661]">
            Confidence 75%+ and DSCR 1.4x+
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">Fraud flagged</p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#B91C1C]">
            {counts.fraud}
          </p>
          <p className="mt-1 text-xs text-[#5A6661]">
            Tamper or circular loop detected
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">
            Average appraisal time
          </p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            4.2 min
          </p>
          <p className="mt-1 text-xs text-[#0E5A47]">
            Compared to ৳4,000 manual field audit
          </p>
        </div>
      </div>

      {/* Master-Detail Triage Pane */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-3 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#121A17]">
              Applicants ({filtered.length})
            </h2>
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'HITL', label: 'Human review' },
                { id: 'FAST_TRACK', label: 'Fast-track' },
                { id: 'FRAUD', label: 'Fraud' },
                { id: 'DECIDED', label: 'Decided' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    filter === f.id
                      ? 'bg-[#0E5A47] text-white'
                      : 'border border-[#DDE2DD] bg-white text-[#5A6661] hover:text-[#121A17]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#DDE2DD] overflow-hidden rounded-lg border border-[#DDE2DD] bg-white">
            {filtered.map((app) => {
              const meta = getRoutingMeta(app.routingBand);
              const selected = app.id === selectedApplicant.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setSelectedApplicantId(app.id);
                    setValidationMsg('');
                  }}
                  className={`w-full border-l-2 p-4 text-left transition ${
                    selected
                      ? 'border-l-[#0E5A47] bg-[#F6F7F4]'
                      : 'border-l-transparent bg-white hover:bg-[#F6F7F4]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#121A17]">
                          {app.shopName}
                        </span>
                        {app.isWomanLed && (
                          <span className="rounded-sm bg-[#EAF3F0] px-1.5 py-0.5 text-[11px] font-medium text-[#0E5A47]">
                            Woman-led
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#5A6661]">
                        {app.applicantName}, {app.area}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                      {meta.label}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[#5A6661]">Confidence</span>
                      <p className="font-mono tabular-nums font-semibold text-[#121A17]">
                        {app.pillars.weightedConfidence}%
                      </p>
                    </div>
                    <div>
                      <span className="text-[#5A6661]">12m default risk</span>
                      <p className="font-mono tabular-nums font-semibold text-[#121A17]">
                        {app.credit.calibratedPdPct}%
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[#5A6661]">Safe limit</span>
                      <p className="font-mono tabular-nums font-semibold text-[#121A17]">
                        {formatBdt(app.credit.recommendedLimitBdt)}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Workbench */}
        <div className="lg:col-span-7">
          <div className="rounded-lg border border-[#DDE2DD] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DDE2DD] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-[#121A17]">
                    {selectedApplicant.shopName}
                  </h3>
                  <span
                    className={`rounded-sm border px-2 py-0.5 text-xs font-medium ${activeMeta.badgeClass}`}
                  >
                    {activeMeta.label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5A6661]">
                  {selectedApplicant.applicantName} ({selectedApplicant.phone}) —{' '}
                  {selectedApplicant.shopCategory}, {selectedApplicant.area}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPdfModalApplicantId(selectedApplicant.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DDE2DD] bg-white px-3 py-1.5 text-xs font-semibold text-[#121A17] hover:bg-[#F1F3EF]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Appraisal PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOfficerTab('dossier')}
                  className="rounded-md bg-[#0E5A47] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A4637]"
                >
                  Open full dossier
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-md bg-[#F6F7F4] p-3.5">
              <p className="text-xs font-semibold text-[#5A6661]">
                Assessment summary
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#121A17]">
                {selectedApplicant.aiNarrative}
              </p>
            </div>

            {/* 45 / 35 / 20 Strip */}
            <div className="mt-4 grid grid-cols-3 divide-x divide-[#DDE2DD] rounded-md border border-[#DDE2DD]">
              <div className="p-3">
                <span className="text-xs text-[#5A6661]">MFS trail (45%)</span>
                <p className="font-mono tabular-nums mt-1 text-base font-semibold text-[#121A17]">
                  {selectedApplicant.pillars.mfsScore}/100
                </p>
              </div>
              <div className="p-3">
                <span className="text-xs text-[#5A6661]">
                  Utility & tenure (35%)
                </span>
                <p className="font-mono tabular-nums mt-1 text-base font-semibold text-[#121A17]">
                  {selectedApplicant.pillars.utilityTenureScore}/100
                </p>
              </div>
              <div className="p-3">
                <span className="text-xs text-[#5A6661]">Challans (20%)</span>
                <p className="font-mono tabular-nums mt-1 text-base font-semibold text-[#121A17]">
                  {selectedApplicant.pillars.challanScore}/100
                </p>
              </div>
            </div>

            {/* Human Confirmation Checklist */}
            {selectedApplicant.hitlChecklist.length > 0 && (
              <div
                className={`mt-5 rounded-md border p-4 ${
                  isFraud
                    ? 'border-[#F3C2C2] bg-[#FDF0F0]'
                    : 'border-[#F2D49B] bg-[#FEF7E6]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4
                    className={`flex items-center gap-2 text-xs font-semibold ${
                      isFraud ? 'text-[#991B1B]' : 'text-[#92400E]'
                    }`}
                  >
                    <AlertTriangle className="h-4 w-4" />
                    <span>
                      {isFraud
                        ? 'Automated fraud hold evidence'
                        : 'Human confirmation checklist'}
                    </span>
                  </h4>
                  <span className="font-mono tabular-nums text-xs font-medium text-[#5A6661]">
                    Confidence {selectedApplicant.pillars.weightedConfidence}%
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {selectedApplicant.hitlChecklist.map((item) => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded border border-[#DDE2DD] bg-white p-2.5 text-xs text-[#121A17]"
                    >
                      <input
                        type="checkbox"
                        checked={item.resolved}
                        onChange={() =>
                          toggleChecklistItem(selectedApplicant.id, item.id)
                        }
                        className="mt-0.5 h-4 w-4 accent-[#0E5A47]"
                      />
                      <span
                        className={
                          item.resolved ? 'line-through text-[#5A6661]' : 'font-medium'
                        }
                      >
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Loan Decision Controls */}
            <div className="mt-5 space-y-3 border-t border-[#DDE2DD] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#121A17]">
                  Loan status action
                </span>
                <span className="font-mono tabular-nums text-[#5A6661]">
                  Requested {formatBdt(selectedApplicant.credit.requestedAmountBdt)} / Safe{' '}
                  {formatBdt(selectedApplicant.credit.recommendedLimitBdt)}
                </span>
              </div>

              <textarea
                rows={2}
                value={officerNote}
                onChange={(e) => setOfficerNote(e.target.value)}
                placeholder="Add officer verification note (required for clarification or decline)..."
                className="w-full rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-3 py-2 text-xs text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:bg-white focus:outline-none"
              />

              {validationMsg && (
                <p className="text-xs font-medium text-[#B91C1C]">{validationMsg}</p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDecision('APPROVE_STARTER')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0E5A47] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A4637]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Confirm starter limit</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDecision('APPROVE_FULL')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#0E5A47] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E5A47] hover:bg-[#EAF3F0]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Approve full limit</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDecision('REQUEST_CLARIFICATION')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-xs font-semibold text-[#121A17] hover:bg-[#F1F3EF]"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#5A6661]" />
                  <span>Request clarification</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDecision('DECLINE')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#F3C2C2] bg-[#FDF0F0] px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FCE3E3]"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Decline application</span>
                </button>
              </div>
            </div>

            {/* Audit Trail */}
            <div className="mt-5 border-t border-[#DDE2DD] pt-4">
              <h4 className="mb-2 text-xs font-semibold text-[#5A6661]">
                Decision audit log
              </h4>
              <div className="divide-y divide-[#DDE2DD] rounded-md border border-[#DDE2DD] bg-[#F6F7F4]">
                {selectedApplicant.auditLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-3 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#121A17]">
                        {entry.action}
                      </span>{' '}
                      <span className="text-[#5A6661]">by {entry.actor}</span>
                      <p className="mt-0.5 text-[#5A6661]">{entry.note}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#5A6661]">
                      {entry.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
