// components/SellerRegistrationModal.jsx
import React, { useState, useContext, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';
import { SellerContext } from '../context/SellerContext';
import {
  IoClose,
  IoCheckmarkCircleOutline,
  IoCloudUploadOutline,
  IoShieldCheckmarkOutline,
  IoWarningOutline,
  IoCheckmarkDoneCircle
} from 'react-icons/io5';
import {
  BsBuilding,
  BsFileEarmarkText,
  BsPersonBadge,
  BsCashStack,
  BsCheckCircle,
  BsExclamationTriangle,
  BsEnvelope,
  BsEnvelopeCheck
} from 'react-icons/bs';
import { FaStore, FaArrowRight, FaArrowLeft } from 'react-icons/fa';

// Constants
const FILE_CONFIG = {
  MAX_SIZE_MB: 5,
  MAX_SIZE_BYTES: 5 * 1024 * 1024,
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
  ACCEPT_STRING: '.jpg,.jpeg,.png,.pdf'
};

const BUSINESS_TYPES = [
  { value: '', label: 'Select business type' },
  { value: 'sole_proprietorship', label: 'Sole Proprietorship' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'llc', label: 'LLC' },
  { value: 'corporation', label: 'Corporation' }
];

const PRODUCT_CATEGORIES = [
  { value: '', label: 'Select product category' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'home', label: 'Home & Living' },
  { value: 'beauty', label: 'Beauty & Health' },
  { value: 'sports', label: 'Sports & Outdoor' },
  { value: 'books', label: 'Books & Media' },
  { value: 'toys', label: 'Toys & Games' },
  { value: 'automotive', label: 'Automotive' }
];

const MONTHLY_SALES_RANGES = [
  { value: '', label: 'Select sales range' },
  { value: '0-1000', label: '$0 - $1,000' },
  { value: '1000-5000', label: '$1,000 - $5,000' },
  { value: '5000-10000', label: '$5,000 - $10,000' },
  { value: '10000-50000', label: '$10,000 - $50,000' },
  { value: '50000+', label: '$50,000+' }
];

const STEP_CONFIG = [
  { number: 1, label: 'Business Info', required: true },
  { number: 2, label: 'Contact Details', required: true },
  { number: 3, label: 'Documents', required: true },
  { number: 4, label: 'Verify Email', required: true },
  { number: 5, label: 'Review', required: true }
];

/* ─── Animation Variants ──────────────────────────────────────── */
const stepVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 28 : -28 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -28 : 28, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } })
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } }
};

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }
};

// Custom Hooks
const useFormValidation = () => {
  const validateField = useCallback((name, value, formData, documents) => {
    const validationRules = {
      businessName: (v) => {
        if (!v?.trim()) return 'Business name is required';
        if (v.trim().length < 2) return 'Business name must be at least 2 characters';
        if (v.trim().length > 100) return 'Business name must be less than 100 characters';
        if (!/^[a-zA-Z0-9\s&'-]+$/.test(v.trim())) return 'Business name contains invalid characters';
        return null;
      },
      businessType: (v) => !v || v === '' ? 'Business type is required' : null,
      ownerName: (v) => {
        if (!v?.trim()) return 'Owner name is required';
        if (v.trim().length < 2) return 'Owner name must be at least 2 characters';
        if (!/^[a-zA-Z\s'-]+$/.test(v.trim())) return 'Owner name should only contain letters';
        return null;
      },
      taxId: (v) => {
        if (!v?.trim()) return 'Tax ID / VAT Number is required';
        if (v.trim().length < 5) return 'Tax ID must be at least 5 characters';
        if (v.trim().length > 20) return 'Tax ID must be less than 20 characters';
        return null;
      },
      email: (v) => {
        if (!v) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(v)) return 'Invalid email format';
        return null;
      },
      phone: (v) => {
        if (!v) return 'Phone number is required';
        const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
        if (!phoneRegex.test(v)) return 'Invalid phone number';
        if (v.replace(/\D/g, '').length < 10) return 'Phone number must have at least 10 digits';
        return null;
      },
      address: (v) => !v?.trim() ? 'Address is required' : null,
      city: (v) => !v?.trim() ? 'City is required' : null,
      productCategory: (v) => !v || v === '' ? 'Product category is required' : null,
      monthlySales: (v) => !v || v === '' ? 'Monthly sales estimate is required' : null,
      agreeTerms: (v) => !v ? 'You must agree to the terms and conditions' : null
    };

    if (name === 'documents') {
      if (!documents?.businessLicense) return 'Business license is required';
      if (!documents?.taxIdDocument) return 'Tax ID document is required';
      if (!documents?.idProof) return 'Owner ID proof is required';
      return null;
    }

    const rule = validationRules[name];
    return rule ? rule(value) : null;
  }, []);

  return { validateField };
};

/* ─── Progress Steps ──────────────────────────────────────────── */
const ProgressSteps = ({ currentStep, theme }) => {
  const isDark = theme === 'dark';

  return (
    <>
      {/* Desktop Steps */}
      <div className="hidden px-6 py-5 border-b sm:flex dark:border-gray-700">
        {STEP_CONFIG.map((step, index) => (
          <div key={step.number} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <motion.div
                animate={{
                  scale: step.number === currentStep ? 1.12 : 1,
                  backgroundColor: step.number <= currentStep ? '#f97316' : isDark ? '#374151' : '#e5e7eb'
                }}
                transition={{ duration: 0.3 }}
                className={`
                  flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-200
                  ${step.number <= currentStep ? 'text-white shadow-lg shadow-orange-200 dark:shadow-orange-900/30' : isDark ? 'text-gray-400' : 'text-gray-600'}
                `}
              >
                <AnimatePresence mode="wait">
                  {step.number < currentStep ? (
                    <motion.span
                      key="check"
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <IoCheckmarkCircleOutline size={20} />
                    </motion.span>
                  ) : (
                    <motion.span key="num" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      {step.number}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
              <span className={`mt-1.5 text-xs font-semibold ${step.number <= currentStep ? 'text-orange-600' : 'text-gray-400'}`}>
                {step.label}
              </span>
            </div>
            {index < STEP_CONFIG.length - 1 && (
              <div className={`relative flex-1 h-1 mx-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <motion.div
                  initial={false}
                  animate={{ width: step.number < currentStep ? '100%' : '0%' }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-y-0 left-0 bg-orange-500 rounded-full"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Mobile Steps */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b sm:hidden dark:border-gray-700">
        {STEP_CONFIG.map((step, index) => (
          <React.Fragment key={step.number}>
            <div className="flex flex-col items-center">
              <motion.div
                animate={{ scale: step.number === currentStep ? 1.15 : 1 }}
                transition={{ duration: 0.25 }}
                className={`
                  flex items-center justify-center w-7 h-7 rounded-full text-[11px] font-semibold transition-all
                  ${step.number === currentStep
                    ? 'bg-orange-500 text-white ring-2 ring-orange-200 dark:ring-orange-900/40'
                    : step.number < currentStep
                      ? 'bg-green-500 text-white'
                      : isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-600'
                  }
                `}
              >
                {step.number < currentStep ? <IoCheckmarkCircleOutline size={13} /> : step.number}
              </motion.div>
              <span className="mt-1 text-[9px] font-medium truncate max-w-[48px] text-gray-500">
                {step.label}
              </span>
            </div>
            {index < STEP_CONFIG.length - 1 && (
              <div className={`relative flex-1 h-0.5 mx-1 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <motion.div
                  initial={false}
                  animate={{ width: step.number < currentStep ? '100%' : '0%' }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-y-0 left-0 bg-orange-500"
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </>
  );
};

/* ─── Document Upload ─────────────────────────────────────────── */
const DocumentUpload = ({ type, label, icon: Icon, document, error, onUpload, theme, required = true }) => {
  const isDark = theme === 'dark';
  const hasDocument = !!document;
  const hasError = !!error;

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -2 }}
      className={`
        p-4 border rounded-xl transition-colors duration-200
        ${hasDocument ? 'border-green-400 bg-green-50/60 dark:bg-green-900/20' : ''}
        ${hasError && !hasDocument ? 'border-red-400 bg-red-50/60 dark:bg-red-900/20' : ''}
        ${!hasDocument && !hasError ? (isDark ? 'border-gray-600' : 'border-gray-200') : ''}
      `}
    >
      <label className="flex items-center justify-between mb-3">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Icon className="text-orange-500" size={18} />
          {label} {required && <span className="text-red-500">*</span>}
        </span>
        <AnimatePresence>
          {hasDocument && (
            <motion.span
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400"
            >
              <IoCheckmarkCircleOutline size={14} />
              Uploaded
            </motion.span>
          )}
        </AnimatePresence>
      </label>

      <label className={`
        flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-lg cursor-pointer
        transition-all duration-200 hover:bg-orange-50/60 hover:border-orange-300 dark:hover:bg-gray-700
        ${isDark ? 'border-gray-600' : 'border-gray-300'}
      `}>
        <IoCloudUploadOutline size={20} className="text-gray-400" />
        <span className="text-sm text-gray-500">Click to upload</span>
        <input
          type="file"
          accept={FILE_CONFIG.ACCEPT_STRING}
          onChange={(e) => onUpload(e, type)}
          className="hidden"
          required={required && !hasDocument}
        />
      </label>

      <AnimatePresence>
        {hasError && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1 mt-2 text-xs text-red-500"
          >
            <IoWarningOutline size={12} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ─── Form Field ──────────────────────────────────────────────── */
const FormField = ({ label, name, value, error, touched, required, type = "text", options = [], placeholder, onChange, onBlur, theme, disabled = false }) => {
  const isDark = theme === 'dark';
  const showError = touched && error;

  const baseInputClass = `
    w-full px-4 py-2.5 text-sm border rounded-lg transition-all duration-200
    focus:ring-2 focus:ring-orange-400 focus:border-transparent
    ${showError ? 'border-red-400' : (isDark ? 'border-gray-600' : 'border-gray-200')}
    ${isDark ? 'bg-gray-700 text-gray-100 placeholder-gray-400' : 'bg-gray-50 text-gray-900 placeholder-gray-400 focus:bg-white'}
    ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
  `;

  return (
    <motion.div variants={fadeUp}>
      <label className="block mb-1.5 text-sm font-medium">
        {label} {required && <span className="text-red-500">*</span>}
        {disabled && <span className="ml-2 text-xs text-gray-400"></span>}
      </label>

      {type === 'select' ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          onBlur={() => onBlur(name)}
          className={baseInputClass}
          required={required}
          disabled={disabled}
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          onBlur={() => onBlur(name)}
          placeholder={placeholder}
          rows={3}
          className={baseInputClass}
          required={required}
          disabled={disabled}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={() => onBlur(name)}
          placeholder={placeholder}
          className={baseInputClass}
          required={required}
          disabled={disabled}
          readOnly={disabled}
        />
      )}

      <AnimatePresence>
        {showError && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1 mt-1 text-xs text-red-500"
          >
            <BsExclamationTriangle size={12} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ══════════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                                  */
/* ══════════════════════════════════════════════════════════════ */
const SellerRegistrationModal = () => {
  const { user, token, backendUrl, theme = 'light' } = useContext(ShopContext);
  const { showSellerModal, closeSellerModal, fetchSellerStatus, sellerStatus, sellerDeletedBySelf } = useContext(SellerContext);

  // State
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [documents, setDocuments] = useState({
    businessLicense: null,
    taxIdDocument: null,
    idProof: null,
    bankStatement: null
  });

  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "",
    ownerName: "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    taxId: "",
    productCategory: "",
    monthlySales: "",
    website: "",
    agreeTerms: false
  });

  const { validateField } = useFormValidation();

  // Effects
  useEffect(() => {
    if (user?.email) setFormData(prev => ({ ...prev, email: user.email }));
    if (user?.phone) setFormData(prev => ({ ...prev, phone: user.phone }));
    if (user?.name) setFormData(prev => ({ ...prev, ownerName: user.name }));
  }, [user]);

  useEffect(() => {
    if (!showSellerModal) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') closeSellerModal();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showSellerModal, closeSellerModal]);

  // Validation Functions
  const validateStep = useCallback((step) => {
    const newErrors = {};

    if (step === 1) {
      const fields = ['businessName', 'businessType', 'ownerName', 'taxId', 'productCategory'];
      fields.forEach(field => {
        const error = validateField(field, formData[field], formData, documents);
        if (error) newErrors[field] = error;
      });
    }

    if (step === 2) {
      const fields = ['email', 'phone', 'address', 'city', 'monthlySales'];
      fields.forEach(field => {
        // Skip email validation if it's disabled/read-only
        if (field === 'email') {
          // Email is read-only, but we still validate it exists
          if (!formData.email) {
            newErrors.email = 'Email is required';
          }
        } else {
          const error = validateField(field, formData[field], formData, documents);
          if (error) newErrors[field] = error;
        }
      });
    }

    if (step === 3) {
      const docError = validateField('documents', null, formData, documents);
      if (docError) {
        if (!documents.businessLicense) newErrors.businessLicense = docError;
        if (!documents.taxIdDocument) newErrors.taxIdDocument = docError;
        if (!documents.idProof) newErrors.idProof = docError;
      }
    }

    if (step === 4 && !isEmailVerified) {
      newErrors.emailVerification = 'Please verify your email address to continue';
    }

    if (step === 5) {
      const error = validateField('agreeTerms', formData.agreeTerms, formData, documents);
      if (error) newErrors.agreeTerms = error;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, documents, isEmailVerified, validateField]);

  // Handlers
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;

    // Prevent email field from being edited
    if (name === 'email') return;

    setFormData(prev => ({ ...prev, [name]: newValue }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (fieldName) => {
    // Skip blur validation for email since it's read-only
    if (fieldName === 'email') return;

    setTouched(prev => ({ ...prev, [fieldName]: true }));
    const error = validateField(fieldName, formData[fieldName], formData, documents);
    if (error) {
      setErrors(prev => ({ ...prev, [fieldName]: error }));
    }
  };

  const handleFileUpload = (e, documentType) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > FILE_CONFIG.MAX_SIZE_BYTES) {
      toast.error(`File size should be less than ${FILE_CONFIG.MAX_SIZE_MB}MB`);
      return;
    }

    if (!FILE_CONFIG.ALLOWED_TYPES.includes(file.type)) {
      toast.error('Only JPG, PNG, and PDF files are allowed');
      return;
    }

    setDocuments(prev => ({ ...prev, [documentType]: file }));
    if (errors[documentType]) {
      setErrors(prev => ({ ...prev, [documentType]: '' }));
    }
    toast.success(`${documentType.replace(/([A-Z])/g, ' $1').trim()} uploaded successfully!`);
  };

  const sendVerificationEmail = async () => {
    // Use the read-only email from formData
    if (!formData.email) {
      toast.error('Email address is required');
      return;
    }

    setIsVerifyingEmail(true);
    try {
      const response = await axios.post(`${backendUrl}/api/seller/send-verification`, {
        email: formData.email
      }, { headers: { Authorization: `Bearer ${token}` } });

      if (response.data.success) {
        setShowVerificationInput(true);
        toast.success('Verification code sent to your email');

        setResendCooldown(60);
        const interval = setInterval(() => {
          setResendCooldown(prev => {
            if (prev <= 1) clearInterval(interval);
            return prev - 1;
          });
        }, 1000);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send verification code');
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const verifyEmailCode = async () => {
    const code = verificationCode.join('');
    if (code.length !== 6) {
      toast.error('Please enter the complete 6-digit verification code');
      return;
    }

    setIsVerifyingEmail(true);
    try {
      const response = await axios.post(`${backendUrl}/api/seller/verify-email`, {
        email: formData.email,
        code
      }, { headers: { Authorization: `Bearer ${token}` } });

      if (response.data.success) {
        setIsEmailVerified(true);
        setShowVerificationInput(false);
        toast.success('Email verified successfully!');
        if (errors.emailVerification) {
          setErrors(prev => ({ ...prev, emailVerification: '' }));
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid verification code. Please try again.');
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setDirection(1);
      setCurrentStep(prev => prev + 1);
      if (currentStep === 3) {
        setIsEmailVerified(false);
        setShowVerificationInput(false);
        setVerificationCode(['', '', '', '', '', '']);
      }
    } else {
      const firstErrorField = Object.keys(errors)[0];
      const element = document.querySelector(`[name="${firstErrorField}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus();
      }
      toast.error('Please fill in all required fields correctly');
    }
  };

  const handlePrevStep = () => {
    setDirection(-1);
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!validateStep(5)) {
      toast.error('Please agree to the terms and conditions');
      return;
    }

    if (!isEmailVerified) {
      toast.error('Please verify your email address before submitting');
      setCurrentStep(4);
      return;
    }

    if (sellerDeletedBySelf) {
      toast.error('You have deleted your own seller account. Want to become seller again? Please contact administration.');
      closeSellerModal();
      return;
    }

    if (sellerStatus) {
      if (sellerStatus === 'removed') {
        toast.error('Your seller role is removed. Please contact administration.');
      } else if (sellerStatus === 'inactive') {
        toast.error('Your seller role is deactivated. Please contact administration.');
      } else {
        toast.info(`You already have a seller application (${sellerStatus}).`);
      }
      closeSellerModal();
      return;
    }

    setIsSubmitting(true);
    setIsLoading(true);

    try {
      const formDataToSend = new FormData();

      Object.keys(formData).forEach(key => {
        if (formData[key] !== undefined && formData[key] !== null) {
          formDataToSend.append(key, formData[key]);
        }
      });

      Object.keys(documents).forEach(key => {
        if (documents[key]) {
          formDataToSend.append(key, documents[key]);
        }
      });

      const response = await axios.post(`${backendUrl}/api/seller/register`, formDataToSend, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        toast.success("Application submitted successfully! You'll receive an email once verified.");
        await fetchSellerStatus();

        setTimeout(() => {
          closeSellerModal();
          setCurrentStep(1);
          setFormData({
            businessName: "",
            businessType: "",
            ownerName: "",
            email: user?.email || "",
            phone: user?.phone || "",
            address: "",
            city: "",
            taxId: "",
            productCategory: "",
            monthlySales: "",
            website: "",
            agreeTerms: false
          });
          setDocuments({
            businessLicense: null,
            taxIdDocument: null,
            idProof: null,
            bankStatement: null
          });
          setErrors({});
          setTouched({});
          setIsEmailVerified(false);
          setShowVerificationInput(false);
          setVerificationCode(['', '', '', '', '', '']);
        }, 1000);
      }
    } catch (error) {
      console.error('Submission error:', error);
      const errorMessage = error.response?.data?.message || "Submission failed. Please try again.";

      if (error.response?.status === 400 && /already applied/i.test(errorMessage)) {
        toast.info(errorMessage);
        await fetchSellerStatus();
        setTimeout(() => closeSellerModal(), 1500);
      } else if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (element, index) => {
    const value = element.value;
    if (isNaN(value)) return;

    setVerificationCode(prev => prev.map((d, idx) => idx === index ? value : d));

    if (value !== '' && element.nextSibling) {
      element.nextSibling.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !e.target.value && index > 0) {
      const prevInput = e.target.form[`verify-otp-${index - 1}`];
      if (prevInput) {
        prevInput.focus();
        prevInput.select();
      }
    }
  };

  if (!showSellerModal) return null;

  const isDark = theme === 'dark';
  const modalTheme = isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900';
  const infoBoxTheme = isDark ? 'bg-blue-900/20' : 'bg-blue-50';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/55 backdrop-blur-sm"
        onClick={closeSellerModal}
      >
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 24 }}
          transition={{ type: "spring", damping: 22, stiffness: 280 }}
          className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl ${modalTheme}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b bg-inherit backdrop-blur-sm dark:border-gray-700">
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ scale: 0.6, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="p-2.5 bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl dark:from-orange-900/30 dark:to-orange-900/10"
              >
                <FaStore className="text-xl text-orange-600 dark:text-orange-400" />
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold">Become a Seller</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {sellerDeletedBySelf
                    ? 'You have deleted your own seller account. Want to become seller again? Please contact administration.'
                    : 'Verify your business to start selling'}
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={closeSellerModal}
              className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              aria-label="Close modal"
            >
              <IoClose size={24} />
            </motion.button>
          </div>

          {/* Progress Steps */}
          <ProgressSteps currentStep={currentStep} theme={theme} />

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6" noValidate>
            <AnimatePresence mode="wait" custom={direction}>
              {/* Step 1: Business Information */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="space-y-5"
                >
                  <h3 className="text-lg font-semibold">Business Information</h3>
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 gap-4"
                  >
                    <FormField
                      label="Business Name"
                      name="businessName"
                      value={formData.businessName}
                      error={errors.businessName}
                      touched={touched.businessName}
                      required
                      placeholder="e.g., ABC Enterprises"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                    />

                    <FormField
                      label="Business Type"
                      name="businessType"
                      type="select"
                      options={BUSINESS_TYPES}
                      value={formData.businessType}
                      error={errors.businessType}
                      touched={touched.businessType}
                      required
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                    />

                    <FormField
                      label="Owner Name"
                      name="ownerName"
                      value={formData.ownerName}
                      error={errors.ownerName}
                      touched={touched.ownerName}
                      required
                      placeholder="Full name as per ID"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                    />

                    <FormField
                      label="Tax ID / VAT Number"
                      name="taxId"
                      value={formData.taxId}
                      error={errors.taxId}
                      touched={touched.taxId}
                      required
                      placeholder="e.g., 1234567890"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                    />

                    <FormField
                      label="Product Category"
                      name="productCategory"
                      type="select"
                      options={PRODUCT_CATEGORIES}
                      value={formData.productCategory}
                      error={errors.productCategory}
                      touched={touched.productCategory}
                      required
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                    />
                  </motion.div>
                </motion.div>
              )}

              {/* Step 2: Contact Details */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="space-y-5"
                >
                  <h3 className="text-lg font-semibold">Contact Details</h3>
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 gap-4 md:grid-cols-2"
                  >
                    <FormField
                      label="Email Address"
                      name="email"
                      type="email"
                      value={formData.email}
                      error={errors.email}
                      touched={touched.email}
                      required
                      placeholder="you@example.com"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                      disabled={true}
                    />

                    <FormField
                      label="Phone Number"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      error={errors.phone}
                      touched={touched.phone}
                      required
                      placeholder="+880 1XXX-XXXXXX"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                    />

                    <div className="md:col-span-2">
                      <FormField
                        label="Business Address"
                        name="address"
                        type="textarea"
                        value={formData.address}
                        error={errors.address}
                        touched={touched.address}
                        required
                        placeholder="Street address, suite, etc."
                        onChange={handleChange}
                        onBlur={handleBlur}
                        theme={theme}
                      />
                    </div>

                    <FormField
                      label="City"
                      name="city"
                      value={formData.city}
                      error={errors.city}
                      touched={touched.city}
                      required
                      placeholder="City"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                    />

                    <FormField
                      label="Website"
                      name="website"
                      type="url"
                      value={formData.website}
                      placeholder="https://yourstore.com"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      theme={theme}
                    />

                    <div className="md:col-span-2">
                      <FormField
                        label="Estimated Monthly Sales"
                        name="monthlySales"
                        type="select"
                        options={MONTHLY_SALES_RANGES}
                        value={formData.monthlySales}
                        error={errors.monthlySales}
                        touched={touched.monthlySales}
                        required
                        onChange={handleChange}
                        onBlur={handleBlur}
                        theme={theme}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Step 3: Document Upload */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="space-y-5"
                >
                  <h3 className="text-lg font-semibold">Document Verification</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Upload the following documents for verification. Accepted formats: JPG, PNG, PDF (Max 5MB each)
                  </p>

                  <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
                    <DocumentUpload
                      type="businessLicense"
                      label="Business License / Trade License"
                      icon={BsBuilding}
                      document={documents.businessLicense}
                      error={errors.businessLicense}
                      onUpload={handleFileUpload}
                      theme={theme}
                      required
                    />

                    <DocumentUpload
                      type="taxIdDocument"
                      label="Tax ID / VAT Certificate"
                      icon={BsFileEarmarkText}
                      document={documents.taxIdDocument}
                      error={errors.taxIdDocument}
                      onUpload={handleFileUpload}
                      theme={theme}
                      required
                    />

                    <DocumentUpload
                      type="idProof"
                      label="Owner's ID Proof (NID/Passport/Driver's License)"
                      icon={BsPersonBadge}
                      document={documents.idProof}
                      error={errors.idProof}
                      onUpload={handleFileUpload}
                      theme={theme}
                      required
                    />

                    <DocumentUpload
                      type="bankStatement"
                      label="Bank Statement (Optional - For faster verification)"
                      icon={BsCashStack}
                      document={documents.bankStatement}
                      onUpload={handleFileUpload}
                      theme={theme}
                      required={false}
                    />
                  </motion.div>

                  <motion.div variants={fadeUp} initial="hidden" animate="visible" className={`p-4 rounded-xl ${infoBoxTheme}`}>
                    <p className="flex items-start gap-2 text-sm text-blue-600 dark:text-blue-400">
                      <IoShieldCheckmarkOutline className="mt-0.5 flex-shrink-0" size={18} />
                      <span>Your documents are encrypted and securely stored. We take data privacy seriously.</span>
                    </p>
                  </motion.div>
                </motion.div>
              )}

              {/* Step 4: Email Verification */}
              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="space-y-5"
                >
                  <h3 className="text-lg font-semibold">Email Verification</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Please verify your email address to complete the registration process.
                  </p>

                  <motion.div
                    layout
                    className={`p-4 rounded-xl ${isEmailVerified ? 'bg-green-50 dark:bg-green-900/20' : 'bg-amber-50 dark:bg-amber-900/10'}`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <BsEnvelope className="text-orange-500" size={20} />
                        <span className="font-medium break-all">{formData.email}</span>
                      </div>
                      {isEmailVerified ? (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="flex items-center gap-1 text-sm font-medium text-green-600 dark:text-green-400"
                        >
                          <IoCheckmarkDoneCircle size={16} />
                          Verified
                        </motion.span>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={sendVerificationEmail}
                          disabled={isVerifyingEmail}
                          className="px-4 py-2 text-sm font-medium text-white transition-colors bg-orange-500 rounded-lg shadow-sm hover:bg-orange-600 disabled:opacity-50 shadow-orange-200"
                        >
                          {isVerifyingEmail ? 'Sending...' : 'Send Verification Code'}
                        </motion.button>
                      )}
                    </div>

                    <AnimatePresence>
                      {!isEmailVerified && showVerificationInput && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-4 overflow-hidden"
                        >
                          <label className="block mb-2 text-sm font-medium">
                            Enter 6-digit verification code
                          </label>
                          <div className="flex justify-center gap-2 mb-3 sm:justify-start">
                            {verificationCode.map((digit, index) => (
                              <motion.input
                                key={index}
                                initial={{ opacity: 0, scale: 0.7 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                type="text"
                                name={`verify-otp-${index}`}
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleOtpChange(e.target, index)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                                className={`
                                  w-12 h-12 text-center text-lg font-bold border rounded-lg
                                  focus:ring-2 focus:ring-orange-400 focus:border-transparent
                                  ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}
                                `}
                                disabled={isEmailVerified}
                              />
                            ))}
                          </div>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <button
                              type="button"
                              onClick={sendVerificationEmail}
                              disabled={resendCooldown > 0}
                              className={`text-sm ${resendCooldown > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-orange-500 hover:text-orange-600'
                                } transition-colors`}
                            >
                              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                            </button>
                            <motion.button
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.96 }}
                              type="button"
                              onClick={verifyEmailCode}
                              disabled={isVerifyingEmail || isEmailVerified}
                              className="px-6 py-2 text-sm font-medium text-white transition-colors bg-green-500 rounded-lg shadow-sm hover:bg-green-600 disabled:opacity-50 shadow-green-200"
                            >
                              {isVerifyingEmail ? 'Verifying...' : 'Verify Email'}
                            </motion.button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {errors.emailVerification && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="flex items-center gap-1 mt-3 text-sm text-red-500"
                        >
                          <IoWarningOutline size={14} />
                          {errors.emailVerification}
                        </motion.p>
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {isEmailVerified && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3 mt-4 bg-green-100 rounded-lg dark:bg-green-900/30"
                        >
                          <p className="flex items-center gap-2 text-sm text-green-600">
                            <BsEnvelopeCheck size={16} />
                            Your email has been successfully verified!
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              )}

              {/* Step 5: Review */}
              {currentStep === 5 && (
                <motion.div
                  key="step5"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="space-y-5"
                >
                  <h3 className="text-lg font-semibold">Review Your Application</h3>

                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="space-y-5"
                  >
                    <motion.div variants={fadeUp} className={`p-4 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <h4 className="mb-3 text-sm font-semibold">Business Information</h4>
                      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-gray-500">Business Name:</dt>
                          <dd className="font-medium break-words">{formData.businessName || '—'}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Business Type:</dt>
                          <dd className="font-medium capitalize break-words">
                            {BUSINESS_TYPES.find(t => t.value === formData.businessType)?.label || '—'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Owner:</dt>
                          <dd className="font-medium break-words">{formData.ownerName || '—'}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Tax ID:</dt>
                          <dd className="font-medium break-words">{formData.taxId || '—'}</dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-gray-500">Category:</dt>
                          <dd className="font-medium capitalize break-words">
                            {PRODUCT_CATEGORIES.find(c => c.value === formData.productCategory)?.label || '—'}
                          </dd>
                        </div>
                      </dl>
                    </motion.div>

                    <motion.div variants={fadeUp} className={`p-4 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <h4 className="mb-3 text-sm font-semibold">Contact Details</h4>
                      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-gray-500">Email:</dt>
                          <dd className="font-medium break-words">
                            {formData.email || '—'}
                            {isEmailVerified && <span className="ml-1 text-green-500">✓</span>}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Phone:</dt>
                          <dd className="font-medium break-words">{formData.phone || '—'}</dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-gray-500">Address:</dt>
                          <dd className="font-medium break-words">{formData.address}, {formData.city}</dd>
                        </div>
                        {formData.website && (
                          <div className="sm:col-span-2">
                            <dt className="text-gray-500">Website:</dt>
                            <dd className="font-medium break-words">
                              <a href={formData.website} target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline">
                                {formData.website}
                              </a>
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-gray-500">Monthly Sales:</dt>
                          <dd className="font-medium break-words">
                            {MONTHLY_SALES_RANGES.find(r => r.value === formData.monthlySales)?.label || '—'}
                          </dd>
                        </div>
                      </dl>
                    </motion.div>

                    <motion.div variants={fadeUp} className={`p-4 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <h4 className="mb-3 text-sm font-semibold">Documents Uploaded</h4>
                      <ul className="space-y-2 text-sm">
                        {documents.businessLicense && (
                          <li className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <BsCheckCircle size={14} />
                            Business License ✓
                          </li>
                        )}
                        {documents.taxIdDocument && (
                          <li className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <BsCheckCircle size={14} />
                            Tax ID Document ✓
                          </li>
                        )}
                        {documents.idProof && (
                          <li className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <BsCheckCircle size={14} />
                            Owner ID Proof ✓
                          </li>
                        )}
                        {documents.bankStatement && (
                          <li className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <BsCheckCircle size={14} />
                            Bank Statement ✓
                          </li>
                        )}
                      </ul>
                    </motion.div>

                    <motion.div variants={fadeUp} className="flex flex-col gap-3 p-4 border rounded-xl dark:border-gray-600">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          name="agreeTerms"
                          id="agreeTerms"
                          checked={formData.agreeTerms}
                          onChange={handleChange}
                          className="w-4 h-4 mt-0.5 text-orange-500 rounded focus:ring-orange-500"
                        />
                        <label htmlFor="agreeTerms" className="text-sm">
                          I confirm that all information provided is accurate and I agree to the
                          <button type="button" className="mx-1 text-orange-500 hover:underline">
                            Terms of Service
                          </button>
                          and
                          <button type="button" className="mx-1 text-orange-500 hover:underline">
                            Privacy Policy
                          </button>
                          <span className="text-red-500">*</span>
                        </label>
                      </div>
                      <AnimatePresence>
                        {errors.agreeTerms && (
                          <motion.p
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="flex items-center gap-1 text-sm text-red-500"
                          >
                            <IoWarningOutline size={14} />
                            {errors.agreeTerms}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-4 border-t dark:border-gray-700">
              {currentStep > 1 && (
                <motion.button
                  whileHover={{ scale: 1.03, x: -2 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={handlePrevStep}
                  className="flex items-center gap-2 px-6 py-2 text-sm font-semibold transition-colors border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:border-gray-600"
                >
                  <FaArrowLeft size={12} />
                  Previous
                </motion.button>
              )}

              {currentStep < 5 ? (
                <motion.button
                  whileHover={!(currentStep === 4 && !isEmailVerified) ? { scale: 1.03, x: 2 } : {}}
                  whileTap={!(currentStep === 4 && !isEmailVerified) ? { scale: 0.96 } : {}}
                  type="button"
                  onClick={handleNextStep}
                  disabled={(currentStep === 4 && !isEmailVerified)}
                  className={`
                    flex items-center gap-2 px-6 py-2 ml-auto text-sm font-semibold text-white rounded-lg transition-all
                    ${(currentStep === 4 && !isEmailVerified)
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-orange-500 hover:bg-orange-600 shadow-sm shadow-orange-200 hover:shadow-md'
                    }
                  `}
                >
                  Next Step
                  <FaArrowRight size={12} />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={!(isLoading || !formData.agreeTerms || !isEmailVerified || isSubmitting) ? { scale: 1.03 } : {}}
                  whileTap={!(isLoading || !formData.agreeTerms || !isEmailVerified || isSubmitting) ? { scale: 0.96 } : {}}
                  type="submit"
                  disabled={isLoading || !formData.agreeTerms || !isEmailVerified || isSubmitting}
                  className="px-6 py-2 ml-auto text-sm font-semibold text-white transition-all bg-green-500 rounded-lg shadow-sm shadow-green-200 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                        className="inline-block w-4 h-4 border-2 border-white rounded-full border-t-transparent"
                      />
                      Submitting...
                    </span>
                  ) : (
                    'Submit Application'
                  )}
                </motion.button>
              )}
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SellerRegistrationModal;