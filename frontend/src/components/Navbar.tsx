import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Activity, FileText, Upload, Key, User, HelpCircle } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/dashboard" className="flex-shrink-0 flex items-center gap-2 text-blue-600 font-bold text-xl">
              <Activity className="h-8 w-8" />
              <span>HealthSync</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md font-medium text-sm">Dashboard</Link>
            
            {user.role === 'patient' && (
              <>
                <Link to="/view-reports" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1">
                  <FileText className="h-4 w-4" /> My Reports
                </Link>
                <Link to="/generate-token" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1">
                  <Key className="h-4 w-4" /> Share Access
                </Link>
              </>
            )}

            {['doctor', 'lab', 'pharmacy'].includes(user.role) && (
              <Link to="/upload-report" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1">
                <Upload className="h-4 w-4" /> Upload Report
              </Link>
            )}

            <Link to="/help" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1">
              <HelpCircle className="h-4 w-4" /> Help
            </Link>
            
            <Link to="/profile" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1">
              <User className="h-4 w-4" /> Profile
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 border border-gray-200 transition-colors"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
