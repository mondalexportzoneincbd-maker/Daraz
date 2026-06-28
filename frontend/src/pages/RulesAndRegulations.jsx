// pages/RulesAndRegulations.jsx
import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  
  IoShieldCheckmarkOutline,
  IoLockClosedOutline,
  IoCardOutline,
  IoReturnDownBackOutline,
  IoPeopleOutline,
  IoDocumentTextOutline,
  IoAlertCircleOutline,
  IoCheckmarkCircle,
  IoCloseCircle,
  
  IoNewspaperOutline,
  IoScaleOutline,
  
  IoTimeOutline,
  
  IoGlobeOutline,
  IoPrintOutline,
  
  IoSearchOutline,
  
  IoRibbonOutline,
  IoCashOutline,
  IoWalletOutline,
  IoIdCardOutline,
  
  IoCloudUploadOutline,
  
  IoImagesOutline,
  
  IoDocumentLockOutline,
  IoDocumentAttachOutline,
  
  IoStarOutline,
  
  IoFlagOutline,
  
  IoPeopleCircleOutline,
  IoHandLeftOutline,
  IoServerOutline,
  IoFlameOutline,
  IoHeadsetOutline,
  IoStorefrontOutline,
  IoHeartOutline,
  IoWallet,
  IoCard,
  IoCash,
  
  IoServer,
  
} from 'react-icons/io5';
import {
  FaFacebook,
  FaTwitter,
  FaLinkedin,
  FaWhatsapp,
  FaTelegram,
  FaEnvelope
} from 'react-icons/fa';
import {
  TbTruckDelivery,
  TbTruckReturn,
  TbTruckLoading,
  TbTruck
} from 'react-icons/tb';
import {
  MdOutlineLocalShipping,
  MdOutlineDeliveryDining,
  MdOutlineInventory,
  MdOutlineSecurity
} from 'react-icons/md';
import {
  BsTruck,
  BsTruckFront,
  BsTruckFlatbed,
  BsBoxSeam,
  BsShieldCheck,
  BsShieldLock,
  BsShieldShaded
} from 'react-icons/bs';

const RulesAndRegulations = () => {
  const { theme } = useContext(ShopContext);
  const [activeSection, setActiveSection] = useState('overview');
  const [expandedSections, setExpandedSections] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [showLastUpdated, setShowLastUpdated] = useState(false);

  // Toggle section expansion
  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  // Theme styles
  const themeStyles = {
    light: {
      bg: 'bg-gray-50',
      card: 'bg-white',
      border: 'border-gray-200',
      text: {
        primary: 'text-gray-900',
        secondary: 'text-gray-600',
        muted: 'text-gray-500'
      },
      hover: 'hover:bg-gray-50',
      active: 'bg-orange-50 text-orange-600 border-orange-200',
      badge: {
        info: 'bg-blue-100 text-blue-700',
        warning: 'bg-yellow-100 text-yellow-700',
        success: 'bg-green-100 text-green-700',
        error: 'bg-red-100 text-red-700'
      },
      input: 'bg-white border-gray-300 focus:border-orange-500 focus:ring-orange-500',
      button: {
        primary: 'bg-orange-500 hover:bg-orange-600 text-white',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      }
    }
  };

  const currentTheme = themeStyles.light; // Using light theme only

  // Navigation sections with corrected icons
  const sections = [
    { id: 'overview', label: 'Overview', icon: IoNewspaperOutline },
    { id: 'terms', label: 'Terms of Use', icon: IoDocumentTextOutline },
    { id: 'privacy', label: 'Privacy Policy', icon: IoLockClosedOutline },
    { id: 'seller', label: 'Seller Rules', icon: IoStorefrontOutline },
    { id: 'buyer', label: 'Buyer Rules', icon: IoPeopleOutline },
    { id: 'payment', label: 'Payment Policy', icon: IoCardOutline },
    { id: 'shipping', label: 'Shipping Policy', icon: BsTruck },
    { id: 'returns', label: 'Returns & Refunds', icon: TbTruckReturn },
    { id: 'prohibited', label: 'Prohibited Items', icon: IoAlertCircleOutline },
    { id: 'dispute', label: 'Dispute Resolution', icon: IoScaleOutline },
    { id: 'intellectual', label: 'Intellectual Property', icon: IoRibbonOutline },
    { id: 'code', label: 'Code of Conduct', icon: IoPeopleCircleOutline }
  ];

  // Last updated dates
  const lastUpdated = {
    overview: 'March 1, 2026',
    terms: 'February 15, 2026',
    privacy: 'February 28, 2026',
    seller: 'January 20, 2026',
    buyer: 'January 20, 2026',
    payment: 'February 10, 2026',
    shipping: 'February 5, 2026',
    returns: 'February 5, 2026',
    prohibited: 'March 1, 2026',
    dispute: 'January 15, 2026',
    intellectual: 'February 20, 2026',
    code: 'February 25, 2026'
  };

  // Rules content
  const rulesContent = {
    overview: {
      title: "Welcome to Oikkora",
      description: "Your trusted marketplace for quality products and services",
      lastUpdated: "March 1, 2026",
      content: [
        {
          title: "Our Commitment",
          text: "Oikkora is committed to providing a safe, fair, and transparent marketplace for all users. These rules and regulations govern your use of our platform and services."
        },
        {
          title: "Who We Are",
          text: "Oikkora is an online marketplace that connects buyers and sellers across Bangladesh and internationally. We facilitate transactions, provide payment processing, and ensure quality standards."
        },
        {
          title: "Acceptance of Terms",
          text: "By accessing or using Oikkora, you agree to be bound by these rules and regulations. If you do not agree to any part, please discontinue use immediately."
        },
        {
          title: "Updates to Rules",
          text: "We may update these rules periodically. Continued use after changes constitutes acceptance. Major changes will be notified via email or platform notifications."
        }
      ],
      stats: [
        { label: "Active Users", value: "2.5M+", icon: IoPeopleOutline },
        { label: "Sellers", value: "50K+", icon: IoStorefrontOutline },
        { label: "Transactions", value: "10M+", icon: IoCardOutline },
        { label: "Countries Served", value: "25+", icon: IoGlobeOutline }
      ]
    },
    terms: {
      title: "Terms of Use",
      description: "General terms governing your use of Oikkora platform",
      lastUpdated: "February 15, 2026",
      sections: [
        {
          id: 'account',
          title: 'Account Registration',
          icon: IoPeopleOutline,
          rules: [
            'You must be at least 18 years old to create an account',
            'Provide accurate and complete information',
            'Maintain the security of your account credentials',
            'Notify us immediately of any unauthorized access',
            'One person can only have one account',
            'Accounts are non-transferable'
          ]
        },
        {
          id: 'conduct',
          title: 'User Conduct',
          icon: IoHandLeftOutline,
          rules: [
            'Treat other users with respect',
            'No harassment, hate speech, or discrimination',
            'No fraudulent or misleading activities',
            'No spamming or unsolicited advertising',
            'Respect intellectual property rights',
            'Comply with all applicable laws'
          ]
        },
        {
          id: 'content',
          title: 'Content Guidelines',
          icon: IoDocumentTextOutline,
          rules: [
            'All content must be accurate and truthful',
            'No offensive, obscene, or inappropriate content',
            'Respect copyright and trademark laws',
            'No misleading product descriptions',
            'No unauthorized promotional content',
            'Images must accurately represent products'
          ]
        },
        {
          id: 'termination',
          title: 'Account Termination',
          icon: IoCloseCircle,
          rules: [
            'We reserve the right to suspend or terminate accounts',
            'Violation of terms may result in permanent ban',
            'Users may delete their accounts at any time',
            'Terminated users cannot create new accounts',
            'We may retain data as required by law'
          ]
        }
      ]
    },
    privacy: {
      title: "Privacy Policy",
      description: "How we collect, use, and protect your personal information",
      lastUpdated: "February 28, 2026",
      sections: [
        {
          title: "Information We Collect",
          icon: IoDocumentAttachOutline,
          items: [
            { label: "Personal Information", desc: "Name, email, phone, address, date of birth" },
            { label: "Payment Information", desc: "Credit card details, bank accounts (encrypted)" },
            { label: "Transaction Data", desc: "Purchase history, preferences, reviews" },
            { label: "Technical Data", desc: "IP address, browser type, device information" },
            { label: "Location Data", desc: "Shipping addresses, delivery locations" }
          ]
        },
        {
          title: "How We Use Your Information",
          icon: IoServerOutline,
          items: [
            { label: "Service Delivery", desc: "Process orders, provide customer support" },
            { label: "Improvement", desc: "Enhance user experience, develop new features" },
            { label: "Marketing", desc: "Send promotions (with consent), personalized recommendations" },
            { label: "Security", desc: "Prevent fraud, ensure platform safety" },
            { label: "Legal Compliance", desc: "Meet regulatory requirements" }
          ]
        },
        {
          title: "Data Protection",
          icon: IoShieldCheckmarkOutline,
          items: [
            { label: "Encryption", desc: "256-bit SSL encryption for all sensitive data" },
            { label: "Access Control", desc: "Strict internal access controls" },
            { label: "Regular Audits", desc: "Third-party security audits" },
            { label: "Data Minimization", desc: "We only collect necessary data" },
            { label: "Retention Policy", desc: "Data retained only as long as needed" }
          ]
        },
        {
          title: "Your Rights",
          icon: IoDocumentLockOutline,
          items: [
            { label: "Access", desc: "Request a copy of your data" },
            { label: "Correction", desc: "Update inaccurate information" },
            { label: "Deletion", desc: "Request data deletion (right to be forgotten)" },
            { label: "Portability", desc: "Receive your data in portable format" },
            { label: "Objection", desc: "Opt-out of marketing communications" }
          ]
        }
      ]
    },
    seller: {
      title: "Seller Rules & Guidelines",
      description: "Complete guide for sellers on Oikkora platform",
      lastUpdated: "January 20, 2026",
      badges: [
        { type: 'success', text: 'Verified Seller' },
        { type: 'warning', text: 'Pending Verification' },
        { type: 'info', text: 'Top Rated Seller' },
        { type: 'error', text: 'Under Review' }
      ],
      categories: [
        {
          title: "Seller Eligibility",
          icon: IoIdCardOutline,
          rules: [
            "Must be 18 years or older",
            "Valid business registration or tax ID",
            "Bank account for payouts",
            "Government-issued ID verification",
            "No prior marketplace bans",
            "Valid email and phone number"
          ]
        },
        {
          title: "Product Listings",
          icon: IoImagesOutline,
          rules: [
            "Accurate product descriptions",
            "Clear, high-quality images (minimum 3)",
            "Correct pricing and availability",
            "No misleading titles or descriptions",
            "Specify condition (new/used)",
            "Include all relevant specifications"
          ]
        },
        {
          title: "Pricing Rules",
          icon: IoCashOutline,
          rules: [
            "All prices in BDT or USD",
            "Include all applicable taxes",
            "No price manipulation",
            "Clear shipping costs",
            "No hidden fees",
            "Competitive pricing encouraged"
          ]
        },
        {
          title: "Order Fulfillment",
          icon: BsBoxSeam,
          rules: [
            "Process orders within 24 hours",
            "Provide tracking information",
            "Use reliable shipping partners",
            "Proper packaging required",
            "Meet promised delivery times",
            "Communicate delays immediately"
          ]
        },
        {
          title: "Customer Service",
          icon: IoHeadsetOutline,
          rules: [
            "Respond within 24 hours",
            "Professional communication",
            "Honor return policies",
            "Resolve disputes amicably",
            "No abusive language",
            "Maintain high satisfaction rating"
          ]
        },
        {
          title: "Prohibited Actions",
          icon: IoCloseCircle,
          rules: [
            "No fake reviews",
            "No price gouging",
            "No counterfeit products",
            "No dropshipping violations",
            "No unauthorized dropshipping",
            "No manipulating search results"
          ]
        }
      ]
    },
    buyer: {
      title: "Buyer Rules & Guidelines",
      description: "Essential information for buyers on Oikkora",
      lastUpdated: "January 20, 2026",
      categories: [
        {
          title: "Account Responsibility",
          icon: IoPeopleOutline,
          rules: [
            "Keep login credentials secure",
            "Don't share account details",
            "Report unauthorized access",
            "Update personal information",
            "Verify contact details",
            "One account per person"
          ]
        },
        {
          title: "Purchasing Guidelines",
          icon: IoCardOutline,
          rules: [
            "Read product descriptions carefully",
            "Check seller ratings and reviews",
            "Verify shipping costs and times",
            "Understand return policies",
            "Keep order confirmations",
            "Track your orders"
          ]
        },
        {
          title: "Payment Obligations",
          icon: IoWalletOutline,
          rules: [
            "Pay within specified timeframe",
            "Use secure payment methods",
            "Don't share payment details",
            "Report unauthorized charges",
            "Keep payment records",
            "Understand refund timelines"
          ]
        },
        {
          title: "Reviews & Feedback",
          icon: IoStarOutline,
          rules: [
            "Leave honest, constructive reviews",
            "No fake or paid reviews",
            "Be specific about experiences",
            "Update reviews if issues resolved",
            "No abusive language",
            "Report suspicious reviews"
          ]
        },
        {
          title: "Prohibited Actions",
          icon: IoHandLeftOutline,
          rules: [
            "No false claims",
            "No chargeback abuse",
            "No harassment of sellers",
            "No fraudulent returns",
            "No reselling without permission",
            "No circumventing platform fees"
          ]
        }
      ]
    },
    payment: {
      title: "Payment Policy",
      description: "Secure payment processing and guidelines",
      lastUpdated: "February 10, 2026",
      methods: [
        { name: "Credit/Debit Cards", icon: IoCard, processing: "Instant", fee: "2.5%" },
        { name: "bKash", icon: IoWallet, processing: "Instant", fee: "1.5%" },
        { name: "Nagad", icon: IoWallet, processing: "Instant", fee: "1.5%" },
        { name: "Bank Transfer", icon: IoServer, processing: "1-2 days", fee: "Free" },
        { name: "Cash on Delivery", icon: IoCash, processing: "On delivery", fee: "Free" },
        { name: "Rocket", icon: IoWallet, processing: "Instant", fee: "1.5%" }
      ],
      sections: [
        {
          title: "Payment Security",
          icon: IoLockClosedOutline,
          content: [
            "All payments are encrypted with 256-bit SSL",
            "We never store full credit card numbers",
            "PCI-DSS compliant payment processing",
            "Two-factor authentication for withdrawals",
            "Fraud monitoring 24/7",
            "Secure payment gateway integration"
          ]
        },
        {
          title: "Seller Payouts",
          icon: IoCashOutline,
          content: [
            "Payouts processed within 2-3 business days",
            "Minimum payout amount: 500 BDT",
            "Multiple withdrawal options available",
            "Transaction fees apply for some methods",
            "Tax documents required for large amounts",
            "Payout history available in dashboard"
          ]
        },
        {
          title: "Refund Processing",
          icon: IoReturnDownBackOutline,
          content: [
            "Refunds processed within 5-7 business days",
            "Original payment method used",
            "Partial refunds available",
            "Refund tracking in order history",
            "Dispute resolution for failed refunds",
            "Store credit option available"
          ]
        },
        {
          title: "Currency & Taxes",
          icon: IoCashOutline,
          content: [
            "All prices shown in BDT or USD",
            "VAT/GST included where applicable",
            "International transaction fees apply",
            "Currency conversion at market rates",
            "Tax invoices available for orders",
            "Sellers responsible for their taxes"
          ]
        }
      ]
    },
    shipping: {
      title: "Shipping Policy",
      description: "Delivery standards and shipping guidelines",
      lastUpdated: "February 5, 2026",
      zones: [
        { zone: "Dhaka City", delivery: "1-2 days", cost: "60 BDT", free: "Orders over 1000 BDT" },
        { zone: "Other Districts", delivery: "2-4 days", cost: "100 BDT", free: "Orders over 1500 BDT" },
        { zone: "Chittagong Hill Tracts", delivery: "3-5 days", cost: "150 BDT", free: "Orders over 2000 BDT" },
        { zone: "International - SAARC", delivery: "5-7 days", cost: "$10", free: "Orders over $100" },
        { zone: "International - Other", delivery: "7-15 days", cost: "$20", free: "Orders over $200" }
      ],
      sections: [
        {
          title: "Shipping Responsibilities",
          icon: BsTruck,
          rules: [
            "Sellers must ship within 24 hours",
            "Provide valid tracking number",
            "Use appropriate packaging",
            "Insure valuable items",
            "Comply with shipping regulations",
            "Handle customs documentation"
          ]
        },
        {
          title: "Delivery Standards",
          icon: IoTimeOutline,
          rules: [
            "Meet promised delivery times",
            "Notify customers of delays",
            "Provide delivery confirmation",
            "Safe packaging required",
            "Temperature control for sensitive items",
            "Signature for high-value items"
          ]
        },
        {
          title: "Lost/Damaged Items",
          icon: IoAlertCircleOutline,
          rules: [
            "Sellers responsible for shipping damage",
            "File claim within 48 hours",
            "Provide photo evidence",
            "Insurance claims processed within 14 days",
            "Replacement or refund options",
            "Carrier investigation for lost items"
          ]
        }
      ]
    },
    returns: {
      title: "Returns & Refunds Policy",
      description: "Hassle-free returns and refund process",
      lastUpdated: "February 5, 2026",
      highlights: [
        { label: "Return Window", value: "7 Days", icon: IoTimeOutline },
        { label: "Money Back", value: "100%", icon: IoCashOutline },
        { label: "Free Returns", value: "Eligible Items", icon: BsTruck },
        { label: "Processing Time", value: "3-5 Days", icon: IoCardOutline }
      ],
      conditions: [
        {
          title: "Eligible for Return",
          icon: IoCheckmarkCircle,
          items: [
            "Item defective or damaged",
            "Wrong item shipped",
            "Item not as described",
            "Size issues (clothing)",
            "Quality issues",
            "Changed mind (some restrictions)"
          ],
          color: "green"
        },
        {
          title: "Not Eligible for Return",
          icon: IoCloseCircle,
          items: [
            "Used or worn items",
            "Missing original packaging",
            "Perishable goods",
            "Customized items",
            "Digital products",
            "Sale items (final sale)"
          ],
          color: "red"
        }
      ],
      process: [
        { step: 1, action: "Request Return", desc: "Submit return request in your account", time: "Within 7 days" },
        { step: 2, action: "Get Approval", desc: "Seller approves or escalates", time: "24-48 hours" },
        { step: 3, action: "Ship Item Back", desc: "Use provided return label", time: "Within 5 days" },
        { step: 4, action: "Quality Check", desc: "Item inspected upon receipt", time: "2-3 days" },
        { step: 5, action: "Refund Issued", desc: "Money returned to original payment", time: "3-5 days" }
      ]
    },
    prohibited: {
      title: "Prohibited Items",
      description: "Items not allowed for sale on Oikkora",
      lastUpdated: "March 1, 2026",
      categories: [
        {
          title: "Illegal Items",
          icon: IoAlertCircleOutline,
          items: [
            "Drugs and paraphernalia",
            "Weapons and ammunition",
            "Stolen goods",
            "Counterfeit currency",
            "Endangered species products",
            "Human body parts"
          ]
        },
        {
          title: "Dangerous Items",
          icon: IoFlameOutline,
          items: [
            "Explosives and fireworks",
            "Flammable materials",
            "Toxic chemicals",
            "Radioactive materials",
            "Biohazards",
            "Unsafe electronics"
          ]
        },
        {
          title: "Intellectual Property",
          icon: IoDocumentLockOutline,
          items: [
            "Counterfeit brands",
            "Pirated software",
            "Copyrighted media",
            "Patent-infringing products",
            "Unauthorized replicas",
            "Bootleg merchandise"
          ]
        },
        {
          title: "Regulated Items",
          icon: IoDocumentTextOutline,
          items: [
            "Alcohol and tobacco",
            "Prescription drugs",
            "Medical devices",
            "Firearms parts",
            "Controlled substances",
            "Endangered wildlife"
          ]
        }
      ]
    },
    dispute: {
      title: "Dispute Resolution",
      description: "Process for resolving conflicts between users",
      lastUpdated: "January 15, 2026",
      process: [
        {
          step: "1. Direct Communication",
          desc: "Contact seller/buyer directly to resolve issue",
          time: "First 3 days",
          icon: IoPeopleOutline
        },
        {
          step: "2. Escalate to Oikkora",
          desc: "Open a dispute case in Resolution Center",
          time: "Days 3-7",
          icon: IoDocumentTextOutline
        },
        {
          step: "3. Evidence Submission",
          desc: "Both parties provide proof and documentation",
          time: "Days 7-10",
          icon: IoCloudUploadOutline
        },
        {
          step: "4. Investigation",
          desc: "Oikkora team reviews all evidence",
          time: "Days 10-14",
          icon: IoSearchOutline
        },
        {
          step: "5. Resolution",
          desc: "Final decision and action taken",
          time: "Days 14-17",
          icon: IoCheckmarkCircle
        }
      ],
      options: [
        { type: "Mediation", desc: "Third-party mediator helps reach agreement", fee: "Free" },
        { type: "Arbitration", desc: "Binding decision by arbitrator", fee: "500 BDT" },
        { type: "Legal Action", desc: "Court proceedings if necessary", fee: "Varies" }
      ]
    },
    intellectual: {
      title: "Intellectual Property Policy",
      description: "Protecting intellectual property rights",
      lastUpdated: "February 20, 2026",
      sections: [
        {
          title: "Copyright",
          icon: IoDocumentTextOutline,
          content: [
            "Respect copyright of all content",
            "No unauthorized reproduction",
            "DMCA compliance",
            "Takedown request process",
            "Counter-notification rights",
            "Repeat infringer policy"
          ]
        },
        {
          title: "Trademarks",
          icon: IoRibbonOutline,
          content: [
            "No unauthorized brand usage",
            "Respect registered trademarks",
            "Clear product branding rules",
            "No misleading logos",
            "Trademark infringement reporting",
            "Brand protection program"
          ]
        },
        {
          title: "Reporting Infringement",
          icon: IoFlagOutline,
          content: [
            "Submit detailed complaint",
            "Include proof of ownership",
            "Specify infringing items",
            "Provide contact information",
            "Declaration of good faith",
            "Response within 48 hours"
          ]
        }
      ]
    },
    code: {
      title: "Code of Conduct",
      description: "Expected behavior and community standards",
      lastUpdated: "February 25, 2026",
      principles: [
        {
          title: "Respect",
          icon: IoHeartOutline,
          items: [
            "Treat everyone with dignity",
            "No harassment or bullying",
            "Respect cultural differences",
            "Professional communication",
            "No hate speech",
            "Inclusive language"
          ]
        },
        {
          title: "Honesty",
          icon: IoCheckmarkCircle,
          items: [
            "Truthful product descriptions",
            "Accurate pricing",
            "Honest reviews",
            "No misleading claims",
            "Transparent business practices",
            "Clear communication"
          ]
        },
        {
          title: "Fairness",
          icon: IoScaleOutline,
          items: [
            "Equal treatment for all",
            "No discrimination",
            "Fair pricing",
            "Equal opportunity",
            "No favoritism",
            "Balanced dispute resolution"
          ]
        },
        {
          title: "Responsibility",
          icon: IoShieldCheckmarkOutline,
          items: [
            "Own your actions",
            "Fulfill commitments",
            "Report violations",
            "Protect user data",
            "Maintain security",
            "Follow platform rules"
          ]
        }
      ]
    }
  };

  // Search functionality
  const filteredSections = sections.filter(section =>
    section.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get current section content
  const currentContent = rulesContent[activeSection] || rulesContent.overview;

  return (
    <div className={`min-h-screen ${currentTheme.bg}`}>
      {/* Hero Section */}
      <div className="text-white bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="px-4 py-12 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-16">
          <div className="text-center">
            <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">
              Rules & Regulations
            </h1>
            <p className="max-w-2xl mx-auto mt-4 text-base text-orange-100 sm:text-lg lg:text-xl">
              Understanding our policies ensures a safe and fair marketplace for everyone
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mt-8">
              <div className="relative">
                <IoSearchOutline className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-4 top-1/2" />
                <input
                  type="text"
                  placeholder="Search policies, rules, or guidelines..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full py-3 pl-12 pr-4 text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar Navigation */}
          <div className="flex-shrink-0 lg:w-64">
            <div className={`sticky top-4 ${currentTheme.card} rounded-xl border ${currentTheme.border} overflow-hidden`}>
              <div className="p-4 border-b border-gray-200">
                <h2 className={`font-semibold ${currentTheme.text.primary}`}>Quick Navigation</h2>
                <p className={`text-xs ${currentTheme.text.muted} mt-1`}>
                  Last updated: {lastUpdated[activeSection]}
                </p>
              </div>
              <nav className="p-2 max-h-[70vh] overflow-y-auto">
                {filteredSections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-1 ${
                        isActive
                          ? currentTheme.active
                          : `text-gray-700 ${currentTheme.hover}`
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-orange-600' : 'text-gray-500'}`} />
                      <span className="flex-1 text-left">{section.label}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className={`${currentTheme.card} rounded-xl border ${currentTheme.border} overflow-hidden`}>
              {/* Content Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h1 className={`text-2xl font-bold ${currentTheme.text.primary}`}>
                      {currentContent.title}
                    </h1>
                    <p className={`mt-1 text-sm ${currentTheme.text.secondary}`}>
                      {currentContent.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowLastUpdated(!showLastUpdated)}
                      className={`px-3 py-1.5 text-xs rounded-lg border ${currentTheme.border} ${currentTheme.hover}`}
                    >
                      <IoTimeOutline className="inline w-3 h-3 mr-1" />
                      Updated: {currentContent.lastUpdated}
                    </button>
                    <button className={`px-3 py-1.5 text-xs rounded-lg border ${currentTheme.border} ${currentTheme.hover}`}>
                      <IoPrintOutline className="inline w-3 h-3 mr-1" />
                      Print
                    </button>
                  </div>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-6">
                {/* Overview Section */}
                {activeSection === 'overview' && (
                  <div className="space-y-8">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {currentContent.stats.map((stat, idx) => {
                        const Icon = stat.icon;
                        return (
                          <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border} text-center`}>
                            <Icon className={`w-6 h-6 mx-auto mb-2 text-orange-500`} />
                            <div className={`text-xl font-bold ${currentTheme.text.primary}`}>{stat.value}</div>
                            <div className={`text-xs ${currentTheme.text.muted}`}>{stat.label}</div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Content */}
                    {currentContent.content.map((item, idx) => (
                      <div key={idx} className={`p-6 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                        <h2 className={`text-lg font-semibold ${currentTheme.text.primary}`}>{item.title}</h2>
                        <p className={`mt-2 text-sm ${currentTheme.text.secondary}`}>{item.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Terms Section */}
                {activeSection === 'terms' && (
                  <div className="space-y-6">
                    {currentContent.sections.map((section, idx) => (
                      <div key={idx} className={`p-6 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <section.icon className="w-5 h-5 text-orange-600" />
                          </div>
                          <h2 className={`text-lg font-semibold ${currentTheme.text.primary}`}>{section.title}</h2>
                        </div>
                        <ul className="space-y-2">
                          {section.rules.map((rule, ruleIdx) => (
                            <li key={ruleIdx} className="flex items-start gap-2 text-sm">
                              <span className="w-1.5 h-1.5 mt-1.5 bg-orange-500 rounded-full flex-shrink-0"></span>
                              <span className={`${currentTheme.text.secondary}`}>{rule}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {/* Privacy Section */}
                {activeSection === 'privacy' && (
                  <div className="space-y-6">
                    {currentContent.sections.map((section, idx) => (
                      <div key={idx} className={`p-6 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <section.icon className="w-5 h-5 text-orange-600" />
                          </div>
                          <h2 className={`text-lg font-semibold ${currentTheme.text.primary}`}>{section.title}</h2>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          {section.items.map((item, itemIdx) => (
                            <div key={itemIdx} className="p-3 rounded-lg bg-gray-50">
                              <h3 className={`font-medium text-sm ${currentTheme.text.primary}`}>{item.label}</h3>
                              <p className={`mt-1 text-xs ${currentTheme.text.muted}`}>{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Seller Section */}
                {activeSection === 'seller' && (
                  <div className="space-y-6">
                    {/* Badges */}
                    <div className="flex flex-wrap gap-2">
                      {currentContent.badges.map((badge, idx) => (
                        <span
                          key={idx}
                          className={`px-3 py-1 text-xs font-medium rounded-full ${currentTheme.badge[badge.type]}`}
                        >
                          {badge.text}
                        </span>
                      ))}
                    </div>

                    {/* Categories */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {currentContent.categories.map((category, idx) => {
                        const Icon = category.icon;
                        return (
                          <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                            <div className="flex items-center gap-2 mb-3">
                              <Icon className="w-5 h-5 text-orange-500" />
                              <h3 className={`font-semibold ${currentTheme.text.primary}`}>{category.title}</h3>
                            </div>
                            <ul className="space-y-1.5">
                              {category.rules.map((rule, ruleIdx) => (
                                <li key={ruleIdx} className="flex items-start gap-2 text-xs">
                                  <span className="w-1 h-1 mt-1.5 bg-orange-500 rounded-full flex-shrink-0"></span>
                                  <span className={`${currentTheme.text.secondary}`}>{rule}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Buyer Section */}
                {activeSection === 'buyer' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {currentContent.categories.map((category, idx) => {
                      const Icon = category.icon;
                      return (
                        <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                          <div className="flex items-center gap-2 mb-3">
                            <Icon className="w-5 h-5 text-orange-500" />
                            <h3 className={`font-semibold ${currentTheme.text.primary}`}>{category.title}</h3>
                          </div>
                          <ul className="space-y-1.5">
                            {category.rules.map((rule, ruleIdx) => (
                              <li key={ruleIdx} className="flex items-start gap-2 text-xs">
                                <span className="w-1 h-1 mt-1.5 bg-orange-500 rounded-full flex-shrink-0"></span>
                                <span className={`${currentTheme.text.secondary}`}>{rule}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Payment Section */}
                {activeSection === 'payment' && (
                  <div className="space-y-6">
                    {/* Payment Methods Table */}
                    <div className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                      <h2 className={`text-lg font-semibold mb-4 ${currentTheme.text.primary}`}>Payment Methods</h2>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left">Method</th>
                              <th className="px-4 py-2 text-left">Processing Time</th>
                              <th className="px-4 py-2 text-left">Fee</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {currentContent.methods.map((method, idx) => {
                              const Icon = method.icon;
                              return (
                                <tr key={idx}>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                      <Icon className="w-4 h-4 text-gray-500" />
                                      <span>{method.name}</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-gray-600">{method.processing}</td>
                                  <td className="px-4 py-3 text-gray-600">{method.fee}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Sections */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {currentContent.sections.map((section, idx) => {
                        const Icon = section.icon;
                        return (
                          <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                            <div className="flex items-center gap-2 mb-3">
                              <Icon className="w-5 h-5 text-orange-500" />
                              <h3 className={`font-semibold ${currentTheme.text.primary}`}>{section.title}</h3>
                            </div>
                            <ul className="space-y-1.5">
                              {section.content.map((item, itemIdx) => (
                                <li key={itemIdx} className="flex items-start gap-2 text-xs">
                                  <span className="w-1 h-1 mt-1.5 bg-orange-500 rounded-full flex-shrink-0"></span>
                                  <span className={`${currentTheme.text.secondary}`}>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Shipping Section */}
                {activeSection === 'shipping' && (
                  <div className="space-y-6">
                    {/* Shipping Zones */}
                    <div className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                      <h2 className={`text-lg font-semibold mb-4 ${currentTheme.text.primary}`}>Shipping Zones</h2>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left">Zone</th>
                              <th className="px-4 py-2 text-left">Delivery Time</th>
                              <th className="px-4 py-2 text-left">Cost</th>
                              <th className="px-4 py-2 text-left">Free Shipping</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {currentContent.zones.map((zone, idx) => (
                              <tr key={idx}>
                                <td className="px-4 py-3 font-medium">{zone.zone}</td>
                                <td className="px-4 py-3 text-gray-600">{zone.delivery}</td>
                                <td className="px-4 py-3 text-gray-600">{zone.cost}</td>
                                <td className="px-4 py-3 text-gray-600">{zone.free}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Sections */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {currentContent.sections.map((section, idx) => {
                        const Icon = section.icon;
                        return (
                          <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                            <div className="flex items-center gap-2 mb-3">
                              <Icon className="w-5 h-5 text-orange-500" />
                              <h3 className={`font-semibold ${currentTheme.text.primary}`}>{section.title}</h3>
                            </div>
                            <ul className="space-y-1.5">
                              {section.rules.map((rule, ruleIdx) => (
                                <li key={ruleIdx} className="flex items-start gap-2 text-xs">
                                  <span className="w-1 h-1 mt-1.5 bg-orange-500 rounded-full flex-shrink-0"></span>
                                  <span className={`${currentTheme.text.secondary}`}>{rule}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Returns Section */}
                {activeSection === 'returns' && (
                  <div className="space-y-6">
                    {/* Highlights */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {currentContent.highlights.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                          <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border} text-center`}>
                            <Icon className="w-6 h-6 mx-auto mb-2 text-orange-500" />
                            <div className={`text-lg font-bold ${currentTheme.text.primary}`}>{item.value}</div>
                            <div className={`text-xs ${currentTheme.text.muted}`}>{item.label}</div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Conditions */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {currentContent.conditions.map((condition, idx) => (
                        <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                          <div className="flex items-center gap-2 mb-3">
                            <condition.icon className={`w-5 h-5 text-${condition.color}-500`} />
                            <h3 className={`font-semibold ${currentTheme.text.primary}`}>{condition.title}</h3>
                          </div>
                          <ul className="space-y-1.5">
                            {condition.items.map((item, itemIdx) => (
                              <li key={itemIdx} className="flex items-start gap-2 text-xs">
                                <span className={`w-1 h-1 mt-1.5 bg-${condition.color}-500 rounded-full flex-shrink-0`}></span>
                                <span className={`${currentTheme.text.secondary}`}>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* Process */}
                    <div className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                      <h2 className={`text-lg font-semibold mb-4 ${currentTheme.text.primary}`}>Return Process</h2>
                      <div className="space-y-3">
                        {currentContent.process.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-orange-100 rounded-full">
                              <span className="text-xs font-bold text-orange-600">{step.step}</span>
                            </div>
                            <div className="flex-1">
                              <h3 className={`font-medium text-sm ${currentTheme.text.primary}`}>{step.action}</h3>
                              <p className={`text-xs ${currentTheme.text.muted} mt-0.5`}>{step.desc}</p>
                              <p className={`text-xs text-orange-600 mt-1`}>⏱ {step.time}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Prohibited Items Section */}
                {activeSection === 'prohibited' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {currentContent.categories.map((category, idx) => {
                      const Icon = category.icon;
                      return (
                        <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                          <div className="flex items-center gap-2 mb-3">
                            <Icon className="w-5 h-5 text-red-500" />
                            <h3 className={`font-semibold ${currentTheme.text.primary}`}>{category.title}</h3>
                          </div>
                          <ul className="space-y-1.5">
                            {category.items.map((item, itemIdx) => (
                              <li key={itemIdx} className="flex items-start gap-2 text-xs">
                                <span className="w-1 h-1 mt-1.5 bg-red-500 rounded-full flex-shrink-0"></span>
                                <span className={`${currentTheme.text.secondary}`}>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Dispute Section */}
                {activeSection === 'dispute' && (
                  <div className="space-y-6">
                    {/* Process */}
                    <div className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                      <h2 className={`text-lg font-semibold mb-4 ${currentTheme.text.primary}`}>Dispute Resolution Process</h2>
                      <div className="space-y-4">
                        {currentContent.process.map((step, idx) => {
                          const Icon = step.icon;
                          return (
                            <div key={idx} className="flex items-start gap-3">
                              <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 bg-orange-100 rounded-lg">
                                <Icon className="w-4 h-4 text-orange-600" />
                              </div>
                              <div className="flex-1">
                                <h3 className={`font-medium text-sm ${currentTheme.text.primary}`}>{step.step}</h3>
                                <p className={`text-xs ${currentTheme.text.muted} mt-0.5`}>{step.desc}</p>
                                <p className={`text-xs text-orange-600 mt-1`}>⏱ {step.time}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Options */}
                    <div className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                      <h2 className={`text-lg font-semibold mb-4 ${currentTheme.text.primary}`}>Resolution Options</h2>
                      <div className="grid gap-4 sm:grid-cols-3">
                        {currentContent.options.map((option, idx) => (
                          <div key={idx} className="p-3 rounded-lg bg-gray-50">
                            <h3 className={`font-medium text-sm ${currentTheme.text.primary}`}>{option.type}</h3>
                            <p className={`text-xs ${currentTheme.text.muted} mt-1`}>{option.desc}</p>
                            <p className={`text-xs text-orange-600 mt-2`}>Fee: {option.fee}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Intellectual Property Section */}
                {activeSection === 'intellectual' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {currentContent.sections.map((section, idx) => {
                      const Icon = section.icon;
                      return (
                        <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                          <div className="flex items-center gap-2 mb-3">
                            <Icon className="w-5 h-5 text-orange-500" />
                            <h3 className={`font-semibold ${currentTheme.text.primary}`}>{section.title}</h3>
                          </div>
                          <ul className="space-y-1.5">
                            {section.content.map((item, itemIdx) => (
                              <li key={itemIdx} className="flex items-start gap-2 text-xs">
                                <span className="w-1 h-1 mt-1.5 bg-orange-500 rounded-full flex-shrink-0"></span>
                                <span className={`${currentTheme.text.secondary}`}>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Code of Conduct Section */}
                {activeSection === 'code' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {currentContent.principles.map((principle, idx) => {
                      const Icon = principle.icon;
                      return (
                        <div key={idx} className={`p-4 ${currentTheme.card} rounded-lg border ${currentTheme.border}`}>
                          <div className="flex items-center gap-2 mb-3">
                            <Icon className="w-5 h-5 text-orange-500" />
                            <h3 className={`font-semibold ${currentTheme.text.primary}`}>{principle.title}</h3>
                          </div>
                          <ul className="space-y-1.5">
                            {principle.items.map((item, itemIdx) => (
                              <li key={itemIdx} className="flex items-start gap-2 text-xs">
                                <span className="w-1 h-1 mt-1.5 bg-orange-500 rounded-full flex-shrink-0"></span>
                                <span className={`${currentTheme.text.secondary}`}>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Contact Support Section */}
            <div className={`mt-6 p-6 ${currentTheme.card} rounded-xl border ${currentTheme.border}`}>
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <div>
                  <h3 className={`font-semibold ${currentTheme.text.primary}`}>Need Help Understanding Our Policies?</h3>
                  <p className={`text-sm ${currentTheme.text.secondary} mt-1`}>
                    Our support team is here to assist you with any questions
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href="mailto:support@oikkora.com"
                    className={`px-4 py-2 text-sm font-medium rounded-lg ${currentTheme.button.primary}`}
                  >
                    Contact Support
                  </a>
                  <a
                    href="/help/faq"
                    className={`px-4 py-2 text-sm font-medium rounded-lg ${currentTheme.button.secondary}`}
                  >
                    Visit FAQ
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className={`mt-12 border-t ${currentTheme.border} ${currentTheme.card}`}>
        <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <h3 className={`font-semibold mb-4 ${currentTheme.text.primary}`}>About Oikkora</h3>
              <ul className="space-y-2">
                <li><Link to="/about" className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>About Us</Link></li>
                <li><Link to="/careers" className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Careers</Link></li>
                <li><Link to="/press" className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Press</Link></li>
                <li><Link to="/blog" className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Blog</Link></li>
              </ul>
            </div>
            <div>
              <h3 className={`font-semibold mb-4 ${currentTheme.text.primary}`}>Help & Support</h3>
              <ul className="space-y-2">
                <li><Link to="/help" className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Help Center</Link></li>
                <li><Link to="/contact" className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Contact Us</Link></li>
                <li><Link to="/returns" className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Returns</Link></li>
                <li><Link to="/shipping" className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Shipping</Link></li>
              </ul>
            </div>
            <div>
              <h3 className={`font-semibold mb-4 ${currentTheme.text.primary}`}>Legal</h3>
              <ul className="space-y-2">
                <li><button onClick={() => setActiveSection('terms')} className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Terms of Use</button></li>
                <li><button onClick={() => setActiveSection('privacy')} className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Privacy Policy</button></li>
                <li><button onClick={() => setActiveSection('seller')} className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Seller Rules</button></li>
                <li><button onClick={() => setActiveSection('buyer')} className={`text-sm ${currentTheme.text.secondary} hover:text-orange-500`}>Buyer Rules</button></li>
              </ul>
            </div>
            <div>
              <h3 className={`font-semibold mb-4 ${currentTheme.text.primary}`}>Connect With Us</h3>
              <div className="flex gap-4">
                <a href="#" className="text-gray-400 hover:text-orange-500"><FaFacebook className="w-5 h-5" /></a>
                <a href="#" className="text-gray-400 hover:text-orange-500"><FaTwitter className="w-5 h-5" /></a>
                <a href="#" className="text-gray-400 hover:text-orange-500"><FaLinkedin className="w-5 h-5" /></a>
                <a href="#" className="text-gray-400 hover:text-orange-500"><FaWhatsapp className="w-5 h-5" /></a>
                <a href="#" className="text-gray-400 hover:text-orange-500"><FaTelegram className="w-5 h-5" /></a>
              </div>
              <div className="mt-4">
                <p className={`text-sm ${currentTheme.text.muted}`}>© 2026 Oikkora. All rights reserved.</p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RulesAndRegulations;