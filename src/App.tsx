import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SiteProvider } from '@/services/siteContext';
import { TOKEN_KEY, getStoredUser } from '@/services/api';

import LandingPage from '@/pages/LandingPage';
import AuthLogin from '@/pages/auth/AuthLogin';
import AuthRegister from '@/pages/auth/AuthRegister';
import StudentPortal from '@/pages/student/StudentPortal';

import AdminLayout from '@/pages/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminStudents from '@/pages/admin/AdminStudents';
import AdminTheme from '@/pages/admin/AdminTheme';
import AdminHeroButtons from '@/pages/admin/AdminHeroButtons';
import AdminProfileVisiMisi from '@/pages/admin/AdminProfileVisiMisi';
import AdminFeatures from '@/pages/admin/AdminFeatures';
import AdminGallery from '@/pages/admin/AdminGallery';
import AdminContact from '@/pages/admin/AdminContact';
import AdminMessages from '@/pages/admin/AdminMessages';
import AdminAccount from '@/pages/admin/AdminAccount';

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem(TOKEN_KEY);
  const user = getStoredUser();
  if (!token || user?.peran !== 'admin') {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function ProtectedStudentRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem(TOKEN_KEY);
  const user = getStoredUser();
  if (!token || user?.peran !== 'siswa') {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthLogin />} />
          <Route path="/daftar" element={<AuthRegister />} />
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />

          {/* Student Portal */}
          <Route
            path="/siswa"
            element={
              <ProtectedStudentRoute>
                <StudentPortal />
              </ProtectedStudentRoute>
            }
          />

          {/* Admin CMS Panel */}
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminLayout />
              </ProtectedAdminRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="siswa" element={<AdminStudents />} />
            <Route path="tema" element={<AdminTheme />} />
            <Route path="hero" element={<AdminHeroButtons />} />
            <Route path="profil" element={<AdminProfileVisiMisi />} />
            <Route path="fitur" element={<AdminFeatures />} />
            <Route path="galeri" element={<AdminGallery />} />
            <Route path="kontak" element={<AdminContact />} />
            <Route path="pesan" element={<AdminMessages />} />
            <Route path="akun" element={<AdminAccount />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SiteProvider>
  );
}

export default App;
