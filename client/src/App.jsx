import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RequireAuth from './components/RequireAuth';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import FacultyDirectory from './pages/FacultyDirectory';
import NoticeBoard from './pages/NoticeBoard';
import SyllabusRepo from './pages/SyllabusRepo';
import Contact from './pages/Contact';
import Login from './pages/Login';

// Console Pages
import Dashboard from './pages/Dashboard';
import DashboardNotices from './pages/DashboardNotices';
import DashboardSyllabus from './pages/DashboardSyllabus';
import DashboardStudents from './pages/DashboardStudents';
import DashboardFaculty from './pages/DashboardFaculty';
import DashboardProfile from './pages/DashboardProfile';

const App = () => {
  const adminHODRoles = ['Super Admin', 'HOD'];
  const authenticatedRoles = ['Super Admin', 'HOD', 'Faculty', 'Student', 'Guest'];
  const profileRoles = ['Faculty', 'HOD', 'Student'];

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="faculty" element={<FacultyDirectory />} />
            <Route path="notices" element={<NoticeBoard />} />
            <Route path="syllabus" element={<SyllabusRepo />} />
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login />} />
          </Route>

          {/* Secure Console Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <RequireAuth allowedRoles={authenticatedRoles}>
                <DashboardLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="notices" element={<DashboardNotices />} />
            <Route path="syllabus" element={<DashboardSyllabus />} />
            
            {/* Self-Profile Edit Console */}
            <Route
              path="profile"
              element={
                <RequireAuth allowedRoles={profileRoles}>
                  <DashboardProfile />
                </RequireAuth>
              }
            />

            {/* Admin/HOD Console Directories Management */}
            <Route
              path="students"
              element={
                <RequireAuth allowedRoles={adminHODRoles}>
                  <DashboardStudents />
                </RequireAuth>
              }
            />
            <Route
              path="faculty"
              element={
                <RequireAuth allowedRoles={adminHODRoles}>
                  <DashboardFaculty />
                </RequireAuth>
              }
            />
          </Route>

          {/* Global Fallback Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
