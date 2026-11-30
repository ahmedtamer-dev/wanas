import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ZekraProvider, useZekra } from './context/ZekraContext';
import LandingPage from './pages/LandingPage';
import MobileShowcasePage from './pages/MobileShowcasePage';
import FamilyApp from './pages/FamilyApp';
import LoginPage from './pages/LoginPage';
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import HospitalDashboard from './pages/hospital/HospitalDashboard';

function RequireAuth({ children }) {
  const { authUser } = useZekra();
  const location = useLocation();
  if (!authUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

export default function App() {
  return (
    <ZekraProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/try" element={<MobileShowcasePage />} />
          <Route path="/patient/*" element={<MobileShowcasePage />} />
          <Route path="/family/*" element={<FamilyApp />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/patient-dashboard/*"
            element={
              <RequireAuth>
                <PatientDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/doctor/*"
            element={
              <RequireAuth>
                <DoctorDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/hospital/*"
            element={
              <RequireAuth>
                <HospitalDashboard />
              </RequireAuth>
            }
          />
          <Route path="*" element={<LandingPage />} />
        </Routes>
      </BrowserRouter>
    </ZekraProvider>
  );
}
