import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  AiFillEye,
  AiFillEyeInvisible,
  AiOutlineLoading3Quarters,
  AiOutlineMail,
  AiOutlineLock,
  AiOutlineUser,
  AiOutlineCalendar,
  AiOutlineGift,
  AiOutlineExclamationCircle,
  AiOutlineArrowRight,
  AiOutlineArrowLeft,
  AiOutlineClose
} from 'react-icons/ai';
import { FcGoogle } from 'react-icons/fc';
import { FaBirthdayCake, FaFacebook, FaShieldAlt } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import PrivacyPolicyModal from '../components/PrivacyPolicyModal';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const Login = () => {
  const { theme } = useContext(ShopContext); // Get theme from context
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [currentState, setCurrentState] = useState('Login');
  const { backendUrl, fetchUserProfile, user, setToken, setUser, refreshingToken } = useContext(ShopContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [identifierError, setIdentifierError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [consentError, setConsentError] = useState('');
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [shake, setShake] = useState(false);
  const [formError, setFormError] = useState('');
  const [pendingRedirect, setPendingRedirect] = useState(null);
  const [isHovered, setIsHovered] = useState(false);

  // Theme-specific styles
  const themeStyles = {
    bg: theme === 'dark' ? 'bg-black' : 'bg-gradient-to-br from-slate-50 via-white to-slate-100',
    container: theme === 'dark' ? 'bg-gray-900/50' : 'bg-white',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
      title: theme === 'dark' ? 'text-white' : 'text-gray-900',
      accent: theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
    },
    border: theme === 'dark' ? 'border-gray-700' : 'border-gray-200',
    input: {
      bg: theme === 'dark' ? 'bg-gray-800' : 'bg-white',
      border: theme === 'dark' ? 'border-gray-700' : 'border-gray-300',
      focus: theme === 'dark' ? 'border-blue-500 focus:ring-blue-500/30' : 'border-blue-500 focus:ring-blue-500/20',
      error: theme === 'dark' ? 'border-red-500 focus:ring-red-500/30' : 'border-red-300',
      placeholder: theme === 'dark' ? 'placeholder-gray-500' : 'placeholder-gray-500',
      text: theme === 'dark' ? 'text-white' : 'text-gray-900'
    },
    button: {
      primary: theme === 'dark'
        ? 'bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white'
        : 'bg-black hover:shadow-lg text-white',
      secondary: theme === 'dark'
        ? 'bg-gray-800 hover:bg-gray-700 text-white border-gray-700'
        : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300'
    },
    card: theme === 'dark'
      ? ''
      : '',
    tab: {
      active: theme === 'dark'
        ? 'bg-black text-white border-gray-700'
        : 'bg-white text-gray-900 border-gray-200',
      inactive: theme === 'dark'
        ? 'text-gray-400 hover:text-gray-300'
        : 'text-gray-600 hover:text-gray-800'
    },
    alert: {
      error: theme === 'dark'
        ? 'bg-red-900/30 border-red-800 text-red-400'
        : 'bg-red-50 border-red-200 text-red-700',
      warning: theme === 'dark'
        ? 'bg-orange-900/30 border-orange-800 text-orange-400'
        : 'bg-orange-50 border-orange-200 text-orange-700',
      info: theme === 'dark'
        ? 'bg-blue-900/30 border-blue-800 text-blue-400'
        : 'bg-blue-50 border-blue-200 text-blue-700'
    }
  };

  // Validation functions
  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const validatePhone = (value) => {
    const digits = String(value || '').replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  };

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const socialToken = params.get('socialToken');
    const socialError = params.get('socialError');
    const provider = params.get('provider');

    if (socialError) {
      toast.error(`Social login failed (${socialError.replaceAll('_', ' ')})`);
      navigate('/auth/sign-in', { replace: true });
      return;
    }

    if (!socialToken) return;

    const finalizeSocialLogin = async () => {
      try {
        setLoading(true);
        localStorage.setItem('token', socialToken);
        setToken(socialToken);
        await fetchUserProfile();
        toast.success(`${provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : 'Social'} login successful!`);
        navigate('/', { replace: true });
      } catch (error) {
        toast.error('Social login succeeded but profile loading failed. Please sign in again.');
        localStorage.removeItem('token');
        navigate('/auth/sign-in', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    finalizeSocialLogin();
  }, [location.search, navigate, setToken, fetchUserProfile]);


  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    const aff = params.get('aff');

    if (ref) {
      setReferralCode(ref.toUpperCase());
      setCurrentState('Sign Up');
    }

    if (aff) {
      axios.get(`${backendUrl}/api/affiliate/track/${encodeURIComponent(aff)}`)
        .then((response) => {
          if (response?.data?.referralCode) {
            setReferralCode(String(response.data.referralCode).toUpperCase());
            setCurrentState('Sign Up');
          }
        })
        .catch(() => { });
    }
  }, [location.search, backendUrl]);

  // Handle pending redirects immediately when set
  useEffect(() => {
    if (pendingRedirect) {

      navigate(pendingRedirect, { replace: true });
    }
  }, [pendingRedirect, navigate]);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const clearErrors = () => {
    setIdentifierError('');
    setPasswordError('');
    setNameError('');
    setEmailError('');
    setPhoneError('');
    setConsentError('');
    setFormError('');
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (loading || refreshingToken) return;

    // Clear previous errors
    clearErrors();

    const trimmedValue = identifier.trim();
    const isEmail = validateEmail(trimmedValue);
    const isPhone = validatePhone(trimmedValue);

    // Validation for Login
    if (currentState === 'Login') {
      if (!isEmail && !isPhone) {
        setIdentifierError('Enter a valid email or phone number');
        triggerShake();
        return;
      }

      if (password.length < 6) {
        setPasswordError('Password must be at least 6 characters');
        triggerShake();
        return;
      }
    } else { // Validation for Sign Up
      if (name.trim() === '') {
        setNameError('Name is required');
        triggerShake();
        return;
      }

      if (!validateEmail(email)) {
        setEmailError('Enter a valid email address');
        triggerShake();
        return;
      }

      if (!validatePhone(phone)) {
        setPhoneError('Enter a valid phone number');
        triggerShake();
        return;
      }

      if (password.length < 6) {
        setPasswordError('Password must be at least 6 characters');
        triggerShake();
        return;
      }

      if (!privacyAccepted) {
        setConsentError('Privacy acceptance is required');
        triggerShake();
        return;
      }
    }

    try {
      setLoading(true);
      const endpoint = currentState === 'Sign Up' ? 'register' : 'login';

      let data = {};

      if (currentState === 'Sign Up') {
        data = {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone ? `+${phone}` : '',
          password: password,
        };

        // Only add optional fields if they have values
        if (referralCode.trim()) data.referralCode = referralCode.trim();
        if (dateOfBirth) data.dateOfBirth = dateOfBirth;
        if (marketingConsent) data.marketingConsent = marketingConsent;
        if (privacyAccepted) data.privacyAccepted = privacyAccepted;
      } else {
        data = {
          password: password,
        };

        // Add identifier based on input type (email or phone)
        if (isEmail) {
          data.email = trimmedValue.toLowerCase();
        } else {
          data.phone = `+${trimmedValue.replace(/\D/g, '')}`;
        }
      }

      const response = await axios.post(`${backendUrl}/api/user/${endpoint}`, data, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });


      const responseData = response.data;

      // Handle 2FA (if required)
      if (responseData.twoFactorRequired === true && responseData.token) {

        // Store the temporary token separately to avoid full auth before verification.
        // Clear any previous full-session token so the 2FA screen cannot briefly
        // show or fetch data for another account while this challenge is pending.
        localStorage.removeItem("token");
        localStorage.setItem("twofa_token", responseData.token);
        setToken(null);
        setUser(null);
        toast.info('Enter the 6-digit code sent to your email');
        navigate('/auth/verify-email?twofa=1', { replace: true });
        return;
      }

      // Check for unverified email
      const isEmailUnverified =
        responseData.emailVerified === false ||
        responseData.user?.emailVerified === false ||
        responseData.isAccountVerified === false ||
        responseData.user?.isAccountVerified === false;

      if (isEmailUnverified) {

        const emailToVerify = responseData.user?.email || responseData.email || email;
        if (emailToVerify) {
          localStorage.setItem("token", responseData.token);
          toast.info('Please verify your email to continue');
          setPendingRedirect(`/auth/verify-email?email=${emailToVerify}&token=${responseData.token}`);
          return;
        }
      }

      // Handle successful authentication
      if (responseData.token) {
        localStorage.setItem("token", responseData.token)
        setToken(responseData.token);

        // Ensure token is set before making any authenticated requests
        await new Promise(resolve => setTimeout(resolve, 50));

        const storedToken = localStorage.getItem('token');
        if (!storedToken) {
          throw new Error('Failed to store authentication token');
        }

        await fetchUserProfile();
        toast.success(currentState === 'Login' ? 'Login successful!' : 'Account created successfully!');

        setPendingRedirect('/');
      }
      else {
        throw new Error('No authentication token received');
      }

    } catch (error) {
      console.error('❌ Authentication error:', error);

      // Detailed error handling
      if (error.response) {
        const errorData = error.response.data;
        console.error('📊 Error response:', errorData);

        const isEmailUnverifiedInError = (
          errorData.emailVerified === false ||
          errorData.user?.emailVerified === false ||
          errorData.isAccountVerified === false ||
          errorData.user?.isAccountVerified === false ||
          errorData.isVerified === false ||
          errorData.code === 'EMAIL_NOT_VERIFIED' ||
          errorData.error === 'EMAIL_NOT_VERIFIED'
        );



        if (isEmailUnverifiedInError) {
          const emailToVerify = errorData.user?.email || errorData.email || email;


          if (emailToVerify) {
            setToken(errorData.token);
            localStorage.setItem("token", errorData.token);
            toast.info('Please verify your email to continue');
            setPendingRedirect(`/auth/verify-email?email=${emailToVerify}&token=${errorData.token}`);
            return;
          }
        }

        if (errorData.message && !isEmailUnverifiedInError) {
          setFormError(errorData.message);
        } else {
          setFormError('An error occurred. Please try again.');
        }
      } else if (error.code === 'ECONNABORTED') {
        setFormError('Request timeout. Please check your connection and try again.');
      } else if (error.request) {
        setFormError('Cannot connect to server. Please check your internet connection.');
      } else {
        setFormError('An unexpected error occurred. Please try again.');
      }

      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate('/');
  };

  const handleSocialLogin = (provider) => {
    if (loading || refreshingToken) return;

    const normalizedProvider = String(provider || '').toLowerCase();
    if (!['google', 'facebook'].includes(normalizedProvider)) {
      toast.error('Unsupported social login provider');
      return;
    }

    window.location.href = `${backendUrl}/api/user/auth/${normalizedProvider}`;
  };

  return (
    <div
      className={`relative flex items-start justify-center min-h-screen p-4 overflow-y-auto transition-colors duration-300 sm:p-6 md:fixed md:inset-0 md:z-50 md:min-h-0 md:items-center md:bg-black/60 md:backdrop-blur-sm ${themeStyles.bg}`}
      style={theme !== 'dark'
        ? {
          backgroundImage: 'linear-gradient(rgba(248, 250, 252, 0.9), rgba(248, 250, 252, 0.9)), url("/image/loginbg.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }
        : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-dialog-title"
    >
      {/* Background decorative elements - Dark mode adjusted */}
      <div className="absolute inset-0 overflow-hidden">
        {theme === 'dark' ? (
          <>
            <div className="absolute top-0 right-0 w-1/3 translate-x-1/2 -translate-y-1/2 rounded-full h-1/3 bg-blue-900/10 opacity-20"></div>
            <div className="absolute bottom-0 left-0 w-1/3 -translate-x-1/2 translate-y-1/2 rounded-full h-1/3 bg-indigo-900/10 opacity-20"></div>
            <div className="absolute w-64 h-64 transform -translate-x-1/2 -translate-y-1/2 rounded-full top-1/2 left-1/2 bg-purple-900/10 opacity-10"></div>
          </>
        ) : (
          <>
            <div className="absolute top-0 right-0 w-1/3 translate-x-1/2 -translate-y-1/2 rounded-full h-1/3 bg-blue-50 opacity-60"></div>
            <div className="absolute bottom-0 left-0 w-1/3 -translate-x-1/2 rounded-full translatey-1/2 h-1/3 bg-indigo-50 opacity-60"></div>
            <div className="absolute w-64 h-64 transform -translate-x-1/2 -translate-y-1/2 rounded-full top-1/2 left-1/2 bg-purple-50 opacity-40"></div>
          </>
        )}
      </div>

      <div className={`relative w-full max-w-3xl my-4 transition-all duration-500 md:my-0 ${shake ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
        <button
          type="button"
          onClick={handleCloseModal}
          className={`absolute right-4 top-4 z-10 hidden rounded-full p-2 transition-colors duration-200 md:inline-flex ${theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white' : 'bg-white text-gray-500 shadow hover:bg-gray-100 hover:text-gray-900'}`}
          aria-label="Close login modal"
        >
          <AiOutlineClose size={20} />
        </button>

        <div className={`flex max-h-none overflow-hidden rounded-2xl shadow-2xl backdrop-blur-sm md:max-h-[90vh] md:overflow-y-auto ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'} ${themeStyles.card} ${themeStyles.border}`}>
          {/* Form Section */}
          <div className="flex-1 p-6 lg:p-8">
            <div className="max-w-md mx-auto">
              {/* Header */}
              <div className="mb-10 text-center">

                <div className="flex justify-center mb-4">
                  <img
                    src="/image/Oikkora.png"
                    alt="Oikkora Global"
                    className="object-contain w-auto h-16"
                  />
                </div>
                <h2 id="auth-dialog-title" className={`mb-2 text-2xl font-bold ${themeStyles.text.title}`}>
                  {currentState === 'Login' ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className={themeStyles.text.secondary}>
                  {currentState === 'Login'
                    ? 'Sign in to access your dashboard'
                    : 'Join our global community today'
                  }
                </p>
              </div>

              {/* Modern Tab Navigation */}
              <div className={`flex p-1 mb-8 rounded ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-100 border-gray-200'} border`}>
                <button
                  onClick={() => {
                    setCurrentState('Login');
                    clearErrors();
                  }}
                  className={`flex-1 py-3 text-sm font-semibold transition-all duration-300 rounded ${currentState === 'Login'
                    ? themeStyles.tab.active + ' shadow-sm'
                    : themeStyles.tab.inactive
                    }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setCurrentState('Sign Up');
                    clearErrors();
                  }}
                  className={`flex-1 py-3 text-sm font-semibold transition-all duration-300 rounded ${currentState === 'Sign Up'
                    ? themeStyles.tab.active + ' shadow-sm'
                    : themeStyles.tab.inactive
                    }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Error Alert */}
              {formError && (
                <div className={`flex items-center p-4 mb-6 rounded-xl border ${themeStyles.alert.error}`}>
                  <AiOutlineExclamationCircle className={`flex-shrink-0 mr-3 ${theme === 'dark' ? 'text-red-400' : 'text-red-500'}`} />
                  <span className="font-medium">{formError}</span>
                </div>
              )}

              <form onSubmit={onSubmitHandler} className="space-y-5">
                {currentState === 'Sign Up' && (
                  <>
                    {/* Name Input */}
                    <div className="relative group">
                      <AiOutlineUser className={`absolute transition-colors duration-200 transform -translate-y-1/2 left-4 top-1/2 group-focus-within:text-blue-500 ${themeStyles.text.secondary}`} />
                      <input
                        onChange={(e) => setName(e.target.value)}
                        value={name}
                        type="text"
                        autoComplete="name"
                        aria-invalid={!!nameError}
                        className={`w-full py-2 pl-12 pr-4 transition-all duration-200 border rounded focus:ring-2 text-gray-900 placeholder-gray-500 ${themeStyles.input.bg
                          }  ${themeStyles.input.text} ${nameError ? themeStyles.input.error : `${themeStyles.input.border} hover:border-gray-400 focus:${themeStyles.input.focus}`}`}
                        placeholder="Full Name"
                      />
                      {nameError && <p className="mt-2 text-sm font-medium text-red-600">{nameError}</p>}
                    </div>

                    {/* Email Input */}
                    <div className="relative group">
                      <AiOutlineMail className={`absolute transition-colors duration-200 transform -translate-y-1/2 left-4 top-1/2 group-focus-within:text-blue-500 ${themeStyles.text.secondary}`} />
                      <input
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                        type="email"
                        autoComplete="email"
                        aria-invalid={!!emailError}
                        className={`w-full py-2 pl-12 pr-4 transition-all duration-200 border rounded focus:ring-2 text-gray-900 placeholder-gray-500 ${themeStyles.input.bg
                          }  ${themeStyles.input.text}  ${emailError ? themeStyles.input.error : `${themeStyles.input.border} hover:border-gray-400 focus:${themeStyles.input.focus}`}`}
                        placeholder="Email Address"
                      />
                      {emailError && <p className="mt-2 text-sm font-medium text-red-600">{emailError}</p>}
                    </div>
                  </>
                )}

                {currentState === 'Login' && (
                  <div className="relative group">
                    <AiOutlineMail className={`absolute transition-colors duration-200 transform -translate-y-1/2 left-4 top-1/2 group-focus-within:text-blue-500 ${themeStyles.text.secondary}`} />
                    <input
                      onChange={(e) => setIdentifier(e.target.value)}
                      value={identifier}
                      type="text"
                      autoComplete="email"
                      aria-invalid={!!identifierError}
                      className={`w-full py-2 pl-12 pr-4 transition-all duration-200 border rounded focus:ring-2 text-gray-900 placeholder-gray-500 ${themeStyles.input.bg
                        }  ${themeStyles.input.text}  ${identifierError ? themeStyles.input.error : `${themeStyles.input.border} hover:border-gray-400 focus:${themeStyles.input.focus}`}`}
                      placeholder="Email or Phone"
                    />
                    {identifierError && <p className="mt-2 text-sm font-medium text-red-600">{identifierError}</p>}
                  </div>
                )}

                {currentState === 'Sign Up' && (
                  <div className="relative group">
                    <PhoneInput
                      country={'us'}
                      value={phone}
                      onChange={setPhone}
                      enableSearch
                      placeholder="Enter phone number"
                      inputProps={{
                        name: 'phone',
                        autoComplete: 'tel',
                        required: true,
                      }}
                      inputClass={`!w-full !py-3.5 !pl-12 !pr-4 !border !rounded !focus:ring-2 !focus:border-blue-500 ${theme === 'dark'
                        ? '!bg-gray-800 !text-white placeholder:!text-gray-400'
                        : '!bg-white !text-gray-900 placeholder:!text-gray-500'
                        } ${phoneError
                          ? '!border-red-500'
                          : `${theme === 'dark' ? '!border-gray-700' : '!border-gray-300'} hover:!border-gray-400 focus:!${themeStyles.input.focus}`
                        }`}
                      buttonClass={`!bg-transparent !border-none !left-3 !top-1/2 !transform !-translate-y-1/2 ${theme === 'dark' ? '!text-gray-400' : ''
                        }`}
                      dropdownClass={`!border !rounded-xl !shadow-lg ${theme === 'dark'
                        ? '!bg-gray-800 !border-gray-700 !text-white'
                        : '!bg-white !border-gray-200 !text-gray-900'
                        }`}
                      searchClass={`!border ${theme === 'dark'
                        ? '!bg-gray-700 !border-gray-600 !text-white'
                        : '!bg-white !border-gray-200 !text-gray-900'
                        }`}
                      dropdownStyle={theme === 'dark' ? { backgroundColor: '#1f2937' } : {}}
                      searchStyle={theme === 'dark' ? { backgroundColor: '#374151' } : {}}
                    />
                    {phoneError && <p className="mt-2 text-sm font-medium text-red-600">{phoneError}</p>}
                  </div>
                )}

                {/* Password Input */}
                <div className="relative group">
                  <AiOutlineLock className={`absolute transition-colors duration-200 transform -translate-y-1/2 left-4 top-1/2 group-focus-within:text-blue-500 ${themeStyles.text.secondary}`} />
                  <input
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={currentState === 'Login' ? 'current-password' : 'new-password'}
                    aria-invalid={!!passwordError}
                    className={`w-full py-2 pl-12 pr-12 transition-all duration-200 border rounded focus:ring-2 text-gray-900 placeholder-gray-500 ${themeStyles.input.bg
                      } ${themeStyles.input.text} ${passwordError ? themeStyles.input.error : `${themeStyles.input.border} hover:border-gray-400 focus:${themeStyles.input.focus}`}`}
                    placeholder="Password"
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute transition-colors duration-200 transform -translate-y-1/2 right-4 top-1/2 hover:text-gray-600 ${themeStyles.text.secondary
                      }`}
                  >
                    {showPassword ? <AiFillEyeInvisible size={20} /> : <AiFillEye size={20} />}
                  </button>
                  {passwordError && <p className="mt-2 text-sm font-medium text-red-600">{passwordError}</p>}
                </div>

                {currentState === 'Sign Up' && (
                  <>
                    {/* Date of Birth */}
                    <div className="relative group">
                      <FaBirthdayCake className={`absolute transition-colors duration-200 transform -translate-y-1/2 left-4 top-1/2 group-focus-within:text-blue-500 ${themeStyles.text.secondary}`} />
                      <input
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        value={dateOfBirth}
                        type="date"
                        className={`w-full py-2 pl-12 pr-4 transition-all duration-200 border rounded focus:ring-2 focus:border-blue-500 ${themeStyles.input.bg
                          } ${themeStyles.input.text} ${themeStyles.input.border} hover:border-gray-400 focus:${themeStyles.input.focus} text-gray-900`}
                      />
                    </div>

                    {/* Referral Code */}
                    <div className="relative group">
                      <AiOutlineGift className={`absolute transition-colors duration-200 transform -translate-y-1/2 left-4 top-1/2 group-focus-within:text-blue-500 ${themeStyles.text.secondary}`} />
                      <input
                        onChange={(e) => setReferralCode(e.target.value)}
                        value={referralCode}
                        type="text"
                        className={`w-full py-2 pl-12 pr-4 transition-all duration-200 border rounded focus:ring-2 focus:border-blue-500 placeholder-gray-500 ${themeStyles.input.bg
                          } ${themeStyles.input.text} ${themeStyles.input.border} hover:border-gray-400 focus:${themeStyles.input.focus} text-gray-900`}
                        placeholder="Referral Code (optional)"
                      />
                    </div>

                    {/* Consent Checkboxes */}
                    <div className="pt-2 space-y-4">
                      <label className={`flex items-start gap-3 text-sm ${themeStyles.text.secondary}`}>
                        <input
                          type="checkbox"
                          checked={marketingConsent}
                          onChange={(e) => setMarketingConsent(e.target.checked)}
                          className={`mt-0.5 rounded focus:ring-blue-500 text-blue-600 ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'border-gray-300'
                            }`}
                        />
                        <span>I want to receive personalized commercial communications from Oikkoraglobal by email.</span>
                      </label>
                      <label className={`flex items-start gap-3 text-sm ${themeStyles.text.secondary}`}>
                        <input
                          type="checkbox"
                          checked={privacyAccepted}
                          onChange={(e) => setPrivacyAccepted(e.target.checked)}
                          className={`mt-0.5 rounded focus:ring-blue-500 text-blue-600 ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'border-gray-300'
                            }`}
                        />
                        <span>
                          I have read and understand the{' '}
                          <button
                            type="button"
                            onClick={() => setShowPrivacy(true)}
                            className="font-medium text-blue-500 transition-colors duration-200 cursor-pointer hover:text-blue-400"
                          >
                            Privacy and Cookies Policy
                          </button>
                          .
                        </span>
                      </label>
                      {consentError && <p className="mt-1 text-sm font-medium text-red-600">{consentError}</p>}
                    </div>
                  </>
                )}

                {currentState === 'Login' && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => navigate('/auth/reset-password')}
                      className="text-sm font-medium text-blue-500 transition-colors duration-200 cursor-pointer hover:text-blue-400"
                    >
                      Forgot your password?
                    </button>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || refreshingToken}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  className={`w-full font-semibold py-2.5 px-6 rounded transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-lg transform hover:-translate-y-0.5 ${loading || refreshingToken ? 'opacity-70 cursor-not-allowed' : ''
                    } ${themeStyles.button.primary}`}
                >
                  {loading || refreshingToken ? (
                    <>
                      <AiOutlineLoading3Quarters className="mr-3 animate-spin" />
                      {currentState === 'Login' ? 'Signing In...' : 'Creating Account...'}
                    </>
                  ) : (
                    <>
                      {currentState === 'Login' ? 'Sign In' : 'Create Account'}
                      <AiOutlineArrowRight className={`ml-2 transition-transform duration-300 ${isHovered ? 'translate-x-1' : ''}`} />
                    </>
                  )}
                </button>
              </form>

              {/* Social Login Section */}
              <div className="mt-8">
                <div className="relative flex items-center my-6">
                  <div className={`flex-grow border-t ${themeStyles.border}`}></div>
                  <span className={`flex-shrink mx-4 text-sm font-medium ${themeStyles.text.secondary}`}>or continue with</span>
                  <div className={`flex-grow border-t ${themeStyles.border}`}></div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Google')}
                    className={`flex-1 flex items-center justify-center gap-3 py-3.5 px-4 border rounded hover:bg-gray-50 transition-all duration-200 group hover:border-gray-400 ${theme === 'dark'
                      ? 'bg-gray-800 border-gray-700 hover:bg-gray-700'
                      : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    <FcGoogle className="text-xl transition-transform duration-200 group-hover:scale-110" />
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>Google</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Facebook')}
                    className={`flex-1 flex items-center justify-center gap-3 py-3.5 px-4 border rounded hover:bg-gray-50 transition-all duration-200 group hover:border-gray-400 ${theme === 'dark'
                      ? 'bg-gray-800 border-gray-700 hover:bg-gray-700'
                      : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    <FaFacebook className="text-xl text-blue-600 transition-transform duration-200 group-hover:scale-110" />
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>Facebook</span>
                  </button>
                </div>
              </div>

              {/* Switch Auth State */}
              <div className="mt-8 text-center">
                <p className={`text-sm ${themeStyles.text.secondary}`}>
                  {currentState === 'Login' ? "Don't have an account? " : "Already have an account? "}
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentState(currentState === 'Login' ? 'Sign Up' : 'Login');
                      clearErrors();
                    }}
                    className="font-semibold text-blue-500 transition-colors duration-200 cursor-pointer hover:text-blue-400"
                  >
                    {currentState === 'Login' ? 'Sign up now' : 'Sign in'}
                  </button>
                </p>
              </div>

              {/* Security Notice */}
              <div className={`p-4 mt-6 rounded border ${theme === 'dark'
                ? 'bg-orange-900/20 border-orange-800/50 text-orange-400'
                : 'bg-orange-50 border-orange-200 text-orange-700'
                }`}>
                <p className="text-xs font-medium text-center">
                  ⚠️ Unusual activity may be banned permanently
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Terms Footer */}
        <div className="mt-6 text-center">
          <p className={`text-xs ${themeStyles.text.secondary}`}>
            By continuing, you agree to our{' '}
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="font-medium text-blue-500 hover:text-blue-400"
            >
              Terms of Service
            </button>
            {' '}and{' '}
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="font-medium text-blue-500 hover:text-blue-400"
            >
              Privacy Policy
            </button>
            . © {new Date().getFullYear()} Oikkoraglobal. All rights reserved.
          </p>
        </div>

        {showPrivacy && <PrivacyPolicyModal onClose={() => setShowPrivacy(false)} />}
      </div>

      <style>
        {`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
          }
          .animate-shake {
            animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
          }
        `}
      </style>
    </div>
  );
};

export default Login;