import React, { useMemo, useState, useEffect } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import { motion, AnimatePresence } from 'framer-motion';

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

// Constants
const genders = ['Male', 'Female', 'Other'];
const govtIdTypes = ['NID', 'PASSPORT', 'DRIVING LICENCE'];
const marital = ['Single', 'Married', 'Divorced', 'Widowed'];

// All world countries except Israel
const countries = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina', 'Armenia', 'Australia', 'Austria',
  'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia',
  'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia',
  'Cameroon', 'Canada', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo', 'Costa Rica',
  'Côte d\'Ivoire', 'Croatia', 'Cuba', 'Cyprus', 'Czech Republic', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini', 'Ethiopia', 'Fiji', 'Finland',
  'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau',
  'Guyana', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Italy', 'Jamaica',
  'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Korea, North', 'Korea, South', 'Kosovo', 'Kuwait', 'Kyrgyzstan',
  'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar',
  'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia',
  'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal',
  'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palau',
  'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania',
  'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa', 'San Marino',
  'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia',
  'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname',
  'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste', 'Togo', 'Tonga',
  'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine', 'United Arab Emirates',
  'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan', 'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam', 'Yemen',
  'Zambia', 'Zimbabwe'
].sort();

// Professional UI Components
const Input = ({ label, name, value, onChange, type = 'text', required = true, placeholder = '', icon: Icon = null }) => (
  <div className="relative">
    {Icon && (
      <div className="absolute text-gray-400 -translate-y-1/2 left-3 top-1/2">
        <Icon size={16} />
      </div>
    )}
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      placeholder={placeholder}
      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${Icon ? 'pl-9' : ''}`}
    />
    <label className="absolute px-1 text-xs text-gray-500 bg-white -top-2 left-2">
      {label} {required && <span className="text-red-500">*</span>}
      {!required && <span className="text-xs text-gray-400"> (Optional)</span>}
    </label>
  </div>
);

const Select = ({ label, name, value, onChange, options, required = true }) => (
  <div className="relative">
    <select
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    >
      <option value="">Select {label}</option>
      {options.map((opt) => {
        const optionValue = typeof opt === 'string' ? opt : opt.value;
        const optionLabel = typeof opt === 'string' ? opt : opt.label;
        return (
          <option key={optionValue} value={optionValue}>{optionLabel}</option>
        );
      })}
    </select>
    <label className="absolute px-1 text-xs text-gray-500 bg-white -top-2 left-2">
      {label} {required && <span className="text-red-500">*</span>}
      {!required && <span className="text-xs text-gray-400"> (Optional)</span>}
    </label>
    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
);

const FileUpload = ({ label, name, onChange, fileName, required = true, accept = "image/*,.pdf" }) => (
  <div className={`p-4 text-center transition-colors border-2 border-dashed rounded-lg ${fileName ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-blue-500'}`}>
    <input
      type="file"
      name={name}
      onChange={onChange}
      accept={accept}
      required={required}
      className="hidden"
      id={name}
    />
    <label htmlFor={name} className="cursor-pointer">
      <div className="flex flex-col items-center gap-2">
        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
        <span className="text-sm text-gray-600">{label}</span>
        <span className="text-xs text-gray-400">Click to upload or drag and drop</span>
        {fileName ? (
          <span className="max-w-full text-xs font-medium text-green-700 break-all">Uploaded: {fileName}</span>
        ) : required ? (
          <span className="text-xs text-red-500">* Required</span>
        ) : (
          <span className="text-xs text-gray-400">(Optional)</span>
        )}
      </div>
    </label>
  </div>
);

const Section = ({ title, icon: Icon, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="p-6 mb-6 bg-white border border-gray-100 shadow-sm rounded-xl"
  >
    <div className="flex items-center justify-between pb-2 mb-4 border-b border-gray-200">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-5 h-5 text-blue-600" />}
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      </div>
      <span className="text-xs text-red-500">* Required fields</span>
    </div>
    {children}
  </motion.div>
);

const LoadingSpinner = () => (
  <div className="flex items-center justify-center">
    <div className="w-6 h-6 border-2 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
  </div>
);

const Alert = ({ type, message, onClose }) => {
  const colors = {
    success: 'bg-green-50 border-green-500 text-green-800',
    error: 'bg-red-50 border-red-500 text-red-800',
    info: 'bg-blue-50 border-blue-500 text-blue-800'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`p-3 mb-4 border-l-4 rounded-r-lg ${colors[type]}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm">{message}</span>
        {onClose && (
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default function ApplyJobForm() {
  const token = localStorage.getItem('token');
  const userEmail = localStorage.getItem('userEmail') || '';
  const [auth, setAuth] = useState({ email: '', password: '' });
  const [positions, setPositions] = useState([]);
  const [positionId, setPositionId] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [currentSection, setCurrentSection] = useState(0);
  const [form, setForm] = useState({
    givenName: '', middleName: '', familyName: '', gender: '',
    citizenship: '', doubleCitizenship: '', countryOfResidence: '',
    govtIdType: '', govtIdNumber: '', govtIdIssueDate: '', govtIdExpiryDate: '',
    govtIdCountryOfIssue: '', dateOfBirth: '', maritalStatus: '',
    countryOfBirth: '', placeOfBirth: '', streetAddress: '', houseNumber: '',
    city: '', village: '', postalCode: '', country: '', telephone: '',
    mobile: '', emergencyName: '', emergencyEmail: '', emergencyPhone: '',
    emergencyRelation: '', motivation: ''
  });
  const [files, setFiles] = useState({});
  const [education, setEducation] = useState({
    secondary: { institutionName: '', programmeName: '', awardedQualification: '', expectedGraduation: '', country: '', city: '' },
    higher_secondary: { institutionName: '', programmeName: '', awardedQualification: '', expectedGraduation: '', country: '', city: '' }
  });

  const loggedIn = !!token;
  const autoEmail = useMemo(() => userEmail || auth.email, [userEmail, auth.email]);

  useEffect(() => {
    if (loggedIn) loadPositions();
  }, [loggedIn]);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const login = async () => {
    if (!auth.email || !auth.password) {
      showAlert('error', 'Please enter both email and password');
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/user/login`, auth, { withCredentials: true });
      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userEmail', auth.email);
        showAlert('success', 'Login successful!');
        setTimeout(() => location.reload(), 1000);
      } else {
        showAlert('error', data.message || 'Login failed');
      }
    } catch (error) {
      showAlert('error', error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/api/user/logout`, {}, { withCredentials: true });
      localStorage.removeItem('token');
      localStorage.removeItem('userEmail');
      showAlert('success', 'Logged out successfully');
      setTimeout(() => location.reload(), 1000);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const loadPositions = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/api/user/apply/positions`);
      setPositions(data.positions || []);
      if (data.positions?.length > 0) {
        showAlert('success', 'Positions loaded successfully');
      }
    } catch (error) {
      showAlert('error', 'Failed to load positions');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    // Required fields (all except: middleName, houseNumber, emergencyEmail)
    const requiredFields = [
      'givenName', 'familyName', 'gender', 'dateOfBirth', 'maritalStatus',
      'citizenship', 'doubleCitizenship', 'countryOfResidence', 'countryOfBirth', 'placeOfBirth',
      'govtIdType', 'govtIdNumber', 'govtIdIssueDate', 'govtIdExpiryDate', 'govtIdCountryOfIssue',
      'streetAddress', 'village', 'city', 'postalCode', 'country', 'telephone', 'mobile',
      'emergencyName', 'emergencyPhone', 'emergencyRelation', 'motivation'
    ];

    for (const field of requiredFields) {
      if (!form[field] || form[field].trim() === '') {
        const fieldLabel = field.replace(/([A-Z])/g, ' $1').toLowerCase();
        showAlert('error', `Please fill in ${fieldLabel}`);
        return false;
      }
    }

    if (!positionId) {
      showAlert('error', 'Please select a position');
      return false;
    }

    // Check all required files (all files are mandatory)
    const requiredFiles = ['formalPhoto', 'certificate', 'idDocument', 'cv'];
    for (const file of requiredFiles) {
      if (!files[file]) {
        const fileLabels = {
          formalPhoto: 'Formal Photo',
          certificate: 'SSC & HSC Certificate',
          idDocument: 'Government ID',
          cv: 'CV/Resume'
        };
        showAlert('error', `Please upload ${fileLabels[file]}`);
        return false;
      }
    }

    // Check education fields
    const educationLevels = ['secondary', 'higher_secondary'];
    for (const level of educationLevels) {
      const edu = education[level];
      if (!edu.institutionName || !edu.programmeName || !edu.awardedQualification || !edu.expectedGraduation || !edu.country || !edu.city) {
        showAlert('error', `Please complete all education fields for ${level === 'secondary' ? 'Secondary' : 'Higher Secondary'} education`);
        return false;
      }
    }

    return true;
  };

  const submit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    const fd = new FormData();
    fd.append('positionId', positionId);
    fd.append('motivation', form.motivation);
    fd.append('personalInfo', JSON.stringify({ ...form, email: autoEmail }));
    fd.append('contacts', JSON.stringify({
      streetAddress: form.streetAddress, houseNumber: form.houseNumber,
      city: form.city, village: form.village, postalCode: form.postalCode,
      country: form.country, telephone: form.telephone, mobile: form.mobile
    }));
    fd.append('emergencyContact', JSON.stringify({
      name: form.emergencyName, email: form.emergencyEmail,
      phone: form.emergencyPhone, relation: form.emergencyRelation
    }));
    fd.append('education', JSON.stringify([
      { stage: 'secondary', ...education.secondary },
      { stage: 'higher_secondary', ...education.higher_secondary }
    ]));

    ['formalPhoto', 'certificate', 'idDocument', 'cv'].forEach((k) => {
      if (files[k]) fd.append(k, files[k]);
    });

    try {
      const { data } = await axios.post(`${API}/api/user/apply/submit`, fd, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubmitted(data.application);
      showAlert('success', 'Application submitted successfully!');
      setCurrentSection(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      showAlert('error', error.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    if (!submitted) return;
    
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPos = 20;
    
    // Add formal photo if available
    if (submitted.personalInfo?.formalPhoto) {
      try {
        const photoUrl = `${API}${submitted.personalInfo.formalPhoto}`;
        const response = await fetch(photoUrl);
        const blob = await response.blob();
        const reader = new FileReader();
        
        await new Promise((resolve) => {
          reader.onloadend = () => {
            const imgData = reader.result;
            // Add photo in top-left corner (10, 10, width: 40, height: 45)
            pdf.addImage(imgData, 'JPEG', 10, 10, 40, 45);
            resolve();
          };
          reader.readAsDataURL(blob);
        });
      } catch (error) {
        console.error('Error loading photo:', error);
      }
    }
    
    // Header - Company Name
    pdf.setFillColor(66, 133, 244);
    pdf.rect(0, 0, pageWidth, 50, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.text('JOB APPLICATION FORM', pageWidth / 2, 30, { align: 'center' });
    pdf.setFontSize(10);
    pdf.text('Official Application Document', pageWidth / 2, 42, { align: 'center' });
    
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(11);
    yPos = 65;
    
    // Application Header
    pdf.setFillColor(240, 240, 240);
    pdf.rect(55, 10, pageWidth - 65, 45, 'F');
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(9);
    pdf.text(`Application ID: ${submitted._id?.slice(-8) || 'N/A'}`, 60, 20);
    pdf.text(`Date: ${new Date(submitted.createdAt).toLocaleDateString()}`, 60, 28);
    pdf.text(`Status: ${submitted.status?.toUpperCase() || 'PENDING'}`, 60, 36);
    pdf.text(`Position: ${submitted.positionTitle || 'N/A'}`, 60, 44);
    
    yPos = 65;
    
    // Personal Information Section
    pdf.setFillColor(66, 133, 244);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text('1. PERSONAL INFORMATION', 15, yPos + 6);
    
    yPos += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'bold');
    pdf.text('Full Name:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(`${submitted.personalInfo?.givenName || ''} ${submitted.personalInfo?.middleName || ''} ${submitted.personalInfo?.familyName || ''}`, 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Gender:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.gender || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Date of Birth:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.dateOfBirth || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Marital Status:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.maritalStatus || 'N/A', 65, yPos);
    
    yPos += 15;
    
    // Contact Information Section
    pdf.setFillColor(66, 133, 244);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text('2. CONTACT INFORMATION', 15, yPos + 6);
    
    yPos += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'bold');
    pdf.text('Email:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.email || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Mobile:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.contacts?.mobile || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Telephone:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.contacts?.telephone || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Address:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(`${submitted.contacts?.streetAddress || ''}, ${submitted.contacts?.houseNumber || ''}, ${submitted.contacts?.village || ''}, ${submitted.contacts?.city || ''}, ${submitted.contacts?.postalCode || ''}, ${submitted.contacts?.country || ''}`, 65, yPos);
    
    yPos += 15;
    
    // Citizenship Section
    pdf.setFillColor(66, 133, 244);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text('3. CITIZENSHIP INFORMATION', 15, yPos + 6);
    
    yPos += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'bold');
    pdf.text('Citizenship:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.citizenship || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Dual Citizenship:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.doubleCitizenship || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Country of Residence:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.countryOfResidence || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Place of Birth:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(`${submitted.personalInfo?.placeOfBirth || ''}, ${submitted.personalInfo?.countryOfBirth || ''}`, 65, yPos);
    
    yPos += 15;
    
    // Government ID Section
    pdf.setFillColor(66, 133, 244);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text('4. GOVERNMENT IDENTIFICATION', 15, yPos + 6);
    
    yPos += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'bold');
    pdf.text('ID Type:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.govtIdType || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('ID Number:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.govtIdNumber || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Issue Date:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.govtIdIssueDate || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Expiry Date:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.govtIdExpiryDate || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Country of Issue:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.govtIdCountryOfIssue || 'N/A', 65, yPos);
    
    yPos += 15;
    
    // Emergency Contact Section
    pdf.setFillColor(66, 133, 244);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text('5. EMERGENCY CONTACT', 15, yPos + 6);
    
    yPos += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'bold');
    pdf.text('Contact Name:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.emergencyContact?.name || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Relationship:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.emergencyContact?.relation || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Phone:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.emergencyContact?.phone || 'N/A', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Email:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.emergencyContact?.email || 'Not provided', 65, yPos);
    
    yPos += 15;
    
    // Education Section
    pdf.setFillColor(66, 133, 244);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text('6. EDUCATION BACKGROUND', 15, yPos + 6);
    
    yPos += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    
    if (submitted.education && submitted.education.length > 0) {
      for (let i = 0; i < submitted.education.length; i++) {
        const edu = submitted.education[i];
        pdf.setFont(undefined, 'bold');
        pdf.text(`${edu.stage === 'secondary' ? 'Secondary' : 'Higher Secondary'} Education:`, 15, yPos);
        yPos += 6;
        pdf.setFont(undefined, 'normal');
        pdf.text(`Institution: ${edu.institutionName || 'N/A'}`, 20, yPos);
        yPos += 5;
        pdf.text(`Programme: ${edu.programmeName || 'N/A'}`, 20, yPos);
        yPos += 5;
        pdf.text(`Qualification: ${edu.awardedQualification || 'N/A'}`, 20, yPos);
        yPos += 5;
        pdf.text(`Year: ${edu.expectedGraduation || 'N/A'}`, 20, yPos);
        yPos += 5;
        pdf.text(`Location: ${edu.city || ''}, ${edu.country || 'N/A'}`, 20, yPos);
        yPos += 10;
      }
    } else {
      pdf.text('No education information provided', 20, yPos);
      yPos += 10;
    }
    
    // Check if we need a new page
    if (yPos > pageHeight - 100) {
      pdf.addPage();
      yPos = 20;
    }
    
    // Motivation Section
    pdf.setFillColor(66, 133, 244);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text('7. MOTIVATION & COVER LETTER', 15, yPos + 6);
    
    yPos += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    const motivation = submitted.motivation || 'Not provided';
    const splitMotivation = pdf.splitTextToSize(motivation, pageWidth - 30);
    pdf.text(splitMotivation, 15, yPos);
    yPos += splitMotivation.length * 5 + 10;
    
    // Check if we need a new page for documents
    if (yPos > pageHeight - 60) {
      pdf.addPage();
      yPos = 20;
    }
    
    // Documents Section
    pdf.setFillColor(66, 133, 244);
    pdf.rect(10, yPos, pageWidth - 20, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text('8. SUBMITTED DOCUMENTS', 15, yPos + 6);
    
    yPos += 15;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'bold');
    pdf.text('Formal Photo:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.personalInfo?.formalPhoto ? '✓ Uploaded' : '✗ Not uploaded', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('SSC/HSC Certificate:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.documents?.certificate ? '✓ Uploaded' : '✗ Not uploaded', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('Government ID:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.documents?.idDocument ? '✓ Uploaded' : '✗ Not uploaded', 65, yPos);
    
    yPos += 8;
    pdf.setFont(undefined, 'bold');
    pdf.text('CV/Resume:', 15, yPos);
    pdf.setFont(undefined, 'normal');
    pdf.text(submitted.documents?.cv ? '✓ Uploaded' : '✗ Not uploaded', 65, yPos);
    
    yPos += 20;
    
    // Footer
    pdf.setDrawColor(200, 200, 200);
    pdf.line(10, pageHeight - 20, pageWidth - 10, pageHeight - 20);
    pdf.setFontSize(8);
    pdf.setTextColor(128, 128, 128);
    pdf.text(`Generated on ${new Date().toLocaleString()}`, pageWidth / 2, pageHeight - 12, { align: 'center' });
    pdf.text('This is an official job application document', pageWidth / 2, pageHeight - 6, { align: 'center' });
    
    pdf.save(`Job_Application_${submitted.personalInfo?.familyName || 'Applicant'}_${Date.now()}.pdf`);
    showAlert('success', 'PDF downloaded successfully!');
  };

  const sections = [
    { title: 'Personal Information', fields: ['givenName', 'middleName', 'familyName', 'gender', 'dateOfBirth', 'maritalStatus'] },
    { title: 'Citizenship & Location', fields: ['citizenship', 'doubleCitizenship', 'countryOfResidence', 'countryOfBirth', 'placeOfBirth'] },
    { title: 'Government ID', fields: ['govtIdType', 'govtIdNumber', 'govtIdIssueDate', 'govtIdExpiryDate', 'govtIdCountryOfIssue'] },
    { title: 'Address & Contact', fields: ['streetAddress', 'houseNumber', 'village', 'city', 'postalCode', 'country', 'telephone', 'mobile'] },
    { title: 'Emergency Contact', fields: ['emergencyName', 'emergencyEmail', 'emergencyPhone', 'emergencyRelation'] }
  ];

  // Define optional fields
  const optionalFields = ['middleName', 'houseNumber', 'emergencyEmail'];

  if (submitted) {
    return (
      <div className="min-h-screen px-4 py-8 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-8 text-center bg-white shadow-xl rounded-2xl"
          >
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="mb-2 text-2xl font-bold text-gray-800">Application Submitted!</h2>
            <p className="mb-6 text-gray-600">
              Thank you for applying for the position of <strong>{submitted.positionTitle}</strong>.
              Our team will review your application and get back to you soon.
            </p>
            <div className="space-y-3">
              <button
                onClick={downloadPDF}
                className="w-full px-6 py-3 font-semibold text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Download Application PDF
              </button>
              <button
                onClick={() => setSubmitted(null)}
                className="w-full px-6 py-3 font-semibold text-blue-600 transition-colors border border-blue-600 rounded-lg hover:bg-blue-50"
              >
                Submit Another Application
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8 text-center"
        >
          <h1 className="mb-2 text-3xl font-bold text-gray-800">Job Application Portal</h1>
          <p className="text-gray-600">Submit your application to join our team</p>
          <div className="mt-2 text-sm">
            <span className="text-red-600">*</span> Required fields |
            <span className="ml-1 text-gray-400">(Optional) fields are not mandatory</span>
          </div>
        </motion.div>

        {/* Alerts */}
        <AnimatePresence>
          {alert && (
            <Alert
              type={alert.type}
              message={alert.message}
              onClose={() => setAlert(null)}
            />
          )}
        </AnimatePresence>

        {/* Auth Section */}
        {!loggedIn ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 bg-white shadow-lg rounded-xl"
          >
            <h2 className="mb-4 text-xl font-semibold text-gray-800">Login to Continue</h2>
            <div className="space-y-4">
              <Input
                label="Email Address"
                name="email"
                type="email"
                value={auth.email}
                onChange={(e) => setAuth({ ...auth, email: e.target.value })}
                required
              />
              <Input
                label="Password"
                name="password"
                type="password"
                value={auth.password}
                onChange={(e) => setAuth({ ...auth, password: e.target.value })}
                required
              />
              <button
                onClick={login}
                disabled={loading}
                className="w-full px-6 py-3 font-semibold text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? <LoadingSpinner /> : 'Login'}
              </button>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Header with Logout */}
            <div className="flex items-center justify-between p-4 mb-6 bg-white rounded-lg shadow-sm">
              <div>
                <span className="text-sm text-gray-600">Logged in as:</span>
                <span className="ml-2 font-semibold text-gray-800">{autoEmail}</span>
              </div>
              <button
                onClick={logout}
                className="px-4 py-2 text-red-600 transition-colors border border-red-600 rounded-lg hover:bg-red-50"
              >
                Logout
              </button>
            </div>

            {/* Position Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 mb-6 bg-white shadow-lg rounded-xl"
            >
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <Select
                    label="Position"
                    name="position"
                    value={positionId}
                    onChange={(e) => setPositionId(e.target.value)}
                    options={positions.map((p) => ({ value: p.id, label: p.title }))}
                    required
                  />
                </div>
                <button
                  onClick={loadPositions}
                  disabled={loading}
                  className="px-4 py-2 text-white transition-colors bg-gray-600 rounded-lg hover:bg-gray-700"
                >
                  {loading ? <LoadingSpinner /> : 'Refresh'}
                </button>
              </div>
            </motion.div>

            {/* Application Form */}
            {positionId && (
              <>
                {/* Section Navigation */}
                <div className="flex gap-2 pb-2 mb-6 overflow-x-auto">
                  {sections.map((section, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSection(idx)}
                      className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${currentSection === idx
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                      {section.title}
                    </button>
                  ))}
                </div>

                {/* Form Sections */}
                <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
                  <AnimatePresence mode="wait">
                    {sections.map((section, idx) => (
                      currentSection === idx && (
                        <Section key={idx} title={section.title}>
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {section.fields.map(field => {
                              const fieldLabels = {
                                givenName: 'Given Name', middleName: 'Middle Name', familyName: 'Family Name',
                                gender: 'Gender', dateOfBirth: 'Date of Birth', maritalStatus: 'Marital Status',
                                citizenship: 'Citizenship', doubleCitizenship: 'Dual Citizenship',
                                countryOfResidence: 'Country of Residence', countryOfBirth: 'Country of Birth',
                                placeOfBirth: 'Place of Birth', govtIdType: 'Government ID Type',
                                govtIdNumber: 'ID Number', govtIdIssueDate: 'Issue Date',
                                govtIdExpiryDate: 'Expiry Date', govtIdCountryOfIssue: 'Country of Issue',
                                streetAddress: 'Street Address', houseNumber: 'House Number',
                                village: 'Village/Area', city: 'City', postalCode: 'Postal Code',
                                country: 'Country', telephone: 'Telephone', mobile: 'Mobile Number',
                                emergencyName: 'Contact Name', emergencyEmail: 'Contact Email',
                                emergencyPhone: 'Contact Phone', emergencyRelation: 'Relationship'
                              };

                              // Check if field is optional
                              const isOptional = optionalFields.includes(field);

                              if (field === 'gender') {
                                return (
                                  <Select
                                    key={field}
                                    label={fieldLabels[field]}
                                    name={field}
                                    value={form[field]}
                                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                    options={genders}
                                    required={!isOptional}
                                  />
                                );
                              }
                              if (field === 'maritalStatus') {
                                return (
                                  <Select
                                    key={field}
                                    label={fieldLabels[field]}
                                    name={field}
                                    value={form[field]}
                                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                    options={marital}
                                    required={!isOptional}
                                  />
                                );
                              }
                              if (['citizenship', 'doubleCitizenship', 'countryOfResidence', 'countryOfBirth', 'govtIdCountryOfIssue', 'country'].includes(field)) {
                                return (
                                  <Select
                                    key={field}
                                    label={fieldLabels[field]}
                                    name={field}
                                    value={form[field]}
                                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                    options={countries}
                                    required={!isOptional}
                                  />
                                );
                              }
                              if (field === 'govtIdType') {
                                return (
                                  <Select
                                    key={field}
                                    label={fieldLabels[field]}
                                    name={field}
                                    value={form[field]}
                                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                    options={govtIdTypes}
                                    required={!isOptional}
                                  />
                                );
                              }
                              if (field === 'dateOfBirth' || field === 'govtIdIssueDate' || field === 'govtIdExpiryDate') {
                                return (
                                  <Input
                                    key={field}
                                    label={fieldLabels[field]}
                                    name={field}
                                    type="date"
                                    value={form[field]}
                                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                    required={!isOptional}
                                  />
                                );
                              }
                              return (
                                <Input
                                  key={field}
                                  label={fieldLabels[field]}
                                  name={field}
                                  value={form[field]}
                                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                  required={!isOptional}
                                />
                              );
                            })}
                          </div>
                        </Section>
                      )
                    ))}
                  </AnimatePresence>

                  {/* Education Section */}
                  <Section title="Education" icon={() => null}>
                    <div className="space-y-6">
                      {[
                        { key: 'secondary', title: 'Secondary Education (SSC or equivalent)' },
                        { key: 'higher_secondary', title: 'Higher Secondary Education (HSC or equivalent)' }
                      ].map((entry) => (
                        <div key={entry.key} className="p-4 border border-gray-200 rounded-lg">
                          <h4 className="mb-4 font-semibold text-gray-700">{entry.title}</h4>
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <Input
                              label="Institution Name"
                              name={`${entry.key}-institutionName`}
                              value={education[entry.key].institutionName}
                              onChange={(e) => setEducation({
                                ...education,
                                [entry.key]: { ...education[entry.key], institutionName: e.target.value }
                              })}
                              required
                            />
                            <Input
                              label="Programme/Group"
                              name={`${entry.key}-programmeName`}
                              value={education[entry.key].programmeName}
                              onChange={(e) => setEducation({
                                ...education,
                                [entry.key]: { ...education[entry.key], programmeName: e.target.value }
                              })}
                              required
                            />
                            <Input
                              label="Awarded Qualification"
                              name={`${entry.key}-awardedQualification`}
                              value={education[entry.key].awardedQualification}
                              onChange={(e) => setEducation({
                                ...education,
                                [entry.key]: { ...education[entry.key], awardedQualification: e.target.value }
                              })}
                              required
                            />
                            <Input
                              label="Expected/Completed Year"
                              name={`${entry.key}-expectedGraduation`}
                              type="date"
                              value={education[entry.key].expectedGraduation}
                              onChange={(e) => setEducation({
                                ...education,
                                [entry.key]: { ...education[entry.key], expectedGraduation: e.target.value }
                              })}
                              required
                            />
                            <Select
                              label="Country"
                              name={`${entry.key}-country`}
                              value={education[entry.key].country}
                              onChange={(e) => setEducation({
                                ...education,
                                [entry.key]: { ...education[entry.key], country: e.target.value }
                              })}
                              options={countries}
                              required
                            />
                            <Input
                              label="City"
                              name={`${entry.key}-city`}
                              value={education[entry.key].city}
                              onChange={(e) => setEducation({
                                ...education,
                                [entry.key]: { ...education[entry.key], city: e.target.value }
                              })}
                              required
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Section>

                  {/* Motivation Section */}
                  <Section title="Motivation & Cover Letter" icon={() => null}>
                    <textarea
                      value={form.motivation}
                      onChange={(e) => setForm({ ...form, motivation: e.target.value })}
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Tell us why you're interested in this position and what makes you a great candidate..."
                      required
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      {form.motivation.length} characters minimum
                    </p>
                  </Section>

                  {/* File Uploads Section - All Required */}
                  <Section title="Documents" icon={() => null}>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FileUpload
                        label="Formal Photo (Passport size)"
                        name="formalPhoto"
                        onChange={(e) => setFiles({ ...files, formalPhoto: e.target.files[0] })}
                        accept="image/*"
                        fileName={files.formalPhoto?.name}
                        required
                      />
                      <FileUpload
                        label="SSC & HSC Certificate"
                        name="certificate"
                        onChange={(e) => setFiles({ ...files, certificate: e.target.files[0] })}
                        accept=".pdf,.jpg,.jpeg,.png"
                        fileName={files.certificate?.name}
                        required
                      />
                      <FileUpload
                        label="Government ID (NID/Passport)"
                        name="idDocument"
                        onChange={(e) => setFiles({ ...files, idDocument: e.target.files[0] })}
                        accept=".pdf,.jpg,.jpeg,.png"
                        fileName={files.idDocument?.name}
                        required
                      />
                      <FileUpload
                        label="CV/Resume"
                        name="cv"
                        onChange={(e) => setFiles({ ...files, cv: e.target.files[0] })}
                        accept=".pdf,.doc,.docx"
                        fileName={files.cv?.name}
                        required
                      />
                    </div>
                  </Section>

                  {/* Submit Button */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="sticky p-4 mt-6 bg-white rounded-lg shadow-lg bottom-4"
                  >
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full px-6 py-3 font-semibold text-white transition-all rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
                    >
                      {loading ? <LoadingSpinner /> : 'Submit Application'}
                    </button>
                  </motion.div>
                </form>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}