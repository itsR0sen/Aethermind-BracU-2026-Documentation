export function formatBdt(amount) {
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
  return `৳${formatted}`;
}

export function formatBdtCompact(amount) {
  if (amount >= 10000000) {
    return `৳${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `৳${(amount / 100000).toFixed(2)} L`;
  }
  return formatBdt(amount);
}

export function getRoutingMeta(band, language = 'en') {
  const isBn = language === 'bn';

  switch (band) {
    case 'FAST_TRACK':
      return {
        label: isBn ? 'দ্রুত অনুমোদনের যোগ্য' : 'Fast-track ready',
        badgeClass: 'bg-[#EAF3F0] text-[#0B3B32] border-[#B7D6CB]',
        dotClass: 'bg-[#0E5A47]',
      };
    case 'NEEDS_HUMAN_CONFIRMATION':
      return {
        label: isBn ? 'অফিসার যাচাই পর্যায়ে' : 'Needs human confirmation',
        badgeClass: 'bg-[#FEF7E6] text-[#92400E] border-[#F2D49B]',
        dotClass: 'bg-[#B45309]',
      };
    case 'FRAUD_FLAGGED':
      return {
        label: isBn ? 'জালিয়াতি সন্দেহে স্থগিত' : 'Fraud flagged',
        badgeClass: 'bg-[#FDF0F0] text-[#991B1B] border-[#F3C2C2]',
        dotClass: 'bg-[#B91C1C]',
      };
    case 'POLICY_BLOCKED':
      return {
        label: isBn ? 'নীতিমালা স্থগিত (<৬ মাস)' : 'Policy hold (<6m tenure)',
        badgeClass: 'bg-[#FDF0F0] text-[#991B1B] border-[#F3C2C2]',
        dotClass: 'bg-[#B91C1C]',
      };
    case 'APPROVED_FULL':
      return {
        label: isBn ? 'অনুমোদিত (পূর্ণ সীমা)' : 'Approved (full limit)',
        badgeClass: 'bg-[#EAF3F0] text-[#0B3B32] border-[#96C4B5]',
        dotClass: 'bg-[#0E5A47]',
      };
    case 'APPROVED_STARTER':
      return {
        label: isBn ? 'অনুমোদিত (প্রাথমিক ধাপ)' : 'Confirmed (starter limit)',
        badgeClass: 'bg-[#EAF3F0] text-[#0E5A47] border-[#B7D6CB]',
        dotClass: 'bg-[#0E5A47]',
      };
    case 'CLARIFICATION_REQUESTED':
      return {
        label: isBn ? 'তথ্য চাওয়া হয়েছে' : 'Clarification requested',
        badgeClass: 'bg-[#FEF7E6] text-[#92400E] border-[#F2D49B]',
        dotClass: 'bg-[#B45309]',
      };
    case 'DECLINED':
    default:
      return {
        label: isBn ? 'প্রত্যাখ্যাত' : 'Declined',
        badgeClass: 'bg-[#F1F3EF] text-[#5A6661] border-[#DDE2DD]',
        dotClass: 'bg-[#5A6661]',
      };
  }
}
