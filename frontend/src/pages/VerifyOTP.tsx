import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { ShieldCheck, ArrowRight, RefreshCw, Clock } from 'lucide-react';

interface LocationState {
  username?: string;
  otp?: string;
  email?: string;
}

const VerifyOTP: React.FC = () => {
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  const username = state?.username || "User";
  const receivedOtp = state?.otp || "";
  const maskedEmail = state?.email || "your registered contact";
  const [showMockNotif, setShowMockNotif] = useState(false);

  useEffect(() => {
    if (!state?.username) {
      navigate('/login');
      return;
    }

    // Simulate "receiving" the OTP after a short delay
    const notifTimer = setTimeout(() => {
      if (receivedOtp) setShowMockNotif(true);
    }, 1500);

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(timer);
      clearTimeout(notifTimer);
    };
  }, [state?.username, receivedOtp, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setError('Please enter a 6-digit code');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/verify-otp', {
        username,
        otp_code: otpCode,
      });
      
      const { access_token, user } = response.data;
      login(access_token, user);
      navigate('/dashboard');
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Invalid or expired OTP';
      setError(typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col justify-center py-12 px-4 transition-colors relative overflow-hidden">
      {/* Mock In-App Notification Simulation */}
      {showMockNotif && (
        <div className="fixed top-6 right-6 z-50 animate-bounce-in max-w-sm">
          <div className="bg-white dark:bg-gray-800 border-l-4 border-blue-600 rounded-xl shadow-2xl p-4 flex gap-4 items-start ring-1 ring-black/5">
            <div className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-full text-blue-600 dark:text-blue-400">
              <RefreshCw size={24} className="animate-spin-slow" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-gray-900 dark:text-white text-sm">Mail Simulation: HealthSync</h3>
                <button onClick={() => setShowMockNotif(false)} className="text-gray-400 hover:text-gray-600">×</button>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Your verification code for <b>{username}</b> was sent to <b>{maskedEmail || "your registered email"}</b>.
              </p>
              <div className="mt-2 bg-gray-100 dark:bg-gray-900/50 p-2 rounded-lg text-center">
                <span className="text-lg font-mono font-black tracking-widest text-blue-600 dark:text-blue-400">
                  {receivedOtp}
                </span>
              </div>
              <p className="text-[10px] text-gray-400 mt-2 italic font-medium uppercase tracking-tighter">
                Simulation: OTP delivered via in-app notification shelf
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-blue-600 mb-6">
          <ShieldCheck className="h-12 w-12" />
        </div>
        <h2 className="text-center text-3xl font-extrabold text-gray-900 dark:text-white">Check Your Email</h2>
        <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
          We've sent a 6-digit verification code to <br />
          <b className="text-blue-600 dark:text-blue-400">{maskedEmail}</b>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gray-900 py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-100 dark:border-gray-800">
          <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-6 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
            Please enter the code from your email to authorize this login attempt.
          </p>
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-md text-sm text-center font-medium border border-red-100 dark:border-red-900/30">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">OTP Code</label>
              <input
                type="text"
                maxLength={6}
                required
                className="block w-full px-4 py-3 text-center text-2xl tracking-[1em] font-bold bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono"
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className={`flex items-center gap-1.5 font-medium ${timeLeft === 0 ? 'text-red-500' : 'text-gray-500'}`}>
                <Clock size={16} />
                {timeLeft > 0 ? `Expires in ${timeLeft}s` : 'Code expired'}
              </div>
              <button 
                type="button"
                onClick={() => navigate('/login')}
                className="text-blue-600 hover:underline font-bold"
              >
                Resend Code
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || timeLeft === 0}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 transition-all gap-2 items-center group"
            >
              {loading ? <RefreshCw className="animate-spin" /> : <ShieldCheck size={20} />}
              Verify & Sign In
              {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
