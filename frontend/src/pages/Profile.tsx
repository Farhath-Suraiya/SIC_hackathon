import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { User, Mail, Shield, CheckCircle } from 'lucide-react';

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    
    if (newPassword || confirmPassword) {
      if (!currentPassword) {
        setError("Please enter your current password to set a new password.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("New password and confirm password do not match.");
        return;
      }
    }
    
    try {
      const updateData: any = {};
      if (email !== profile.email) updateData.email = email;
      
      if (currentPassword && newPassword) {
        updateData.current_password = currentPassword;
        updateData.new_password = newPassword;
        updateData.confirm_password = confirmPassword;
      }
      
      if (Object.keys(updateData).length === 0) {
        return;
      }

      const res = await api.put('/users/profile', updateData);
      setProfile(res.data);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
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
            
            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 mb-2">Change Password</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700">Current Password</label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full border mt-1 border-gray-300 px-3 py-2 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700">New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full border mt-1 border-gray-300 px-3 py-2 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Re-type new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full border mt-1 border-gray-300 px-3 py-2 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 mt-4">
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
                    <p className="text-sm font-medium text-gray-900">Login detected</p>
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
