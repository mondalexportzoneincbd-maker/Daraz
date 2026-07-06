import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { ShopContext } from "../context/ShopContext";
import CustomerBadge from "../components/CustomerBadge";

// React Icons
import {
  FaCrown, FaStar, FaGem, FaMedal, FaTrophy,
  FaWallet, FaMobileAlt, FaUniversity,
  FaPhone, FaStickyNote, FaCreditCard,
  FaShieldAlt, FaClock,
  FaUserCheck, FaCheckCircle, FaEnvelope
} from "react-icons/fa";
import { MdPayment, MdOutlineShoppingBag } from "react-icons/md";

// ── Design tokens ─────────────────────────────────────────────────────────────
const T = {
  bg: "#F8F9FA",
  surface: "#FFFFFF",
  border: "#E9ECEF",
  text: "#1A1A2E",
  textSub: "#4A4A5A",
  muted: "#8A8A9A",
  primary: "#1E3A5F",
  primaryLt: "#E8EDF5",
  primaryDark: "#0D2137",
  gold: "#C9A84C",
  goldLt: "#F8F3E6",
  silver: "#8A8A8A",
  silverLt: "#F5F5F5",
  bronze: "#CD7F32",
  bronzeLt: "#F5EEE8",
  diamond: "#4A90D9",
  diamondLt: "#EBF2FA",
  success: "#2E7D32",
  successLt: "#E8F5E9",
};

// ── Squircle clip-path ────────────────────────────────────────────────────────
const SquircleClipDef = () => (
  <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
    <defs>
      <clipPath id="sq" clipPathUnits="objectBoundingBox">
        <path d="M0.5,0 C0.776,0 1,0.224 1,0.5 C1,0.776 0.776,1 0.5,1 C0.224,1 0,0.776 0,0.5 C0,0.224 0.224,0 0.5,0 Z" />
      </clipPath>
    </defs>
  </svg>
);

const Squircle = ({ size = 48, bg = T.primaryLt, children, style }) => (
  <div style={{
    width: size, height: size, flexShrink: 0,
    clipPath: "url(#sq)", background: bg,
    display: "flex", alignItems: "center", justifyContent: "center",
    ...style,
  }}>
    {children}
  </div>
);

// ── Animation variants ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};

// ── Plan visual config ────────────────────────────────────────────────────────
const PLAN_META = {
  bronze: {
    icon: <FaMedal size={20} />,
    color: T.bronze,
    lt: T.bronzeLt,
    border: T.bronze,
    label: "Starter",
    badge: "Bronze"
  },
  silver: {
    icon: <FaTrophy size={20} />,
    color: T.silver,
    lt: T.silverLt,
    border: T.silver,
    label: "Professional",
    badge: "Silver"
  },
  gold: {
    icon: <FaStar size={20} />,
    color: T.gold,
    lt: T.goldLt,
    border: T.gold,
    label: "Premium",
    badge: "Gold"
  },
  diamond: {
    icon: <FaGem size={20} />,
    color: T.diamond,
    lt: T.diamondLt,
    border: T.diamond,
    label: "Executive",
    badge: "Diamond"
  },
};

const getPlanMeta = (key) =>
  PLAN_META[key?.toLowerCase()] || {
    icon: <FaCrown size={20} />,
    color: T.primary,
    lt: T.primaryLt,
    border: T.primary,
    label: "",
    badge: ""
  };

// ── Payment method icons ──────────────────────────────────────────────────────
const METHOD_ICONS = {
  bkash: <FaMobileAlt size={14} />,
  nagad: <FaMobileAlt size={14} />,
  bank: <FaUniversity size={14} />,
};

// ── Input field ───────────────────────────────────────────────────────────────
const Field = ({ label, icon, children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    <label style={{
      fontSize: 12,
      fontWeight: 600,
      color: T.textSub,
      display: "flex",
      alignItems: "center",
      gap: 6
    }}>
      {icon} {label}
    </label>
    {children}
  </div>
);

const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: 6,
  border: `1.5px solid ${T.border}`,
  background: T.surface,
  fontSize: 14,
  color: T.text,
  outline: "none",
  transition: "border-color 0.2s, box-shadow 0.2s",
  boxSizing: "border-box",
  fontFamily: "'Inter','Segoe UI',sans-serif",
};

// ─────────────────────────────────────────────────────────────────────────────
const Membership = () => {
  const { backendUrl, token } = useContext(ShopContext);
  const [plans, setPlans] = useState({});
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [payment, setPayment] = useState({
    paymentMethod: "bkash",
    paymentNumber: "",
    transactionId: "",
    emailId: "",
    orderId: "",
  });
  const [purchases, setPurchases] = useState([]);
  const [buyingPlan, setBuyingPlan] = useState(null);
  const [focusedField, setFocusedField] = useState(null);

  useEffect(() => {
    axios
      .get(`${backendUrl}/api/membership/plans`)
      .then(({ data }) => setPlans(data.plans || {}))
      .catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoadingPlans(false));
  }, [backendUrl]);

  const loadPurchases = async () => {
    if (!token) return;
    try {
      const { data } = await axios.get(`${backendUrl}/api/membership/my-purchases`, { headers: { token } });
      setPurchases(data.purchases || []);
    } catch {
      toast.error("Failed to load membership purchase status");
    }
  };

  useEffect(() => { loadPurchases(); }, [backendUrl, token]);

  const pendingPurchase = purchases.find((purchase) => purchase.status === "pending");
  const currentApprovedPlan = purchases.find((purchase) => purchase.status === "approved")?.plan || "";
  const hasPendingPurchase = Boolean(pendingPurchase);

  const buy = async (planKey) => {
    const required = [
      ["paymentNumber", "payment number"],
      ["transactionId", "transaction ID"],
      ["emailId", "email ID"],
      ["orderId", "order ID"],
    ];
    const missing = required.find(([key]) => !payment[key].trim());
    if (missing) {
      toast.error(`Please enter your ${missing[1]}`);
      return;
    }
    setBuyingPlan(planKey);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/membership/purchase`,
        { plan: planKey, ...payment },
        { headers: { token } }
      );
      toast.success(`Order ${data.purchase.orderId} submitted for review.`);
      setPayment(p => ({ ...p, paymentNumber: "", transactionId: "", emailId: "", orderId: "", paymentNote: "" }));
      await loadPurchases();
    } catch (e) {
      toast.error(e.response?.data?.message || "Purchase failed");
    } finally {
      setBuyingPlan(null);
    }
  };

  const set = (k) => (e) => setPayment((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div style={{
      minHeight: "100vh",
      background: T.bg,
      padding: "48px 24px",
      fontFamily: "'Inter','Segoe UI',sans-serif",
      color: T.text,
    }}>
      <SquircleClipDef />
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            marginBottom: 40,
            textAlign: "center",
          }}
        >
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            background: T.surface,
            padding: "8px 20px 8px 16px",
            borderRadius: 50,
            border: `1px solid ${T.border}`,
            marginBottom: 16,
          }}>
            <Squircle size={32} bg={T.goldLt}>
              <FaCrown size={16} color={T.gold} />
            </Squircle>
            <span style={{
              fontSize: 13,
              fontWeight: 600,
              color: T.primary,
              letterSpacing: 0.5,
            }}>
              MEMBERSHIP PROGRAM
            </span>
          </div>

          <h1 style={{
            fontSize: 36,
            fontWeight: 800,
            color: T.text,
            letterSpacing: -0.5,
            margin: "0 0 8px 0",
          }}>
            Choose Your Plan
          </h1>
          <p style={{
            fontSize: 16,
            color: T.muted,
            maxWidth: 500,
            margin: "0 auto",
            lineHeight: 1.6,
          }}>
            Select a membership tier that matches your needs and unlock premium benefits.
          </p>
        </motion.div>

        {/* ── Payment Form ────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          style={{
            background: T.surface,
            borderRadius: 8,
            padding: "24px 28px",
            border: `1px solid ${T.border}`,
            marginBottom: 32,
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
          }}>
            <Squircle size={36} bg={T.primaryLt}>
              <MdPayment size={18} color={T.primary} />
            </Squircle>
            <div>
              <div style={{
                fontSize: 15,
                fontWeight: 700,
                color: T.text
              }}>
                Payment Information
              </div>
              <div style={{
                fontSize: 12,
                color: T.muted
              }}>
                Complete your payment details before selecting a plan
              </div>
            </div>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
            alignItems: "end",
          }}>
            {/* Payment method */}
            <Field label="Payment Method" icon={<FaWallet size={12} />}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["bkash", "nagad", "bank"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setPayment(p => ({ ...p, paymentMethod: m }))}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 4,
                      border: `1.5px solid ${payment.paymentMethod === m ? T.primary : T.border}`,
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      background: payment.paymentMethod === m ? T.primaryLt : "transparent",
                      color: payment.paymentMethod === m ? T.primary : T.muted,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      transition: "all 0.15s",
                    }}
                  >
                    {METHOD_ICONS[m]} {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            </Field>

            {/* Payment number */}
            <Field label="Payment Number" icon={<FaPhone size={12} />}>
              <input
                value={payment.paymentNumber}
                onChange={set("paymentNumber")}
                onFocus={() => setFocusedField("num")}
                onBlur={() => setFocusedField(null)}
                placeholder="Enter payment number"
                style={{
                  ...inputStyle,
                  borderColor: focusedField === "num" ? T.primary : T.border,
                  boxShadow: focusedField === "num" ? `0 0 0 3px ${T.primary}18` : "none",
                }}
              />
            </Field>

            <Field label="Transaction ID" icon={<FaCreditCard size={12} />}>
              <input
                value={payment.transactionId}
                onChange={set("transactionId")}
                onFocus={() => setFocusedField("txn")}
                onBlur={() => setFocusedField(null)}
                placeholder="Enter transaction ID"
                style={{
                  ...inputStyle,
                  borderColor: focusedField === "txn" ? T.primary : T.border,
                  boxShadow: focusedField === "txn" ? `0 0 0 3px ${T.primary}18` : "none",
                }}
              />
            </Field>

            <Field label="Email ID" icon={<FaEnvelope size={12} />}>
              <input
                type="email"
                value={payment.emailId}
                onChange={set("emailId")}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                placeholder="Enter payment email"
                style={{
                  ...inputStyle,
                  borderColor: focusedField === "email" ? T.primary : T.border,
                  boxShadow: focusedField === "email" ? `0 0 0 3px ${T.primary}18` : "none",
                }}
              />
            </Field>

            <Field label="Order ID" icon={<MdOutlineShoppingBag size={12} />}>
              <input
                value={payment.orderId}
                onChange={set("orderId")}
                onFocus={() => setFocusedField("order")}
                onBlur={() => setFocusedField(null)}
                placeholder="Enter order ID"
                style={{
                  ...inputStyle,
                  borderColor: focusedField === "order" ? T.primary : T.border,
                  boxShadow: focusedField === "order" ? `0 0 0 3px ${T.primary}18` : "none",
                }}
              />
            </Field>

            {/* Payment note */}
            <Field label="Reference (Optional)" icon={<FaStickyNote size={12} />}>
              <input
                value={payment.paymentNote}
                onChange={set("paymentNote")}
                onFocus={() => setFocusedField("note")}
                onBlur={() => setFocusedField(null)}
                placeholder="Transaction reference"
                style={{
                  ...inputStyle,
                  borderColor: focusedField === "note" ? T.primary : T.border,
                  boxShadow: focusedField === "note" ? `0 0 0 3px ${T.primary}18` : "none",
                }}
              />
            </Field>
          </div>
        </motion.div>

        {/* ── Plans Grid ──────────────────────────────────────────────────── */}
        {loadingPlans ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            gap: 20
          }}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} style={{
                background: T.surface,
                borderRadius: 8,
                padding: 28,
                border: `1px solid ${T.border}`,
                minHeight: 320,
              }}>
                {[40, 70, 60, 80, 50, 60, 40].map((w, i) => (
                  <div key={i} style={{
                    height: i === 0 ? 32 : 10,
                    width: `${w}%`,
                    borderRadius: 4,
                    background: T.border,
                    marginBottom: 12,
                    animation: "pulse 1.4s ease-in-out infinite",
                  }} />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
              gap: 20
            }}
          >
            {Object.entries(plans).map(([key, plan]) => {
              const meta = getPlanMeta(key);
              const isBuying = buyingPlan === key;
              const isPopular = key.toLowerCase() === "gold";
              const isApprovedPlan = currentApprovedPlan === key;
              const isDisabled = !!buyingPlan || hasPendingPurchase || isApprovedPlan;
              const buttonLabel = hasPendingPurchase
                ? `Pending review: ${pendingPurchase.plan}`
                : isApprovedPlan
                  ? "Already Purchased"
                  : "Subscribe Now";

              return (
                <motion.div
                  key={key}
                  variants={fadeUp}
                  style={{
                    background: T.surface,
                    borderRadius: 8,
                    padding: "28px 24px 24px",
                    border: `1.5px solid ${isPopular ? T.gold : T.border}`,
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: isPopular ? `0 4px 20px ${T.gold}22` : "0 1px 3px rgba(0,0,0,0.04)",
                    transition: "box-shadow 0.2s, transform 0.2s",
                  }}
                  whileHover={{
                    y: -4,
                    boxShadow: `0 8px 30px ${meta.color}22`,
                    transition: { duration: 0.2 }
                  }}
                >
                  {/* Popular badge */}
                  {isPopular && (
                    <div style={{
                      position: "absolute",
                      top: -10,
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: T.gold,
                      color: "#fff",
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 1,
                      padding: "3px 16px",
                      borderRadius: 20,
                      textTransform: "uppercase",
                    }}>
                      Most Popular
                    </div>
                  )}

                  {/* Plan header */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 12,
                  }}>
                    <Squircle size={40} bg={meta.lt}>
                      {meta.icon}
                    </Squircle>
                    <div>
                      <div style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: T.text,
                      }}>
                        {plan.label}
                      </div>
                      <div style={{
                        fontSize: 11,
                        color: T.muted,
                        fontWeight: 500,
                      }}>
                        {meta.badge} Tier
                      </div>
                    </div>
                  </div>

                  {/* Price */}
                  <div style={{
                    marginBottom: 16,
                    paddingBottom: 16,
                    borderBottom: `1px solid ${T.border}`,
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 3,
                    }}>
                      <span style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: T.muted,
                      }}>৳</span>
                      <span style={{
                        fontSize: 32,
                        fontWeight: 800,
                        color: meta.color,
                        letterSpacing: -0.5,
                      }}>
                        {plan.amount}
                      </span>
                      <span style={{
                        fontSize: 13,
                        color: T.muted,
                        marginLeft: 4,
                      }}>/mo</span>
                    </div>
                  </div>

                  {/* Benefits */}
                  <ul style={{
                    margin: "0 0 20px",
                    padding: 0,
                    listStyle: "none",
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}>
                    {(plan.benefits || []).map((b, i) => (
                      <li
                        key={b}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontSize: 13,
                          color: T.textSub,
                          lineHeight: 1.4,
                        }}
                      >
                        <FaCheckCircle size={14} color={meta.color} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Customer Badge */}
                  <div style={{
                    marginBottom: 16,
                    padding: "8px 12px",
                    background: T.bg,
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    justifyContent: "center",
                    fontSize: 12,
                    color: T.muted,
                  }}>
                    <CustomerBadge variant={key} size="md" />
                    <span>Badge included</span>
                  </div>

                  {/* Buy button */}
                  <button
                    onClick={() => buy(key)}
                    disabled={isDisabled}
                    style={{
                      width: "100%",
                      padding: "10px 0",
                      borderRadius: 4,
                      border: "none",
                      background: isDisabled ? T.border : T.primary,
                      color: isDisabled ? T.muted : "#fff",
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: isDisabled ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      transition: "background 0.2s, opacity 0.2s",
                    }}
                  >
                    {isBuying ? (
                      <>
                        <span style={{
                          width: 14,
                          height: 14,
                          borderRadius: "50%",
                          border: `2px solid ${T.muted}`,
                          borderTopColor: "transparent",
                          animation: "spin 0.7s linear infinite",
                          display: "inline-block",
                        }} />
                        Processing...
                      </>
                    ) : (
                      <>
                        <MdOutlineShoppingBag size={16} />
                        {buttonLabel}
                      </>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ── Features footer ────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{
            marginTop: 40,
            padding: "28px 32px",
            background: T.surface,
            borderRadius: 8,
            border: `1px solid ${T.border}`,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 24,
          }}
        >
          {[
            { icon: <FaShieldAlt size={18} />, text: "Secure Payment Processing" },
            { icon: <FaClock size={18} />, text: "24-Hour Approval Time" },
            { icon: <FaEnvelope size={18} />, text: "Email Confirmation Sent" },
            { icon: <FaUserCheck size={18} />, text: "Manual Admin Review" },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                justifyContent: "center",
              }}
            >
              <div style={{
                color: T.primary,
                opacity: 0.7,
              }}>
                {item.icon}
              </div>
              <span style={{
                fontSize: 13,
                color: T.textSub,
                fontWeight: 500,
              }}>
                {item.text}
              </span>
            </div>
          ))}
        </motion.div>

        {/* ── Trust bar ───────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          style={{
            marginTop: 20,
            textAlign: "center",
            fontSize: 12,
            color: T.muted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <span>🔒 Secure & encrypted</span>
          <span>•</span>
          <span>💳 Multiple payment methods</span>
          <span>•</span>
          <span>✅ Verified by admin team</span>
        </motion.div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        
        * {
          box-sizing: border-box;
        }
        
        button {
          font-family: inherit;
        }
        
        input::placeholder {
          color: #B0B0C0;
        }
      `}</style>
    </div>
  );
};

export default Membership;