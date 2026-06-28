import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Loader2, Trash2, X, Eye, EyeOff, Key, AlertTriangle, Shield, MailCheck } from 'lucide-react';
import { toast } from 'react-toastify';

const ConfirmDeleteModal = ({
  onConfirm,
  onSendVerification,
  onVerifyCode,
  children,
  title = 'Account',
  requirePassword = true,
  variant = 'danger' // 'danger' | 'warning'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [deletionReason, setDeletionReason] = useState('');
  const [feedback, setFeedback] = useState('');
  const inputRef = useRef(null);
  const passwordRef = useRef(null);

  const reasons = useMemo(() => ([
    'I found a better alternative',
    'Privacy concerns',
    'Too expensive',
    "I don't use it enough",
    'Technical issues',
    'Customer service issues',
    'Other'
  ]), []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || resendSeconds <= 0) return;
    
    const timer = setInterval(() => {
      setResendSeconds((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, resendSeconds]);

  const resetState = () => {
    setPassword('');
    setVerificationCode('');
    setDeletionReason('');
    setFeedback('');
    setIsEmailVerified(false);
    setResendSeconds(0);
    setSendingCode(false);
    setVerifyingCode(false);
  };

  const handleOpen = () => {
    resetState();
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setLoading(false);
    setShowPassword(false);
  };

  const validateReason = () => {
    if (!deletionReason) {
      toast.error('Please select a reason to continue');
      return false;
    }
    if (deletionReason === 'Other' && !feedback.trim()) {
      toast.error('Please specify your reason');
      return false;
    }
    return true;
  };

  const handleSendCode = async () => {
    if (!onSendVerification) return;

    try {
      setSendingCode(true);
      const response = await onSendVerification();
      if (!response?.success) {
        toast.error(response?.message || 'Failed to send verification code');
        return;
      }
      setIsEmailVerified(false);
      setVerificationCode('');
      setResendSeconds(response?.retryAfterSeconds || 60);
      toast.success(response?.message || 'Verification code sent to your email');
    } catch (error) {
      toast.error(error?.message || 'Failed to send verification code');
    } finally {
      setSendingCode(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!onVerifyCode) return;

    if (verificationCode.trim().length !== 6) {
      toast.error('Enter the 6-digit verification code');
      return;
    }

    try {
      setVerifyingCode(true);
      const response = await onVerifyCode(verificationCode.trim());
      if (!response?.success) {
        toast.error(response?.message || 'Verification failed');
        return;
      }
      setIsEmailVerified(true);
      toast.success(response?.message || 'Email verified successfully');
    } catch (error) {
      toast.error(error?.message || 'Verification failed');
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleDelete = async () => {
    if (!validateReason()) return;

    if (!isEmailVerified) {
      toast.error('Please verify your email before deleting your account');
      return;
    }

    if (requirePassword && !password) {
      toast.error('Password is required to confirm deletion');
      passwordRef.current?.focus();
      return;
    }

    try {
      setLoading(true);
      await onConfirm({
        password,
        deletionReason,
        feedback,
        verificationCode,
      });
      toast.success(`${title} deleted successfully`);
      handleClose();
    } catch (error) {
      toast.error(error.message || `Failed to delete ${title.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && password && !loading && isEmailVerified) {
      handleDelete();
    }
  };

  const colors = variant === 'danger'
    ? { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-600', button: 'from-red-500 to-red-600' }
    : { bg: 'bg-amber-50', border: 'border-amber-100', text: 'text-amber-600', button: 'from-amber-500 to-amber-600' };

  return (
    <>
      <span onClick={handleOpen} className="cursor-pointer">{children}</span>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 duration-200 bg-black/20 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto duration-200 bg-white shadow-xl rounded-2xl animate-in zoom-in-95">
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Delete {title}</h2>
              <button
                onClick={handleClose}
                className="p-1 text-gray-400 transition-colors rounded-lg hover:bg-gray-100 hover:text-gray-600"
                disabled={loading || sendingCode || verifyingCode}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              {/* Warning Box */}
              <div className={`p-4 rounded-xl ${colors.bg} border ${colors.border}`}>
                <div className="flex gap-3">
                  <AlertTriangle className={`w-5 h-5 ${colors.text} flex-shrink-0 mt-0.5`} />
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-900">This action is permanent</p>
                    <ul className="space-y-1 text-sm text-gray-600 list-disc list-inside">
                      <li>All your data will be permanently deleted</li>
                      <li>You won't be able to recover this account</li>
                      <li>Associated content will be removed</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Reason Selection */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Why are you leaving?
                </label>
                <select
                  value={deletionReason}
                  onChange={(e) => setDeletionReason(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm text-gray-900 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                >
                  <option value="">Select a reason</option>
                  {reasons.map((reason) => (
                    <option key={reason} value={reason}>{reason}</option>
                  ))}
                </select>
              </div>

              {/* Feedback for Other */}
              {deletionReason === 'Other' && (
                <div className="duration-200 animate-in slide-in-from-top-2">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Tell us more
                  </label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 text-sm text-gray-900 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors resize-none"
                    placeholder="How can we improve? (Optional)"
                  />
                </div>
              )}

              {/* Email Verification */}
              {onSendVerification && onVerifyCode && (
                <div className="pt-2">
                  <label className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-700">
                    <MailCheck className="w-4 h-4 text-gray-400" />
                    Verify with email code
                  </label>
                  <div className="flex gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      value={verificationCode}
                      onChange={(e) => {
                        setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        if (isEmailVerified) setIsEmailVerified(false);
                      }}
                      className="flex-1 px-4 py-2.5 text-sm text-gray-900 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                      placeholder="Enter 6-digit code"
                      disabled={loading || verifyingCode || isEmailVerified}
                    />
                    <button
                      onClick={handleVerifyCode}
                      disabled={verifyingCode || verificationCode.trim().length !== 6 || !onVerifyCode || isEmailVerified}
                      className="px-4 py-2 text-sm font-medium text-white transition-colors bg-gray-800 rounded-lg hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {verifyingCode ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <p className={`text-xs ${isEmailVerified ? 'text-green-600' : 'text-gray-500'}`}>
                      {isEmailVerified ? '✓ Email verified' : 'Verification required for account deletion'}
                    </p>
                    <button
                      onClick={handleSendCode}
                      disabled={sendingCode || resendSeconds > 0 || !onSendVerification || isEmailVerified}
                      className="text-xs font-semibold text-red-600 transition-colors hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      {sendingCode ? 'Sending...' : resendSeconds > 0 ? `Resend in ${resendSeconds}s` : 'Send code'}
                    </button>
                  </div>
                </div>
              )}

              {/* Password Confirmation */}
              {requirePassword && (
                <div className="pt-2">
                  <label className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-700">
                    <Key className="w-4 h-4 text-gray-400" />
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      ref={passwordRef}
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="w-full px-4 py-2.5 pr-12 text-sm text-gray-900 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                      placeholder="Enter your password"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute text-gray-400 transition-colors -translate-y-1/2 right-3 top-1/2 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Security Note */}
              <div className="flex items-center gap-2 p-3 text-xs text-gray-500 rounded-lg bg-gray-50">
                <Shield className="w-3.5 h-3.5 flex-shrink-0" />
                <span>
                  {requirePassword && onSendVerification 
                    ? 'Password and email verification are required for security'
                    : requirePassword 
                      ? 'Password confirmation is required for security'
                      : 'Email verification is required for security'}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 transition-colors bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={
                  loading || 
                  (requirePassword && !password) || 
                  !deletionReason || 
                  (onSendVerification && !isEmailVerified)
                }
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium text-white transition-all rounded-lg shadow-sm bg-gradient-to-r ${colors.button} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Delete {title}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ConfirmDeleteModal;