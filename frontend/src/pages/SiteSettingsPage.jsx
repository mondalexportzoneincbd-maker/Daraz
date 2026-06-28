import React, { useState, useContext, useEffect } from 'react';
import { ShopContext } from '../context/ShopContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPalette,
  faBell,
  faShieldHalved,
  faGlobe,
  faUser,
  faSave,
  faUndo,
  faMoon,
  faSun,
  faDesktop,
  faEye,
  faEyeSlash,
  faLanguage,
  faFont,
  faVolumeUp,
  faVolumeMute,
  faKeyboard,
  faDatabase,
  faTrash,
  faDownload,
  faUpload,
  faCogs
} from '@fortawesome/free-solid-svg-icons';

const SiteSettingsPage = () => {
  const { user } = useContext(ShopContext);
  const [activeTab, setActiveTab] = useState('appearance');
  const [saving, setSaving] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('technova-settings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(parsedSettings);
        applySettingsToDOM(parsedSettings);
      } catch (error) {
        console.error('Error loading saved settings:', error);
      }
    }
  }, []);

  // Settings state
  const [settings, setSettings] = useState({
    // Appearance
    theme: 'dark',
    fontSize: 'medium',
    fontFamily: 'inter',
    reduceAnimations: false,
    highContrast: false,
    
    // Notifications
    emailNotifications: true,
    pushNotifications: false,
    smsNotifications: false,
    marketingEmails: false,
    securityAlerts: true,
    
    // Privacy
    profileVisibility: 'private',
    dataCollection: false,
    personalizedAds: false,
    searchVisibility: true,
    activityStatus: true,
    
    // Language & Region
    language: 'en',
    region: 'US',
    timezone: 'UTC-5',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    
    // Accessibility
    screenReader: false,
    keyboardNavigation: true,
    largeText: false,
    colorBlindMode: false,
    captioning: false,
    
    // Advanced
    autoSave: true,
    developerMode: false,
    performanceMode: false,
    cacheEnabled: true,
    analytics: true
  });

  // Function to apply settings to DOM
  const applySettingsToDOM = (settings) => {
    const root = document.documentElement;
    
    // Apply theme
    root.classList.remove('theme-light', 'theme-dark', 'theme-auto');
    root.classList.add(`theme-${settings.theme}`);
    
    // Apply font size
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px',
      xlarge: '20px'
    };
    root.style.setProperty('--font-size-base', fontSizeMap[settings.fontSize]);
    
    // Apply font family
    const fontFamilyMap = {
      inter: "'Inter', sans-serif",
      system: "system-ui, sans-serif",
      serif: "Georgia, serif",
      monospace: "'Monaco', monospace"
    };
    root.style.setProperty('--font-family-base', fontFamilyMap[settings.fontFamily]);
    
    // Apply high contrast
    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    
    // Apply reduce animations
    if (settings.reduceAnimations) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
    
    // Apply large text
    if (settings.largeText) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }
    
    // Apply color blind mode
    if (settings.colorBlindMode) {
      root.classList.add('color-blind');
    } else {
      root.classList.remove('color-blind');
    }
  };

  // Apply settings changes to the document and localStorage
  useEffect(() => {
    applySettingsToDOM(settings);
    localStorage.setItem('technova-settings', JSON.stringify(settings));
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Here you would typically save to backend
    console.log('Settings saved:', settings);
    
    setSaving(false);
    
    // Show success message (you can replace this with a toast notification)
    alert('Settings saved successfully!');
  };

  const handleReset = () => {
    const defaultSettings = {
      theme: 'dark',
      fontSize: 'medium',
      fontFamily: 'inter',
      reduceAnimations: false,
      highContrast: false,
      emailNotifications: true,
      pushNotifications: false,
      smsNotifications: false,
      marketingEmails: false,
      securityAlerts: true,
      profileVisibility: 'private',
      dataCollection: false,
      personalizedAds: false,
      searchVisibility: true,
      activityStatus: true,
      language: 'en',
      region: 'US',
      timezone: 'UTC-5',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      screenReader: false,
      keyboardNavigation: true,
      largeText: false,
      colorBlindMode: false,
      captioning: false,
      autoSave: true,
      developerMode: false,
      performanceMode: false,
      cacheEnabled: true,
      analytics: true
    };
    
    setSettings(defaultSettings);
    setShowResetConfirm(false);
    
    // Show success message
    alert('Settings reset to defaults!');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'technova-settings.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Show success message
    alert('Settings exported successfully!');
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target.result);
          setSettings(importedSettings);
          
          // Clear the file input
          event.target.value = '';
          
          // Show success message
          alert('Settings imported successfully!');
        } catch (error) {
          alert('Invalid settings file. Please make sure it\'s a valid JSON file.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleClearData = () => {
    // Clear localStorage
    localStorage.removeItem('technova-settings');
    
    // Reset to default settings
    handleReset();
    setShowDeleteConfirm(false);
    
    // Show success message
    alert('All data cleared successfully!');
  };

  const handleDeleteAccount = () => {
    // This would typically call an API to delete the account
    console.log('Account deletion requested');
    setShowDeleteConfirm(false);
    
    // Show confirmation message
    alert('Account deletion request has been submitted. You will receive a confirmation email.');
  };

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: faPalette },
    { id: 'notifications', label: 'Notifications', icon: faBell },
    { id: 'privacy', label: 'Privacy', icon: faShieldHalved },
    { id: 'language', label: 'Language', icon: faGlobe },
    { id: 'accessibility', label: 'Accessibility', icon: faUser },
    { id: 'advanced', label: 'Advanced', icon: faCogs }
  ];

  const SettingSection = ({ title, description, children }) => (
    <div className="p-6 mb-6 border border-gray-700 setting-section rounded-2xl bg-gray-800/50">
      <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
      {description && <p className="mb-4 text-sm text-gray-400">{description}</p>}
      {children}
    </div>
  );

  const ToggleSwitch = ({ label, description, checked, onChange, disabled = false }) => (
    <div className="flex items-center justify-between py-3 toggle-item">
      <div className="flex-1">
        <label className="text-sm font-medium text-white">{label}</label>
        {description && <p className="text-xs text-gray-400">{description}</p>}
      </div>
      <button
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
        className={`toggle-switch relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-gray-600'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <span
          className={`toggle-knob inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  const SelectInput = ({ label, value, options, onChange }) => (
    <div className="py-3 select-item">
      <label className="block mb-2 text-sm font-medium text-white">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-lg select-input focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        {options.map(option => (
          <option key={option.value} value={option.value} className="bg-gray-800">
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 site-settings">
      {/* Confirmation Modals */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-50">
          <div className="max-w-md p-6 rounded-2xl">
            <h3 className="mb-4 text-lg font-semibold text-white">Reset Settings</h3>
            <p className="mb-6 text-gray-300">Are you sure you want to reset all settings to default? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 px-4 py-2 text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                className="flex-1 px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-50">
          <div className="max-w-md p-6 rounded-2xl">
            <h3 className="mb-4 text-lg font-semibold text-white">Delete Account</h3>
            <p className="mb-6 text-gray-300">Are you sure you want to delete your account? This action is permanent and cannot be undone. All your data will be lost.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="flex-1 px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="px-6 py-8 mx-auto settings-container max-w-7xl lg:px-8">
        {/* Header */}
        <div className="mb-8 settings-header">
          <h1 className="mb-2 text-3xl font-bold text-white">Site Settings</h1>
          <p className="text-gray-400">Customize your TechNova experience and preferences</p>
        </div>

        <div className="flex flex-col gap-8 settings-content lg:flex-row">
          {/* Sidebar Navigation */}
          <div className="settings-sidebar lg:w-64">
            <div className="p-6 border border-gray-700 rounded-2xl bg-gray-800/50">
              <nav className="space-y-2 settings-nav">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`nav-item flex items-center gap-3 w-full px-4 py-3 text-left rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    <FontAwesomeIcon icon={tab.icon} className="w-4 h-4" />
                    <span className="text-sm font-medium">{tab.label}</span>
                  </button>
                ))}
              </nav>

              {/* Action Buttons */}
              <div className="pt-6 mt-6 space-y-3 border-t border-gray-700 action-buttons">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center justify-center w-full gap-2 px-4 py-3 text-white bg-blue-600 rounded-lg save-btn hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FontAwesomeIcon icon={faSave} className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => setShowResetConfirm(true)}
                  className="flex items-center justify-center w-full gap-2 px-4 py-3 text-gray-300 border border-gray-600 rounded-lg reset-btn hover:bg-gray-700"
                >
                  <FontAwesomeIcon icon={faUndo} className="w-4 h-4" />
                  Reset to Defaults
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 settings-main">
            <div className="p-6 border border-gray-700 rounded-2xl bg-gray-800/50">
              {/* Appearance Settings */}
              {activeTab === 'appearance' && (
                <div className="appearance-settings">
                  <SettingSection
                    title="Theme"
                    description="Choose how TechNova looks to you"
                  >
                    <div className="grid grid-cols-1 gap-4 theme-grid md:grid-cols-3">
                      {[
                        { id: 'light', label: 'Light', icon: faSun, description: 'Clean and bright' },
                        { id: 'dark', label: 'Dark', icon: faMoon, description: 'Easy on the eyes' },
                        { id: 'auto', label: 'Auto', icon: faDesktop, description: 'Follow system' }
                      ].map(theme => (
                        <button
                          key={theme.id}
                          onClick={() => setSettings({ ...settings, theme: theme.id })}
                          className={`theme-option p-4 border rounded-lg text-left transition-all ${
                            settings.theme === theme.id
                              ? 'border-blue-500 bg-blue-500/10'
                              : 'border-gray-600 bg-gray-700/50 hover:border-gray-500'
                          }`}
                        >
                          <FontAwesomeIcon icon={theme.icon} className="w-5 h-5 mb-2 text-white" />
                          <div className="text-sm font-medium text-white">{theme.label}</div>
                          <div className="text-xs text-gray-400">{theme.description}</div>
                        </button>
                      ))}
                    </div>
                  </SettingSection>

                  <SettingSection title="Display">
                    <SelectInput
                      label="Font Size"
                      value={settings.fontSize}
                      options={[
                        { value: 'small', label: 'Small' },
                        { value: 'medium', label: 'Medium' },
                        { value: 'large', label: 'Large' },
                        { value: 'xlarge', label: 'Extra Large' }
                      ]}
                      onChange={(value) => setSettings({ ...settings, fontSize: value })}
                    />
                    <SelectInput
                      label="Font Family"
                      value={settings.fontFamily}
                      options={[
                        { value: 'inter', label: 'Inter' },
                        { value: 'system', label: 'System Default' },
                        { value: 'serif', label: 'Serif' },
                        { value: 'monospace', label: 'Monospace' }
                      ]}
                      onChange={(value) => setSettings({ ...settings, fontFamily: value })}
                    />
                  </SettingSection>

                  <SettingSection title="Preferences">
                    <ToggleSwitch
                      label="Reduce Animations"
                      description="Minimize motion and animations throughout the site"
                      checked={settings.reduceAnimations}
                      onChange={(value) => setSettings({ ...settings, reduceAnimations: value })}
                    />
                    <ToggleSwitch
                      label="High Contrast Mode"
                      description="Increase color contrast for better visibility"
                      checked={settings.highContrast}
                      onChange={(value) => setSettings({ ...settings, highContrast: value })}
                    />
                  </SettingSection>
                </div>
              )}

              {/* Other tabs remain the same as before */}
              {/* Notifications Settings */}
              {activeTab === 'notifications' && (
                <div className="notifications-settings">
                  <SettingSection
                    title="Notification Channels"
                    description="Choose how you want to receive notifications"
                  >
                    <ToggleSwitch
                      label="Email Notifications"
                      description="Receive notifications via email"
                      checked={settings.emailNotifications}
                      onChange={(value) => setSettings({ ...settings, emailNotifications: value })}
                    />
                    <ToggleSwitch
                      label="Push Notifications"
                      description="Receive browser push notifications"
                      checked={settings.pushNotifications}
                      onChange={(value) => setSettings({ ...settings, pushNotifications: value })}
                    />
                    <ToggleSwitch
                      label="SMS Notifications"
                      description="Receive text message notifications"
                      checked={settings.smsNotifications}
                      onChange={(value) => setSettings({ ...settings, smsNotifications: value })}
                    />
                  </SettingSection>

                  <SettingSection title="Notification Types">
                    <ToggleSwitch
                      label="Marketing Emails"
                      description="Receive emails about new features and promotions"
                      checked={settings.marketingEmails}
                      onChange={(value) => setSettings({ ...settings, marketingEmails: value })}
                    />
                    <ToggleSwitch
                      label="Security Alerts"
                      description="Get notified about important security events"
                      checked={settings.securityAlerts}
                      onChange={(value) => setSettings({ ...settings, securityAlerts: value })}
                    />
                  </SettingSection>
                </div>
              )}

              {/* Privacy Settings */}
              {activeTab === 'privacy' && (
                <div className="privacy-settings">
                  <SettingSection
                    title="Profile Privacy"
                    description="Control who can see your profile and activity"
                  >
                    <SelectInput
                      label="Profile Visibility"
                      value={settings.profileVisibility}
                      options={[
                        { value: 'public', label: 'Public' },
                        { value: 'private', label: 'Private' },
                        { value: 'friends', label: 'Friends Only' }
                      ]}
                      onChange={(value) => setSettings({ ...settings, profileVisibility: value })}
                    />
                    <ToggleSwitch
                      label="Show in Search Results"
                      description="Allow your profile to appear in search results"
                      checked={settings.searchVisibility}
                      onChange={(value) => setSettings({ ...settings, searchVisibility: value })}
                    />
                    <ToggleSwitch
                      label="Show Activity Status"
                      description="Let others see when you're active"
                      checked={settings.activityStatus}
                      onChange={(value) => setSettings({ ...settings, activityStatus: value })}
                    />
                  </SettingSection>

                  <SettingSection title="Data & Privacy">
                    <ToggleSwitch
                      label="Data Collection"
                      description="Allow anonymous data collection to improve our services"
                      checked={settings.dataCollection}
                      onChange={(value) => setSettings({ ...settings, dataCollection: value })}
                    />
                    <ToggleSwitch
                      label="Personalized Ads"
                      description="See ads tailored to your interests"
                      checked={settings.personalizedAds}
                      onChange={(value) => setSettings({ ...settings, personalizedAds: value })}
                    />
                  </SettingSection>

                  <SettingSection title="Data Management">
                    <div className="space-y-3">
                      <button 
                        onClick={() => setShowDeleteConfirm(true)}
                        className="flex items-center justify-between w-full px-4 py-3 text-left text-red-400 border rounded-lg delete-account-btn border-red-500/50 hover:bg-red-500/10"
                      >
                        <div>
                          <div className="font-medium">Delete Account</div>
                          <div className="text-sm text-red-300">Permanently delete your account and all data</div>
                        </div>
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                      <button 
                        onClick={handleExport}
                        className="flex items-center justify-between w-full px-4 py-3 text-left text-blue-400 border rounded-lg export-data-btn border-blue-500/50 hover:bg-blue-500/10"
                      >
                        <div>
                          <div className="font-medium">Export Data</div>
                          <div className="text-sm text-blue-300">Download all your personal data</div>
                        </div>
                        <FontAwesomeIcon icon={faDownload} />
                      </button>
                    </div>
                  </SettingSection>
                </div>
              )}

              {/* Language & Region Settings */}
              {activeTab === 'language' && (
                <div className="language-settings">
                  <SettingSection title="Language & Region">
                    <SelectInput
                      label="Language"
                      value={settings.language}
                      options={[
                        { value: 'en', label: 'English' },
                        { value: 'es', label: 'Spanish' },
                        { value: 'fr', label: 'French' },
                        { value: 'de', label: 'German' },
                        { value: 'zh', label: 'Chinese' }
                      ]}
                      onChange={(value) => setSettings({ ...settings, language: value })}
                    />
                    <SelectInput
                      label="Region"
                      value={settings.region}
                      options={[
                        { value: 'US', label: 'United States' },
                        { value: 'EU', label: 'European Union' },
                        { value: 'UK', label: 'United Kingdom' },
                        { value: 'CA', label: 'Canada' },
                        { value: 'AU', label: 'Australia' }
                      ]}
                      onChange={(value) => setSettings({ ...settings, region: value })}
                    />
                    <SelectInput
                      label="Timezone"
                      value={settings.timezone}
                      options={[
                        { value: 'UTC-5', label: 'EST (UTC-5)' },
                        { value: 'UTC-8', label: 'PST (UTC-8)' },
                        { value: 'UTC+0', label: 'GMT (UTC+0)' },
                        { value: 'UTC+1', label: 'CET (UTC+1)' },
                        { value: 'UTC+8', label: 'CST (UTC+8)' }
                      ]}
                      onChange={(value) => setSettings({ ...settings, timezone: value })}
                    />
                  </SettingSection>

                  <SettingSection title="Formatting">
                    <SelectInput
                      label="Date Format"
                      value={settings.dateFormat}
                      options={[
                        { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                        { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
                        { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' }
                      ]}
                      onChange={(value) => setSettings({ ...settings, dateFormat: value })}
                    />
                    <SelectInput
                      label="Time Format"
                      value={settings.timeFormat}
                      options={[
                        { value: '12h', label: '12-hour clock' },
                        { value: '24h', label: '24-hour clock' }
                      ]}
                      onChange={(value) => setSettings({ ...settings, timeFormat: value })}
                    />
                  </SettingSection>
                </div>
              )}

              {/* Accessibility Settings */}
              {activeTab === 'accessibility' && (
                <div className="accessibility-settings">
                  <SettingSection
                    title="Accessibility Features"
                    description="Make TechNova more accessible based on your needs"
                  >
                    <ToggleSwitch
                      label="Screen Reader Support"
                      description="Optimize for screen readers and assistive technologies"
                      checked={settings.screenReader}
                      onChange={(value) => setSettings({ ...settings, screenReader: value })}
                    />
                    <ToggleSwitch
                      label="Keyboard Navigation"
                      description="Enhanced keyboard navigation and shortcuts"
                      checked={settings.keyboardNavigation}
                      onChange={(value) => setSettings({ ...settings, keyboardNavigation: value })}
                    />
                    <ToggleSwitch
                      label="Large Text Mode"
                      description="Increase text size throughout the application"
                      checked={settings.largeText}
                      onChange={(value) => setSettings({ ...settings, largeText: value })}
                    />
                    <ToggleSwitch
                      label="Color Blind Mode"
                      description="Optimize colors for color vision deficiency"
                      checked={settings.colorBlindMode}
                      onChange={(value) => setSettings({ ...settings, colorBlindMode: value })}
                    />
                    <ToggleSwitch
                      label="Closed Captioning"
                      description="Enable captions for video content"
                      checked={settings.captioning}
                      onChange={(value) => setSettings({ ...settings, captioning: value })}
                    />
                  </SettingSection>
                </div>
              )}

              {/* Advanced Settings */}
              {activeTab === 'advanced' && (
                <div className="advanced-settings">
                  <SettingSection
                    title="Advanced Preferences"
                    description="Settings for power users and developers"
                  >
                    <ToggleSwitch
                      label="Auto-save"
                      description="Automatically save changes as you work"
                      checked={settings.autoSave}
                      onChange={(value) => setSettings({ ...settings, autoSave: value })}
                    />
                    <ToggleSwitch
                      label="Developer Mode"
                      description="Enable developer tools and features"
                      checked={settings.developerMode}
                      onChange={(value) => setSettings({ ...settings, developerMode: value })}
                    />
                    <ToggleSwitch
                      label="Performance Mode"
                      description="Optimize for faster performance (may reduce features)"
                      checked={settings.performanceMode}
                      onChange={(value) => setSettings({ ...settings, performanceMode: value })}
                    />
                    <ToggleSwitch
                      label="Enable Caching"
                      description="Cache data for faster loading"
                      checked={settings.cacheEnabled}
                      onChange={(value) => setSettings({ ...settings, cacheEnabled: value })}
                    />
                    <ToggleSwitch
                      label="Usage Analytics"
                      description="Help us improve by sharing usage data"
                      checked={settings.analytics}
                      onChange={(value) => setSettings({ ...settings, analytics: value })}
                    />
                  </SettingSection>

                  <SettingSection title="Data Management">
                    <div className="space-y-3">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-white">
                          Import Settings
                        </label>
                        <input
                          type="file"
                          accept=".json"
                          onChange={handleImport}
                          className="w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-lg import-input file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                        />
                      </div>
                      <button 
                        onClick={handleExport}
                        className="flex items-center justify-center w-full gap-2 px-4 py-3 text-blue-400 border rounded-lg export-settings-btn border-blue-500/50 hover:bg-blue-500/10"
                      >
                        <FontAwesomeIcon icon={faDownload} />
                        Export Settings
                      </button>
                    </div>
                  </SettingSection>

                  <SettingSection title="Danger Zone">
                    <button 
                      onClick={handleClearData}
                      className="flex items-center justify-center w-full gap-2 px-4 py-3 text-red-400 border border-red-500 rounded-lg clear-data-btn hover:bg-red-500/10"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                      Clear All Data
                    </button>
                  </SettingSection>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add the CSS styles directly in the component */}
      <style jsx>{`
        .site-settings {
          /* Base font size - will be overridden by settings */
          font-size: 16px;
          font-family: 'Inter', sans-serif;
        }

        /* Theme styles */
        .theme-light {
          --bg-primary: #ffffff;
          --bg-secondary: #f8f9fa;
          --text-primary: #000000;
          --text-secondary: #6c757d;
          --border-color: #dee2e6;
        }

        .theme-dark {
          --bg-primary: #1a1a1a;
          --bg-secondary: #2d2d2d;
          --text-primary: #ffffff;
          --text-secondary: #a0a0a0;
          --border-color: #404040;
        }

        .theme-auto {
          /* Auto theme will use system preference */
          /* You can add media queries for auto theme */
        }

        /* Apply CSS variables */
        .site-settings {
          background-color: var(--bg-primary, #1a1a1a);
          color: var(--text-primary, #ffffff);
        }

        .settings-container,
        .settings-sidebar > div,
        .settings-main > div {
          background-color: var(--bg-secondary, #2d2d2d);
          border-color: var(--border-color, #404040);
        }

        .setting-section {
          background-color: var(--bg-secondary, #2d2d2d);
          border-color: var(--border-color, #404040);
        }

        /* Font size adjustments */
        .site-settings {
          font-size: var(--font-size-base, 16px);
          font-family: var(--font-family-base, 'Inter', sans-serif);
        }

        /* High Contrast Mode */
        .high-contrast {
          --bg-primary: #000000 !important;
          --bg-secondary: #111111 !important;
          --text-primary: #ffffff !important;
          --text-secondary: #ffffff !important;
          --border-color: #ffffff !important;
        }

        .high-contrast .setting-section,
        .high-contrast .settings-sidebar > div,
        .high-contrast .settings-main > div {
          border-width: 2px !important;
        }

        /* Reduce Motion */
        .reduce-motion * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }

        /* Large Text */
        .large-text {
          font-size: 125% !important;
        }

        .large-text .text-sm { font-size: 1rem !important; }
        .large-text .text-xs { font-size: 0.875rem !important; }
        .large-text .text-lg { font-size: 1.5rem !important; }
        .large-text .text-3xl { font-size: 2.5rem !important; }

        /* Color Blind Mode */
        .color-blind {
          filter: grayscale(100%);
        }

        /* Ensure text remains visible in color blind mode */
        .color-blind .text-white,
        .color-blind .text-gray-400,
        .color-blind .text-gray-300 {
          filter: contrast(200%);
        }
      `}</style>
    </div>
  );
};

export default SiteSettingsPage;