import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import {
  AiOutlineArrowLeft,
  AiOutlineMail,
  AiOutlinePhone,
  AiOutlineLock,
  AiOutlineEye,
  AiOutlineEyeInvisible,
  AiOutlineLoading3Quarters,
  AiOutlineCheckCircle,
  AiOutlineCloseCircle,
  AiOutlineSecurityScan
} from 'react-icons/ai';
import { motion, AnimatePresence } from 'framer-motion';

const ResetPassword = () => {
  const { theme } = useContext(ShopContext);
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpExpireTimer, setOtpExpireTimer] = useState(120);
  const [otpExpired, setOtpExpired] = useState(false);
  const [mode, setMode] = useState("email");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    specialChar: false
  });

  const navigate = useNavigate();
  const { backendUrl } = useContext(ShopContext);

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Theme styles with responsive adjustments
  const themeStyles = {
    bg: theme === 'dark' 
      ? 'bg-gradient-to-br from-gray-900 via-black to-gray-900' 
      : 'bg-gradient-to-br from-slate-50 via-white to-slate-100',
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
        : 'bg-black hover:shadow-lg text-white',
      secondary: theme === 'dark'
        ? 'bg-gray-800 hover:bg-gray-700 text-white border-gray-700'
        : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300',
      toggle: theme === 'dark'
        ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white'
        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900',
      disabled: theme === 'dark'
        ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
    },
    alert: {
      error: theme === 'dark'
        ? 'bg-red-900/30 border-red-800 text-red-400'
        : 'bg-red-50 border-red-200 text-red-700',
      success: theme === 'dark'
        ? 'bg-green-900/30 border-green-800 text-green-400'
        : 'bg-green-50 border-green-200 text-green-700',
      warning: theme === 'dark'
        ? 'bg-orange-900/30 border-orange-800 text-orange-400'
        : 'bg-orange-50 border-orange-200 text-orange-700'
    },
    icon: {
      email: theme === 'dark' 
        ? 'bg-blue-900/30 text-blue-400' 
        : 'bg-blue-100 text-blue-600',
      phone: theme === 'dark' 
        ? 'bg-blue-900/30 text-blue-400' 
        : 'bg-blue-100 text-blue-600',
      security: theme === 'dark'
        ? 'bg-green-900/30 text-green-400'
        : 'bg-green-100 text-green-600'
    },
    strength: {
      weak: theme === 'dark' ? 'text-red-400' : 'text-red-500',
      medium: theme === 'dark' ? 'text-yellow-400' : 'text-yellow-500',
      strong: theme === 'dark' ? 'text-green-400' : 'text-green-500'
    }
  };

  const isValidBdPhone = (value) => {
    const normalized = String(value || '').trim().replace(/\s+/g, '');
    return /^(?:\+8801\d{9}|8801\d{9}|01\d{9})$/.test(normalized);
  };

  // Password strength calculator
  useEffect(() => {
    if (newPassword.length === 0) {
      setPasswordStrength('');
      setPasswordCriteria({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        specialChar: false
      });
      return;
    }

    const hasMinLength = newPassword.length >= 8;
    const hasUpperCase = /[A-Z]/.test(newPassword);
    const hasLowerCase = /[a-z]/.test(newPassword);
    const hasNumbers = /\d/.test(newPassword);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

    setPasswordCriteria({
      length: hasMinLength,
      uppercase: hasUpperCase,
      lowercase: hasLowerCase,
      number: hasNumbers,
      specialChar: hasSpecialChar
    });

    const strengthFactors = [hasMinLength, hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar].filter(Boolean).length;

    if (strengthFactors <= 2) {
      setPasswordStrength('Weak');
    } else if (strengthFactors <= 4) {
      setPasswordStrength('Medium');
    } else {
      setPasswordStrength('Strong');
    }
  }, [newPassword]);

  // Handle OTP input
  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;
    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);
    if (element.nextSibling && element.value !== '') {
      element.nextSibling.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !e.target.value && index > 0) {
      const prevInput = e.target.form[`otp-${index - 1}`];
      prevInput.focus();
    }
  };

  useEffect(() => {
    if (step === 2 && otp.join('').length === 6 && !otpExpired) {
      const form = document.querySelector('form');
      if (form) {
        setTimeout(() => {
          const submitButton = form.querySelector('button[type="submit"]');
          if (submitButton && !submitButton.disabled) {
            submitButton.click();
          }
        }, 100);
      }
    }
  }, [otp, step, otpExpired]);

  const startResendCooldown = () => {
    setResendCooldown(30);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev === 1) clearInterval(interval);
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (step !== 2) return;
    setOtpExpired(false);
    setOtpExpireTimer(120);

    const interval = setInterval(() => {
      setOtpExpireTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setOtpExpired(true);
          toast.error("OTP expired. Please resend.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if ((mode === "email" && !email) || (mode === "phone" && !phone)) {
      return toast.error(`${mode === "email" ? "Email" : "Phone number"} is required`);
    }

    if (mode === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return toast.error("Please enter a valid email address");
    }

    if (mode === "phone" && !isValidBdPhone(phone)) {
      return toast.error("Please enter a valid BD phone number (01XXXXXXXXX or +8801XXXXXXXXX)");
    }

    setLoading(true);
    try {
      const payload = {};
      if (mode === "email") payload.email = email;
      if (mode === "phone") payload.phone = phone;

      const res = await fetch(`${backendUrl}/api/user/send-reset-otp`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("OTP sent successfully");
        setStep(2);
        startResendCooldown();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to send OTP");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if ((mode === "email" && !email) || (mode === "phone" && !phone)) {
      return toast.error(`${mode === "email" ? "Email" : "Phone number"} is required`);
    }

    if (otp.join('').length !== 6) {
      return toast.error("Please enter the complete 6-digit OTP");
    }

    if (!newPassword) {
      return toast.error("New password is required");
    }

    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    if (otpExpired) {
      return toast.error("OTP has expired. Please resend.");
    }

    if (passwordStrength === 'Weak') {
      return toast.error("Please choose a stronger password");
    }

    setLoading(true);
    try {
      const payload = {
        otp: otp.join(''),
        newPassword
      };

      if (mode === "email") payload.email = email;
      if (mode === "phone") payload.phone = phone;

      const res = await fetch(`${backendUrl}/api/user/reset-password`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Password reset successfully");
        navigate('/auth/sign-in');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to reset password");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;

    setLoading(true);
    try {
      const payload = {};
      if (mode === "email") payload.email = email;
      if (mode === "phone") payload.phone = phone;

      const res = await fetch(`${backendUrl}/api/user/send-reset-otp`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("OTP resent successfully");
        startResendCooldown();
        setOtpExpired(false);
        setOtpExpireTimer(120);
        setOtp(['', '', '', '', '', '']);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  // Responsive OTP input size
  const getOtpInputSize = () => {
    if (isMobile) return 'w-10 h-12 text-base';
    return 'w-14 h-14 text-lg';
  };

  return (
    <div className={`flex items-center justify-center min-h-screen p-4 transition-colors duration-300 sm:p-6 ${themeStyles.bg}`}>
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {theme === 'dark' ? (
          <>
            <div className="absolute top-0 right-0 w-64 h-64 translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-900/10 opacity-20 sm:w-96 sm:h-96"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 -translate-x-1/2 translate-y-1/2 rounded-full bg-indigo-900/10 opacity-20 sm:w-96 sm:h-96"></div>
          </>
        ) : (
          <>
            <div className="absolute top-0 right-0 w-64 h-64 translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-50 opacity-60 sm:w-96 sm:h-96"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 -translate-x-1/2 translate-y-1/2 rounded-full bg-indigo-50 opacity-60 sm:w-96 sm:h-96"></div>
          </>
        )}
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={`relative w-full max-w-md overflow-hidden backdrop-blur-sm sm:max-w-lg ${themeStyles.container}`}
      >
        {/* Header */}
        <div className="px-4 pt-6 pb-4 sm:px-8 sm:pt-8 sm:pb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => step === 1 ? navigate('/auth/sign-in') : setStep(1)}
              className={`flex items-center text-xs font-medium transition-all duration-300 hover:underline group sm:text-sm ${
                theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-black'
              }`}
            >
              <AiOutlineArrowLeft className={`mr-1 transition-transform group-hover:-translate-x-1 sm:mr-2 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`} />
              Back to {step === 1 ? 'Login' : 'Previous'}
            </button>
            <AiOutlineSecurityScan className={`text-lg sm:text-xl ${
              theme === 'dark' ? 'text-gray-700' : 'text-gray-300'
            }`} />
          </div>
          
          <div className="text-center">
            <h2 className={`text-xl font-bold sm:text-2xl ${themeStyles.text.title}`}>
              Reset Password
            </h2>
            <p className={`mt-1 text-xs sm:mt-2 sm:text-sm ${themeStyles.text.secondary}`}>
              {step === 1
                ? `Enter your ${mode === "email" ? "email address" : "phone number"} to receive a verification code`
                : "Enter verification code and set new password"}
            </p>
          </div>
        </div>

        <div className="px-4 pb-6 sm:px-8 sm:pb-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form
                key="step1"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSendOtp}
                className="space-y-4 sm:space-y-6"
              >
                <motion.div variants={itemVariants} className="text-center">
                  <div className={`inline-flex items-center justify-center w-12 h-12 mb-3 rounded-2xl sm:w-16 sm:h-16 sm:mb-4 ${
                    mode === "email" ? themeStyles.icon.email : themeStyles.icon.phone
                  }`}>
                    {mode === "email" ? (
                      <AiOutlineMail className="text-xl sm:text-2xl" />
                    ) : (
                      <AiOutlinePhone className="text-xl sm:text-2xl" />
                    )}
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label htmlFor="identifier" className={`block mb-2 text-xs font-semibold sm:mb-3 sm:text-sm ${themeStyles.text.title}`}>
                    {mode === "email" ? "Email Address" : "Phone Number"}
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none sm:pl-4">
                      {mode === "email" ? (
                        <AiOutlineMail className={`text-sm transition-colors duration-200 group-focus-within:text-blue-500 sm:text-base ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                        }`} />
                      ) : (
                        <AiOutlinePhone className={`text-sm transition-colors duration-200 group-focus-within:text-blue-500 sm:text-base ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                        }`} />
                      )}
                    </div>
                    <input
                      type={mode === "email" ? "email" : "tel"}
                      placeholder={mode === "email" ? "Enter your email address" : "Enter your phone number"}
                      className={`w-full py-2 pl-9 pr-3 text-sm transition-all duration-300 border rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-gray-400 sm:py-2.5 sm:pl-12 sm:pr-4 sm:rounded-xl ${
                        themeStyles.input.bg
                      } ${themeStyles.input.text} ${themeStyles.input.placeholder} ${themeStyles.input.border}`}
                      value={mode === "email" ? email : phone}
                      onChange={(e) => mode === "email" ? setEmail(e.target.value) : setPhone(e.target.value)}
                      required
                    />
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="pt-1 sm:pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode(prev => prev === "email" ? "phone" : "email");
                      setEmail("");
                      setPhone("");
                    }}
                    className={`w-full py-2 text-xs border font-medium text-center transition-all duration-300 rounded-lg sm:py-2.5 sm:text-sm sm:rounded-xl ${
                      themeStyles.button.toggle
                    }`}
                  >
                    {mode === "email" ? "Use phone number instead" : "Use email instead"}
                  </button>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full font-semibold px-4 py-3 rounded-lg transition-all duration-300 flex items-center justify-center shadow-md sm:px-8 sm:py-4 sm:rounded-xl ${
                      loading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-lg transform hover:-translate-y-0.5'
                    } ${themeStyles.button.primary}`}
                  >
                    {loading ? (
                      <>
                        <AiOutlineLoading3Quarters className="mr-2 text-sm animate-spin sm:mr-3 sm:text-base" />
                        <span className="text-xs sm:text-sm">Sending Verification Code...</span>
                      </>
                    ) : (
                      <span className="text-xs sm:text-sm">Send Verification Code</span>
                    )}
                  </button>
                </motion.div>
              </motion.form>
            ) : (
              <motion.form
                key="step2"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleResetPassword}
                className="space-y-4 sm:space-y-6"
              >
                <motion.div variants={itemVariants} className="text-center">
                  <div className={`inline-flex items-center justify-center w-12 h-12 mb-3 rounded-2xl sm:w-16 sm:h-16 sm:mb-4 ${themeStyles.icon.security}`}>
                    <AiOutlineSecurityScan className="text-xl sm:text-2xl" />
                  </div>
                  <p className={`mb-1 text-xs font-medium sm:mb-2 sm:text-sm ${themeStyles.text.secondary}`}>
                    Verification code sent to {mode === "email" ? email : phone}
                  </p>

                  {!otpExpired && (
                    <p className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>
                      Expires in <span className={`font-semibold ${
                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>{formatTime(otpExpireTimer)}</span>
                    </p>
                  )}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className={`block mb-2 text-xs font-semibold sm:mb-3 sm:text-sm ${themeStyles.text.title}`}>
                    6-Digit Verification Code
                  </label>
                  <div className="flex justify-between mb-3 space-x-1 sm:space-x-3 sm:mb-4">
                    {otp.map((data, index) => (
                      <motion.input
                        key={index}
                        whileFocus={{ scale: 1.05 }}
                        type="text"
                        name={`otp-${index}`}
                        maxLength="1"
                        value={data}
                        onChange={e => handleOtpChange(e.target, index)}
                        onKeyDown={e => handleKeyDown(e, index)}
                        onFocus={e => e.target.select()}
                        className={`${getOtpInputSize()} text-center font-bold transition-all duration-300 border-2 rounded-lg focus:ring-2 ${
                          theme === 'dark' ? 'focus:ring-blue-500/30' : 'focus:ring-blue-500/20'
                        } ${
                          otpExpired || loading 
                            ? theme === 'dark'
                              ? 'border-gray-700 bg-gray-800 text-gray-500' 
                              : 'border-gray-200 bg-gray-100 text-gray-400'
                            : `${themeStyles.input.bg} ${themeStyles.input.text} ${themeStyles.input.border} hover:border-gray-400`
                        }`}
                        disabled={otpExpired || loading}
                      />
                    ))}
                  </div>

                  {otpExpired && (
                    <motion.p 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-2 text-xs text-center rounded-lg border sm:p-3 sm:text-sm ${themeStyles.alert.error}`}
                    >
                      Code expired. Please request a new one.
                    </motion.p>
                  )}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label htmlFor="newPassword" className={`block mb-2 text-xs font-semibold sm:mb-3 sm:text-sm ${themeStyles.text.title}`}>
                    New Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none sm:pl-4">
                      <AiOutlineLock className={`text-sm transition-colors duration-200 group-focus-within:text-blue-500 sm:text-base ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                      }`} />
                    </div>
                    <input
                      id="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your new password"
                      className={`w-full py-2 pl-9 pr-9 text-sm transition-all duration-300 border rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-gray-400 sm:py-2.5 sm:pl-12 sm:pr-12 sm:rounded-xl ${
                        themeStyles.input.bg
                      } ${themeStyles.input.text} ${themeStyles.input.placeholder} ${themeStyles.input.border}`}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute inset-y-0 right-0 flex items-center pr-3 transition-colors duration-300 sm:pr-4 ${
                        theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      {showPassword ? <AiOutlineEyeInvisible size={16} className="sm:text-base" /> : <AiOutlineEye size={16} className="sm:text-base" />}
                    </button>
                  </div>

                  {newPassword && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className={`p-3 mt-3 border rounded-lg sm:p-4 sm:mt-4 ${
                        theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50/50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2 sm:mb-3">
                        <span className={`text-xs font-semibold sm:text-sm ${themeStyles.text.title}`}>
                          Password Strength
                        </span>
                        <span className={`text-xs font-bold sm:text-sm ${
                          passwordStrength === 'Weak' ? themeStyles.strength.weak :
                          passwordStrength === 'Medium' ? themeStyles.strength.medium :
                          passwordStrength === 'Strong' ? themeStyles.strength.strong : 
                          theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                        }`}>
                          {passwordStrength}
                        </span>
                      </div>
                      <div className={`h-1.5 mb-3 overflow-hidden rounded-full sm:h-2 sm:mb-4 ${
                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                      }`}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ 
                            width: passwordStrength === 'Weak' ? '33%' :
                            passwordStrength === 'Medium' ? '66%' :
                            passwordStrength === 'Strong' ? '100%' : '0%'
                          }}
                          transition={{ duration: 0.5 }}
                          className={`h-full rounded-full ${
                            passwordStrength === 'Weak' ? (theme === 'dark' ? 'bg-red-500' : 'bg-red-500') :
                            passwordStrength === 'Medium' ? (theme === 'dark' ? 'bg-yellow-500' : 'bg-yellow-500') :
                            passwordStrength === 'Strong' ? (theme === 'dark' ? 'bg-green-500' : 'bg-green-500') : ''
                          }`}
                        ></motion.div>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-1 text-xs sm:gap-2 sm:text-sm">
                        <div className="flex items-center">
                          {passwordCriteria.length ? 
                            <AiOutlineCheckCircle className="mr-1.5 text-xs text-green-500 sm:mr-2 sm:text-sm" /> : 
                            <AiOutlineCloseCircle className={`mr-1.5 text-xs ${
                              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                            } sm:mr-2 sm:text-sm`} />}
                          <span className={passwordCriteria.length ? 
                            theme === 'dark' ? "text-green-400 font-medium" : "text-green-600 font-medium" : 
                            themeStyles.text.secondary
                          }>
                            At least 8 characters
                          </span>
                        </div>
                        <div className="flex items-center">
                          {passwordCriteria.uppercase ? 
                            <AiOutlineCheckCircle className="mr-1.5 text-xs text-green-500 sm:mr-2 sm:text-sm" /> : 
                            <AiOutlineCloseCircle className={`mr-1.5 text-xs ${
                              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                            } sm:mr-2 sm:text-sm`} />}
                          <span className={passwordCriteria.uppercase ? 
                            theme === 'dark' ? "text-green-400 font-medium" : "text-green-600 font-medium" : 
                            themeStyles.text.secondary
                          }>
                            Uppercase letter
                          </span>
                        </div>
                        <div className="flex items-center">
                          {passwordCriteria.lowercase ? 
                            <AiOutlineCheckCircle className="mr-1.5 text-xs text-green-500 sm:mr-2 sm:text-sm" /> : 
                            <AiOutlineCloseCircle className={`mr-1.5 text-xs ${
                              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                            } sm:mr-2 sm:text-sm`} />}
                          <span className={passwordCriteria.lowercase ? 
                            theme === 'dark' ? "text-green-400 font-medium" : "text-green-600 font-medium" : 
                            themeStyles.text.secondary
                          }>
                            Lowercase letter
                          </span>
                        </div>
                        <div className="flex items-center">
                          {passwordCriteria.number ? 
                            <AiOutlineCheckCircle className="mr-1.5 text-xs text-green-500 sm:mr-2 sm:text-sm" /> : 
                            <AiOutlineCloseCircle className={`mr-1.5 text-xs ${
                              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                            } sm:mr-2 sm:text-sm`} />}
                          <span className={passwordCriteria.number ? 
                            theme === 'dark' ? "text-green-400 font-medium" : "text-green-600 font-medium" : 
                            themeStyles.text.secondary
                          }>
                            Number
                          </span>
                        </div>
                        <div className="flex items-center">
                          {passwordCriteria.specialChar ? 
                            <AiOutlineCheckCircle className="mr-1.5 text-xs text-green-500 sm:mr-2 sm:text-sm" /> : 
                            <AiOutlineCloseCircle className={`mr-1.5 text-xs ${
                              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                            } sm:mr-2 sm:text-sm`} />}
                          <span className={passwordCriteria.specialChar ? 
                            theme === 'dark' ? "text-green-400 font-medium" : "text-green-600 font-medium" : 
                            themeStyles.text.secondary
                          }>
                            Special character
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label htmlFor="confirmPassword" className={`block mb-2 text-xs font-semibold sm:mb-3 sm:text-sm ${themeStyles.text.title}`}>
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none sm:pl-4">
                      <AiOutlineLock className={`text-sm transition-colors duration-200 group-focus-within:text-blue-500 sm:text-base ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                      }`} />
                    </div>
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm your new password"
                      className={`w-full py-2 pl-9 pr-9 text-sm transition-all duration-300 border rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-gray-400 sm:py-2.5 sm:pl-12 sm:pr-12 sm:rounded-xl ${
                        themeStyles.input.bg
                      } ${themeStyles.input.text} ${themeStyles.input.placeholder} ${themeStyles.input.border}`}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className={`absolute inset-y-0 right-0 flex items-center pr-3 transition-colors duration-300 sm:pr-4 ${
                        theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      {showConfirmPassword ? <AiOutlineEyeInvisible size={16} className="sm:text-base" /> : <AiOutlineEye size={16} className="sm:text-base" />}
                    </button>
                  </div>

                  {confirmPassword && newPassword !== confirmPassword && (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-1 text-xs font-medium text-red-600 sm:mt-2 sm:text-sm"
                    >
                      Passwords do not match
                    </motion.p>
                  )}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <button
                    type="submit"
                    disabled={loading || otpExpired || newPassword !== confirmPassword || passwordStrength === 'Weak'}
                    className={`w-full font-semibold px-4 py-2.5 rounded-lg transition-all duration-300 flex items-center justify-center shadow-md sm:px-8 sm:py-3 sm:rounded-xl ${
                      loading || otpExpired || newPassword !== confirmPassword || passwordStrength === 'Weak' 
                        ? themeStyles.button.disabled
                        : 'hover:shadow-lg transform hover:-translate-y-0.5'
                    } ${themeStyles.button.primary}`}
                  >
                    {loading ? (
                      <>
                        <AiOutlineLoading3Quarters className="mr-2 text-sm animate-spin sm:mr-3 sm:text-base" />
                        <span className="text-xs sm:text-sm">Resetting Password...</span>
                      </>
                    ) : (
                      <span className="text-xs sm:text-sm">Reset Password</span>
                    )}
                  </button>
                </motion.div>

                <motion.div variants={itemVariants} className="text-center">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resendCooldown > 0}
                    className={`text-xs font-medium transition-colors duration-300 sm:text-sm ${
                      resendCooldown > 0 
                        ? theme === 'dark' ? 'text-gray-600 cursor-not-allowed' : 'text-gray-400 cursor-not-allowed'
                        : theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'
                    }`}
                  >
                    {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend verification code'}
                  </button>
                </motion.div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default ResetPassword;