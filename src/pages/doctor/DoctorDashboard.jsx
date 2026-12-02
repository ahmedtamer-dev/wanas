import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import DoctorLayout from './DoctorLayout';
import DoctorOverview from './DoctorOverview';
import DoctorPatientDetail from './DoctorPatientDetail';
import {
  DoctorAlerts,
  DoctorRecordings,
  DoctorReports,
  DoctorFamilyInbox,
  DoctorSettings,
} from './DoctorSubPages';

export default function DoctorDashboard() {
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  return (
    <DoctorLayout
      inviteModalOpen={inviteModalOpen}
      setInviteModalOpen={setInviteModalOpen}
    >
      <Routes>
        <Route
          index
          element={<DoctorOverview onOpenInvite={() => setInviteModalOpen(true)} />}
        />
        <Route
          path="patients"
          element={
            <DoctorOverview
              onOpenInvite={() => setInviteModalOpen(true)}
              directoryMode
            />
          }
        />
        <Route path="patient/:id" element={<DoctorPatientDetail />} />
        <Route path="alerts" element={<DoctorAlerts />} />
        <Route path="recordings" element={<DoctorRecordings />} />
        <Route path="reports" element={<DoctorReports />} />
        <Route path="family" element={<DoctorFamilyInbox />} />
        <Route path="settings" element={<DoctorSettings />} />
      </Routes>
    </DoctorLayout>
  );
}
