import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus } from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { SHOPKEEPER_TEXT } from '../../i18n/translations';
import { formatBdt } from '../../utils/formatters';
import { checkDuplicateChallan } from '../../utils/underwritingEngine';

export const ChallansTab = () => {
  const {
    language,
    applicants,
    activeShopkeeperRecord,
    addChallanToShopkeeper,
  } = useLoanScout();

  const t = SHOPKEEPER_TEXT[language].challans;

  const [supplierName, setSupplierName] = useState('');
  const [supplierPhone, setSupplierPhone] = useState('');
  const [challanNo, setChallanNo] = useState('');
  const [date, setDate] = useState('2026-12-02');
  const [amountBdt, setAmountBdt] = useState('');
  const [type, setType] = useState('Printed DMS');
  const [photoName, setPhotoName] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  const dupPreview = useMemo(
    () =>
      checkDuplicateChallan(
        { challanNo, supplierName, amountBdt },
        activeShopkeeperRecord.id,
        applicants
      ),
    [challanNo, supplierName, amountBdt, activeShopkeeperRecord.id, applicants]
  );

  const fillSample = () => {
    setSupplierName('ACI Consumer Brands Dist.');
    setSupplierPhone('01713-XX8841');
    setChallanNo(`ACI-${Math.floor(62000 + Math.random() * 999)}`);
    setDate('2026-12-02');
    setAmountBdt('34800');
    setType('Printed DMS');
    setPhotoName('aci_challan_dec02.jpg');
    setPreviewUrl('');
    setSavedToast(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!supplierName.trim() || !challanNo.trim() || !amountBdt) return;
    addChallanToShopkeeper({
      supplierName: supplierName.trim(),
      supplierPhone: supplierPhone.trim(),
      challanNo: challanNo.trim(),
      date,
      amountBdt: Number(amountBdt),
      type,
      fileName: photoName,
      previewUrl,
    });
    setSupplierName('');
    setSupplierPhone('');
    setChallanNo('');
    setAmountBdt('');
    setPhotoName('');
    setPreviewUrl('');
    setSavedToast(true);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add Challan Form */}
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
          <div>
            <label className="block text-xs font-medium text-[#121A17]">
              {t.supplierName}
            </label>
            <input
              type="text"
              required
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder="PRAN-RFL or Bismillah Wholesale"
              className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.challanNo}
              </label>
              <input
                type="text"
                required
                value={challanNo}
                onChange={(e) => setChallanNo(e.target.value)}
                placeholder="ACI-62910"
                className="font-mono mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.supplierPhone}
              </label>
              <input
                type="text"
                value={supplierPhone}
                onChange={(e) => setSupplierPhone(e.target.value)}
                placeholder="017XX-XXXXXX"
                className="font-mono mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
          </div>

          {dupPreview.isDuplicate && (
            <p className="flex items-center gap-1.5 rounded-md border border-[#F3C2C2] bg-[#FDF0F0] px-3 py-2 text-xs font-medium text-[#B91C1C]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{t.duplicateWarn}</span>
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.amount}
              </label>
              <input
                type="number"
                required
                min="100"
                value={amountBdt}
                onChange={(e) => setAmountBdt(e.target.value)}
                placeholder="34800"
                className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs font-semibold text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.date}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.slipType}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-xs text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              >
                <option value="Printed DMS">{t.printedOption}</option>
                <option value="Handwritten">{t.handwrittenOption}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#121A17]">
                {t.fileLabel}
              </label>
              <label className="mt-1 flex cursor-pointer items-center justify-center rounded-md border border-dashed border-[#B8C2BC] bg-[#F6F7F4] px-2 py-2 text-xs text-[#5A6661] hover:bg-[#F1F3EF]">
                <span className="truncate">{photoName || t.chooseFile}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </div>

          {previewUrl && (
            <img
              src={previewUrl}
              alt="Challan scan preview"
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

      {/* Challans Ledger Table */}
      <div className="rounded-lg border border-[#DDE2DD] bg-white p-5 lg:col-span-7">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#121A17]">
            {t.listTitle} ({activeShopkeeperRecord.forensics.challans.length})
          </h3>
          <span className="text-xs text-[#5A6661]">{t.signalWeight}</span>
        </div>

        <div className="overflow-x-auto rounded-md border border-[#DDE2DD]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DDE2DD] bg-[#F6F7F4] text-[#5A6661]">
              <tr>
                <th className="px-3.5 py-2.5 font-medium">{t.cols.supplier}</th>
                <th className="px-3.5 py-2.5 font-medium">{t.cols.invoiceDate}</th>
                <th className="px-3.5 py-2.5 font-medium">{t.cols.amount}</th>
                <th className="px-3.5 py-2.5 font-medium">{t.cols.verification}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE2DD]">
              {activeShopkeeperRecord.forensics.challans.map((c) => (
                <tr key={c.id}>
                  <td className="px-3.5 py-2.5">
                    <p className="font-semibold text-[#121A17]">{c.supplierName}</p>
                    <p className="text-[11px] text-[#5A6661]">
                      {c.type}
                      {c.fileName ? ` · ${c.fileName}` : ''}
                    </p>
                  </td>
                  <td className="px-3.5 py-2.5">
                    <p className="font-mono text-[#121A17]">#{c.challanNo}</p>
                    <p className="text-[11px] text-[#5A6661]">{c.date}</p>
                  </td>
                  <td className="font-mono tabular-nums px-3.5 py-2.5 font-semibold text-[#121A17]">
                    {formatBdt(c.amountBdt)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {c.hashStatus === 'DUPLICATE_CROSS_MERCHANT' ||
                    c.hashStatus === 'DUPLICATE_SELF' ? (
                      <span className="rounded-sm border border-[#F3C2C2] bg-[#FDF0F0] px-2 py-0.5 text-[11px] font-medium text-[#B91C1C]">
                        {t.badges.duplicate}
                      </span>
                    ) : c.mfsCrossMatched ? (
                      <span className="rounded-sm border border-[#B7D6CB] bg-[#EAF3F0] px-2 py-0.5 text-[11px] font-medium text-[#0E5A47]">
                        {t.badges.matched}
                      </span>
                    ) : (
                      <span className="rounded-sm border border-[#F2D49B] bg-[#FEF7E6] px-2 py-0.5 text-[11px] font-medium text-[#B45309]">
                        {t.badges.pending}
                      </span>
                    )}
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
