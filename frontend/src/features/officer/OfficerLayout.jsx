import React from 'react';
import { Activity, FileSearch, Inbox } from 'lucide-react';
import { useLoanScout } from '../../context/LoanScoutContext';
import { AppShell } from '../../components/AppShell';
import { ApplicantsQueue } from './ApplicantsQueue';
import { ApplicantDossier } from './ApplicantDossier';
import { EwsRadar } from './EwsRadar';

export const OfficerLayout = () => {
  const {
    currentUser,
    officerTab,
    setOfficerTab,
    pendingHitlCount,
    ewsBorrowers,
  } = useLoanScout();

  const alertCount = ewsBorrowers.filter((b) => b.status !== 'GREEN').length;

  const navItems = [
    {
      id: 'queue',
      label: 'Applicants & confirmation',
      icon: <Inbox className="h-4 w-4" />,
      badge: pendingHitlCount,
      badgeTone: 'amber',
    },
    {
      id: 'dossier',
      label: 'Applicant dossier',
      icon: <FileSearch className="h-4 w-4" />,
    },
    {
      id: 'ews',
      label: 'Early warning monitor',
      icon: <Activity className="h-4 w-4" />,
      badge: alertCount,
      badgeTone: 'red',
    },
  ];

  const titles = {
    queue: 'Underwriting queue and human confirmation',
    dossier: 'Applicant dossier and forensic checks',
    ews: 'Portfolio early warning monitor',
  };

  return (
    <AppShell
      navItems={navItems}
      activeNavId={officerTab}
      onSelectNav={setOfficerTab}
      headerTitle={titles[officerTab]}
      headerSubtitle={`${currentUser?.name || 'Credit Officer'}, ${
        currentUser?.branch || 'SME Credit Hub'
      }`}
      headerAction={
        <span className="font-mono rounded-md border border-[#DDE2DD] bg-white px-3 py-1.5 text-xs font-medium text-[#5A6661]">
          {currentUser?.officerId || 'OFFICER'}
        </span>
      }
    >
      {officerTab === 'queue' && <ApplicantsQueue />}
      {officerTab === 'dossier' && <ApplicantDossier />}
      {officerTab === 'ews' && <EwsRadar />}
    </AppShell>
  );
};
