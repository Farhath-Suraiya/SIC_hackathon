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
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ VALIDATION
    if (!file) {
      setStatus('error');
      setMessage('Please select a file');
      return;
    }

    if (!token && !patientId) {
      setStatus('error');
      setMessage('Provide patient ID or token');
      return;
    }

    setStatus('loading');

    try {
      const formData = new FormData();

      if (token) {
        formData.append('token', token);
      } else {
        formData.append('patient_id', patientId);
      }

      formData.append('report_type', reportType);
      formData.append('description', description || '');
      formData.append('file', file);

      // ✅ DO NOT SET CONTENT-TYPE MANUALLY
      await api.post('/reports/upload-report', formData);

      setStatus('success');
      setMessage('Report uploaded successfully!');

      // Reset
      setFile(null);
      setDescription('');
      setPatientId('');
      setToken('');

    } catch (err: any) {
      setStatus('error');

      const detail = err.response?.data?.detail;
      if (detail) {
        if (Array.isArray(detail) && detail.length > 0) {
          setMessage(detail[0].msg || JSON.stringify(detail[0]));
        } else {
          setMessage(typeof detail === 'string' ? detail : JSON.stringify(detail));
        }
      } else {
        setMessage('Upload failed. Check backend.');
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow border border-gray-100 overflow-hidden">

        <div className="bg-blue-600 p-6 text-white">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Upload className="h-6 w-6" /> Upload Medical Report
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">

          {status === 'success' && (
            <div className="bg-green-100 text-green-700 p-3 rounded flex items-center gap-2">
              <CheckCircle /> {message}
            </div>
          )}

          {status === 'error' && (
            <div className="bg-red-100 text-red-700 p-3 rounded flex items-center gap-2">
              <AlertCircle /> {message}
            </div>
          )}

          {/* Patient / Token */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <input
              type="number"
              placeholder="Patient ID"
              disabled={!!token}
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="border p-2 rounded"
            />

            <input
              type="text"
              placeholder="Access Token"
              disabled={!!patientId}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="border p-2 rounded"
            />

          </div>

          {/* Report Type */}
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full border p-2 rounded"
          >
            <option value="blood">Blood</option>
            <option value="scan">Scan</option>
            <option value="bp">BP</option>
            <option value="prescription">Prescription</option>
            <option value="other">Other</option>
          </select>

          {/* Description */}
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border p-2 rounded"
          />

          {/* File Upload */}
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-blue-400 transition-colors bg-gray-50/50">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              onChange={handleFileChange}
              required
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center">
                <FileText className="text-blue-600 h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-gray-700">
                {file ? file.name : 'Select Report File (PDF, Image, Doc)'}
              </p>
            </label>
          </div>

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-blue-600 text-white py-2 rounded"
          >
            {status === 'loading' ? 'Uploading...' : 'Upload Report'}
          </button>

        </form>
      </div>
    </div>
  );
};

export default UploadReport;