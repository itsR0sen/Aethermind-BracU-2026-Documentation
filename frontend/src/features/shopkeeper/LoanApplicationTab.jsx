import React, { useState } from 'react';
import { CheckCircle2, FileText, Upload } from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { SHOPKEEPER_TEXT } from '../../i18n/translations';
import { formatBdt } from '../../utils/formatters';

export const LoanApplicationTab = () => {
  const {
    language,
    activeShopkeeperRecord,
    submitShopkeeperLoanApplication,
  } = useLoanScout();

  const t = SHOPKEEPER_TEXT[language].apply;

  const [requestedAmount, setRequestedAmount] = useState(
    String(activeShopkeeperRecord.credit.requestedAmountBdt || 200000)
  );
  const [cadence, setCadence] = useState('Bi-Weekly');
  const [mfsLoaded, setMfsLoaded] = useState(false);
  const [rentLoaded, setRentLoaded] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!mfsLoaded || !rentLoaded) return;
    submitShopkeeperLoanApplication({
      requestedAmountBdt: Number(requestedAmount),
      installmentFrequency: cadence,
    });
    setSubmitted(true);
  };

  return (
    <div className="max-w-2xl">
      <div className="rounded-lg border border-[#DDE2DD] bg-white p-6">
        <h2 className="text-base font-semibold text-[#121A17]">{t.title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-[#5A6661]">
          {t.subtitle}
        </p>

        {/* Linked Records Summary Strip */}
        <div className="mt-5 grid grid-cols-1 divide-y divide-[#DDE2DD] rounded-md border border-[#DDE2DD] bg-[#F6F7F4] text-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-3.5">
            <span className="text-[#5A6661]">Linked wholesale challans (20%)</span>
            <p className="font-mono tabular-nums mt-1 font-semibold text-[#121A17]">
              {activeShopkeeperRecord.forensics.challans.length} slips attached
            </p>
          </div>
          <div className="p-3.5">
            <span className="text-[#5A6661]">Linked electricity bills (35%)</span>
            <p className="font-mono tabular-nums mt-1 font-semibold text-[#121A17]">
              {activeShopkeeperRecord.forensics.utilityBills.length} receipts (
              {activeShopkeeperRecord.forensics.meterNumber})
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.requestedAmount}
              </label>
              <input
                type="number"
                min="20000"
                max="1500000"
                step="5000"
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(e.target.value)}
                className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-sm font-semibold text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.cadence}
              </label>
              <select
                value={cadence}
                onChange={(e) => setCadence(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-sm text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              >
                <option value="Weekly">Weekly micro-installment</option>
                <option value="Bi-Weekly">Bi-weekly (every 15 days)</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div className="rounded-md border border-[#DDE2DD] p-4">
            <p className="text-xs font-semibold text-[#121A17]">{t.mfsPdf}</p>
            <button
              type="button"
              onClick={() => setMfsLoaded(true)}
              className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-xs font-semibold transition ${
                mfsLoaded
                  ? 'border-[#B7D6CB] bg-[#EAF3F0] text-[#0B3B32]'
                  : 'border-dashed border-[#B8C2BC] bg-[#F6F7F4] text-[#121A17] hover:bg-[#F1F3EF]'
              }`}
            >
              {mfsLoaded ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#0E5A47]" />
                  <span>{t.mfsLoaded}</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 text-[#5A6661]" />
                  <span>{t.loadMfs}</span>
                </>
              )}
            </button>
          </div>

          <div className="rounded-md border border-[#DDE2DD] p-4">
            <p className="text-xs font-semibold text-[#121A17]">{t.rentDoc}</p>
            <button
              type="button"
              onClick={() => setRentLoaded(true)}
              className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-xs font-semibold transition ${
                rentLoaded
                  ? 'border-[#B7D6CB] bg-[#EAF3F0] text-[#0B3B32]'
                  : 'border-dashed border-[#B8C2BC] bg-[#F6F7F4] text-[#121A17] hover:bg-[#F1F3EF]'
              }`}
            >
              {rentLoaded ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#0E5A47]" />
                  <span>{t.rentLoaded}</span>
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 text-[#5A6661]" />
                  <span>{t.loadRent}</span>
                </>
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={!mfsLoaded || !rentLoaded}
            className="w-full rounded-md bg-[#0E5A47] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A4637] disabled:cursor-not-allowed disabled:bg-[#C6CFCB]"
          >
            {t.submitBtn} ({formatBdt(Number(requestedAmount))})
          </button>
        </form>

        {submitted && (
          <div className="mt-4 rounded-md border border-[#B7D6CB] bg-[#EAF3F0] p-4 text-xs text-[#0B3B32]">
            <p className="font-semibold">{t.submittedTitle}</p>
            <p className="mt-1">{t.submittedDesc}</p>
          </div>
        )}
      </div>
    </div>
  );
};
