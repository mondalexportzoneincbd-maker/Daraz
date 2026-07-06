import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { ShopContext } from "../context/ShopContext";
import CustomerBadge from "../components/CustomerBadge";

// ── Design tokens ─────────────────────────────────────────────────────────────
const T = {
  bg:       "#F5F7FA",
  surface:  "#FFFFFF",
  border:   "#E2E8F0",
  text:     "#131A26",
  textSub:  "#4A5568",
  muted:    "#8A9BB0",
  green:    "#1B8A4A",
  greenLt:  "#E8F5EE",
  indigo:   "#4055C8",
  indigoLt: "#EEF0FD",
  gold:     "#D4860A",
  goldLt:   "#FEF3DC",
  orange:   "#C2410C",
  orangeLt: "#FFF0E8",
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

const Squircle = ({ size = 48, bg = T.indigoLt, children, style }) => (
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
const ease   = [0.22, 1, 0.36, 1];
const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

// ── Plan visual config ────────────────────────────────────────────────────────
const PLAN_META = {
  bronze:  { icon: "🥉", color: "#B45309", lt: "#FEF3DC", ring: "#B4530944", label: "Starter"   },
  silver:  { icon: "🥈", color: "#475569", lt: "#F1F5F9", ring: "#47556944", label: "Popular"   },
  gold:    { icon: "🥇", color: "#D4860A", lt: "#FEF3DC", ring: "#D4860A55", label: "Best Value" },
  diamond: { icon: "💎", color: "#4055C8", lt: "#EEF0FD", ring: "#4055C855", label: "Premium"   },
};

const getPlanMeta = (key) =>
  PLAN_META[key?.toLowerCase()] || { icon: "🏷️", color: T.indigo, lt: T.indigoLt, ring: T.indigo + "44", label: "" };

// ── Payment method icons ──────────────────────────────────────────────────────
const METHOD_ICONS = { bkash: "📱", nagad: "💚", bank: "🏦", manual: "✍️" };

// ── Input field ───────────────────────────────────────────────────────────────
const Field = ({ label, icon, children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 11, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: 1 }}>
      {icon} {label}
    </label>
    {children}
  </div>
);

const inputStyle = {
  width: "100%", padding: "11px 14px", borderRadius: 12,
  border: `1.5px solid ${T.border}`, background: T.surface,
  fontSize: 14, color: T.text, outline: "none",
  transition: "border-color 0.18s",
  boxSizing: "border-box",
};

// ─────────────────────────────────────────────────────────────────────────────
const Membership = () => {
  const { backendUrl, token } = useContext(ShopContext);
  const [plans,       setPlans]       = useState({});
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [payment,     setPayment]     = useState({ paymentMethod: "bkash", paymentNumber: "", paymentNote: "" });
  const [buyingPlan,  setBuyingPlan]  = useState(null);   // key of plan being purchased
  const [hoveredPlan, setHoveredPlan] = useState(null);
  const [focusedField, setFocusedField] = useState(null);

  useEffect(() => {
    axios
      .get(`${backendUrl}/api/membership/plans`)
      .then(({ data }) => setPlans(data.plans || {}))
      .catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoadingPlans(false));
  }, [backendUrl]);

  const buy = async (planKey) => {
    if (!payment.paymentNumber.trim()) {
      toast.error("Please enter your payment number");
      return;
    }
    setBuyingPlan(planKey);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/membership/purchase`,
        { plan: planKey, ...payment },
        { headers: { token } }
      );
      toast.success(`Order ${data.purchase.orderId} submitted — pending admin review.`);
      setPayment(p => ({ ...p, paymentNumber: "", paymentNote: "" }));
    } catch (e) {
      toast.error(e.response?.data?.message || "Purchase failed");
    } finally {
      setBuyingPlan(null);
    }
  };

  const set = (k) => (e) => setPayment((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div style={{ minHeight: "100vh", background: T.bg, padding: "40px 20px", fontFamily: "'Inter','Segoe UI',sans-serif" }}>
      <SquircleClipDef />
      <div style={{ maxWidth: 920, margin: "0 auto" }}>

        {/* ── Page header ─────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          style={{ marginBottom: 36 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
            <Squircle size={52} bg={T.goldLt}>
              <span style={{ fontSize: 24 }}>🏅</span>
            </Squircle>
            <div>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900, color: T.text, letterSpacing: -0.6 }}>
                Premium Membership
              </h1>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: T.muted, lineHeight: 1.5 }}>
                Choose a badge, submit payment details, and get approved by admin.
              </p>
            </div>
          </div>

          {/* How it works strip */}
          <div style={{
            marginTop: 20, display: "flex", gap: 0,
            background: T.surface, borderRadius: 14,
            border: `1px solid ${T.border}`, overflow: "hidden",
          }}>
            {[
              { n: "1", text: "Pick a plan & fill payment details" },
              { n: "2", text: "Submit — we email your order ID" },
              { n: "3", text: "Admin reviews & activates your badge" },
            ].map((step, i) => (
              <div key={i} style={{
                flex: 1, padding: "14px 16px", borderRight: i < 2 ? `1px solid ${T.border}` : "none",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <Squircle size={28} bg={T.indigoLt}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: T.indigo }}>{step.n}</span>
                </Squircle>
                <span style={{ fontSize: 12, color: T.textSub, lineHeight: 1.4 }}>{step.text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Payment details form ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.1, ease }}
          style={{
            background: T.surface, borderRadius: 20, padding: "24px 24px 22px",
            border: `1px solid ${T.border}`, marginBottom: 32,
            boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <Squircle size={36} bg={T.greenLt}>
              <span style={{ fontSize: 16 }}>💳</span>
            </Squircle>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: T.text }}>Payment Details</div>
              <div style={{ fontSize: 12, color: T.muted }}>Fill this before buying any plan</div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            {/* Payment method */}
            <Field label="Payment method" icon="🔁">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["bkash", "nagad", "bank", "manual"].map((m) => (
                  <motion.button
                    key={m}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPayment(p => ({ ...p, paymentMethod: m }))}
                    style={{
                      padding: "7px 13px", borderRadius: 10, border: "none", cursor: "pointer",
                      fontSize: 12, fontWeight: 700,
                      background: payment.paymentMethod === m ? T.indigo : T.bg,
                      color: payment.paymentMethod === m ? "#fff" : T.muted,
                      display: "flex", alignItems: "center", gap: 4,
                      transition: "all 0.15s",
                    }}
                  >
                    {METHOD_ICONS[m]} {m.charAt(0).toUpperCase() + m.slice(1)}
                  </motion.button>
                ))}
              </div>
            </Field>

            {/* Payment number */}
            <Field label="Payment number" icon="📞">
              <input
                value={payment.paymentNumber}
                onChange={set("paymentNumber")}
                onFocus={() => setFocusedField("num")}
                onBlur={() => setFocusedField(null)}
                placeholder="01XXXXXXXXX"
                style={{
                  ...inputStyle,
                  borderColor: focusedField === "num" ? T.indigo : T.border,
                  boxShadow: focusedField === "num" ? `0 0 0 3px ${T.indigo}18` : "none",
                }}
              />
            </Field>

            {/* Payment note */}
            <Field label="Note / reference (optional)" icon="📝">
              <input
                value={payment.paymentNote}
                onChange={set("paymentNote")}
                onFocus={() => setFocusedField("note")}
                onBlur={() => setFocusedField(null)}
                placeholder="Transaction reference or extra info"
                style={{
                  ...inputStyle,
                  borderColor: focusedField === "note" ? T.indigo : T.border,
                  boxShadow: focusedField === "note" ? `0 0 0 3px ${T.indigo}18` : "none",
                }}
              />
            </Field>
          </div>
        </motion.div>

        {/* ── Plan cards ──────────────────────────────────────────────────── */}
        {loadingPlans ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} style={{
                background: T.surface, borderRadius: 20, padding: 24,
                border: `1px solid ${T.border}`, minHeight: 260,
              }}>
                {[60, 80, 40, 100, 60, 44].map((w, i) => (
                  <div key={i} style={{
                    height: i === 0 ? 44 : 12, width: `${w}%`, borderRadius: 8,
                    background: T.border, marginBottom: 14,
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
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}
          >
            {Object.entries(plans).map(([key, plan]) => {
              const meta     = getPlanMeta(key);
              const isBuying = buyingPlan === key;
              const isHovered = hoveredPlan === key;

              return (
                <motion.div
                  key={key}
                  variants={fadeUp}
                  onHoverStart={() => setHoveredPlan(key)}
                  onHoverEnd={() => setHoveredPlan(null)}
                  whileHover={{ y: -8, transition: { type: "spring", stiffness: 280, damping: 20 } }}
                  style={{
                    background: T.surface, borderRadius: 20, padding: "24px 20px 22px",
                    border: `1.5px solid ${isHovered ? meta.ring : T.border}`,
                    display: "flex", flexDirection: "column",
                    boxShadow: isHovered ? `0 16px 40px ${meta.color}18` : "0 2px 8px rgba(0,0,0,0.04)",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    position: "relative", overflow: "hidden",
                  }}
                >
                  {/* Popular ribbon */}
                  {meta.label && (
                    <div style={{
                      position: "absolute", top: 14, right: -22,
                      background: meta.color, color: "#fff",
                      fontSize: 9, fontWeight: 800, letterSpacing: 1.2,
                      padding: "3px 30px", transform: "rotate(35deg)",
                      textTransform: "uppercase",
                    }}>
                      {meta.label}
                    </div>
                  )}

                  {/* Badge icon */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                    <Squircle size={48} bg={meta.lt}>
                      <span style={{ fontSize: 22 }}>{meta.icon}</span>
                    </Squircle>
                    {/* CustomerBadge component sits here */}
                    <CustomerBadge variant={key} size="lg" />
                  </div>

                  {/* Plan name */}
                  <h2 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 900, color: T.text }}>
                    {plan.label}
                  </h2>

                  {/* Price */}
                  <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 16 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: T.muted }}>৳</span>
                    <span style={{ fontSize: 28, fontWeight: 900, color: meta.color, lineHeight: 1 }}>
                      {plan.amount}
                    </span>
                  </div>

                  {/* Benefits */}
                  <ul style={{ margin: "0 0 20px", padding: 0, listStyle: "none", flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                    {(plan.benefits || []).map((b, i) => (
                      <motion.li
                        key={b}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + i * 0.05 }}
                        style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12, color: T.textSub, lineHeight: 1.5 }}
                      >
                        <span style={{
                          marginTop: 2, flexShrink: 0,
                          width: 16, height: 16, borderRadius: 5,
                          background: meta.lt, display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 9, color: meta.color, fontWeight: 800,
                        }}>✓</span>
                        {b}
                      </motion.li>
                    ))}
                  </ul>

                  {/* Buy button */}
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => buy(key)}
                    disabled={!!buyingPlan}
                    style={{
                      width: "100%", padding: "12px 0", borderRadius: 12, border: "none",
                      background: isBuying ? T.border : meta.color,
                      color: isBuying ? T.muted : "#fff",
                      fontSize: 13, fontWeight: 800, cursor: buyingPlan ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                      transition: "background 0.18s",
                      boxShadow: isBuying ? "none" : `0 4px 16px ${meta.color}40`,
                    }}
                  >
                    {isBuying ? (
                      <>
                        <span style={{
                          width: 14, height: 14, borderRadius: "50%",
                          border: `2px solid ${T.muted}`, borderTopColor: "transparent",
                          animation: "spin 0.7s linear infinite", display: "inline-block",
                        }} />
                        Submitting…
                      </>
                    ) : (
                      <>Buy {plan.label}</>
                    )}
                  </motion.button>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ── Footer note ──────────────────────────────────────────────────── */}
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          style={{ textAlign: "center", marginTop: 28, fontSize: 12, color: T.muted }}
        >
          Payments are reviewed manually by admin · You'll receive confirmation by email
        </motion.p>
      </div>

      <style>{`
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        input:focus { outline: none; }
      `}</style>
    </div>
  );
};

export default Membership;