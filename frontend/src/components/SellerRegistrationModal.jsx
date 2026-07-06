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

// ── Constants ────────────────────────────────────────────────────────────────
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
  { number: 1, label: 'Business Info' },
  { number: 2, label: 'Contact Details' },
  { number: 3, label: 'Documents' },
  { number: 4, label: 'Verify Email' },
  { number: 5, label: 'Review' }
];

// ── Animation Variants ──────────────────────────────────────────────────────
const stepVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 30 : -30 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -30 : 30, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } })
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

// ── Custom Hooks ─────────────────────────────────────────────────────────────
const useFormValidation = () => {
  const validateField = useCallback((name, value, formData, documents) => {
    const validationRules = {
      businessName: (v) => {
        if (!v?.trim()) return 'Business name is required';
        if (v.trim().length < 2) return 'Must be at least 2 characters';
        if (v.trim().length > 100) return 'Must be less than 100 characters';
        return null;
      },
      businessType: (v) => !v || v === '' ? 'Business type is required' : null,
      ownerName: (v) => {
        if (!v?.trim()) return 'Owner name is required';
        if (v.trim().length < 2) return 'Must be at least 2 characters';
        return null;
      },
      taxId: (v) => {
        if (!v?.trim()) return 'Tax ID / VAT Number is required';
        if (v.trim().length < 5) return 'Must be at least 5 characters';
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
        return null;
      },
      address: (v) => !v?.trim() ? 'Address is required' : null,
      city: (v) => !v?.trim() ? 'City is required' : null,
      productCategory: (v) => !v || v === '' ? 'Product category is required' : null,
      monthlySales: (v) => !v || v === '' ? 'Monthly sales estimate is required' : null,
      agreeTerms: (v) => !v ? 'You must agree to the terms' : null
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

// ── Sub-components ──────────────────────────────────────────────────────────

/* ─── Progress Steps ────────────────────────────────────────────────────── */
const ProgressSteps = ({ currentStep }) => (
  <div className="px-6 py-4 border-b border-gray-200">
    <div className="flex items-center justify-between max-w-2xl mx-auto">
      {STEP_CONFIG.map((step, index) => (
        <React.Fragment key={step.number}>
          <div className="flex flex-col items-center">
            <div
              className={`
                flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold
                transition-colors duration-200
                ${step.number <= currentStep
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-500'
                }
              `}
            >
              {step.number < currentStep ? (
                <IoCheckmarkCircleOutline size={16} />
              ) : (
                step.number
              )}
            </div>
            <span className={`mt-1 text-[10px] font-medium ${step.number <= currentStep ? 'text-blue-600' : 'text-gray-400'}`}>
              {step.label}
            </span>
          </div>
          {index < STEP_CONFIG.length - 1 && (
            <div className="flex-1 h-0.5 mx-2 bg-gray-200">
              <div
                className="h-full transition-all duration-300 bg-blue-600"
                style={{ width: step.number < currentStep ? '100%' : '0%' }}
              />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  </div>
);

/* ─── Document Upload ────────────────────────────────────────────────────── */
const DocumentUpload = ({ type, label, icon: Icon, document, error, onUpload, required = true }) => {
  const hasDocument = !!document;

  return (
    <motion.div variants={fadeUp} className="p-4 border border-gray-200 rounded-lg">
      <label className="flex items-center justify-between mb-2">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Icon className="text-blue-600" size={18} />
          {label} {required && <span className="text-red-500">*</span>}
        </span>
        {hasDocument && (
          <span className="flex items-center gap-1 text-xs font-medium text-green-600">
            <IoCheckmarkCircleOutline size={14} />
            Uploaded
          </span>
        )}
      </label>

      <label className={`
        flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-lg cursor-pointer
        transition-colors hover:border-blue-400 hover:bg-blue-50
        ${hasDocument ? 'border-green-400 bg-green-50' : 'border-gray-300'}
      `}>
        <IoCloudUploadOutline size={18} className="text-gray-400" />
        <span className="text-sm text-gray-500">Click to upload</span>
        <input
          type="file"
          accept={FILE_CONFIG.ACCEPT_STRING}
          onChange={(e) => onUpload(e, type)}
          className="hidden"
        />
      </label>

      {error && (
        <p className="flex items-center gap-1 mt-1 text-xs text-red-500">
          <IoWarningOutline size={12} />
          {error}
        </p>
      )}
    </motion.div>
  );
};

/* ─── Form Field ──────────────────────────────────────────────────────────── */
const FormField = ({
  label, name, value, error, touched, required,
  type = "text", options = [], placeholder,
  onChange, onBlur, disabled = false
}) => {
  const showError = touched && error;
  const baseClass = `
    w-full px-3 py-2 text-sm border rounded-lg transition-colors
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
    ${showError ? 'border-red-400' : 'border-gray-300'}
    ${disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'}
  `;

  return (
    <motion.div variants={fadeUp}>
      <label className="block mb-1 text-sm font-medium">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      {type === 'select' ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          onBlur={() => onBlur(name)}
          className={baseClass}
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
          className={baseClass}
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
          className={baseClass}
          disabled={disabled}
          readOnly={disabled}
        />
      )}

      {showError && (
        <p className="flex items-center gap-1 mt-1 text-xs text-red-500">
          <BsExclamationTriangle size={12} />
          {error}
        </p>
      )}
    </motion.div>
  );
};

/* ─── Review Section ──────────────────────────────────────────────────────── */
const ReviewSection = ({ title, children }) => (
  <motion.div variants={fadeUp} className="p-4 rounded-lg bg-gray-50">
    <h4 className="mb-3 text-sm font-semibold text-gray-700">{title}</h4>
    {children}
  </motion.div>
);

const ReviewItem = ({ label, value }) => (
  <div className="py-1 text-sm">
    <span className="text-gray-500">{label}:</span>
    <span className="ml-2 font-medium">{value || '—'}</span>
  </div>
);

// ── Main Component ──────────────────────────────────────────────────────────
const SellerRegistrationModal = () => {
  const { user, token, backendUrl } = useContext(ShopContext);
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

  // ── Effects ──────────────────────────────────────────────────────────────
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

  // ── Validation ───────────────────────────────────────────────────────────
  const validateStep = useCallback((step) => {
    const newErrors = {};

    if (step === 1) {
      ['businessName', 'businessType', 'ownerName', 'taxId', 'productCategory'].forEach(field => {
        const error = validateField(field, formData[field], formData, documents);
        if (error) newErrors[field] = error;
      });
    }

    if (step === 2) {
      ['email', 'phone', 'address', 'city', 'monthlySales'].forEach(field => {
        const error = validateField(field, formData[field], formData, documents);
        if (error) newErrors[field] = error;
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
      newErrors.emailVerification = 'Please verify your email address';
    }

    if (step === 5) {
      const error = validateField('agreeTerms', formData.agreeTerms, formData, documents);
      if (error) newErrors.agreeTerms = error;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, documents, isEmailVerified, validateField]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'email') return;

    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleBlur = (fieldName) => {
    if (fieldName === 'email') return;
    setTouched(prev => ({ ...prev, [fieldName]: true }));
    const error = validateField(fieldName, formData[fieldName], formData, documents);
    if (error) setErrors(prev => ({ ...prev, [fieldName]: error }));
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
    if (errors[documentType]) setErrors(prev => ({ ...prev, [documentType]: '' }));
    toast.success(`${documentType.replace(/([A-Z])/g, ' $1').trim()} uploaded!`);
  };

  const sendVerificationEmail = async () => {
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
      toast.error('Please enter the complete 6-digit code');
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
        if (errors.emailVerification) setErrors(prev => ({ ...prev, emailVerification: '' }));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid verification code');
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
      toast.error('Please fill in all required fields');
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
        toast.success("Application submitted successfully!");
        await fetchSellerStatus();

        setTimeout(() => {
          closeSellerModal();
          // Reset form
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
      toast.error(error.response?.data?.message || "Submission failed. Please try again.");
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

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/50"
        onClick={closeSellerModal}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 22, stiffness: 280 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* ── Header ─────────────────────────────────────────────────────── */}
          <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50">
                <FaStore className="text-xl text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Become a Seller</h2>
                <p className="text-sm text-gray-500">Verify your business to start selling</p>
              </div>
            </div>
            <button
              onClick={closeSellerModal}
              className="p-2 transition-colors rounded-lg hover:bg-gray-100"
            >
              <IoClose size={22} className="text-gray-500" />
            </button>
          </div>

          {/* ── Progress Steps ───────────────────────────────────────────── */}
          <ProgressSteps currentStep={currentStep} />

          {/* ── Form ──────────────────────────────────────────────────────── */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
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
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold text-gray-800">Business Information</h3>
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
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold text-gray-800">Contact Details</h3>
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 gap-4 md:grid-cols-2"
                  >
                    <div className="md:col-span-2">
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
                        disabled={true}
                      />
                    </div>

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
                    />

                    <FormField
                      label="Website"
                      name="website"
                      type="url"
                      value={formData.website}
                      placeholder="https://yourstore.com"
                      onChange={handleChange}
                      onBlur={handleBlur}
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
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Step 3: Documents */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold text-gray-800">Document Verification</h3>
                  <p className="text-sm text-gray-500">
                    Upload the following documents. Accepted: JPG, PNG, PDF (Max 5MB each)
                  </p>

                  <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
                    <DocumentUpload
                      type="businessLicense"
                      label="Business License / Trade License"
                      icon={BsBuilding}
                      document={documents.businessLicense}
                      error={errors.businessLicense}
                      onUpload={handleFileUpload}
                      required
                    />

                    <DocumentUpload
                      type="taxIdDocument"
                      label="Tax ID / VAT Certificate"
                      icon={BsFileEarmarkText}
                      document={documents.taxIdDocument}
                      error={errors.taxIdDocument}
                      onUpload={handleFileUpload}
                      required
                    />

                    <DocumentUpload
                      type="idProof"
                      label="Owner's ID Proof (NID/Passport/Driver's License)"
                      icon={BsPersonBadge}
                      document={documents.idProof}
                      error={errors.idProof}
                      onUpload={handleFileUpload}
                      required
                    />

                    <DocumentUpload
                      type="bankStatement"
                      label="Bank Statement (Optional)"
                      icon={BsCashStack}
                      document={documents.bankStatement}
                      onUpload={handleFileUpload}
                      required={false}
                    />
                  </motion.div>

                  <motion.div variants={fadeUp} className="p-3 rounded-lg bg-blue-50">
                    <p className="flex items-start gap-2 text-sm text-blue-700">
                      <IoShieldCheckmarkOutline className="mt-0.5 flex-shrink-0" size={18} />
                      <span>Your documents are encrypted and securely stored.</span>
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
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold text-gray-800">Email Verification</h3>
                  <p className="text-sm text-gray-500">
                    Verify your email address to complete registration.
                  </p>

                  <motion.div
                    layout
                    className={`p-4 rounded-lg border ${isEmailVerified ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <BsEnvelope className="text-blue-600" size={18} />
                        <span className="font-medium">{formData.email}</span>
                      </div>
                      {isEmailVerified ? (
                        <span className="flex items-center gap-1 text-sm font-medium text-green-600">
                          <IoCheckmarkDoneCircle size={16} />
                          Verified
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={sendVerificationEmail}
                          disabled={isVerifyingEmail}
                          className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                          {isVerifyingEmail ? 'Sending...' : 'Send Code'}
                        </button>
                      )}
                    </div>

                    <AnimatePresence>
                      {!isEmailVerified && showVerificationInput && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 overflow-hidden"
                        >
                          <label className="block mb-2 text-sm font-medium">
                            Enter 6-digit verification code
                          </label>
                          <div className="flex gap-2 mb-3">
                            {verificationCode.map((digit, index) => (
                              <input
                                key={index}
                                type="text"
                                name={`verify-otp-${index}`}
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleOtpChange(e.target, index)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                                className="w-10 h-10 text-lg font-bold text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                disabled={isEmailVerified}
                              />
                            ))}
                          </div>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <button
                              type="button"
                              onClick={sendVerificationEmail}
                              disabled={resendCooldown > 0}
                              className={`text-sm ${resendCooldown > 0 ? 'text-gray-400' : 'text-blue-600 hover:text-blue-700'}`}
                            >
                              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                            </button>
                            <button
                              type="button"
                              onClick={verifyEmailCode}
                              disabled={isVerifyingEmail || isEmailVerified}
                              className="px-6 py-1.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50"
                            >
                              {isVerifyingEmail ? 'Verifying...' : 'Verify'}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {errors.emailVerification && (
                      <p className="flex items-center gap-1 mt-2 text-sm text-red-500">
                        <IoWarningOutline size={14} />
                        {errors.emailVerification}
                      </p>
                    )}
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
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold text-gray-800">Review Application</h3>

                  <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
                    <ReviewSection title="Business Information">
                      <ReviewItem label="Business Name" value={formData.businessName} />
                      <ReviewItem label="Business Type" value={BUSINESS_TYPES.find(t => t.value === formData.businessType)?.label} />
                      <ReviewItem label="Owner" value={formData.ownerName} />
                      <ReviewItem label="Tax ID" value={formData.taxId} />
                      <ReviewItem label="Category" value={PRODUCT_CATEGORIES.find(c => c.value === formData.productCategory)?.label} />
                    </ReviewSection>

                    <ReviewSection title="Contact Details">
                      <ReviewItem label="Email" value={formData.email + (isEmailVerified ? ' ✓' : '')} />
                      <ReviewItem label="Phone" value={formData.phone} />
                      <ReviewItem label="Address" value={`${formData.address}, ${formData.city}`} />
                      {formData.website && <ReviewItem label="Website" value={formData.website} />}
                      <ReviewItem label="Monthly Sales" value={MONTHLY_SALES_RANGES.find(r => r.value === formData.monthlySales)?.label} />
                    </ReviewSection>

                    <ReviewSection title="Documents">
                      <div className="space-y-1">
                        {documents.businessLicense && <div className="flex items-center gap-2 text-sm text-green-600"><BsCheckCircle size={14} /> Business License</div>}
                        {documents.taxIdDocument && <div className="flex items-center gap-2 text-sm text-green-600"><BsCheckCircle size={14} /> Tax ID Document</div>}
                        {documents.idProof && <div className="flex items-center gap-2 text-sm text-green-600"><BsCheckCircle size={14} /> Owner ID Proof</div>}
                        {documents.bankStatement && <div className="flex items-center gap-2 text-sm text-green-600"><BsCheckCircle size={14} /> Bank Statement</div>}
                      </div>
                    </ReviewSection>

                    <motion.div variants={fadeUp} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          name="agreeTerms"
                          id="agreeTerms"
                          checked={formData.agreeTerms}
                          onChange={handleChange}
                          className="w-4 h-4 mt-0.5 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <label htmlFor="agreeTerms" className="text-sm text-gray-700">
                          I confirm that all information is accurate and I agree to the
                          <button type="button" className="mx-1 text-blue-600 hover:underline">
                            Terms of Service
                          </button>
                          and
                          <button type="button" className="mx-1 text-blue-600 hover:underline">
                            Privacy Policy
                          </button>
                        </label>
                      </div>
                      {errors.agreeTerms && (
                        <p className="flex items-center gap-1 mt-1 text-sm text-red-500">
                          <IoWarningOutline size={14} />
                          {errors.agreeTerms}
                        </p>
                      )}
                    </motion.div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Navigation ───────────────────────────────────────────────── */}
            <div className="flex justify-between pt-4 border-t border-gray-200">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <FaArrowLeft size={12} />
                  Back
                </button>
              )}

              {currentStep < 5 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={currentStep === 4 && !isEmailVerified}
                  className={`
                    flex items-center gap-2 px-5 py-2 ml-auto text-sm font-medium text-white rounded-lg
                    ${(currentStep === 4 && !isEmailVerified)
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700'
                    }
                  `}
                >
                  Continue
                  <FaArrowRight size={12} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading || !formData.agreeTerms || !isEmailVerified || isSubmitting}
                  className="px-6 py-2 ml-auto text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="inline-block w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
                      Submitting...
                    </span>
                  ) : (
                    'Submit Application'
                  )}
                </button>
              )}
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SellerRegistrationModal;