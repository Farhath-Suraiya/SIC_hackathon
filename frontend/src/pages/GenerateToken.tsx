import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { Key, Clock, Copy, Check, QrCode, AlertCircle, RefreshCw, Timer } from 'lucide-react';

const GenerateToken: React.FC = () => {
  const [tokenData, setTokenData] = useState<{
    token: string;
    expiry_time: string;
    qr_code_base64: string;
  } | null>(null);
  const [expiryValue, setExpiryValue] = useState(10);
  const [expiryUnit, setExpiryUnit] = useState<'minutes' | 'hours'>('minutes');
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [expired, setExpired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Live countdown timer
  useEffect(() => {
    if (!tokenData || expired) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [tokenData, expired]);

  const generateToken = async () => {
    if (expiryValue <= 0) {
      setError('Please enter a value greater than 0');
      return;
    }

    // Max 24 hours check
    const seconds = expiryUnit === 'minutes' ? expiryValue * 60 : expiryValue * 3600;
    if (seconds > 24 * 3600) {
      setError('Maximum duration is 24 hours');
      return;
    }

    setLoading(true);
    setError('');
    setExpired(false);
    if (intervalRef.current) clearInterval(intervalRef.current);

    try {
      const response = await api.post('/tokens/generate-token', {
        expiry_value: expiryValue,
        expiry_unit: expiryUnit,
      });
      setTokenData(response.data);
      setTimeLeft(seconds);
      setTotalSeconds(seconds);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(Array.isArray(detail) ? detail[0].msg : detail || 'Failed to generate token');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (tokenData) {
      navigator.clipboard.writeText(tokenData.token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Format time left for display: HH:MM:SS
  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + 'h ' : ''}${m}m ${s}s`;
  };

  // Progress percentage for countdown bar
  const progressPct = tokenData ? Math.round((timeLeft / totalSeconds) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        {/* Header */}
        <div className="bg-green-600 dark:bg-green-700 p-6 text-white text-center">
          <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Key className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Secure Access Sharing</h1>
          <p className="opacity-90 text-sm mt-1">Generate a temporary token for your healthcare provider</p>
        </div>

        <div className="p-8">
          {/* Error */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-xl flex items-center gap-3 font-medium border border-red-100 dark:border-red-900/30 mb-6">
              <AlertCircle className="flex-shrink-0" /> {error}
            </div>
          )}

          {!tokenData ? (
            <div className="text-center py-10 space-y-8">
              {/* Expiry Input Group */}
              <div className="inline-block text-left">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <Timer size={16} /> Set Expiry Time
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max={expiryUnit === 'hours' ? 24 : 1440}
                    value={expiryValue}
                    onChange={(e) => setExpiryValue(Number(e.target.value))}
                    className="w-24 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                  />
                  <select
                    value={expiryUnit}
                    onChange={(e) => setExpiryUnit(e.target.value as 'minutes' | 'hours')}
                    className="w-32 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                  >
                    <option value="minutes">Minutes</option>
                    <option value="hours">Hours</option>
                  </select>
                </div>
              </div>

              <div>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto text-sm">
                  This token allows providers to upload reports without your credentials. It will expire after{' '}
                  <strong>{expiryValue} {expiryUnit}</strong>.
                </p>
                <button
                  onClick={generateToken}
                  disabled={loading}
                  className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-8 py-4 rounded-xl font-bold shadow-lg transition-all text-lg"
                >
                  {loading ? <RefreshCw className="animate-spin" /> : <Key />}
                  {loading ? 'Generating...' : 'Generate Access Token'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Token display */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3">
                  {expired ? (
                    <span className="bg-red-100 text-red-700 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">
                      Expired
                    </span>
                  ) : (
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">
                      Active
                    </span>
                  )}
                </div>
                <label className="block text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">
                  Your Secure Token
                </label>
                <div className="flex items-center justify-center gap-3">
                  <code
                    className={`text-lg font-mono px-4 py-2 rounded-lg border shadow-sm break-all ${
                      expired
                        ? 'bg-red-50 dark:bg-red-900/20 text-red-400 border-red-200 dark:border-red-900 line-through'
                        : 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {tokenData.token}
                  </code>
                  {!expired && (
                    <button
                      onClick={copyToClipboard}
                      className="p-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm flex-shrink-0"
                    >
                      {copied ? <Check className="text-green-500" /> : <Copy size={20} />}
                    </button>
                  )}
                </div>
              </div>

              {/* Countdown timer */}
              <div className="space-y-3">
                <div className={`flex items-center justify-center gap-2 font-semibold text-lg ${
                  expired ? 'text-red-600 dark:text-red-400' : timeLeft <= 60 ? 'text-red-500 animate-pulse' : 'text-amber-600 dark:text-amber-400'
                }`}>
                  <Clock size={22} />
                  {expired ? (
                    <span>⚠️ Token Expired</span>
                  ) : (
                    <span>Expires in {formatTime(timeLeft)}</span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-1000 ${
                      expired ? 'bg-red-500' : progressPct > 40 ? 'bg-green-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${expired ? 0 : progressPct}%` }}
                  />
                </div>

                {!expired && (
                  <p className="text-center text-gray-500 dark:text-gray-400 text-sm">
                    Valid until {new Date(tokenData.expiry_time).toLocaleTimeString()}
                  </p>
                )}
              </div>

              {/* QR Code */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center border-t border-gray-100 dark:border-gray-800 pt-8">
                <div className="space-y-4">
                  <h3 className="font-bold text-gray-900 dark:text-white">Provider Access QR</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Your provider can scan this code to securely upload reports directly to your account.
                  </p>
                  <button
                    onClick={generateToken}
                    disabled={loading}
                    className="text-blue-600 dark:text-blue-400 text-sm font-bold flex items-center gap-1 hover:text-blue-800 transition-colors pt-2"
                  >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    Reset & Set New Expiry
                  </button>
                </div>

                <div className="flex flex-col items-center gap-4 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm mx-auto">
                  <div className={`p-3 bg-gray-50 dark:bg-gray-900 rounded-xl ${expired ? 'opacity-40 grayscale' : ''}`}>
                    <img
                      src={`data:image/png;base64,${tokenData.qr_code_base64}`}
                      alt="Token QR Code"
                      className="w-40 h-40"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                    <QrCode size={14} />
                    {expired ? 'QR Expired' : 'Scan to Access'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenerateToken;