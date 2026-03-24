import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { User, Mail, Shield, CheckCircle } from 'lucide-react';

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchActivities();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/profile');
      setProfile(res.data);
      setEmail(res.data.email);
    } catch (err: any) {
      console.error(err);
    }
  };

  const fetchActivities = async () => {
    try {
      const res = await api.get('/users/activity');
      setActivities(res.data);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    
    try {
      const updateData: any = {};
      if (email !== profile.email) updateData.email = email;
      if (password) updateData.password = password;
      
      if (Object.keys(updateData).length === 0) {
        return;
      }

      const res = await api.put('/users/profile', updateData);
      setProfile(res.data);
      setPassword('');
      setMessage('Profile updated successfully!');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Update failed');
    }
  };

  if (!profile) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Account Profile</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold mb-4">Profile Details</h2>
          {message && <div className="mb-4 text-green-600 bg-green-50 p-3 rounded">{message}</div>}
          {error && <div className="mb-4 text-red-600 bg-red-50 p-3 rounded">{error}</div>}
          
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Username</label>
              <div className="mt-1 flex items-center bg-gray-50 px-3 py-2 rounded-md border border-gray-200">
                <User size={18} className="text-gray-400 mr-2" />
                <span className="text-gray-600">{profile.username}</span>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <div className="mt-1 flex items-center bg-gray-50 px-3 py-2 rounded-md border border-gray-200">
                <Shield size={18} className="text-gray-400 mr-2" />
                <span className="text-gray-600 capitalize">{profile.role}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email Address</label>
              <div className="mt-1 relative">
                <Mail className="absolute left-3 top-2.5 text-gray-400" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 w-full border border-gray-300 px-3 py-2 rounded-lg"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">New Password (optional)</label>
              <div className="mt-1">
                <input
                  type="password"
                  placeholder="Leave blank to keep same"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                />
              </div>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
              Update Profile
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold mb-4">Login Activity</h2>
          {activities.length === 0 ? (
            <p className="text-gray-500">No recent activity.</p>
          ) : (
             <ul className="space-y-3">
              {activities.map((act) => (
                <li key={act.id} className="flex items-start bg-gray-50 p-3 rounded-md border border-gray-100">
                  <CheckCircle size={18} className="text-green-500 mt-1 mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">New login detected</p>
                    <p className="text-xs text-gray-500">{new Date(act.timestamp).toLocaleString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
export default Profile;
