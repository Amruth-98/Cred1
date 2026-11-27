import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminInstitutionsPage } from './pages/admin/AdminInstitutionsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminVerificationRecordsPage } from './pages/admin/AdminVerificationRecordsPage';
import { AgencyDashboard } from './pages/agency/AgencyDashboard';
import { OcrUploadPage } from './pages/agency/OcrUploadPage';
import { VerificationHistoryPage } from './pages/agency/VerificationHistoryPage';
import { VerifyCertificatePage } from './pages/agency/VerifyCertificatePage';
import { AcademicRecordsPage } from './pages/institution/AcademicRecordsPage';
import { AddAcademicRecordPage } from './pages/institution/AddAcademicRecordPage';
import { FacultyDirectoryPage } from './pages/institution/FacultyDirectoryPage';
import { FurtherVerificationPage } from './pages/institution/FurtherVerificationPage';
import { InstitutionDashboard } from './pages/institution/InstitutionDashboard';
import { InstitutionRequestsPage } from './pages/institution/InstitutionRequestsPage';
import { CredSureProvider, useCredSure } from './services/credSureStore';
import type { UserRole } from './types/credsure';

function RoleHomeRedirect() {
  const { currentUser } = useCredSure();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Navigate to={`/${currentUser.role}`} replace />;
}

function ProtectedRoute({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: React.ReactNode;
}) {
  const { currentUser } = useCredSure();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role !== allowedRole) {
    return <Navigate to={`/${currentUser.role}`} replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { currentUser } = useCredSure();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          currentUser ? (
            <Navigate to={`/${currentUser.role}`} replace />
          ) : (
            <LoginPage />
          )
        }
      />

      {/* Role 1: Educational Institution Routes */}
      <Route
        path="/institution"
        element={
          <ProtectedRoute allowedRole="institution">
            <InstitutionDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/records"
        element={
          <ProtectedRoute allowedRole="institution">
            <AcademicRecordsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/add-record"
        element={
          <ProtectedRoute allowedRole="institution">
            <AddAcademicRecordPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/requests"
        element={
          <ProtectedRoute allowedRole="institution">
            <InstitutionRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/further-verification"
        element={
          <ProtectedRoute allowedRole="institution">
            <FurtherVerificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/faculty"
        element={
          <ProtectedRoute allowedRole="institution">
            <FacultyDirectoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/profile"
        element={
          <ProtectedRoute allowedRole="institution">
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Role 2: Verification Agency Routes */}
      <Route
        path="/agency"
        element={
          <ProtectedRoute allowedRole="agency">
            <AgencyDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agency/verify"
        element={
          <ProtectedRoute allowedRole="agency">
            <VerifyCertificatePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agency/ocr"
        element={
          <ProtectedRoute allowedRole="agency">
            <OcrUploadPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agency/history"
        element={
          <ProtectedRoute allowedRole="agency">
            <VerificationHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agency/profile"
        element={
          <ProtectedRoute allowedRole="agency">
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Role 3: Administrator Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/institutions"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminInstitutionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/records"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminVerificationRecordsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminAuditLogsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/profile"
        element={
          <ProtectedRoute allowedRole="admin">
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Default & Catch-all */}
      <Route path="/" element={<RoleHomeRedirect />} />
      <Route path="*" element={<RoleHomeRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <CredSureProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </CredSureProvider>
  );
}
