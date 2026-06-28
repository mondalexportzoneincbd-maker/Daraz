import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCode,
  faMobile,
  faCloud,
  faRobot,
  faShieldHalved,
  faChartLine,
  faDatabase,
  faCogs,
  faLaptopCode,
  faServer,
  faPalette,
  faShoppingCart,
  faCheckCircle,
  faArrowRight,
  faRocket,
  faUsers,
  faLightbulb,
  faHeadset,
  faInfinity
} from '@fortawesome/free-solid-svg-icons';

const ServicesPage = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: false, threshold: 0.1 });

  const [activeTab, setActiveTab] = useState('development');

  const serviceCategories = {
    development: {
      title: 'Development Services',
      icon: faCode,
      services: [
        {
          title: 'Custom Web Development',
          description: 'Tailored web applications built with modern frameworks like React, Next.js, and Vue.js for optimal performance and user experience.',
          features: ['Responsive Design', 'Progressive Web Apps', 'Single Page Applications', 'E-commerce Solutions'],
          icon: faLaptopCode
        },
        {
          title: 'Mobile App Development',
          description: 'Native and cross-platform mobile applications for iOS and Android that deliver seamless user experiences.',
          features: ['React Native', 'Flutter', 'iOS & Android', 'App Store Deployment'],
          icon: faMobile
        },
        {
          title: 'Enterprise Software',
          description: 'Scalable enterprise solutions that streamline business processes and improve operational efficiency.',
          features: ['CRM Systems', 'ERP Solutions', 'Workflow Automation', 'Custom Business Logic'],
          icon: faServer
        }
      ]
    },
    cloud: {
      title: 'Cloud & DevOps',
      icon: faCloud,
      services: [
        {
          title: 'Cloud Infrastructure',
          description: 'Scalable cloud solutions using AWS, Azure, and Google Cloud Platform with optimized architecture.',
          features: ['AWS/Azure/GCP', 'Microservices', 'Serverless Architecture', 'Auto-scaling'],
          icon: faCloud
        },
        {
          title: 'DevOps & CI/CD',
          description: 'Automated deployment pipelines and infrastructure as code for rapid and reliable software delivery.',
          features: ['Docker & Kubernetes', 'CI/CD Pipelines', 'Infrastructure as Code', 'Monitoring & Logging'],
          icon: faCogs
        },
        {
          title: 'Database Solutions',
          description: 'Robust database design and management for optimal performance and data integrity.',
          features: ['SQL & NoSQL', 'Database Optimization', 'Data Migration', 'Backup & Recovery'],
          icon: faDatabase
        }
      ]
    },
    ai: {
      title: 'AI & Machine Learning',
      icon: faRobot,
      services: [
        {
          title: 'AI-Powered Solutions',
          description: 'Intelligent applications powered by machine learning algorithms and artificial intelligence.',
          features: ['Predictive Analytics', 'Computer Vision', 'Natural Language Processing', 'Recommendation Systems'],
          icon: faRobot
        },
        {
          title: 'Data Analytics',
          description: 'Transform your data into actionable insights with advanced analytics and visualization tools.',
          features: ['Big Data Processing', 'Business Intelligence', 'Real-time Analytics', 'Data Visualization'],
          icon: faChartLine
        },
        {
          title: 'Process Automation',
          description: 'Automate repetitive tasks and business processes with intelligent automation solutions.',
          features: ['RPA', 'Workflow Automation', 'Chatbots', 'Intelligent Document Processing'],
          icon: faCogs
        }
      ]
    },
    security: {
      title: 'Security & Consulting',
      icon: faShieldHalved,
      services: [
        {
          title: 'Cybersecurity',
          description: 'Comprehensive security solutions to protect your digital assets and ensure data privacy.',
          features: ['Security Audits', 'Penetration Testing', 'Compliance', 'Threat Monitoring'],
          icon: faShieldHalved
        },
        {
          title: 'Technical Consulting',
          description: 'Expert guidance on technology strategy, architecture, and digital transformation.',
          features: ['Technology Strategy', 'System Architecture', 'Digital Transformation', 'Technical Due Diligence'],
          icon: faUsers
        },
        {
          title: 'UI/UX Design',
          description: 'User-centered design solutions that create engaging and intuitive digital experiences.',
          features: ['User Research', 'Wireframing', 'Prototyping', 'Design Systems'],
          icon: faPalette
        }
      ]
    }
  };

  const stats = [
    { number: '500+', label: 'Projects Completed' },
    { number: '98%', label: 'Client Satisfaction' },
    { number: '50+', label: 'Expert Developers' },
    { number: '24/7', label: 'Support Available' }
  ];

  const processSteps = [
    {
      step: '01',
      title: 'Discovery & Planning',
      description: 'We analyze your requirements and create a detailed project roadmap.',
      icon: faLightbulb
    },
    {
      step: '02',
      title: 'Design & Prototyping',
      description: 'Our designers create wireframes and prototypes for your approval.',
      icon: faPalette
    },
    {
      step: '03',
      title: 'Development & Testing',
      description: 'Agile development with continuous testing and quality assurance.',
      icon: faCode
    },
    {
      step: '04',
      title: 'Deployment & Support',
      description: 'Smooth deployment followed by ongoing maintenance and support.',
      icon: faRocket
    }
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Hero Section - Square design */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/20 -z-10" />
        <div className="px-6 mx-auto max-w-7xl lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-0.5 bg-gradient-to-r from-blue-400 to-cyan-400"></div>
              <p className="text-sm font-medium tracking-wider text-cyan-400">OUR SERVICES</p>
              <div className="w-12 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-400"></div>
            </div>
            <h1 className="mb-6 text-4xl font-bold text-white md:text-5xl lg:text-6xl">
              Comprehensive <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Tech Solutions</span>
            </h1>
            <p className="max-w-3xl mx-auto mb-8 text-lg text-gray-300 md:text-xl">
              We deliver cutting-edge technology services that drive innovation and transform businesses. 
              From custom software development to AI solutions, we've got you covered.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <button className="px-8 py-3 font-medium text-white transition-all duration-300 bg-gradient-to-r from-blue-500 to-cyan-600 hover:shadow-xl hover:shadow-blue-500/25 hover:scale-105">
                Start Your Project
              </button>
              <button className="px-8 py-3 font-medium text-white transition-all duration-300 border border-cyan-400 hover:bg-cyan-400 hover:text-gray-900">
                <Link to="/case-studies/all-case-study">All Case Studies..</Link>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section - Square design */}
      <section className="py-16 bg-gray-800">
        <div className="px-6 mx-auto max-w-7xl lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 md:text-4xl">
                  {stat.number}
                </div>
                <div className="mt-2 text-sm text-gray-400 md:text-base">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Tabs Section - Square design */}
      <section ref={sectionRef} className="py-20 bg-gray-900">
        <div className="px-6 mx-auto max-w-7xl lg:px-8">
          <motion.div
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1
                }
              }
            }}
          >
            {/* Category Tabs - Square design */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {Object.entries(serviceCategories).map(([key, category]) => (
                <motion.button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-3 px-6 py-3 transition-all ${
                    activeTab === key
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <FontAwesomeIcon icon={category.icon} className="w-4 h-4" />
                  <span className="text-sm font-medium">{category.title}</span>
                </motion.button>
              ))}
            </div>

            {/* Services Grid - Square cards */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
            >
              {serviceCategories[activeTab].services.map((service, index) => (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="p-6 transition-all duration-300 border border-gray-700 group bg-gray-800/50 backdrop-blur-sm hover:border-cyan-400/30 hover:transform hover:-translate-y-2"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center justify-center w-12 h-12 text-white bg-gradient-to-br from-blue-500 to-purple-600">
                      <FontAwesomeIcon icon={service.icon} className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{service.title}</h3>
                  </div>
                  <p className="mb-4 text-gray-300">{service.description}</p>
                  <ul className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-sm text-cyan-400">
                        <FontAwesomeIcon icon={faCheckCircle} className="w-4 h-4 mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button className="flex items-center gap-2 mt-6 text-blue-400 transition-colors group-hover:text-cyan-400">
                    <span className="text-sm font-medium">Learn More</span>
                    <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Process Section - Square design */}
      <section className="py-20 bg-gray-800">
        <div className="px-6 mx-auto max-w-7xl lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-0.5 bg-gradient-to-r from-blue-400 to-cyan-400"></div>
              <p className="text-sm font-medium tracking-wider text-cyan-400">OUR PROCESS</p>
              <div className="w-12 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-400"></div>
            </div>
            <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl lg:text-5xl">
              How We <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Work</span>
            </h2>
            <p className="max-w-2xl mx-auto mb-12 text-gray-300">
              Our proven development process ensures quality, transparency, and successful project delivery.
            </p>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative p-6 text-center group"
              >
                {/* Connecting line for desktop - Square design */}
                {index < processSteps.length - 1 && (
                  <div className="absolute top-12 left-3/4 hidden w-full h-0.5 bg-gradient-to-r from-blue-400 to-cyan-400 lg:block" />
                )}
                
                <div className="relative z-10 flex flex-col items-center">
                  <div className="flex items-center justify-center w-16 h-16 mb-4 text-2xl font-bold text-white bg-gradient-to-br from-blue-500 to-purple-600">
                    {step.step}
                  </div>
                  <div className="flex items-center justify-center w-12 h-12 mb-4 text-white bg-gray-700">
                    <FontAwesomeIcon icon={step.icon} className="w-6 h-6" />
                  </div>
                  <h3 className="mb-3 text-lg font-bold text-white">{step.title}</h3>
                  <p className="text-sm text-gray-400">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Square design */}
      <section className="py-20 bg-gradient-to-br from-gray-800 to-gray-900">
        <div className="max-w-4xl px-6 mx-auto text-center lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="mb-6 text-3xl font-bold text-white md:text-4xl lg:text-5xl">
              Ready to Start Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Project?</span>
            </h2>
            <p className="max-w-2xl mx-auto mb-8 text-lg text-gray-300">
              Let's discuss your project requirements and create something amazing together. 
              Our team is ready to bring your ideas to life.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <button className="px-8 py-4 font-medium text-white transition-all duration-300 bg-gradient-to-r from-blue-500 to-cyan-600 hover:shadow-xl hover:shadow-blue-500/25 hover:scale-105">
                Get Free Consultation
              </button>
              <button className="px-8 py-4 font-medium text-white transition-all duration-300 border border-cyan-400 hover:bg-cyan-400 hover:text-gray-900">
                View Our Portfolio
              </button>
            </div>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faCheckCircle} className="text-green-400" />
                <span>No obligation</span>
              </div>
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faCheckCircle} className="text-green-400" />
                <span>Free consultation</span>
              </div>
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faCheckCircle} className="text-green-400" />
                <span>24/7 support</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default ServicesPage;