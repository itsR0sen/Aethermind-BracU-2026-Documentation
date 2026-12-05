import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Upload,
} from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { SHOPKEEPER_TEXT } from '../../i18n/translations';
import { formatBdt } from '../../utils/formatters';
import {
  computeInstallmentAmount,
  FORMAL_CMSME_APR_PCT,
} from '../../utils/underwritingEngine';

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
  const [cadence, setCadence] = useState(
    activeShopkeeperRecord.credit.installmentFrequency || 'Bi-Weekly'
  );
  const [marketDay, setMarketDay] = useState(
    activeShopkeeperRecord.credit.preferredMarketDay || 'Thursday'
  );
  const [yearsOperating, setYearsOperating] = useState(
    String(activeShopkeeperRecord.yearsOperating || 2.5)
  );
  const [nidNumber, setNidNumber] = useState(
    activeShopkeeperRecord.nidNumber || ''
  );

  const [isCashOnlyShop, setIsCashOnlyShop] = useState(
    Boolean(activeShopkeeperRecord.documents?.mfsDoc?.isCashOnlyShop)
  );
  const [mfsRail, setMfsRail] = useState(
    activeShopkeeperRecord.documents?.mfsDoc?.rail || 'bKash (Personal SIM)'
  );
  const [mfsFileName, setMfsFileName] = useState(
    activeShopkeeperRecord.documents?.mfsDoc?.fileName || ''
  );
  const [retailSalesBdt, setRetailSalesBdt] = useState(
    String(activeShopkeeperRecord.mfs?.retailSalesBdt || 48000)
  );
  const [agentCashInBdt, setAgentCashInBdt] = useState(
    String(activeShopkeeperRecord.mfs?.eveningAgentCashInBdt || 92000)
  );
  const [supplierOutflowBdt, setSupplierOutflowBdt] = useState(
    String(activeShopkeeperRecord.mfs?.supplierOutflowBdt || 118000)
  );

  const [occupancyDocType, setOccupancyDocType] = useState(
    activeShopkeeperRecord.documents?.occupancyDoc?.docType ||
      'Rent Deed & Trade License'
  );
  const [occupancyFileName, setOccupancyFileName] = useState(
    activeShopkeeperRecord.documents?.occupancyDoc?.fileName || ''
  );
  const [submitted, setSubmitted] = useState(false);

  const mfsAttached = isCashOnlyShop || Boolean(mfsFileName);
  const occupancyAttached = Boolean(occupancyFileName);
  const underTenure = Number(yearsOperating) > 0 && Number(yearsOperating) < 0.5;

  const estimatedKisti = useMemo(
    () =>
      computeInstallmentAmount(
        Number(requestedAmount) || 0,
        12,
        FORMAL_CMSME_APR_PCT,
        cadence
      ),
    [requestedAmount, cadence]
  );

  const handleMfsFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMfsFileName(file.name);
    setSubmitted(false);
  };

  const handleOccupancyFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOccupancyFileName(file.name);
    setSubmitted(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!mfsAttached || !occupancyAttached) return;

    submitShopkeeperLoanApplication({
      requestedAmountBdt: Number(requestedAmount),
      installmentFrequency: cadence,
      preferredMarketDay: marketDay,
      yearsOperating: Number(yearsOperating),
      isCashOnlyShop,
      nidNumber,
      mfsDoc: isCashOnlyShop
        ? { attached: false, isCashOnlyShop: true, rail: 'Cash Only' }
        : {
            attached: true,
            fileName: mfsFileName,
            rail: mfsRail,
            rowCount: 142,
            isCashOnlyShop: false,
          },
      occupancyDoc: {
        attached: true,
        fileName: occupancyFileName,
        docType: occupancyDocType,
      },
      mfsSummary: {
        retailSalesBdt: Number(retailSalesBdt),
        eveningAgentCashInBdt: Number(agentCashInBdt),
        supplierOutflowBdt: Number(supplierOutflowBdt),
      },
    });
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl">
      <div className="rounded-lg border border-[#DDE2DD] bg-white p-6">
        <h2 className="text-base font-semibold text-[#121A17]">{t.title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-[#5A6661]">
          {t.subtitle}
        </p>

        {/* Linked Records Summary Strip */}
        <div className="mt-5 grid grid-cols-1 divide-y divide-[#DDE2DD] rounded-md border border-[#DDE2DD] bg-[#F6F7F4] text-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-3.5">
            <span className="text-[#5A6661]">{t.linkedChallans}</span>
            <p className="font-mono tabular-nums mt-1 font-semibold text-[#121A17]">
              {activeShopkeeperRecord.forensics.challans.length}{' '}
              {t.slipsAttached}
            </p>
          </div>
          <div className="p-3.5">
            <span className="text-[#5A6661]">{t.linkedBills}</span>
            <p className="font-mono tabular-nums mt-1 font-semibold text-[#121A17]">
              {activeShopkeeperRecord.forensics.utilityBills.length}{' '}
              {t.receiptsLabel} ({activeShopkeeperRecord.forensics.meterNumber})
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Loan Request, Tenure & Market-Day Alignment */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.requestedAmount}
              </label>
              <input
                type="number"
                min="20000"
                max="2500000"
                step="5000"
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(e.target.value)}
                className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-sm font-semibold text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[#5A6661]">{t.amountHint}</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.yearsOperating}
              </label>
              <input
                type="number"
                min="0.1"
                max="40"
                step="0.1"
                value={yearsOperating}
                onChange={(e) => setYearsOperating(e.target.value)}
                className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-sm font-semibold text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
              {underTenure && (
                <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#B91C1C]">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  <span>{t.tenureWarning}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.cadence}
              </label>
              <select
                value={cadence}
                onChange={(e) => setCadence(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              >
                <option value="Weekly">{t.frequencies.Weekly}</option>
                <option value="Bi-Weekly">{t.frequencies['Bi-Weekly']}</option>
                <option value="Monthly">{t.frequencies.Monthly}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.marketDay}
              </label>
              <select
                value={marketDay}
                onChange={(e) => setMarketDay(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              >
                {Object.entries(t.days).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-3 py-2">
              <p className="text-[11px] text-[#5A6661]">{t.estInstallment}</p>
              <p className="font-mono tabular-nums mt-0.5 text-sm font-bold text-[#0E5A47]">
                {formatBdt(estimatedKisti)}
              </p>
            </div>
          </div>

          {/* MFS / Bank Upload or 100%-Cash Declaration */}
          <div className="rounded-md border border-[#DDE2DD] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#121A17]">{t.mfsPdf}</p>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0E5A47]">
                <input
                  type="checkbox"
                  checked={isCashOnlyShop}
                  onChange={(e) => {
                    setIsCashOnlyShop(e.target.checked);
                    setSubmitted(false);
                  }}
                  className="h-3.5 w-3.5 accent-[#0E5A47]"
                />
                <span>{t.cashOnlyToggle}</span>
              </label>
            </div>

            {isCashOnlyShop ? (
              <p className="mt-3 rounded-md border border-[#B7D6CB] bg-[#EAF3F0] px-3 py-2.5 text-xs text-[#0B3B32]">
                {t.cashOnlyNote}
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5A6661]">
                      {t.mfsRailLabel}
                    </label>
                    <select
                      value={mfsRail}
                      onChange={(e) => setMfsRail(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
                    >
                      <option value="bKash (Personal SIM)">bKash (Personal SIM)</option>
                      <option value="bKash Merchant">bKash Merchant</option>
                      <option value="Nagad (Personal SIM)">Nagad (Personal SIM)</option>
                      <option value="Bank Statement PDF">Bank Statement PDF</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end gap-1.5">
                    <label
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold transition ${
                        mfsFileName
                          ? 'border-[#B7D6CB] bg-[#EAF3F0] text-[#0B3B32]'
                          : 'border-dashed border-[#B8C2BC] bg-[#F6F7F4] text-[#121A17] hover:bg-[#F1F3EF]'
                      }`}
                    >
                      {mfsFileName ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[#0E5A47]" />
                          <span className="truncate">
                            {t.mfsLoaded}: {mfsFileName}
                          </span>
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 text-[#5A6661]" />
                          <span>{t.uploadPdfBtn}</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        className="hidden"
                        onChange={handleMfsFileSelect}
                      />
                    </label>
                  </div>
                </div>

                {!mfsFileName && (
                  <button
                    type="button"
                    onClick={() => {
                      setMfsFileName('bkash_statement_142_rows.pdf');
                      setSubmitted(false);
                    }}
                    className="text-xs font-medium text-[#0E5A47] hover:underline"
                  >
                    {t.loadMfs}
                  </button>
                )}

                {mfsFileName && (
                  <div className="rounded-md border border-[#DDE2DD] bg-[#F6F7F4] p-3">
                    <p className="text-[11px] font-semibold text-[#5A6661]">
                      {t.extractedPreviewTitle}
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] text-[#5A6661]">
                          {t.retailInflowLabel}
                        </label>
                        <input
                          type="number"
                          value={retailSalesBdt}
                          onChange={(e) => setRetailSalesBdt(e.target.value)}
                          className="font-mono tabular-nums mt-0.5 w-full rounded border border-[#DDE2DD] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#121A17]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5A6661]">
                          {t.agentCashInLabel}
                        </label>
                        <input
                          type="number"
                          value={agentCashInBdt}
                          onChange={(e) => setAgentCashInBdt(e.target.value)}
                          className="font-mono tabular-nums mt-0.5 w-full rounded border border-[#DDE2DD] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#121A17]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5A6661]">
                          {t.supplierOutflowLabel}
                        </label>
                        <input
                          type="number"
                          value={supplierOutflowBdt}
                          onChange={(e) => setSupplierOutflowBdt(e.target.value)}
                          className="font-mono tabular-nums mt-0.5 w-full rounded border border-[#DDE2DD] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#121A17]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Occupancy Proof & NID */}
          <div className="rounded-md border border-[#DDE2DD] p-4">
            <p className="text-xs font-semibold text-[#121A17]">{t.rentDoc}</p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-medium text-[#5A6661]">
                  {t.nidNumber}
                </label>
                <input
                  type="text"
                  value={nidNumber}
                  onChange={(e) => setNidNumber(e.target.value)}
                  placeholder="1986269184512"
                  className="font-mono mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#5A6661]">
                  {t.docTypeLabel}
                </label>
                <select
                  value={occupancyDocType}
                  onChange={(e) => setOccupancyDocType(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
                >
                  <option value="Rent Deed & Trade License">
                    Rent Deed & Trade License
                  </option>
                  <option value="Rent Deed Only">Rent Deed Only</option>
                  <option value="Trade License Only">Trade License Only</option>
                </select>
              </div>
            </div>

            <label
              className={`mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-xs font-semibold transition ${
                occupancyFileName
                  ? 'border-[#B7D6CB] bg-[#EAF3F0] text-[#0B3B32]'
                  : 'border-dashed border-[#B8C2BC] bg-[#F6F7F4] text-[#121A17] hover:bg-[#F1F3EF]'
              }`}
            >
              {occupancyFileName ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#0E5A47]" />
                  <span className="truncate">
                    {t.rentLoaded}: {occupancyFileName}
                  </span>
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 text-[#5A6661]" />
                  <span>{t.uploadDocBtn}</span>
                </>
              )}
              <input
                type="file"
                accept=".pdf,image/*"
                className="hidden"
                onChange={handleOccupancyFileSelect}
              />
            </label>

            {!occupancyFileName && (
              <button
                type="button"
                onClick={() => {
                  setOccupancyFileName('rent_deed_trade_license.pdf');
                  setSubmitted(false);
                }}
                className="mt-2 text-xs font-medium text-[#0E5A47] hover:underline"
              >
                {t.loadRent}
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={!mfsAttached || !occupancyAttached}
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
