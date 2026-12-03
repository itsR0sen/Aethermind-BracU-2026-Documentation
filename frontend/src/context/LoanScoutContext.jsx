import React, { createContext, useContext, useMemo, useState } from 'react';
import { DEMO_ACCOUNTS } from '../data/fixtures';
import { activeDataProvider } from '../services/dataProvider';

const LoanScoutContext = createContext(null);

export const LoanScoutProvider = ({ children }) => {
  const initial = useMemo(() => activeDataProvider.loadInitialSnapshot(), []);

  // Auth & Authorization State
  const [currentUser, setCurrentUser] = useState(null);
  const [requestedSection, setRequestedSection] = useState(null);
  const [registeredAccounts, setRegisteredAccounts] = useState([]);

  // Navigation & Language State
  const [shopkeeperTab, setShopkeeperTab] = useState('overview');
  const [officerTab, setOfficerTab] = useState('queue');
  const [language, setLanguage] = useState('en');

  // Domain Data State
  const [applicants, setApplicants] = useState(initial.applicants);
  const [selectedApplicantId, setSelectedApplicantId] = useState(
    initial.applicants[0].id
  );
  const [ewsBorrowers, setEwsBorrowers] = useState(initial.ewsBorrowers);
  const [selectedEwsId, setSelectedEwsId] = useState(
    initial.ewsBorrowers[0].id
  );
  const [shockSimulated, setShockSimulated] = useState(false);
  const [shopkeeperBusinessTrend] = useState(initial.shopkeeperBusinessTrend);
  const [pdfModalApplicantId, setPdfModalApplicantId] = useState(null);

  const selectedApplicant = useMemo(
    () =>
      applicants.find((a) => a.id === selectedApplicantId) ?? applicants[0],
    [applicants, selectedApplicantId]
  );

  // Shopkeeper currently logged-in profile maps to an applicant record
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

    // Also allow demo credentials or any non-empty hackathon test login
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
  }) => {
    if (!name.trim() || !identifier.trim() || !secret.trim()) {
      return { ok: false, error: 'Please fill in all required fields.' };
    }

    if (role === 'shopkeeper') {
      const newAppId = `app-reg-${Date.now()}`;
      const newApplicant = {
        ...structuredClone(initial.applicants[0]),
        id: newAppId,
        applicantName: name.trim(),
        phone: identifier.trim(),
        shopName: orgOrShopName.trim() || `${name.trim()}'s Store`,
        area: area.trim() || 'Dhaka',
        submittedAt: 'Registered (Draft)',
        routingBand: 'NEEDS_HUMAN_CONFIRMATION',
        forensics: {
          ...structuredClone(initial.applicants[0].forensics),
          challans: [],
          utilityBills: [],
          onTimeStreakMonths: 0,
        },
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

      setApplicants((prev) => [newApplicant, ...prev]);

      const userObj = {
        role: 'shopkeeper',
        name: name.trim(),
        phone: identifier.trim(),
        shopName: newApplicant.shopName,
        area: newApplicant.area,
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
    const newChallan = {
      id: `ch-${Date.now()}`,
      supplierName: challanInput.supplierName,
      supplierPhone: challanInput.supplierPhone || '01700-XXXXXX',
      date: challanInput.date,
      challanNo: challanInput.challanNo,
      amountBdt: Number(challanInput.amountBdt) || 0,
      ocrConfidence: challanInput.type === 'Printed DMS' ? 94 : 68,
      hashStatus: 'UNIQUE',
      mfsCrossMatched: challanInput.type === 'Printed DMS',
      type: challanInput.type,
    };

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== targetId) return app;
        const nextChallanScore = Math.min(95, app.pillars.challanScore + 8);
        const nextWeighted = Math.min(
          94,
          Math.round(
            app.pillars.mfsScore * 0.45 +
              app.pillars.utilityTenureScore * 0.35 +
              nextChallanScore * 0.2
          )
        );
        return {
          ...app,
          pillars: {
            ...app.pillars,
            challanScore: nextChallanScore,
            weightedConfidence: nextWeighted,
          },
          forensics: {
            ...app.forensics,
            challans: [newChallan, ...app.forensics.challans],
          },
          auditLog: [
            {
              id: `log-ch-${Date.now()}`,
              timestamp: 'Just now',
              actor: app.applicantName,
              action: 'CHALLAN_UPLOADED',
              note: `Added ${newChallan.type} challan #${newChallan.challanNo} (৳${newChallan.amountBdt}) from ${newChallan.supplierName}.`,
            },
            ...app.auditLog,
          ],
        };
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
      paidOnTime: true,
      receiptType: billInput.receiptType,
    };

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== targetId) return app;
        const nextUtilityScore = Math.min(96, app.pillars.utilityTenureScore + 4);
        const nextWeighted = Math.min(
          94,
          Math.round(
            app.pillars.mfsScore * 0.45 +
              nextUtilityScore * 0.35 +
              app.pillars.challanScore * 0.2
          )
        );
        return {
          ...app,
          pillars: {
            ...app.pillars,
            utilityTenureScore: nextWeighted > 0 ? nextUtilityScore : app.pillars.utilityTenureScore,
            weightedConfidence: nextWeighted,
          },
          forensics: {
            ...app.forensics,
            meterNumber: billInput.meterNumber || app.forensics.meterNumber,
            utilityProvider: `${billInput.provider} (${billInput.receiptType})`,
            onTimeStreakMonths: app.forensics.onTimeStreakMonths + 1,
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
      })
    );
  };

  const submitShopkeeperLoanApplication = ({
    requestedAmountBdt,
    installmentFrequency,
  }) => {
    const targetId = activeShopkeeperRecord.id;
    const reqAmt = Number(requestedAmountBdt) || 150000;

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== targetId) return app;
        const safeCap = Math.max(app.credit.maxSafeCapacityBdt, 180000);
        const conf = app.pillars.weightedConfidence;
        const isHighConf = conf >= 75;
        const recLimit = isHighConf
          ? Math.min(reqAmt, safeCap)
          : Math.round(Math.min(reqAmt, safeCap) * 0.45);

        return {
          ...app,
          submittedAt: 'Just now (Submitted)',
          routingBand: isHighConf ? 'FAST_TRACK' : 'NEEDS_HUMAN_CONFIRMATION',
          credit: {
            ...app.credit,
            requestedAmountBdt: reqAmt,
            recommendedLimitBdt: recLimit,
            trancheType: isHighConf ? 'Full Safe Limit' : 'Starter Tranche (45%)',
            installmentFrequency,
          },
          auditLog: [
            {
              id: `log-app-${Date.now()}`,
              timestamp: 'Just now',
              actor: app.applicantName,
              action: 'LOAN_APPLICATION_SUBMITTED',
              note: `Requested ৳${reqAmt.toLocaleString()} (${installmentFrequency} kisti). Confidence ${conf}%.`,
            },
            ...app.auditLog,
          ],
        };
      })
    );
    setSelectedApplicantId(targetId);
  };

  const submitMerchantGraceRequest = (reason) => {
    setEwsBorrowers((prev) =>
      prev.map((b, idx) => {
        if (idx !== 0) return b;
        return {
          ...b,
          status: 'AMBER',
          merchantGraceRequested: true,
          merchantGraceReason: reason,
          triggerSummary: `Shopkeeper 1-Tap Request: "${reason}" — asked for penalty-free kisti split.`,
        };
      })
    );
    setSelectedEwsId(ewsBorrowers[0]?.id ?? 'ews-rafiq');
  };

  // --- Officer Actions ---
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

  const submitHitlDecision = (applicantId, decision, officerNote) => {
    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const actorName =
      currentUser?.role === 'officer'
        ? `${currentUser.name} (${currentUser.branch || 'Bank Officer'})`
        : 'Bank Credit Officer';

    setApplicants((prev) =>
      prev.map((app) => {
        if (app.id !== applicantId) return app;

        let nextBand = app.routingBand;
        let actionLabel = '';

        if (decision === 'APPROVE_STARTER') {
          nextBand = 'APPROVED_STARTER';
          actionLabel = 'HUMAN_CONFIRMED_STARTER';
        } else if (decision === 'APPROVE_FULL') {
          nextBand = 'APPROVED_FULL';
          actionLabel = 'OFFICER_APPROVED_FULL';
        } else if (decision === 'REQUEST_CLARIFICATION') {
          nextBand = 'CLARIFICATION_REQUESTED';
          actionLabel = 'CLARIFICATION_REQUESTED';
        } else {
          nextBand = 'DECLINED';
          actionLabel = 'OFFICER_DECLINED';
        }

        return {
          ...app,
          routingBand: nextBand,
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
  };

  const applyEwsIntervention = (borrowerId, label) => {
    setEwsBorrowers((prev) =>
      prev.map((b) => {
        if (b.id !== borrowerId) return b;
        return {
          ...b,
          status: 'GREEN',
          interventionApplied: label,
        };
      })
    );
  };

  const resetDemoState = () => {
    const fresh = activeDataProvider.loadInitialSnapshot();
    setApplicants(fresh.applicants);
    setEwsBorrowers(fresh.ewsBorrowers);
    setSelectedApplicantId(fresh.applicants[0].id);
    setSelectedEwsId(fresh.ewsBorrowers[0].id);
    setShockSimulated(false);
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
        submitMerchantGraceRequest,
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
