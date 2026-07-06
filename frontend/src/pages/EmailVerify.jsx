import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { motion } from 'framer-motion';
import { FiMail, FiPhone, FiRefreshCw, FiArrowLeft, FiShield, FiClock } from 'react-icons/fi';
import axios from 'axios';

let cachedCsrfToken = '';

const VerifyEmail = () => {
  const { theme } = useContext(ShopContext);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpExpireTimer, setOtpExpireTimer] = useState(120);
  const [otpExpired, setOtpExpired] = useState(false);
  const [method, setMethod] = useState('email');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [searchParams] = useSearchParams();
  const [userPhone, setUserPhone] = useState('');
  const emailFromUrl = searchParams.get('email');
  const tokenFromUrl = searchParams.get('token');
  const isTwoFA = searchParams.get('twofa') === '1';
  const [otpSent, setOtpSent] = useState(false);

  const navigate = useNavigate();
  const { backendUrl, token, setToken, setUser, fetchUserProfile } = useContext(ShopContext);

  // Theme-specific styles with responsive adjustments
  const themeStyles = {
    bg: theme === 'dark'
      ? 'bg-gradient-to-br from-gray-900 via-black to-gray-900'
      : 'bg-gradient-to-br from-blue-50 to-indigo-100',
    container: theme === 'dark'
      ? 'bg-gray-800/50 backdrop-blur-sm border-gray-700'
      : 'bg-white border-gray-200',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
      title: theme === 'dark' ? 'text-white' : 'text-gray-900',
      accent: theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
    },
    border: theme === 'dark' ? 'border-gray-700' : 'border-gray-200',
    input: {
      bg: theme === 'dark' ? 'bg-gray-800' : 'bg-white',
      border: theme === 'dark' ? 'border-gray-600' : 'border-gray-300',
      focus: theme === 'dark' ? 'border-blue-500 focus:ring-blue-500/30' : 'border-blue-500 focus:ring-blue-500/20',
      error: theme === 'dark' ? 'border-red-500 focus:ring-red-500/30' : 'border-red-300',
      placeholder: theme === 'dark' ? 'placeholder-gray-500' : 'placeholder-gray-500',
      text: theme === 'dark' ? 'text-white' : 'text-gray-900'
    },
    button: {
      primary: theme === 'dark'
        ? 'bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white'
        : 'bg-green-600 hover:bg-green-700 text-white',
      secondary: theme === 'dark'
        ? 'bg-gray-800 hover:bg-gray-700 text-white border-gray-700'
        : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300',
      disabled: theme === 'dark'
        ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
    },
    card: theme === 'dark'
      ? 'bg-gray-800/50 backdrop-blur-sm border-gray-700'
      : 'bg-white border-gray-200',
    alert: {
      error: theme === 'dark'
        ? 'bg-red-900/30 border-red-800 text-red-400'
        : 'bg-red-100 border-red-200 text-red-800',
      success: theme === 'dark'
        ? 'bg-green-900/30 border-green-800 text-green-400'
        : 'bg-green-100 border-green-200 text-green-800',
      warning: theme === 'dark'
        ? 'bg-orange-900/30 border-orange-800 text-orange-400'
        : 'bg-orange-100 border-orange-200 text-orange-800'
    },
    icon: {
      bg: theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100',
      color: theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
    }
  };

  // OTP input handlers
  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.value && element.nextSibling) {
      element.nextSibling.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').slice(0, 6);
    if (pasteData.match(/^\d+$/)) {
      const newOtp = [...otp];
      pasteData.split('').forEach((digit, index) => {
        if (index < 6) newOtp[index] = digit;
      });
      setOtp(newOtp);

      // Focus the last input with data
      const inputs = document.querySelectorAll('.otp-input');
      const focusIndex = Math.min(pasteData.length, 5);
      if (inputs[focusIndex]) {
        inputs[focusIndex].focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !e.target.value && index > 0) {
      const inputs = document.querySelectorAll('.otp-input');
      inputs[index - 1].focus();
    }
  };

  useEffect(() => {
    if (emailFromUrl) {
      setUserEmail(emailFromUrl);
    }

    if (tokenFromUrl) {
      setToken(tokenFromUrl);
      localStorage.setItem("token", tokenFromUrl);
    }

    if (isTwoFA) {
      setOtpSent(true);
    }
  }, [emailFromUrl, tokenFromUrl, isTwoFA, setToken]);

  const fetchUserContactInfo = async () => {
    try {
      const API = getAuthAPI();
      const response = await API.get('/api/user/data');
      const phone = response?.data?.user?.phone || '';
      if (phone) {
        setUserPhone(phone);
      } else {
        setMethod('email');
      }
    } catch (_error) {
      // Silent fallback
    }
  };

  useEffect(() => {
    if (isTwoFA) return;
    fetchUserContactInfo();
  }, [isTwoFA]);

  const getAuthAPI = () => {
    const twofaToken = localStorage.getItem('twofa_token');
    const authToken = isTwoFA ? twofaToken : (tokenFromUrl || token || localStorage.getItem('token'));

    const instance = axios.create({
      baseURL: backendUrl,
      withCredentials: true,
    });

    if (authToken) {
      instance.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
    }

    instance.interceptors.request.use(async (config) => {
      const method = String(config.method || 'get').toUpperCase();
      const isStateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);

      if (isStateChanging && !(config.url || '').includes('/api/security/csrf-token')) {
        if (!cachedCsrfToken) {
          const csrfResponse = await axios.get(`${backendUrl}/api/security/csrf-token`, { withCredentials: true });
          cachedCsrfToken = csrfResponse?.data?.csrfToken || '';
        }

        if (cachedCsrfToken) {
          config.headers = { ...(config.headers || {}), 'x-csrf-token': cachedCsrfToken };
        }
      }

      return config;
    });

    return instance;
  };

  const sendOtp = async () => {
    try {
      setIsResending(true);
      const API = getAuthAPI();

      if (method === 'phone' && !userPhone) {
        toast.error('No phone number found in your profile. Please use email verification.');
        return;
      }

      const response = await API.post('/api/user/send-verify-otp', { method });

      toast.success(response.data.message || 'Verification code sent successfully');
      setOtpSent(true);
      setResendCooldown(60);
      setOtpExpired(false);
      setOtpExpireTimer(120);

      const interval = setInterval(() => {
        setResendCooldown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (error) {
      console.error('❌ Error sending OTP:', error);

      if (error.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
        navigate('/auth/sign-in');
        return;
      }

      toast.error(error.response?.data?.message || 'Failed to send verification code');
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');

    if (otpValue.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading(true);

    try {
      const API = getAuthAPI();

      const url = isTwoFA ? '/api/user/2fa/verify' : '/api/user/verify-account';
      const twofaToken = isTwoFA ? localStorage.getItem('twofa_token') : '';
      const response = await API.post(url, isTwoFA ? { otp: otpValue, token: twofaToken } : { otp: otpValue });

      toast.success(response.data.message || 'Email verified successfully!');

      if (tokenFromUrl) {
        const newUrl = window.location.pathname + '?email=' + encodeURIComponent(emailFromUrl || '');
        window.history.replaceState({}, '', newUrl);
      }

      const verifiedToken = response.data?.token || localStorage.getItem('token') || token;

      if (verifiedToken) {
        setToken(verifiedToken);
        localStorage.setItem('token', verifiedToken);
      }

      if (isTwoFA && response.data?.user) {
        setUser(response.data.user);
      }

      localStorage.removeItem('twofa_token');

      if (!isTwoFA || !response.data?.user) {
        await fetchUserProfile();
      }
      navigate('/', { replace: true });
    } catch (error) {
      console.error('❌ Verification error:', error);

      if (error.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
        navigate('/auth/sign-in');
        return;
      }

      toast.error(error.response?.data?.message || 'Verification failed. Please try again.');

      const otpInputs = document.querySelectorAll('.otp-input');
      otpInputs.forEach(input => {
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 500);
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    await sendOtp();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  useEffect(() => {
    if (otpSent && !isTwoFA) {
      setOtpExpired(false);
      setOtpExpireTimer(120);
      const interval = setInterval(() => {
        setOtpExpireTimer(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setOtpExpired(true);
            toast.error('OTP expired. Please resend a new one.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [otpSent, isTwoFA]);

  return (
    <div className={`flex items-center justify-center min-h-screen px-4 py-8 sm:px-6 md:px-8 transition-colors duration-300 ${themeStyles.bg}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-5 md:space-y-6 rounded-2xl shadow-xl backdrop-blur-sm border ${themeStyles.container} ${themeStyles.border}`}
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className={`inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 mx-auto mb-3 sm:mb-4 rounded-full ${themeStyles.icon.bg}`}
          >
            <FiShield className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 ${themeStyles.icon.color}`} />
          </motion.div>

          <h2 className={`text-xl sm:text-2xl md:text-3xl font-bold ${themeStyles.text.title}`}>
            {isTwoFA ? 'Two-Factor Authentication' : 'Verify Your Email'}
          </h2>
          <p className={`mt-1 sm:mt-2 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
            {isTwoFA
              ? 'Enter the 6-digit code sent to your email'
              : userEmail
                ? `We'll send a verification code to ${userEmail}`
                : 'Enter the verification code sent to your email'
            }
          </p>
        </div>

        {!isTwoFA && (
          <div className="space-y-2 sm:space-y-3">
            <p className={`text-xs sm:text-sm font-medium ${themeStyles.text.secondary}`}>Choose verification method</p>
            <div className="grid grid-cols-1 gap-2 xs:grid-cols-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMethod('email')}
                className={`flex items-center justify-center gap-1 sm:gap-2 rounded-lg border px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium transition ${method === 'email'
                  ? 'border-blue-500 bg-blue-500/10 text-blue-600'
                  : `${themeStyles.border} ${themeStyles.text.secondary}`
                  }`}
              >
                <FiMail className="w-3 h-3 sm:w-4 sm:h-4" /> Email
              </button>
              <button
                type="button"
                onClick={() => setMethod('phone')}
                disabled={!userPhone}
                className={`flex items-center justify-center gap-1 sm:gap-2 rounded-lg border px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium transition ${method === 'phone'
                  ? 'border-blue-500 bg-blue-500/10 text-blue-600'
                  : `${themeStyles.border} ${themeStyles.text.secondary}`
                  } ${!userPhone ? 'cursor-not-allowed opacity-60' : ''}`}
              >
                <FiPhone className="w-3 h-3 sm:w-4 sm:h-4" /> Phone
              </button>
            </div>
            <p className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>
              {method === 'phone'
                ? (userPhone ? `Code will be sent to ${userPhone}` : 'Add a phone number in profile to enable SMS OTP.')
                : `Code will be sent to ${userEmail || 'your email address'}`}
            </p>
          </div>
        )}

        {!otpSent && !isTwoFA && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleResendOtp}
            disabled={isResending}
            className={`flex items-center justify-center w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium transition-all rounded-lg disabled:opacity-70 ${themeStyles.button.primary}`}
          >
            {isResending ? (
              <>
                <FiRefreshCw className="w-4 h-4 mr-2 sm:w-5 sm:h-5 animate-spin" />
                Sending Code...
              </>
            ) : (
              'Send Verification Code'
            )}
          </motion.button>
        )}

        {otpSent && !otpExpired && !isTwoFA && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`flex items-center justify-center text-xs sm:text-sm ${themeStyles.text.secondary}`}
          >
            <FiClock className="w-3 h-3 mr-1 sm:w-4 sm:h-4" />
            <span>Expires in <span className="font-semibold">{formatTime(otpExpireTimer)}</span></span>
          </motion.div>
        )}

        {(otpSent || isTwoFA) && (
          <form onSubmit={handleVerifyOtp} className="mt-4 space-y-4 sm:mt-5 md:mt-6 sm:space-y-5 md:space-y-6">
            {/* OTP Inputs - Responsive sizing */}
            <div className="flex justify-between space-x-1.5 sm:space-x-2">
              {otp.map((data, index) => (
                <motion.input
                  key={index}
                  className={`w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 text-base sm:text-lg md:text-xl text-center transition-all border rounded outline-none otp-input focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${themeStyles.input.bg
                    } ${themeStyles.input.text} ${otpExpired && !isTwoFA ? themeStyles.input.error : themeStyles.input.border
                    }`}
                  type="text"
                  name="otp"
                  maxLength="1"
                  value={data}
                  onChange={e => handleOtpChange(e.target, index)}
                  onFocus={e => e.target.select()}
                  onKeyDown={e => handleKeyDown(e, index)}
                  onPaste={handlePaste}
                  disabled={otpExpired || isLoading}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  inputMode="numeric"
                  pattern="[0-9]*"
                />
              ))}
            </div>

            {otpExpired && !isTwoFA && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`p-2 sm:p-3 text-xs sm:text-sm text-center rounded-lg ${themeStyles.alert.error}`}
              >
                OTP expired. Please request a new one.
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={(otpExpired && !isTwoFA) || isLoading || otp.join('').length !== 6}
              className={`flex items-center justify-center w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium transition-all rounded focus:outline-none focus:ring-2 focus:ring-offset-2 ${theme === 'dark' ? 'focus:ring-blue-500/30' : 'focus:ring-blue-500'
                } ${(otpExpired && !isTwoFA) || isLoading || otp.join('').length !== 6
                  ? themeStyles.button.disabled
                  : themeStyles.button.primary
                }`}
            >
              {isLoading ? (
                <>
                  <FiRefreshCw className="w-4 h-4 mr-2 sm:w-5 sm:h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                isTwoFA ? 'Verify & Login' : 'Verify Email'
              )}
            </motion.button>
          </form>
        )}

        {otpSent && !isTwoFA && (
          <div className="text-center">
            <p className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>
              Didn't receive the code?{' '}
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || isResending}
                className={`font-medium focus:outline-none focus:underline focus:ring-0 ${resendCooldown > 0 || isResending
                  ? theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                  : theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'
                  }`}
              >
                {isResending ? (
                  <>
                    <FiRefreshCw className="inline w-3 h-3 mr-1 sm:w-4 sm:h-4 animate-spin" />
                    Sending...
                  </>
                ) : resendCooldown > 0 ? (
                  `Resend in ${resendCooldown}s`
                ) : (
                  'Resend Code'
                )}
              </button>
            </p>
          </div>
        )}

        <motion.button
          whileHover={{ x: -5 }}
          onClick={() => navigate('/auth/sign-in')}
          className={`flex items-center text-xs sm:text-sm font-medium ${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
            }`}
        >
          <FiArrowLeft className="w-3 h-3 mr-1 sm:w-4 sm:h-4" />
          Back to Login
        </motion.button>
      </motion.div>

      <style>{`
        .shake {
          animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
        }
        @keyframes shake {
          10%, 90% { transform: translateX(-1px); }
          20%, 80% { transform: translateX(2px); }
          30%, 50%, 70% { transform: translateX(-4px); }
          40%, 60% { transform: translateX(4px); }
        }
        
        input[type="text"]::-webkit-outer-spin-button,
        input[type="text"]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        
        input[type="text"] {
          -moz-appearance: textfield;
        }

        /* Responsive breakpoint for extra small screens */
        @media (max-width: 380px) {
          .otp-input {
            width: 2.25rem !important;
            height: 2.25rem !important;
            font-size: 0.875rem !important;
          }
        }

        /* Touch device optimizations */
        @media (hover: none) {
          .otp-input {
            min-height: 44px;
          }
          button {
            min-height: 44px;
          }
        }

        /* Desktop hover effects */
        @media (hover: hover) {
          button:hover {
            transform: translateY(-1px);
          }
        }
      `}</style>
    </div>
  );
};

export default VerifyEmail;