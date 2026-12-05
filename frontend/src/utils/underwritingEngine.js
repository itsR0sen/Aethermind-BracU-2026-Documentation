export const FORMAL_CMSME_APR_PCT = 11.5;
export const INFORMAL_MAHAJAN_APR_PCT = 42.0;

const FREQUENCY_CYCLES_PER_MONTH = {
  Weekly: 4.33,
  'Bi-Weekly': 2,
  Monthly: 1,
};

const FREQUENCY_DAY_STEP = {
  Weekly: 7,
  'Bi-Weekly': 14,
  Monthly: 30,
};

export function computeInstallmentAmount(
  principalBdt,
  tenureMonths = 12,
  annualRatePct = FORMAL_CMSME_APR_PCT,
  frequency = 'Bi-Weekly'
) {
  const principal = Math.max(0, Number(principalBdt) || 0);
  if (principal === 0) return 0;

  const months = Math.max(3, Number(tenureMonths) || 12);
  const cyclesPerMonth = FREQUENCY_CYCLES_PER_MONTH[frequency] || 2;
  const totalCycles = Math.max(1, Math.round(months * cyclesPerMonth));
  const periodicRate = (Number(annualRatePct) || FORMAL_CMSME_APR_PCT) / 100 / (12 * cyclesPerMonth);

  if (periodicRate <= 0) {
    return Math.round(principal / totalCycles);
  }

  const factor = Math.pow(1 + periodicRate, totalCycles);
  const installment = (principal * periodicRate * factor) / (factor - 1);
  return Math.round(installment / 10) * 10;
}

export function addDaysToIsoDate(isoDate, days) {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date('2026-12-05T00:00:00');
  if (Number.isNaN(base.getTime())) return '2026-12-19';
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

export function buildRepaymentSchedule({
  principalBdt,
  tenureMonths = 12,
  frequency = 'Bi-Weekly',
  preferredMarketDay = 'Thursday',
  paidCycles = 0,
  startDate = '2026-10-15',
}) {
  const principal = Math.max(0, Number(principalBdt) || 0);
  const months = Math.max(3, Number(tenureMonths) || 12);
  const cyclesPerMonth = FREQUENCY_CYCLES_PER_MONTH[frequency] || 2;
  const stepDays = FREQUENCY_DAY_STEP[frequency] || 14;
  const totalCycles = Math.max(6, Math.round(months * cyclesPerMonth));
  const installmentBdt = computeInstallmentAmount(
    principal,
    months,
    FORMAL_CMSME_APR_PCT,
    frequency
  );

  const visibleCount = Math.min(totalCycles, Math.max(8, paidCycles + 4));
  const principalPerCycle = totalCycles > 0 ? Math.round(principal / totalCycles) : 0;

  const schedule = [];
  for (let i = 0; i < visibleCount; i += 1) {
    const isPaid = i < paidCycles;
    const dueDate = addDaysToIsoDate(startDate, i * stepDays);
    schedule.push({
      id: `inst-${i + 1}`,
      cycleNo: i + 1,
      dueDate,
      marketDay: preferredMarketDay,
      amountBdt: installmentBdt,
      principalPartBdt: principalPerCycle,
      status: isPaid ? 'PAID' : 'UPCOMING',
      trxId: isPaid ? `BK${84019 + i * 137}` : null,
    });
  }

  const paidPrincipal = Math.min(principal, paidCycles * principalPerCycle);
  const remainingBalanceBdt = Math.max(0, principal - paidPrincipal);

  return {
    installmentBdt,
    totalCycles,
    remainingBalanceBdt,
    schedule,
  };
}

function normalizeChallanKey(challan) {
  const num = String(challan.challanNo || '').trim().toUpperCase();
  const sup = String(challan.supplierName || '').trim().toLowerCase().slice(0, 10);
  return `${num}::${sup}`;
}

export function checkDuplicateChallan(challanInput, currentApplicantId, allApplicants) {
  const num = String(challanInput.challanNo || '').trim().toUpperCase();
  const amt = Number(challanInput.amountBdt) || 0;
  if (!num) return { isDuplicate: false, matchType: 'UNIQUE', matchedShop: null };

  for (const app of allApplicants || []) {
    const existing = app.forensics?.challans || [];
    for (const c of existing) {
      const sameNo = String(c.challanNo || '').trim().toUpperCase() === num;
      const sameKey = normalizeChallanKey(c) === normalizeChallanKey(challanInput) && Number(c.amountBdt) === amt;
      if (sameNo || sameKey) {
        if (app.id === currentApplicantId) {
          return { isDuplicate: true, matchType: 'DUPLICATE_SELF', matchedShop: app.shopName };
        }
        return { isDuplicate: true, matchType: 'DUPLICATE_CROSS_MERCHANT', matchedShop: app.shopName };
      }
    }
  }
  return { isDuplicate: false, matchType: 'UNIQUE', matchedShop: null };
}

export function recomputeApplicantUnderwriting(applicant, allApplicants = []) {
  const updated = structuredClone(applicant);
  const challans = updated.forensics?.challans || [];
  const bills = updated.forensics?.utilityBills || [];
  const isCashOnly = Boolean(updated.documents?.mfsDoc?.isCashOnlyShop);
  const yearsOperating = Number(updated.yearsOperating) || 0;

  // 1. Cross-merchant and self challan hash dedup
  const seenOwn = new Set();
  let crossDupCount = 0;
  let selfDupCount = 0;

  const annotatedChallans = challans.map((ch) => {
    const key = normalizeChallanKey(ch);
    const num = String(ch.challanNo || '').trim().toUpperCase();
    let hashStatus = ch.hashStatus === 'DUPLICATE_CROSS_MERCHANT' ? 'DUPLICATE_CROSS_MERCHANT' : 'UNIQUE';

    // Check against other applicants
    for (const other of allApplicants) {
      if (other.id === updated.id) continue;
      const hit = (other.forensics?.challans || []).some(
        (oc) => String(oc.challanNo || '').trim().toUpperCase() === num || normalizeChallanKey(oc) === key
      );
      if (hit) {
        hashStatus = 'DUPLICATE_CROSS_MERCHANT';
        break;
      }
    }

    if (hashStatus !== 'DUPLICATE_CROSS_MERCHANT') {
      if (seenOwn.has(key) || seenOwn.has(num)) {
        hashStatus = 'DUPLICATE_SELF';
      }
    }
    seenOwn.add(key);
    if (num) seenOwn.add(num);

    if (hashStatus === 'DUPLICATE_CROSS_MERCHANT') crossDupCount += 1;
    if (hashStatus === 'DUPLICATE_SELF') selfDupCount += 1;

    return { ...ch, hashStatus };
  });
  updated.forensics.challans = annotatedChallans;

  // 2. Average kWh & physical sanity check
  const avgKwh =
    bills.length > 0
      ? Math.round(bills.reduce((sum, b) => sum + (Number(b.kwh) || 0), 0) / bills.length)
      : Number(updated.forensics?.monthlyKwhAvg) || 0;
  updated.forensics.monthlyKwhAvg = avgKwh;

  const meterTypeText = String(updated.forensics?.meterType || '').toLowerCase();
  const isResidentialMeter = meterTypeText.includes('residential') || meterTypeText.includes('lt-a');

  // Reconstruct cash flow from MFS + challans + kWh anchor
  const retailInflow = isCashOnly ? 0 : Number(updated.mfs?.retailSalesBdt) || 0;
  const agentCashIn = isCashOnly ? 0 : Number(updated.mfs?.eveningAgentCashInBdt) || 0;
  const supplierOutflow = isCashOnly ? 0 : Number(updated.mfs?.supplierOutflowBdt) || 0;
  const challanTotal = annotatedChallans
    .filter((c) => c.hashStatus === 'UNIQUE')
    .reduce((sum, c) => sum + (Number(c.amountBdt) || 0), 0);

  const estimatedMonthlyTurnover = Math.max(
    retailInflow + agentCashIn,
    Math.round(challanTotal * 1.35),
    avgKwh > 0 ? Math.round(avgKwh * 720) : 0
  );

  const kwhContradiction =
    isResidentialMeter ||
    (avgKwh > 0 && avgKwh < 65 && estimatedMonthlyTurnover > 300000) ||
    (updated.credit?.requestedAmountBdt > 400000 && avgKwh > 0 && avgKwh < 70);

  updated.forensics.physicalConsistencyStatus = kwhContradiction ? 'CONTRADICTION' : 'COHERENT';
  if (kwhContradiction) {
    updated.forensics.physicalConsistencyDetail = `Claimed turnover (~৳${Math.round(
      estimatedMonthlyTurnover / 1000
    )}k/mo) contradicts ${avgKwh} kWh/mo ${updated.forensics.meterType || 'meter'} usage.`;
  } else if (avgKwh > 0) {
    updated.forensics.physicalConsistencyDetail = `${avgKwh} kWh/mo shop meter load aligns with ~৳${Math.round(
      estimatedMonthlyTurnover / 1000
    )}k/mo retail & restock volume.`;
  }

  // 3. Three-pillar 45 / 35 / 20 scoring
  let mfsScore = 0;
  if (!isCashOnly) {
    const baseDigital = Number(updated.mfs?.retailSalesBdt || 0) + Number(updated.mfs?.eveningAgentCashInBdt || 0);
    const hasAttachedPdf = Boolean(updated.documents?.mfsDoc?.attached);
    if (updated.forensics.pdfChecksumPassed && !updated.forensics.washTradeDetected) {
      const volumePts = Math.min(62, Math.round((baseDigital / 280000) * 52) + (hasAttachedPdf ? 18 : 8));
      const supplierPts = supplierOutflow > 30000 ? 18 : supplierOutflow > 0 ? 10 : 0;
      const trailBonus = retailInflow > 100000 ? 12 : 4;
      mfsScore = Math.max(updated.pillars?.mfsScore || 0, Math.min(96, volumePts + supplierPts + trailBonus));
      if (!updated.documents?.mfsDoc) {
        mfsScore = updated.pillars?.mfsScore ?? mfsScore;
      }
    } else {
      mfsScore = Math.min(20, updated.pillars?.mfsScore ?? 12);
    }
  } else {
    mfsScore = 0;
  }

  const streak = Number(updated.forensics?.onTimeStreakMonths) || bills.length;
  const tenureBonus = Math.min(28, Math.round(yearsOperating * 6));
  const streakBonus = Math.min(44, streak * 2 + bills.length * 4);
  const linkBonus =
    updated.forensics?.entityLinkStatus === 'VERIFIED'
      ? 20
      : updated.forensics?.entityLinkStatus === 'PARTIAL_MATCH'
      ? 12
      : 0;
  let utilityTenureScore = Math.min(96, tenureBonus + streakBonus + linkBonus);
  if (kwhContradiction) {
    utilityTenureScore = Math.min(34, utilityTenureScore);
  }

  const uniqueChallans = annotatedChallans.filter((c) => c.hashStatus === 'UNIQUE');
  const dmsCount = uniqueChallans.filter((c) => c.type === 'Printed DMS').length;
  const matchedCount = uniqueChallans.filter((c) => c.mfsCrossMatched).length;
  let challanScore = Math.min(
    95,
    uniqueChallans.length * 14 + dmsCount * 10 + matchedCount * 8
  );
  if (crossDupCount > 0) challanScore = Math.min(20, challanScore);
  if (selfDupCount > 0) challanScore = Math.max(15, challanScore - 20);

  const weightedConfidence = Math.min(
    96,
    Math.round(mfsScore * 0.45 + utilityTenureScore * 0.35 + challanScore * 0.2)
  );

  updated.pillars = {
    ...updated.pillars,
    mfsScore,
    utilityTenureScore,
    challanScore,
    weightedConfidence,
    mfsNote: isCashOnly
      ? '100%-cash operation declared; underwriting anchored on 35% utility/tenure + 20% supplier challans.'
      : updated.pillars?.mfsNote || 'Digital inflows & supplier payouts verified.',
    challanNote:
      crossDupCount > 0
        ? `Blocked: ${crossDupCount} challan matches a duplicate cross-merchant hash.`
        : `${uniqueChallans.length} unique challan(s) recorded (${dmsCount} Printed DMS).`,
  };

  // 4. Downside Cash-Flow Solver (DSCR >= 1.4x)
  const reconstructedMonthlyNetBdt = Math.max(
    updated.credit?.reconstructedMonthlyNetBdt || 0,
    Math.round(estimatedMonthlyTurnover * 0.16)
  );
  const p25SlowMonthSurplusBdt = Math.round(reconstructedMonthlyNetBdt * 0.74);
  const maxMonthlyDebtService = Math.floor(p25SlowMonthSurplusBdt / 1.4);

  const cgsCap = updated.isWomanLed ? 2500000 : 500000;
  const tenureMonths = Number(updated.credit?.recommendedTenureMonths) || 12;
  const rawCapacity = Math.min(
    cgsCap,
    Math.round((maxMonthlyDebtService * tenureMonths) / 1.07 / 5000) * 5000
  );
  const maxSafeCapacityBdt = Math.max(0, rawCapacity);
  const requestedAmountBdt = Math.min(2500000, Math.max(20000, Number(updated.credit?.requestedAmountBdt) || 150000));

  // 5. Hard Policy & Fraud Gate
  const hasFraud =
    !updated.forensics.pdfChecksumPassed ||
    Boolean(updated.forensics.washTradeDetected) ||
    crossDupCount > 0;
  const underMinimumTenure = yearsOperating < 0.5;
  const isDraft = String(updated.submittedAt || '').includes('Draft');
  const lowConfidenceBlocked =
    !isDraft && !isCashOnly && weightedConfidence < 40;

  let routingBand = updated.routingBand;
  let recommendedLimitBdt = 0;
  let trancheType = 'Blocked';

  if (hasFraud) {
    routingBand = 'FRAUD_FLAGGED';
    recommendedLimitBdt = 0;
    trancheType = 'Blocked (Fraud Hold)';
  } else if (lowConfidenceBlocked) {
    routingBand = 'FRAUD_FLAGGED';
    recommendedLimitBdt = 0;
    trancheType = 'Blocked (Low Evidence <40%)';
  } else if (
    updated.routingBand === 'APPROVED_FULL' ||
    updated.routingBand === 'APPROVED_STARTER' ||
    updated.routingBand === 'DECLINED' ||
    updated.routingBand === 'CLARIFICATION_REQUESTED'
  ) {
    routingBand = updated.routingBand;
    recommendedLimitBdt =
      updated.routingBand === 'APPROVED_FULL'
        ? Math.min(requestedAmountBdt, maxSafeCapacityBdt)
        : updated.routingBand === 'APPROVED_STARTER'
        ? Math.round(Math.min(requestedAmountBdt, maxSafeCapacityBdt) * 0.45 / 1000) * 1000
        : updated.credit?.recommendedLimitBdt || 0;
    trancheType =
      updated.routingBand === 'APPROVED_FULL'
        ? 'Full Safe Limit'
        : updated.routingBand === 'APPROVED_STARTER'
        ? 'Starter Tranche (45%)'
        : updated.credit?.trancheType || 'Pending';
  } else if (underMinimumTenure) {
    // Slide 3 (3A): <6m tenure routes to Human Queue instead of Fast-Track or hard reject
    routingBand = 'NEEDS_HUMAN_CONFIRMATION';
    recommendedLimitBdt = Math.round((Math.min(requestedAmountBdt, maxSafeCapacityBdt) * 0.45) / 1000) * 1000;
    trancheType = 'Starter Tranche (45% · <6m Review)';
  } else if (weightedConfidence >= 75 && !kwhContradiction) {
    routingBand = 'FAST_TRACK';
    recommendedLimitBdt = Math.min(requestedAmountBdt, maxSafeCapacityBdt);
    trancheType = 'Full Safe Limit';
  } else {
    routingBand = 'NEEDS_HUMAN_CONFIRMATION';
    recommendedLimitBdt = Math.round((Math.min(requestedAmountBdt, maxSafeCapacityBdt) * 0.45) / 1000) * 1000;
    trancheType = 'Starter Tranche (45%)';
  }

  const frequency = updated.credit?.installmentFrequency || 'Bi-Weekly';
  const preferredMarketDay = updated.credit?.preferredMarketDay || 'Thursday';
  const recommendedInstallmentBdt = computeInstallmentAmount(
    recommendedLimitBdt,
    tenureMonths,
    FORMAL_CMSME_APR_PCT,
    frequency
  );

  const monthlyEquivalentService =
    recommendedInstallmentBdt * (FREQUENCY_CYCLES_PER_MONTH[frequency] || 2);
  const downsideDscr =
    monthlyEquivalentService > 0
      ? Number((p25SlowMonthSurplusBdt / monthlyEquivalentService).toFixed(2))
      : 0;

  const calibratedPdPct = hasFraud
    ? 38.6
    : underMinimumTenure
    ? Number(Math.max(4.5, Math.min(16.0, 12.8 - weightedConfidence * 0.08)).toFixed(1))
    : Number(Math.max(1.8, Math.min(14.5, 11.2 - weightedConfidence * 0.09)).toFixed(1));

  const lgdPct = updated.isWomanLed ? 58 : 62;
  const cgsEligible = !hasFraud && recommendedLimitBdt > 0;
  const cgsLgdPct = cgsEligible ? 20 : lgdPct;
  const eclStandardBdt = Math.round(recommendedLimitBdt * (calibratedPdPct / 100) * (lgdPct / 100));
  const eclWithCgsBdt = Math.round(recommendedLimitBdt * (calibratedPdPct / 100) * (cgsLgdPct / 100));

  // Build checklist items dynamically for moderate / blocked files
  const existingChecklistMap = new Map(
    (updated.hitlChecklist || []).map((c) => [c.id, c.resolved])
  );
  const hitlChecklist = [];
  if (underMinimumTenure) {
    hitlChecklist.push({
      id: 'chk-tenure',
      label: `Shop tenure (${yearsOperating} yrs) is under 6 months — verify physical shop & local references for Starter Tranche.`,
      resolved: Boolean(existingChecklistMap.get('chk-tenure')),
      severity: 'amber',
    });
  }
  if (hasFraud) {
    hitlChecklist.push({
      id: 'chk-fraud',
      label: 'Hard Fraud Flag: Checksum, wash-trade cycle, or duplicate cross-merchant challan detected.',
      resolved: false,
      severity: 'red',
    });
  }
  if (isCashOnly) {
    hitlChecklist.push({
      id: 'chk-cash',
      label: '100%-Cash shop: verify landlord electricity meter & occupancy deed against physical shop.',
      resolved: Boolean(existingChecklistMap.get('chk-cash')),
      severity: 'amber',
    });
  }
  if (annotatedChallans.some((c) => c.type === 'Handwritten' || c.ocrConfidence < 60)) {
    hitlChecklist.push({
      id: 'chk-1',
      label: 'Confirm handwritten challan total or exclude low-OCR slip from restock turnover.',
      resolved: Boolean(existingChecklistMap.get('chk-1')),
      severity: 'amber',
    });
  }
  if (updated.forensics.entityLinkStatus !== 'VERIFIED') {
    hitlChecklist.push({
      id: 'chk-2',
      label: `Verify NID & rent deed linkage to meter ${updated.forensics.meterNumber || 'on file'}.`,
      resolved: Boolean(existingChecklistMap.get('chk-2')),
      severity: 'info',
    });
  }
  if (annotatedChallans.length < 3 && !hasFraud) {
    hitlChecklist.push({
      id: 'chk-challan-min',
      label: `Only ${annotatedChallans.length} challan(s) attached (recommended 3–5 slips for full confidence).`,
      resolved: Boolean(existingChecklistMap.get('chk-challan-min')),
      severity: 'info',
    });
  }

  // Dynamic SHAP waterfall factors
  const shapFactors = [
    {
      label: `${streak}m consistent ${updated.forensics.utilityProvider || 'utility'} payment streak`,
      impactPts: streak >= 12 ? 16 : Math.max(4, streak),
      category: 'Utility',
    },
    isCashOnly
      ? {
          label: '100%-cash mode — no digital MFS sales trail attached',
          impactPts: -12,
          category: 'MFS',
        }
      : {
          label: `MFS digital trail & supplier payouts (${mfsScore}/100)`,
          impactPts: mfsScore >= 65 ? 14 : mfsScore >= 45 ? 8 : -10,
          category: 'MFS',
        },
    {
      label: `${uniqueChallans.length} verified wholesale challans (${dmsCount} DMS)`,
      impactPts: uniqueChallans.length >= 3 ? 10 : -5,
      category: 'Challan',
    },
  ];
  if (underMinimumTenure) {
    shapFactors.push({
      label: `Shop tenure ${yearsOperating} yrs (< 6 months policy minimum)`,
      impactPts: -30,
      category: 'Policy',
    });
  }
  if (hasFraud) {
    shapFactors.push({
      label: 'Integrity violation: tampered checksum, wash loop, or duplicate challan',
      impactPts: -34,
      category: 'Fraud',
    });
  }

  const limitFmtBn = `৳${recommendedLimitBdt.toLocaleString('en-IN')}`;
  const fullFmtBn = `৳${maxSafeCapacityBdt.toLocaleString('en-IN')}`;
  const plainBanglaSummary = hasFraud
    ? 'আপনার জমাকৃত কাগজপত্রে হিসাবের গরমিল বা ডুপ্লিকেট চালান শনাক্ত হয়েছে। অনুগ্রহ করে সঠিক নথি নিয়ে শাখায় যোগাযোগ করুন।'
    : underMinimumTenure
    ? `দোকানের বয়স ৬ মাসের কম হওয়ায় আপনার আবেদনটি ব্যাংক অফিসারের বিশেষ যাচাইয়ের জন্য পাঠানো হয়েছে। যাচাই শেষে শুরুতে ${limitFmtBn} টাকা প্রাথমিক ধাপ অনুমোদন হতে পারে।`
    : routingBand === 'FAST_TRACK' || routingBand === 'APPROVED_FULL'
    ? `আপনার দোকানের বিদ্যুৎ বিল, চালান ও লেনদেন যাচাই সম্পন্ন হয়েছে। আপনি ${limitFmtBn} টাকা পূর্ণ নিরাপদ ঋণের জন্য যোগ্য (${preferredMarketDay} বাজারের দিন অনুযায়ী কিস্তি)।`
    : `আপনার বিদ্যুৎ বিল ও দোকানের প্রমাণপত্র যাচাই হয়েছে। শুরুতে ${limitFmtBn} টাকা প্রাথমিক ধাপ সুপারিশ করা হয়েছে। পরপর ৬টি কিস্তি সময়মতো পরিশোধ করলে সীমা বেড়ে ${fullFmtBn} টাকা হবে।`;

  updated.credit = {
    ...updated.credit,
    calibratedPdPct,
    lgdPct,
    cgsEligible,
    cgsLgdPct,
    eclStandardBdt,
    eclWithCgsBdt,
    reconstructedMonthlyNetBdt,
    p25SlowMonthSurplusBdt,
    downsideDscr,
    requestedAmountBdt,
    maxSafeCapacityBdt,
    recommendedLimitBdt,
    trancheType,
    recommendedTenureMonths: tenureMonths,
    recommendedInstallmentBdt,
    installmentFrequency: frequency,
    preferredMarketDay,
    annualBankRatePct: FORMAL_CMSME_APR_PCT,
    informalMahajanRatePct: INFORMAL_MAHAJAN_APR_PCT,
    shapFactors,
    plainBanglaSummary,
  };

  updated.routingBand = routingBand;
  updated.hitlChecklist = hitlChecklist;

  return updated;
}
