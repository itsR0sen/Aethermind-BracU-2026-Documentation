import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  HelpCircle,
  Lock,
  Plus,
  Search,
  XCircle,
} from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { formatBdt, getRoutingMeta } from '../../utils/formatters';
import { OfficerIntakeModal } from './OfficerIntakeModal';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('DEFAULT');
  const [officerNote, setOfficerNote] = useState('');
  const [adjustedLimit, setAdjustedLimit] = useState('');
  const [requiredDocType, setRequiredDocType] = useState(
    'Updated challan or utility bill'
  );
  const [validationMsg, setValidationMsg] = useState('');
  const [intakeOpen, setIntakeOpen] = useState(false);

  useEffect(() => {
    setAdjustedLimit(String(selectedApplicant.credit.recommendedLimitBdt || ''));
    setValidationMsg('');
  }, [selectedApplicant.id, selectedApplicant.credit.recommendedLimitBdt]);

  const counts = useMemo(() => {
    const hitl = applicants.filter(
      (a) =>
        a.routingBand === 'NEEDS_HUMAN_CONFIRMATION' ||
        a.routingBand === 'CLARIFICATION_REQUESTED'
    ).length;
    const fast = applicants.filter((a) => a.routingBand === 'FAST_TRACK').length;
    const fraud = applicants.filter(
      (a) =>
        a.routingBand === 'FRAUD_FLAGGED' || a.routingBand === 'POLICY_BLOCKED'
    ).length;
    return { hitl, fast, fraud };
  }, [applicants]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = applicants.filter((a) => {
      if (
        filter === 'HITL' &&
        a.routingBand !== 'NEEDS_HUMAN_CONFIRMATION' &&
        a.routingBand !== 'CLARIFICATION_REQUESTED'
      ) {
        return false;
      }
      if (filter === 'FAST_TRACK' && a.routingBand !== 'FAST_TRACK') return false;
      if (
        filter === 'FRAUD' &&
        a.routingBand !== 'FRAUD_FLAGGED' &&
        a.routingBand !== 'POLICY_BLOCKED'
      ) {
        return false;
      }
      if (
        filter === 'DECIDED' &&
        a.routingBand !== 'APPROVED_FULL' &&
        a.routingBand !== 'APPROVED_STARTER' &&
        a.routingBand !== 'DECLINED'
      ) {
        return false;
      }

      if (q) {
        const hay = `${a.shopName} ${a.applicantName} ${a.phone} ${a.area}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'CONF_ASC') {
      return [...list].sort(
        (a, b) => a.pillars.weightedConfidence - b.pillars.weightedConfidence
      );
    }
    if (sortBy === 'PD_DESC') {
      return [...list].sort(
        (a, b) => b.credit.calibratedPdPct - a.credit.calibratedPdPct
      );
    }
    if (sortBy === 'AMT_DESC') {
      return [...list].sort(
        (a, b) => b.credit.requestedAmountBdt - a.credit.requestedAmountBdt
      );
    }
    return list;
  }, [applicants, filter, searchQuery, sortBy]);

  const activeMeta = getRoutingMeta(selectedApplicant.routingBand);
  const isFraud = selectedApplicant.routingBand === 'FRAUD_FLAGGED';
  const isPolicyBlocked = selectedApplicant.routingBand === 'POLICY_BLOCKED';
  const isHardBlocked = isFraud || isPolicyBlocked;

  const handleDecision = (decision) => {
    if (
      isHardBlocked &&
      (decision === 'APPROVE_STARTER' || decision === 'APPROVE_FULL')
    ) {
      setValidationMsg(
        'Policy guardrail: Fraud-flagged or <6m tenure files cannot be approved.'
      );
      return;
    }

    if (
      (decision === 'DECLINE' || decision === 'REQUEST_CLARIFICATION') &&
      officerNote.trim().length < 5
    ) {
      setValidationMsg(
        'Enter an audit note of at least 5 characters before logging a clarification or decline.'
      );
      return;
    }

    const parsedLimit = Number(adjustedLimit);
    if (
      (decision === 'APPROVE_STARTER' || decision === 'APPROVE_FULL') &&
      parsedLimit > selectedApplicant.credit.maxSafeCapacityBdt
    ) {
      setValidationMsg(
        `Adjusted limit cannot exceed DSCR 1.4x safe ceiling (${formatBdt(
          selectedApplicant.credit.maxSafeCapacityBdt
        )}).`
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
          : 'Appraisal verified and approved for full limit.'),
      {
        adjustedLimitBdt: parsedLimit,
        requiredDocType,
      }
    );
    setOfficerNote('');
  };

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
          <p className="text-xs font-medium text-[#5A6661]">
            Blocked (fraud or policy)
          </p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#B91C1C]">
            {counts.fraud}
          </p>
          <p className="mt-1 text-xs text-[#5A6661]">
            Tamper, wash loop, or &lt;6m tenure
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
            Vs. BB 10-day norm &amp; ৳4,000 field audit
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
            <button
              type="button"
              onClick={() => setIntakeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0E5A47] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A4637]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New field appraisal</span>
            </button>
          </div>

          {/* Search & Sort Controls */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <div className="relative sm:col-span-7">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5A6661]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shop, owner, phone, area..."
                className="w-full rounded-md border border-[#DDE2DD] bg-white py-1.5 pl-8 pr-3 text-xs text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-md border border-[#DDE2DD] bg-white px-2.5 py-1.5 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none sm:col-span-5"
            >
              <option value="DEFAULT">Sort: Recent</option>
              <option value="CONF_ASC">Confidence: Low first</option>
              <option value="PD_DESC">Risk (PD): High first</option>
              <option value="AMT_DESC">Amount: High first</option>
            </select>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'HITL', label: 'Human review' },
              { id: 'FAST_TRACK', label: 'Fast-track' },
              { id: 'FRAUD', label: 'Blocked' },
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

          <div className="divide-y divide-[#DDE2DD] overflow-hidden rounded-lg border border-[#DDE2DD] bg-white">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#5A6661]">
                No applicants match the current filter or search query.
              </div>
            ) : (
              filtered.map((app) => {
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
                        <div className="flex flex-wrap items-center gap-1.5">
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
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                        />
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
              })
            )}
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
                  Utility &amp; tenure (35%)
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

            {/* Human Confirmation Checklist / Hard Hold Evidence */}
            {selectedApplicant.hitlChecklist.length > 0 && (
              <div
                className={`mt-5 rounded-md border p-4 ${
                  isHardBlocked
                    ? 'border-[#F3C2C2] bg-[#FDF0F0]'
                    : 'border-[#F2D49B] bg-[#FEF7E6]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4
                    className={`flex items-center gap-2 text-xs font-semibold ${
                      isHardBlocked ? 'text-[#991B1B]' : 'text-[#92400E]'
                    }`}
                  >
                    <AlertTriangle className="h-4 w-4" />
                    <span>
                      {isHardBlocked
                        ? 'Automated policy & fraud gate hold'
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
                          item.resolved
                            ? 'text-[#5A6661] line-through'
                            : 'font-medium'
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
                  Requested {formatBdt(selectedApplicant.credit.requestedAmountBdt)} · Safe ceiling{' '}
                  {formatBdt(selectedApplicant.credit.maxSafeCapacityBdt)}
                </span>
              </div>

              {isHardBlocked && (
                <div className="flex items-center gap-2 rounded-md border border-[#F3C2C2] bg-[#FDF0F0] px-3 py-2 text-xs font-medium text-[#991B1B]">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Approvals are locked by hard policy gate (fraud signal or &lt;6 months shop tenure). Only clarification or decline is permitted.
                  </span>
                </div>
              )}

              {!isHardBlocked && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5A6661]">
                      Approved limit override (max{' '}
                      {formatBdt(selectedApplicant.credit.maxSafeCapacityBdt)})
                    </label>
                    <input
                      type="number"
                      min="20000"
                      max={selectedApplicant.credit.maxSafeCapacityBdt}
                      step="5000"
                      value={adjustedLimit}
                      onChange={(e) => setAdjustedLimit(e.target.value)}
                      className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-1.5 text-xs font-semibold text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5A6661]">
                      Clarification document type (if requested)
                    </label>
                    <select
                      value={requiredDocType}
                      onChange={(e) => setRequiredDocType(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-1.5 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
                    >
                      <option value="Updated challan or utility bill">
                        Updated challan or utility bill
                      </option>
                      <option value="Clearer rent deed / landlord meter link">
                        Clearer rent deed / landlord meter link
                      </option>
                      <option value="Original selectable-text bKash/Nagad PDF">
                        Original selectable-text bKash/Nagad PDF
                      </option>
                    </select>
                  </div>
                </div>
              )}

              <textarea
                rows={2}
                value={officerNote}
                onChange={(e) => setOfficerNote(e.target.value)}
                placeholder="Add officer verification note (required for clarification or decline)..."
                className="w-full rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-3 py-2 text-xs text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:bg-white focus:outline-none"
              />

              {validationMsg && (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {validationMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isHardBlocked}
                  onClick={() => handleDecision('APPROVE_STARTER')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0E5A47] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A4637] disabled:cursor-not-allowed disabled:bg-[#C6CFCB]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Confirm starter limit</span>
                </button>

                <button
                  type="button"
                  disabled={isHardBlocked}
                  onClick={() => handleDecision('APPROVE_FULL')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#0E5A47] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E5A47] hover:bg-[#EAF3F0] disabled:cursor-not-allowed disabled:border-[#DDE2DD] disabled:text-[#8B9590]"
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

      <OfficerIntakeModal
        isOpen={intakeOpen}
        onClose={() => setIntakeOpen(false)}
      />
    </div>
  );
};
