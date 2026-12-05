import React, { useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { SHOPKEEPER_TEXT } from '../../i18n/translations';
import { formatBdt } from '../../utils/formatters';

export const UtilityBillsTab = () => {
  const { language, activeShopkeeperRecord, addUtilityBillToShopkeeper } =
    useLoanScout();

  const t = SHOPKEEPER_TEXT[language].bills;

  const [provider, setProvider] = useState('DESCO');
  const [meterNumber, setMeterNumber] = useState(
    activeShopkeeperRecord.forensics.meterNumber || 'DES-44912-LT'
  );
  const [billingMonth, setBillingMonth] = useState('Dec 2026');
  const [kwh, setKwh] = useState('');
  const [amountBdt, setAmountBdt] = useState('');
  const [receiptType, setReceiptType] = useState('Prepaid Token');
  const [receiptFile, setReceiptFile] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  const fillSample = () => {
    setProvider('DESCO');
    setMeterNumber('DES-44912-LT');
    setBillingMonth('Dec 2026');
    setKwh('355');
    setAmountBdt('3890');
    setReceiptType('Prepaid Token');
    setReceiptFile('desco_dec_receipt.jpg');
    setPreviewUrl('');
    setSavedToast(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptFile(file.name);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!meterNumber.trim() || !amountBdt || !kwh) return;
    addUtilityBillToShopkeeper({
      provider,
      meterNumber: meterNumber.trim(),
      billingMonth,
      kwh: Number(kwh),
      amountBdt: Number(amountBdt),
      receiptType,
      fileName: receiptFile,
      previewUrl,
    });
    setKwh('');
    setAmountBdt('');
    setReceiptFile('');
    setPreviewUrl('');
    setSavedToast(true);
  };

  const bills = activeShopkeeperRecord.forensics.utilityBills || [];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add Bill Form */}
      <div className="rounded-lg border border-[#DDE2DD] bg-white p-5 lg:col-span-5">
        <div className="flex items-start justify-between gap-2 border-b border-[#DDE2DD] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#121A17]">{t.addTitle}</h2>
            <p className="mt-0.5 text-xs text-[#5A6661]">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={fillSample}
            className="shrink-0 rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-2.5 py-1 text-xs font-medium text-[#121A17] hover:bg-[#EAF3F0]"
          >
            {t.sampleBtn}
          </button>
        </div>

        <form onSubmit={handleAdd} className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.provider}
              </label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              >
                <option value="DESCO">DESCO</option>
                <option value="DPDC">DPDC</option>
                <option value="Palli Bidyut">Palli Bidyut (REB)</option>
                <option value="BPDB">BPDB / NESCO</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.receiptType}
              </label>
              <select
                value={receiptType}
                onChange={(e) => setReceiptType(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              >
                <option value="Prepaid Token">{t.prepaidOption}</option>
                <option value="Postpaid Bill">{t.postpaidOption}</option>
                <option value="Residential Bill">{t.residentialOption}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.meterNo}
              </label>
              <input
                type="text"
                required
                value={meterNumber}
                onChange={(e) => setMeterNumber(e.target.value)}
                className="font-mono mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.billingMonth}
              </label>
              <input
                type="text"
                required
                value={billingMonth}
                onChange={(e) => setBillingMonth(e.target.value)}
                placeholder="Dec 2026"
                className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.kwh}
              </label>
              <input
                type="number"
                required
                min="1"
                value={kwh}
                onChange={(e) => setKwh(e.target.value)}
                placeholder="355"
                className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs font-semibold text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.amount}
              </label>
              <input
                type="number"
                required
                min="50"
                value={amountBdt}
                onChange={(e) => setAmountBdt(e.target.value)}
                placeholder="3890"
                className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs font-semibold text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-center rounded-md border border-dashed border-[#B8C2BC] bg-[#F6F7F4] px-3 py-2.5 text-xs text-[#5A6661] hover:bg-[#F1F3EF]">
            <span className="truncate">{receiptFile || t.fileHint}</span>
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {previewUrl && (
            <img
              src={previewUrl}
              alt="Utility receipt preview"
              className="h-24 w-full rounded-md border border-[#DDE2DD] object-cover"
            />
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#0E5A47] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0A4637]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.addBtn}</span>
          </button>

          {savedToast && (
            <p className="flex items-center gap-1.5 rounded-md border border-[#B7D6CB] bg-[#EAF3F0] px-3 py-2 text-xs font-medium text-[#0B3B32]">
              <CheckCircle2 className="h-4 w-4 text-[#0E5A47]" />
              <span>{t.addedMsg}</span>
            </p>
          )}
        </form>
      </div>

      {/* Bill History Table */}
      <div className="rounded-lg border border-[#DDE2DD] bg-white p-5 lg:col-span-7">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#121A17]">
            {t.listTitle} ({bills.length})
          </h3>
          <span className="font-mono tabular-nums rounded-sm border border-[#B7D6CB] bg-[#EAF3F0] px-2 py-0.5 text-xs font-medium text-[#0E5A47]">
            {activeShopkeeperRecord.forensics.onTimeStreakMonths}
            {t.streakUnit}
          </span>
        </div>

        <div className="overflow-x-auto rounded-md border border-[#DDE2DD]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DDE2DD] bg-[#F6F7F4] text-[#5A6661]">
              <tr>
                <th className="px-3.5 py-2.5 font-medium">{t.cols.providerMeter}</th>
                <th className="px-3.5 py-2.5 font-medium">{t.cols.month}</th>
                <th className="px-3.5 py-2.5 font-medium">{t.cols.units}</th>
                <th className="px-3.5 py-2.5 font-medium">{t.cols.paid}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE2DD]">
              {bills.map((b) => (
                <tr key={b.id}>
                  <td className="px-3.5 py-2.5">
                    <p className="font-semibold text-[#121A17]">{b.provider}</p>
                    <p className="font-mono text-[11px] text-[#5A6661]">
                      {b.meterNumber} ({b.receiptType})
                    </p>
                  </td>
                  <td className="px-3.5 py-2.5 text-[#121A17]">
                    {b.billingMonth}
                  </td>
                  <td className="font-mono tabular-nums px-3.5 py-2.5 text-[#121A17]">
                    {b.kwh} kWh
                  </td>
                  <td className="font-mono tabular-nums px-3.5 py-2.5 font-semibold text-[#0E5A47]">
                    {formatBdt(b.amountBdt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
