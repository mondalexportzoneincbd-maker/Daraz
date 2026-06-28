import React, { useState, useContext, useEffect, useRef } from "react";
import Title from "../components/Title";
import NewsletterBox from "../components/NewsletterBox";
import { Link } from "react-router-dom";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import {
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Clock,
  Building,
  CheckCircle,
  AlertCircle,
  Send,
  User,
  Globe,
  Shield,
  Award,
  TrendingUp,
  Zap,
  ChevronRight,
  ArrowRight,
  Loader2,
  XCircle,
  Navigation,
  Headphones,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  HelpCircle,
  Package,
  RotateCcw
} from "lucide-react";

const Contact = () => {
  const { backendUrl, theme = 'light' } = useContext(ShopContext);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    orderNumber: "",
  });
  const [errors, setErrors] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const formRef = useRef(null);

  // Theme styles - Daraz Orange Theme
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
      button: {
        primary: 'bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white',
        secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300'
      },
      input: 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400',
      iconBg: 'bg-gray-700'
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
      button: {
        primary: 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      },
      input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-400',
      iconBg: 'bg-gray-100'
    }
  };

  const currentTheme = themeStyles[theme];

  // Auto-dismiss messages
  useEffect(() => {
    if (globalError || successMessage) {
      const timer = setTimeout(() => {
        setGlobalError("");
        setSuccessMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [globalError, successMessage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Name is required";
    else if (form.name.trim().length < 2) newErrors.name = "Name must be at least 2 characters";

    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = "Please enter a valid email";

    if (!form.message.trim()) newErrors.message = "Message is required";
    else if (form.message.trim().length < 10) newErrors.message = "Message must be at least 10 characters";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError("");
    setSuccessMessage("");

    if (!validateForm()) {
      // Scroll to first error
      const firstError = Object.keys(errors)[0];
      if (firstError) {
        const element = document.getElementById(firstError);
        element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    try {
      setIsSending(true);

      const response = await axios.post(`${backendUrl}/api/user/contact/send`, form, {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
      });

      if (response.data?.success) {
        setSuccessMessage("Thank you for contacting us! We'll get back to you within 24 hours.");
        setForm({ name: "", email: "", phone: "", message: "", orderNumber: "" });
      } else {
        setGlobalError("Unable to send message. Please try again.");
      }
    } catch (error) {
      console.error("Contact form error:", error);
      setGlobalError("Network error. Please check your connection and try again.");
    } finally {
      setIsSending(false);
    }
  };

  const quickContactOptions = [
    {
      icon: Phone,
      title: "Call Us",
      value: "+880 9638 909618",
      action: "tel:+8809638909618",
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: Mail,
      title: "Email Us",
      value: "support@mondalexport.com",
      action: "mailto:support@mondalexport.com",
      color: "from-purple-500 to-purple-600"
    },
    {
      icon: MessageCircle,
      title: "WhatsApp",
      value: "+880 9638 909618",
      action: "https://wa.me/8809638909618",
      color: "from-green-500 to-green-600"
    },
    {
      icon: Headphones,
      title: "Live Chat",
      value: "24/7 Support",
      action: "#",
      color: "from-orange-500 to-orange-600"
    }
  ];

  const faqs = [
    {
      question: "How can I track my order?",
      answer: "You can track your order by logging into your account and visiting the 'My Orders' section, or use our order tracking tool with your order number.",
      icon: Package
    },
    {
      question: "What is your return policy?",
      answer: "We offer 7-day easy returns for most items. Products must be unused and in original packaging. Visit our Returns page for details.",
      icon: RotateCcw
    },
    {
      question: "Do you ship internationally?",
      answer: "Yes, we ship to over 50 countries worldwide. Shipping costs and delivery times vary by location.",
      icon: Globe
    },
    {
      question: "How do I contact customer service?",
      answer: "You can reach us via phone, email, WhatsApp, or live chat. Our support team is available 24/7.",
      icon: HelpCircle
    }
  ];

  return (
    <div className={`min-h-screen transition-colors duration-300 ${currentTheme.bg}`}>
      {/* Hero Section - Daraz Style */}
      <div className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative px-4 py-16 mx-auto text-center max-w-7xl sm:py-24">
          <h1 className="mb-4 text-3xl font-bold text-white sm:text-4xl md:text-5xl">
            Contact Us
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-white/90">
            Have questions? We're here to help 24/7
          </p>
        </div>
      </div>

      <div className="px-4 mx-auto -mt-12 max-w-7xl sm:px-6 lg:px-8">
        {/* Quick Contact Cards */}
        <div className="grid grid-cols-1 gap-4 mb-12 sm:grid-cols-2 lg:grid-cols-4">
          {quickContactOptions.map((item, index) => (
            <a
              key={index}
              href={item.action}
              target={item.action.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className={`group relative overflow-hidden rounded-xl border p-6 transition-all hover:shadow-lg ${theme === 'dark'
                  ? 'bg-gray-800 border-gray-700 hover:border-gray-600'
                  : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
            >
              <div className={`absolute top-0 right-0 w-24 h-24 transition-transform translate-x-8 translate-y-8 bg-gradient-to-br ${item.color} rounded-full opacity-10 group-hover:scale-150`}></div>
              <div className="relative">
                <div className={`inline-flex p-3 mb-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                  }`}>
                  <item.icon className={`w-5 h-5 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                    }`} />
                </div>
                <h3 className={`text-sm font-medium ${currentTheme.text.secondary}`}>{item.title}</h3>
                <p className={`text-base font-semibold ${currentTheme.text.primary}`}>{item.value}</p>
              </div>
            </a>
          ))}
        </div>

        {/* Main Content - 2 Column Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Contact Form - 2 columns */}
          <div className="lg:col-span-2">
            <div className={`rounded-xl border p-6 md:p-8 ${currentTheme.card} ${currentTheme.border}`}>
              <h2 className={`text-2xl font-bold mb-6 ${currentTheme.text.primary}`}>Send us a Message</h2>

              {/* Status Messages */}
              {globalError && (
                <div className={`flex items-center gap-3 p-4 mb-6 rounded-lg ${theme === 'dark' ? 'bg-red-900/30 text-red-300' : 'bg-red-50 text-red-700'
                  }`}>
                  <AlertCircle className="flex-shrink-0 w-5 h-5" />
                  <p className="flex-1 text-sm">{globalError}</p>
                  <button onClick={() => setGlobalError("")}>
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              )}

              {successMessage && (
                <div className={`flex items-center gap-3 p-4 mb-6 rounded-lg ${theme === 'dark' ? 'bg-green-900/30 text-green-300' : 'bg-green-50 text-green-700'
                  }`}>
                  <CheckCircle className="flex-shrink-0 w-5 h-5" />
                  <p className="flex-1 text-sm">{successMessage}</p>
                  <button onClick={() => setSuccessMessage("")}>
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              )}

              <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Name */}
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className={`absolute w-4 h-4 transform -translate-y-1/2 left-3 top-1/2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                        }`} />
                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleChange}
                        className={`w-full py-2.5 pl-10 pr-4 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${errors.name
                            ? 'border-red-500'
                            : currentTheme.input
                          }`}
                        placeholder="John Doe"
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className={`absolute w-4 h-4 transform -translate-y-1/2 left-3 top-1/2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                        }`} />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        className={`w-full py-2.5 pl-10 pr-4 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${errors.email
                            ? 'border-red-500'
                            : currentTheme.input
                          }`}
                        placeholder="john@example.com"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Phone */}
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className={`absolute w-4 h-4 transform -translate-y-1/2 left-3 top-1/2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                        }`} />
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={handleChange}
                        className={`w-full py-2.5 pl-10 pr-4 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input}`}
                        placeholder="+880 1234 567890"
                      />
                    </div>
                  </div>

                  {/* Order Number */}
                  <div>
                    <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>
                      Order Number
                    </label>
                    <div className="relative">
                      <Package className={`absolute w-4 h-4 transform -translate-y-1/2 left-3 top-1/2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                        }`} />
                      <input
                        id="orderNumber"
                        name="orderNumber"
                        type="text"
                        value={form.orderNumber}
                        onChange={handleChange}
                        className={`w-full py-2.5 pl-10 pr-4 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input}`}
                        placeholder="MEZ-2024-001"
                      />
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className={`block mb-2 text-sm font-medium ${currentTheme.text.primary}`}>
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    value={form.message}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none ${errors.message
                        ? 'border-red-500'
                        : currentTheme.input
                      }`}
                    placeholder="How can we help you?"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-500">{errors.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSending}
                  className={`w-full py-3 px-6 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${currentTheme.button.primary
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar - 1 column */}
          <div className="space-y-6">
            {/* Office Location */}
            <div className={`rounded-xl border p-6 ${currentTheme.card} ${currentTheme.border}`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 rounded-lg ${currentTheme.iconBg}`}>
                  <Building className={`w-5 h-5 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                    }`} />
                </div>
                <h3 className={`text-lg font-semibold ${currentTheme.text.primary}`}>Office Location</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className={`w-4 h-4 mt-1 flex-shrink-0 ${currentTheme.text.secondary}`} />
                  <p className={`text-sm ${currentTheme.text.secondary}`}>
                    Model School Road, Wirelessgate,<br />
                    Mohakhali, Dhaka 1212, Bangladesh
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className={`w-4 h-4 flex-shrink-0 ${currentTheme.text.secondary}`} />
                  <p className={`text-sm ${currentTheme.text.secondary}`}>
                    Mon-Sat: 9:00 AM - 6:00 PM
                  </p>
                </div>
                <a
                  href="https://maps.google.com/?q=23.780174,90.405923"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 text-sm font-medium ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                    } hover:underline`}
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions
                </a>
              </div>
            </div>

            {/* FAQ Preview */}
            <div className={`rounded-xl border p-6 ${currentTheme.card} ${currentTheme.border}`}>
              <h3 className={`text-lg font-semibold mb-4 ${currentTheme.text.primary}`}>Quick Answers</h3>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex items-start gap-2">
                      <faq.icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                        }`} />
                      <p className={`text-sm font-medium ${currentTheme.text.primary}`}>{faq.question}</p>
                    </div>
                    <p className={`text-xs pl-6 ${currentTheme.text.secondary}`}>{faq.answer}</p>
                  </div>
                ))}
              </div>
              <Link
                to="/faq"
                className={`inline-flex items-center gap-1 mt-4 text-sm font-medium ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                  } hover:underline`}
              >
                View all FAQs
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Social Links */}
            <div className={`rounded-xl border p-6 ${currentTheme.card} ${currentTheme.border}`}>
              <h3 className={`text-lg font-semibold mb-4 ${currentTheme.text.primary}`}>Connect With Us</h3>
              <div className="flex gap-3">
                {[
                  { icon: Facebook, href: "https://facebook.com", label: "Facebook" },
                  { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
                  { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
                  { icon: Youtube, href: "https://youtube.com", label: "YouTube" },
                ].map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-2 rounded-lg transition-colors ${theme === 'dark'
                        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    aria-label={social.label}
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Trust Badge */}
            <div className={`rounded-xl border p-6 ${currentTheme.card} ${currentTheme.border}`}>
              <div className="flex items-center gap-3 mb-3">
                <Shield className={`w-5 h-5 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`} />
                <h3 className={`text-sm font-medium ${currentTheme.text.primary}`}>Secure Communication</h3>
              </div>
              <p className={`text-xs ${currentTheme.text.secondary}`}>
                All messages are encrypted and handled with confidentiality. Your privacy is our priority.
              </p>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className={`mt-12 rounded-xl border overflow-hidden ${currentTheme.card} ${currentTheme.border}`}>
          <div className="h-[300px] relative">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3650.835042749982!2d90.40373531501052!3d23.780174084589244!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c74f1b8b8b8b%3A0x8b8b8b8b8b8b8b8b!2sMohakhali%2C%20Dhaka!5e0!3m2!1sen!2sbd!4v1620000000000!5m2!1sen!2sbd"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              title="Mondal Export Zone Location"
              className="w-full h-full"
            />
          </div>
        </div>
      </div>

      {/* Newsletter */}
      <div className="px-4 mt-20">
        <NewsletterBox />
      </div>
    </div>
  );
};

export default Contact;