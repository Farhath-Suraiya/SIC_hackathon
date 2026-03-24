import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UploadReport from './pages/UploadReport';
import ViewReports from './pages/ViewReports';
import GenerateToken from './pages/GenerateToken';
import Profile from './pages/Profile';
import Help from './pages/Help';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 antialiased">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/help" 
              element={
                <ProtectedRoute>
                  <Help />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/upload-report" 
              element={
                <ProtectedRoute allowedRoles={['doctor', 'lab', 'pharmacy']}>
                  <UploadReport />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/view-reports" 
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <ViewReports />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/generate-token" 
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <GenerateToken />
                </ProtectedRoute>
              } 
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
