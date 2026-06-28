import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import {
  Search,
  HelpCircle,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  Package,
  Truck,
  RotateCcw,
  CreditCard,
  Shield,
  User,
  Settings,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Calendar,
  Download,
  Printer,
  Share2,
  Copy,
  Star,
  Award,
  Globe,
  Headphones,
  BookOpen,
  Video,
  FileQuestion,
  MessageSquare,
  Zap,
  Sparkles,
  ArrowRight,
  Home,
  ShoppingBag,
  Heart,
  Bell,
  Lock,
  Camera,
  MapPin,
  Hash,
  DollarSign,
  Percent,
  Gift,
  Ticket,
  TrendingUp,
  Users,
  Briefcase,
  Building,
  MailQuestion,
  PhoneCall,
  MessageCircle as MessageCircleIcon,
  MailCheck,
  PhoneForwarded,
  Headphones as HeadphonesIcon,
  HelpCircle as HelpCircleIcon,
  Search as SearchIcon,
  XCircle,
  CheckCircle as CheckCircleIcon,
  AlertTriangle,
  Info,
  Book,
  GraduationCap,
  School,
  University,
  Microscope,
  Eye,
  Play,
  Beaker,
  Atom,
  Dna,
  DnaOff,
  Dna as DnaIcon,
  DnaOff as DnaOffIcon,
  TestTube,
  TestTubes,
  TestTube2,
  TestTubes as TestTubesIcon,
  TestTube2 as TestTube2Icon,
  Dna as DnaIcon2,
  DnaOff as DnaOffIcon2,
} from "lucide-react";

// FAQ Data
const faqCategories = [
  {
    id: "orders",
    name: "Orders & Shipping",
    icon: Package,
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-50",
    textColor: "text-blue-600",
    questions: [
      {
        q: "How do I track my order?",
        a: "You can track your order by logging into your account and visiting the 'My Orders' section. Click on the specific order to see real-time tracking information. You'll also receive email and SMS updates at each stage of delivery.",
        views: 1234,
        helpful: 89
      },
      {
        q: "How long does delivery take?",
        a: "Delivery times vary by location: Local delivery takes 2-4 business days, while international shipping takes 7-15 business days. Express shipping options are available at checkout for faster delivery.",
        views: 2341,
        helpful: 92
      },
      {
        q: "Can I change my delivery address after ordering?",
        a: "You can change your delivery address within 1 hour of placing the order. Go to 'My Orders', select the order, and click 'Edit Delivery Address'. After 1 hour, please contact customer support for assistance.",
        views: 876,
        helpful: 78
      },
      {
        q: "What happens if I'm not home when my order arrives?",
        a: "Our delivery partner will attempt delivery 3 times. If unsuccessful, the package will be held at the nearest delivery center for 7 days. You'll receive notifications with pickup instructions.",
        views: 567,
        helpful: 95
      }
    ]
  },
  {
    id: "returns",
    name: "Returns & Refunds",
    icon: RotateCcw,
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-50",
    textColor: "text-green-600",
    questions: [
      {
        q: "What is your return policy?",
        a: "We offer a 7-day return policy for most items. Products must be unused and in original packaging with all tags attached. Some items like innerwear, perishables, and custom-made products are non-returnable.",
        views: 3456,
        helpful: 87
      },
      {
        q: "How do I initiate a return?",
        a: "To initiate a return, go to 'My Orders', select the item you want to return, and click 'Return Item'. Fill out the return reason and submit. You'll receive a return label via email within 24 hours.",
        views: 2345,
        helpful: 91
      },
      {
        q: "How long do refunds take?",
        a: "Refunds are processed within 5-7 business days after we receive the returned item. The time for the refund to appear in your account depends on your payment method: Credit cards (3-5 days), Bank transfer (5-7 days), Store credit (24 hours).",
        views: 1987,
        helpful: 88
      },
      {
        q: "Do I have to pay for return shipping?",
        a: "Return shipping is free for defective items or if we made an error. For change-of-mind returns, a nominal shipping fee of ৳100 will be deducted from your refund amount.",
        views: 1432,
        helpful: 84
      }
    ]
  },
  {
    id: "payments",
    name: "Payments & Pricing",
    icon: CreditCard,
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-50",
    textColor: "text-purple-600",
    questions: [
      {
        q: "What payment methods do you accept?",
        a: "We accept Visa, Mastercard, American Express, PayPal, bKash, Nagad, Rocket, and bank transfers. Cash on Delivery is also available for select locations in Bangladesh.",
        views: 4567,
        helpful: 94
      },
      {
        q: "Is it safe to use my credit card on your site?",
        a: "Yes, absolutely. We use 256-bit SSL encryption and are PCI-DSS compliant. Your payment information is never stored on our servers and is processed through secure payment gateways.",
        views: 3210,
        helpful: 96
      },
      {
        q: "Do you offer price matching?",
        a: "Yes, we offer price matching within 7 days of purchase. If you find a lower price on an identical item from a competitor, contact us and we'll refund the difference as store credit.",
        views: 876,
        helpful: 82
      },
      {
        q: "Are there any hidden fees?",
        a: "No hidden fees! The price you see includes all taxes. Shipping costs are clearly displayed at checkout before you complete your purchase.",
        views: 2345,
        helpful: 97
      }
    ]
  },
  {
    id: "account",
    name: "Account Management",
    icon: User,
    color: "from-orange-500 to-amber-500",
    bgColor: "bg-orange-50",
    textColor: "text-orange-600",
    questions: [
      {
        q: "How do I create an account?",
        a: "Click 'Sign Up' on the top right corner. You can register using your email address or phone number. You can also sign up quickly using your Google or Facebook account.",
        views: 5678,
        helpful: 98
      },
      {
        q: "I forgot my password. What should I do?",
        a: "Click 'Forgot Password' on the login page. Enter your email address, and we'll send you a password reset link. For security, the link expires in 24 hours.",
        views: 4321,
        helpful: 95
      },
      {
        q: "How do I update my profile information?",
        a: "Go to 'My Account' > 'Profile Settings'. Here you can update your name, email, phone number, and delivery addresses. Don't forget to click 'Save Changes' when you're done.",
        views: 2345,
        helpful: 93
      },
      {
        q: "Can I delete my account?",
        a: "Yes, you can request account deletion from your profile settings. Note that this action is permanent and cannot be undone. All your data will be removed within 30 days.",
        views: 1234,
        helpful: 86
      }
    ]
  },
  {
    id: "products",
    name: "Products & Availability",
    icon: ShoppingBag,
    color: "from-red-500 to-rose-500",
    bgColor: "bg-red-50",
    textColor: "text-red-600",
    questions: [
      {
        q: "Are all products authentic?",
        a: "Yes, 100%. We source directly from manufacturers and authorized distributors. Each product undergoes quality checks before shipping. We offer a '100% Authentic' guarantee on all items.",
        views: 3456,
        helpful: 99
      },
      {
        q: "What if an item is out of stock?",
        a: "You can sign up for 'Back in Stock' notifications on the product page. We'll email you as soon as the item becomes available. Typically, popular items are restocked within 2-3 weeks.",
        views: 2345,
        helpful: 88
      },
      {
        q: "Do you offer size guides?",
        a: "Yes, each product page has a detailed size guide. You can also visit our comprehensive Size Guide section for measurements and fitting tips for different brands.",
        views: 4567,
        helpful: 97
      },
      {
        q: "Can I request a product you don't have?",
        a: "Absolutely! Use the 'Request a Product' feature on our website. Our team reviews all requests and works to source popular items. You'll be notified if your requested product becomes available.",
        views: 876,
        helpful: 92
      }
    ]
  }
];

// Quick Help Topics
const quickTopics = [
  { icon: Truck, label: "Track Order", link: "/track-order", color: "bg-blue-500" },
  { icon: RotateCcw, label: "Returns", link: "/returns", color: "bg-green-500" },
  { icon: CreditCard, label: "Payments", link: "/payments", color: "bg-purple-500" },
  { icon: User, label: "Account", link: "/account", color: "bg-orange-500" },
  { icon: Package, label: "Shipping", link: "/shipping", color: "bg-cyan-500" },
  { icon: Shield, label: "Security", link: "/security", color: "bg-indigo-500" },
  { icon: Gift, label: "Coupons", link: "/coupons", color: "bg-pink-500" },
  { icon: Award, label: "Loyalty", link: "/loyalty", color: "bg-amber-500" }
];

// Contact Methods
const contactMethods = [
  {
    icon: Phone,
    title: "Phone Support",
    description: "Speak with our support team",
    details: "+880 9638 909618",
    availability: "24/7",
    action: "tel:+8809638909618",
    color: "from-blue-500 to-cyan-500"
  },
  {
    icon: Mail,
    title: "Email Us",
    description: "Get a response within 24 hours",
    details: "support@mondalexport.com",
    availability: "24/7",
    action: "mailto:support@mondalexport.com",
    color: "from-purple-500 to-pink-500"
  },
  {
    icon: MessageCircle,
    title: "Live Chat",
    description: "Instant messaging support",
    details: "Chat with us now",
    availability: "24/7",
    action: "#chat",
    color: "from-green-500 to-emerald-500"
  },
  {
    icon: Headphones,
    title: "WhatsApp",
    description: "Message us on WhatsApp",
    details: "+880 9638 909618",
    availability: "24/7",
    action: "https://wa.me/8809638909618",
    color: "from-green-600 to-green-700"
  }
];

// Video Guides
const videoGuides = [
  {
    title: "How to Track Your Order",
    duration: "2:30",
    thumbnail: "/thumbnails/track-order.jpg",
    views: "12K"
  },
  {
    title: "Easy Returns Process",
    duration: "3:15",
    thumbnail: "/thumbnails/returns.jpg",
    views: "8K"
  },
  {
    title: "Using Loyalty Points",
    duration: "4:20",
    thumbnail: "/thumbnails/loyalty.jpg",
    views: "5K"
  },
  {
    title: "Secure Payment Guide",
    duration: "2:45",
    thumbnail: "/thumbnails/payments.jpg",
    views: "10K"
  }
];

// Help Center Page Component
const HelpCenter = () => {
  const { theme = 'light' } = useContext(ShopContext);
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const [helpfulFeedback, setHelpfulFeedback] = useState({});
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    orderNumber: "",
    subject: "",
    message: ""
  });

  // Theme styles
  const themeStyles = {
    dark: {
      bg: 'bg-gray-900',
      card: 'bg-gray-800',
      border: 'border-gray-700',
      text: {
        primary: 'text-gray-100',
        secondary: 'text-gray-400',
        muted: 'text-gray-500'
      },
      input: 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400',
      button: {
        primary: 'bg-orange-600 hover:bg-orange-700 text-white',
        secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300'
      },
      hover: 'hover:bg-gray-700'
    },
    light: {
      bg: 'bg-white',
      card: 'bg-white',
      border: 'border-gray-200',
      text: {
        primary: 'text-gray-900',
        secondary: 'text-gray-600',
        muted: 'text-gray-500'
      },
      input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-400',
      button: {
        primary: 'bg-orange-500 hover:bg-orange-600 text-white',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      },
      hover: 'hover:bg-gray-50'
    }
  };

  const currentTheme = themeStyles[theme];

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const query = searchQuery.toLowerCase();
    const results = [];

    faqCategories.forEach(category => {
      category.questions.forEach(q => {
        if (q.q.toLowerCase().includes(query) || q.a.toLowerCase().includes(query)) {
          results.push({
            ...q,
            category: category.name,
            categoryId: category.id,
            categoryColor: category.color,
            categoryIcon: category.icon
          });
        }
      });
    });

    setSearchResults(results);
  }, [searchQuery]);

  const toggleQuestion = (categoryId, questionIndex) => {
    const key = `${categoryId}-${questionIndex}`;
    setExpandedQuestions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleHelpful = (categoryId, questionIndex, isHelpful) => {
    const key = `${categoryId}-${questionIndex}`;
    setHelpfulFeedback(prev => ({
      ...prev,
      [key]: isHelpful
    }));
    
    // Show toast or feedback message
    alert(isHelpful ? "Thanks for your feedback!" : "Sorry to hear that. We'll improve this answer.");
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    // Submit contact form
    alert("Thank you for contacting us. We'll get back to you within 24 hours.");
    setShowContactForm(false);
    setContactForm({
      name: "",
      email: "",
      orderNumber: "",
      subject: "",
      message: ""
    });
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="px-4 py-16 mx-auto max-w-7xl sm:py-24">
          <div className="text-center">
            <h1 className="mb-4 text-3xl font-bold text-white sm:text-4xl md:text-5xl">
              How can we help you?
            </h1>
            <p className="max-w-2xl mx-auto mb-8 text-lg text-white/90">
              Search our help center for answers to common questions
            </p>
            
            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute text-gray-400 -translate-y-1/2 left-4 top-1/2" size={20} />
                <input
                  type="text"
                  placeholder="Search for help..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-4 pl-12 pr-4 text-gray-900 placeholder-gray-500 bg-white border-0 rounded-xl focus:ring-2 focus:ring-white/50"
                />
              </div>

              {/* Search Results Dropdown */}
              {isSearching && searchResults.length > 0 && (
                <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl border shadow-lg overflow-hidden z-50 ${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                  {searchResults.slice(0, 5).map((result, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setActiveCategory(result.categoryId);
                        setSearchQuery("");
                      }}
                      className={`w-full text-left p-4 border-b last:border-0 ${
                        theme === 'dark' ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-100 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-br ${result.categoryColor}`}>
                          <result.categoryIcon size={14} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm font-medium ${currentTheme.text.primary}`}>{result.q}</p>
                          <p className={`text-xs ${currentTheme.text.secondary}`}>{result.category}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                  {searchResults.length > 5 && (
                    <div className={`p-3 text-center text-sm ${currentTheme.text.secondary}`}>
                      +{searchResults.length - 5} more results. Please refine your search.
                    </div>
                  )}
                </div>
              )}

              {isSearching && searchResults.length === 0 && (
                <div className={`absolute top-full left-0 right-0 mt-2 p-6 text-center rounded-xl border shadow-lg ${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                  <HelpCircle className={`w-12 h-12 mx-auto mb-3 ${currentTheme.text.muted}`} />
                  <p className={`font-medium ${currentTheme.text.primary}`}>No results found</p>
                  <p className={`text-sm mt-1 ${currentTheme.text.secondary}`}>
                    Try different keywords or contact support
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-12 mx-auto max-w-7xl">
        {/* Quick Topics */}
        <div className="mb-12">
          <h2 className={`text-2xl font-bold mb-6 ${currentTheme.text.primary}`}>Popular Topics</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {quickTopics.map((topic, index) => (
              <Link
                key={index}
                to={topic.link}
                className="text-center group"
              >
                <div className={`w-16 h-16 mx-auto rounded-full ${topic.color} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                  <topic.icon size={24} className="text-white" />
                </div>
                <span className={`text-xs font-medium ${currentTheme.text.primary}`}>{topic.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* FAQ Sections */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-2xl font-bold ${currentTheme.text.primary}`}>Frequently Asked Questions</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveCategory("all")}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  activeCategory === "all"
                    ? "bg-orange-500 text-white"
                    : theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              {faqCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`hidden sm:block px-4 py-2 text-sm font-medium rounded-lg transition ${
                    activeCategory === cat.id
                      ? "bg-orange-500 text-white"
                      : theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {faqCategories
              .filter(cat => activeCategory === "all" || cat.id === activeCategory)
              .map((category) => (
                <div key={category.id} className={`rounded-xl border overflow-hidden ${currentTheme.card} ${currentTheme.border}`}>
                  {/* Category Header */}
                  <div className={`p-6 bg-gradient-to-r ${category.bgColor} border-b ${currentTheme.border}`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-lg bg-gradient-to-br ${category.color}`}>
                        <category.icon size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className={`text-xl font-semibold ${category.textColor}`}>{category.name}</h3>
                        <p className={`text-sm ${category.textColor} opacity-80`}>
                          {category.questions.length} articles
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Questions */}
                  <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {category.questions.map((q, index) => {
                      const isExpanded = expandedQuestions[`${category.id}-${index}`];
                      const isHelpful = helpfulFeedback[`${category.id}-${index}`];
                      
                      return (
                        <div key={index} className="p-6">
                          <button
                            onClick={() => toggleQuestion(category.id, index)}
                            className="flex items-start justify-between w-full text-left"
                          >
                            <div className="flex-1 pr-4">
                              <h4 className={`text-base font-medium ${currentTheme.text.primary}`}>{q.q}</h4>
                              <div className="flex items-center gap-3 mt-2">
                                <span className={`text-xs flex items-center gap-1 ${currentTheme.text.secondary}`}>
                                  <Eye size={12} />
                                  {q.views.toLocaleString()} views
                                </span>
                                <span className={`text-xs flex items-center gap-1 ${currentTheme.text.secondary}`}>
                                  <ThumbsUp size={12} />
                                  {q.helpful}% helpful
                                </span>
                              </div>
                            </div>
                            {isExpanded ? <ChevronUp size={20} className={currentTheme.text.secondary} /> : <ChevronDown size={20} className={currentTheme.text.secondary} />}
                          </button>

                          {isExpanded && (
                            <div className="mt-4">
                              <p className={`text-sm leading-relaxed ${currentTheme.text.secondary}`}>{q.a}</p>
                              
                              {/* Helpful Feedback */}
                              <div className="flex items-center gap-4 pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                                <span className={`text-sm ${currentTheme.text.secondary}`}>Was this helpful?</span>
                                <button
                                  onClick={() => handleHelpful(category.id, index, true)}
                                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg ${
                                    isHelpful === true
                                      ? 'bg-green-500 text-white'
                                      : theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                  }`}
                                >
                                  <ThumbsUp size={12} />
                                  Yes
                                </button>
                                <button
                                  onClick={() => handleHelpful(category.id, index, false)}
                                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg ${
                                    isHelpful === false
                                      ? 'bg-red-500 text-white'
                                      : theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                  }`}
                                >
                                  <ThumbsDown size={12} />
                                  No
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Video Guides */}
        <div className="mb-12">
          <h2 className={`text-2xl font-bold mb-6 ${currentTheme.text.primary}`}>Video Guides</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {videoGuides.map((video, index) => (
              <div key={index} className={`rounded-xl border overflow-hidden ${currentTheme.card} ${currentTheme.border} group cursor-pointer`}>
                <div className="relative bg-gray-200 aspect-video dark:bg-gray-700">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex items-center justify-center w-12 h-12 transition-transform bg-orange-500 rounded-full group-hover:scale-110">
                      <Play size={20} className="ml-1 text-white" />
                    </div>
                  </div>
                  <div className="absolute px-2 py-1 text-xs text-white rounded bottom-2 right-2 bg-black/70">
                    {video.duration}
                  </div>
                </div>
                <div className="p-4">
                  <h4 className={`font-semibold mb-1 ${currentTheme.text.primary}`}>{video.title}</h4>
                  <p className={`text-xs ${currentTheme.text.secondary}`}>{video.views} views</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Methods */}
        <div className="mb-12">
          <h2 className={`text-2xl font-bold mb-6 ${currentTheme.text.primary}`}>Contact Us</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {contactMethods.map((method, index) => (
              <a
                key={index}
                href={method.action}
                target={method.action.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className={`group relative p-6 rounded-xl border transition-all hover:shadow-lg ${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}
              >
                <div className={`absolute top-0 right-0 w-24 h-24 translate-x-8 -translate-y-8 bg-gradient-to-br ${method.color} rounded-full opacity-10 group-hover:opacity-20 transition-opacity`} />
                <div className="relative">
                  <div className={`inline-flex p-3 mb-4 rounded-lg bg-gradient-to-br ${method.color}`}>
                    <method.icon size={20} className="text-white" />
                  </div>
                  <h3 className={`text-lg font-semibold mb-1 ${currentTheme.text.primary}`}>{method.title}</h3>
                  <p className={`text-sm mb-3 ${currentTheme.text.secondary}`}>{method.description}</p>
                  <p className={`text-sm font-medium ${currentTheme.text.primary}`}>{method.details}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Clock size={12} className={currentTheme.text.muted} />
                    <span className={`text-xs ${currentTheme.text.muted}`}>{method.availability}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Contact Form Toggle */}
        <div className="text-center">
          <button
            onClick={() => setShowContactForm(!showContactForm)}
            className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg ${currentTheme.button.primary}`}
          >
            <MailQuestion size={18} />
            {showContactForm ? 'Close Contact Form' : 'Still Need Help? Contact Us'}
          </button>
        </div>

        {/* Contact Form */}
        {showContactForm && (
          <div className={`mt-6 p-6 rounded-xl border ${currentTheme.card} ${currentTheme.border}`}>
            <h3 className={`text-xl font-semibold mb-4 ${currentTheme.text.primary}`}>Send us a Message</h3>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>Name *</label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input}`}
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>Email *</label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input}`}
                    placeholder="your@email.com"
                  />
                </div>
              </div>
              <div>
                <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>Order Number (optional)</label>
                <input
                  type="text"
                  value={contactForm.orderNumber}
                  onChange={(e) => setContactForm({...contactForm, orderNumber: e.target.value})}
                  className={`w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input}`}
                  placeholder="MEZ-2024-001"
                />
              </div>
              <div>
                <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>Subject *</label>
                <select
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({...contactForm, subject: e.target.value})}
                  className={`w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input}`}
                >
                  <option value="">Select a subject</option>
                  <option value="order">Order Issue</option>
                  <option value="return">Return/Refund</option>
                  <option value="payment">Payment</option>
                  <option value="account">Account</option>
                  <option value="product">Product Inquiry</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>Message *</label>
                <textarea
                  required
                  rows="5"
                  value={contactForm.message}
                  onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                  className={`w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none ${currentTheme.input}`}
                  placeholder="Describe your issue in detail..."
                />
              </div>
              <button
                type="submit"
                className="w-full px-4 py-3 font-semibold text-white transition-colors bg-orange-500 rounded-lg hover:bg-orange-600"
              >
                Send Message
              </button>
            </form>
          </div>
        )}

        {/* Help Center Footer */}
        <div className={`mt-12 p-6 rounded-xl border ${currentTheme.card} ${currentTheme.border}`}>
          <div className="grid grid-cols-1 gap-6 text-center md:grid-cols-3">
            <div>
              <div className="inline-flex p-3 mb-3 bg-blue-100 rounded-full">
                <Headphones className="text-blue-600" size={24} />
              </div>
              <h4 className={`font-semibold mb-1 ${currentTheme.text.primary}`}>24/7 Support</h4>
              <p className={`text-sm ${currentTheme.text.secondary}`}>Always here to help</p>
            </div>
            <div>
              <div className="inline-flex p-3 mb-3 bg-green-100 rounded-full">
                <Clock className="text-green-600" size={24} />
              </div>
              <h4 className={`font-semibold mb-1 ${currentTheme.text.primary}`}>Quick Response</h4>
              <p className={`text-sm ${currentTheme.text.secondary}`}>Within 2-4 hours</p>
            </div>
            <div>
              <div className="inline-flex p-3 mb-3 bg-orange-100 rounded-full">
                <Award className="text-orange-600" size={24} />
              </div>
              <h4 className={`font-semibold mb-1 ${currentTheme.text.primary}`}>Expert Team</h4>
              <p className={`text-sm ${currentTheme.text.secondary}`}>Trained professionals</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpCenter;