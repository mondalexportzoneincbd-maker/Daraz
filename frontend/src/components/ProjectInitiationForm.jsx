import React, { useState, useContext, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import {
  User,
  FileText,
  CheckCircle2,
  Upload,
  X as XIcon,
  ArrowRight,
  ArrowLeft,
  Calendar,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Phone,
  Mail,
  Shield,
  Eye,
  EyeOff,
  Send,
  Download,
  Clock,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Camera,
  Edit3,
  Sparkles,
  Search,
  Filter,
  Star,
  Award,
  Zap,
  Target,
  TrendingUp,
  Heart,
  Bookmark,
  Share2,
  Video,
  Mic,
  Play,
  Pause,
  Paperclip,
  Smartphone,
  RotateCcw,
  DownloadCloud,
  Briefcase,
  DollarSign,
  Calendar as CalendarIcon,
  Flag,
  FileCode,
  ShoppingCart,
  Palette,
  Megaphone,
  Settings,
  Database,
  Wrench
} from 'lucide-react';

// --- Enhanced Config ---
const projectTypes = [
  'Web Development',
  'Mobile App Development',
  'E-commerce Solution',
  'Custom Software',
  'UI/UX Design',
  'Digital Marketing',
  'IT Consulting',
  'System Integration',
  'Data Analytics',
  'Other'
];

const budgetRanges = [
  'Under $1,000',
  '$1,000 - $5,000',
  '$5,000 - $10,000',
  '$10,000 - $25,000',
  '$25,000 - $50,000',
  '$50,000+'
];

const timelines = [
  'Urgent (1-2 weeks)',
  'Short (2-4 weeks)',
  'Medium (1-3 months)',
  'Long (3-6 months)',
  'Flexible'
];

const priorities = [
  { value: 'low', label: 'Low Priority', color: 'gray' },
  { value: 'medium', label: 'Medium Priority', color: 'blue' },
  { value: 'high', label: 'High Priority', color: 'orange' },
  { value: 'urgent', label: 'Urgent', color: 'red' }
];

const contactPreferences = [
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'phone', label: 'Phone Call', icon: Phone },
  { value: 'video', label: 'Video Call', icon: Video },
  { value: 'any', label: 'Any Method', icon: Settings }
];

const STEPS = [
  { key: "basic", label: "Project Basics", icon: Target },
  { key: "details", label: "Project Details", icon: FileText },
  { key: "requirements", label: "Requirements", icon: BarChart3 },
  { key: "attachments", label: "Attachments", icon: Paperclip },
  { key: "review", label: "Review", icon: CheckCircle2 },
];

// --- Enhanced Utils ---
const formatBytes = (bytes) => {
  if (bytes === 0 || !bytes) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
};

const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validatePhone = (phone) => {
  return /^(\+8801\d{9}|01\d{9})$/.test(phone);
};

const generateId = () => Math.random().toString(36).substr(2, 9);

// --- Modern UI Components ---
const FloatingInput = ({
  id,
  label,
  type = "text",
  value,
  onChange,
  required,
  error,
  icon: Icon,
  helperText,
  props = {},
}) => (
  <div className="relative">
    {Icon && (
      <div className="absolute text-gray-400 -translate-y-1/2 left-4 top-1/2">
        <Icon size={18} />
      </div>
    )}
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      className={[
        "peer w-full rounded-2xl border px-4 pt-5 pb-2.5 bg-white/80 backdrop-blur-sm",
        "border-gray-200/80 shadow-sm transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
        "hover:border-gray-300",
        Icon ? "pl-11" : "",
        error ? "border-red-300 focus:ring-red-400" : "",
      ].join(" ")}
      {...props}
    />
    <label
      htmlFor={id}
      className={[
        "pointer-events-none absolute left-4 top-2.5 text-sm text-gray-500 transition-all duration-200",
        "peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-blue-600",
        value ? "top-2.5 text-xs text-blue-600" : "",
        Icon ? "left-11" : "",
      ].join(" ")}
    >
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    {helperText && !error && <p className="mt-1 text-xs text-gray-500">{helperText}</p>}
  </div>
);

const Select = ({ id, label, value, onChange, options, required, error, icon: Icon, helperText }) => (
  <div className="space-y-1">
    <label htmlFor={id} className="text-sm font-medium text-gray-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute text-gray-400 -translate-y-1/2 left-4 top-1/2">
          <Icon size={18} />
        </div>
      )}
      <select
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        className={[
          "w-full rounded-2xl border px-4 py-2.5 bg-white/80 backdrop-blur-sm appearance-none transition-all duration-200",
          "border-gray-200/80 shadow-sm",
          "focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
          "hover:border-gray-300",
          Icon ? "pl-11" : "",
          error ? "border-red-300 focus:ring-red-400" : "",
        ].join(" ")}
      >
        <option value="" disabled>
          Select…
        </option>
        {options.map((option) => (
          <option key={option.value || option} value={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
      <div className="absolute text-gray-400 -translate-y-1/2 pointer-events-none right-4 top-1/2">
        <ChevronDown size={18} />
      </div>
    </div>
    {error && <p className="text-xs text-red-600">{error}</p>}
    {helperText && !error && <p className="text-xs text-gray-500">{helperText}</p>}
  </div>
);

const FileUpload = ({ onDropFiles, previewEl, error, clearFile, accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip,.mp4,.mov,.avi", maxSize = 50, label = "Attach Files" }) => {
  const dropRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    onDropFiles(file);
  };

  return (
    <div>
      <label className="text-sm font-medium text-gray-700">
        {label} {<span className="text-red-500">*</span>}
      </label>
      <div
        ref={dropRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={[
          "flex flex-col items-center justify-center gap-3 px-4 py-8 mt-2 text-center border-2 border-dashed rounded-2xl transition-all duration-300",
          isDragging ? "border-blue-500 bg-blue-50/50" : "border-gray-300 bg-gray-50/50",
          "hover:border-gray-400 hover:bg-gray-100/50",
        ].join(" ")}
      >
        <div className="p-3 bg-white rounded-full shadow-sm">
          <Upload size={24} className="text-blue-600" />
        </div>
        <p className="text-sm text-gray-600">
          Drag & drop file here, or{" "}
          <label
            htmlFor="file-upload"
            className="font-semibold text-blue-700 underline cursor-pointer hover:text-blue-800"
          >
            browse
          </label>
        </p>
        <p className="text-xs text-gray-500">
          PDF, DOC, Images, Videos, ZIP (max {maxSize}MB)
        </p>

        <input
          id="file-upload"
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onDropFiles(e.target.files?.[0])}
        />

        <div className="flex items-center gap-3">
          {previewEl}
          <span className="text-sm text-gray-700 max-w-[240px] truncate">
            {previewEl ? "File selected" : "No file selected"}
          </span>

          {previewEl && (
            <button
              type="button"
              onClick={clearFile}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs transition-colors border border-gray-200 rounded-lg hover:bg-gray-100"
              aria-label="Remove selected file"
            >
              <XIcon size={14} /> Remove
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};

const VideoUpload = ({ onRecord, recordedVideo, clearRecording, error }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks = [];

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const file = new File([blob], 'project-overview.webm', {
          type: 'video/webm'
        });
        onRecord(file);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(time => time + 1);
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div>
      <label className="text-sm font-medium text-gray-700">
        Video Overview (Optional)
      </label>
      <div className="mt-2 space-y-4">
        {!recordedVideo ? (
          <div className="p-6 text-center border-2 border-gray-300 border-dashed rounded-2xl bg-gray-50/50">
            <div className="flex flex-col items-center gap-4">
              <Video size={32} className="text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Record a short video overview
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Explain your project vision and requirements (max 3 minutes)
                </p>
              </div>

              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex items-center gap-2 px-4 py-2 text-white transition-colors bg-red-500 rounded-lg hover:bg-red-600"
                >
                  <Mic size={16} />
                  Start Recording
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-red-600">
                    <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
                    <span className="font-medium">Recording... {formatTime(recordingTime)}</span>
                  </div>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    className="w-full max-w-xs rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex items-center gap-2 px-4 py-2 text-white transition-colors bg-gray-600 rounded-lg hover:bg-gray-700"
                  >
                    <Pause size={16} />
                    Stop Recording
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-2xl bg-gray-50/50">
            <Video size={24} className="text-green-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">Video recorded</p>
              <p className="text-xs text-gray-500">Ready to submit with your project</p>
            </div>
            <button
              type="button"
              onClick={clearRecording}
              className="px-3 py-1 text-sm text-gray-600 transition-colors border border-gray-300 rounded-lg hover:bg-gray-100"
            >
              Re-record
            </button>
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};

const ProjectTypeCard = ({ type, isSelected, onSelect, icon: Icon }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    className={[
      "border-2 rounded-2xl p-5 cursor-pointer transition-all duration-200",
      isSelected ? "border-blue-500 bg-blue-50/50 shadow-md" : "border-gray-200 bg-white/80 hover:border-gray-300",
    ].join(" ")}
    onClick={() => onSelect(type)}
  >
    <div className="flex items-center gap-3">
      <div className="p-2 bg-blue-100 rounded-lg">
        <Icon size={20} className="text-blue-600" />
      </div>
      <div>
        <h4 className="font-semibold text-gray-900">{type}</h4>
        <p className="mt-1 text-sm text-gray-600">
          {type === 'Web Development' && 'Custom websites and web applications'}
          {type === 'Mobile App Development' && 'iOS and Android applications'}
          {type === 'E-commerce Solution' && 'Online stores and payment systems'}
          {type === 'Custom Software' && 'Tailored business solutions'}
          {type === 'UI/UX Design' && 'User interface and experience design'}
          {type === 'Digital Marketing' && 'SEO, social media, and campaigns'}
          {type === 'IT Consulting' && 'Technical guidance and strategy'}
          {type === 'System Integration' && 'Connecting existing systems'}
          {type === 'Data Analytics' && 'Data insights and visualization'}
          {type === 'Other' && 'Describe your specific needs'}
        </p>
      </div>
      <div className={[
        "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ml-auto",
        isSelected ? "bg-blue-500 border-blue-500" : "border-gray-300"
      ].join(" ")}>
        {isSelected && <CheckCircle2 size={14} className="text-white" />}
      </div>
    </div>
  </motion.div>
);

// --- Enhanced Main Component ---
const ProjectInitiationForm = ({ onClose, onSubmit }) => {
  const { backendUrl } = useContext(ShopContext);

  const [formData, setFormData] = useState({
    projectTitle: '',
    projectType: '',
    budgetRange: '',
    timeline: '',
    description: '',
    requirements: '',
    attachments: [],
    contactPreference: 'email',
    priority: 'medium',
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    website: '',
    videoOverview: null,
    agreeToTerms: false,
    subscribeUpdates: false,
  });

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [globalError, setGlobalError] = useState("");
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
  const [timeEstimate, setTimeEstimate] = useState("3-5 minutes");
  const [savedProgress, setSavedProgress] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Auto-save form progress
  useEffect(() => {
    const saveProgress = setTimeout(() => {
      localStorage.setItem('projectInitiationProgress', JSON.stringify({
        formData,
        step,
        timestamp: Date.now()
      }));
      setSavedProgress(true);
      setTimeout(() => setSavedProgress(false), 2000);
    }, 2000);

    return () => clearTimeout(saveProgress);
  }, [formData, step]);

  // Load saved progress on component mount
  useEffect(() => {
    const saved = localStorage.getItem('projectInitiationProgress');
    if (saved) {
      try {
        const { formData: savedFormData, step: savedStep, timestamp } = JSON.parse(saved);
        // Only load if saved within last 7 days
        if (Date.now() - timestamp < 7 * 24 * 60 * 60 * 1000) {
          setFormData(savedFormData);
          setStep(savedStep);
        }
      } catch (error) {
        console.error('Error loading saved progress:', error);
      }
    }
  }, []);

  const setField = (name, value) => {
    setFormData((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  // Enhanced validation
  const validate = (targetStep = step) => {
    const e = {};
    const f = formData;

    if (targetStep === 0) {
      if (!f.projectTitle.trim()) e.projectTitle = "Project title is required";
      if (!f.projectType) e.projectType = "Please select a project type";
      if (!f.companyName.trim()) e.companyName = "Company name is required";
      if (!f.contactPerson.trim()) e.contactPerson = "Contact person is required";
      if (!validateEmail(f.email)) e.email = "Invalid email address";
      if (f.phone && !validatePhone(f.phone)) e.phone = "Use +8801XXXXXXXXX or 01XXXXXXXXX";
    }

    if (targetStep === 1) {
      if (!f.budgetRange) e.budgetRange = "Please select a budget range";
      if (!f.timeline) e.timeline = "Please select a timeline";
      if (!f.priority) e.priority = "Please select priority level";
    }

    if (targetStep === 2) {
      if (!f.description.trim()) e.description = "Project description is required";
      if (f.description.trim().length < 50) e.description = "Please write at least 50 characters";
    }

    if (targetStep === 3) {
      if (f.attachments.length === 0) e.attachments = "Please attach at least one file";
      if (!f.agreeToTerms) e.agreeToTerms = "You must agree to the terms";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate(step)) {
      setTimeout(() => {
        const firstError = document.querySelector('[class*="error"]');
        firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const back = () => setStep((s) => Math.max(s - 1, 0));

  const goToStep = (stepIndex) => {
    if (stepIndex < step) {
      setStep(stepIndex);
    }
  };

  const onDropFiles = (file) => {
    if (!file) return;
    const ok = /(\.pdf|\.doc|\.docx|\.jpg|\.jpeg|\.png|\.zip|\.mp4|\.mov|\.avi)$/i.test(file.name) && file.size <= 50 * 1024 * 1024;
    if (!ok) {
      setErrors((p) => ({
        ...p,
        attachments: "File must be PDF/DOC/Images/Video/ZIP up to 50MB",
      }));
      return;
    }

    setField("attachments", [...formData.attachments, file]);
  };

  const clearFile = (index) => {
    const newAttachments = [...formData.attachments];
    newAttachments.splice(index, 1);
    setField("attachments", newAttachments);
  };

  const clearVideo = () => {
    setField("videoOverview", null);
  };

  const previewEls = useMemo(() => {
    return formData.attachments.map((file, index) => (
      <div key={index} className="flex items-center gap-2 px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white/80">
        <FileText size={16} className="text-blue-600" />
        <span>{file.name} • {formatBytes(file.size)}</span>
        <button
          type="button"
          onClick={() => clearFile(index)}
          className="text-gray-400 hover:text-red-600"
        >
          <XIcon size={14} />
        </button>
      </div>
    ));
  }, [formData.attachments]);

  const videoPreviewEl = useMemo(() => {
    if (!formData.videoOverview) return null;
    return (
      <div className="flex items-center gap-2 px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white/80">
        <Video size={16} className="text-green-600" />
        <span>{formData.videoOverview.name} • {formatBytes(formData.videoOverview.size)}</span>
      </div>
    );
  }, [formData.videoOverview]);

  // Filter project types based on search
  const filteredProjectTypes = useMemo(() => {
    return projectTypes.filter(type =>
      type.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const projectTypeIcons = {
    'Web Development': Globe,
    'Mobile App Development': Smartphone,
    'E-commerce Solution': ShoppingCart,
    'Custom Software': Settings,
    'UI/UX Design': Palette,
    'Digital Marketing': Megaphone,
    'IT Consulting': Briefcase,
    'System Integration': Wrench,
    'Data Analytics': Database,
    'Other': FileCode
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setGlobalError("");
    setSuccessMessage("");

    // Final validation
    if (!validate(3)) {
      setStep(3);
      setTimeout(() => {
        const firstError = document.querySelector('[class*="error"]');
        firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    const data = new FormData();

    // Log form data for debugging
    console.log("📤 SUBMITTING FORM DATA:", formData);
    console.log("📎 ATTACHMENTS:", formData.attachments);
    console.log("🎥 VIDEO:", formData.videoOverview);

    // Append all form fields
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'attachments' && Array.isArray(value)) {
        // Append each attachment file
        value.forEach((file, index) => {
          data.append('attachments', file);
        });
      } else if (key === 'videoOverview' && value) {
        // Append video file
        data.append('videoOverview', value);
      } else if (value !== null && value !== undefined) {
        // Append other fields
        data.append(key, value);
      }
    });

    try {
      setIsSubmitting(true);
      console.log("🚀 SENDING REQUEST TO:", `${backendUrl}/api/projects/create`);

      const res = await axios.post(`${backendUrl}/api/projects/create`, data, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 30000,
      });

      if (res.data?.success) {
        setSuccessMessage("Your project has been submitted successfully! 🎉 We'll contact you within 24 hours.");
        setShowSuccessAnimation(true);

        // Clear saved progress
        localStorage.removeItem('projectInitiationProgress');

        // Reset form after success
        setTimeout(() => {
          setFormData({
            projectTitle: '',
            projectType: '',
            budgetRange: '',
            timeline: '',
            description: '',
            requirements: '',
            attachments: [],
            contactPreference: 'email',
            priority: 'medium',
            companyName: '',
            contactPerson: '',
            email: '',
            phone: '',
            website: '',
            videoOverview: null,
            agreeToTerms: false,
            subscribeUpdates: false,
          });
          setErrors({});
          setStep(0);
          setShowSuccessAnimation(false);
          if (onSubmit) onSubmit(res.data);
        }, 4000);
      } else {
        setGlobalError(res.data?.message || "Submission failed. Please try again.");
      }
    } catch (err) {
      console.error("❌ SUBMISSION ERROR:", err);
      console.error("❌ ERROR RESPONSE:", err.response?.data);

      if (err.response?.data?.errors) {
        setGlobalError(`Validation failed: ${err.response.data.errors.join(', ')}`);
      } else {
        setGlobalError(
          err.response?.data?.message ||
          err.message ||
          "Network error. Please check your connection and try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step content components
  const StepHeader = ({ index }) => {
    const Icon = STEPS[index].icon;
    return (
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-12 h-12 text-white shadow-lg rounded-xl bg-gradient-to-br from-blue-500 to-purple-600">
          <Icon size={24} />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{STEPS[index].label}</h3>
          <p className="text-sm text-gray-500">
            {index === 0 && "Tell us about your project and company"}
            {index === 1 && "Set budget, timeline, and priorities"}
            {index === 2 && "Describe your project in detail"}
            {index === 3 && "Add supporting documents and files"}
            {index === 4 && "Review all information before submitting"}
          </p>
        </div>
      </div>
    );
  };

  const steps = [
    {
      key: "basic",
      content: (
        <>
          <StepHeader index={0} />

          {/* Search Bar */}
          <div className="p-4 mb-6 border shadow-sm bg-white/80 backdrop-blur-sm rounded-2xl border-gray-200/80">
            <div className="relative">
              <Search className="absolute text-gray-400 -translate-y-1/2 left-3 top-1/2" size={18} />
              <input
                type="text"
                placeholder="Search project types..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-6">
            <FloatingInput
              id="projectTitle"
              label="Project Title"
              value={formData.projectTitle}
              onChange={(e) => setField("projectTitle", e.target.value)}
              required
              error={errors.projectTitle}
              icon={Target}
              helperText="A clear, descriptive title for your project"
            />

            <div>
              <label className="block mb-4 text-sm font-medium text-gray-700">
                Project Type <span className="text-red-500">*</span>
              </label>
              <div className="space-y-3">
                {filteredProjectTypes.map(type => {
                  const Icon = projectTypeIcons[type];
                  return (
                    <ProjectTypeCard
                      key={type}
                      type={type}
                      isSelected={formData.projectType === type}
                      onSelect={setField.bind(null, 'projectType')}
                      icon={Icon}
                    />
                  );
                })}
              </div>
              {errors.projectType && (
                <p className="mt-2 text-sm text-red-600">{errors.projectType}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FloatingInput
                id="companyName"
                label="Company Name"
                value={formData.companyName}
                onChange={(e) => setField("companyName", e.target.value)}
                required
                error={errors.companyName}
                icon={Briefcase}
              />
              <FloatingInput
                id="contactPerson"
                label="Contact Person"
                value={formData.contactPerson}
                onChange={(e) => setField("contactPerson", e.target.value)}
                required
                error={errors.contactPerson}
                icon={User}
              />
              <FloatingInput
                id="email"
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setField("email", e.target.value)}
                required
                error={errors.email}
                icon={Mail}
              />
              <FloatingInput
                id="phone"
                label="Phone (Optional)"
                value={formData.phone}
                onChange={(e) => setField("phone", e.target.value)}
                error={errors.phone}
                icon={Phone}
                props={{ inputMode: "tel", placeholder: "+8801XXXXXXXXX" }}
              />
            </div>

            <FloatingInput
              id="website"
              label="Website (Optional)"
              value={formData.website}
              onChange={(e) => setField("website", e.target.value)}
              icon={Globe}
              props={{ placeholder: "https://yourcompany.com" }}
            />
          </div>
        </>
      ),
    },
    {
      key: "details",
      content: (
        <>
          <StepHeader index={1} />
          <div className="space-y-6">
            <div>
              <label className="block mb-4 text-sm font-medium text-gray-700">
                Budget Range <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {budgetRanges.map(range => (
                  <label
                    key={range}
                    className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${formData.budgetRange === range
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                      } ${errors.budgetRange ? 'border-red-500' : ''}`}
                  >
                    <input
                      type="radio"
                      name="budgetRange"
                      value={range}
                      checked={formData.budgetRange === range}
                      onChange={(e) => setField("budgetRange", e.target.value)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-3 text-sm font-medium text-gray-700">{range}</span>
                  </label>
                ))}
              </div>
              {errors.budgetRange && (
                <p className="mt-2 text-sm text-red-600">{errors.budgetRange}</p>
              )}
            </div>

            <div>
              <label className="block mb-4 text-sm font-medium text-gray-700">
                Expected Timeline <span className="text-red-500">*</span>
              </label>
              <div className="space-y-3">
                {timelines.map(timeline => (
                  <label
                    key={timeline}
                    className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${formData.timeline === timeline
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                      } ${errors.timeline ? 'border-red-500' : ''}`}
                  >
                    <input
                      type="radio"
                      name="timeline"
                      value={timeline}
                      checked={formData.timeline === timeline}
                      onChange={(e) => setField("timeline", e.target.value)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-3 text-sm font-medium text-gray-700">{timeline}</span>
                  </label>
                ))}
              </div>
              {errors.timeline && (
                <p className="mt-2 text-sm text-red-600">{errors.timeline}</p>
              )}
            </div>

            <Select
              id="priority"
              label="Project Priority"
              value={formData.priority}
              onChange={(e) => setField("priority", e.target.value)}
              options={priorities}
              required
              error={errors.priority}
              icon={Flag}
            />

            <Select
              id="contactPreference"
              label="Preferred Contact Method"
              value={formData.contactPreference}
              onChange={(e) => setField("contactPreference", e.target.value)}
              options={contactPreferences}
              icon={Phone}
            />
          </div>
        </>
      ),
    },
    {
      key: "requirements",
      content: (
        <>
          <StepHeader index={2} />
          <div className="space-y-6">
            <div>
              <label className="mb-2 text-sm font-medium text-gray-700">
                Project Description <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <textarea
                  rows={6}
                  value={formData.description}
                  onChange={(e) => setField("description", e.target.value)}
                  className={[
                    "w-full rounded-2xl border px-4 py-3 bg-white/80 backdrop-blur-sm pr-11 transition-all duration-200",
                    "border-gray-200/80 shadow-sm",
                    "focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                    "hover:border-gray-300",
                    errors.description ? "border-red-300 focus:ring-red-400" : "",
                  ].join(" ")}
                  placeholder="Describe your project in detail. Include goals, target audience, key features, and any specific requirements..."
                  required
                />
                <div className="absolute right-4 top-3.5 text-gray-400">
                  <Edit3 size={18} />
                </div>
              </div>
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">{errors.description}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                {formData.description.length}/2000 characters •
                {formData.description.length < 50 ? " Write more to help us understand your needs" : " Good detail"}
              </p>
            </div>

            <div>
              <label className="mb-2 text-sm font-medium text-gray-700">
                Specific Requirements & Technical Details
              </label>
              <textarea
                rows={4}
                value={formData.requirements}
                onChange={(e) => setField("requirements", e.target.value)}
                className="w-full px-4 py-3 border rounded-2xl border-gray-200/80 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="List any specific technical requirements, integrations, platforms, technologies, or constraints..."
              />
            </div>
          </div>
        </>
      ),
    },
    {
      key: "attachments",
      content: (
        <>
          <StepHeader index={3} />
          <div className="space-y-6">
            <FileUpload
              onDropFiles={onDropFiles}
              previewEl={
                <div className="flex flex-wrap gap-2">
                  {previewEls}
                </div>
              }
              error={errors.attachments}
              clearFile={clearFile}
              label="Project Documents & Files"
              helperText="Upload specifications, designs, reference materials, or any relevant documents"
            />

            <VideoUpload
              onRecord={(file) => setField("videoOverview", file)}
              recordedVideo={formData.videoOverview}
              clearRecording={clearVideo}
            />

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={(e) => setField("agreeToTerms", e.target.checked)}
                  className="w-4 h-4 mt-1 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="agreeToTerms" className="text-sm text-gray-700">
                  I agree to the{" "}
                  <a href="#" className="text-blue-600 underline hover:text-blue-800">
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a href="#" className="text-blue-600 underline hover:text-blue-800">
                    Privacy Policy
                  </a>
                  <span className="text-red-500">*</span>
                </label>
              </div>

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="subscribeUpdates"
                  checked={formData.subscribeUpdates}
                  onChange={(e) => setField("subscribeUpdates", e.target.checked)}
                  className="w-4 h-4 mt-1 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="subscribeUpdates" className="text-sm text-gray-700">
                  Send me project updates, tips, and relevant service offerings
                </label>
              </div>

              {errors.agreeToTerms && (
                <p className="text-xs text-red-600">{errors.agreeToTerms}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div className="px-4 py-3 text-blue-800 border border-blue-100 rounded-xl bg-blue-50">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>Detailed info helps us provide accurate quotes</span>
                </div>
              </div>
              <div className="px-4 py-3 border rounded-xl bg-amber-50 text-amber-800 border-amber-100">
                <div className="flex items-center gap-2">
                  <Shield size={16} />
                  <span>Your project details are confidential and secure</span>
                </div>
              </div>
            </div>
          </div>
        </>
      ),
    },
    {
      key: "review",
      content: (
        <>
          <StepHeader index={4} />
          <div className="space-y-6">
            {/* Project Summary */}
            <div className="p-6 border border-blue-200 rounded-2xl bg-blue-50/50">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-gray-900">{formData.projectTitle}</h4>
                  <p className="text-sm text-gray-600">{formData.projectType}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">{formData.budgetRange}</div>
                  <div className="text-xs text-gray-500">Budget</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              {[
                ["Company Name", formData.companyName],
                ["Contact Person", formData.contactPerson],
                ["Email", formData.email],
                ["Phone", formData.phone || "Not provided"],
                ["Website", formData.website || "Not provided"],
                ["Project Type", formData.projectType],
                ["Budget Range", formData.budgetRange],
                ["Timeline", formData.timeline],
                ["Priority", formData.priority ? priorities.find(p => p.value === formData.priority)?.label : ""],
                ["Contact Preference", formData.contactPreference ? contactPreferences.find(c => c.value === formData.contactPreference)?.label : ""],
              ].map(([k, v]) => (
                <div key={k} className="p-4 border border-gray-200 rounded-2xl bg-gray-50/30">
                  <p className="text-xs tracking-wide text-gray-500 uppercase">{k}</p>
                  <p className="mt-1 font-medium">{v || "—"}</p>
                </div>
              ))}

              <div className="p-4 border border-gray-200 rounded-2xl bg-gray-50/30 sm:col-span-2">
                <p className="text-xs tracking-wide text-gray-500 uppercase">Project Description</p>
                <p className="mt-2 font-medium whitespace-pre-wrap">
                  {formData.description || "—"}
                </p>
              </div>

              {formData.requirements && (
                <div className="p-4 border border-gray-200 rounded-2xl bg-gray-50/30 sm:col-span-2">
                  <p className="text-xs tracking-wide text-gray-500 uppercase">Specific Requirements</p>
                  <p className="mt-2 font-medium whitespace-pre-wrap">
                    {formData.requirements}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-2xl bg-gray-50/30 sm:col-span-2">
                <p className="text-xs tracking-wide text-gray-500 uppercase min-w-24">Attachments</p>
                {previewEls.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {previewEls}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-amber-600">
                    <FileText size={16} />
                    <span>No files attached</span>
                  </div>
                )}
              </div>

              {formData.videoOverview && (
                <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-2xl bg-gray-50/30 sm:col-span-2">
                  <p className="text-xs tracking-wide text-gray-500 uppercase min-w-24">Video Overview</p>
                  {videoPreviewEl}
                </div>
              )}
            </div>

            <div className="p-4 border border-blue-200 rounded-2xl bg-blue-50">
              <div className="flex items-center gap-3">
                <Shield size={20} className="text-blue-600" />
                <p className="text-sm text-blue-700">
                  By submitting, you agree to our privacy policy and consent to your project details being processed for quotation purposes.
                </p>
              </div>
            </div>
          </div>
        </>
      ),
    },
  ];

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen px-4 py-8 bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 sm:py-12">
      {/* Success Animation */}
      <AnimatePresence>
        {showSuccessAnimation && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-md p-8 mx-4 text-center bg-white shadow-2xl rounded-2xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full"
              >
                <CheckCircle2 size={32} className="text-green-600" />
              </motion.div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Project Submitted!</h3>
              <p className="mb-6 text-gray-600">{successMessage}</p>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 0.5, duration: 2 }}
                className="h-1 overflow-hidden bg-green-200 rounded-full"
              >
                <div className="h-full bg-green-600"></div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-6xl mx-auto">
        {/* Enhanced Header */}
        <div className="flex flex-col gap-6 mb-8 text-center">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-bold text-gray-900 sm:text-4xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text"
            >
              Start Your Project
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-2 text-lg text-gray-600"
            >
              Tell us about your project and we'll get back to you with a tailored solution
            </motion.p>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-gray-200/80">
                <Clock size={14} className="text-blue-600" />
                <span className="text-sm text-gray-600">Takes about {timeEstimate}</span>
              </div>
              {savedProgress && (
                <motion.span
                  className="flex items-center gap-1 px-3 py-1 text-sm text-green-600 border border-green-200 rounded-full bg-green-50"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <CheckCircle2 size={14} />
                  Progress saved
                </motion.span>
              )}
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-gray-200/80">
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <span>Step {step + 1} of {STEPS.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Progress Section */}
        <div className="w-full p-6 mb-8 border shadow-sm bg-white/80 backdrop-blur-sm border-gray-200/80 rounded-2xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">Project Submission Progress</span>
            <span className="text-sm font-semibold text-blue-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-3 overflow-hidden bg-gray-200 rounded-full">
            <motion.div
              className="h-3 rounded-full shadow-sm bg-gradient-to-r from-blue-500 to-purple-600"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>

          {/* Interactive Step Indicators */}
          <div className="flex items-center justify-between mt-4">
            {STEPS.map((s, i) => (
              <button
                key={s.key}
                onClick={() => goToStep(i)}
                disabled={i > step}
                className="flex flex-col items-center group"
              >
                <div className={[
                  "flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 relative",
                  i < step ? "bg-green-500 text-white shadow-sm" :
                    i === step ? "bg-blue-500 text-white shadow-lg ring-4 ring-blue-200" :
                      "bg-gray-100 text-gray-400",
                  i <= step ? "cursor-pointer hover:scale-110" : "cursor-not-allowed"
                ].join(" ")}>
                  {i < step ? <CheckCircle2 size={14} /> : i + 1}

                  {/* Connection line */}
                  {i < STEPS.length - 1 && (
                    <div className={[
                      "absolute top-1/2 left-full w-8 h-0.5 -translate-y-1/2",
                      i < step ? "bg-green-500" : "bg-gray-200"
                    ].join(" ")}></div>
                  )}
                </div>
                <span className={[
                  "mt-2 text-xs hidden sm:block transition-all duration-200 max-w-20 text-center",
                  i === step ? "text-blue-600 font-semibold" :
                    i < step ? "text-green-600 font-medium" : "text-gray-500"
                ].join(" ")}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Form */}
        <motion.form
          onSubmit={handleSubmit}
          className="w-full overflow-hidden border shadow-xl bg-white/80 backdrop-blur-sm border-gray-200/80 rounded-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {/* Form content */}
          <div className="p-6 sm:p-8">
            {/* Global messages */}
            {globalError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-4 py-3 mb-6 text-sm text-red-700 border border-red-200 bg-red-50 rounded-xl"
              >
                <div className="flex items-center gap-2">
                  <XIcon size={16} />
                  {globalError}
                </div>
              </motion.div>
            )}

            {/* Steps content */}
            <div className="relative min-h-[400px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={STEPS[step].key}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {steps[step].content}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Enhanced Navigation buttons */}
            <div className="flex items-center justify-between gap-3 pt-6 mt-8 border-t border-gray-200/80">
              <button
                type="button"
                onClick={back}
                disabled={step === 0 || isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-3 font-medium text-gray-700 transition-all border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 hover:shadow-sm"
              >
                <ArrowLeft size={18} />
                Back
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-white transition-all shadow-lg rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 hover:shadow-xl active:scale-95"
                >
                  Continue
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-white transition-all shadow-lg rounded-xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-95 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Submit Project
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Enhanced Form footer */}
          <div className="flex flex-col gap-4 px-6 py-4 text-xs text-gray-500 border-t border-gray-200/80 bg-gray-50/50 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-blue-500" />
              <span>Your project information is secure and encrypted</span>
            </div>
            <div className="flex items-center gap-4">
              <button type="button" className="text-gray-500 transition-colors hover:text-gray-700">
                Privacy Policy
              </button>
              <button type="button" className="text-gray-500 transition-colors hover:text-gray-700">
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem('projectInitiationProgress');
                  window.location.reload();
                }}
                className="text-gray-500 transition-colors hover:text-red-600"
              >
                Clear Progress
              </button>
            </div>
          </div>
        </motion.form>

        {/* Quick Actions Footer */}
        <motion.div
          className="flex flex-wrap items-center justify-center gap-4 mt-8 text-sm text-gray-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <button className="flex items-center gap-2 transition-colors hover:text-blue-600">
            <DownloadCloud size={16} />
            <span>Save as PDF</span>
          </button>
          <button className="flex items-center gap-2 transition-colors hover:text-blue-600">
            <Bookmark size={16} />
            <span>Bookmark Project</span>
          </button>
          <button className="flex items-center gap-2 transition-colors hover:text-blue-600">
            <Share2 size={16} />
            <span>Share with Team</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default ProjectInitiationForm;