import React, { useState } from 'react';
import { Plus, Upload, X } from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';

export const OfficerIntakeModal = ({ isOpen, onClose }) => {
  const { createOfficerFieldAppraisal } = useLoanScout();

  const [applicantName, setApplicantName] = useState('');
  const [phone, setPhone] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopCategory, setShopCategory] = useState('Neighborhood Grocery');
  const [area, setArea] = useState('');
  const [nidNumber, setNidNumber] = useState('');
  const [yearsOperating, setYearsOperating] = useState('3.2');
  const [isWomanLed, setIsWomanLed] = useState(false);
  const [isFirstFormalLoan, setIsFirstFormalLoan] = useState(true);

  const [isCashOnlyShop, setIsCashOnlyShop] = useState(false);
  const [mfsRail, setMfsRail] = useState('bKash (Personal SIM)');
  const [mfsFileName, setMfsFileName] = useState('');
  const [retailSalesBdt, setRetailSalesBdt] = useState('85000');
  const [eveningAgentCashInBdt, setEveningAgentCashInBdt] = useState('110000');
  const [supplierOutflowBdt, setSupplierOutflowBdt] = useState('142000');

  const [utilityProvider, setUtilityProvider] = useState('DESCO');
  const [meterNumber, setMeterNumber] = useState('');
  const [receiptType, setReceiptType] = useState('Prepaid Token');
  const [kwh, setKwh] = useState('320');
  const [utilityBillBdt, setUtilityBillBdt] = useState('3550');
  const [onTimeStreakMonths, setOnTimeStreakMonths] = useState('18');
  const [occupancyDocType, setOccupancyDocType] = useState(
    'Rent Deed & Trade License'
  );
  const [occupancyFileName, setOccupancyFileName] = useState('');

  const [supplierName, setSupplierName] = useState('');
  const [challanNo, setChallanNo] = useState('');
  const [challanAmountBdt, setChallanAmountBdt] = useState('46000');
  const [challanType, setChallanType] = useState('Printed DMS');

  const [requestedAmountBdt, setRequestedAmountBdt] = useState('250000');
  const [installmentFrequency, setInstallmentFrequency] = useState('Bi-Weekly');
  const [preferredMarketDay, setPreferredMarketDay] = useState('Thursday');

  if (!isOpen) return null;

  const fillWalkInSample = () => {
    setApplicantName('Roksana Begum');
    setPhone('01755-882210');
    setShopName('Roksana Variety & Stationery');
    setShopCategory('Stationery & General Store');
    setArea('Tilagarh, Sylhet');
    setNidNumber('1988911402291');
    setYearsOperating('3.8');
    setIsWomanLed(true);
    setIsFirstFormalLoan(true);
    setIsCashOnlyShop(false);
    setMfsRail('bKash (Personal SIM)');
    setMfsFileName('roksana_bkash_6m.pdf');
    setRetailSalesBdt('92000');
    setEveningAgentCashInBdt('118000');
    setSupplierOutflowBdt('154000');
    setUtilityProvider('BPDB');
    setMeterNumber('SYL-77210-LT');
    setReceiptType('Prepaid Token');
    setKwh('315');
    setUtilityBillBdt('3420');
    setOnTimeStreakMonths('20');
    setOccupancyDocType('Rent Deed & Trade License');
    setOccupancyFileName('roksana_rent_deed.pdf');
    setSupplierName('Sylhet Paper & Book House');
    setChallanNo(`SYL-${Math.floor(4100 + Math.random() * 899)}`);
    setChallanAmountBdt('52000');
    setChallanType('Printed DMS');
    setRequestedAmountBdt('300000');
    setInstallmentFrequency('Weekly');
    setPreferredMarketDay('Thursday');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!applicantName.trim() || !shopName.trim()) return;
    createOfficerFieldAppraisal({
      applicantName,
      phone: phone || '01700-000000',
      shopName,
      shopCategory,
      area: area || 'Dhaka',
      nidNumber,
      yearsOperating,
      isWomanLed,
      isFirstFormalLoan,
      isCashOnlyShop,
      mfsRail,
      mfsFileName,
      retailSalesBdt,
      eveningAgentCashInBdt,
      supplierOutflowBdt,
      utilityProvider,
      meterNumber,
      receiptType,
      kwh,
      utilityBillBdt,
      onTimeStreakMonths,
      occupancyDocType,
      occupancyFileName,
      supplierName,
      challanNo,
      challanAmountBdt,
      challanType,
      requestedAmountBdt,
      installmentFrequency,
      preferredMarketDay,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121A17]/50 p-4 backdrop-blur-[2px]">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#DDE2DD] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#DDE2DD] pb-4">
          <div>
            <h2 className="text-base font-semibold text-[#121A17]">
              Assisted field appraisal
            </h2>
            <p className="mt-0.5 text-xs text-[#5A6661]">
              Capture merchant documents at the branch or shop visit and run instant scoring.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fillWalkInSample}
              className="rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-2.5 py-1.5 text-xs font-medium text-[#121A17] hover:bg-[#EAF3F0]"
            >
              Fill walk-in sample
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#DDE2DD] p-1.5 text-[#5A6661] hover:bg-[#F1F3EF] hover:text-[#121A17]"
              aria-label="Close intake modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-medium text-[#121A17]">
                Owner full name
              </label>
              <input
                type="text"
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Roksana Begum"
                className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-[#121A17]">
                Shop name
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="Roksana Variety & Stationery"
                className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-[#121A17] focus:border-[#0E5A47] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-[#121A17]">
                Mobile number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01755-882210"
                className="font-mono mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-[#121A17]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#121A17]">
                Market or area
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Tilagarh, Sylhet"
                className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-[#121A17]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#121A17]">
                NID number
              </label>
              <input
                type="text"
                value={nidNumber}
                onChange={(e) => setNidNumber(e.target.value)}
                placeholder="1988911402291"
                className="font-mono mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-[#121A17]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#121A17]">
                Years operating
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={yearsOperating}
                onChange={(e) => setYearsOperating(e.target.value)}
                className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-[#121A17]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-3.5 py-2.5">
            <label className="flex cursor-pointer items-center gap-2 font-medium text-[#121A17]">
              <input
                type="checkbox"
                checked={isWomanLed}
                onChange={(e) => setIsWomanLed(e.target.checked)}
                className="accent-[#0E5A47]"
              />
              <span>Woman-led enterprise (up to ৳25L CGS)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 font-medium text-[#121A17]">
              <input
                type="checkbox"
                checked={isFirstFormalLoan}
                onChange={(e) => setIsFirstFormalLoan(e.target.checked)}
                className="accent-[#0E5A47]"
              />
              <span>First formal bank/MFI loan</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 font-medium text-[#0E5A47]">
              <input
                type="checkbox"
                checked={isCashOnlyShop}
                onChange={(e) => setIsCashOnlyShop(e.target.checked)}
                className="accent-[#0E5A47]"
              />
              <span>100%-cash shop (no MFS trail)</span>
            </label>
          </div>

          {!isCashOnlyShop && (
            <div className="rounded-md border border-[#DDE2DD] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#121A17]">
                  Pillar 1: Digital money trail (45%)
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-dashed border-[#B8C2BC] bg-[#F6F7F4] px-2.5 py-1 font-medium text-[#121A17]">
                  <Upload className="h-3 w-3" />
                  <span>{mfsFileName || 'Attach MFS/Bank PDF'}</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) =>
                      setMfsFileName(e.target.files?.[0]?.name || 'statement.pdf')
                    }
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[#5A6661]">Retail MFS inflows</label>
                  <input
                    type="number"
                    value={retailSalesBdt}
                    onChange={(e) => setRetailSalesBdt(e.target.value)}
                    className="font-mono tabular-nums mt-1 w-full rounded border border-[#DDE2DD] px-2.5 py-1.5 text-[#121A17]"
                  />
                </div>
                <div>
                  <label className="block text-[#5A6661]">Agent cash-ins</label>
                  <input
                    type="number"
                    value={eveningAgentCashInBdt}
                    onChange={(e) => setEveningAgentCashInBdt(e.target.value)}
                    className="font-mono tabular-nums mt-1 w-full rounded border border-[#DDE2DD] px-2.5 py-1.5 text-[#121A17]"
                  />
                </div>
                <div>
                  <label className="block text-[#5A6661]">Supplier payouts</label>
                  <input
                    type="number"
                    value={supplierOutflowBdt}
                    onChange={(e) => setSupplierOutflowBdt(e.target.value)}
                    className="font-mono tabular-nums mt-1 w-full rounded border border-[#DDE2DD] px-2.5 py-1.5 text-[#121A17]"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="rounded-md border border-[#DDE2DD] p-3.5 space-y-3">
            <span className="block font-semibold text-[#121A17]">
              Pillar 2 & 3: Utility meter (35%) and wholesale challan (20%)
            </span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-[#5A6661]">Provider</label>
                <select
                  value={utilityProvider}
                  onChange={(e) => setUtilityProvider(e.target.value)}
                  className="mt-1 w-full rounded border border-[#DDE2DD] bg-white px-2 py-1.5 text-[#121A17]"
                >
                  <option value="DESCO">DESCO</option>
                  <option value="DPDC">DPDC</option>
                  <option value="Palli Bidyut">Palli Bidyut</option>
                  <option value="BPDB">BPDB</option>
                </select>
              </div>
              <div>
                <label className="block text-[#5A6661]">Meter number</label>
                <input
                  type="text"
                  value={meterNumber}
                  onChange={(e) => setMeterNumber(e.target.value)}
                  placeholder="SYL-77210-LT"
                  className="font-mono mt-1 w-full rounded border border-[#DDE2DD] px-2 py-1.5 text-[#121A17]"
                />
              </div>
              <div>
                <label className="block text-[#5A6661]">Monthly kWh</label>
                <input
                  type="number"
                  value={kwh}
                  onChange={(e) => setKwh(e.target.value)}
                  className="font-mono tabular-nums mt-1 w-full rounded border border-[#DDE2DD] px-2 py-1.5 text-[#121A17]"
                />
              </div>
              <div>
                <label className="block text-[#5A6661]">Bill streak (mos)</label>
                <input
                  type="number"
                  value={onTimeStreakMonths}
                  onChange={(e) => setOnTimeStreakMonths(e.target.value)}
                  className="font-mono tabular-nums mt-1 w-full rounded border border-[#DDE2DD] px-2 py-1.5 text-[#121A17]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[#5A6661]">Primary supplier</label>
                <input
                  type="text"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="Sylhet Paper House"
                  className="mt-1 w-full rounded border border-[#DDE2DD] px-2.5 py-1.5 text-[#121A17]"
                />
              </div>
              <div>
                <label className="block text-[#5A6661]">Challan no.</label>
                <input
                  type="text"
                  value={challanNo}
                  onChange={(e) => setChallanNo(e.target.value)}
                  placeholder="SYL-4102"
                  className="font-mono mt-1 w-full rounded border border-[#DDE2DD] px-2.5 py-1.5 text-[#121A17]"
                />
              </div>
              <div>
                <label className="block text-[#5A6661]">Challan amount (BDT)</label>
                <input
                  type="number"
                  value={challanAmountBdt}
                  onChange={(e) => setChallanAmountBdt(e.target.value)}
                  className="font-mono tabular-nums mt-1 w-full rounded border border-[#DDE2DD] px-2.5 py-1.5 text-[#121A17]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-medium text-[#121A17]">
                Requested amount (BDT)
              </label>
              <input
                type="number"
                min="20000"
                max="2500000"
                step="5000"
                value={requestedAmountBdt}
                onChange={(e) => setRequestedAmountBdt(e.target.value)}
                className="font-mono tabular-nums mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 font-semibold text-[#121A17]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#121A17]">
                Repayment cadence
              </label>
              <select
                value={installmentFrequency}
                onChange={(e) => setInstallmentFrequency(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-[#121A17]"
              >
                <option value="Weekly">Weekly</option>
                <option value="Bi-Weekly">Bi-Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#121A17]">
                Busy market day
              </label>
              <select
                value={preferredMarketDay}
                onChange={(e) => setPreferredMarketDay(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#DDE2DD] bg-white px-3 py-2 text-[#121A17]"
              >
                {[
                  'Saturday',
                  'Sunday',
                  'Monday',
                  'Tuesday',
                  'Wednesday',
                  'Thursday',
                  'Friday',
                ].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#DDE2DD] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#DDE2DD] bg-white px-4 py-2 font-semibold text-[#121A17] hover:bg-[#F1F3EF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0E5A47] px-4 py-2 font-semibold text-white hover:bg-[#0A4637]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Run appraisal & add to queue</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
