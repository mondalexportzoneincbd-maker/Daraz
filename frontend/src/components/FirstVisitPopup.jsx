import { useEffect, useState } from 'react';

const FIRST_VISIT_KEY = 'mez-first-visit-popup-seen';

const FirstVisitPopup = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasSeenPopup = localStorage.getItem(FIRST_VISIT_KEY);

    if (!hasSeenPopup) {
      setIsVisible(true);
      localStorage.setItem(FIRST_VISIT_KEY, 'true');
    }
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 w-[92%] max-w-sm rounded-xl border border-gray-200 bg-white p-4 shadow-2xl">
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        className="absolute p-1 text-gray-500 transition-colors rounded-full right-2 top-2 hover:bg-gray-100 hover:text-gray-800"
        aria-label="Close welcome popup"
      >
        ✕
      </button>

      <p className="pr-6 text-sm font-semibold text-gray-900">Welcome to Mondal Export Zone 👋</p>
      <p className="mt-1 text-sm text-gray-600">
        Explore our latest collections and enjoy a smoother shopping experience.
      </p>
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        className="px-3 py-2 mt-3 text-xs font-medium text-white transition-colors bg-gray-900 rounded-md hover:bg-gray-700"
      >
        Got it
      </button>
    </div>
  );
};

export default FirstVisitPopup;