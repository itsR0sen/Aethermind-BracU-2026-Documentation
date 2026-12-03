import React from 'react';
import { LoanScoutProvider, useLoanScout } from './context/LoanScoutContext';
import { AppraisalPdfModal } from './components/AppraisalPdfModal';
import { AuthGateway } from './features/auth/AuthGateway';
import { UnauthorizedGuard } from './features/auth/UnauthorizedGuard';
import { ShopkeeperLayout } from './features/shopkeeper/ShopkeeperLayout';
import { OfficerLayout } from './features/officer/OfficerLayout';

const LoanScoutShell = () => {
  const { currentUser, requestedSection } = useLoanScout();

  if (!currentUser) {
    return <AuthGateway />;
  }

  const activeSection = requestedSection || currentUser.role;

  if (activeSection !== currentUser.role) {
    return (
      <div className="min-h-screen bg-[#F6F7F4] text-[#121A17]">
        <UnauthorizedGuard requiredRole={activeSection} />
      </div>
    );
  }

  return (
    <>
      {activeSection === 'shopkeeper' ? (
        <ShopkeeperLayout />
      ) : (
        <OfficerLayout />
      )}
      <AppraisalPdfModal />
    </>
  );
};

export const App = () => {
  return (
    <LoanScoutProvider>
      <LoanScoutShell />
    </LoanScoutProvider>
  );
};

export default App;
