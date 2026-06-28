import React, { useState, useContext, useEffect, useCallback, useRef } from "react";
import { ShopContext } from "../context/ShopContext";
import { toast } from "react-toastify";
import {
  ShieldCheck,
  Loader2,
  CheckCircle,
  Sparkles,
  X,
  CreditCard,
  BadgeCheck,
  Zap,
  Crown,
  Star,
  ChevronRight,
  Heart,
  TrendingUp,
  Gift,
  Calendar,
  Users,
  Award,
  Clock,
  RotateCcw,
  Eye,
  EyeOff
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import axios from "axios";

// Stripe public key
const stripePromise = loadStripe(
  "pk_test_51S6FheFtdqOCSUsOS6BPKCl4p0Re02ovdubSUcJz6fCadEAqnYNdRFNvX1OwyISPISSMUiB9RiNxq49YXmIOSz7M003SKZZPBO",
  {}
);

// Custom Hooks
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  };

  return [storedValue, setValue];
};

const useClickOutside = (ref, callback) => {
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        callback();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [ref, callback]);
};

const useScrollAnimation = () => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
};

// Utility Functions
const formatCurrency = (amount) => `$${(amount / 100).toFixed(2)}`;

const createRipple = (event) => {
  const button = event.currentTarget;
  const circle = document.createElement("span");
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;

  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${event.clientX - button.offsetLeft - radius}px`;
  circle.style.top = `${event.clientY - button.offsetTop - radius}px`;
  circle.classList.add("ripple");

  const ripple = button.getElementsByClassName("ripple")[0];
  if (ripple) ripple.remove();

  button.appendChild(circle);
};

const animateValue = (element, start, end, duration) => {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const currentValue = Math.floor(start + progress * (end - start));
    element.innerHTML = formatCurrency(currentValue);
    if (progress < 1) window.requestAnimationFrame(step);
  };
  window.requestAnimationFrame(step);
};

// Enhanced Membership Plans with black & white professional styling
const membershipPlans = [
  {
    id: "basic",
    name: "Starter",
    desc: "Perfect for new creators",
    price: 500,
    originalPrice: 700,
    duration: "1 month",
    color: "from-gray-50 to-gray-100",
    border: "border-gray-300",
    icon: <Star className="text-gray-700" />,
    badgeColor: "bg-gray-600",
    features: [
      "Verified badge on profile",
      "20% off coupon code",
      "Priority listing in search",
      "Basic analytics dashboard",
      "Standard support response"
    ],
    popular: false
  },
  {
    id: "pro",
    name: "Professional",
    desc: "Best for growing businesses",
    price: 1200,
    originalPrice: 1500,
    duration: "3 months",
    color: "from-gray-100 to-gray-200",
    border: "border-gray-400",
    icon: <Zap className="text-gray-800" />,
    badgeColor: "bg-gray-700",
    features: [
      "All Starter features",
      "30% off coupon code",
      "Featured placement",
      "Early access to sales",
      "Advanced analytics",
      "Priority support",
      "Social media promotion"
    ],
    popular: true
  },
  {
    id: "premium",
    name: "Enterprise",
    desc: "Maximum visibility & benefits",
    price: 4000,
    originalPrice: 4800,
    duration: "12 months",
    color: "from-gray-200 to-gray-300",
    border: "border-gray-600",
    icon: <Crown className="text-gray-900" />,
    badgeColor: "bg-gray-800",
    features: [
      "All Professional features",
      "50% off coupon code",
      "Premium support 24/7",
      "Custom profile theme",
      "Exclusive deals & offers",
      "Dedicated account manager",
      "API access",
      "Custom branding options"
    ],
    popular: false
  },
];

// Modern Card Input Styling - Black & White
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#1F2937',
      fontFamily: 'Inter, sans-serif',
      '::placeholder': { color: '#6B7280' },
      padding: '16px',
    },
  },
};

// Enhanced Payment Form with black & white styling
const StripePaymentForm = ({ plan, token, backendUrl, onCancel, onConfirm }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [saveCard, setSaveCard] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [showCouponInput, setShowCouponInput] = useState(false);

  const applyCoupon = () => {
    const coupons = {
      "WELCOME10": 0.1,
      "VERIFY20": 0.2,
      "SAVE30": 0.3
    };

    if (coupons[couponCode.toUpperCase()]) {
      setDiscount(coupons[couponCode.toUpperCase()]);
      toast.success(`Coupon applied! ${coupons[couponCode.toUpperCase()] * 100}% discount`);
    } else {
      toast.error("Invalid coupon code");
    }
  };

  const finalPrice = plan.price * (1 - discount);

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) {
      toast.error("Payment system not ready. Please try again.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await axios.post(
        `${backendUrl}/api/payment/create-payment-intent`,
        {
          planId: plan.id,
          couponCode: couponCode || undefined,
          saveCard
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!data.clientSecret) {
        throw new Error("Invalid response from server: missing clientSecret");
      }

      const clientSecret = data.clientSecret;

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: "Customer Name",
          },
        },
      });

      if (result.error) {
        toast.error(result.error.message);
        return;
      }

      if (result.paymentIntent.status === "succeeded") {
        const verificationRes = await axios.put(
          `${backendUrl}/api/user/request-verification`,
          {
            planId: plan.id,
            paymentId: result.paymentIntent.id,
            paymentDetails: result.paymentIntent,
            couponUsed: couponCode || null
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (verificationRes.data.success) {
          toast.success("Payment successful! Verification request sent to admin.");
          onConfirm(result.paymentIntent);
        } else {
          throw new Error(verificationRes.data.message || "Failed to submit verification request");
        }
      }
    } catch (err) {
      console.error("Payment error:", err);
      if (err.response?.status === 404) {
        toast.error("Verification endpoint not found. Please contact support.");
      } else {
        toast.error(err.response?.data?.message || err.message || "Payment failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Price Summary */}
      <div className="p-4 border border-gray-200 bg-gray-50 rounded-xl">
        <div className="flex justify-between mb-2">
          <span className="text-gray-600">Plan</span>
          <span className="font-semibold text-gray-900">{plan.name}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Discount ({discount * 100}%)</span>
            <span>-{formatCurrency(plan.price * discount)}</span>
          </div>
        )}
        <div className="flex justify-between pt-2 border-t border-gray-300">
          <span className="font-semibold text-gray-900">Total</span>
          <span className="text-lg font-bold text-gray-900">{formatCurrency(finalPrice)}</span>
        </div>
      </div>

      {/* Coupon Section */}
      <div className="p-4 border border-gray-300 rounded-xl">
        <button
          type="button"
          onClick={() => setShowCouponInput(!showCouponInput)}
          className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          <Gift size={16} />
          {showCouponInput ? "Hide coupon" : "Apply coupon"}
        </button>

        {showCouponInput && (
          <div className="flex gap-2 mt-3">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Enter coupon code"
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
            />
            <button
              type="button"
              onClick={applyCoupon}
              className="px-4 py-2 text-sm font-medium text-white transition-colors bg-gray-700 rounded-lg hover:bg-gray-800"
            >
              Apply
            </button>
          </div>
        )}
      </div>

      {/* Card Details */}
      <div className="p-1 bg-gray-800 rounded-2xl">
        <div className="p-3 bg-white sm:p-4 rounded-xl">
          <CardElement options={CARD_ELEMENT_OPTIONS} />
        </div>
      </div>

      {/* Save Card Option */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={saveCard}
          onChange={(e) => setSaveCard(e.target.checked)}
          className="w-4 h-4 text-gray-700 border-gray-300 rounded focus:ring-gray-500"
        />
        <span className="text-sm text-gray-700">Save card for future payments</span>
      </label>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2.5 text-gray-700 transition-all duration-300 bg-gray-100 border border-gray-300 rounded-xl hover:bg-gray-200 active:scale-95 ripple-button sm:px-5"
        >
          Cancel
        </button>
        <button
          onClick={handlePayment}
          disabled={loading || !stripe}
          className="flex items-center justify-center gap-2 px-4 py-2.5 text-white transition-all duration-300 bg-gray-900 rounded-xl hover:bg-gray-800 disabled:opacity-50 active:scale-95 shadow-lg hover:shadow-gray-900/25 ripple-button sm:px-6"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <CreditCard size={18} />}
          Pay {formatCurrency(finalPrice)}
        </button>
      </div>
    </div>
  );
};

// Plan Comparison Component
const PlanComparison = ({ selectedPlan, onPlanSelect }) => {
  const [showComparison, setShowComparison] = useState(false);

  const features = [
    { name: "Verified Badge", basic: true, pro: true, premium: true },
    { name: "Discount Coupon", basic: "20%", pro: "30%", premium: "50%" },
    { name: "Priority Listing", basic: true, pro: true, premium: true },
    { name: "Featured Placement", basic: false, pro: true, premium: true },
    { name: "Advanced Analytics", basic: false, pro: true, premium: true },
    { name: "Premium Support", basic: false, pro: true, premium: "24/7" },
    { name: "Custom Theme", basic: false, pro: false, premium: true },
    { name: "Dedicated Manager", basic: false, pro: false, premium: true },
  ];

  return (
    <>
      <button
        onClick={() => setShowComparison(true)}
        className="flex items-center justify-center gap-2 mx-auto mt-4 text-sm font-medium text-gray-700 hover:text-gray-900"
      >
        <Eye size={16} />
        Compare all plans
      </button>

      {showComparison && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-6xl max-h-[90vh] overflow-auto bg-white rounded-2xl shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between p-6 bg-white border-b border-gray-300">
              <h3 className="text-xl font-bold text-gray-900">Plan Comparison</h3>
              <button
                onClick={() => setShowComparison(false)}
                className="p-2 text-gray-400 transition-colors rounded-lg hover:text-gray-600 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="col-span-1">
                  <div className="h-16"></div>
                  {features.map((feature, index) => (
                    <div key={index} className="h-12 p-2 text-sm font-medium text-gray-700 border-b border-gray-300">
                      {feature.name}
                    </div>
                  ))}
                </div>

                {membershipPlans.map((plan) => (
                  <div key={plan.id} className={`relative border-2 rounded-lg ${selectedPlan === plan.id ? 'border-gray-700 shadow-lg' : 'border-gray-300'
                    }`}>
                    {plan.popular && (
                      <div className="absolute transform -translate-x-1/2 -top-3 left-1/2">
                        <span className="px-3 py-1 text-xs font-bold text-white bg-gray-700 rounded-full">
                          MOST POPULAR
                        </span>
                      </div>
                    )}

                    <div className="p-4 text-center">
                      <div className="flex justify-center mb-2">
                        {React.cloneElement(plan.icon, { size: 24 })}
                      </div>
                      <h4 className="font-bold text-gray-900">{plan.name}</h4>
                      <p className="text-lg font-bold text-gray-900">{formatCurrency(plan.price)}</p>
                      <p className="text-xs text-gray-500">{plan.duration}</p>
                    </div>

                    <div className="border-t border-gray-300">
                      {features.map((feature, index) => (
                        <div key={index} className="h-12 p-2 text-center border-b border-gray-300">
                          <span className={`text-sm ${feature[plan.id] === true ? 'text-green-600' :
                            feature[plan.id] === false ? 'text-gray-400' :
                              'text-gray-700 font-semibold'
                            }`}>
                            {feature[plan.id] === true ? '✓' :
                              feature[plan.id] === false ? '✗' :
                                feature[plan.id]}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="p-4">
                      <button
                        onClick={() => {
                          onPlanSelect(plan.id);
                          setShowComparison(false);
                        }}
                        className={`w-full py-2 px-4 rounded-lg font-semibold transition-all ${selectedPlan === plan.id
                          ? 'bg-gray-700 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                      >
                        {selectedPlan === plan.id ? 'Selected' : 'Select Plan'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Enhanced Progress Tracker
const ProgressTracker = ({ currentStep }) => {
  const steps = [
    { id: 1, name: 'Select Plan', icon: <Star size={16} /> },
    { id: 2, name: 'Payment', icon: <CreditCard size={16} /> },
    { id: 3, name: 'Confirmation', icon: <BadgeCheck size={16} /> },
  ];

  return (
    <div className="flex items-center justify-between max-w-md mx-auto mb-8">
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div className="flex flex-col items-center">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${currentStep >= step.id
              ? 'bg-gray-700 border-gray-700 text-white'
              : 'border-gray-300 text-gray-400'
              }`}>
              {step.icon}
            </div>
            <span className={`mt-2 text-xs font-medium ${currentStep >= step.id ? 'text-gray-700' : 'text-gray-500'
              }`}>
              {step.name}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div className={`flex-1 h-0.5 mx-4 transition-colors duration-300 ${currentStep > step.id ? 'bg-gray-700' : 'bg-gray-300'
              }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

// Main Enhanced RequestBadge Component
const RequestBadge = () => {
  const { backendUrl, token } = useContext(ShopContext);
  const [selectedPlan, setSelectedPlan] = useLocalStorage('selectedPlan', null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const modalRef = useRef(null);
  const navigate = useNavigate();
  const [containerRef, isVisible] = useScrollAnimation();

  useClickOutside(modalRef, () => showPaymentModal && setShowPaymentModal(false));

  useEffect(() => {
    if (showPaymentModal) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = 'unset'; };
    }
  }, [showPaymentModal]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const planDetails = selectedPlan ? membershipPlans.find(p => p.id === selectedPlan) : null;

  const getCouponMsg = (planId) => {
    const messages = {
      basic: "You'll receive a 20% off coupon code in your email",
      pro: "You'll receive a 30% off coupon code in your email",
      premium: "You'll receive a 50% off coupon code in your email"
    };
    return messages[planId] || "";
  };

  const handlePlanSelect = (planId) => {
    setSelectedPlan(planId);
    setCurrentStep(1);

    const priceElement = document.getElementById('selected-price');
    if (priceElement && planDetails) {
      animateValue(priceElement, planDetails.price, membershipPlans.find(p => p.id === planId).price, 500);
    }
  };

  const handlePaymentInit = () => {
    setCurrentStep(2);
    setShowPaymentModal(true);
  };

  const handlePaymentConfirm = (payment) => {
    setPaymentDetails(payment);
    setShowPaymentModal(false);
    setShowConfirmModal(true);
    setCurrentStep(3);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200">
      {/* Professional Minimal Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 bg-gray-300 rounded-full w-72 h-72 mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute top-0 right-0 delay-1000 bg-gray-400 rounded-full w-72 h-72 mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute bottom-0 delay-500 bg-gray-500 rounded-full left-1/2 w-72 h-72 mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
      </div>

      {/* Enhanced Navigation */}
      <div className={`fixed top-0 w-full transition-all duration-300 z-40 ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-300' : 'bg-transparent'
        }`}>
        <div className="container flex items-center justify-between px-4 py-3 mx-auto">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-gray-700" size={20} />
            <span className="text-sm font-semibold text-gray-900 sm:text-base">Verified Badge</span>
          </div>
          <ProgressTracker currentStep={currentStep} />
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center w-full min-h-screen p-4 pt-20">
        {/* Enhanced Header */}
        <div ref={containerRef} className={`w-full max-w-6xl transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}>
          <div className="p-4 border border-gray-300 shadow-2xl bg-white/90 backdrop-blur-xl rounded-3xl sm:p-8">
            {/* Enhanced Stats */}
            <div className="grid grid-cols-2 gap-3 p-4 mb-8 bg-white border border-gray-300 shadow-lg rounded-2xl sm:grid-cols-4 lg:gap-6">
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-gray-100 rounded-full">
                  <Users className="text-gray-700" size={20} />
                </div>
                <p className="text-lg font-bold text-gray-900">500+</p>
                <p className="text-xs text-gray-600">Verified Users</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-gray-100 rounded-full">
                  <TrendingUp className="text-gray-700" size={20} />
                </div>
                <p className="text-lg font-bold text-gray-900">98%</p>
                <p className="text-xs text-gray-600">Satisfaction</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-gray-100 rounded-full">
                  <Award className="text-gray-700" size={20} />
                </div>
                <p className="text-lg font-bold text-gray-900">24h</p>
                <p className="text-xs text-gray-600">Avg. Approval</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-gray-100 rounded-full">
                  <Gift className="text-gray-700" size={20} />
                </div>
                <p className="text-lg font-bold text-gray-900">$50K+</p>
                <p className="text-xs text-gray-600">Savings</p>
              </div>
            </div>

            {/* Enhanced Plan Cards */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {membershipPlans.map(plan => (
                <div
                  key={plan.id}
                  className={`relative p-6 rounded-2xl border-2 transition-all duration-500 hover:scale-105 ${selectedPlan === plan.id
                    ? `border-gray-700 shadow-2xl ${plan.color}`
                    : `border-gray-300 ${plan.color} hover:shadow-xl`
                    } ${plan.popular ? 'ring-2 ring-gray-500 ring-opacity-50' : ''}`}
                >
                  {plan.popular && (
                    <div className="absolute transform -translate-x-1/2 -top-3 left-1/2">
                      <span className="px-4 py-1 text-xs font-bold text-white bg-gray-700 rounded-full shadow-lg">
                        MOST POPULAR
                      </span>
                    </div>
                  )}

                  {selectedPlan === plan.id && (
                    <div className="absolute -top-2 -right-2">
                      <div className="flex items-center justify-center w-8 h-8 bg-gray-700 rounded-full shadow-lg">
                        <CheckCircle size={16} className="text-white" />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg ${plan.badgeColor} bg-opacity-10`}>
                      {React.cloneElement(plan.icon, {
                        className: `w-6 h-6 ${plan.icon.props.className}`
                      })}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                      <p className="text-sm text-gray-600">{plan.desc}</p>
                    </div>
                  </div>

                  <div className="my-6 text-center">
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-3xl font-bold text-gray-900">
                        {formatCurrency(plan.price)}
                      </span>
                      <span className="text-sm text-gray-500">/month</span>
                    </div>
                    {plan.originalPrice > plan.price && (
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <span className="text-sm text-gray-400 line-through">
                          {formatCurrency(plan.originalPrice)}
                        </span>
                        <span className="px-2 py-1 text-xs font-bold text-green-600 bg-green-100 rounded-full">
                          Save {formatCurrency(plan.originalPrice - plan.price)}
                        </span>
                      </div>
                    )}
                    <p className="flex items-center justify-center gap-1 mt-2 text-sm text-gray-500">
                      <Calendar size={14} />
                      {plan.duration}
                    </p>
                  </div>

                  <ul className="mb-6 space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start text-sm text-gray-700">
                        <CheckCircle size={16} className="w-4 h-4 mr-3 mt-0.5 text-green-500 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handlePlanSelect(plan.id)}
                    className={`w-full py-3 font-semibold rounded-xl transition-all duration-300 border ${selectedPlan === plan.id
                      ? 'bg-gray-700 text-white shadow-lg hover:bg-gray-800 border-gray-700'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                      }`}
                  >
                    {selectedPlan === plan.id ? "Selected" : "Select Plan"}
                  </button>
                </div>
              ))}
            </div>

            {/* Plan Comparison */}
            <PlanComparison selectedPlan={selectedPlan} onPlanSelect={handlePlanSelect} />

            {/* Enhanced CTA Section */}
            <div className="p-6 mt-8 border border-gray-700 shadow-2xl bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl">
              <div className="text-center text-white">
                <h3 className="mb-2 text-xl font-bold">Ready to Get Verified?</h3>
                <p className="mb-4 opacity-90">Join thousands of trusted creators and businesses</p>

                {selectedPlan && (
                  <div className="flex flex-col items-center justify-center gap-2 mb-4 sm:flex-row sm:gap-4">
                    <div className="text-sm opacity-90">Selected: <strong>{planDetails?.name}</strong></div>
                    <div className="text-lg font-bold">{formatCurrency(planDetails?.price || 0)}</div>
                  </div>
                )}

                <button
                  onClick={handlePaymentInit}
                  disabled={!selectedPlan}
                  className="flex items-center justify-center w-full max-w-md gap-3 px-8 py-4 mx-auto font-bold text-gray-900 transition-all duration-300 bg-white border border-gray-300 rounded-xl hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed ripple-button"
                >
                  <Sparkles size={20} />
                  {selectedPlan ? "Continue to Secure Payment" : "Select a Plan to Continue"}
                  <ChevronRight size={20} />
                </button>

                <div className="flex items-center justify-center gap-4 mt-4 text-xs opacity-80">
                  <ShieldCheck size={14} />
                  <span>Secure payment · 256-bit SSL encryption</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Payment Modal - Fixed for Mobile */}
        {showPaymentModal && planDetails && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4 bg-black/60 backdrop-blur-md">
            <div ref={modalRef} className="relative w-full max-w-full mx-auto my-0 sm:max-w-md" style={{ maxHeight: 'calc(100vh - 2rem)' }}>
              <div className="relative flex flex-col h-full overflow-hidden bg-white border border-gray-300 shadow-2xl rounded-t-2xl sm:rounded-2xl">
                <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-white border-b border-gray-300 sm:p-5">
                  <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">Complete Payment</h2>
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="p-1 text-gray-400 transition-colors rounded-lg hover:text-gray-600 hover:bg-gray-100 sm:p-2"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 min-h-0 p-4 overflow-y-auto sm:p-6">
                  <Elements stripe={stripePromise}>
                    <StripePaymentForm
                      plan={planDetails}
                      token={token}
                      backendUrl={backendUrl}
                      onCancel={() => setShowPaymentModal(false)}
                      onConfirm={handlePaymentConfirm}
                    />
                  </Elements>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Confirmation Modal - Fixed for Mobile */}
        {showConfirmModal && paymentDetails && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4 bg-black/60 backdrop-blur-md">
            <div className="relative w-full max-w-full mx-auto my-0 sm:max-w-md" style={{ maxHeight: 'calc(100vh - 2rem)' }}>
              <div className="relative flex flex-col h-full overflow-hidden bg-white border border-gray-300 shadow-2xl rounded-t-2xl sm:rounded-2xl">
                <div className="flex-1 min-h-0 p-4 overflow-y-auto text-center sm:p-6">
                  <div className="flex justify-center mb-4">
                    <div className="relative">
                      <div className="flex items-center justify-center w-20 h-20 rounded-full shadow-lg bg-gradient-to-r from-gray-700 to-gray-900">
                        <CheckCircle size={32} className="text-white" />
                      </div>
                      <div className="absolute inset-0 rounded-full animate-ping bg-gray-700/30"></div>
                    </div>
                  </div>

                  <h2 className="mb-2 text-2xl font-bold text-gray-900">Welcome to the Club!</h2>
                  <p className="mb-4 text-gray-600">
                    You're now a <span className="font-semibold text-gray-700">{planDetails.name}</span> member
                  </p>

                  <div className="p-4 mb-4 border border-gray-300 bg-gray-50 rounded-xl">
                    <div className="flex justify-between py-2">
                      <span className="text-gray-600">Amount Paid</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(paymentDetails.amount)}</span>
                    </div>
                    <div className="flex justify-between py-2 text-sm">
                      <span className="text-gray-500">Transaction ID</span>
                      <span className="font-mono text-gray-700">{paymentDetails.id.slice(-8)}</span>
                    </div>
                  </div>

                  <div className="p-4 mb-6 border border-gray-300 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-700">{getCouponMsg(planDetails.id)}</p>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        setShowConfirmModal(false);
                        navigate("/my-account/profile");
                      }}
                      className="w-full px-4 py-3 font-semibold text-white transition-all duration-300 bg-gray-900 rounded-lg shadow-md hover:bg-gray-800 active:scale-95 hover:shadow-gray-900/25"
                    >
                      View Your Profile
                    </button>
                    <button
                      onClick={() => setShowConfirmModal(false)}
                      className="w-full px-4 py-3 font-semibold text-gray-700 transition-all duration-300 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 active:scale-95"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Global Styles */}
      <style>{`
        .ripple {
          position: absolute;
          border-radius: 50%;
          background-color: rgba(255, 255, 255, 0.6);
          transform: scale(0);
          animation: ripple-animation 0.6s linear;
          pointer-events: none;
        }

        @keyframes ripple-animation {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }

        .ripple-button {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          user-select: none;
        }

        @media (max-width: 640px) {
          .ripple-button {
            width: 100%;
          }

          .ripple {
            animation: ripple-animation-mobile 0.6s linear;
          }

          @keyframes ripple-animation-mobile {
            to {
              transform: scale(6);
              opacity: 0;
            }
          }
        }

        /* Smooth scroll behavior */
        html {
          scroll-behavior: smooth;
        }

        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 6px;
        }

        ::-webkit-scrollbar-track {
          background: #f1f1f1;
        }

        ::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }

        /* Safe area support for modern mobile browsers */
        @supports(padding: max(0px)) {
          .safe-area-bottom {
            padding-bottom: max(1rem, env(safe-area-inset-bottom));
          }
        }
      `}</style>
    </div>
  );
};

export default RequestBadge;