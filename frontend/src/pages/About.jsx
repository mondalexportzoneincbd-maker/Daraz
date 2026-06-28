import React, { useState, useEffect, useContext } from "react";
import Title from "../components/Title";
import NewsletterBox from "../components/NewsletterBox";
import { ShopContext } from "../context/ShopContext";
import { 
  CheckCircle, 
  Truck, 
  Headphones, 
  Globe,
  Users,
  Shield,
  Award,
  Building,
  MapPin,
  Clock,
  Star,
  TrendingUp,
  Package,
  Heart,
  Zap,
  Mail,
  Phone,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Linkedin,
  ChevronRight
} from "lucide-react";
import { Link } from "react-router-dom";

const About = () => {
  const [activeTab, setActiveTab] = useState(0);
  const { theme = 'light' } = useContext(ShopContext);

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
      section: {
        light: 'bg-gray-800',
        dark: 'bg-gray-900'
      },
      button: {
        primary: 'bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white',
        secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300'
      },
      iconBg: 'bg-gray-700',
      stats: 'bg-gray-800',
      timeline: {
        active: 'border-orange-500 bg-gray-800',
        inactive: 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
      }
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
      section: {
        light: 'bg-gray-50',
        dark: 'bg-white'
      },
      button: {
        primary: 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      },
      iconBg: 'bg-gray-100',
      stats: 'bg-white',
      timeline: {
        active: 'border-orange-500 bg-orange-50',
        inactive: 'border-gray-200 hover:border-gray-300 bg-white'
      }
    }
  };

  const currentTheme = themeStyles[theme];

  const statsData = [
    { 
      label: "Products", 
      value: "50K+", 
      icon: Package,
      change: "+25% this year"
    },
    { 
      label: "Happy Customers", 
      value: "2M+", 
      icon: Users,
      change: "+15% this year"
    },
    { 
      label: "Countries", 
      value: "20+", 
      icon: Globe,
      change: "Global reach"
    },
    { 
      label: "Years", 
      value: "5+", 
      icon: Award,
      change: "Industry experience"
    },
  ];

  const timelineData = [
    { 
      year: "2019", 
      title: "Company Founded",
      description: "Started with a vision to connect Bangladesh's finest products with global markets",
      achievements: ["Initial team of 5", "First 100 orders", "Local partnerships"]
    },
    { 
      year: "2021", 
      title: "Global Expansion",
      description: "Expanded operations to 15+ countries with enhanced logistics network",
      achievements: ["International warehouse", "5000+ products", "24/7 support team"]
    },
    { 
      year: "2024", 
      title: "Industry Leader",
      description: "Recognized as Bangladesh's fastest-growing export partner",
      achievements: ["2M+ customers", "20+ countries", "Award-winning service"]
    },
  ];

  const valuesData = [
    {
      title: "Quality First",
      description: "Every product undergoes rigorous quality checks to meet international standards.",
      icon: Shield,
      stats: "99.8% satisfaction"
    },
    {
      title: "Fast Delivery",
      description: "Express shipping with real-time tracking to over 20 countries worldwide.",
      icon: Truck,
      stats: "2-4 day delivery"
    },
    {
      title: "24/7 Support",
      description: "Round-the-clock customer service in multiple languages.",
      icon: Headphones,
      stats: "Under 2min response"
    },
    {
      title: "Best Prices",
      description: "Direct from manufacturers, ensuring competitive pricing without compromise.",
      icon: TrendingUp,
      stats: "30% average savings"
    }
  ];

  const teamData = [
    {
      name: "Milton Mondal",
      role: "Founder & CEO",
      bio: "15+ years in international trade",
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      social: { linkedin: "#", twitter: "#" }
    },
    {
      name: "Priom Mondal",
      role: "Managing Director",
      bio: "Supply chain optimization expert",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      social: { linkedin: "#", twitter: "#" }
    },
    {
      name: "Sarah Rahman",
      role: "Head of Operations",
      bio: "Logistics and customer experience",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      social: { linkedin: "#", twitter: "#" }
    }
  ];

  const achievementsData = [
    { year: "2019", achievement: "Company Founded", icon: Building },
    { year: "2020", achievement: "10,000 Orders Milestone", icon: Package },
    { year: "2021", achievement: "International Expansion", icon: Globe },
    { year: "2022", achievement: "1M Happy Customers", icon: Users },
    { year: "2023", achievement: "Industry Excellence Award", icon: Award },
    { year: "2024", achievement: "Global Recognition", icon: Star },
  ];

  return (
    <main className={`min-h-screen transition-colors duration-300 ${currentTheme.bg}`}>
      {/* Hero Section - Daraz Style */}
      <section className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative px-4 py-20 mx-auto text-center max-w-7xl sm:py-24">
          <h1 className="mb-4 text-4xl font-bold text-white sm:text-5xl md:text-6xl">
            About Us
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-white/90">
            Your trusted partner for quality products from Bangladesh since 2019
          </p>
          
          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-6 mt-12">
            {statsData.map((stat, index) => (
              <div key={index} className="flex items-center gap-3 px-6 py-3 bg-white/10 rounded-xl backdrop-blur-sm">
                <stat.icon className="w-5 h-5 text-white" />
                <div className="text-left">
                  <div className="text-xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-white/80">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="px-4 mx-auto -mt-12 max-w-7xl sm:px-6 lg:px-8">
        {/* Company Overview Card */}
        <div className={`rounded-xl border shadow-lg overflow-hidden ${currentTheme.card} ${currentTheme.border}`}>
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Content */}
            <div className="p-8 md:p-12">
              <div className={`inline-flex items-center gap-2 px-4 py-2 mb-6 text-sm font-medium rounded-full ${
                theme === 'dark' ? 'bg-orange-900/30 text-orange-300' : 'bg-orange-100 text-orange-600'
              }`}>
                <Building className="w-4 h-4" />
                Our Story
              </div>
              
              <h2 className={`text-3xl font-bold mb-6 ${currentTheme.text.primary}`}>
                Mondal Export Zone
              </h2>
              
              <div className={`space-y-4 ${currentTheme.text.secondary}`}>
                <p>
                  Founded in 2019, Mondal Export Zone began with a simple mission: to bring Bangladesh's finest products to the world. What started as a small trading company has grown into a trusted international export partner, serving over 2 million customers across 20+ countries.
                </p>
                <p>
                  We believe in quality, transparency, and customer satisfaction. Our team works tirelessly to ensure that every product meets international standards while maintaining competitive prices.
                </p>
              </div>

              {/* Mission & Vision */}
              <div className="grid grid-cols-1 gap-4 mt-8 sm:grid-cols-2">
                <div className={`p-4 rounded-lg border ${currentTheme.border}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-1.5 rounded-full ${theme === 'dark' ? 'bg-orange-900/30' : 'bg-orange-100'}`}>
                      <Zap className={`w-4 h-4 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
                    </div>
                    <h3 className={`font-semibold ${currentTheme.text.primary}`}>Our Mission</h3>
                  </div>
                  <p className={`text-sm ${currentTheme.text.secondary}`}>
                    To deliver exceptional value through quality products and reliable service.
                  </p>
                </div>
                <div className={`p-4 rounded-lg border ${currentTheme.border}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-1.5 rounded-full ${theme === 'dark' ? 'bg-orange-900/30' : 'bg-orange-100'}`}>
                      <Heart className={`w-4 h-4 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
                    </div>
                    <h3 className={`font-semibold ${currentTheme.text.primary}`}>Our Vision</h3>
                  </div>
                  <p className={`text-sm ${currentTheme.text.secondary}`}>
                    To be the most trusted export partner from Bangladesh, recognized globally.
                  </p>
                </div>
              </div>
            </div>

            {/* Image */}
            <div className="relative h-64 lg:h-auto">
              <img 
                src="https://images.unsplash.com/photo-1494412519320-aa613dfb7733?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80"
                alt="Warehouse"
                className="object-cover w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-transparent"></div>
            </div>
          </div>
        </div>

        {/* Values Section */}
        <section className="py-16">
          <div className="mb-12 text-center">
            <Title text1="OUR" text2="VALUES" />
            <p className={`mt-4 ${currentTheme.text.secondary}`}>
              What makes us different
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {valuesData.map((value, index) => (
              <div 
                key={index}
                className={`group relative p-6 rounded-xl border transition-all hover:shadow-lg ${
                  currentTheme.card
                } ${currentTheme.border} hover:border-orange-500`}
              >
                <div className={`inline-flex p-3 mb-4 rounded-lg ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                } group-hover:bg-orange-100 transition-colors`}>
                  <value.icon className={`w-6 h-6 ${
                    theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                  }`} />
                </div>
                <h3 className={`text-lg font-semibold mb-2 ${currentTheme.text.primary}`}>
                  {value.title}
                </h3>
                <p className={`text-sm mb-3 ${currentTheme.text.secondary}`}>
                  {value.description}
                </p>
                <div className={`text-xs font-medium ${
                  theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                }`}>
                  {value.stats}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline Section */}
        <section className="py-16">
          <div className="mb-12 text-center">
            <Title text1="OUR" text2="JOURNEY" />
            <p className={`mt-4 ${currentTheme.text.secondary}`}>
              Milestones that shaped our success
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {timelineData.map((item, index) => (
              <div
                key={index}
                className={`relative p-6 rounded-xl border transition-all cursor-pointer ${
                  activeTab === index 
                    ? currentTheme.timeline.active
                    : currentTheme.timeline.inactive
                }`}
                onClick={() => setActiveTab(index)}
              >
                {/* Year Badge */}
                <div className={`absolute -top-3 left-6 px-3 py-1 rounded-full text-sm font-bold ${
                  theme === 'dark' 
                    ? 'bg-orange-600 text-white' 
                    : 'bg-orange-500 text-white'
                }`}>
                  {item.year}
                </div>

                <div className="mt-4">
                  <h3 className={`text-xl font-bold mb-3 ${currentTheme.text.primary}`}>
                    {item.title}
                  </h3>
                  <p className={`text-sm mb-4 ${currentTheme.text.secondary}`}>
                    {item.description}
                  </p>
                  
                  {/* Achievements */}
                  <div className="space-y-2">
                    {item.achievements.map((achievement, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle className={`w-4 h-4 ${
                          theme === 'dark' ? 'text-green-400' : 'text-green-500'
                        }`} />
                        <span className={currentTheme.text.secondary}>{achievement}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Achievements Grid */}
        <section className="py-16">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {achievementsData.map((item, index) => (
              <div key={index} className={`p-4 text-center rounded-lg border ${currentTheme.card} ${currentTheme.border}`}>
                <div className={`flex items-center justify-center w-12 h-12 mx-auto mb-3 rounded-full ${
                  theme === 'dark' ? 'bg-orange-900/30' : 'bg-orange-100'
                }`}>
                  <item.icon className={`w-5 h-5 ${
                    theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                  }`} />
                </div>
                <div className={`text-sm font-bold ${currentTheme.text.primary}`}>{item.year}</div>
                <div className={`text-xs ${currentTheme.text.secondary}`}>{item.achievement}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Leadership Team */}
        <section className="py-16">
          <div className="mb-12 text-center">
            <Title text1="LEADERSHIP" text2="TEAM" />
            <p className={`mt-4 ${currentTheme.text.secondary}`}>
              Experienced professionals driving our vision
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teamData.map((person, index) => (
              <div key={index} className={`group rounded-xl border overflow-hidden ${currentTheme.card} ${currentTheme.border}`}>
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={person.image}
                    alt={person.name}
                    className="object-cover w-full h-full transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  
                  {/* Social Links */}
                  <div className="absolute flex gap-2 bottom-4 left-4">
                    <a href={person.social.linkedin} className="p-2 transition-colors rounded-lg bg-white/20 backdrop-blur-sm hover:bg-white/30">
                      <Linkedin className="w-4 h-4 text-white" />
                    </a>
                    <a href={person.social.twitter} className="p-2 transition-colors rounded-lg bg-white/20 backdrop-blur-sm hover:bg-white/30">
                      <Twitter className="w-4 h-4 text-white" />
                    </a>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className={`text-lg font-bold ${currentTheme.text.primary}`}>{person.name}</h3>
                  <p className={`text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                  }`}>{person.role}</p>
                  <p className={`text-sm ${currentTheme.text.secondary}`}>{person.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className={`my-16 p-8 rounded-xl border bg-gradient-to-r ${
          theme === 'dark' 
            ? 'from-gray-800 to-gray-900 border-gray-700' 
            : 'from-orange-50 to-white border-orange-100'
        }`}>
          <div className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
            <div>
              <h3 className={`text-2xl font-bold mb-2 ${currentTheme.text.primary}`}>
                Ready to start your journey with us?
              </h3>
              <p className={currentTheme.text.secondary}>
                Join thousands of satisfied customers worldwide
              </p>
            </div>
            <div className="flex gap-4">
              <Link
                to="/get-in-touch"
                className={`px-6 py-3 text-sm font-medium rounded-lg flex items-center gap-2 ${currentTheme.button.primary}`}
              >
                Contact Us
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className={`px-6 py-3 text-sm font-medium rounded-lg border flex items-center gap-2 ${currentTheme.button.secondary}`}
              >
                Shop Now
              </Link>
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-16">
          <NewsletterBox />
        </section>
      </div>
    </main>
  );
};

export default About;