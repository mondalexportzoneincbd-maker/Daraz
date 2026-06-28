import React, { useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';
import { CreditCard, Gift, RotateCcw, PlusCircle, WalletCards } from 'lucide-react';

const typeLabel = {
    promo_credit: 'Promo Credit',
    refund_credit: 'Refund Credit',
    admin_credit: 'Admin Credit',
    wallet_debit: 'Wallet Debit',
    wallet_reversal: 'Wallet Reversal'
};

const Wallet = () => {
    const { backendUrl, token, currency } = useContext(ShopContext);
    const [wallet, setWallet] = useState({ balance: 0, promoBalance: 0, refundBalance: 0, totalCredited: 0, totalDebited: 0 });
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [claimAmount, setClaimAmount] = useState('');
    const [isClaiming, setIsClaiming] = useState(false);

    const authHeaders = useMemo(() => (token ? { Authorization: `Bearer ${token}` } : {}), [token]);

    const loadWallet = async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const response = await axios.get(`${backendUrl}/api/user/wallet`, {
                withCredentials: true,
                headers: authHeaders
            });

            if (response.data?.success) {
                setWallet(response.data.wallet || {});
                setTransactions(response.data.transactions || []);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load wallet data');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadWallet();
    }, [backendUrl, token]);

    const claimPromoCredit = async (event) => {
        event.preventDefault();
        const amount = Number(claimAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            toast.error('Enter a valid promo credit amount');
            return;
        }

        setIsClaiming(true);
        try {
            const response = await axios.post(
                `${backendUrl}/api/user/wallet/promo-credit`,
                {
                    amount,
                    note: 'Claimed from wallet dashboard'
                },
                {
                    withCredentials: true,
                    headers: authHeaders
                }
            );

            if (response.data?.success) {
                toast.success(response.data.message || 'Promo credit claimed');
                setClaimAmount('');
                await loadWallet();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Could not claim promo credit');
        } finally {
            setIsClaiming(false);
        }
    };

    return (
        <div className="w-full min-h-screen bg-gray-50">
            <div className="max-w-5xl px-4 py-8 mx-auto sm:px-6 lg:px-8">
                <div className="p-6 mb-6 bg-white border border-gray-200 shadow-sm rounded-2xl">
                    <h1 className="flex items-center gap-2 mb-2 text-2xl font-bold text-gray-900">
                        <WalletCards size={24} />
                        Store Wallet
                    </h1>
                    <p className="text-sm text-gray-600">Use wallet balance at checkout and track every credit/debit.</p>
                </div>

                {isLoading ? (
                    <div className="p-8 text-center text-gray-600 bg-white border border-gray-200 rounded-2xl">Loading wallet...</div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-3">
                            <div className="p-5 bg-white border border-gray-200 rounded-xl">
                                <p className="mb-1 text-sm text-gray-500">Available Balance</p>
                                <p className="text-2xl font-bold text-gray-900">{currency}{Number(wallet?.balance || 0).toFixed(2)}</p>
                            </div>
                            <div className="p-5 bg-white border border-gray-200 rounded-xl">
                                <p className="flex items-center gap-1 mb-1 text-sm text-gray-500"><Gift size={14} /> Promo Balance</p>
                                <p className="text-xl font-semibold text-gray-900">{currency}{Number(wallet?.promoBalance || 0).toFixed(2)}</p>
                            </div>
                            <div className="p-5 bg-white border border-gray-200 rounded-xl">
                                <p className="flex items-center gap-1 mb-1 text-sm text-gray-500"><RotateCcw size={14} /> Refund Balance</p>
                                <p className="text-xl font-semibold text-gray-900">{currency}{Number(wallet?.refundBalance || 0).toFixed(2)}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-2">
                            <div className="p-5 bg-white border border-gray-200 rounded-xl">
                                <p className="mb-1 text-sm text-gray-500">Total Credited</p>
                                <p className="text-lg font-semibold text-green-600">{currency}{Number(wallet?.totalCredited || 0).toFixed(2)}</p>
                            </div>
                            <div className="p-5 bg-white border border-gray-200 rounded-xl">
                                <p className="mb-1 text-sm text-gray-500">Total Debited</p>
                                <p className="text-lg font-semibold text-red-600">{currency}{Number(wallet?.totalDebited || 0).toFixed(2)}</p>
                            </div>
                        </div>

                        <form onSubmit={claimPromoCredit} className="p-5 mb-6 bg-white border border-gray-200 rounded-xl">
                            <h2 className="flex items-center gap-2 mb-3 text-lg font-semibold text-gray-900">
                                <PlusCircle size={18} />
                                Claim Promo Credit
                            </h2>
                            <p className="mb-3 text-sm text-gray-600">Enter an amount to add promo wallet credit.</p>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <input
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    value={claimAmount}
                                    onChange={(e) => setClaimAmount(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg sm:max-w-xs"
                                    placeholder="Enter amount"
                                />
                                <button
                                    type="submit"
                                    disabled={isClaiming}
                                    className="inline-flex items-center justify-center gap-2 px-4 py-2 font-medium text-white bg-gray-900 rounded-lg disabled:opacity-60"
                                >
                                    <CreditCard size={16} />
                                    {isClaiming ? 'Claiming...' : 'Claim Credit'}
                                </button>
                            </div>
                        </form>

                        <div className="overflow-hidden bg-white border border-gray-200 rounded-xl">
                            <div className="px-5 py-4 border-b border-gray-100">
                                <h2 className="text-lg font-semibold text-gray-900">Wallet Transactions</h2>
                            </div>
                            {transactions.length === 0 ? (
                                <p className="p-6 text-sm text-gray-500">No wallet activity yet.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="text-gray-600 bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-3 text-left">Type</th>
                                                <th className="px-4 py-3 text-left">Amount</th>
                                                <th className="px-4 py-3 text-left">Date</th>
                                                <th className="px-4 py-3 text-left">Note</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {transactions.map((tx) => (
                                                <tr key={tx._id || `${tx.type}-${tx.createdAt}`} className="border-t border-gray-100">
                                                    <td className="px-4 py-3">{typeLabel[tx.type] || tx.type}</td>
                                                    <td className={`px-4 py-3 font-medium ${Number(tx.amount) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {currency}{Math.abs(Number(tx.amount || 0)).toFixed(2)}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-500">{tx.createdAt ? new Date(tx.createdAt).toLocaleString() : '-'}</td>
                                                    <td className="px-4 py-3 text-gray-500">{tx.note || '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Wallet;