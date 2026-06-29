import React from "react";
import { BadgeCheck, Shield } from "lucide-react";
import VerifiedBuyerBadge from "./VerifiedBuyerBadge";
import SellerBadge from "./SellerBadge";
import CustomerBadge from "./CustomerBadge";

const UserBadges = ({ badges = [], className = "", compact = false }) => {
  if (!Array.isArray(badges) || badges.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-1 ${className}`.trim()}>
      {badges.map((badge) => {
        if (badge.type === "seller" || badge.key === "seller") return <SellerBadge key={badge.key} size={compact ? "xs" : "sm"} showLabel={!compact} variant={badge.variant || "default"} />;
        if (badge.type === "customer" || badge.key === "customer") return <CustomerBadge key={`${badge.key}-${badge.variant}`} size={compact ? "xs" : "sm"} showLabel={!compact} variant={badge.variant || "standard"} />;
        if (badge.key === "verifiedBuyer") return <VerifiedBuyerBadge key={badge.key} label={badge.label || "Verified Seller"} />;
        if (badge.key === "admin") return <span key={badge.key} className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full text-purple-700 bg-purple-100"><Shield size={12}/>Admin</span>;
        return <span key={badge.key} className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full text-gray-700 bg-gray-100"><BadgeCheck size={12}/>{badge.label || "Badge"}</span>;
      })}
    </div>
  );
};

export default UserBadges;