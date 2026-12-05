import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_ACCOUNTS } from '../data/fixtures';
import { activeDataProvider } from '../services/dataProvider';
import {
  addDaysToIsoDate,
  buildRepaymentSchedule,
  checkDuplicateChallan,
  computeInstallmentAmount,
  FORMAL_CMSME_APR_PCT,
  INFORMAL_MAHAJAN_APR_PCT,
  recomputeApplicantUnderwriting,
} from '../utils/underwritingEngine';

const LoanScoutContext = createContext(null);

export const LoanScoutProvider = ({ children }) => {
  const initial = useMemo(() => activeDataProvider.loadInitialSnapshot(), []);

  // Auth & Authorization State
  const [currentUser, setCurrentUser] = useState(initial.currentUser || null);
  const [requestedSection, setRequestedSection] = useState(
    initial.currentUser?.role || null
  );
  const [registeredAccounts, setRegisteredAccounts] = useState(
    initial.registeredAccounts || []
  );

  // Navigation & Language State
  const [shopkeeperTab, setShopkeeperTab] = useState('overview');
  const [officerTab, setOfficerTab] = useState('queue');
  const [language, setLanguage] = useState(initial.language || 'en');

  // Domain Data State
  const [applicants, setApplicants] = useState(initial.applicants);
  const [selectedApplicantId, setSelectedApplicantId] = useState(
    initial.applicants[0]?.id || 'app-karim'
  );
  const [ewsBorrowers, setEwsBorrowers] = useState(initial.ewsBorrowers);
  const [selectedEwsId, setSelectedEwsId] = useState(
    initial.ewsBorrowers[0]?.id || 'ews-rafiq'
  );
  const [shockSimulated, setShockSimulated] = useState(false);
  const [shopkeeperBusinessTrend] = useState(initial.shopkeeperBusinessTrend);
  const [pdfModalApplicantId, setPdfModalApplicantId] = useState(null);

  // Persist snapshot changes to localStorage
  useEffect(() => {
    activeDataProvider.saveSnapshot({
      applicants,
      ewsBorrowers,
      shopkeeperBusinessTrend,
      registeredAccounts,
      currentUser,
      language,
    });
  }, [
    applicants,
    ewsBorrowers,
    shopkeeperBusinessTrend,
    registeredAccounts,
    currentUser,
    language,
  ]);

  const selectedApplicant = useMemo(
    () => applicants.find((a) => a.id === selectedApplicantId) ?? applicants[0],
    [applicants, selectedApplicantId]
  );

  const activeShopkeeperRecord = useMemo(() => {
    if (!currentUser || currentUser.role !== 'shopkeeper') {
      return applicants[0];
    }
    return (
      applicants.find((a) => a.id === currentUser.linkedApplicantId) ??
      applicants[0]
    );
  }, [applicants, currentUser]);

  const pendingHitlCount = useMemo(
    () =>
      applicants.filter((a) => a.routingBand === 'NEEDS_HUMAN_CONFIRMATION')
        .length,
    [applicants]
  );

  // --- Auth Actions ---
  const loginDemo = (role) => {
    if (role === 'shopkeeper') {
      setCurrentUser({ ...DEMO_ACCOUNTS.shopkeeper });
      setRequestedSection('shopkeeper');
      setShopkeeperTab('overview');
    } else {
      setCurrentUser({ ...DEMO_ACCOUNTS.officer });
      setRequestedSection('officer');
      setOfficerTab('queue');
    }
  };

  const loginWithCredentials = (role, identifier, secret) => {
    if (!identifier.trim() || !secret.trim()) {
      return { ok: false, error: 'Please enter both ID/Phone and PIN/Password.' };
    }

    const customMatch = registeredAccounts.find(
      (acc) =>
        acc.role === role &&
        (acc.phone === identifier.trim() || acc.email === identifier.trim())
    );

    if (customMatch) {
      if (customMatch.secret !== secret.trim()) {
        return { ok: false, error: 'Incorrect PIN or Password.' };
      }
      setCurrentUser(customMatch.user);
      setRequestedSection(role);
      return { ok: true };
    }

    if (role === 'shopkeeper') {
      const user = {
        ...DEMO_ACCOUNTS.shopkeeper,
        phone: identifier.trim(),
      };
      setCurrentUser(user);
      setRequestedSection('shopkeeper');
      return { ok: true };
    }

    const user = {
      ...DEMO_ACCOUNTS.officer,
      email: identifier.trim(),
    };
    setCurrentUser(user);
    setRequestedSection('officer');
    return { ok: true };
  };

  const registerAccount = ({
    role,
    name,
    identifier,
    secret,
    orgOrShopName,
    area,
    yearsOperating,
  }) => {
    if (!name.trim() || !identifier.trim() || !secret.trim()) {
      return { ok: false, error: 'Please fill in all required fields.' };
    }

    if (role === 'shopkeeper') {
      const newAppId = `app-reg-${Date.now()}`;
      const parsedTenure = Math.max(0.1, Number(yearsOperating) || 1.5);
      const baseTemplate = structuredClone(initial.applicants[0]);

      const draftApplicant = {
        ...baseTemplate,
        id: newAppId,
        applicantName: name.trim(),
        phone: identifier.trim(),
        shopName: orgOrShopName.trim() || `${name.trim()}'s Store`,
        shopCategory: 'Retail Shop',
        area: area.trim() || 'Dhaka',
        nidNumber: 'Pending NID',
        isWomanLed: false,
        isFirstFormalLoan: true,
        yearsOperating: parsedTenure,
        submittedAt: 'Registered (Draft)',
        routingBand: parsedTenure < 0.5 ? 'POLICY_BLOCKED' : 'NEEDS_HUMAN_CONFIRMATION',
        clarificationRequest: null,
        aiNarrative:
          'New shopkeeper registration. Upload electricity bills, wholesale challans, and MFS/occupancy proof to compute full underwriting.',
        documents: {
          mfsDoc: null,
          occupancyDoc: null,
        },
        pillars: {
          mfsScore: 0,
          mfsNote: 'Awaiting MFS statement or 100%-cash declaration.',
          utilityTenureScore: 18,
          utilityTenureNote: 'Awaiting electricity bill or prepaid recharge records.',
          challanScore: 0,
          challanNote: 'No wholesale challans uploaded yet.',
          weightedConfidence: 6,
        },
        mfs: {
          provider: 'Not attached yet',
          accountType: 'Personal',
          totalInflowBdt: 0,
          retailSalesBdt: 0,
          eveningAgentCashInBdt: 0,
          supplierOutflowBdt: 0,
          utilityOutflowBdt: 0,
          personalRemittanceExcludedBdt: 0,
          washTradeStrippedBdt: 0,
        },
        forensics: {
          ...baseTemplate.forensics,
          pdfChecksumPassed: true,
          pdfChecksumDetail: 'Awaiting statement upload for checksum verification.',
          washTradeDetected: false,
          washTradeDetail: 'No circular loops detected.',
          entityLinkStatus: 'PARTIAL_MATCH',
          entityLinkDetail: 'Awaiting rent deed or trade license upload.',
          meterNumber: 'Pending',
          monthlyKwhAvg: 0,
          onTimeStreakMonths: 0,
          challans: [],
          utilityBills: [],
        },
        washGraph: {
          authenticityScore: 80,
          counterpartyEntropy: 'Pending statement upload',
          nodes: [
            { id: 'app', label: orgOrShopName.trim() || 'Shop', role: 'applicant', x: 180, y: 120 },
          ],
          edges: [],
        },
        loanLedger: null,
        auditLog: [
          {
            id: `log-reg-${Date.now()}`,
            timestamp: 'Just now',
            actor: 'Shopkeeper Portal',
            action: 'ACCOUNT_CREATED',
            note: 'New shopkeeper registered; awaiting challan, utility bill & loan uploads.',
          },
        ],
      };

      const recomputed = recomputeApplicantUnderwriting(draftApplicant, applicants);
      setApplicants((prev) => [recomputed, ...prev]);

      const userObj = {
        role: 'shopkeeper',
        name: name.trim(),
        phone: identifier.trim(),
        shopName: recomputed.shopName,
        area: recomputed.area,
        linkedApplicantId: newAppId,
      };
      setRegisteredAccounts((prev) => [
        ...prev,
        { role: 'shopkeeper', phone: identifier.trim(), secret: secret.trim(), user: userObj },
      ]);
      setCurrentUser(userObj);
      setRequestedSection('shopkeeper');
      setShopkeeperTab('challans');
      return { ok: true };
    }

    const userObj = {
      role: 'officer',
      name: name.trim(),
      email: identifier.trim(),
      officerId: `OFF-${Math.floor(1000 + Math.random() * 8999)}`,
      branch: orgOrShopName.trim() || 'Dhaka SME Hub',
    };
    setRegisteredAccounts((prev) => [
      ...prev,
      { role: 'officer', email: identifier.trim(), secret: secret.trim(), user: userObj },
    ]);
    setCurrentUser(userObj);
    setRequestedSection('officer');
    setOfficerTab('queue');
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setRequestedSection(null);
  };

  const navigateSection = (targetRole) => {
    setRequestedSection(targetRole);
  };

  // --- Shopkeeper Actions (Sync live to Bank Officer) ---
  const addChallanToShopkeeper = (challanInput) => {
    const targetId = activeShopkeeperRecord.id;
    const dupCheck = checkDuplicateChallan(challanInput, targetId, applicants);

    const newChallan = {
      id: `ch-${Date.now()}`,
      supplierName: challanInput.supplierName,
      supplierPhone: challanInput.supplierPhone || '01700-XXXXXX',
      date: challanInput.date,
      challanNo: challanInput.challanNo,
      amountBdt: Number(challanInput.amountBdt) || 0,
      ocrConfidence: challanInput.type === 'Printed DMS' ? 94 : 68,
      hashStatus: dupCheck.matchType,
      mfsCrossMatched: challanInput.type === 'Printed DMS' && !dupCheck.isDuplicate,
      type: challanInput.type,
      fileName: challanInput.fileName || null,
      previewUrl: challanInput.previewUrl || null,
    };

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== targetId) return app;
        const withChallan = {
          ...app,
          forensics: {
            ...app.forensics,
            challans: [newChallan, ...(app.forensics.challans || [])],
          },
          auditLog: [
            {
              id: `log-ch-${Date.now()}`,
              timestamp: 'Just now',
              actor: app.applicantName,
              action: dupCheck.isDuplicate ? 'DUPLICATE_CHALLAN_DETECTED' : 'CHALLAN_UPLOADED',
              note: dupCheck.isDuplicate
                ? `Flagged duplicate challan #${newChallan.challanNo} (${dupCheck.matchType}) from ${newChallan.supplierName}.`
                : `Added ${newChallan.type} challan #${newChallan.challanNo} (৳${newChallan.amountBdt}) from ${newChallan.supplierName}.`,
            },
            ...app.auditLog,
          ],
        };
        return recomputeApplicantUnderwriting(withChallan, prev);
      })
    );
  };

  const addUtilityBillToShopkeeper = (billInput) => {
    const targetId = activeShopkeeperRecord.id;
    const newBill = {
      id: `bill-${Date.now()}`,
      provider: billInput.provider,
      meterNumber: billInput.meterNumber,
      billingMonth: billInput.billingMonth,
      kwh: Number(billInput.kwh) || 0,
      amountBdt: Number(billInput.amountBdt) || 0,
      paidOnTime: billInput.receiptType !== 'Residential Bill',
      receiptType: billInput.receiptType,
      fileName: billInput.fileName || null,
      previewUrl: billInput.previewUrl || null,
    };

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== targetId) return app;
        const withBill = {
          ...app,
          forensics: {
            ...app.forensics,
            meterNumber: billInput.meterNumber || app.forensics.meterNumber,
            meterType: billInput.receiptType,
            utilityProvider: `${billInput.provider} (${billInput.receiptType})`,
            onTimeStreakMonths: (app.forensics.onTimeStreakMonths || 0) + 1,
            utilityBills: [newBill, ...(app.forensics.utilityBills || [])],
          },
          auditLog: [
            {
              id: `log-bill-${Date.now()}`,
              timestamp: 'Just now',
              actor: app.applicantName,
              action: 'UTILITY_RECEIPT_ADDED',
              note: `Added ${billInput.provider} bill for ${billInput.billingMonth} (${billInput.kwh} kWh, ৳${billInput.amountBdt}).`,
            },
            ...app.auditLog,
          ],
        };
        return recomputeApplicantUnderwriting(withBill, prev);
      })
    );
  };

  const submitShopkeeperLoanApplication = ({
    requestedAmountBdt,
    installmentFrequency,
    preferredMarketDay = 'Thursday',
    yearsOperating,
    isCashOnlyShop = false,
    mfsDoc,
    occupancyDoc,
    nidNumber,
    mfsSummary,
  }) => {
    const targetId = activeShopkeeperRecord.id;
    const reqAmt = Math.min(2500000, Math.max(20000, Number(requestedAmountBdt) || 150000));

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== targetId) return app;

        const nextYears =
          yearsOperating !== undefined && yearsOperating !== ''
            ? Number(yearsOperating)
            : app.yearsOperating;

        const nextMfs = isCashOnlyShop
          ? {
              provider: '100%-Cash Operation (Declared)',
              accountType: 'Cash Only',
              totalInflowBdt: 0,
              retailSalesBdt: 0,
              eveningAgentCashInBdt: 0,
              supplierOutflowBdt: 0,
              utilityOutflowBdt: app.mfs?.utilityOutflowBdt || 0,
              personalRemittanceExcludedBdt: 0,
              washTradeStrippedBdt: 0,
            }
          : {
              ...app.mfs,
              provider: mfsDoc?.rail || app.mfs.provider,
              accountType: mfsDoc?.rail?.includes('Merchant') ? 'Merchant' : 'Personal',
              retailSalesBdt: Number(mfsSummary?.retailSalesBdt ?? app.mfs.retailSalesBdt) || 0,
              eveningAgentCashInBdt:
                Number(mfsSummary?.eveningAgentCashInBdt ?? app.mfs.eveningAgentCashInBdt) || 0,
              supplierOutflowBdt:
                Number(mfsSummary?.supplierOutflowBdt ?? app.mfs.supplierOutflowBdt) || 0,
              totalInflowBdt:
                (Number(mfsSummary?.retailSalesBdt ?? app.mfs.retailSalesBdt) || 0) +
                (Number(mfsSummary?.eveningAgentCashInBdt ?? app.mfs.eveningAgentCashInBdt) || 0) +
                (Number(app.mfs.personalRemittanceExcludedBdt) || 0),
            };

        const nextApp = {
          ...app,
          yearsOperating: nextYears,
          nidNumber: nidNumber?.trim() || app.nidNumber,
          submittedAt: 'Just now (Submitted)',
          routingBand:
            app.routingBand === 'CLARIFICATION_REQUESTED'
              ? 'NEEDS_HUMAN_CONFIRMATION'
              : app.routingBand,
          documents: {
            mfsDoc: isCashOnlyShop
              ? { attached: false, isCashOnlyShop: true, rail: 'Cash Only' }
              : mfsDoc || app.documents?.mfsDoc,
            occupancyDoc: occupancyDoc || app.documents?.occupancyDoc,
          },
          mfs: nextMfs,
          forensics: {
            ...app.forensics,
            entityLinkStatus: occupancyDoc?.attached ? 'VERIFIED' : app.forensics.entityLinkStatus,
          },
          credit: {
            ...app.credit,
            requestedAmountBdt: reqAmt,
            installmentFrequency,
            preferredMarketDay,
          },
        };

        const recomputed = recomputeApplicantUnderwriting(nextApp, prev);
        recomputed.auditLog = [
          {
            id: `log-app-${Date.now()}`,
            timestamp: 'Just now',
            actor: app.applicantName,
            action: 'LOAN_APPLICATION_SUBMITTED',
            note: `Requested ৳${reqAmt.toLocaleString()} (${installmentFrequency}, ${preferredMarketDay} market day). ${
              isCashOnlyShop ? '100%-cash operation.' : ''
            } Confidence ${recomputed.pillars.weightedConfidence}%.`,
          },
          ...app.auditLog,
        ];
        return recomputed;
      })
    );
    setSelectedApplicantId(targetId);
  };

  const resolveClarificationRequest = ({ responseNote, fileName }) => {
    const targetId = activeShopkeeperRecord.id;
    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== targetId) return app;
        const resolvedApp = {
          ...app,
          routingBand: 'NEEDS_HUMAN_CONFIRMATION',
          clarificationRequest: null,
          hitlChecklist: (app.hitlChecklist || []).map((c) => ({
            ...c,
            resolved: true,
          })),
          auditLog: [
            {
              id: `log-clar-${Date.now()}`,
              timestamp: 'Just now',
              actor: app.applicantName,
              action: 'CLARIFICATION_SUBMITTED',
              note: `${responseNote || 'Uploaded requested verification proof'}${
                fileName ? ` (${fileName})` : ''
              }. Returned to officer queue.`,
            },
            ...app.auditLog,
          ],
        };
        return recomputeApplicantUnderwriting(resolvedApp, prev);
      })
    );
    setSelectedApplicantId(targetId);
  };

  const recordLoanInstallmentPayment = () => {
    const targetId = activeShopkeeperRecord.id;
    let graduatedJustNow = false;
    let paidAmount = 0;

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== targetId || !app.loanLedger?.isActive) return app;
        const ledger = structuredClone(app.loanLedger);
        const nextIdx = ledger.schedule.findIndex((s) => s.status === 'UPCOMING');
        if (nextIdx === -1) return app;

        const paidItem = ledger.schedule[nextIdx];
        paidAmount = paidItem.amountBdt;
        paidItem.status = 'PAID';
        paidItem.trxId = `BK${Math.floor(10000 + Math.random() * 89999)}`;

        ledger.remainingBalanceBdt = Math.max(
          0,
          ledger.remainingBalanceBdt - (paidItem.principalPartBdt || Math.round(paidItem.amountBdt * 0.9))
        );
        ledger.onTimeCyclesCompleted += 1;

        const targetCycles = ledger.targetGraduationCycles || 6;
        let nextCredit = { ...app.credit };
        let nextBand = app.routingBand;

        if (!ledger.graduatedToFull && ledger.onTimeCyclesCompleted >= targetCycles) {
          ledger.graduatedToFull = true;
          ledger.creditLimitBdt = ledger.maxFullLimitBdt || app.credit.maxSafeCapacityBdt;
          nextCredit.recommendedLimitBdt = ledger.creditLimitBdt;
          nextCredit.approvedLimitBdt = ledger.creditLimitBdt;
          nextCredit.trancheType = 'Graduated Full Limit';
          nextBand = 'APPROVED_FULL';
          graduatedJustNow = true;
        }

        const logEntries = [
          {
            id: `log-pay-${Date.now()}`,
            timestamp: 'Just now',
            actor: app.applicantName,
            action: 'MFS_INSTALLMENT_PAID',
            note: `Paid cycle #${paidItem.cycleNo} (৳${paidItem.amountBdt.toLocaleString()}) via MFS [${paidItem.trxId}].`,
          },
        ];

        if (graduatedJustNow) {
          logEntries.unshift({
            id: `log-grad-${Date.now() + 1}`,
            timestamp: 'Just now',
            actor: 'LoanScout Ledger',
            action: 'GRADUATED_TO_FULL_LIMIT',
            note: `Completed ${targetCycles} clean repayment cycles; limit stepped up to ৳${ledger.creditLimitBdt.toLocaleString()}.`,
          });
        }

        return {
          ...app,
          routingBand: nextBand,
          credit: nextCredit,
          loanLedger: ledger,
          auditLog: [...logEntries, ...app.auditLog],
        };
      })
    );

    setEwsBorrowers((prev) =>
      prev.map((b) => {
        if (b.linkedApplicantId !== targetId) return b;
        return {
          ...b,
          remainingBalanceBdt: Math.max(0, b.remainingBalanceBdt - paidAmount),
          loanAmountBdt: graduatedJustNow
            ? activeShopkeeperRecord.credit.maxSafeCapacityBdt
            : b.loanAmountBdt,
        };
      })
    );

    return { graduatedJustNow, paidAmount };
  };

  const submitMerchantGraceRequest = (reason) => {
    const app = activeShopkeeperRecord;
    const existing = ewsBorrowers.find((b) => b.linkedApplicantId === app.id);

    if (existing) {
      setEwsBorrowers((prev) =>
        prev.map((b) => {
          if (b.id !== existing.id) return b;
          return {
            ...b,
            status: b.status === 'GREEN' ? 'AMBER' : b.status,
            originallyAlerted: true,
            merchantGraceRequested: true,
            merchantGraceReason: reason,
            daysBeforeNplCliff: Math.min(b.daysBeforeNplCliff, 45),
            triggerSummary: `Shopkeeper 1-Tap Request (${app.shopName}): "${reason}" — requested penalty-free kisti relief.`,
          };
        })
      );
      setSelectedEwsId(existing.id);
    } else {
      const newEwsId = `ews-${app.id}`;
      const baseNet = app.credit?.reconstructedMonthlyNetBdt || 45000;
      const newEwsEntry = {
        id: newEwsId,
        linkedApplicantId: app.id,
        borrowerName: app.applicantName,
        shopName: app.shopName,
        area: app.area,
        loanAmountBdt: app.loanLedger?.creditLimitBdt || app.credit?.recommendedLimitBdt || 95000,
        remainingBalanceBdt: app.loanLedger?.remainingBalanceBdt || 79200,
        repaymentCadence: app.loanLedger?.frequency || app.credit?.installmentFrequency || 'Bi-Weekly',
        status: 'AMBER',
        originallyAlerted: true,
        daysBeforeNplCliff: 42,
        cusumDropPct: -28,
        cusumThresholdAmber: 2.5,
        cusumThresholdRed: 4.5,
        triggerSummary: `Shopkeeper 1-Tap Request (${app.shopName}): "${reason}" — asked for penalty-free kisti split.`,
        recommendedIntervention:
          'Approve 7-day grace or 14-day grace & micro-split on upcoming market-day installment.',
        interventionApplied: null,
        merchantGraceRequested: true,
        merchantGraceReason: reason,
        series: [
          { day: 'W1', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 0.98), cusumScore: 0.2 },
          { day: 'W2', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 0.96), cusumScore: 0.5 },
          { day: 'W3', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 0.88), cusumScore: 1.4 },
          { day: 'W4', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 0.74), cusumScore: 2.8 },
          { day: 'W5', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 0.70), cusumScore: 3.4 },
        ],
      };

      setEwsBorrowers((prev) => [newEwsEntry, ...prev]);
      setSelectedEwsId(newEwsId);
    }

    setApplicants((prev) =>
      prev.map((a) => {
        if (a.id !== app.id) return a;
        return {
          ...a,
          auditLog: [
            {
              id: `log-sos-${Date.now()}`,
              timestamp: 'Just now',
              actor: app.applicantName,
              action: 'MERCHANT_GRACE_SOS',
              note: `Submitted 1-tap grace request: "${reason}".`,
            },
            ...a.auditLog,
          ],
        };
      })
    );
  };

  // --- Officer Actions ---
  const createOfficerFieldAppraisal = (intake) => {
    const newId = `app-field-${Date.now()}`;
    const isCashOnly = Boolean(intake.isCashOnlyShop);
    const retailInflow = isCashOnly ? 0 : Number(intake.retailSalesBdt) || 0;
    const agentCashIn = isCashOnly ? 0 : Number(intake.eveningAgentCashInBdt) || 0;
    const supplierOut = isCashOnly ? 0 : Number(intake.supplierOutflowBdt) || 0;
    const kwh = Number(intake.kwh) || 260;
    const challanAmt = Number(intake.challanAmountBdt) || 32000;
    const yearsOp = Number(intake.yearsOperating) || 2.0;

    const draftApp = {
      id: newId,
      applicantName: intake.applicantName.trim(),
      phone: intake.phone.trim(),
      shopName: intake.shopName.trim(),
      shopCategory: intake.shopCategory || 'Neighborhood Retail',
      area: intake.area.trim() || 'Dhaka',
      nidNumber: intake.nidNumber.trim() || '1990269001122',
      isWomanLed: Boolean(intake.isWomanLed),
      isFirstFormalLoan: Boolean(intake.isFirstFormalLoan),
      yearsOperating: yearsOp,
      submittedAt: 'Just now (Officer intake)',
      routingBand: 'NEEDS_HUMAN_CONFIRMATION',
      clarificationRequest: null,
      aiNarrative: `Field-officer assisted appraisal for ${intake.shopName.trim()} (${intake.area.trim()}). ${
        isCashOnly ? '100%-cash operation anchored by utility meter & challans.' : 'Digital MFS + utility + challan signals ingested.'
      }`,
      documents: {
        mfsDoc: isCashOnly
          ? { attached: false, isCashOnlyShop: true, rail: 'Cash Only' }
          : {
              attached: true,
              fileName: intake.mfsFileName || 'field_mfs_statement.pdf',
              rail: intake.mfsRail || 'bKash (Personal SIM)',
              rowCount: 118,
              isCashOnlyShop: false,
            },
        occupancyDoc: {
          attached: true,
          fileName: intake.occupancyFileName || 'field_rent_deed.pdf',
          docType: intake.occupancyDocType || 'Rent Deed & Trade License',
        },
      },
      pillars: {
        mfsScore: isCashOnly ? 0 : 62,
        mfsNote: isCashOnly
          ? '100%-cash shop; anchored via meter & supplier slips.'
          : 'Ingested via officer field appraisal.',
        utilityTenureScore: 76,
        utilityTenureNote: `${intake.utilityProvider} meter ${intake.meterNumber} (${kwh} kWh/mo).`,
        challanScore: 68,
        challanNote: `Recorded ${intake.challanType} challan from ${intake.supplierName}.`,
        weightedConfidence: 65,
      },
      mfs: {
        provider: isCashOnly ? '100%-Cash Operation' : intake.mfsRail || 'bKash (Personal SIM)',
        accountType: isCashOnly ? 'Cash Only' : 'Personal',
        totalInflowBdt: retailInflow + agentCashIn,
        retailSalesBdt: retailInflow,
        eveningAgentCashInBdt: agentCashIn,
        supplierOutflowBdt: supplierOut,
        utilityOutflowBdt: Number(intake.utilityBillBdt) || 2800,
        personalRemittanceExcludedBdt: 0,
        washTradeStrippedBdt: 0,
      },
      forensics: {
        pdfChecksumPassed: true,
        pdfChecksumDetail: isCashOnly
          ? '100%-cash mode: no MFS PDF submitted.'
          : 'Officer-verified statement rows: running balance checksum passed.',
        washTradeDetected: false,
        washTradeDetail: 'No circular counterparty loops detected.',
        entityLinkStatus: 'VERIFIED',
        entityLinkDetail: `NID ${intake.nidNumber || 'verified'} linked to ${intake.occupancyDocType} and meter ${intake.meterNumber}.`,
        utilityProvider: `${intake.utilityProvider} (${intake.receiptType})`,
        meterNumber: intake.meterNumber || 'DES-90411-LT',
        meterType: intake.receiptType || 'Prepaid Token',
        monthlyKwhAvg: kwh,
        onTimeStreakMonths: Number(intake.onTimeStreakMonths) || 14,
        physicalConsistencyStatus: 'COHERENT',
        physicalConsistencyDetail: `${kwh} kWh/mo matches shop scale.`,
        utilityBills: [
          {
            id: `bill-f-${Date.now()}`,
            provider: intake.utilityProvider || 'DESCO',
            meterNumber: intake.meterNumber || 'DES-90411-LT',
            billingMonth: 'Nov 2026',
            kwh,
            amountBdt: Number(intake.utilityBillBdt) || 2800,
            paidOnTime: intake.receiptType !== 'Residential Bill',
            receiptType: intake.receiptType || 'Prepaid Token',
          },
        ],
        challans: [
          {
            id: `ch-f-${Date.now()}`,
            supplierName: intake.supplierName || 'Wholesale Distributor',
            supplierPhone: '01711-XXXXXX',
            date: '2026-11-28',
            challanNo: intake.challanNo || `FD-${Math.floor(1000 + Math.random() * 8999)}`,
            amountBdt: challanAmt,
            ocrConfidence: intake.challanType === 'Printed DMS' ? 92 : 66,
            hashStatus: 'UNIQUE',
            mfsCrossMatched: !isCashOnly && intake.challanType === 'Printed DMS',
            type: intake.challanType || 'Printed DMS',
          },
        ],
      },
      washGraph: {
        authenticityScore: isCashOnly ? 78 : 88,
        counterpartyEntropy: isCashOnly ? 'Cash-anchored profile' : 'Healthy retail dispersion (3.3 bits)',
        nodes: [
          { id: 'app', label: intake.shopName.trim().slice(0, 14), role: 'applicant', x: 180, y: 120 },
          { id: 'c1', label: 'Walk-in Buyers', role: 'customer', x: 55, y: 75 },
          { id: 's1', label: (intake.supplierName || 'Supplier').slice(0, 14), role: 'supplier', x: 315, y: 120 },
        ],
        edges: [
          { from: 'c1', to: 'app', amountBdt: Math.max(retailInflow, challanAmt), count: 24 },
          { from: 'app', to: 's1', amountBdt: challanAmt, count: 3 },
        ],
      },
      credit: {
        requestedAmountBdt: Number(intake.requestedAmountBdt) || 250000,
        recommendedTenureMonths: 12,
        installmentFrequency: intake.installmentFrequency || 'Bi-Weekly',
        preferredMarketDay: intake.preferredMarketDay || 'Thursday',
        annualBankRatePct: FORMAL_CMSME_APR_PCT,
        informalMahajanRatePct: INFORMAL_MAHAJAN_APR_PCT,
      },
      hitlChecklist: [],
      loanLedger: null,
      auditLog: [
        {
          id: `log-field-${Date.now()}`,
          timestamp: 'Just now',
          actor: currentUser?.name ? `${currentUser.name} (Field Intake)` : 'Officer Field Intake',
          action: 'FIELD_APPRAISAL_CREATED',
          note: `Onboarded ${intake.shopName.trim()} for ৳${Number(intake.requestedAmountBdt || 250000).toLocaleString()} appraisal.`,
        },
      ],
    };

    const evaluated = recomputeApplicantUnderwriting(draftApp, applicants);
    setApplicants((prev) => [evaluated, ...prev]);
    setSelectedApplicantId(evaluated.id);
    return evaluated;
  };

  const toggleChecklistItem = (applicantId, itemId) => {
    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== applicantId) return app;
        return {
          ...app,
          hitlChecklist: app.hitlChecklist.map((c) =>
            c.id === itemId ? { ...c, resolved: !c.resolved } : c
          ),
        };
      })
    );
  };

  const submitHitlDecision = (applicantId, decision, officerNote, options = {}) => {
    const targetApp = applicants.find((a) => a.id === applicantId);
    if (!targetApp) return;

    // Hard policy & fraud guardrail: never approve blocked/fraud files
    const isHardBlocked =
      targetApp.routingBand === 'FRAUD_FLAGGED' ||
      targetApp.routingBand === 'POLICY_BLOCKED';
    if (
      isHardBlocked &&
      (decision === 'APPROVE_STARTER' || decision === 'APPROVE_FULL')
    ) {
      return;
    }

    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const actorName =
      currentUser?.role === 'officer'
        ? `${currentUser.name} (${currentUser.branch || 'Bank Officer'})`
        : 'Bank Credit Officer';

    let activatedLedgerForEws = null;

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== applicantId) return app;

        let nextBand = app.routingBand;
        let actionLabel = '';
        let nextCredit = { ...app.credit };
        let nextLedger = app.loanLedger;
        let nextClarification = null;

        const maxCap = Math.max(app.credit.maxSafeCapacityBdt || 0, 50000);
        const requestedAdjusted = Number(options.adjustedLimitBdt);

        if (decision === 'APPROVE_STARTER') {
          nextBand = 'APPROVED_STARTER';
          actionLabel = 'HUMAN_CONFIRMED_STARTER';
          const starterDefault =
            Math.round((Math.min(app.credit.requestedAmountBdt, maxCap) * 0.45) / 1000) * 1000;
          const approvedLimit =
            requestedAdjusted > 0 ? Math.min(requestedAdjusted, maxCap) : Math.max(20000, starterDefault);
          const built = buildRepaymentSchedule({
            principalBdt: approvedLimit,
            tenureMonths: app.credit.recommendedTenureMonths || 12,
            frequency: app.credit.installmentFrequency || 'Bi-Weekly',
            preferredMarketDay: app.credit.preferredMarketDay || 'Thursday',
            paidCycles: 0,
            startDate: '2026-12-10',
          });
          nextCredit = {
            ...nextCredit,
            recommendedLimitBdt: approvedLimit,
            approvedLimitBdt: approvedLimit,
            recommendedInstallmentBdt: built.installmentBdt,
            trancheType: 'Starter Tranche (45%)',
          };
          nextLedger = {
            isActive: true,
            creditLimitBdt: approvedLimit,
            maxFullLimitBdt: maxCap,
            remainingBalanceBdt: built.remainingBalanceBdt,
            onTimeCyclesCompleted: 0,
            targetGraduationCycles: 6,
            graduatedToFull: false,
            frequency: app.credit.installmentFrequency || 'Bi-Weekly',
            preferredMarketDay: app.credit.preferredMarketDay || 'Thursday',
            installmentBdt: built.installmentBdt,
            schedule: built.schedule,
          };
          activatedLedgerForEws = { app, approvedLimit, nextLedger };
        } else if (decision === 'APPROVE_FULL') {
          nextBand = 'APPROVED_FULL';
          actionLabel = 'OFFICER_APPROVED_FULL';
          const fullDefault = Math.min(app.credit.requestedAmountBdt, maxCap);
          const approvedLimit =
            requestedAdjusted > 0 ? Math.min(requestedAdjusted, maxCap) : Math.max(20000, fullDefault);
          const built = buildRepaymentSchedule({
            principalBdt: approvedLimit,
            tenureMonths: app.credit.recommendedTenureMonths || 12,
            frequency: app.credit.installmentFrequency || 'Bi-Weekly',
            preferredMarketDay: app.credit.preferredMarketDay || 'Thursday',
            paidCycles: 0,
            startDate: '2026-12-10',
          });
          nextCredit = {
            ...nextCredit,
            recommendedLimitBdt: approvedLimit,
            approvedLimitBdt: approvedLimit,
            recommendedInstallmentBdt: built.installmentBdt,
            trancheType: 'Full Safe Limit',
          };
          nextLedger = {
            isActive: true,
            creditLimitBdt: approvedLimit,
            maxFullLimitBdt: maxCap,
            remainingBalanceBdt: built.remainingBalanceBdt,
            onTimeCyclesCompleted: 0,
            targetGraduationCycles: 6,
            graduatedToFull: true,
            frequency: app.credit.installmentFrequency || 'Bi-Weekly',
            preferredMarketDay: app.credit.preferredMarketDay || 'Thursday',
            installmentBdt: built.installmentBdt,
            schedule: built.schedule,
          };
          activatedLedgerForEws = { app, approvedLimit, nextLedger };
        } else if (decision === 'REQUEST_CLARIFICATION') {
          nextBand = 'CLARIFICATION_REQUESTED';
          actionLabel = 'CLARIFICATION_REQUESTED';
          nextClarification = {
            requestedAt: `Today, ${now}`,
            officerName: actorName,
            message: officerNote.trim(),
            requiredDocType: options.requiredDocType || 'Updated challan or utility bill',
          };
        } else {
          nextBand = 'DECLINED';
          actionLabel = 'OFFICER_DECLINED';
          nextLedger = null;
        }

        return {
          ...app,
          routingBand: nextBand,
          clarificationRequest: nextClarification,
          credit: nextCredit,
          loanLedger: nextLedger,
          auditLog: [
            {
              id: `log-${Date.now()}`,
              timestamp: `Today, ${now}`,
              actor: actorName,
              action: actionLabel,
              note: officerNote.trim() || 'Action recorded in Bank Officer Portal.',
            },
            ...app.auditLog,
          ],
        };
      })
    );

    if (activatedLedgerForEws) {
      const { app, approvedLimit, nextLedger } = activatedLedgerForEws;
      const baseNet = app.credit?.reconstructedMonthlyNetBdt || 48000;
      setEwsBorrowers((prev) => {
        const exists = prev.some((b) => b.linkedApplicantId === app.id);
        if (exists) {
          return prev.map((b) =>
            b.linkedApplicantId === app.id
              ? {
                  ...b,
                  loanAmountBdt: approvedLimit,
                  remainingBalanceBdt: nextLedger.remainingBalanceBdt,
                  repaymentCadence: nextLedger.frequency,
                  status: 'GREEN',
                }
              : b
          );
        }
        return [
          {
            id: `ews-${app.id}`,
            linkedApplicantId: app.id,
            borrowerName: app.applicantName,
            shopName: app.shopName,
            area: app.area,
            loanAmountBdt: approvedLimit,
            remainingBalanceBdt: nextLedger.remainingBalanceBdt,
            repaymentCadence: nextLedger.frequency,
            status: 'GREEN',
            originallyAlerted: false,
            daysBeforeNplCliff: 90,
            cusumDropPct: 0,
            cusumThresholdAmber: 2.5,
            cusumThresholdRed: 4.5,
            triggerSummary: `Newly approved ${nextLedger.frequency} facility (${nextLedger.preferredMarketDay} market day). Baseline tracking active.`,
            recommendedIntervention: 'Continue monitoring repayment rhythm.',
            interventionApplied: null,
            merchantGraceRequested: false,
            series: [
              { day: 'W1', baselineBdt: baseNet, actualBdt: baseNet, cusumScore: 0 },
              { day: 'W2', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 1.02), cusumScore: 0 },
              { day: 'W3', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 1.01), cusumScore: 0 },
              { day: 'W4', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 1.03), cusumScore: 0 },
              { day: 'W5', baselineBdt: baseNet, actualBdt: Math.round(baseNet * 1.04), cusumScore: 0 },
            ],
          },
          ...prev,
        ];
      });
    }
  };

  const applyEwsIntervention = (borrowerId, actionType) => {
    const targetEws = ewsBorrowers.find((b) => b.id === borrowerId);
    if (!targetEws) return;

    const labelMap = {
      GRACE_7D: '7-day grace window activated',
      GRACE_14D_SPLIT: '14-day grace and weekly micro-split activated',
      EXTEND_30D: '30-day tenure extension approved',
      STEP_UP_LIMIT: 'Starter-to-full limit step-up approved',
    };
    const label = labelMap[actionType] || actionType;

    setEwsBorrowers((prev) =>
      prev.map((b) => {
        if (b.id !== borrowerId) return b;
        return {
          ...b,
          status: 'GREEN',
          interventionApplied: label,
          loanAmountBdt:
            actionType === 'STEP_UP_LIMIT'
              ? Math.round(b.loanAmountBdt * 1.65)
              : b.loanAmountBdt,
        };
      })
    );

    if (targetEws.linkedApplicantId) {
      setApplicants((prev) =>
        prev.map((app) => {
          if (app.id !== targetEws.linkedApplicantId || !app.loanLedger) return app;
          const ledger = structuredClone(app.loanLedger);
          let nextCredit = { ...app.credit };
          let nextBand = app.routingBand;

          if (actionType === 'GRACE_7D' || actionType === 'GRACE_14D_SPLIT') {
            const shiftDays = actionType === 'GRACE_7D' ? 7 : 14;
            const firstUpcomingIdx = ledger.schedule.findIndex((s) => s.status === 'UPCOMING');
            if (firstUpcomingIdx !== -1) {
              if (actionType === 'GRACE_14D_SPLIT') {
                const orig = ledger.schedule[firstUpcomingIdx];
                const halfAmt = Math.round(orig.amountBdt / 2);
                const halfPrincipal = Math.round((orig.principalPartBdt || halfAmt) / 2);
                const splitA = {
                  ...orig,
                  id: `${orig.id}-a`,
                  dueDate: addDaysToIsoDate(orig.dueDate, 7),
                  amountBdt: halfAmt,
                  principalPartBdt: halfPrincipal,
                };
                const splitB = {
                  ...orig,
                  id: `${orig.id}-b`,
                  dueDate: addDaysToIsoDate(orig.dueDate, 14),
                  amountBdt: orig.amountBdt - halfAmt,
                  principalPartBdt: (orig.principalPartBdt || orig.amountBdt) - halfPrincipal,
                };
                ledger.schedule.splice(firstUpcomingIdx, 1, splitA, splitB);
                ledger.installmentBdt = halfAmt;
              } else {
                for (let i = firstUpcomingIdx; i < ledger.schedule.length; i += 1) {
                  ledger.schedule[i].dueDate = addDaysToIsoDate(ledger.schedule[i].dueDate, shiftDays);
                }
              }
            }
          } else if (actionType === 'EXTEND_30D') {
            const reduced = computeInstallmentAmount(
              ledger.remainingBalanceBdt,
              (app.credit.recommendedTenureMonths || 12) + 1,
              FORMAL_CMSME_APR_PCT,
              ledger.frequency
            );
            ledger.installmentBdt = Math.max(500, reduced);
            ledger.schedule = ledger.schedule.map((item) =>
              item.status === 'UPCOMING'
                ? {
                    ...item,
                    dueDate: addDaysToIsoDate(item.dueDate, 30),
                    amountBdt: ledger.installmentBdt,
                  }
                : item
            );
          } else if (actionType === 'STEP_UP_LIMIT') {
            const fullCap = ledger.maxFullLimitBdt || app.credit.maxSafeCapacityBdt;
            ledger.graduatedToFull = true;
            ledger.creditLimitBdt = fullCap;
            nextCredit.recommendedLimitBdt = fullCap;
            nextCredit.approvedLimitBdt = fullCap;
            nextCredit.trancheType = 'Graduated Full Limit';
            nextBand = 'APPROVED_FULL';
          }

          return {
            ...app,
            routingBand: nextBand,
            credit: nextCredit,
            loanLedger: {
              ...ledger,
              activeInterventionLabel: label,
            },
            auditLog: [
              {
                id: `log-ews-${Date.now()}`,
                timestamp: 'Just now',
                actor: currentUser?.name || 'EWS Officer',
                action: `EWS_${actionType}`,
                note: `${label} applied and synced to shopkeeper repayment schedule.`,
              },
              ...app.auditLog,
            ],
          };
        })
      );
    }
  };

  const resetDemoState = () => {
    const fresh = activeDataProvider.resetSnapshot();
    setApplicants(fresh.applicants);
    setEwsBorrowers(fresh.ewsBorrowers);
    setSelectedApplicantId(fresh.applicants[0].id);
    setSelectedEwsId(fresh.ewsBorrowers[0].id);
    setRegisteredAccounts([]);
    setShockSimulated(false);
    if (currentUser?.role === 'shopkeeper') {
      setCurrentUser({ ...DEMO_ACCOUNTS.shopkeeper });
    }
  };

  return (
    <LoanScoutContext.Provider
      value={{
        currentUser,
        requestedSection,
        navigateSection,
        loginDemo,
        loginWithCredentials,
        registerAccount,
        logout,
        shopkeeperTab,
        setShopkeeperTab,
        officerTab,
        setOfficerTab,
        language,
        setLanguage,
        applicants,
        selectedApplicantId,
        setSelectedApplicantId,
        selectedApplicant,
        activeShopkeeperRecord,
        shopkeeperBusinessTrend,
        ewsBorrowers,
        selectedEwsId,
        setSelectedEwsId,
        shockSimulated,
        setShockSimulated,
        pendingHitlCount,
        pdfModalApplicantId,
        setPdfModalApplicantId,
        addChallanToShopkeeper,
        addUtilityBillToShopkeeper,
        submitShopkeeperLoanApplication,
        resolveClarificationRequest,
        recordLoanInstallmentPayment,
        submitMerchantGraceRequest,
        createOfficerFieldAppraisal,
        toggleChecklistItem,
        submitHitlDecision,
        applyEwsIntervention,
        resetDemoState,
      }}
    >
      {children}
    </LoanScoutContext.Provider>
  );
};

export const useLoanScout = () => {
  const ctx = useContext(LoanScoutContext);
  if (!ctx) {
    throw new Error('useLoanScout must be used within LoanScoutProvider');
  }
  return ctx;
};
