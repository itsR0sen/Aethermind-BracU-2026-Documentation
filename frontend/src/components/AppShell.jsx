import React, { useState } from 'react';
import {
  Building2,
  LogOut,
  Menu,
  RotateCcw,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import { useLoanScout } from '../context/LoanScoutContext';
import { SHELL_TEXT } from '../i18n/translations';

export const AppShell = ({
  navItems,
  activeNavId,
  onSelectNav,
  headerTitle,
  headerSubtitle,
  headerAction,
  children,
}) => {
  const {
    currentUser,
    requestedSection,
    navigateSection,
    logout,
    language,
    setLanguage,
    resetDemoState,
  } = useLoanScout();

  const [mobileOpen, setMobileOpen] = useState(false);

  const isShopkeeper = currentUser?.role === 'shopkeeper';
  const uiLang = isShopkeeper ? language : 'en';
  const st = SHELL_TEXT[uiLang] || SHELL_TEXT.en;

  const SidebarBody = (
    <div
      className={`flex h-full flex-col justify-between bg-white ${
        uiLang === 'bn' ? 'font-bangla' : ''
      }`}
    >
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-[#DDE2DD] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0B3B32] text-white">
              <ShieldCheck className="h-4 w-4 text-[#7CE0C3]" />
            </div>
            <div>
              <span className="block text-sm font-bold text-[#121A17]">
                LoanScout
              </span>
              <span className="block text-[11px] text-[#5A6661]">
                {isShopkeeper ? st.shopkeeperPortal : st.officerCockpit}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded p-1 text-[#5A6661] lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Workspace Navigation */}
        <nav className="space-y-1 px-3 py-4" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const active = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-md border-l-2 px-3 py-2 text-left text-sm font-medium transition ${
                  active
                    ? 'border-[#0E5A47] bg-[#EAF3F0] font-semibold text-[#0B3B32]'
                    : 'border-transparent text-[#5A6661] hover:bg-[#F1F3EF] hover:text-[#121A17]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`font-mono tabular-nums rounded-sm px-1.5 py-0.5 text-[11px] font-semibold ${
                      item.badgeTone === 'amber'
                        ? 'bg-[#FEF7E6] text-[#B45309]'
                        : item.badgeTone === 'red'
                        ? 'bg-[#FDF0F0] text-[#B91C1C]'
                        : 'bg-[#F1F3EF] text-[#121A17]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Role Section Switcher */}
        <div className="mx-3 mt-2 border-t border-[#DDE2DD] pt-4">
          <p className="px-2 text-xs font-medium text-[#5A6661]">
            {st.workspaceAccess}
          </p>
          <div className="mt-2 space-y-1">
            <button
              type="button"
              onClick={() => {
                navigateSection('shopkeeper');
                setMobileOpen(false);
              }}
              className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                requestedSection === 'shopkeeper'
                  ? 'bg-[#F1F3EF] font-semibold text-[#121A17]'
                  : 'text-[#5A6661] hover:bg-[#F1F3EF]'
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>{st.shopkeeperSection}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigateSection('officer');
                setMobileOpen(false);
              }}
              className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                requestedSection === 'officer'
                  ? 'bg-[#F1F3EF] font-semibold text-[#121A17]'
                  : 'text-[#5A6661] hover:bg-[#F1F3EF]'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>{st.officerSection}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom User Session & Controls */}
      <div className="space-y-3 border-t border-[#DDE2DD] p-4">
        {isShopkeeper && (
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
            className="w-full rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-3 py-1.5 text-xs font-semibold text-[#121A17] hover:bg-[#EAF3F0]"
          >
            {st.switchLang}
          </button>
        )}

        <div className="rounded-md bg-[#F1F3EF] px-3 py-2.5">
          <p className="text-xs font-semibold text-[#121A17]">
            {currentUser?.name}
          </p>
          <p className="text-[11px] text-[#5A6661]">
            {isShopkeeper ? currentUser?.shopName : currentUser?.branch}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetDemoState}
            title={st.resetTitle}
            className="inline-flex items-center justify-center rounded-md border border-[#DDE2DD] bg-white p-2 text-[#5A6661] hover:bg-[#F1F3EF] hover:text-[#121A17]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#DDE2DD] bg-white px-3 py-1.5 text-xs font-semibold text-[#121A17] hover:bg-[#F1F3EF]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{st.signOut}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F4] text-[#121A17]">
      {/* Mobile Top Bar */}
      <div className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-[#DDE2DD] bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-md border border-[#DDE2DD] p-1.5 text-[#121A17]"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-bold text-[#121A17]">LoanScout</span>
        </div>
        <div className="flex items-center gap-2">
          {isShopkeeper && (
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              className="rounded border border-[#DDE2DD] px-2 py-1 text-[11px] font-semibold text-[#121A17]"
            >
              {language === 'en' ? 'বাংলা' : 'EN'}
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="text-xs font-semibold text-[#5A6661] hover:text-[#121A17]"
          >
            {st.signOut}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#121A17]/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#DDE2DD] bg-white">
            {SidebarBody}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen">
        {/* Desktop Fixed Sidebar */}
        <aside className="no-print hidden w-60 shrink-0 border-r border-[#DDE2DD] bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
          {SidebarBody}
        </aside>

        {/* Main Workspace */}
        <main className="no-print min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">
            {headerTitle && (
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#DDE2DD] pb-5">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-[#121A17] sm:text-2xl">
                    {headerTitle}
                  </h1>
                  {headerSubtitle && (
                    <p className="mt-1 text-sm text-[#5A6661]">
                      {headerSubtitle}
                    </p>
                  )}
                </div>
                {headerAction}
              </div>
            )}

            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
