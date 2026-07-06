import React, { useCallback, useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

// ── Design tokens ─────────────────────────────────────────────────────────────
const T = {
  bg: "#F8F9FA",
  surface: "#FFFFFF",
  border: "#E9ECEF",
  borderMd: "#DEE2E6",
  text: "#1A1A2E",
  textSub: "#4A4A5A",
  muted: "#8A8A9A",
  green: "#2E7D32",
  greenLt: "#E8F5E9",
  red: "#C62828",
  redLt: "#FFEBEE",
  blue: "#1E3A5F",
  blueLt: "#E8EDF5",
  gold: "#C9A84C",
  goldLt: "#F8F3E6",
  silver: "#8A8A8A",
  silverLt: "#F5F5F5",
  bronze: "#CD7F32",
  bronzeLt: "#F5EEE8",
};

// ── SVG Squircle clip-path ────────────────────────────────────────────────────
const SquircleClipDef = () => (
  <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
    <defs>
      <clipPath id="sq" clipPathUnits="objectBoundingBox">
        <path d="M0.5,0 C0.776,0 1,0.224 1,0.5 C1,0.776 0.776,1 0.5,1 C0.224,1 0,0.776 0,0.5 C0,0.224 0.224,0 0.5,0 Z" />
      </clipPath>
    </defs>
  </svg>
);

const Squircle = ({ size = 40, bg = T.blueLt, children, style }) => (
  <div
    style={{
      width: size, height: size, flexShrink: 0,
      clipPath: "url(#sq)",
      background: bg,
      display: "flex", alignItems: "center", justifyContent: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

// ── Shared variants ───────────────────────────────────────────────────────────
const fadeUp = { 
  hidden: { opacity: 0, y: 16 }, 
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } } 
};
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const exitCard = { opacity: 0, scale: 0.98, transition: { duration: 0.15 } };

// ── Badge chip ────────────────────────────────────────────────────────────────
const Chip = ({ children, color = T.blue, bg = T.blueLt }) => (
  <span style={{
    padding: "2px 10px",
    borderRadius: 4,
    background: bg,
    color: color,
    fontSize: 10,
    fontWeight: 700,
    border: `1px solid ${color}22`,
    whiteSpace: "nowrap",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  }}>
    {children}
  </span>
);

// ── Info row ──────────────────────────────────────────────────────────────────
const InfoRow = ({ label, value }) => (
  <div style={{ 
    display: "flex", 
    flexDirection: "column",
    gap: 2,
  }}>
    <span style={{ 
      fontSize: 10, 
      color: T.muted, 
      fontWeight: 600, 
      textTransform: "uppercase", 
      letterSpacing: 0.5,
    }}>
      {label}
    </span>
    <span style={{ 
      fontSize: 13, 
      color: T.text, 
      fontWeight: 500,
    }}>
      {value || "—"}
    </span>
  </div>
);

// ── Plan icon ─────────────────────────────────────────────────────────────────
const planMeta = (plan) => {
  const p = (plan || "").toLowerCase();
  if (p.includes("gold") || p.includes("premium")) return { icon: "⭐", color: T.gold, lt: T.goldLt };
  if (p.includes("silver")) return { icon: "◆", color: T.silver, lt: T.silverLt };
  if (p.includes("basic") || p.includes("bronze")) return { icon: "●", color: T.bronze, lt: T.bronzeLt };
  return { icon: "■", color: T.blue, lt: T.blueLt };
};

// ── Status Badge ──────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const config = {
    pending: { color: T.blue, bg: T.blueLt, label: "Pending" },
    approved: { color: T.green, bg: T.greenLt, label: "Approved" },
    rejected: { color: T.red, bg: T.redLt, label: "Rejected" },
  };
  const c = config[status] || config.pending;
  
  return (
    <span style={{
      padding: "2px 10px",
      borderRadius: 4,
      background: c.bg,
      color: c.color,
      fontSize: 10,
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    }}>
      {c.label}
    </span>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
const MembershipReviews = () => {
  const [reviewType, setReviewType] = useState("new_membership");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(
        `/api/membership/admin/purchases?status=${statusFilter}&reviewType=${reviewType}`
      );
      setItems(data.purchases || []);
    } catch {
      toast.error("Failed to load membership reviews");
    } finally {
      setLoading(false);
    }
  }, [reviewType, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const review = async (id, status) => {
    setProcessingId(id);
    try {
      await axios.put(`/api/membership/admin/purchases/${id}/review`, { status });
      toast.success(`Membership ${status}`);
      await load();
    } catch {
      toast.error(`Failed to ${status} membership`);
    } finally {
      setProcessingId(null);
    }
  };

  const isNew = reviewType === "new_membership";

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: T.bg, 
      padding: "40px 24px",
      fontFamily: "'Inter','Segoe UI',sans-serif",
      color: T.text,
    }}>
      <SquircleClipDef />

      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ marginBottom: 32 }}
        >
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "space-between", 
            flexWrap: "wrap", 
            gap: 16,
            marginBottom: 20,
          }}>
            {/* Title group */}
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Squircle size={48} bg={T.blueLt}>
                <span style={{ fontSize: 20, color: T.blue }}>▣</span>
              </Squircle>
              <div>
                <h1 style={{ 
                  margin: 0, 
                  fontSize: 24, 
                  fontWeight: 800, 
                  color: T.text,
                  letterSpacing: -0.5,
                }}>
                  Membership Reviews
                </h1>
                <p style={{ 
                  margin: "2px 0 0", 
                  fontSize: 13, 
                  color: T.muted,
                }}>
                  Manage membership applications and plan changes
                </p>
              </div>
            </div>

            {/* Queue selector */}
            <div style={{ 
              display: "flex", 
              gap: 4, 
              background: T.surface, 
              borderRadius: 6, 
              padding: 3, 
              border: `1px solid ${T.border}`,
            }}>
              {[
                { value: "new_membership", label: "New Signups" },
                { value: "membership_change", label: "Plan Changes" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setReviewType(opt.value)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 4,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600,
                    background: reviewType === opt.value ? T.blue : "transparent",
                    color: reviewType === opt.value ? "#fff" : T.muted,
                    transition: "all 0.15s",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div style={{ 
            display: "flex", 
            gap: 4, 
            background: T.surface, 
            borderRadius: 6, 
            padding: 3, 
            border: `1px solid ${T.border}`,
            width: "fit-content",
            flexWrap: "wrap",
          }}>
            {[
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
              { value: "all", label: "All" },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                style={{
                  padding: "6px 14px",
                  borderRadius: 4,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  background: statusFilter === opt.value ? T.blue : "transparent",
                  color: statusFilter === opt.value ? "#fff" : T.muted,
                  transition: "all 0.15s",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Count badge */}
          <AnimatePresence mode="wait">
            {!loading && (
              <motion.div
                key={items.length}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ marginTop: 16 }}
              >
                <span style={{ 
                  fontSize: 13, 
                  color: T.textSub,
                  fontWeight: 500,
                }}>
                  {items.length === 0
                    ? `No ${statusFilter === "all" ? "" : statusFilter} reviews found`
                    : `${items.length} ${statusFilter === "all" ? "" : statusFilter} ${isNew ? "signup" : "change"}${items.length !== 1 ? "s" : ""}`}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Content ─────────────────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {loading ? (
            /* Loading skeleton */
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: "grid", gap: 12 }}
            >
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  style={{
                    background: T.surface,
                    borderRadius: 6,
                    padding: "20px 24px",
                    border: `1px solid ${T.border}`,
                  }}
                >
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ width: 40, height: 40, borderRadius: 4, background: T.border, animation: "pulse 1.4s ease-in-out infinite" }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 14, borderRadius: 4, background: T.border, width: "30%", marginBottom: 8, animation: "pulse 1.4s ease-in-out infinite" }} />
                      <div style={{ height: 11, borderRadius: 4, background: T.border, width: "50%", animation: "pulse 1.4s ease-in-out infinite" }} />
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <div style={{ width: 80, height: 32, borderRadius: 4, background: T.border, animation: "pulse 1.4s ease-in-out infinite" }} />
                      <div style={{ width: 80, height: 32, borderRadius: 4, background: T.border, animation: "pulse 1.4s ease-in-out infinite" }} />
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : items.length === 0 ? (
            /* Empty state */
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                background: T.surface,
                borderRadius: 6,
                padding: "60px 32px",
                border: `1px solid ${T.border}`,
                textAlign: "center",
              }}
            >
              <div style={{
                width: 64,
                height: 64,
                borderRadius: 4,
                background: T.greenLt,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}>
                <span style={{ fontSize: 28 }}>✓</span>
              </div>
              <h3 style={{ 
                margin: "0 0 8px", 
                fontSize: 18, 
                fontWeight: 700, 
                color: T.text,
              }}>
                All caught up!
              </h3>
              <p style={{ 
                margin: 0, 
                fontSize: 14, 
                color: T.muted,
              }}>
                No {statusFilter === "all" ? "" : statusFilter} {isNew ? "new membership" : "plan change"} reviews at the moment.
              </p>
            </motion.div>
          ) : (
            /* Review cards */
            <motion.div
              key="list"
              variants={stagger}
              initial="hidden"
              animate="show"
              style={{ display: "grid", gap: 10 }}
            >
              <AnimatePresence>
                {items.map((purchase) => {
                  const meta = planMeta(purchase.plan);
                  const isExpanded = expandedId === purchase._id;
                  const isProcessing = processingId === purchase._id;

                  return (
                    <motion.div
                      key={purchase._id}
                      variants={fadeUp}
                      exit={exitCard}
                      layout
                      style={{
                        background: T.surface,
                        borderRadius: 6,
                        border: `1px solid ${isExpanded ? T.blue : T.border}`,
                        overflow: "hidden",
                        transition: "border-color 0.2s",
                      }}
                    >
                      {/* ── Card header ───────────────────────────────────── */}
                      <div
                        onClick={() => setExpandedId(isExpanded ? null : purchase._id)}
                        style={{
                          padding: "16px 20px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                          flexWrap: "wrap",
                        }}
                      >
                        {/* Plan icon */}
                        <Squircle size={40} bg={meta.lt}>
                          <span style={{ fontSize: 18, color: meta.color }}>{meta.icon}</span>
                        </Squircle>

                        {/* Name & plan */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ 
                            display: "flex", 
                            alignItems: "center", 
                            gap: 8, 
                            flexWrap: "wrap",
                            marginBottom: 4,
                          }}>
                            <span style={{ 
                              fontSize: 14, 
                              fontWeight: 700, 
                              color: T.text,
                            }}>
                              {purchase.userId?.name || "Unknown User"}
                            </span>
                            <Chip color={meta.color} bg={meta.lt}>
                              {purchase.plan || "Plan"}
                            </Chip>
                            <Chip 
                              color={isNew ? T.blue : T.gold} 
                              bg={isNew ? T.blueLt : T.goldLt}
                            >
                              {isNew ? "New" : "Change"}
                            </Chip>
                            <StatusBadge status={purchase.status} />
                          </div>
                          <span style={{ 
                            fontSize: 12, 
                            color: T.muted,
                          }}>
                            {purchase.userId?.email}
                            {purchase.amount && (
                              <> · <strong style={{ color: T.green }}>${purchase.amount}</strong></>
                            )}
                          </span>
                        </div>

                        {/* Action buttons */}
                        <div style={{ 
                          display: "flex", 
                          gap: 6, 
                          alignItems: "center",
                          flexShrink: 0,
                        }}>
                          {purchase.status === "pending" && (
                            <>
                              <button
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  review(purchase._id, "approved"); 
                                }}
                                disabled={isProcessing}
                                style={{
                                  padding: "6px 16px",
                                  borderRadius: 4,
                                  border: "none",
                                  cursor: isProcessing ? "not-allowed" : "pointer",
                                  background: isProcessing ? T.border : T.green,
                                  color: isProcessing ? T.muted : "#fff",
                                  fontSize: 12,
                                  fontWeight: 600,
                                  transition: "background 0.15s",
                                  opacity: isProcessing ? 0.6 : 1,
                                }}
                              >
                                {isProcessing ? "..." : "Approve"}
                              </button>

                              <button
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  review(purchase._id, "rejected"); 
                                }}
                                disabled={isProcessing}
                                style={{
                                  padding: "6px 16px",
                                  borderRadius: 4,
                                  border: `1px solid ${T.border}`,
                                  cursor: isProcessing ? "not-allowed" : "pointer",
                                  background: "transparent",
                                  color: isProcessing ? T.muted : T.red,
                                  fontSize: 12,
                                  fontWeight: 600,
                                  transition: "all 0.15s",
                                  opacity: isProcessing ? 0.6 : 1,
                                }}
                                onMouseEnter={(e) => {
                                  if (!isProcessing) {
                                    e.currentTarget.style.background = T.redLt;
                                    e.currentTarget.style.borderColor = T.red;
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = "transparent";
                                  e.currentTarget.style.borderColor = T.border;
                                }}
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {/* Expand chevron */}
                          <span
                            style={{
                              display: "inline-block",
                              marginLeft: 4,
                              color: T.muted,
                              fontSize: 12,
                              transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                              transition: "transform 0.2s",
                              userSelect: "none",
                            }}
                          >
                            ▼
                          </span>
                        </div>
                      </div>

                      {/* ── Expanded detail panel ─────────────────────────── */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            style={{ overflow: "hidden" }}
                          >
                            <div style={{
                              padding: "0 20px 20px",
                              borderTop: `1px solid ${T.border}`,
                              paddingTop: 16,
                            }}>
                              <div style={{
                                background: T.bg,
                                borderRadius: 4,
                                padding: "16px 18px",
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                                gap: "12px 24px",
                              }}>
                                <InfoRow label="Order ID" value={purchase.orderId} />
                                <InfoRow label="Transaction ID" value={purchase.transactionId} />
                                <InfoRow label="Email ID" value={purchase.emailId} />
                                <InfoRow label="Payment Number" value={purchase.paymentNumber} />
                                <InfoRow label="Payment Method" value={purchase.paymentMethod} />
                                <InfoRow label="Previous Badge" value={purchase.previousMembershipBadge || "None"} />
                                <InfoRow label="Amount" value={purchase.amount ? `$${purchase.amount}` : "—"} />
                                <InfoRow label="Reviewed At" value={purchase.reviewedAt ? new Date(purchase.reviewedAt).toLocaleString() : "Pending"} />
                                {purchase.paymentNote && (
                                  <div style={{ gridColumn: "1 / -1" }}>
                                    <InfoRow label="Payment Note" value={purchase.paymentNote} />
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @keyframes pulse { 
          0%, 100% { opacity: 1; } 
          50% { opacity: 0.4; } 
        }
      `}</style>
    </div>
  );
};

export default MembershipReviews;