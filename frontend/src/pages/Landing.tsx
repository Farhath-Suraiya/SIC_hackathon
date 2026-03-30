import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Shield, Key, ArrowRight, CheckCircle } from 'lucide-react';

const Landing: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-900 transition-colors">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex justify-center text-blue-600 dark:text-blue-400 mb-6">
              <Activity className="h-16 w-16 animate-pulse" />
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white mb-6 leading-tight">
              HealthSync
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-10">
              Secure, Centralized Medical Records for Everyone
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/login"
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                Get Started <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-5 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-400 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-16">
            Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Shield className="text-blue-600 h-8 w-8" />}
              title="Secure Storage"
              description="Your medical records are encrypted and stored securely, accessible only by you and authorized providers."
            />
            <FeatureCard
              icon={<Key className="text-blue-600 h-8 w-8" />}
              title="Token-based Upload"
              description="Generate secure access tokens to allow doctors or labs to upload reports directly to your profile."
            />
            <FeatureCard
              icon={<Activity className="text-blue-600 h-8 w-8" />}
              title="Role-based Access"
              description="Granular permissions ensure that patients, doctors, labs, and pharmacies only see what they need."
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-16">
            How It Works
          </h2>
          <div className="max-w-4xl mx-auto">
            <div className="space-y-12">
              <Step
                number="01"
                title="Create an Account"
                description="Sign up as a patient or a healthcare provider in seconds. Your identity is verified for maximum security."
              />
              <Step
                number="02"
                title="Upload or Share"
                description="Patients can manage their own records or generate tokens for providers to securely contribute reports."
              />
              <Step
                number="03"
                title="Access Anywhere"
                description="View your full medical history from any device, anytime. Stay in control of your health journey."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-12 transition-colors">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
              <Activity className="h-8 w-8" />
              <span>HealthSync</span>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600 dark:text-gray-400">
              <Link to="/privacy" className="hover:text-blue-600 transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-blue-600 transition-colors">Terms & Conditions</Link>
              <Link to="/help" className="hover:text-blue-600 transition-colors">Contact Support</Link>
            </div>
            <div className="text-sm text-gray-500">
              © 2024 HealthSync. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string, description: string }> = ({ icon, title, description }) => (
  <div className="p-8 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all">
    <div className="mb-4">{icon}</div>
    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{title}</h3>
    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{description}</p>
  </div>
);

const Step: React.FC<{ number: string; title: string; description: string }> = ({ number, title, description }) => (
  <div className="flex gap-6 items-start">
    <div className="text-4xl font-black text-blue-100 dark:text-blue-900/50 select-none">
      {number}
    </div>
    <div>
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{description}</p>
    </div>
  </div>
);

export default Landing;
