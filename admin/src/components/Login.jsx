import React, { useState, useEffect } from 'react';
import axios from '../utils/axiosConfig';
import { toast } from 'react-toastify';
import apiService from '../services/apiService';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
  Loader,
  User,
  Shield,
  Smartphone,
  Globe,
  Zap,
  CheckCircle,
  X,
  ArrowBigRight
} from 'lucide-react';

const Login = ({ setToken }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const [securityCode, setSecurityCode] = useState('');
  const [showSecurity, setShowSecurity] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);

  // Animation on component mount
  useEffect(() => {
    setIsMounted(true);

    // Check if credentials were saved
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }

    // Check login attempts from localStorage
    const attempts = localStorage.getItem('loginAttempts');
    if (attempts && parseInt(attempts) >= 2) {
      setShowSecurity(true);
    }

    // Debug: Check backend connection on mount
    testBackendConnection();
  }, []);

  // ✅ Test backend connection
  const testBackendConnection = async () => {
    try {

      const response = await axios.get('/');
      return true;
    } catch (error) {
      console.error('❌ Backend connection failed:', error.message);
      toast.error('Cannot connect to server. Please check backend.');
      return false;
    }
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (showSecurity && securityCode !== "123456") {
        setError("Invalid security code");
        return;
      }

      const response = await apiService.admin.login({
        email: email.trim(),
        password
      });

      const res = response?.data || response;

      // ✅ SUCCESS LOGIN
      if (res?.success) {

        const token = res?.token;

        if (!token) {
          throw new Error('Login response missing token');
        }

        // Remember email logic
        if (rememberMe) {
          localStorage.setItem("rememberedEmail", email);
          localStorage.setItem("adminToken", token);
        } else {
          localStorage.removeItem("rememberedEmail");
          sessionStorage.setItem("adminToken", token);
        }

        setToken(token);

        localStorage.removeItem("loginAttempts");
        setLoginAttempts(0);

        toast.success("🛡️ Admin login successful!");

        setTimeout(() => {
          window.location.href = "/admin/dashboard";
        }, 1000);

      }

      // ❌ LOGIN FAILED
      else {
        const msg = response?.data?.message || "Login failed";

        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);

        localStorage.setItem("loginAttempts", newAttempts.toString());

        if (newAttempts >= 2) {
          setShowSecurity(true);
        }

        toast.error(msg);
        setError(msg);
      }

    } catch (error) {

      console.error("Login error:", error);

      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);
      localStorage.setItem("loginAttempts", newAttempts.toString());

      if (newAttempts >= 2) {
        setShowSecurity(true);
      }

      const msg =
        error?.response?.data?.message ||
        "Network or server error";

      toast.error(msg);
      setError(msg);

    } finally {
      setLoading(false);
    }
  };


  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const SecurityVerification = () => (
    <div className="p-6 mb-4 border border-orange-200 rounded-xl bg-orange-50">
      <div className="flex items-center mb-3">
        <Shield className="w-5 h-5 mr-2 text-orange-600" />
        <h3 className="font-semibold text-orange-800">Security Verification Required</h3>
      </div>
      <p className="mb-3 text-sm text-orange-700">
        Please enter the 6-digit code sent to your registered device.
      </p>
      <div className="flex gap-2">
        <input
          type="text"
          maxLength="6"
          placeholder="000000"
          value={securityCode}
          onChange={(e) => setSecurityCode(e.target.value.replace(/\D/g, ''))}
          className="flex-1 px-3 py-2 text-center border border-orange-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <button
          onClick={() => setShowSecurity(false)}
          className="px-3 py-2 text-orange-600 transition-colors rounded-lg hover:bg-orange-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  // Add debug info section


  return (
    <div className="flex items-center justify-center min-h-screen px-4 text-black bg-white">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-64 h-64 bg-blue-500 rounded-full -top-32 -left-32 mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute w-64 h-64 delay-1000 bg-purple-500 rounded-full -bottom-32 -right-32 mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
      </div>

      <div className={`relative w-full max-w-lg transform transition-all duration-1000 ${isMounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>

        {/* Main Card */}
        <div className="overflow-hidden bg-white">

          {/* Login Form */}
          {activeTab === 'login' && (
            <form onSubmit={onSubmitHandler} className="flex flex-col w-full gap-6 p-8">
              {/* Logo/Header */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-white/20 rounded-2xl">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h1 className="mb-2 text-2xl font-bold text-gray">Mondal Export Zone</h1>
                <p className="text-gray-600 ">Sign in to access admin panel</p>
                <div className="w-16 h-1 mx-auto mt-3 rounded-full bg-gradient-to-r from-blue-400 to-purple-400"></div>
              </div>

              {/* Error Display */}
              {error && (
                <div className="flex items-center p-2.5 border border-red-300 rounded bg-red-50">
                  <AlertCircle className="w-5 h-5 mr-2 text-red-500" />
                  <span className="text-red-700">{error}</span>
                </div>
              )}

              {/* Security Verification */}
              {showSecurity && <SecurityVerification />}


              {/* Email */}
              <div className="relative group">
                <Mail className="absolute w-5 h-5 text-black transform -translate-y-1/2 left-4 top-1/2" />
                <input
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  type="email"
                  placeholder="Admin email address"
                  className="w-full py-2 pl-12 pr-12 text-gray-900 placeholder-gray-500 transition-all duration-200 border rounded focus:ring-2"
                  required
                  disabled={loading}
                />
              </div>

              {/* Password */}
              <div className="relative group">
                <Lock className="absolute w-5 h-5 text-black -translate-y-1/2 left-4 top-1/2" />
                <input
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="w-full py-2 pl-12 pr-12 text-gray-900 placeholder-gray-500 transition-all duration-200 border rounded focus:ring-2"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute transition-colors transform -translate-y-1/2 text-white/60 right-4 top-1/2 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5 text-red-500" /> : <Eye className="w-5 h-5 text-green-600" />}
                </button>
              </div>

              {/* Remember Me & Forgot Password */}


              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full font-semibold py-2.5 px-6 rounded transition-all duration-300 flex items-center justify-center shadow-md transform hover:-translate-y-0.5 bg-black hover:shadow-lg text-white"
              >
                <div className="relative flex items-center justify-center">
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 mr-2 animate-spin" />
                      Securing Access...
                    </>
                  ) : (
                    <>
                      <ArrowBigRight className="w-5 h-5 mr-2 transition-transform group-hover:scale-110" />
                      Sign In
                    </>
                  )}
                </div>
              </button>

              {/* Debug Info (remove in production) */}


              {/* Security Indicators */}

            </form>
          )}

          {/* System Info Tab */}
          {activeTab === 'info' && (
            <div className="p-8">
              <div className="mb-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-white/20 rounded-2xl">
                  <Smartphone className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">System Status</h2>
                <p className="text-white/60">Real-time platform overview</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 border bg-white/5 border-white/10 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white/80">Server Status</span>
                    <div className="flex items-center text-green-400">
                      <div className="w-2 h-2 mr-2 bg-green-400 rounded-full animate-pulse"></div>
                      Online
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10">
                    <div className="w-3/4 h-2 bg-green-400 rounded-full"></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border bg-white/5 border-white/10 rounded-xl">
                    <div className="text-2xl font-bold text-white">98%</div>
                    <div className="text-sm text-white/60">Uptime</div>
                  </div>
                  <div className="p-4 border bg-white/5 border-white/10 rounded-xl">
                    <div className="text-2xl font-bold text-white">24/7</div>
                    <div className="text-sm text-white/60">Monitoring</div>
                  </div>
                </div>

                <div className="p-4 border bg-white/5 border-white/10 rounded-xl">
                  <h3 className="mb-3 font-semibold text-white">Active Sessions</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/60">Admin Users</span>
                      <span className="text-white">12</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/60">API Requests</span>
                      <span className="text-white">1.2k/min</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-black bg-indigo-400 border py-1.5">
            Security • v2.4.1
          </p>
          <p className="py-1.5 mt-1 text-xs text-black border bg-amber-200">
            Unauthorized access will be prosecuted
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;