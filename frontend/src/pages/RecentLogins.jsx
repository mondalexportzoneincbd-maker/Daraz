import React, { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { toast } from 'react-toastify';
import {
    AiOutlineUser,
    AiOutlineArrowRight,
    AiOutlinePlus,
    AiOutlineMail,
    AiOutlineMobile,
    AiOutlineClockCircle,
    AiOutlineLogout,
    AiOutlineStar,
    AiOutlineSafety,
    AiOutlineInfoCircle,
    AiOutlineCheckCircle,
    AiOutlineCloseCircle
} from 'react-icons/ai';
import { FiUsers, FiShield, FiActivity } from 'react-icons/fi';
import { HiOutlineIdentification, HiOutlineDeviceMobile } from 'react-icons/hi';
import { MdVerified, MdSecurity, MdDevices } from 'react-icons/md';

const RecentLogins = () => {
    const { accounts, switchAccount, removeRecentAccount, fetchUserProfile, theme } = useContext(ShopContext);
    const navigate = useNavigate();
    const [loadingAccount, setLoadingAccount] = useState(null);
    const [hoveredAccount, setHoveredAccount] = useState(null);

    const dedupedAccounts = useMemo(() => {
        const seen = new Set();
        return (accounts || [])
            .filter((account) => {
                if (!account?.userId || seen.has(account.userId)) return false;
                seen.add(account.userId);
                return true;
            })
            .slice(0, 5);
    }, [accounts]);

    const getAccountInitials = (name) => {
        if (!name) return 'U';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const getAccountIdentifier = (account) => {
        if (account.email) return account.email;
        if (account.phone) return account.phone;
        return 'Saved account';
    };

    const getAccountIcon = (account) => {
        if (account.email) return <AiOutlineMail className="text-gray-400" size={16} />;
        if (account.phone) return <HiOutlineDeviceMobile className="text-gray-400" size={16} />;
        return <HiOutlineIdentification className="text-gray-400" size={16} />;
    };

    const getActivityStatus = (lastUsedAt) => {
        if (!lastUsedAt) return { label: 'Inactive', color: 'gray' };
        const diffDays = Math.floor((new Date() - new Date(lastUsedAt)) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return { label: 'Active Today', color: 'green' };
        if (diffDays === 1) return { label: 'Active Yesterday', color: 'blue' };
        if (diffDays < 7) return { label: `Active ${diffDays} days ago`, color: 'yellow' };
        if (diffDays < 30) return { label: `Active ${Math.floor(diffDays / 7)} weeks ago`, color: 'orange' };
        return { label: 'Inactive', color: 'gray' };
    };

    const handleRemoveAccount = (event, account) => {
        event.stopPropagation();
        if (window.confirm(`Remove "${account.name || 'Account'}" from recent logins?\n\nThis won't delete your account, just remove it from this list.`)) {
            removeRecentAccount(account.userId);
            toast.info(`${account.name || 'Account'} removed from recent logins`, {
                icon: '🗑️',
                position: 'bottom-center'
            });
        }
    };

    const formatCreatedAt = (timestamp) => {
        if (!timestamp) return 'Unknown';
        return new Date(timestamp).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatLastUsed = (timestamp) => {
        if (!timestamp) return 'Never';
        const date = new Date(timestamp);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
        const diffMinutes = Math.floor((now - date) / (1000 * 60));

        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleQuickLogin = async (account) => {
        if (loadingAccount) return;

        setLoadingAccount(account.userId);
        
        const loadingToast = toast.loading(`Signing in to ${account.name || 'account'}...`, {
            position: 'bottom-center'
        });

        const ok = switchAccount(account.userId);
        if (!ok) {
            removeRecentAccount(account.userId);
            toast.update(loadingToast, {
                render: 'This account is no longer available. It has been removed.',
                type: 'error',
                isLoading: false,
                autoClose: 3000
            });
            setLoadingAccount(null);
            return;
        }

        try {
            await fetchUserProfile();
            toast.update(loadingToast, {
                render: `Welcome back, ${account.name || 'User'}! 🎉`,
                type: 'success',
                isLoading: false,
                autoClose: 2000
            });
            navigate('/');
        } catch (error) {
            console.error('Quick login failed:', error);
            toast.update(loadingToast, {
                render: 'Quick login failed. Please use another account.',
                type: 'error',
                isLoading: false,
                autoClose: 3000
            });
            navigate('/auth/sign-in');
        } finally {
            setLoadingAccount(null);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
            blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
            orange: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
            gray: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
        };
        return colors[status] || colors.gray;
    };

    const isDark = theme === 'dark';
    const containerBg = isDark ? 'bg-gray-900' : 'bg-white';
    const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
    const textPrimary = isDark ? 'text-white' : 'text-gray-900';
    const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
    const textTertiary = isDark ? 'text-gray-500' : 'text-gray-400';
    const buttonHover = isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-50';
    const borderHover = isDark ? 'hover:border-gray-600' : 'hover:border-gray-300';

    return (
        <div className={`min-h-screen flex items-center justify-center px-4 py-8 ${isDark ? 'bg-black' : 'bg-gradient-to-br from-slate-50 to-gray-100'}`}>
            <div className={`w-full max-w-md rounded-2xl border ${borderColor} p-6 shadow-xl transition-all duration-300 ${containerBg}`}>
                {/* Header */}
                <div className="text-center mb-6">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${isDark ? 'bg-gray-800' : 'bg-gray-100'} transition-transform hover:scale-105 duration-300`}>
                        <FiUsers className={`text-2xl ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                    </div>
                    <h1 className={`text-2xl font-bold mb-2 ${textPrimary}`}>Welcome Back</h1>
                    <p className={`text-sm ${textSecondary}`}>
                        Choose an account to continue
                    </p>
                </div>

                {/* Security Notice */}
                <div className={`mb-6 p-3 rounded-xl text-xs flex items-start gap-2 ${isDark ? 'bg-blue-900/20 text-blue-300' : 'bg-blue-50 text-blue-800'}`}>
                    <MdSecurity className="flex-shrink-0 mt-0.5" size={14} />
                    <span>Your accounts are securely stored locally. We never share your login information.</span>
                </div>

                {/* Accounts List */}
                {dedupedAccounts.length > 0 ? (
                    <div className="space-y-3 mb-6">
                        <div className={`flex items-center justify-between text-xs font-medium uppercase tracking-wider ${textTertiary} mb-2`}>
                            <span>Recent Accounts ({dedupedAccounts.length})</span>
                            <button
                                onClick={() => {
                                    if (window.confirm('Remove all recent accounts from this list?')) {
                                        dedupedAccounts.forEach(account => removeRecentAccount(account.userId));
                                        toast.info('All recent accounts removed', { position: 'bottom-center' });
                                    }
                                }}
                                className="text-red-500 hover:text-red-600 transition-colors text-[10px]"
                            >
                                Clear All
                            </button>
                        </div>
                        {dedupedAccounts.map((account) => {
                            const activity = getActivityStatus(account.lastUsedAt);
                            const isHovered = hoveredAccount === account.userId;
                            
                            return (
                                <div
                                    key={account.userId}
                                    className={`
                                        relative rounded-xl border ${borderColor} transition-all duration-200
                                        ${loadingAccount === account.userId ? 'opacity-50 cursor-wait' : 'cursor-pointer'}
                                        ${isHovered ? `shadow-md ${borderHover}` : ''}
                                    `}
                                    onMouseEnter={() => setHoveredAccount(account.userId)}
                                    onMouseLeave={() => setHoveredAccount(null)}
                                >
                                    <button
                                        onClick={() => handleQuickLogin(account)}
                                        disabled={loadingAccount === account.userId}
                                        className="w-full flex items-start p-4 text-left"
                                    >
                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                            {/* Avatar */}
                                            <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-semibold text-base ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'} transition-all ${isHovered ? 'scale-105' : ''}`}>
                                                {getAccountInitials(account.name)}
                                            </div>

                                            {/* Account Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center flex-wrap gap-2 mb-1">
                                                    <span className={`font-semibold truncate ${textPrimary}`}>
                                                        {account.name || 'Account'}
                                                    </span>
                                                    {account.role === 'admin' && (
                                                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-700'}`}>
                                                            <AiOutlineStar size={10} />
                                                            Admin
                                                        </span>
                                                    )}
                                                    {account.isVerified && (
                                                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'}`}>
                                                            <MdVerified size={10} />
                                                            Verified
                                                        </span>
                                                    )}
                                                </div>
                                                
                                                <div className="flex items-center gap-1 mb-1">
                                                    {getAccountIcon(account)}
                                                    <span className={`text-xs truncate ${textSecondary}`}>
                                                        {getAccountIdentifier(account)}
                                                    </span>
                                                </div>
                                                
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                                                    <span className={`inline-flex items-center gap-1 ${textTertiary}`}>
                                                        <AiOutlineClockCircle size={11} />
                                                        Last used: {formatLastUsed(account.lastUsedAt)}
                                                    </span>
                                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${getStatusColor(activity.color)}`}>
                                                        <FiActivity size={10} />
                                                        {activity.label}
                                                    </span>
                                                </div>
                                                
                                                {/* Additional details on hover */}
                                                {isHovered && (
                                                    <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 animate-in fade-in duration-200">
                                                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-gray-500 dark:text-gray-400">
                                                            <span className="inline-flex items-center gap-1">
                                                                <MdDevices size={10} />
                                                                Device: {account.device || 'Unknown'}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1">
                                                                <AiOutlineInfoCircle size={10} />
                                                                Joined: {formatCreatedAt(account.createdAt)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                    
                                    {/* Remove Button */}
                                    <button
                                        onClick={(event) => handleRemoveAccount(event, account)}
                                        className={`
                                            absolute top-4 right-4 p-1.5 rounded-md transition-all duration-200
                                            ${isDark ? 'hover:bg-gray-700 text-gray-400 hover:text-red-400' : 'hover:bg-gray-100 text-gray-500 hover:text-red-500'}
                                            ${isHovered ? 'opacity-100' : 'opacity-0 sm:group-hover:opacity-100'}
                                        `}
                                        title="Remove from recent logins"
                                    >
                                        <AiOutlineLogout className="text-sm" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className={`text-center py-10 mb-6 rounded-xl ${isDark ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
                        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                            <AiOutlineUser className={`text-2xl ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                        </div>
                        <p className={`text-sm font-medium ${textSecondary} mb-1`}>
                            No recent accounts found
                        </p>
                        <p className={`text-xs ${textTertiary} mb-4`}>
                            Sign in to see your accounts here
                        </p>
                        <button
                            onClick={() => navigate('/auth/sign-in')}
                            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${isDark ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-900 text-white hover:bg-gray-800'}`}
                        >
                            <AiOutlinePlus size={14} />
                            Sign In
                        </button>
                    </div>
                )}

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className={`w-full border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                        <span className={`px-3 ${isDark ? 'bg-gray-900 text-gray-500' : 'bg-white text-gray-400'}`}>
                            New here?
                        </span>
                    </div>
                </div>

                {/* Use Another Account Button */}
                <button
                    onClick={() => navigate('/auth/sign-in')}
                    className={`
                        w-full rounded-xl px-4 py-3 font-medium transition-all duration-200 
                        flex items-center justify-center gap-2 border ${borderColor}
                        ${buttonHover} ${borderHover} ${textPrimary}
                        group
                    `}
                >
                    <AiOutlinePlus className="text-lg transition-transform group-hover:rotate-90 duration-200" />
                    <span>Use Another Account</span>
                </button>

                {/* Trust Indicators */}
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center gap-1">
                            <AiOutlineCheckCircle size={12} />
                            Secure Login
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <MdSecurity size={12} />
                            Encrypted
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <FiShield size={12} />
                            Privacy Protected
                        </span>
                    </div>
                    <p className={`text-[10px] text-center mt-3 ${textTertiary}`}>
                        By continuing, you agree to our Terms of Service and Privacy Policy
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RecentLogins;