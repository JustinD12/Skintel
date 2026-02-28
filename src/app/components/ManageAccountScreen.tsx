import React, { useState } from 'react';
import { ArrowLeft, Mail, Lock, User } from 'lucide-react';

export const ManageAccountScreen = ({ onBack }: { onBack: () => void }) => {
  const [account, setAccount] = useState({
    fullName: 'Guest User',
    email: 'guest@skintel.app',
    phone: '+63 912 345 6789',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState(account);

  const handleSave = () => {
    setAccount(editValues);
    setIsEditing(false);
    alert('Account updated successfully!');
  };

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
        <h1 className="text-2xl font-bold text-gray-900">Manage Account</h1>
      </div>

      <div className="flex-1 px-6 pb-12 overflow-y-auto">
        {/* Account Info Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Account Information</h2>

          {/* Full Name */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <User size={20} className="text-gray-500" />
              <label className="text-sm font-semibold text-gray-700">Full Name</label>
            </div>
            {isEditing ? (
              <input
                type="text"
                value={editValues.fullName}
                onChange={(e) => setEditValues({ ...editValues, fullName: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            ) : (
              <p className="text-gray-900 font-medium">{account.fullName}</p>
            )}
          </div>

          {/* Email */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <Mail size={20} className="text-gray-500" />
              <label className="text-sm font-semibold text-gray-700">Email Address</label>
            </div>
            {isEditing ? (
              <input
                type="email"
                value={editValues.email}
                onChange={(e) => setEditValues({ ...editValues, email: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            ) : (
              <p className="text-gray-900 font-medium">{account.email}</p>
            )}
          </div>

          {/* Phone */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <Lock size={20} className="text-gray-500" />
              <label className="text-sm font-semibold text-gray-700">Phone Number</label>
            </div>
            {isEditing ? (
              <input
                type="tel"
                value={editValues.phone}
                onChange={(e) => setEditValues({ ...editValues, phone: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            ) : (
              <p className="text-gray-900 font-medium">{account.phone}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="flex-1 bg-blue-500 text-white py-3 rounded-xl font-semibold hover:bg-blue-600 transition-colors"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditValues(account);
                  }}
                  className="flex-1 bg-gray-200 text-gray-900 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full bg-blue-500 text-white py-3 rounded-xl font-semibold hover:bg-blue-600 transition-colors"
              >
                Edit Account
              </button>
            )}
          </div>
        </div>

        {/* Security Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Security</h2>
          <button className="w-full bg-gray-100 text-gray-900 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors mb-3">
            Change Password
          </button>
          <button className="w-full bg-red-50 text-red-600 py-3 rounded-xl font-semibold hover:bg-red-100 transition-colors">
            Delete Account
          </button>
        </div>
      </div>

      {/* Home Indicator */}
      <div className="flex justify-center pb-3">
        <div className="w-32 h-1.5 bg-black rounded-full opacity-10"></div>
      </div>
    </div>
  );
};
