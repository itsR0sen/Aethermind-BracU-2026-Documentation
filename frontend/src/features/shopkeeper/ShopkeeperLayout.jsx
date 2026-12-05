import React from 'react';
import {
  FileSpreadsheet,
  LayoutDashboard,
  Receipt,
  Zap,
} from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { SHELL_TEXT, SHOPKEEPER_TEXT } from '../../i18n/translations';
import { AppShell } from '../../components/AppShell';
import { BusinessOverview } from './BusinessOverview';
import { LoanApplicationTab } from './LoanApplicationTab';
import { ChallansTab } from './ChallansTab';
import { UtilityBillsTab } from './UtilityBillsTab';

export const ShopkeeperLayout = () => {
  const {
    language,
    shopkeeperTab,
    setShopkeeperTab,
    activeShopkeeperRecord,
  } = useLoanScout();

  const t = SHOPKEEPER_TEXT[language];
  const st = SHELL_TEXT[language];
  const hasClarification = Boolean(activeShopkeeperRecord.clarificationRequest);

  const navItems = [
    {
      id: 'overview',
      label: t.tabs.overview,
      icon: <LayoutDashboard className="h-4 w-4" />,
      badge: hasClarification ? 1 : 0,
      badgeTone: 'amber',
    },
    {
      id: 'apply',
      label: t.tabs.apply,
      icon: <FileSpreadsheet className="h-4 w-4" />,
    },
    {
      id: 'challans',
      label: t.tabs.challans,
      icon: <Receipt className="h-4 w-4" />,
      badge: activeShopkeeperRecord.forensics.challans.length,
    },
    {
      id: 'bills',
      label: t.tabs.bills,
      icon: <Zap className="h-4 w-4" />,
      badge: activeShopkeeperRecord.forensics.utilityBills.length,
    },
  ];

  return (
    <AppShell
      navItems={navItems}
      activeNavId={shopkeeperTab}
      onSelectNav={setShopkeeperTab}
      headerTitle={activeShopkeeperRecord.shopName}
      headerSubtitle={`${activeShopkeeperRecord.applicantName}, ${activeShopkeeperRecord.area}`}
      headerAction={
        <div className="rounded-md border border-[#DDE2DD] bg-white px-4 py-2 text-right">
          <p className="text-xs text-[#5A6661]">{st.evidenceConfidence}</p>
          <p className="font-mono tabular-nums text-lg font-bold text-[#0E5A47]">
            {activeShopkeeperRecord.pillars.weightedConfidence}%
          </p>
        </div>
      }
    >
      <div className={language === 'bn' ? 'font-bangla' : ''}>
        {shopkeeperTab === 'overview' && <BusinessOverview />}
        {shopkeeperTab === 'apply' && <LoanApplicationTab />}
        {shopkeeperTab === 'challans' && <ChallansTab />}
        {shopkeeperTab === 'bills' && <UtilityBillsTab />}
      </div>
    </AppShell>
  );
};
