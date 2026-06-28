import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CURRENCY } from '../constants/appConstants';
import {
  BsCheck2,
  BsBoxSeam,
  BsTruck,
  BsClockHistory,
  BsCheck2Circle,
  BsXCircle,
  BsInfoCircle,
} from 'react-icons/bs';

const OrderTimeline = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const order = state?.order;

  if (!order) {
    return (
      <div className="max-w-xl p-6 mx-auto text-center">
        <p className="mb-4 text-gray-600">No order data available.</p>
        <button
          onClick={() => navigate(-1)}
          className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  const iconMap = {
    'Order Placed': {
      icon: <BsClockHistory size={18} />,
      color: 'bg-indigo-100 text-indigo-600',
    },
    Packing: {
      icon: <BsBoxSeam size={18} />,
      color: 'bg-yellow-100 text-yellow-600',
    },
    Shipped: {
      icon: <BsTruck size={18} />,
      color: 'bg-blue-100 text-blue-600',
    },
    'Out for delivery': {
      icon: <BsTruck size={18} />,
      color: 'bg-orange-100 text-orange-600',
    },
    Delivered: {
      icon: <BsCheck2Circle size={18} />,
      color: 'bg-green-100 text-green-600',
    },
    Canceled: {
      icon: <BsXCircle size={18} />,
      color: 'bg-red-100 text-red-600',
    },
    Default: {
      icon: <BsInfoCircle size={18} />,
      color: 'bg-gray-100 text-gray-600',
    },
  };

  const steps = [
    { label: 'Order Placed', timestamp: order.placedAt },
    { label: 'Packing', timestamp: order.packedAt },
    { label: 'Shipped', timestamp: order.shippedAt },
    { label: 'Out for delivery', timestamp: order.outForDeliveryAt },
    { label: 'Delivered', timestamp: order.deliveredAt },
    { label: 'Canceled', timestamp: order.canceledAt },
  ];

  const currentIndex = steps.findIndex((step) => step.label === order.status);
  const completedIndex = currentIndex === -1 ? steps.length - 1 : currentIndex;

  return (
      <div className="min-h-[80vh] bg-gray-50 px-4 md:px-10 pt-14 border-t">
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
          >
            ← Back to Orders
          </button>
        </div>
  
        <div className="p-6 bg-white border border-gray-100 shadow-lg rounded-2xl">
          <h2 className="mb-2 text-2xl font-bold text-gray-800">Order Timeline</h2>
          <p className="mb-6 text-sm text-gray-500">
            Total Amount:{' '}
            <span className="font-semibold text-gray-800">
              {CURRENCY}{order.amount}
            </span>
          </p>
  
          <div className="flex flex-col space-y-6">
            {steps.map((step, index) => {
              const isDone = index <= completedIndex;
              const isCanceled = order.status === 'Canceled' && step.label === 'Canceled';
              const stepIcon = iconMap[step.label] || iconMap.Default;
  
              return (
                <div
                  key={index}
                  className="flex items-start gap-4 transition-all duration-200 group"
                >
                  <div
                    className={`w-11 h-11 flex items-center justify-center rounded-full text-xl border-2 transition-all duration-200
                      ${isCanceled ? 'bg-red-50 text-red-600 border-red-400'
                        : isDone ? `${stepIcon.color} border-green-400`
                          : 'bg-gray-100 text-gray-400 border-gray-300'}`}
                  >
                    {isDone && step.label !== 'Canceled' ? <BsCheck2 size={22} /> : stepIcon.icon}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-base font-semibold ${isCanceled ? 'text-red-600' : isDone ? 'text-green-800' : 'text-gray-600'}`}>
                      {step.label}
                    </p>
                    {step.timestamp && (
                      <p className="text-sm text-gray-400 truncate">
                        {new Date(step.timestamp).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
};

export default OrderTimeline;
