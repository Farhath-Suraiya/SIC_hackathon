import React from 'react';
import { Shield } from 'lucide-react';

const Privacy: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 transition-colors">
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-3 text-blue-600 mb-8">
          <Shield size={32} />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Privacy Policy</h1>
        </div>
        
        <div className="prose prose-blue dark:prose-invert max-w-none space-y-6 text-gray-700 dark:text-gray-300">
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">1. Information Collection</h2>
            <p>
              HealthSync collects information necessary to provide decentralized medical record management services. This includes your name, email, medical reports, and login activity.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">2. Data Security</h2>
            <p>
              We implement industry-standard encryption and security protocols to protect your sensitive health data. Access is strictly controlled through JWT authentication and role-based permissions.
            </p>
          </section>

          <section className="bg-red-50 dark:bg-red-900/20 p-6 rounded-xl border border-red-100 dark:border-red-900/30">
            <h2 className="text-xl font-bold text-red-900 dark:text-red-400 mb-3">3. User Responsibility</h2>
            <p className="font-semibold text-red-800 dark:text-red-300">
              Users are responsible for protecting their login credentials. If a user shares their username or password with any third party, the organization is not responsible for any data misuse or leakage.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">4. Third Parties</h2>
            <p>
              We do not sell or trade your personal health information to third parties. Data is only shared with healthcare providers explicitly authorized by you through our token-sharing system.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">5. Contact</h2>
            <p>
              If you have any questions regarding this policy, please contact us at support@healthsync.com.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
