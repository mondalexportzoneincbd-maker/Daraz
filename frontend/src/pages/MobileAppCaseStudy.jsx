import React from 'react';
import { Link } from 'react-router-dom';
import { BsArrowLeft, BsCalendar, BsClock, BsGraphUp, BsCheckCircle, BsLightning, BsShieldCheck, BsPeople, BsStar, BsDownload } from 'react-icons/bs';
import { FaReact, FaNodeJs, FaAws, FaApple, FaGoogle, FaMobile, FaUserFriends } from 'react-icons/fa';
import { SiMongodb, SiRedis, SiFirebase, SiTypescript, SiExpo, SiStripe } from 'react-icons/si';
import { IoStatsChart, IoNotifications, IoLockClosed } from 'react-icons/io5';

const MobileAppCaseStudy = () => {
  const caseStudy = {
    id: 6,
    title: "Fitness Tracking Mobile Application",
    client: "FitLife Wellness",
    industry: "Health & Fitness",
    duration: "6 months",
    teamSize: "6 developers",
    budget: "$95,000",
    results: {
      userGrowth: "500%",
      appStoreRating: "4.8/5",
      userRetention: "85%",
      workoutCompletion: "92%",
      revenueGrowth: "400%"
    },
    challenge: `FitLife Wellness needed a modern mobile application to compete in the crowded fitness market. Their existing web platform was underperforming with critical issues:

    • No native mobile presence - missing 65% of target audience
    • Poor user engagement with only 15% retention after 30 days
    • Limited offline functionality for workout tracking
    • No real-time progress tracking or social features
    • Inconsistent user experience across devices
    • Difficulty integrating with wearable devices
    • High customer churn due to lack of personalized features`,

    solution: `We developed a comprehensive cross-platform mobile application with advanced fitness tracking capabilities:

    Phase 1: Strategy & Discovery
    • Conducted user research with 500+ fitness enthusiasts
    • Analyzed competitor apps and market gaps
    • Designed user journey maps and feature prioritization
    • Created comprehensive UX/UI design system

    Phase 2: Cross-Platform Development
    • Built with React Native for iOS and Android compatibility
    • Implemented native modules for performance-critical features
    • Developed offline-first architecture for uninterrupted workouts
    • Integrated with Apple HealthKit and Google Fit

    Phase 3: Advanced Features
    • AI-powered workout recommendations and progress tracking
    • Social features for community engagement and challenges
    • Real-time synchronization across all user devices
    • Premium subscription model with personalized coaching`,

    technologies: [
      { 
        name: "React Native", 
        icon: <FaReact className="text-blue-400" />, 
        category: "Frontend",
        description: "Cross-platform framework"
      },
      { 
        name: "TypeScript", 
        icon: <SiTypescript className="text-blue-400" />, 
        category: "Frontend",
        description: "Type-safe development"
      },
      { 
        name: "Expo", 
        icon: <SiExpo className="text-gray-300" />, 
        category: "Development",
        description: "Rapid prototyping tool"
      },
      { 
        name: "Firebase", 
        icon: <SiFirebase className="text-yellow-400" />, 
        category: "Backend",
        description: "Real-time database & auth"
      },
      { 
        name: "Node.js", 
        icon: <FaNodeJs className="text-green-400" />, 
        category: "Backend",
        description: "API development"
      },
      { 
        name: "MongoDB", 
        icon: <SiMongodb className="text-green-400" />, 
        category: "Database",
        description: "User data storage"
      },
      { 
        name: "AWS", 
        icon: <FaAws className="text-orange-400" />, 
        category: "Infrastructure",
        description: "Cloud hosting & storage"
      },
      { 
        name: "Stripe", 
        icon: <SiStripe className="text-purple-400" />, 
        category: "Payments",
        description: "Subscription management"
      }
    ],

    features: [
      {
        title: "Cross-Platform",
        description: "Seamless experience on both iOS and Android with native performance",
        icon: <FaMobile className="text-blue-400" />
      },
      {
        title: "Offline Workouts",
        description: "Track workouts without internet connection with automatic sync",
        icon: <IoLockClosed className="text-green-400" />
      },
      {
        title: "Wearable Integration",
        description: "Connect with Apple Watch, Fitbit, and other fitness trackers",
        icon: <BsLightning className="text-purple-400" />
      },
      {
        title: "Social Challenges",
        description: "Compete with friends and join community fitness challenges",
        icon: <FaUserFriends className="text-orange-400" />
      },
      {
        title: "AI Coaching",
        description: "Personalized workout plans and progress recommendations",
        icon: <IoStatsChart className="text-red-400" />
      },
      {
        title: "Push Notifications",
        description: "Smart reminders and motivational alerts",
        icon: <IoNotifications className="text-yellow-400" />
      }
    ],

    metrics: [
      { label: "User Growth", value: "500%", change: "increase" },
      { label: "App Store Rating", value: "4.8/5", change: "improvement" },
      { label: "User Retention", value: "85%", change: "increase" },
      { label: "Workout Completion", value: "92%", change: "increase" },
      { label: "Revenue Growth", value: "400%", change: "increase" },
      { label: "App Downloads", value: "250K+", change: "increase" }
    ],

    appStoreData: {
      ios: { rating: 4.8, downloads: "150K", rank: "#3 Health & Fitness" },
      android: { rating: 4.7, downloads: "100K", rank: "#5 Health & Fitness" }
    },

    testimonial: {
      quote: "The mobile app completely transformed our business. User engagement skyrocketed, and we've seen incredible growth in both free and premium users. The technical execution was flawless, and the app performs beautifully on all devices.",
      author: "Sarah Martinez",
      position: "CEO, FitLife Wellness",
      avatar: "/api/placeholder/100/100"
    },

    gallery: [
      { type: "onboarding", label: "User Onboarding Flow" },
      { type: "workout", label: "Workout Tracking" },
      { type: "progress", label: "Progress Analytics" },
      { type: "social", label: "Social Features" },
      { type: "profile", label: "User Profile" }
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-green-900/50 to-blue-900/50">
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative px-4 py-16 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <Link
            to="/case-studies"
            className="inline-flex items-center gap-2 px-4 py-2 mb-8 text-sm font-semibold text-green-300 transition-all duration-300 border bg-green-900/30 rounded-xl hover:bg-green-800/30 hover:scale-105 border-green-700/30"
          >
            <BsArrowLeft size={16} />
            Back to Case Studies
          </Link>

          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="px-3 py-1 text-xs font-bold text-green-200 border rounded-full bg-green-800/50 border-green-600/50">
                  Mobile Development
                </div>
                <div className="flex items-center gap-2 px-3 py-1 text-xs font-bold text-blue-300 border rounded-full bg-blue-900/30 border-blue-700/50">
                  <BsCheckCircle size={12} />
                  Live on App Stores
                </div>
              </div>
              
              <h1 className="mb-4 text-4xl font-black tracking-tight text-white md:text-5xl">
                {caseStudy.title}
              </h1>
              
              <p className="mb-6 text-xl text-green-200">
                Building a cross-platform fitness app that achieved 500% user growth and 4.8-star ratings
              </p>

              <div className="flex items-center gap-4 p-4 border bg-white/5 rounded-xl backdrop-blur-sm border-white/10">
                <div className="flex items-center justify-center w-12 h-12 bg-green-600 rounded-lg">
                  <span className="text-2xl">💪</span>
                </div>
                <div>
                  <p className="text-sm text-green-300">Client</p>
                  <p className="text-lg font-bold text-white">{caseStudy.client}</p>
                  <p className="text-sm text-green-300">{caseStudy.industry}</p>
                </div>
              </div>

              {/* App Store Badges */}
              <div className="flex gap-4 mt-6">
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg">
                  <FaApple className="text-gray-300" />
                  <div>
                    <div className="flex items-center gap-1">
                      <BsStar className="text-yellow-400" size={12} />
                      <span className="text-sm font-semibold text-white">{caseStudy.appStoreData.ios.rating}</span>
                    </div>
                    <span className="text-xs text-gray-400">App Store</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg">
                  <FaGoogle className="text-green-400" />
                  <div>
                    <div className="flex items-center gap-1">
                      <BsStar className="text-yellow-400" size={12} />
                      <span className="text-sm font-semibold text-white">{caseStudy.appStoreData.android.rating}</span>
                    </div>
                    <span className="text-xs text-gray-400">Play Store</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border bg-white/5 rounded-xl backdrop-blur-sm border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <BsCalendar className="text-green-400" />
                    <span className="text-sm font-semibold text-green-300">Duration</span>
                  </div>
                  <p className="text-lg font-bold text-white">{caseStudy.duration}</p>
                </div>
                <div className="p-4 border bg-white/5 rounded-xl backdrop-blur-sm border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <BsPeople className="text-blue-400" />
                    <span className="text-sm font-semibold text-green-300">Team Size</span>
                  </div>
                  <p className="text-lg font-bold text-white">{caseStudy.teamSize}</p>
                </div>
                <div className="p-4 border bg-white/5 rounded-xl backdrop-blur-sm border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <BsClock className="text-purple-400" />
                    <span className="text-sm font-semibold text-green-300">Budget</span>
                  </div>
                  <p className="text-lg font-bold text-white">{caseStudy.budget}</p>
                </div>
                <div className="p-4 border bg-white/5 rounded-xl backdrop-blur-sm border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <BsDownload className="text-orange-400" />
                    <span className="text-sm font-semibold text-green-300">Downloads</span>
                  </div>
                  <p className="text-lg font-bold text-white">250K+</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-16 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Challenge Section */}
            <section className="mb-12">
              <h2 className="mb-6 text-3xl font-bold text-white">The Challenge</h2>
              <div className="p-8 border border-gray-700 bg-gray-800/50 rounded-2xl backdrop-blur-sm">
                <div className="prose prose-invert max-w-none">
                  <p className="text-gray-300 whitespace-pre-line">{caseStudy.challenge}</p>
                </div>
                
                <div className="grid gap-4 mt-6 sm:grid-cols-2">
                  <div className="p-4 border rounded-lg bg-red-900/20 border-red-800/50">
                    <h4 className="mb-2 font-semibold text-red-300">Before App Launch</h4>
                    <ul className="space-y-1 text-sm text-red-200">
                      <li>• No mobile presence</li>
                      <li>• 15% user retention</li>
                      <li>• No offline functionality</li>
                      <li>• Limited engagement</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg bg-green-900/20 border-green-800/50">
                    <h4 className="mb-2 font-semibold text-green-300">Market Opportunity</h4>
                    <ul className="space-y-1 text-sm text-green-200">
                      <li>• $30B fitness app market</li>
                      <li>• 65% mobile-first users</li>
                      <li>• High demand for personalization</li>
                      <li>• Growing wearable integration</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Solution Section */}
            <section className="mb-12">
              <h2 className="mb-6 text-3xl font-bold text-white">Our Solution</h2>
              <div className="p-8 border border-gray-700 bg-gray-800/50 rounded-2xl backdrop-blur-sm">
                <div className="prose prose-invert max-w-none">
                  <p className="text-gray-300 whitespace-pre-line">{caseStudy.solution}</p>
                </div>

                {/* Key Features */}
                <div className="mt-8">
                  <h4 className="mb-6 text-xl font-bold text-white">Core Features</h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {caseStudy.features.map((feature, index) => (
                      <div key={index} className="p-4 border rounded-lg bg-blue-900/20 border-blue-800/50">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-gray-700 rounded-lg">
                            {feature.icon}
                          </div>
                          <h5 className="font-bold text-white">{feature.title}</h5>
                        </div>
                        <p className="text-sm text-gray-300">{feature.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Technologies Section */}
            <section className="mb-12">
              <h2 className="mb-6 text-3xl font-bold text-white">Technology Stack</h2>
              <div className="p-8 border border-gray-700 bg-gray-800/50 rounded-2xl backdrop-blur-sm">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {caseStudy.technologies.map((tech, index) => (
                    <div
                      key={index}
                      className="p-4 text-center transition-colors duration-300 border border-gray-700 bg-gray-700/30 rounded-xl hover:border-green-500/50 hover:bg-gray-700/50"
                    >
                      <div className="flex justify-center mb-3 text-3xl">
                        {tech.icon}
                      </div>
                      <h4 className="mb-1 font-bold text-white">{tech.name}</h4>
                      <p className="mb-2 text-xs text-gray-400">{tech.category}</p>
                      <p className="text-sm text-gray-300">{tech.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Key Results */}
            <div className="p-6 border border-gray-700 bg-gray-800/50 rounded-2xl backdrop-blur-sm">
              <h3 className="flex items-center gap-2 mb-6 text-xl font-bold text-white">
                <BsGraphUp className="text-green-400" />
                Key Results
              </h3>
              <div className="space-y-4">
                {caseStudy.metrics.map((metric, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-700/30">
                    <span className="text-sm font-medium text-gray-300">{metric.label}</span>
                    <span className={`text-lg font-bold ${
                      metric.change === 'increase' || metric.change === 'improvement' 
                        ? 'text-green-400' 
                        : 'text-blue-400'
                    }`}>
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* App Store Performance */}
            <div className="p-6 text-white border bg-gradient-to-br from-green-600/80 to-blue-600/80 rounded-2xl border-green-500/30">
              <h3 className="mb-4 text-xl font-bold">App Store Performance</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-white/10">
                  <div className="flex items-center gap-2">
                    <FaApple className="text-gray-300" />
                    <span className="text-sm">iOS App Store</span>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <BsStar className="text-yellow-400" size={12} />
                      <span className="font-bold">{caseStudy.appStoreData.ios.rating}</span>
                    </div>
                    <div className="text-xs text-gray-300">{caseStudy.appStoreData.ios.downloads}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-white/10">
                  <div className="flex items-center gap-2">
                    <FaGoogle className="text-green-400" />
                    <span className="text-sm">Google Play Store</span>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <BsStar className="text-yellow-400" size={12} />
                      <span className="font-bold">{caseStudy.appStoreData.android.rating}</span>
                    </div>
                    <div className="text-xs text-gray-300">{caseStudy.appStoreData.android.downloads}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Testimonial */}
            <div className="p-6 border border-gray-700 bg-gray-800/50 rounded-2xl backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4">
                <BsCheckCircle className="text-xl text-green-400" />
                <h3 className="text-xl font-bold text-white">Client Testimonial</h3>
              </div>
              <blockquote className="mb-4">
                <p className="italic text-gray-300">
                  "{caseStudy.testimonial.quote}"
                </p>
              </blockquote>
              <div className="flex items-center gap-3 pt-4 border-t border-gray-600">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-green-600 to-blue-600">
                  <span className="text-sm font-bold text-white">SM</span>
                </div>
                <div>
                  <p className="font-semibold text-white">{caseStudy.testimonial.author}</p>
                  <p className="text-sm text-gray-400">{caseStudy.testimonial.position}</p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="p-6 border border-gray-700 bg-gray-800/50 rounded-2xl backdrop-blur-sm">
              <h3 className="mb-4 text-xl font-bold text-white">Ready to Build Your Mobile App?</h3>
              <p className="mb-4 text-sm text-gray-300">
                Let's discuss how we can create a successful mobile application for your business.
              </p>
              <Link
                to="/contact"
                className="block w-full px-4 py-3 font-semibold text-center text-white transition-all duration-300 bg-gradient-to-r from-green-600 to-blue-600 rounded-xl hover:from-green-500 hover:to-blue-500 hover:scale-105 hover:shadow-lg hover:shadow-green-500/25"
              >
                Start Your Project
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileAppCaseStudy;