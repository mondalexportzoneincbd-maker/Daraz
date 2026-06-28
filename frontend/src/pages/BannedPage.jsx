import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const BannedPage = () => {
  const navigate = useNavigate();
  const [isCopied, setIsCopied] = useState(false);
  const [showReason, setShowReason] = useState(false);
  const [email] = useState('mondalexportzone.inc.bd@gmail.com');
  const [appealSubmitted, setAppealSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isActuallyBanned, setIsActuallyBanned] = useState(false);
  const [banReason, setBanReason] = useState('');
  const [banExpiresAt, setBanExpiresAt] = useState(null);
  const [banDetails, setBanDetails] = useState(null);
  const [checkError, setCheckError] = useState('');
  const [verificationMethod, setVerificationMethod] = useState('');

  // Setup banned environment
  const setupBannedEnvironment = () => {


    // Clear authentication tokens
    localStorage.removeItem('token');
    sessionStorage.clear();

    // Ensure ban flags are set
    localStorage.setItem('account_status', 'banned');
    localStorage.setItem('force_ban_check', 'true');

    // Dispatch logout event
    const logoutEvent = new CustomEvent('userLoggedOut', {
      detail: { reason: 'banned', timestamp: new Date().toISOString() }
    });
    window.dispatchEvent(logoutEvent);
  };

  // Strict ban verification - only shows page if user is DEFINITELY banned
  const verifyBanStatus = async () => {
    setIsLoading(true);
    setCheckError('');

    try {


      // Get token first
      const token = localStorage.getItem('token');

      // If no token, check if we have STRONG ban indicators
      if (!token) {


        const forceBanCheck = localStorage.getItem('force_ban_check');
        const accountStatus = localStorage.getItem('account_status');
        const storedBanDetails = localStorage.getItem('ban_details');

        ({
          forceBanCheck,
          accountStatus,
          hasBanDetails: !!storedBanDetails
        });

        // STRICT CHECK: Must have ALL THREE indicators to show page without token
        const hasStrongIndicators =
          forceBanCheck === 'true' &&
          accountStatus === 'banned' &&
          storedBanDetails !== null;

        if (hasStrongIndicators) {
          try {
            const parsed = JSON.parse(storedBanDetails);


            // Add extra verification - check if ban is recent (within 24 hours)
            const banTime = new Date(parsed.timestamp).getTime();
            const currentTime = new Date().getTime();
            const hoursDiff = (currentTime - banTime) / (1000 * 60 * 60);

            if (hoursDiff <= 24) {

              setIsActuallyBanned(true);
              setBanReason(parsed.reason || "Account suspended");
              setBanExpiresAt(parsed.expiresAt || null);
              setBanDetails(parsed);
              setVerificationMethod(parsed.verifiedBy || 'stored_details');
              setupBannedEnvironment();
            } else {

              handleNotBanned("Stale ban data. Please log in again.");
            }
          } catch (e) {
            console.error('Error parsing ban details:', e);
            handleNotBanned("Invalid ban data. Please log in again.");
          }
        } else {

          handleNotBanned("No valid ban verification found.");
        }
        setIsLoading(false);
        return;
      }

      // If we have a token, VERIFY WITH BACKEND


      const config = {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      };

      // Try multiple endpoints to get user data
      const endpoints = [

        '/api/user/profile',
        '/api/user/me',
        '/api/user/my-account/profile'

      ];

      let userData = null;
      let banConfirmed = false;
      let banReasonFromBackend = '';
      let verificationSource = '';
      let banExpiresAtFromBackend = null;

      for (const endpoint of endpoints) {
        try {

          const response = await axios.get(endpoint, config);

          if (response.data && (response.status === 200 || response.status === 201)) {
            userData = response.data.user || response.data;


            // Check for explicit ban indicators
            const isBanned =
              userData.isBanned === true ||
              userData.banned === true ||
              userData.accountStatus === 'banned' ||
              userData.status === 'suspended' ||
              userData.ban_status === true;

            if (isBanned) {

              banConfirmed = true;
              banReasonFromBackend = userData.banReason ||
                userData.suspensionReason ||
                "Account suspended by administrator";
              verificationSource = `backend_${endpoint}`;
              break;
            } else {
              // User is NOT banned according to this endpoint

              handleNotBanned("Account is not suspended.");
              setIsLoading(false);
              return;
            }
          }
        } catch (error) {


          // Check if error is a 403 ban
          if (error.response?.status === 403) {
            const errorData = error.response?.data || {};
            const errorMessage = errorData.message || '';

            if (errorMessage.toLowerCase().includes('banned') ||
              errorMessage.toLowerCase().includes('suspended') ||
              errorData.isBanned === true) {

              banConfirmed = true;
              banReasonFromBackend = errorData.reason ||
                errorData.message ||
                "Account suspended";
              banExpiresAtFromBackend = errorData.banExpiresAt || errorData.expiresAt || null;
              verificationSource = `backend_403_${endpoint}`;
              break;
            }
          }
        }
      }

      // Evaluate results
      if (banConfirmed) {


        const details = {
          reason: banReasonFromBackend,
          timestamp: new Date().toISOString(),
          caseId: `BAN-${Date.now().toString().slice(-6)}`,
          verifiedBy: verificationSource,
          userId: userData?._id || userData?.id,
          expiresAt: banExpiresAtFromBackend,
        };

        // Store strong indicators
        localStorage.setItem('account_status', 'banned');
        localStorage.setItem('ban_details', JSON.stringify(details));
        localStorage.setItem('force_ban_check', 'true');

        setIsActuallyBanned(true);
        setBanReason(banReasonFromBackend);
        setBanExpiresAt(banExpiresAtFromBackend);
        setBanDetails(details);
        setVerificationMethod(verificationSource);
        setupBannedEnvironment();
      } else {
        // No endpoint confirmed a ban


        // Check if we previously had ban indicators that might be false
        const hasPreviousIndicators =
          localStorage.getItem('force_ban_check') === 'true' ||
          localStorage.getItem('account_status') === 'banned';

        if (hasPreviousIndicators) {

          localStorage.removeItem('account_status');
          localStorage.removeItem('ban_details');
          localStorage.removeItem('force_ban_check');
        }

        handleNotBanned("Account verification complete - no restrictions found.");
      }

    } catch (error) {
      console.error('❌ Error in verifyBanStatus:', error);

      // On network error, be conservative
      if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {


        // Check for existing ban indicators
        const forceBanCheck = localStorage.getItem('force_ban_check');
        const accountStatus = localStorage.getItem('account_status');
        const storedBanDetails = localStorage.getItem('ban_details');

        const hasStrongIndicators =
          forceBanCheck === 'true' &&
          accountStatus === 'banned' &&
          storedBanDetails !== null;

        if (hasStrongIndicators) {
          try {
            const parsed = JSON.parse(storedBanDetails);

            setIsActuallyBanned(true);
            setBanReason(parsed.reason || "Account suspended");
            setBanExpiresAt(parsed.expiresAt || null);
            setBanDetails(parsed);
            setVerificationMethod(`${parsed.verifiedBy}_network_error`);
            setCheckError('Network error - using cached ban status');
          } catch (e) {
            console.error('Error parsing stored details:', e);
            handleNotBanned("Network error - please try again.");
          }
        } else {
          handleNotBanned("Network error - unable to verify status.");
        }
      } else {
        handleNotBanned("Verification error. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleNotBanned = (message = '') => {


    // Clear any ban indicators
    localStorage.removeItem('account_status');
    localStorage.removeItem('ban_details');
    localStorage.removeItem('force_ban_check');

    setIsActuallyBanned(false);
    setCheckError(message);

    // Redirect after delay
    setTimeout(() => {
      navigate('/', { replace: true });
    }, 1500);
  };

  // Verify on mount
  useEffect(() => {
    verifyBanStatus();
  }, []);

  const handleGoToLogin = () => {


    // Clear all data
    localStorage.clear();
    sessionStorage.clear();

    navigate('/auth/sign-in', {
      replace: true,
      state: { fromBannedPage: true }
    });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 3000);
    } catch (err) {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = email;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 3000);
    }
  };

  const downloadAppealForm = () => {
    const banDetails = JSON.parse(localStorage.getItem('ban_details') || '{}');

    const appealContent = `
ACCOUNT SUSPENSION APPEAL FORM
==============================

Date: ${new Date().toLocaleDateString()}
Email: ${email}
Account Status: Suspended
Case ID: ${banDetails.caseId || `BAN-${Date.now().toString().slice(-6)}`}

Ban Reason:
-----------
${banReason}

Verification Source: ${verificationMethod || 'manual'}

Appeal Details:
---------------
Please explain why you believe your account should be reinstated:




Additional Information:
----------------------




Support Contact: ${email}
Appeal ID: ${Math.random().toString(36).substr(2, 9).toUpperCase()}
Timestamp: ${new Date().toISOString()}
    `;

    const blob = new Blob([appealContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appeal_form_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setAppealSubmitted(true);
    setTimeout(() => setAppealSubmitted(false), 5000);
  };

  const requestDataExport = () => {
    const exportData = {
      type: 'account_data_export',
      timestamp: new Date().toISOString(),
      status: 'suspended',
      reason: banReason,
      appeal_email: email,
      export_id: `EXP_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      case_id: banDetails?.caseId || `BAN-${Date.now().toString().slice(-6)}`
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    localStorage.setItem('data_export_request', dataStr);

    const notification = document.createElement('div');
    notification.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10B981;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        z-index: 1000;
      ">
        <strong>✓ Request Submitted</strong>
        <div style="font-size: 12px; margin-top: 4px;">Our team will contact you within 48 hours</div>
      </div>
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  // Show loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-white">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-t-4 border-gray-200 rounded-full border-t-red-600 animate-spin"></div>
          <p className="text-gray-600">Verifying account status...</p>
          <p className="mt-2 text-sm text-gray-500">Security verification in progress</p>
          {checkError && (
            <p className="mt-2 text-sm text-red-500">{checkError}</p>
          )}
        </div>
      </div>
    );
  }

  // Show redirecting if not banned
  if (!isActuallyBanned) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-white">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6">
            <svg className="w-20 h-20 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="mb-2 text-xl font-semibold text-gray-800">Account Active</h2>
          <p className="text-gray-600">No account restrictions found.</p>
          {checkError && <p className="mt-2 text-sm text-gray-500">{checkError}</p>}
          <p className="mt-2 text-sm text-gray-500">Redirecting to home page...</p>
        </div>
      </div>
    );
  }

  // Main banned page content
  return (
    <>
      <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-gray-50 to-white md:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-2xl"
        >
          {/* Header */}
          <div className="mb-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-block p-4 mb-4 rounded-full bg-red-50"
            >
              <div className="relative">
                <svg
                  className="w-16 h-16 text-red-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
            </motion.div>

            <h1 className="mb-2 text-4xl font-bold text-gray-900">
              Account Suspended
            </h1>
            <p className="text-lg text-gray-600">
              Verified account restriction
            </p>
            <div className="mt-2 text-sm text-gray-500">
              Verified via: {verificationMethod}
            </div>
            {checkError && (
              <div className="p-2 mt-2 border border-yellow-200 rounded bg-yellow-50">
                <p className="text-sm text-yellow-700">{checkError}</p>
              </div>
            )}
          </div>

          {/* Main Card */}
          <div className="overflow-hidden bg-white border border-gray-200 shadow-xl rounded-2xl">
            {/* Status Header */}
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-red-50 to-white">
              <div className="flex flex-col justify-between md:flex-row md:items-center">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Account Restriction Notice</h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Case ID: <span className="font-mono text-red-600">{banDetails?.caseId || `BAN-${Date.now().toString().slice(-6)}`}</span>
                  </p>
                </div>
                <div className="mt-3 md:mt-0">
                  <div className="inline-flex items-center px-4 py-2 text-sm font-semibold text-red-700 bg-red-100 rounded-full">
                    <span className="w-2 h-2 mr-2 bg-red-600 rounded-full animate-pulse"></span>
                    VERIFIED RESTRICTION
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 md:p-8">
              {/* Security Banner */}
              <div className="p-5 mb-6 border border-blue-100 rounded-xl bg-blue-50">
                <div className="flex items-start">
                  <svg className="flex-shrink-0 w-6 h-6 mt-0.5 mr-3 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="mb-1 font-medium text-blue-900">Secure Verification</p>
                    <p className="text-sm text-blue-700">
                      This page is only accessible after rigorous account verification.
                    </p>
                  </div>
                </div>
              </div>

              {/* Ban Details */}
              <div className="mb-6">
                <button
                  onClick={() => setShowReason(!showReason)}
                  className="flex items-center justify-between w-full p-4 bg-gray-50 hover:bg-gray-100 rounded-xl"
                >
                  <div className="flex items-center">
                    <div className="flex items-center justify-center w-10 h-10 mr-3 bg-red-100 rounded-lg">
                      <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">Restriction Details</p>
                      <p className="text-sm text-gray-600">Click to view suspension reason</p>
                    </div>
                  </div>
                  <svg
                    className={`w-5 h-5 text-gray-400 transition-transform ${showReason ? 'rotate-180' : ''}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                {showReason && (
                  <div className="p-4 mt-3 border border-red-100 bg-red-50 rounded-xl">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <p className="mb-1 font-medium text-red-800">Verified Restriction Reason</p>
                        <p className="text-red-700 whitespace-pre-wrap">{banReason}</p>
                        <p className="mt-2 text-sm text-red-700">Ban expiration: {banExpiresAt ? new Date(banExpiresAt).toLocaleString() : 'Permanent or not specified'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Support Contact */}
              <div className="p-5 mb-8 border border-blue-100 bg-gradient-to-r from-blue-50 to-white rounded-xl">
                <div className="flex items-center mb-4">
                  <div className="flex items-center justify-center w-12 h-12 mr-4 bg-blue-100 rounded-xl">
                    <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Contact Support Team</h3>
                    <p className="text-sm text-gray-600">Our team is ready to assist you</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col items-center gap-3 md:flex-row">
                    <div className="flex-1 w-full">
                      <div className="p-3 bg-white border border-gray-200 rounded-lg md:p-4">
                        <p className="font-medium text-center text-gray-700 break-all md:text-left">
                          {email}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={copyEmail}
                      className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 w-full md:w-auto min-w-[140px] ${isCopied
                        ? 'bg-green-600 text-white'
                        : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800'}`}
                    >
                      <div className="flex items-center justify-center">
                        {isCopied ? (
                          <>
                            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            Copied!
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                              <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                            </svg>
                            Copy Email
                          </>
                        )}
                      </div>
                    </button>
                  </div>

                  {appealSubmitted && (
                    <div className="p-3 border border-green-200 rounded-lg bg-green-50">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 mr-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium text-green-800">Appeal form downloaded successfully!</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 gap-4 mb-6 lg:grid-cols-3">
                <button
                  onClick={handleGoToLogin}
                  className="p-4 bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 rounded-xl"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="flex items-center justify-center w-12 h-12 mb-3 bg-blue-100 rounded-full">
                      <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="font-bold text-gray-900">Return to Login</p>
                    <p className="mt-1 text-sm text-gray-600">Try different credentials</p>
                  </div>
                </button>

                <button
                  onClick={downloadAppealForm}
                  className="p-4 bg-white border-2 border-gray-200 hover:border-red-500 hover:bg-red-50 rounded-xl"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="flex items-center justify-center w-12 h-12 mb-3 bg-red-100 rounded-full">
                      <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="font-bold text-gray-900">Download Appeal</p>
                    <p className="mt-1 text-sm text-gray-600">Submit for manual review</p>
                  </div>
                </button>

                <button
                  onClick={requestDataExport}
                  className="p-4 bg-white border-2 border-gray-200 hover:border-green-500 hover:bg-green-50 rounded-xl"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="flex items-center justify-center w-12 h-12 mb-3 bg-green-100 rounded-full">
                      <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                      </svg>
                    </div>
                    <p className="font-bold text-gray-900">Data Export</p>
                    <p className="mt-1 text-sm text-gray-600">Request your account data</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 bg-gray-50">
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  This page is only accessible to verified banned accounts.
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Support Hours: 9AM - 6PM (GMT+6) • Response Time: 24-48 hours
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default BannedPage;