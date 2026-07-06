import React, { useCallback, useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

// ── Design tokens ─────────────────────────────────────────────────────────────
const T = {
  bg: "#F5F7FA",
  surface: "#FFFFFF",
  border: "#E2E8F0",
  borderMd: "#C8D6E5",
  text: "#131A26",
  textSub: "#4A5568",
  muted: "#8A9BB0",
  green: "#1B8A4A",
  greenLt: "#E8F5EE",
  red: "#C0392B",
  redLt: "#FDECEA",
  indigo: "#4055C8",
  indigoLt: "#EEF0FD",
  gold: "#D4860A",
  goldLt: "#FEF3DC",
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

const Squircle = ({ size = 40, bg = T.indigoLt, children, style }) => (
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
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const exitCard = { opacity: 0, scale: 0.96, transition: { duration: 0.2 } };

// ── Badge chip ────────────────────────────────────────────────────────────────
const Chip = ({ children, color = T.indigo, bg = T.indigoLt }) => (
  <span style={{
    padding: "3px 10px", borderRadius: 100,
    background: bg, color, fontSize: 11, fontWeight: 700,
    border: `1px solid ${color}33`, whiteSpace: "nowrap",
  }}>
    {children}
  </span>
);

// ── Info row ──────────────────────────────────────────────────────────────────
const InfoRow = ({ label, value }) => (
  <div style={{ display: "flex", gap: 6, alignItems: "baseline", flexWrap: "wrap" }}>
    <span style={{ fontSize: 11, color: T.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8, flexShrink: 0 }}>{label}</span>
    <span style={{ fontSize: 13, color: T.text, fontWeight: 600 }}>{value || "—"}</span>
  </div>
);

// ── Plan icon ─────────────────────────────────────────────────────────────────
const planMeta = (plan) => {
  const p = (plan || "").toLowerCase();
  if (p.includes("gold") || p.includes("premium")) return { icon: "🥇", color: T.gold, lt: T.goldLt };
  if (p.includes("silver")) return { icon: "🥈", color: "#64748B", lt: "#F1F5F9" };
  if (p.includes("basic") || p.includes("bronze")) return { icon: "🥉", color: "#B45309", lt: "#FEF3DC" };
  return { icon: "🏷️", color: T.indigo, lt: T.indigoLt };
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
    <div style={{ minHeight: "100vh", background: T.bg, padding: "32px 20px", fontFamily: "'Inter','Segoe UI',sans-serif" }}>
      <SquircleClipDef />

      <div style={{ maxWidth: 760, margin: "0 auto" }}>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ marginBottom: 28 }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            {/* Title group */}
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Squircle size={48} bg={T.indigoLt}>
                <span style={{ fontSize: 22 }}>🪪</span>
              </Squircle>
              <div>
                <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: T.text, letterSpacing: -0.5 }}>
                  Membership Reviews
                </h1>
                <p style={{ margin: "3px 0 0", fontSize: 13, color: T.muted }}>
                  Approve, reject, and review saved payment submissions
                </p>
              </div>
            </div>

            {/* Queue selector */}
            <div style={{ display: "flex", gap: 6, background: T.surface, borderRadius: 14, padding: 4, border: `1px solid ${T.border}` }}>
              {[
                { value: "new_membership", label: "New signups" },
                { value: "membership_change", label: "Plan changes" },
              ].map((opt) => (
                <motion.button
                  key={opt.value}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setReviewType(opt.value)}
                  style={{
                    padding: "7px 16px", borderRadius: 10, border: "none", cursor: "pointer",
                    fontSize: 12, fontWeight: 700,
                    background: reviewType === opt.value ? T.indigo : "transparent",
                    color: reviewType === opt.value ? "#fff" : T.muted,
                    transition: "all 0.18s",
                  }}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 14, display: "flex", gap: 6, background: T.surface, borderRadius: 14, padding: 4, border: `1px solid ${T.border}`, width: "fit-content", flexWrap: "wrap" }}>
            {[
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
              { value: "all", label: "All saved" },
            ].map((opt) => (
              <motion.button
                key={opt.value}
                whileTap={{ scale: 0.97 }}
                onClick={() => setStatusFilter(opt.value)}
                style={{
                  padding: "7px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                  fontSize: 12, fontWeight: 700,
                  background: statusFilter === opt.value ? T.indigo : "transparent",
                  color: statusFilter === opt.value ? "#fff" : T.muted,
                  transition: "all 0.18s",
                }}
              >
                {opt.label}
              </motion.button>
            ))}
          </div>

          {/* Count badge */}
          <AnimatePresence mode="wait">
            {!loading && (
              <motion.div
                key={items.length}
                initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 8 }}
              >
                <Squircle size={24} bg={items.length > 0 ? T.goldLt : T.greenLt}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: items.length > 0 ? T.gold : T.green }}>
                    {items.length}
                  </span>
                </Squircle>
                <span style={{ fontSize: 13, color: T.textSub, fontWeight: 500 }}>
                  {items.length === 0
                    ? `No ${statusFilter === "all" ? "saved" : statusFilter} reviews found`
                    : `${items.length} ${statusFilter === "all" ? "saved" : statusFilter} ${isNew ? "signup" : "change"}${items.length !== 1 ? "s" : ""}`}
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
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ display: "grid", gap: 12 }}
            >
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  style={{
                    background: T.surface, borderRadius: 18, padding: "22px 22px",
                    border: `1px solid ${T.border}`,
                  }}
                >
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: T.border, animation: "pulse 1.4s ease-in-out infinite" }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 14, borderRadius: 7, background: T.border, width: "40%", marginBottom: 8, animation: "pulse 1.4s ease-in-out infinite" }} />
                      <div style={{ height: 11, borderRadius: 6, background: T.border, width: "65%", animation: "pulse 1.4s ease-in-out infinite" }} />
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <div style={{ width: 80, height: 36, borderRadius: 10, background: T.border, animation: "pulse 1.4s ease-in-out infinite" }} />
                      <div style={{ width: 80, height: 36, borderRadius: 10, background: T.border, animation: "pulse 1.4s ease-in-out infinite" }} />
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : items.length === 0 ? (
            /* Empty state */
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              style={{
                background: T.surface, borderRadius: 20, padding: "56px 32px",
                border: `1px solid ${T.border}`, textAlign: "center",
                boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
              }}
            >
              <Squircle size={64} bg={T.greenLt} style={{ margin: "0 auto 20px" }}>
                <span style={{ fontSize: 28 }}>✅</span>
              </Squircle>
              <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 800, color: T.text }}>All caught up!</h3>
              <p style={{ margin: 0, fontSize: 14, color: T.muted }}>
                No pending {isNew ? "new membership" : "plan change"} reviews right now.
              </p>
            </motion.div>
          ) : (
            /* Review cards */
            <motion.div
              key="list"
              variants={stagger}
              initial="hidden"
              animate="show"
              style={{ display: "grid", gap: 12 }}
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
                        background: T.surface, borderRadius: 18,
                        border: `1.5px solid ${isExpanded ? T.indigo + "55" : T.border}`,
                        overflow: "hidden",
                        boxShadow: isExpanded
                          ? "0 8px 32px rgba(64,85,200,0.10)"
                          : "0 2px 8px rgba(0,0,0,0.04)",
                        transition: "border-color 0.2s, box-shadow 0.2s",
                      }}
                    >
                      {/* ── Card header (always visible) ─────────────────── */}
                      <div
                        onClick={() => setExpandedId(isExpanded ? null : purchase._id)}
                        style={{
                          padding: "18px 20px", cursor: "pointer",
                          display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
                        }}
                      >
                        {/* Plan squircle */}
                        <Squircle size={44} bg={meta.lt}>
                          <span style={{ fontSize: 20 }}>{meta.icon}</span>
                        </Squircle>

                        {/* Name & plan */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                            <span style={{ fontSize: 15, fontWeight: 800, color: T.text }}>
                              {purchase.userId?.name || "Unknown User"}
                            </span>
                            <Chip color={meta.color} bg={meta.lt}>
                              {(purchase.plan || "").toUpperCase()} PLAN
                            </Chip>
                            {isNew ? (
                              <Chip color={T.indigo} bg={T.indigoLt}>NEW</Chip>
                            ) : (
                              <Chip color={T.gold} bg={T.goldLt}>CHANGE</Chip>
                            )}
                            <Chip color={purchase.status === "approved" ? T.green : purchase.status === "rejected" ? T.red : T.indigo} bg={purchase.status === "approved" ? T.greenLt : purchase.status === "rejected" ? T.redLt : T.indigoLt}>
                              {(purchase.status || "pending").toUpperCase()}
                            </Chip>
                          </div>
                          <span style={{ fontSize: 12, color: T.muted }}>
                            {purchase.userId?.email}
                            {purchase.amount && (
                              <> &nbsp;·&nbsp; <strong style={{ color: T.green }}>{purchase.amount} {purchase.currency}</strong></>
                            )}
                          </span>
                        </div>

                        {/* Action buttons */}
                        <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                          {purchase.status === "pending" && (<>
                            <motion.button
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={(e) => { e.stopPropagation(); review(purchase._id, "approved"); }}
                              disabled={isProcessing}
                              style={{
                                padding: "8px 18px", borderRadius: 10, border: "none", cursor: isProcessing ? "not-allowed" : "pointer",
                                background: isProcessing ? T.border : T.green,
                                color: isProcessing ? T.muted : "#fff",
                                fontSize: 13, fontWeight: 700,
                                display: "flex", alignItems: "center", gap: 6,
                                transition: "background 0.15s",
                                opacity: isProcessing ? 0.7 : 1,
                              }}
                            >
                              {isProcessing
                                ? <span style={{ display: "inline-block", width: 14, height: 14, border: `2px solid ${T.muted}`, borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                                : "✓"
                              }
                              Approve
                            </motion.button>

                            <motion.button
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={(e) => { e.stopPropagation(); review(purchase._id, "rejected"); }}
                              disabled={isProcessing}
                              style={{
                                padding: "8px 18px", borderRadius: 10, border: `1.5px solid ${T.border}`, cursor: isProcessing ? "not-allowed" : "pointer",
                                background: "transparent",
                                color: isProcessing ? T.muted : T.red,
                                fontSize: 13, fontWeight: 700,
                                transition: "border-color 0.15s, background 0.15s",
                                opacity: isProcessing ? 0.7 : 1,
                              }}
                              onMouseEnter={(e) => { if (!isProcessing) e.currentTarget.style.background = T.redLt; }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                            >
                              ✕ Reject
                            </motion.button>

                          </>)}

                          {/* Expand chevron */}
                          <motion.div
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.22 }}
                            style={{ color: T.muted, fontSize: 14, lineHeight: 1, userSelect: "none" }}
                          >
                            ▼
                          </motion.div>
                        </div>
                      </div>

                      {/* ── Expanded detail panel ─────────────────────────── */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                            style={{ overflow: "hidden" }}
                          >
                            <div style={{
                              padding: "0 20px 20px",
                              borderTop: `1px solid ${T.border}`,
                              paddingTop: 16,
                            }}>
                              <div style={{
                                background: T.bg, borderRadius: 14, padding: "16px 18px",
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                                gap: "12px 24px",
                              }}>
                                <InfoRow label="Order ID" value={purchase.orderId} />
                                <InfoRow label="Transaction ID" value={purchase.transactionId} />
                                <InfoRow label="Email ID" value={purchase.emailId} />
                                <InfoRow label="Payment number" value={purchase.paymentNumber} />
                                <InfoRow label="Payment method" value={purchase.paymentMethod} />
                                <InfoRow label="Previous badge" value={purchase.previousMembershipBadge || "None"} />
                                <InfoRow label="Amount" value={purchase.amount ? `${purchase.amount} ${purchase.currency}` : undefined} />
                                <InfoRow label="Reviewed at" value={purchase.reviewedAt ? new Date(purchase.reviewedAt).toLocaleString() : "Not reviewed yet"} />
                                {purchase.paymentNote && (
                                  <div style={{ gridColumn: "1 / -1" }}>
                                    <InfoRow label="Note" value={purchase.paymentNote} />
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
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.45; } }
      `}</style>
    </div>
  );
};

export default MembershipReviews;