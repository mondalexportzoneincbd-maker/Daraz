import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { BACKEND_URL } from "../constants/appConstants";

const MembershipReviews = ({ token }) => {
    const [reviewType, setReviewType] = useState("new_membership");
    const [items, setItems] = useState([]);
    const load = async () => {
        const { data } = await axios.get(`${BACKEND_URL}/api/membership/admin/purchases?status=pending&reviewType=${reviewType}`, { headers: { token } });
        setItems(data.purchases || []);
    };
    useEffect(() => { load().catch(() => toast.error("Failed to load membership reviews")); }, [reviewType]);
    const review = async (id, status) => {
        await axios.put(`${BACKEND_URL}/api/membership/admin/purchases/${id}/review`, { status }, { headers: { token } });
        toast.success(`Membership ${status}`); load();
    };
    return <div className="p-6"><div className="flex items-center justify-between mb-6"><div><h1 className="text-2xl font-bold">Membership Payment Reviews</h1><p className="text-gray-600">Separate queues for new badge purchases and membership changes.</p></div><select value={reviewType} onChange={e => setReviewType(e.target.value)} className="px-4 py-2 border rounded-lg"><option value="new_membership">New memberships</option><option value="membership_change">Existing-member changes</option></select></div><div className="grid gap-4">{items.map(p => <div key={p._id} className="p-5 bg-white border shadow-sm rounded-xl"><div className="flex flex-wrap justify-between gap-4"><div><h2 className="text-lg font-bold capitalize">{p.plan} membership</h2><p className="text-sm text-gray-600">{p.userId?.name} • {p.userId?.email}</p><p className="mt-2 text-sm">Order ID: <b>{p.orderId}</b> | Transaction ID: <b>{p.transactionId}</b></p><p className="text-sm">Payment: {p.paymentMethod} {p.paymentNumber && `• ${p.paymentNumber}`}</p><p className="text-sm">Previous badge: {p.previousMembershipBadge || 'None'} • Amount: {p.amount} {p.currency}</p>{p.paymentNote && <p className="text-sm text-gray-500">Note: {p.paymentNote}</p>}</div><div className="flex items-center gap-2"><button onClick={() => review(p._id, 'approved')} className="px-4 py-2 text-white bg-green-600 rounded-lg">Accept</button><button onClick={() => review(p._id, 'rejected')} className="px-4 py-2 text-white bg-red-600 rounded-lg">Reject</button></div></div></div>)}{items.length === 0 && <div className="p-10 text-center text-gray-500 bg-white border rounded-xl">No pending reviews.</div>}</div></div>;
};
export default MembershipReviews;