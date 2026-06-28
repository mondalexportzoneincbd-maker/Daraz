import React, { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const DangerIcon = (props) => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true" {...props}>
    <path
      fill="currentColor"
      d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"
    />
  </svg>
);

const BannedPopup = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const loginBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      // Focus first interactive element for accessibility
      setTimeout(() => loginBtnRef.current?.focus(), 0);
    }
  }, [isOpen]);

  const handleLogin = () => {
    onClose?.();
    navigate('/auth/sign-in');
  };

  const handleRegister = () => {
    onClose?.();
    navigate('/auth/sign-in', { state: { initialTab: 'Sign Up' } });
  };

  const handleOverlayClick = (e) => {
    // Prevent closing when clicking overlay to ensure user sees the message
    // If you want to allow closing, uncomment the next line:
    // if (e.target === e.currentTarget) onClose?.();
  };

  const onKeyDown = useCallback((e) => {
    // Prevent closing with Escape key to ensure user sees the message
    // If you want to allow closing, uncomment the next line:
    // if (e.key === 'Escape') onClose?.();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onKeyDown]);

  const copyEmail = async () => {
    const email = 'mondalexportzone.inc.bd@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      // optional: you can wire this to your toast system
      // toast.success('Email copied');
    } catch {
      // fallback no-op
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ban-title"
      aria-describedby="ban-desc"
    >
      {/* gradient halo */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="mx-auto h-72 w-72 rounded-full bg-[conic-gradient(from_180deg_at_50%_50%,#fca5a5_0deg,#f87171_120deg,#fda4af_240deg,#fca5a5_360deg)] opacity-30 blur-3xl" />
      </div>

      <div
        ref={dialogRef}
        className="mx-4 w-full max-w-md scale-95 animate-[fadeIn_.2s_ease-out] rounded-2xl border border-white/60 bg-white/95 p-6 shadow-2xl ring-1 ring-black/5 backdrop-blur transition-transform"
      >
        {/* header */}
        <div className="flex items-center justify-center gap-2">
          <div className="flex items-center justify-center text-red-600 bg-red-100 rounded-full h-9 w-9 ring-1 ring-red-200">
            <DangerIcon />
          </div>
        </div>
        <h2 id="ban-title" className="mt-3 text-2xl font-bold tracking-tight text-center text-gray-900">
          Account Banned
        </h2>
        <p id="ban-desc" className="mt-2 text-sm text-center text-gray-600">
          Your account has been restricted from using this service. If you believe this is a mistake,
          please contact our support team.
        </p>

        {/* support box */}
        <div className="p-4 mt-5 border border-gray-100 rounded-xl bg-gray-50">
          <p className="text-sm font-semibold text-gray-800">Contact Support</p>
          <div className="flex items-center justify-between gap-2 mt-1">
            <a
              href="mailto:mondalexportzone.inc.bd@gmail.com"
              className="text-sm font-medium text-blue-600 truncate hover:underline"
            >
              mondalexportzone.inc.bd@gmail.com
            </a>
            <button
              onClick={copyEmail}
              className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-700 shadow-sm hover:border-blue-300 hover:text-blue-700"
            >
              Copy
            </button>
          </div>
        </div>

        {/* actions */}
        <div className="flex flex-col items-center justify-center gap-3 mt-6 sm:flex-row">
          <button
            ref={loginBtnRef}
            onClick={handleLogin}
            className="w-full rounded-full bg-gray-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-black sm:w-auto"
          >
            Login with different account
          </button>
          <button
            onClick={handleRegister}
            className="w-full rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
          >
            Register new account
          </button>
        </div>

        {/* secondary */}
        <div className="flex items-center justify-center gap-3 mt-4">
          <button
            onClick={onClose}
            className="text-sm text-gray-500 transition underline-offset-2 hover:text-gray-700 hover:underline"
          >
            Close
          </button>
          <span className="w-px h-3 bg-gray-200" />
          <a
            href="mailto:mondalexportzone.inc.bd@gmail.com?subject=Appeal%20Account%20Ban"
            className="text-sm text-gray-600 underline-offset-2 hover:text-gray-900 hover:underline"
          >
            Appeal decision
          </a>
        </div>
      </div>

      {/* keyframes */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default BannedPopup;