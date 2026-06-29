import React from "react";
import { Check } from "lucide-react";

const VerifiedBuyerBadge = ({ className = "", label = "Verified Seller" }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-semibold rounded-full border border-blue-200 text-blue-700 bg-blue-50 ${className}`.trim()} title={label}
    >
      <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1877F2] text-white">
        <Check size={10} strokeWidth={3} />
      </span>
      {label}
    </span>
  );
};

export default VerifiedBuyerBadge;