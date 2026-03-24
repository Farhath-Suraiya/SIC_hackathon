import React, { useState } from 'react';
import api from '../api/axios';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

const UploadReport: React.FC = () => {
  const [patientId, setPatientId] = useState('');
  const [token, setToken] = useState('');
  const [reportType, setReportType] = useState('blood');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFile(e.target.files[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setStatus('loading');
    const formData = new FormData();
    if (token) formData.append('token', token);
    else if (patientId) formData.append('patient_id', patientId);
    
    formData.append('report_type', reportType);
    formData.append('description', description);
    formData.append('file', file);

    try {
      await api.post('/reports/upload-report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setStatus('success');
      setMessage('Report uploaded successfully!');
      setFile(null);
      setDescription('');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.response?.data?.detail || 'Failed to upload report');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-blue-600 p-6 text-white">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Upload className="h-6 w-6" /> Upload Medical Report
          </h1>
          <p className="opacity-90 text-sm mt-1">Provide patient identification and report details</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {status === 'success' && (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center gap-3 font-medium border border-green-100">
              <CheckCircle /> {message}
            </div>
          )}
          {status === 'error' && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 font-medium border border-red-100">
              <AlertCircle /> {message}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Patient ID (Manual)</label>
                <input
                  type="number"
                  disabled={!!token}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                  placeholder="e.g. 42"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                />
              </div>
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400">OR</span></div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Access Token</label>
                <input
                  type="text"
                  disabled={!!patientId}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                  placeholder="Paste secure token here"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Report Type</label>
                <select
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                >
                  <option value="blood">Blood Test</option>
                  <option value="scan">MRI/CT Scan</option>
                  <option value="bp">Blood Pressure</option>
                  <option value="prescription">Prescription</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description (Optional)</label>
                <textarea
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 h-[108px] resize-none"
                  placeholder="Notes about the report..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-blue-400 transition-colors bg-gray-50/50">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              onChange={handleFileChange}
              required
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="text-blue-600 h-8 w-8" />
              </div>
              <p className="text-gray-900 font-semibold">{file ? file.name : 'Select Report File'}</p>
              <p className="text-gray-500 text-sm mt-1">PDF, Image, or Doc (max 10MB)</p>
            </label>
          </div>

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:bg-gray-400 transition-all"
          >
            {status === 'loading' ? 'Uploading...' : 'Confirm and Upload Report'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadReport;
