import { useContext, useState } from 'react';
import { ShopContext } from '../context/ShopContext';

const labels = {
  inApp: 'Enable In-app Notifications',
  orderUpdates: 'Order Updates',
  promotions: 'Promotions & Offers',
  security: 'Security Alerts',
  system: 'System Announcements',
};

const NotificationPreferences = ({ toast }) => {
  const {
    notificationPreferences,
    updateNotificationPreferences,
  } = useContext(ShopContext);
  const [savingKey, setSavingKey] = useState('');

  const handleToggle = async (key) => {
    try {
      setSavingKey(key);
      await updateNotificationPreferences({ [key]: !notificationPreferences[key] });
      toast?.success('Notification preference updated');
    } catch (error) {
      toast?.error(error?.response?.data?.message || 'Failed to update preference');
    } finally {
      setSavingKey('');
    }
  };

  return (
    <div className="space-y-4">
      {Object.keys(labels).map((key) => (
        <div key={key} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
          <span className="text-sm font-medium text-gray-700">{labels[key]}</span>
          <button
            type="button"
            onClick={() => handleToggle(key)}
            disabled={savingKey === key}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notificationPreferences[key] ? 'bg-orange-500' : 'bg-gray-300'} ${savingKey === key ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${notificationPreferences[key] ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
      ))}
      <p className="text-xs text-gray-500">In-app notifications appear in your navbar bell and account center.</p>
    </div>
  );
};

export default NotificationPreferences;