import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";
import CustomerBadge from "../components/CustomerBadge";

const Membership = () => {
    const { backendUrl, token } = useContext(ShopContext);
    const [plans, setPlans] = useState({});
    const [payment, setPayment] = useState({ paymentMethod: "bkash", paymentNumber: "", paymentNote: "" });

    useEffect(() => { axios.get(`${backendUrl}/api/membership/plans`).then(({ data }) => setPlans(data.plans || {})); }, [backendUrl]);
    const buy = async (plan) => {
        try {
            const { data } = await axios.post(`${backendUrl}/api/membership/purchase`, { plan, ...payment }, { headers: { token } });
            toast.success(`Submitted. Order ${data.purchase.orderId} is pending admin review.`);
        } catch (e) { toast.error(e.response?.data?.message || "Purchase failed"); }
    };
    return <div className="max-w-6xl px-4 py-10 mx-auto"><h1 className="text-3xl font-bold text-gray-900">Premium Membership Badges</h1><p className="mt-2 text-gray-600">Buy a customer badge, receive an email with order and transaction details, then wait for admin payment approval.</p><div className="grid gap-4 mt-6 md:grid-cols-3"><input className="px-4 py-3 border rounded-xl" placeholder="Payment number" value={payment.paymentNumber} onChange={e => setPayment({ ...payment, paymentNumber: e.target.value })} /><select className="px-4 py-3 border rounded-xl" value={payment.paymentMethod} onChange={e => setPayment({ ...payment, paymentMethod: e.target.value })}><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="bank">Bank</option><option value="manual">Manual</option></select><input className="px-4 py-3 border rounded-xl" placeholder="Payment note/reference" value={payment.paymentNote} onChange={e => setPayment({ ...payment, paymentNote: e.target.value })} /></div><div className="grid gap-6 mt-8 md:grid-cols-4">{Object.entries(plans).map(([key, plan]) => <div key={key} className="p-6 bg-white border shadow-sm rounded-2xl"><CustomerBadge variant={key} size="lg" /><h2 className="mt-4 text-xl font-bold">{plan.label}</h2><p className="mt-1 text-2xl font-black text-orange-600">৳{plan.amount}</p><ul className="mt-4 space-y-2 text-sm text-gray-600">{(plan.benefits || []).map(b => <li key={b}>• {b}</li>)}</ul><button onClick={() => buy(key)} className="w-full px-4 py-3 mt-6 font-semibold text-white bg-orange-600 rounded-xl hover:bg-orange-700">Buy {plan.label}</button></div>)}</div></div>;
};
export default Membership;