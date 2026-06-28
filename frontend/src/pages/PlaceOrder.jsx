import React, { useContext, useState, useEffect, useRef } from 'react';
import Title from '../components/Title';
import CartTotal from '../components/CartTotal';
import { ShopContext } from '../context/ShopContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  CreditCard,
  Truck,
  CheckCircle,
  MapPin,
  Gift,
  Shield,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Loader,
  Sparkles,
  Tag,
  X
} from 'lucide-react';

const PlaceOrder = () => {
  const [method, setMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState('percentage');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [expandedSection, setExpandedSection] = useState('delivery');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [freeShippingApplied, setFreeShippingApplied] = useState(false);
  const [shippingCost, setShippingCost] = useState(0);
  const [shippingMethod, setShippingMethod] = useState('Standard Shipping');
  const [couponLoading, setCouponLoading] = useState(false);
  const [wallet, setWallet] = useState({ balance: 0 });

  const {
    backendUrl,
    cartItems,
    setCartItems,
    getCartAmount,
    delivery_fee,
    products,
    token,
    referralInfo,
    currency,
    fetchFreeShippingData,
    freeShippingData,
    validateCoupon
  } = useContext(ShopContext);

  const navigate = useNavigate();
  const formRef = useRef(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: '',
    color: '',
  });

  // Load saved addresses
  useEffect(() => {
    const loadSavedAddresses = async () => {
      try {
        const addresses = JSON.parse(localStorage.getItem('savedAddresses') || '[]');
        setSavedAddresses(addresses);

        if (addresses.length > 0) {
          const recentAddress = addresses[addresses.length - 1];
          setSelectedAddress(recentAddress.id);
          setFormData(recentAddress);
        }
      } catch (error) {
        console.error('Error loading saved addresses:', error);
      }
    };

    loadSavedAddresses();
  }, []);

  // Fetch free shipping data
  useEffect(() => {
    if (token && fetchFreeShippingData) {
      fetchFreeShippingData();
    }
  }, [token, fetchFreeShippingData]);

  // Calculate shipping based on free shipping status
  useEffect(() => {
    const calculateShipping = () => {
      const subtotal = getCartAmount();
      const FREE_SHIPPING_THRESHOLD = 5000; // Same as in cart

      // Check for free shipping from loyalty rewards
      const hasFreeShipping = freeShippingData?.active ||
        (freeShippingData?.hasLegacyFreeShipping === true);

      if (hasFreeShipping) {
        setShippingCost(0);
        setShippingMethod('Free Shipping (Loyalty Reward)');
        setFreeShippingApplied(true);

        // Check for coupon code
        if (freeShippingData?.active?.couponCode && freeShippingData.active.couponCode !== 'LEGACY_FREE_SHIPPING') {
          setCouponCode(freeShippingData.active.couponCode);
          toast.info('Your free shipping coupon has been applied!');
        }
      } else if (subtotal >= FREE_SHIPPING_THRESHOLD) {
        setShippingCost(0);
        setShippingMethod('Free Shipping (Over ₫5000)');
        setFreeShippingApplied(true);
      } else {
        setShippingCost(delivery_fee);
        setShippingMethod('Standard Shipping');
        setFreeShippingApplied(false);
      }
    };

    calculateShipping();
  }, [getCartAmount, delivery_fee, freeShippingData]);



  useEffect(() => {
    const loadWallet = async () => {
      if (!token) return;
      try {
        const response = await axios.get(`${backendUrl}/api/user/wallet`, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (response.data?.success) {
          setWallet(response.data.wallet || { balance: 0 });
        }
      } catch (error) {
        console.error('Failed to load wallet:', error);
      }
    };

    loadWallet();
  }, [backendUrl, token]);

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  const applyCoupon = async () => {
    const codeToUse = couponCode.trim();
    if (!codeToUse) {
      toast.error('Please enter a coupon code');
      return;
    }

    setCouponLoading(true);
    try {
      if (validateCoupon) {
        const result = await validateCoupon(codeToUse);
        if (result.success) {
          setAppliedCoupon({
            code: codeToUse.toUpperCase(),
            discount: result.discount,
            discountType: result.discountType || 'percentage',
            type: result.couponType || 'discount',
            message: result.message
          });

          // Update discount values
          setDiscount(result.discount);
          setDiscountType(result.discountType || 'percentage');

          toast.success(result.message || "Coupon applied successfully!");

          // If it's a free shipping coupon, update shipping
          if (result.shippingDiscount) {
            setShippingCost(0);
            setShippingMethod(`Free Shipping (Coupon: ${codeToUse.toUpperCase()})`);
            setFreeShippingApplied(true);
          }
        } else {
          toast.error(result.message || "Invalid coupon code");
          setAppliedCoupon(null);
          setDiscount(0);
        }
      } else {
        // Fallback to manual validation
        if (codeToUse.toUpperCase() === "WELCOME10") {
          setAppliedCoupon({
            code: codeToUse.toUpperCase(),
            discount: 10,
            discountType: 'percentage',
            type: 'discount'
          });
          setDiscount(10);
          setDiscountType('percentage');
          toast.success("Coupon applied! 10% discount added.");
        } else {
          toast.error("Invalid coupon code. Try 'WELCOME10'");
          setAppliedCoupon(null);
          setDiscount(0);
        }
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      toast.error("Failed to apply coupon. Please try again.");
      setAppliedCoupon(null);
      setDiscount(0);
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setDiscount(0);
    toast.info("Coupon removed");
  };

  useEffect(() => {
    if (!couponCode && referralInfo?.referralCoupons?.length > 0) {
      const code = referralInfo.referralCoupons[0].code;
      setCouponCode(code);
      // Apply the referral coupon
      const applyReferralCoupon = async () => {
        if (validateCoupon) {
          const result = await validateCoupon(code);
          if (result.success) {
            setAppliedCoupon({
              code: code.toUpperCase(),
              discount: result.discount,
              discountType: result.discountType || 'percentage',
              type: result.couponType || 'discount',
              message: result.message
            });
            setDiscount(result.discount);
            setDiscountType(result.discountType || 'percentage');
          }
        }
      };
      applyReferralCoupon();
    }
  }, [referralInfo, validateCoupon]);

  const saveAddress = () => {
    const newAddress = {
      ...formData,
      id: Date.now().toString(),
      isDefault: savedAddresses.length === 0
    };

    const updatedAddresses = [...savedAddresses, newAddress];
    setSavedAddresses(updatedAddresses);
    localStorage.setItem('savedAddresses', JSON.stringify(updatedAddresses));
    setSelectedAddress(newAddress.id);
    toast.success('Address saved for future use!');
  };

  const selectAddress = (address) => {
    setFormData(address);
    setSelectedAddress(address.id);
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const orderItems = [];
      for (const productId in cartItems) {
        for (const size in cartItems[productId]) {
          for (const color in cartItems[productId][size]) {
            const quantity = cartItems[productId][size][color];
            const product = products.find((p) => p._id === productId);
            if (product && quantity > 0) {
              orderItems.push({
                productId,
                name: product.name,
                image: product.image?.[0] || '',
                price: product.price,
                size,
                color,
                quantity,
              });
            }
          }
        }
      }

      if (orderItems.length === 0) {
        toast.error('Your cart is empty.');
        setIsSubmitting(false);
        return;
      }

      // Calculate totals
      const subtotal = getCartAmount();

      // Calculate discount amount
      let discountAmount = 0;
      if (appliedCoupon && appliedCoupon.discountType === 'percentage') {
        discountAmount = subtotal * (appliedCoupon.discount / 100);
      } else if (appliedCoupon && appliedCoupon.discountType === 'amount') {
        discountAmount = appliedCoupon.discount;
      }

      // Calculate total with shipping
      const total = Math.max(0, subtotal - discountAmount + shippingCost);
      const finalAmount = parseFloat(total.toFixed(2));

      // Prepare order data with free shipping info
      const orderData = {
        address: formData,
        items: orderItems,
        amount: finalAmount,
        subtotal: subtotal,
        shipping: {
          cost: shippingCost,
          method: shippingMethod,
          freeShippingApplied: freeShippingApplied
        },
        couponCode: appliedCoupon?.code || undefined,
        couponDetails: appliedCoupon || undefined,
        discountAmount: discountAmount,
        paymentMethod: method === 'wallet' ? 'WALLET' : method
      };

      const response = await axios.post(
        `${backendUrl}/api/order/place`,
        orderData,
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (response.data.success) {
        const orderId = response.data?.orderId || response.data?.order?._id;

        // Mark free shipping coupon as used if applicable
        if (freeShippingApplied && freeShippingData?.active?.couponCode &&
          freeShippingData.active.couponCode !== 'LEGACY_FREE_SHIPPING') {
          try {
            await axios.post(
              `${backendUrl}/api/coupon/free-shipping/mark-used`,
              {
                couponCode: freeShippingData.active.couponCode,
                orderId: orderId
              },
              {
                withCredentials: true,
                headers: token ? { Authorization: `Bearer ${token}` } : {},
              }
            );
            console.log('Free shipping coupon marked as used');
          } catch (error) {
            console.error('Error marking free shipping coupon as used:', error);
          }

          setCartItems({});
          const methodLabel = paymentMethods.find((payment) => payment.id === method)?.name || String(method).toUpperCase();
          toast.success(`Order placed successfully with ${methodLabel}!`);
          navigate('/my-orders', { replace: true, state: { orderPlaced: true, orderId } });
        }
      } else {
        // For online payments, you might want to handle differently
        toast.error(response.data.message || 'Failed to place order');
      }
    } catch (error) {
      console.error('Order error:', error);
      if (
        error.response &&
        error.response.status === 400 &&
        error.response.data?.removedItems
      ) {
        const removed = error.response.data.removedItems;
        setCartItems((prev) => {
          const updated = { ...prev };
          removed.forEach((id) => {
            delete updated[id];
          });
          return updated;
        });
        toast.error(
          error.response.data.message ||
          'Some products were not found and have been removed.'
        );
      } else {
        toast.error(
          error.response?.data?.message || error.message || 'Order failed.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate final amount
  const subtotal = getCartAmount();

  // Calculate discount
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = subtotal * (appliedCoupon.discount / 100);
    } else if (appliedCoupon.discountType === 'amount') {
      discountAmount = appliedCoupon.discount;
    }
  }

  const finalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  const paymentMethods = [
    { id: 'cod', name: 'Cash on Delivery', icon: Truck, description: 'Pay when your order arrives', badge: 'Pay at door' },
    { id: 'wallet', name: 'Store Wallet', icon: CreditCard, description: `Pay using store credit (${currency}${Number(wallet?.balance || 0).toFixed(2)} available)`, badge: 'Wallet' },
    { id: 'bkash', name: 'bKash', icon: CreditCard, description: 'Pay securely with bKash', badge: 'Mobile' },
    { id: 'nagad', name: 'Nagad', icon: CreditCard, description: 'Pay securely with Nagad', badge: 'Mobile' },
    { id: 'roket', name: 'Rocket', icon: CreditCard, description: 'Pay securely with Rocket', badge: 'Mobile' },
    { id: 'visa', name: 'Visa', icon: CreditCard, description: 'Pay with your Visa card', badge: 'Card' },
    { id: 'mastercard', name: 'Mastercard', icon: CreditCard, description: 'Pay with your Mastercard', badge: 'Card' },
    { id: 'amex', name: 'American Express', icon: CreditCard, description: 'Pay with your American Express card', badge: 'Card' },
  ];

  const steps = [
    { title: 'Delivery', subtitle: 'Shipping information' },
    { title: 'Payment', subtitle: 'Payment method' },
    { title: 'Review', subtitle: 'Order summary' },
  ];

  return (
    <form
      ref={formRef}
      onSubmit={onSubmitHandler}
      className="w-full min-h-screen text-gray-900 bg-white"
    >
      <div className="max-w-6xl px-4 py-8 mx-auto sm:px-6 lg:px-8">
        {/* Header with progress */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">Complete Your Order</h1>
          <p className="mt-2 text-sm text-gray-600 sm:text-base">Just a few steps to get your products delivered</p>

          {/* Enhanced Stepper */}
          <div className="mt-6 mb-6 sm:mt-8">
            <div className="flex items-center justify-center">
              {steps.map((step, index) => (
                <React.Fragment key={index}>
                  <div
                    className={`flex flex-col items-center cursor-pointer ${index <= activeStep ? 'text-gray-900' : 'text-gray-400'}`}
                    onClick={() => setActiveStep(index)}
                  >
                    <div className={`flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 ${index <= activeStep
                      ? 'bg-gray-900 border-gray-900 text-white'
                      : 'bg-white border-gray-300'
                      } transition-all duration-300`}>
                      {index < activeStep ? (
                        <CheckCircle size={18} className="sm:w-5 sm:h-5" />
                      ) : (
                        <span className="text-sm font-semibold sm:text-base">{index + 1}</span>
                      )}
                    </div>
                    <span className="mt-2 text-xs font-medium sm:text-sm">{step.title}</span>
                    <span className="hidden text-xs text-gray-500 sm:block">{step.subtitle}</span>
                  </div>

                  {index < steps.length - 1 && (
                    <div className={`w-8 sm:w-16 h-1 mx-2 sm:mx-4 rounded-full ${index < activeStep ? 'bg-gray-900' : 'bg-gray-300'
                      }`} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Delivery & Payment */}
          <div className="space-y-6 lg:col-span-2">
            {/* Delivery Info - Collapsible */}
            <div className="overflow-hidden bg-white border border-gray-200 rounded-lg shadow-sm">
              <button
                type="button"
                onClick={() => setExpandedSection(expandedSection === 'delivery' ? null : 'delivery')}
                className="flex items-center justify-between w-full px-4 py-4 border-b border-gray-100 sm:px-6 sm:py-5"
              >
                <div className="flex items-center">
                  <div className="p-2 mr-3 text-gray-900 bg-gray-100 rounded-lg">
                    <MapPin size={20} />
                  </div>
                  <div className="text-left">
                    <h2 className="text-lg font-bold sm:text-xl">Delivery Information</h2>
                    <p className="text-xs text-gray-500 sm:text-sm">We'll use this address to deliver your order</p>
                  </div>
                </div>
                {expandedSection === 'delivery' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>

              {expandedSection === 'delivery' && (
                <div className="px-4 py-4 space-y-4 sm:px-6 sm:py-6 sm:space-y-6">
                  {/* Saved addresses */}
                  {savedAddresses.length > 0 && (
                    <div className="mb-4">
                      <h3 className="mb-3 text-sm font-medium text-gray-700">Saved Addresses</h3>
                      <div className="grid gap-3">
                        {savedAddresses.map((address) => (
                          <div
                            key={address.id}
                            onClick={() => selectAddress(address)}
                            className={`p-3 border rounded-lg cursor-pointer transition-all sm:p-4 ${selectedAddress === address.id
                              ? 'border-gray-900 bg-gray-50 ring-2 ring-gray-100'
                              : 'border-gray-200 hover:border-gray-400'
                              }`}
                          >
                            <p className="text-sm font-medium sm:text-base">{address.firstName} {address.lastName}</p>
                            <p className="text-xs text-gray-600 sm:text-sm">{address.street}, {address.city}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">First name</label>
                        <input
                          name="firstName"
                          placeholder="First name"
                          value={formData.firstName}
                          onChange={onChangeHandler}
                          required
                          className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Last name</label>
                        <input
                          name="lastName"
                          placeholder="Last name"
                          value={formData.lastName}
                          onChange={onChangeHandler}
                          required
                          className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-700">Email address</label>
                      <input
                        name="email"
                        placeholder="Email address"
                        type="email"
                        value={formData.email}
                        onChange={onChangeHandler}
                        required
                        className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-700">Street address</label>
                      <input
                        name="street"
                        placeholder="Street address"
                        value={formData.street}
                        onChange={onChangeHandler}
                        required
                        className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">City</label>
                        <input
                          name="city"
                          placeholder="City"
                          value={formData.city}
                          onChange={onChangeHandler}
                          required
                          className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">State</label>
                        <input
                          name="state"
                          placeholder="State"
                          value={formData.state}
                          onChange={onChangeHandler}
                          required
                          className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">ZIP code</label>
                        <input
                          name="zipcode"
                          placeholder="ZIP / Postal code"
                          value={formData.zipcode}
                          onChange={onChangeHandler}
                          required
                          className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Country</label>
                        <input
                          name="country"
                          placeholder="Country"
                          value={formData.country}
                          onChange={onChangeHandler}
                          required
                          className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Phone number</label>
                        <input
                          name="phone"
                          placeholder="Phone number"
                          value={formData.phone}
                          onChange={onChangeHandler}
                          required
                          className="w-full p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={saveAddress}
                      className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-gray-900 transition border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 sm:w-auto"
                    >
                      <MapPin size={16} className="mr-2" />
                      Save this address for future use
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Method - Collapsible */}
            <div className="overflow-hidden bg-white border border-gray-200 rounded-lg shadow-sm">
              <button
                type="button"
                onClick={() => setExpandedSection(expandedSection === 'payment' ? null : 'payment')}
                className="flex items-center justify-between w-full px-4 py-4 border-b border-gray-100 sm:px-6 sm:py-5"
              >
                <div className="flex items-center">
                  <div className="p-2 mr-3 text-gray-900 bg-gray-100 rounded-lg">
                    <CreditCard size={20} />
                  </div>
                  <div className="text-left">
                    <h2 className="text-lg font-bold sm:text-xl">Payment Method</h2>
                    <p className="text-xs text-gray-500 sm:text-sm">Choose how you want to pay</p>
                  </div>
                </div>
                {expandedSection === 'payment' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>

              {expandedSection === 'payment' && (
                <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:px-6 sm:py-6 sm:grid-cols-2 sm:gap-4">
                  {paymentMethods.map((payment) => {
                    const IconComponent = payment.icon;
                    return (
                      <button
                        type="button"
                        key={payment.id}
                        onClick={() => setMethod(payment.id)}
                        disabled={payment.id === 'wallet' && Number(wallet?.balance || 0) < finalAmount}
                        className={`flex flex-col items-start p-3 border rounded-lg transition-all sm:p-4 ${method === payment.id
                          ? 'border-gray-900 bg-gray-50 ring-2 ring-gray-100'
                          : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50'
                          } ${(payment.id === 'wallet' && Number(wallet?.balance || 0) < finalAmount) ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <div className="flex items-center justify-between w-full mb-2 sm:mb-3">
                          <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`p-2 rounded-lg ${method === payment.id ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
                              }`}>
                              <IconComponent size={16} className="sm:w-4 sm:h-4" />
                            </div>
                            <span className="text-sm font-medium capitalize sm:text-base">{payment.name}</span>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${method === payment.id
                            ? 'bg-gray-900 text-white'
                            : 'bg-gray-100 text-gray-700'
                            }`}>
                            {payment.badge}
                          </span>
                        </div>
                        <p className="text-xs text-left text-gray-600 sm:text-sm">{payment.description}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Summary */}
          <aside className="lg:col-span-1">
            <div className="sticky p-4 bg-white border border-gray-200 rounded-lg shadow-sm top-6 sm:p-6">
              <h4 className="flex items-center mb-4 text-lg font-bold sm:text-xl">
                <Sparkles size={20} className="mr-2 text-gray-900" />
                Order Summary
              </h4>

              {/* Enhanced Cart Total Display */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Subtotal</span>
                  <span className="font-medium">{currency}{subtotal.toFixed(2)}</span>
                </div>

                {freeShippingApplied ? (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Shipping</span>
                    <span className="font-medium text-green-600">FREE</span>
                  </div>
                ) : (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Shipping</span>
                    <span className="font-medium">{currency}{shippingCost.toFixed(2)}</span>
                  </div>
                )}

                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span className="text-sm">Discount</span>
                    <span className="font-medium">-{currency}{discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="h-px my-3 bg-gray-200"></div>

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{currency}{finalAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Free Shipping Notification */}
              {freeShippingApplied && (
                <div className="p-3 mt-4 text-sm text-green-800 bg-green-100 border border-green-200 rounded-lg sm:p-4">
                  <div className="flex items-center">
                    <CheckCircle size={16} className="mr-2 text-green-600" />
                    <span className="font-medium">Free Shipping Applied!</span>
                  </div>
                  <p className="mt-1 text-green-700">{shippingMethod}</p>
                </div>
              )}

              <div className="p-3 mt-4 rounded-lg bg-gray-50 sm:p-4 sm:mt-6">
                <h5 className="flex items-center mb-2 text-sm font-medium text-gray-700 sm:mb-3">
                  <Gift size={16} className="mr-2" />
                  Have a coupon?
                </h5>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter coupon code"
                    className="flex-1 p-3 text-sm transition border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    disabled={couponLoading}
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    disabled={couponLoading || !couponCode.trim()}
                    className="px-4 py-3 text-sm font-medium text-white transition bg-gray-900 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed sm:w-auto"
                  >
                    {couponLoading ? (
                      <Loader size={14} className="mx-2 animate-spin" />
                    ) : (
                      'Apply'
                    )}
                  </button>
                </div>

                {appliedCoupon && (
                  <div className="p-3 mt-3 text-sm border border-gray-300 rounded-lg bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <CheckCircle size={16} className="mr-2 text-gray-900" />
                        <div>
                          <p className="font-medium">Coupon Applied: {appliedCoupon.code}</p>
                          <p className="text-gray-600">
                            {appliedCoupon.discountType === 'amount'
                              ? `${currency}${appliedCoupon.discount} off`
                              : `${appliedCoupon.discount}% off`}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="p-1 text-gray-500 hover:text-gray-700"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 mt-4 bg-gray-100 rounded-lg sm:p-4">
                <div className="flex items-center mb-1">
                  <Shield size={16} className="mr-2 text-gray-900" />
                  <span className="text-sm font-medium text-gray-900">Secure payment</span>
                </div>
                <p className="text-xs text-gray-700">Your payment information is encrypted and secure</p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center justify-center w-full py-3 mt-4 text-white transition bg-gray-900 rounded-lg shadow-sm hover:bg-gray-800 disabled:opacity-75 disabled:cursor-not-allowed sm:py-4 sm:mt-6"
              >
                {isSubmitting ? (
                  <>
                    <Loader size={18} className="mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} className="mr-2" />
                    PLACE ORDER
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center mt-3 text-xs text-gray-500 sm:mt-4">
                <div className="flex items-center mb-1 mr-3">
                  <Shield size={12} className="mr-1" />
                  <span>Secure checkout</span>
                </div>
                <div className="flex items-center mb-1 mr-3">
                  <Truck size={12} className="mr-1" />
                  <span>Fast delivery</span>
                </div>
                <div className="flex items-center mb-1">
                  <RotateCcw size={12} className="mr-1" />
                  <span>Easy returns</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;