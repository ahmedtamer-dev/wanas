import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import HospitalLayout from './HospitalLayout';
import HospitalOverview from './HospitalOverview';
import {
  HospitalPatients,
  HospitalAlerts,
  HospitalReports,
  HospitalSettings,
} from './HospitalSubPages';

export default function HospitalDashboard() {
  const [addDoctorOpen, setAddDoctorOpen] = useState(false);

  return (
    <HospitalLayout
      addDoctorOpen={addDoctorOpen}
      setAddDoctorOpen={setAddDoctorOpen}
    >
      <Routes>
        <Route
          index
          element={<HospitalOverview onOpenAddDoctor={() => setAddDoctorOpen(true)} />}
        />
        <Route
          path="doctors"
          element={
            <HospitalOverview
              onOpenAddDoctor={() => setAddDoctorOpen(true)}
              doctorsOnlyMode
            />
          }
        />
        <Route path="patients" element={<HospitalPatients />} />
        <Route path="alerts" element={<HospitalAlerts />} />
        <Route path="reports" element={<HospitalReports />} />
        <Route path="settings" element={<HospitalSettings />} />
      </Routes>
    </HospitalLayout>
  );
}
