import React from 'react';
import { ArrowLeft } from 'lucide-react';

export const PrivacyPolicyScreen = ({ onBack }: { onBack: () => void }) => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 pt-12 pb-6 sticky top-0 bg-white z-20 shadow-sm">
        <button 
          onClick={onBack}
          className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Privacy Policy</h1>
      </div>

      <div className="flex-1 px-6 pb-12 overflow-y-auto">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
          {/* Last Updated */}
          <div>
            <p className="text-sm text-gray-500">Last updated: February 25, 2026</p>
          </div>

          {/* Introduction */}
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Introduction</h2>
            <p className="text-gray-700 leading-relaxed">
              Skintel ("we," "us," "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application and website.
            </p>
          </section>

          {/* Information We Collect */}
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Information We Collect</h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span><strong>Personal Data:</strong> Name, email, phone number, age, profile information</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span><strong>Health Data:</strong> Skin type, skin concerns, skincare routines</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span><strong>Biometric Data:</strong> Facial images for skin analysis (with consent)</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span><strong>Usage Data:</strong> Device information, IP address, browsing activity</span>
              </li>
            </ul>
          </section>

          {/* How We Use Your Data */}
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">How We Use Your Data</h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span>Provide and improve our services</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span>Generate personalized skincare recommendations</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span>Send notifications and updates</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span>Analyze trends and improve our application</span>
              </li>
            </ul>
          </section>

          {/* Data Security */}
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Data Security</h2>
            <p className="text-gray-700 leading-relaxed">
              We implement industry-standard security measures including encryption, secure servers, and access controls to protect your personal information from unauthorized access, alteration, or disclosure.
            </p>
          </section>

          {/* Your Rights */}
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Your Rights</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              Under applicable laws, you have the right to:
            </p>
            <ul className="space-y-2 text-gray-700">
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span>Access your personal information</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span>Request correction of inaccurate data</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span>Request deletion of your data</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-600">•</span>
                <span>Opt-out of certain processing activities</span>
              </li>
            </ul>
          </section>

          {/* Contact Us */}
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              If you have questions about this Privacy Policy, please contact us at: privacy@skintel.app
            </p>
          </section>

          {/* Acceptance */}
          <section className="bg-blue-50 p-4 rounded-xl border border-blue-200">
            <p className="text-sm text-gray-700">
              By using Skintel, you acknowledge that you have read and understood this Privacy Policy and agree to its terms.
            </p>
          </section>
        </div>
      </div>

      {/* Home Indicator */}
      <div className="flex justify-center pb-3">
        <div className="w-32 h-1.5 bg-black rounded-full opacity-10"></div>
      </div>
    </div>
  );
};
