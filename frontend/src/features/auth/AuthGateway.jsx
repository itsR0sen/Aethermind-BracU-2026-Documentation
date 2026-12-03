import React, { useState } from 'react';
import {
  Building2,
  KeyRound,
  ShieldCheck,
  Store,
  UserPlus,
} from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { DEMO_ACCOUNTS } from '../../data/fixtures';

export const AuthGateway = () => {
  const { loginDemo, loginWithCredentials, registerAccount } = useLoanScout();

  const [selectedRole, setSelectedRole] = useState('shopkeeper');
  const [authMode, setAuthMode] = useState('signin');

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [secret, setSecret] = useState('');
  const [orgOrShopName, setOrgOrShopName] = useState('');
  const [area, setArea] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isShopkeeper = selectedRole === 'shopkeeper';

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (authMode === 'signin') {
      const res = loginWithCredentials(selectedRole, identifier, secret);
      if (!res.ok) setErrorMsg(res.error);
    } else {
      const res = registerAccount({
        role: selectedRole,
        name,
        identifier,
        secret,
        orgOrShopName,
        area,
      });
      if (!res.ok) setErrorMsg(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F4] lg:grid lg:grid-cols-12">
      {/* Left Brand & Signal Ledger Specimen */}
      <div className="flex flex-col justify-between bg-[#0B3B32] px-6 py-10 text-white sm:px-10 lg:col-span-5 lg:px-12 lg:py-12">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10">
              <ShieldCheck className="h-5 w-5 text-[#7CE0C3]" />
            </div>
            <span className="text-lg font-bold tracking-tight">LoanScout</span>
          </div>

          <h1 className="mt-10 max-w-md text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Spot good borrowers. Stop bad loans before they default.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#C2D6CF]">
            Cash-flow credit appraisal built for neighborhood shops and credit
            officers. Verify mobile money trails, electricity meter history, and
            wholesale challans in one ledger.
          </p>
        </div>

        {/* Weighting Specimen */}
        <div className="mt-10 rounded-lg border border-white/15 bg-white/5 p-5">
          <p className="text-xs font-semibold text-[#C2D6CF]">
            Evidence weighting model
          </p>
          <div className="mt-3 divide-y divide-white/10 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-white">Mobile money and bank statements</span>
              <span className="font-mono tabular-nums font-semibold text-[#7CE0C3]">
                45%
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-white">Electricity meter and shop tenure</span>
              <span className="font-mono tabular-nums font-semibold text-[#7CE0C3]">
                35%
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-white">Wholesale supplier challans</span>
              <span className="font-mono tabular-nums font-semibold text-[#C2D6CF]">
                20%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Workspace */}
      <div className="flex items-center justify-center px-5 py-10 sm:px-10 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-[#121A17]">
              Sign in to your workspace
            </h2>
            <p className="mt-1 text-sm text-[#5A6661]">
              Select your role to continue to LoanScout.
            </p>
          </div>

          {/* Role Selector */}
          <div className="mb-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedRole('shopkeeper');
                setErrorMsg('');
              }}
              className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition ${
                isShopkeeper
                  ? 'border-[#0E5A47] bg-[#EAF3F0]'
                  : 'border-[#DDE2DD] bg-white hover:border-[#B8C2BC]'
              }`}
            >
              <Store
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isShopkeeper ? 'text-[#0E5A47]' : 'text-[#5A6661]'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-[#121A17]">Shopkeeper</p>
                <p className="mt-0.5 text-xs text-[#5A6661]">
                  Sales, bills, challans
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedRole('officer');
                setErrorMsg('');
              }}
              className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition ${
                !isShopkeeper
                  ? 'border-[#0E5A47] bg-[#EAF3F0]'
                  : 'border-[#DDE2DD] bg-white hover:border-[#B8C2BC]'
              }`}
            >
              <Building2
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  !isShopkeeper ? 'text-[#0E5A47]' : 'text-[#5A6661]'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-[#121A17]">Bank officer</p>
                <p className="mt-0.5 text-xs text-[#5A6661]">
                  Underwriting and risk
                </p>
              </div>
            </button>
          </div>

          {/* Auth Card */}
          <div className="rounded-lg border border-[#DDE2DD] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#DDE2DD] pb-3.5">
              <span className="text-sm font-semibold text-[#121A17]">
                {isShopkeeper ? 'Shopkeeper account' : 'Bank officer account'}
              </span>
              <div className="inline-flex rounded-md bg-[#F1F3EF] p-0.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setErrorMsg('');
                  }}
                  className={`rounded px-2.5 py-1 transition ${
                    authMode === 'signin'
                      ? 'bg-white text-[#121A17] shadow-sm'
                      : 'text-[#5A6661]'
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setErrorMsg('');
                  }}
                  className={`rounded px-2.5 py-1 transition ${
                    authMode === 'signup'
                      ? 'bg-white text-[#121A17] shadow-sm'
                      : 'text-[#5A6661]'
                  }`}
                >
                  Create account
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {authMode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#121A17]">
                      {isShopkeeper ? 'Full name' : 'Officer full name'}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={
                        isShopkeeper ? 'Karim Uddin' : 'Tanvir Ahmed'
                      }
                      className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-sm text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#121A17]">
                        {isShopkeeper ? 'Shop name' : 'Branch name'}
                      </label>
                      <input
                        type="text"
                        value={orgOrShopName}
                        onChange={(e) => setOrgOrShopName(e.target.value)}
                        placeholder={
                          isShopkeeper
                            ? 'Mayer Doa Store'
                            : 'Merul Badda SME Hub'
                        }
                        className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-sm text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:outline-none"
                      />
                    </div>
                    {isShopkeeper && (
                      <div>
                        <label className="block text-xs font-medium text-[#121A17]">
                          Market or area
                        </label>
                        <input
                          type="text"
                          value={area}
                          onChange={(e) => setArea(e.target.value)}
                          placeholder="East Rampura, Dhaka"
                          className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-sm text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-[#121A17]">
                  {isShopkeeper
                    ? 'Mobile number'
                    : 'Officer email or employee ID'}
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    isShopkeeper
                      ? DEMO_ACCOUNTS.shopkeeper.phone
                      : DEMO_ACCOUNTS.officer.email
                  }
                  className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-sm text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#121A17]">
                  {isShopkeeper ? '4-digit PIN' : 'Password'}
                </label>
                <input
                  type="password"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder={isShopkeeper ? '1234' : 'Enter password'}
                  className="mt-1 w-full rounded-md border border-[#DDE2DD] px-3 py-2 text-sm text-[#121A17] placeholder:text-[#8B9590] focus:border-[#0E5A47] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="rounded-md border border-[#F3C2C2] bg-[#FDF0F0] px-3 py-2 text-xs font-medium text-[#B91C1C]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0E5A47] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A4637]"
              >
                {authMode === 'signin' ? (
                  <>
                    <KeyRound className="h-4 w-4" />
                    <span>
                      Sign in as {isShopkeeper ? 'shopkeeper' : 'bank officer'}
                    </span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>Create account</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Login */}
            <div className="mt-5 border-t border-[#DDE2DD] pt-4">
              <p className="text-xs font-medium text-[#5A6661]">
                Quick demo access
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => loginDemo('shopkeeper')}
                  className="rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-3 py-2 text-left text-xs font-semibold text-[#121A17] transition hover:border-[#0E5A47] hover:bg-[#EAF3F0]"
                >
                  Open shopkeeper demo ({DEMO_ACCOUNTS.shopkeeper.name})
                </button>
                <button
                  type="button"
                  onClick={() => loginDemo('officer')}
                  className="rounded-md border border-[#DDE2DD] bg-[#F6F7F4] px-3 py-2 text-left text-xs font-semibold text-[#121A17] transition hover:border-[#0E5A47] hover:bg-[#EAF3F0]"
                >
                  Open bank officer demo ({DEMO_ACCOUNTS.officer.name})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
