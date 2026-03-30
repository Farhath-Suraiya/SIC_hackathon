import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { ShieldAlert, CheckSquare, Square, ArrowRight } from 'lucide-react';

const Agreement: React.FC = () => {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const handleAccept = async () => {
    if (!agreed) return;
    setLoading(true);
    try {
      const response = await api.put('/users/accept-terms');
      // Update local user state
      if (user) {
        const token = localStorage.getItem('token');
        if (token) {
           login(token, response.data);
        }
      }
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to accept terms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 px-4 transition-colors">
      <div className="max-w-2xl mx-auto w-full">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 text-blue-600 mb-6">
            <ShieldAlert size={32} />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Agreement</h1>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl mb-8 border border-gray-100 dark:border-gray-800 h-64 overflow-y-auto text-gray-700 dark:text-gray-300 text-sm space-y-4">
            <p className="font-bold text-gray-900 dark:text-white">Welcome to HealthSync.</p>
            <p>Please review our Terms and Conditions carefully. By using our services, you agree to be bound by these terms.</p>
            <p className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-100 dark:border-red-900/30 font-bold text-red-900 dark:text-red-400">
              Users are responsible for protecting their login credentials. If a user shares their username or password with any third party, the organization is not responsible for any data misuse or leakage.
            </p>
            <p>You agree to provide accurate information and use the platform for its intended medical record management purposes only.</p>
            <p>We respect your privacy and process your data in accordance with our Privacy Policy. All medical reports are stored securely and shared only with your explicit authorization.</p>
          </div>

          <div className="space-y-6">
            <label className="flex items-start gap-3 cursor-pointer group">
              <div 
                className="mt-1 flex-shrink-0 text-blue-600"
                onClick={() => setAgreed(!agreed)}
              >
                {agreed ? <CheckSquare size={24} /> : <Square size={24} />}
              </div>
              <span className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                I have read and agree to the <span className="text-blue-600 font-bold">Privacy Policy</span> and <span className="text-blue-600 font-bold">Terms & Conditions</span>. I understand my responsibility in keeping my credentials secure.
              </span>
            </label>

            <button
              onClick={handleAccept}
              disabled={!agreed || loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
            >
              {loading ? 'Processing...' : (
                <>
                  Accept & Continue <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Agreement;
