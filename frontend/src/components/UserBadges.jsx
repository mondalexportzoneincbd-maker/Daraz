import React from "react";
import { BadgeCheck, Store, Shield } from "lucide-react";
import VerifiedBuyerBadge from "./VerifiedBuyerBadge";

const iconMap = {
  verifiedBuyer: BadgeCheck,
  identityVerified: BadgeCheck,
  seller: Store,
  admin: Shield,
};

const styleMap = {
  identityVerified: "text-emerald-800 bg-emerald-50 border border-emerald-200",
  seller: "text-emerald-700 bg-emerald-100",
  admin: "text-purple-700 bg-purple-100",
};

const fallbackLabels = {
  verifiedBuyer: "Verified Buyer",
  identityVerified: "Identity Verified User",
  seller: "Seller Badge",
  admin: "Admin Badge",
};

const UserBadges = ({ badges = [], className = "" }) => {
  if (!Array.isArray(badges) || badges.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-1 ${className}`.trim()}>
      {badges.map((badge) => {
        const label = badge.label || fallbackLabels[badge.key] || "Badge";

        if (badge.key === "verifiedBuyer") {
          return <VerifiedBuyerBadge key={badge.key} label={label} />;
        }

        const Icon = iconMap[badge.key] || BadgeCheck;
        const style = styleMap[badge.key] || "text-gray-700 bg-gray-100";

        return (
          <span
            key={badge.key}
            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full ${style}`}
            title={label}
          >
            <Icon size={12} />
            {label}
          </span>
        );
      })}
    </div>
  );
};

export default UserBadges;