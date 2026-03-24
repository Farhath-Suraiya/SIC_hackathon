import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FileText, Upload, Key, ShieldCheck, Activity, Users } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const getWelcomeMessage = () => {
    switch (user?.role) {
      case 'doctor': return 'Healthcare Professional Portal';
      case 'lab': return 'Laboratory Diagnostic Portal';
      case 'pharmacy': return 'Pharmacy Management Portal';
      default: return 'Patient Personal Health Dashboard';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="bg-blue-100 p-3 rounded-xl">
            <Activity className="h-6 w-6 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.username}!</h1>
        </div>
        <p className="text-gray-500 ml-14">{getWelcomeMessage()}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {user?.role === 'patient' && (
          <>
            <Link to="/view-reports" className="group bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all">
              <div className="bg-blue-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-100 transition-colors">
                <FileText className="text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">My Reports</h2>
              <p className="text-gray-500 text-sm">Access and manage all your medical reports in one secure place.</p>
            </Link>

            <Link to="/generate-token" className="group bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:border-green-300 hover:shadow-md transition-all">
              <div className="bg-green-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-100 transition-colors">
                <Key className="text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Share Access</h2>
              <p className="text-gray-500 text-sm">Generate temporary tokens to share access with providers.</p>
            </Link>
          </>
        )}

        {['doctor', 'lab', 'pharmacy'].includes(user?.role || '') && (
          <Link to="/upload-report" className="group bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:border-purple-300 hover:shadow-md transition-all">
            <div className="bg-purple-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:bg-purple-100 transition-colors">
              <Upload className="text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Upload Report</h2>
            <p className="text-gray-500 text-sm">Securely upload medical reports for patients using their ID or access token.</p>
          </Link>
        )}

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="bg-amber-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
            <ShieldCheck className="text-amber-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Security Safe</h2>
          <p className="text-gray-500 text-sm">Your data is encrypted and protected with industry-standard protocols.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
