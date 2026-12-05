import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLoanScout } from '../../context/LoanScoutContext';
import { formatBdt, formatBdtCompact, getRoutingMeta } from '../../utils/formatters';
import {
  FORMAL_CMSME_APR_PCT,
  INFORMAL_MAHAJAN_APR_PCT,
} from '../../utils/underwritingEngine';

export const PortfolioImpactTab = () => {
  const { applicants, ewsBorrowers, setSelectedApplicantId, setOfficerTab } =
    useLoanScout();

  const metrics = useMemo(() => {
    const approvedApps = applicants.filter(
      (a) =>
        a.routingBand === 'APPROVED_FULL' ||
        a.routingBand === 'APPROVED_STARTER' ||
        a.loanLedger?.isActive
    );

    const capitalFromApps = approvedApps.reduce(
      (sum, a) =>
        sum + (a.loanLedger?.creditLimitBdt || a.credit.recommendedLimitBdt || 0),
      0
    );
    const unlinkedEwsCapital = ewsBorrowers
      .filter((b) => !b.linkedApplicantId)
      .reduce((sum, b) => sum + (b.loanAmountBdt || 0), 0);

    const totalCollateralFreeBdt = capitalFromApps + unlinkedEwsCapital;

    const womanLedCount = applicants.filter((a) => a.isWomanLed).length;
    const womanLedPct =
      applicants.length > 0
        ? Math.round((womanLedCount / applicants.length) * 100)
        : 0;
    const newlyFormalizedCount = applicants.filter(
      (a) => a.isFirstFormalLoan && a.routingBand !== 'FRAUD_FLAGGED' && a.routingBand !== 'POLICY_BLOCKED'
    ).length;

    const starterEligibleOrActive = applicants.filter(
      (a) =>
        a.routingBand === 'APPROVED_STARTER' ||
        a.routingBand === 'APPROVED_FULL' ||
        a.loanLedger?.isActive
    );
    const graduatedCount = starterEligibleOrActive.filter(
      (a) => a.loanLedger?.graduatedToFull || a.routingBand === 'APPROVED_FULL'
    ).length;
    const graduationRatePct =
      starterEligibleOrActive.length > 0
        ? Math.round((graduatedCount / starterEligibleOrActive.length) * 100)
        : 0;

    const rateSpread = (INFORMAL_MAHAJAN_APR_PCT - FORMAL_CMSME_APR_PCT) / 100;
    const annualInterestSavedBdt = Math.round(totalCollateralFreeBdt * rateSpread);

    const alertedBorrowers = ewsBorrowers.filter(
      (b) => b.originallyAlerted || b.status !== 'GREEN'
    );
    const stabilizedCount = alertedBorrowers.filter(
      (b) => Boolean(b.interventionApplied) || b.status === 'GREEN'
    ).length;
    const stabilizationPct =
      alertedBorrowers.length > 0
        ? Math.round((stabilizedCount / alertedBorrowers.length) * 100)
        : 100;

    const blockedCount = applicants.filter(
      (a) => a.routingBand === 'FRAUD_FLAGGED' || a.routingBand === 'POLICY_BLOCKED'
    ).length;

    const eclWithoutCgs = applicants.reduce(
      (sum, a) => sum + (a.credit.eclStandardBdt || 0),
      0
    );
    const eclWithCgs = applicants.reduce(
      (sum, a) => sum + (a.credit.eclWithCgsBdt || 0),
      0
    );

    const routingBreakdown = [
      {
        band: 'Fast-Track / Approved',
        count: applicants.filter(
          (a) =>
            a.routingBand === 'FAST_TRACK' ||
            a.routingBand === 'APPROVED_FULL' ||
            a.routingBand === 'APPROVED_STARTER'
        ).length,
        color: '#0E5A47',
      },
      {
        band: 'Human Review',
        count: applicants.filter(
          (a) =>
            a.routingBand === 'NEEDS_HUMAN_CONFIRMATION' ||
            a.routingBand === 'CLARIFICATION_REQUESTED'
        ).length,
        color: '#B45309',
      },
      {
        band: 'Blocked / Declined',
        count: applicants.filter(
          (a) =>
            a.routingBand === 'FRAUD_FLAGGED' ||
            a.routingBand === 'POLICY_BLOCKED' ||
            a.routingBand === 'DECLINED'
        ).length,
        color: '#B91C1C',
      },
    ];

    return {
      totalCollateralFreeBdt,
      womanLedCount,
      womanLedPct,
      newlyFormalizedCount,
      graduationRatePct,
      graduatedCount,
      starterTotal: starterEligibleOrActive.length,
      annualInterestSavedBdt,
      stabilizationPct,
      stabilizedCount,
      alertedTotal: alertedBorrowers.length,
      blockedCount,
      eclWithoutCgs,
      eclWithCgs,
      routingBreakdown,
    };
  }, [applicants, ewsBorrowers]);

  return (
    <div className="space-y-6">
      {/* Live 4-KPI Impact Ledger Strip */}
      <div className="grid grid-cols-1 divide-y divide-[#DDE2DD] rounded-lg border border-[#DDE2DD] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">
            Collateral-free capital unlocked
          </p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#0E5A47]">
            {formatBdtCompact(metrics.totalCollateralFreeBdt)}
          </p>
          <p className="font-mono tabular-nums mt-1 text-xs text-[#5A6661]">
            Graduation rate: {metrics.graduationRatePct}% ({metrics.graduatedCount}/
            {metrics.starterTotal})
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">
            Women-led &amp; newly formalized
          </p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {metrics.womanLedPct}% women
          </p>
          <p className="font-mono tabular-nums mt-1 text-xs text-[#0E5A47]">
            Target ≥30% · {metrics.newlyFormalizedCount} first-time formal files
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">
            Predatory interest avoided (yr)
          </p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#121A17]">
            {formatBdtCompact(metrics.annualInterestSavedBdt)}
          </p>
          <p className="font-mono tabular-nums mt-1 text-xs text-[#5A6661]">
            {FORMAL_CMSME_APR_PCT}% formal vs. {INFORMAL_MAHAJAN_APR_PCT}% mahajan
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5A6661]">
            Pre-NPL distress stabilized
          </p>
          <p className="font-mono tabular-nums mt-2 text-2xl font-semibold text-[#0E5A47]">
            {metrics.stabilizationPct}%
          </p>
          <p className="font-mono tabular-nums mt-1 text-xs text-[#5A6661]">
            {metrics.stabilizedCount}/{metrics.alertedTotal} alerted accounts ·{' '}
            {metrics.blockedCount} blocked at gate
          </p>
        </div>
      </div>

      {/* Portfolio Routing Chart + IFRS-9 CGS Capital Relief */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#DDE2DD] bg-white p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between border-b border-[#DDE2DD] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#121A17]">
                Live underwriting portfolio mix
              </h2>
              <p className="mt-0.5 text-xs text-[#5A6661]">
                Updates automatically as applications, clarifications, and field appraisals occur
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs font-semibold text-[#121A17]">
              {applicants.length} total dossiers
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.routingBreakdown} barSize={44}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E5E9E6"
                  vertical={false}
                />
                <XAxis
                  dataKey="band"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#5A6661' }}
                />
                <YAxis
                  allowDecimals={false}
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
                <Bar dataKey="count" name="Applications" radius={[4, 4, 0, 0]}>
                  {metrics.routingBreakdown.map((entry) => (
                    <Cell key={entry.band} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-[#DDE2DD] bg-white p-5 lg:col-span-5">
          <div>
            <h2 className="text-sm font-semibold text-[#121A17]">
              IFRS-9 &amp; UN SDG 8.3 / 8.10 impact summary
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5A6661]">
              Live provisioning relief achieved by pairing calibrated PD scoring with Bangladesh Bank Credit Guarantee Scheme (80% coverage).
            </p>

            <div className="mt-4 divide-y divide-[#DDE2DD] rounded-md border border-[#DDE2DD] bg-[#F6F7F4] text-xs">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-[#5A6661]">Standard IFRS-9 ECL (unsecured)</span>
                <span className="font-mono tabular-nums font-semibold text-[#121A17]">
                  {formatBdt(metrics.eclWithoutCgs)}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-[#5A6661]">Post-CGS IFRS-9 ECL (20% LGD)</span>
                <span className="font-mono tabular-nums font-semibold text-[#0E5A47]">
                  {formatBdt(metrics.eclWithCgs)}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-[#5A6661]">Provisioning capital released</span>
                <span className="font-mono tabular-nums font-bold text-[#0B3B32]">
                  {formatBdt(Math.max(0, metrics.eclWithoutCgs - metrics.eclWithCgs))}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-md border border-[#B7D6CB] bg-[#EAF3F0] p-3.5 text-xs text-[#0B3B32]">
            <p className="font-semibold">
              SDG 8.3.1 &amp; 8.10.2 live tracking
            </p>
            <p className="mt-1 leading-relaxed">
              Every approved shopkeeper facility, clean repayment graduation, and pre-90d EWS intervention recalculates these institutional metrics in real time.
            </p>
          </div>
        </div>
      </div>

      {/* Live Portfolio Inclusion Table */}
      <div className="rounded-lg border border-[#DDE2DD] bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#121A17]">
            Appraised enterprises ledger ({applicants.length})
          </h3>
          <span className="text-xs text-[#5A6661]">
            Click any shop to inspect its full dossier
          </span>
        </div>

        <div className="overflow-x-auto rounded-md border border-[#DDE2DD]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DDE2DD] bg-[#F6F7F4] text-[#5A6661]">
              <tr>
                <th className="px-3.5 py-2.5 font-medium">Enterprise &amp; owner</th>
                <th className="px-3.5 py-2.5 font-medium">Inclusion profile</th>
                <th className="px-3.5 py-2.5 font-medium">Status</th>
                <th className="px-3.5 py-2.5 font-medium">Safe / approved limit</th>
                <th className="px-3.5 py-2.5 font-medium">Est. annual interest saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE2DD]">
              {applicants.map((app) => {
                const meta = getRoutingMeta(app.routingBand);
                const activeLimit =
                  app.loanLedger?.creditLimitBdt || app.credit.recommendedLimitBdt || 0;
                const savedYr = Math.round(
                  activeLimit *
                    ((INFORMAL_MAHAJAN_APR_PCT - FORMAL_CMSME_APR_PCT) / 100)
                );

                return (
                  <tr
                    key={app.id}
                    onClick={() => {
                      setSelectedApplicantId(app.id);
                      setOfficerTab('dossier');
                    }}
                    className="cursor-pointer transition hover:bg-[#F6F7F4]"
                  >
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-[#121A17]">{app.shopName}</p>
                      <p className="text-[11px] text-[#5A6661]">
                        {app.applicantName}, {app.area}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5 text-[#5A6661]">
                      {app.isWomanLed ? 'Woman-led' : 'General CMSME'}
                      {app.isFirstFormalLoan ? ' · First formal loan' : ''}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span
                        className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="font-mono tabular-nums px-3.5 py-2.5 font-semibold text-[#121A17]">
                      {formatBdt(activeLimit)}
                    </td>
                    <td className="font-mono tabular-nums px-3.5 py-2.5 font-semibold text-[#0E5A47]">
                      {savedYr > 0 ? formatBdt(savedYr) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
