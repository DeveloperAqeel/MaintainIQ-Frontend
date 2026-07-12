import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import { Unauthorized } from './pages/Dashboards';
import AssetList from './pages/AssetList';
import AssetForm from './components/AssetForm';
import AssetDetail from './pages/AssetDetail';
import PublicAsset from './pages/PublicAsset';
import TechnicianDashboard from './pages/TechnicianDashboard';
import IssueDetail from './pages/IssueDetail';
import AdminDashboard from './pages/AdminDashboard';


// Placeholder Assets Page
const Assets = () => (
  <div className="space-y-6 animate-fade-in">
    <div className="border-b border-slate-800 pb-5">
      <h1 className="text-3xl font-black tracking-tight text-white">Assets</h1>
      <p className="text-sm text-slate-400 mt-1">Manage corporate machinery, scan QR codes, and assign technicians.</p>
    </div>
    <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-8 text-center text-slate-500">
      Asset management module loading...
    </div>
  </div>
);

// Placeholder Issues Page
const Issues = () => (
  <div className="space-y-6 animate-fade-in">
    <div className="border-b border-slate-800 pb-5">
      <h1 className="text-3xl font-black tracking-tight text-white">Incidents & Issues</h1>
      <p className="text-sm text-slate-400 mt-1">Track equipment reports, technician status updates, and resolutions.</p>
    </div>
    <div className="bg-slate-955/40 border border-slate-800/80 rounded-xl p-8 text-center text-slate-500">
      Incidents reporting module loading...
    </div>
  </div>
);

// Redirect handler for root route "/"
const DashboardRedirect = () => {
  const { token, user } = useAuth();
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  
  return <Navigate to="/technician/dashboard" replace />;
};

function AppContent() {
  return (
    <Router>
      <Routes>
        {/* Fully Public Routes (Unauthenticated, No layout shell wrapper) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/public/asset/:code" element={<PublicAsset />} />
        
        {/* Protected App Shell Layout Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Root Redirect */}
          <Route index element={<DashboardRedirect />} />
          
          {/* Shared Protected Pages */}
          <Route path="assets" element={<Assets />} />
          <Route path="issues" element={<Issues />} />

          {/* Admin Specific Protected Pages */}
          <Route
            path="admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/assets"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AssetList />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/assets/new"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AssetForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/assets/:id"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AssetDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/assets/:id/edit"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AssetForm />
              </ProtectedRoute>
            }
          />

          {/* Technician Specific Protected Pages */}
          <Route
            path="technician/dashboard"
            element={
              <ProtectedRoute allowedRoles={['technician']}>
                <TechnicianDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="technician/issues/:id"
            element={
              <ProtectedRoute allowedRoles={['technician']}>
                <IssueDetail />
              </ProtectedRoute>
            }
          />
          
          {/* Unauthorized Page */}
          <Route path="unauthorized" element={<Unauthorized />} />
        </Route>

        {/* Fallback Catch-All */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
