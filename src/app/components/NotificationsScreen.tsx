import React, { useState } from 'react';
import { ArrowLeft, Bell, MessageSquare, Heart, Share2 } from 'lucide-react';

export const NotificationsScreen = ({ onBack }: { onBack: () => void }) => {
  const [notifications, setNotifications] = useState({
    productAlerts: true,
    routineReminders: true,
    newReviews: true,
    recommendations: true,
    promotions: false,
    weeklyDigest: true,
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications({
      ...notifications,
      [key]: !notifications[key],
    });
  };

  const NotificationToggle = ({ 
    icon: Icon, 
    label, 
    description, 
    value, 
    onChange 
  }: { 
    icon: React.ElementType;
    label: string;
    description: string;
    value: boolean;
    onChange: () => void;
  }) => (
    <div className="flex items-center justify-between p-5 border-b border-gray-100">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
          <Icon size={20} className="text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">{label}</h3>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
      <button
        onClick={onChange}
        className={`w-14 h-8 rounded-full transition-colors ${
          value ? 'bg-blue-500' : 'bg-gray-300'
        } relative`}
      >
        <div
          className={`w-6 h-6 rounded-full bg-white absolute top-1 transition-transform ${
            value ? 'translate-x-7' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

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
        <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Push Notifications */}
        <div className="bg-white mb-6">
          <div className="px-6 pt-6 pb-4">
            <h2 className="text-lg font-bold text-gray-900">Push Notifications</h2>
          </div>

          <NotificationToggle
            icon={Bell}
            label="Product Alerts"
            description="Get notified about new products and updates"
            value={notifications.productAlerts}
            onChange={() => toggleNotification('productAlerts')}
          />

          <NotificationToggle
            icon={MessageSquare}
            label="Routine Reminders"
            description="Reminders for your daily skincare routine"
            value={notifications.routineReminders}
            onChange={() => toggleNotification('routineReminders')}
          />

          <NotificationToggle
            icon={Heart}
            label="New Reviews"
            description="When products you follow get new reviews"
            value={notifications.newReviews}
            onChange={() => toggleNotification('newReviews')}
          />

          <NotificationToggle
            icon={Share2}
            label="Recommendations"
            description="Personalized product recommendations"
            value={notifications.recommendations}
            onChange={() => toggleNotification('recommendations')}
          />

          <div className="px-5 border-b border-gray-100">
            <NotificationToggle
              icon={Bell}
              label="Promotions"
              description="Special offers and discount codes"
              value={notifications.promotions}
              onChange={() => toggleNotification('promotions')}
            />
          </div>

          <div className="px-5">
            <NotificationToggle
              icon={MessageSquare}
              label="Weekly Digest"
              description="Summary of skincare tips and trends"
              value={notifications.weeklyDigest}
              onChange={() => toggleNotification('weeklyDigest')}
            />
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white mx-6 rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Notification Time</h2>
          <select className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500">
            <option>Anytime</option>
            <option>9:00 AM - 9:00 PM</option>
            <option>9:00 AM - 6:00 PM</option>
            <option>Custom time</option>
          </select>
        </div>

        {/* Clear Notifications */}
        <div className="px-6 pb-12">
          <button className="w-full bg-red-50 text-red-600 py-3 rounded-xl font-semibold hover:bg-red-100 transition-colors">
            Clear All Notifications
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
