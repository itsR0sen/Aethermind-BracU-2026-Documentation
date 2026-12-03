import React from 'react';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';

export const UnauthorizedGuard = ({ requiredRole }) => {
  const { currentUser, navigateSection, logout } = useLoanScout();

  const currentLabel =
    currentUser?.role === 'shopkeeper' ? 'Shopkeeper' : 'Bank officer';
  const requiredLabel =
    requiredRole === 'shopkeeper' ? 'Shopkeeper' : 'Bank officer';

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-lg items-center px-4 py-12">
      <div className="w-full rounded-lg border border-[#F3C2C2] bg-white p-6 sm:p-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#FDF0F0] text-[#B91C1C]">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[#121A17]">
          Access restricted to {requiredLabel.toLowerCase()} accounts
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5A6661]">
          You are currently signed in as <strong>{currentUser?.name}</strong> (
          {currentLabel}). Role permissions prevent opening the{' '}
          {requiredLabel.toLowerCase()} workspace from this session.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigateSection(currentUser.role)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0E5A47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A4637]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to {currentLabel.toLowerCase()} workspace</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#DDE2DD] bg-white px-4 py-2 text-xs font-semibold text-[#121A17] hover:bg-[#F1F3EF]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out and switch role</span>
          </button>
        </div>
      </div>
    </div>
  );
};
