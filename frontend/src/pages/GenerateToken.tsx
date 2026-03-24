import React, { useState } from 'react';
import api from '../api/axios';
import { Key, Clock, Copy, Check, QrCode, AlertCircle, RefreshCw } from 'lucide-react';

const GenerateToken: React.FC = () => {
  const [tokenData, setTokenData] = useState<{ token: string; expiry_time: string; qr_code_base64: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const generateToken = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/tokens/generate-token');
      setTokenData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate token');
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-green-600 p-6 text-white text-center">
          <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Key className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Secure Access Sharing</h1>
          <p className="opacity-90 text-sm mt-1">Generate a temporary token for your healthcare provider</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 font-medium border border-red-100 mb-6">
              <AlertCircle /> {error}
            </div>
          )}

          {!tokenData ? (
            <div className="text-center py-10">
              <p className="text-gray-500 mb-8 max-w-sm mx-auto">Click the button below to generate a secure token that expires in 10 minutes. This allows providers to upload reports without your credentials.</p>
              <button
                onClick={generateToken}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-green-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-green-200 hover:bg-green-700 disabled:bg-gray-400 transition-all text-lg"
              >
                {loading ? <RefreshCw className="animate-spin" /> : <Key />}
                {loading ? 'Generating...' : 'Generate Access Token'}
              </button>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3">
                  <span className="bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">Active</span>
                </div>
                <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Your Secure Token</label>
                <div className="flex items-center justify-center gap-3">
                  <code className="text-2xl font-mono text-gray-900 bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm">{tokenData.token}</code>
                  <button 
                    onClick={copyToClipboard}
                    className="p-2.5 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
                  >
                    {copied ? <Check className="text-green-500" /> : <Copy size={20} />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="text-center md:text-left space-y-4">
                  <div className="flex items-center justify-center md:justify-start gap-2 text-amber-600 font-semibold">
                    <Clock size={20} />
                    <span>Expires in 10 minutes</span>
                  </div>
                  <p className="text-gray-500 text-sm">Valid until {new Date(tokenData.expiry_time).toLocaleTimeString()}. This token can only be used by authorized providers for report uploads.</p>
                  <button
                    onClick={generateToken}
                    disabled={loading}
                    className="text-blue-600 text-sm font-bold flex items-center justify-center md:justify-start gap-1 hover:text-blue-800 transition-colors"
                  >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Generate New Token
                  </button>
                </div>

                <div className="flex flex-col items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <img 
                      src={`data:image/png;base64,${tokenData.qr_code_base64}`} 
                      alt="Token QR Code" 
                      className="w-40 h-40"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                    <QrCode size={14} /> Scan to Access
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
