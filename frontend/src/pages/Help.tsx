import React, { useState } from 'react';
import api from '../api/axios';
import { HelpCircle, MessageSquare } from 'lucide-react';

const Help: React.FC = () => {
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    
    try {
      await api.post('/support', { message });
      setSuccess(true);
      setMessage('');
    } catch (err) {
      console.error(err);
      alert('Failed to submit support request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center mb-8">
        <HelpCircle className="h-8 w-8 text-blue-600 mr-3" />
        <h1 className="text-3xl font-bold">Help & Support</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-semibold mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900">How do I upload a report?</h3>
              <p className="text-sm text-gray-600 mt-2">Only Doctors, Labs, and Pharmacies can upload reports. Go to the "Upload Report" page, choose a file, and enter the details.</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900">How can I share access?</h3>
              <p className="text-sm text-gray-600 mt-2">Patients can use the "Share Access" page to generate a secure token and QR code for providers.</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900">I forgot my password?</h3>
              <p className="text-sm text-gray-600 mt-2">You can change your password by going to the Profile page when logged in. For a reset, please contact support.</p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-6">Contact Support</h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            {success && (
              <div className="mb-4 bg-green-50 text-green-700 p-4 rounded text-sm">
                Thank you! Your support request has been submitted successfully.
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Describe your issue</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="How can we help you?"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !message.trim()}
                className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Help;
