
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axiosInstance from '../utils/axiosConfig';
import apiService from '../services/apiService'; // Adjust path as needed
import {
    CheckCircle,
    XCircle,
    BadgeCheck,
    Search,
    RefreshCw,
    Shield,
    Clock,
    ChevronDown,
    ChevronUp,
    Download,
    Eye,
    Users,
    FileCheck,
    AlertCircle,
    Calendar,
    Mail,
    User,
    Phone,
    MapPin,
    Building,
    Tag,
    DollarSign,
    Globe,
    Menu,
    X,
    Filter,
    Star,
    FileText,
    Image as ImageIcon,
    File,
    Trash2
} from "lucide-react";
import { FaStore, FaBuilding, FaIdCard, FaFileInvoice } from "react-icons/fa";
import { MdVerified, MdPending, MdCancel } from "react-icons/md";

const SellerReviews = ({ token, backendUrl }) => {
    // Use provided backendUrl or fallback to default
    const apiBaseUrl = backendUrl || 'http://localhost:4000';

    const [pendingApplications, setPendingApplications] = useState([]);
    const [approvedApplications, setApprovedApplications] = useState([]);
    const [rejectedApplications, setRejectedApplications] = useState([]);
    const [inactiveApplications, setInactiveApplications] = useState([]);
    const [removedApplications, setRemovedApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [selectedApp, setSelectedApp] = useState(null);
    const [expandedApp, setExpandedApp] = useState(null);
    const [selectedApps, setSelectedApps] = useState([]);
    const [activeTab, setActiveTab] = useState("pending");
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
        inactive: 0,
        removed: 0
    });
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [rejectionReason, setRejectionReason] = useState("");
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedAppForAction, setSelectedAppForAction] = useState(null);

    useEffect(() => {
        console.log('🔥 SellerReviews mounted');
        console.log('Admin token in localStorage:', localStorage.getItem('adminToken') ? 'Yes' : 'No');
        console.log('Token in sessionStorage:', sessionStorage.getItem('adminToken') ? 'Yes' : 'No');
        console.log('API Base URL:', apiBaseUrl);

        // Fetch all data on mount
        fetchData();
    }, []); // Empty dependency array means run once on mount

    // Check screen size
    useEffect(() => {
        const checkScreenSize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            console.log('📊 Fetching seller applications...');

            // Get token from correct location
            const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
            console.log('Using token:', token ? 'Yes' : 'No');

            const allData = await apiService.seller.admin.getAllApplications();
            const allSellers = Array.isArray(allData?.sellers) ? allData.sellers : [];

            const pending = allSellers.filter((item) => item.status === 'pending');
            const approved = allSellers.filter((item) => item.status === 'approved');
            const rejected = allSellers.filter((item) => item.status === 'rejected');
            const inactive = allSellers.filter((item) => item.status === 'inactive');
            const removed = allSellers.filter((item) => item.status === 'removed');

            setPendingApplications(pending);
            setApprovedApplications(approved);
            setRejectedApplications(rejected);
            setInactiveApplications(inactive);
            setRemovedApplications(removed);

            setStats({
                pending: pending.length,
                approved: approved.length,
                rejected: rejected.length,
                inactive: inactive.length,
                removed: removed.length
            });

        } catch (err) {
            console.error('❌ Fetch error:', err);
            toast.error("Failed to fetch seller applications");
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (applicationId) => {
        try {
            console.log('✅ Approving application:', applicationId);

            // Show loading toast
            const toastId = toast.loading('Approving application...');

            // Use apiService to approve
            await apiService.seller.admin.reviewApplication(applicationId, { status: 'approved' });

            // Update toast
            toast.update(toastId, {
                render: '✅ Seller application approved successfully!',
                type: 'success',
                isLoading: false,
                autoClose: 3000
            });

            // Refresh all data
            await fetchData();

            // Switch to approved tab to show the newly approved application
            setActiveTab('approved');

            // Close any open modals
            setShowRejectModal(false);
            setSelectedAppForAction(null);

        } catch (err) {
            console.error('❌ Approve error:', err);
            console.error('Error response:', err.response?.data);
            toast.error(err.response?.data?.message || "Failed to approve application");
        }
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            toast.error("Please provide a rejection reason");
            return;
        }

        try {
            console.log('❌ Rejecting application:', selectedAppForAction);

            const toastId = toast.loading('Rejecting application...');

            await apiService.seller.admin.reviewApplication(selectedAppForAction, {
                status: 'rejected',
                rejectionReason: rejectionReason
            });

            toast.update(toastId, {
                render: '❌ Application rejected',
                type: 'success',
                isLoading: false,
                autoClose: 3000
            });

            // Refresh all data
            await fetchData();

            // Switch to rejected tab
            setActiveTab('rejected');

            setShowRejectModal(false);
            setSelectedAppForAction(null);
            setRejectionReason("");

        } catch (err) {
            console.error('❌ Reject error:', err);
            toast.error(err.response?.data?.message || "Failed to reject application");
        }
    };


    const handleRemoveSellerRole = async (applicationId) => {
        try {
            const toastId = toast.loading('Removing seller role...');

            await apiService.seller.admin.removeSellerRole(applicationId);

            toast.update(toastId, {
                render: 'Seller role removed successfully',
                type: 'success',
                isLoading: false,
                autoClose: 3000
            });

            await fetchData();
            setActiveTab('removed');
        } catch (err) {
            console.error('❌ Remove seller role error:', err);
            toast.error(err.response?.data?.message || 'Failed to remove seller role');
        }
    };

    const handleDeactivateSellerRole = async (applicationId) => {
        try {
            const toastId = toast.loading('Deactivating seller role...');
            await apiService.seller.admin.deactivateSellerRole(applicationId);
            toast.update(toastId, {
                render: 'Seller role deactivated successfully',
                type: 'success',
                isLoading: false,
                autoClose: 3000
            });
            await fetchData();
            setActiveTab('inactive');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to deactivate seller role');
        }
    };

    const handlePurgeRemovedSeller = async (applicationId) => {
        try {
            const toastId = toast.loading('Deleting all seller data...');
            await apiService.seller.admin.purgeRemovedSeller(applicationId);
            toast.update(toastId, {
                render: 'Seller data deleted permanently',
                type: 'success',
                isLoading: false,
                autoClose: 3000
            });
            await fetchData();
            setActiveTab('removed');
        } catch (err) {
            console.error('❌ Purge seller data error:', err);
            toast.error(err.response?.data?.message || 'Failed to permanently delete seller data');
        }
    };

    const handleActivateSellerRole = async (applicationId) => {
        try {
            const toastId = toast.loading('Activating seller role...');
            await apiService.seller.admin.activateSellerRole(applicationId);
            toast.update(toastId, {
                render: 'Seller role activated successfully',
                type: 'success',
                isLoading: false,
                autoClose: 3000
            });
            await fetchData();
            setActiveTab('approved');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to activate seller role');
        }
    };

    const handleBulkApprove = async () => {
        try {
            await Promise.all(
                selectedApps.map(appId =>
                    apiService.seller.admin.reviewApplication(appId, { status: 'approved' })
                )
            );
            toast.success(`✅ ${selectedApps.length} applications approved successfully!`);
            setSelectedApps([]);
            fetchData();
        } catch (err) {
            console.error(err);
            toast.error("Failed to approve applications");
        }
    };

    const openDocument = (docPath) => {
        if (!docPath) {
            toast.error("Document path not available");
            return;
        }

        // Construct the full URL
        const fullUrl = docPath.startsWith('http')
            ? docPath
            : `${apiBaseUrl}/${docPath}`;

        console.log('📎 Opening document:', fullUrl);
        window.open(fullUrl, '_blank');
    };

    const getDocumentIcon = (filename) => {
        const ext = filename?.split('.').pop()?.toLowerCase();
        if (ext === 'pdf') return <File className="text-red-500" size={16} />;
        if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return <ImageIcon className="text-blue-500" size={16} />;
        return <FileText className="text-gray-500" size={16} />;
    };

    const formatDate = (date) => {
        if (!date) return 'N/A';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const toggleAppSelection = (appId) => {
        setSelectedApps(prev =>
            prev.includes(appId)
                ? prev.filter(id => id !== appId)
                : [...prev, appId]
        );
    };

    const toggleSelectAll = () => {
        const currentApps = activeTab === 'pending' ? pendingApplications : [];
        setSelectedApps(prev =>
            prev.length === currentApps.length ? [] : currentApps.map(app => app._id)
        );
    };

    const toggleAppExpand = (appId) => {
        setExpandedApp(prev => prev === appId ? null : appId);
    };

    const exportToCSV = (data, filename) => {
        const headers = "Business Name,Owner Name,Email,Phone,Business Type,Category,City,Status,Applied Date\n";
        const csvContent = data.reduce((acc, app) => {
            return acc + `"${app.businessName || ''}","${app.ownerName || ''}","${app.email || ''}","${app.phone || ''}","${app.businessType || ''}","${app.productCategory || ''}","${app.city || ''}","${app.status || ''}","${formatDate(app.createdAt)}"\n`;
        }, headers);

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getFilteredApplications = () => {
        let apps = [];
        switch (activeTab) {
            case 'pending':
                apps = pendingApplications;
                break;
            case 'approved':
                apps = approvedApplications;
                break;
            case 'rejected':
                apps = rejectedApplications;
                break;
            case 'inactive':
                apps = inactiveApplications;
                break;
            case 'removed':
                apps = removedApplications;
                break;
            default:
                apps = [];
        }

        return apps.filter(app =>
            app.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.ownerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.businessType?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    const StatCard = ({ icon: Icon, label, value, color, description }) => (
        <div className={`p-4 sm:p-6 bg-gradient-to-br ${color} rounded-2xl border border-gray-100 shadow-xs`}>
            <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-600 truncate">{label}</p>
                    <p className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">{value}</p>
                    {description && (
                        <p className="mt-1 text-xs text-gray-500 truncate">{description}</p>
                    )}
                </div>
                <div className="flex-shrink-0 p-2 ml-4 bg-white/50 rounded-xl backdrop-blur-sm sm:p-3">
                    <Icon size={isMobile ? 20 : 24} className="text-gray-700" />
                </div>
            </div>
        </div>
    );

    const ActionButton = ({ icon: Icon, label, onClick, variant = "primary", size = "md", showLabel = true }) => {
        const variants = {
            primary: "bg-blue-600 text-white hover:bg-blue-700",
            success: "bg-green-600 text-white hover:bg-green-700",
            danger: "bg-red-600 text-white hover:bg-red-700",
            warning: "bg-yellow-600 text-white hover:bg-yellow-700",
            secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200"
        };

        const sizes = {
            sm: "px-3 py-1.5 text-sm",
            md: "px-4 py-2 text-sm",
            lg: "px-6 py-3 text-base"
        };

        return (
            <button
                onClick={onClick}
                className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 rounded-xl ${variants[variant]} ${sizes[size]} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 whitespace-nowrap`}
            >
                <Icon size={16} />
                {showLabel && label}
            </button>
        );
    };

    const StatusBadge = ({ status }) => {
        const styles = {
            pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
            approved: "bg-green-100 text-green-800 border-green-200",
            rejected: "bg-red-100 text-red-800 border-red-200",
            inactive: "bg-orange-100 text-orange-800 border-orange-200",
            removed: "bg-gray-200 text-gray-800 border-gray-300"
        };

        const icons = {
            pending: <Clock size={14} />,
            approved: <CheckCircle size={14} />,
            rejected: <XCircle size={14} />,
            inactive: <AlertCircle size={14} />,
            removed: <Shield size={14} />
        };

        return (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status]}`}>
                {icons[status]}
                {status?.charAt(0).toUpperCase() + status?.slice(1)}
            </span>
        );
    };

    const MobileAppCard = ({ app, isSelected, onSelect, onExpand, isExpanded }) => {
        const isPending = app.status === 'pending';

        return (
            <div className={`p-4 transition-all duration-200 border border-gray-200 rounded-2xl bg-white shadow-xs ${isExpanded ? 'ring-2 ring-blue-200' : ''}`}>
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start flex-1 gap-3">
                        {isPending && (
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={onSelect}
                                className="flex-shrink-0 w-4 h-4 mt-1 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                        )}

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                                    <FaStore className="text-white" size={16} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1">
                                        <h4 className="text-sm font-semibold text-gray-900 truncate">{app.businessName}</h4>
                                        {app.status === 'approved' && (
                                            <BadgeCheck size={14} className="flex-shrink-0 text-green-500" />
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-600 truncate">{app.ownerName}</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 mt-2 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                    <Calendar size={10} />
                                    {formatDate(app.createdAt)}
                                </span>
                                <span className="flex items-center gap-1">
                                    <FileCheck size={10} />
                                    {Object.keys(app.documents || {}).length} docs
                                </span>
                                <StatusBadge status={app.status} />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <button
                            onClick={onExpand}
                            className={`p-1.5 text-gray-400 transition-all duration-200 rounded-lg hover:bg-gray-100 hover:text-gray-600 ${isExpanded ? 'bg-gray-100 text-gray-600' : ''
                                }`}
                        >
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                    </div>
                </div>

                {/* Action Buttons */}
                {isPending && (
                    <div className="flex gap-2 mt-3">
                        <ActionButton
                            icon={CheckCircle}
                            label="Approve"
                            variant="success"
                            size="sm"
                            showLabel={!isMobile}
                            onClick={() => handleApprove(app._id)}
                        />
                        <ActionButton
                            icon={XCircle}
                            label="Reject"
                            variant="danger"
                            size="sm"
                            showLabel={!isMobile}
                            onClick={() => {
                                setSelectedAppForAction(app._id);
                                setShowRejectModal(true);
                            }}
                        />
                    </div>
                )}

                {app.status === 'approved' && (
                    <div className="flex gap-2 mt-3">
                        <ActionButton
                            icon={AlertCircle}
                            label="Deactivate"
                            variant="warning"
                            size="sm"
                            showLabel={!isMobile}
                            onClick={() => handleDeactivateSellerRole(app._id)}
                        />
                        <ActionButton
                            icon={XCircle}
                            label="Remove Seller"
                            variant="danger"
                            size="sm"
                            showLabel={!isMobile}
                            onClick={() => handleRemoveSellerRole(app._id)}
                        />
                    </div>
                )}
                {app.status === 'inactive' && (
                    <div className="flex gap-2 mt-3">
                        <ActionButton
                            icon={CheckCircle}
                            label="Activate"
                            variant="success"
                            size="sm"
                            showLabel={!isMobile}
                            onClick={() => handleActivateSellerRole(app._id)}
                        />
                    </div>
                )}
                {app.status === 'removed' && (
                    <div className="flex gap-2 mt-3">
                        <ActionButton
                            icon={Trash2}
                            label="Delete Data"
                            variant="danger"
                            size="sm"
                            showLabel={!isMobile}
                            onClick={() => handlePurgeRemovedSeller(app._id)}
                        />
                    </div>
                )}

                {/* Expanded Content */}
                {isExpanded && (
                    <div className="p-3 mt-3 border border-gray-200 bg-gray-50 rounded-xl">
                        <div className="space-y-4">
                            {/* Business Info */}
                            <div>
                                <h5 className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-900">
                                    <Building size={14} />
                                    Business Information
                                </h5>
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex items-start gap-2">
                                        <span className="font-medium text-gray-600 min-w-16">Type:</span>
                                        <span className="capitalize">{app.businessType?.replace('_', ' ') || 'N/A'}</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="font-medium text-gray-600 min-w-16">Category:</span>
                                        <span>{app.productCategory || 'N/A'}</span>
                                    </div>
                                    {app.taxId && (
                                        <div className="flex items-start gap-2">
                                            <span className="font-medium text-gray-600 min-w-16">Tax ID:</span>
                                            <span>{app.taxId}</span>
                                        </div>
                                    )}
                                    {app.monthlySales && (
                                        <div className="flex items-start gap-2">
                                            <span className="font-medium text-gray-600 min-w-16">Sales:</span>
                                            <span>{app.monthlySales}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Contact Info */}
                            <div>
                                <h5 className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-900">
                                    <User size={14} />
                                    Contact Information
                                </h5>
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex items-center gap-2">
                                        <Mail size={12} className="flex-shrink-0 text-gray-400" />
                                        <span className="break-all">{app.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Phone size={12} className="flex-shrink-0 text-gray-400" />
                                        <span>{app.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin size={12} className="flex-shrink-0 text-gray-400" />
                                        <span>{app.address}, {app.city}</span>
                                    </div>
                                    {app.website && (
                                        <div className="flex items-center gap-2">
                                            <Globe size={12} className="flex-shrink-0 text-gray-400" />
                                            <a href={app.website} target="_blank" rel="noopener noreferrer"
                                                className="text-blue-600 truncate hover:underline">
                                                {app.website}
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Documents */}
                            <div>
                                <h5 className="flex items-center gap-2 mb-2 text-sm font-medium text-gray-900">
                                    <FileCheck size={14} />
                                    Documents
                                </h5>
                                {app.documents && Object.keys(app.documents).length > 0 ? (
                                    <div className="space-y-1.5">
                                        {Object.entries(app.documents).map(([key, value]) => (
                                            <button
                                                key={key}
                                                onClick={() => openDocument(value)}
                                                className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-gray-700 transition-colors bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900"
                                            >
                                                {getDocumentIcon(value)}
                                                <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                                <Eye size={12} className="ml-auto" />
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <AlertCircle size={12} />
                                        No documents submitted
                                    </div>
                                )}
                            </div>

                            {/* Rejection Reason */}
                            {app.status === 'rejected' && app.rejectionReason && (
                                <div>
                                    <h5 className="flex items-center gap-2 mb-2 text-sm font-medium text-red-600">
                                        <XCircle size={14} />
                                        Rejection Reason
                                    </h5>
                                    <p className="p-2 text-xs text-red-800 border border-red-100 rounded-lg bg-red-50">
                                        {app.rejectionReason}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const DesktopAppRow = ({ app, isSelected, onSelect, onExpand, isExpanded }) => {
        const isPending = app.status === 'pending';

        return (
            <div className={`p-6 transition-all duration-200 border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50 ${isExpanded ? 'bg-blue-50/30' : ''}`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center flex-1 gap-4">
                        {isPending && (
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={onSelect}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                        )}

                        <div className="flex items-center flex-1 min-w-0 gap-3">
                            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl">
                                <FaStore className="text-white" size={20} />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <h4 className="font-semibold text-gray-900 truncate">{app.businessName}</h4>
                                    {app.status === 'approved' && (
                                        <MdVerified className="text-green-600" size={18} />
                                    )}
                                </div>
                                <p className="text-sm text-gray-600">{app.ownerName}</p>
                                <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <Calendar size={12} />
                                        {formatDate(app.createdAt)}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Building size={12} />
                                        <span className="capitalize">{app.businessType?.replace('_', ' ') || 'N/A'}</span>
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Tag size={12} />
                                        {app.productCategory || 'N/A'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <StatusBadge status={app.status} />

                        {isPending && (
                            <>
                                <ActionButton
                                    icon={CheckCircle}
                                    label="Approve"
                                    variant="success"
                                    size="sm"
                                    onClick={() => handleApprove(app._id)}
                                />
                                <ActionButton
                                    icon={XCircle}
                                    label="Reject"
                                    variant="danger"
                                    size="sm"
                                    onClick={() => {
                                        setSelectedAppForAction(app._id);
                                        setShowRejectModal(true);
                                    }}
                                />
                            </>
                        )}

                        {app.status === 'approved' && (
                            <>
                                <ActionButton
                                    icon={AlertCircle}
                                    label="Deactivate"
                                    variant="warning"
                                    size="sm"
                                    onClick={() => handleDeactivateSellerRole(app._id)}
                                />
                                <ActionButton
                                    icon={XCircle}
                                    label="Remove Seller"
                                    variant="danger"
                                    size="sm"
                                    onClick={() => handleRemoveSellerRole(app._id)}
                                />
                            </>
                        )}

                        {app.status === 'inactive' && (
                            <ActionButton
                                icon={CheckCircle}
                                label="Activate"
                                variant="success"
                                size="sm"
                                onClick={() => handleActivateSellerRole(app._id)}
                            />
                        )}
                        {app.status === 'removed' && (
                            <ActionButton
                                icon={Trash2}
                                label="Delete Data"
                                variant="danger"
                                size="sm"
                                onClick={() => handlePurgeRemovedSeller(app._id)}
                            />
                        )}

                        <button
                            onClick={onExpand}
                            className={`p-2 text-gray-400 transition-all duration-200 rounded-lg hover:bg-white hover:text-gray-600 ${isExpanded ? 'bg-white text-gray-600' : ''
                                }`}
                        >
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                    </div>
                </div>

                {isExpanded && (
                    <div className="p-4 mt-4 border border-gray-200 bg-white/50 rounded-xl">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            {/* Business Info */}
                            <div>
                                <h5 className="flex items-center gap-2 mb-3 font-medium text-gray-900">
                                    <Building size={16} />
                                    Business Details
                                </h5>
                                <div className="space-y-2 text-sm">
                                    <div>
                                        <span className="text-gray-500">Business Type:</span>
                                        <p className="font-medium capitalize">{app.businessType?.replace('_', ' ') || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Category:</span>
                                        <p className="font-medium">{app.productCategory || 'N/A'}</p>
                                    </div>
                                    {app.taxId && (
                                        <div>
                                            <span className="text-gray-500">Tax ID:</span>
                                            <p className="font-medium">{app.taxId}</p>
                                        </div>
                                    )}
                                    {app.monthlySales && (
                                        <div>
                                            <span className="text-gray-500">Monthly Sales:</span>
                                            <p className="font-medium">{app.monthlySales}</p>
                                        </div>
                                    )}
                                    {app.website && (
                                        <div>
                                            <span className="text-gray-500">Website:</span>
                                            <p className="font-medium">
                                                <a href={app.website} target="_blank" rel="noopener noreferrer"
                                                    className="text-blue-600 hover:underline">
                                                    {app.website}
                                                </a>
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Contact Info */}
                            <div>
                                <h5 className="flex items-center gap-2 mb-3 font-medium text-gray-900">
                                    <User size={16} />
                                    Contact Information
                                </h5>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Mail size={14} className="text-gray-400" />
                                        <span>{app.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Phone size={14} className="text-gray-400" />
                                        <span>{app.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin size={14} className="text-gray-400" />
                                        <span>{app.address}, {app.city}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Documents */}
                            <div>
                                <h5 className="flex items-center gap-2 mb-3 font-medium text-gray-900">
                                    <FileCheck size={16} />
                                    Verification Documents
                                </h5>
                                {app.documents && Object.keys(app.documents).length > 0 ? (
                                    <div className="space-y-2">
                                        {Object.entries(app.documents).map(([key, value]) => (
                                            <button
                                                key={key}
                                                onClick={() => openDocument(value)}
                                                className="flex items-center w-full gap-2 px-3 py-2 text-sm text-gray-700 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200 hover:text-gray-900"
                                            >
                                                {getDocumentIcon(value)}
                                                <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                                <Eye size={14} className="ml-auto" />
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <AlertCircle size={14} />
                                        No documents submitted
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Rejection Reason */}
                        {app.status === 'rejected' && app.rejectionReason && (
                            <div className="p-3 mt-4 border border-red-200 rounded-lg bg-red-50">
                                <h5 className="flex items-center gap-2 mb-2 text-sm font-medium text-red-700">
                                    <XCircle size={16} />
                                    Rejection Reason
                                </h5>
                                <p className="text-sm text-red-600">{app.rejectionReason}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const filteredApps = getFilteredApplications();
    const AppComponent = isMobile ? MobileAppCard : DesktopAppRow;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50/30 to-amber-50/30">
            <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 sm:py-8">
                {/* Mobile Header */}
                {isMobile && (
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white border border-gray-200 shadow-xs rounded-2xl">
                                <FaStore className="text-orange-600" size={20} />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900 font-display">Seller Reviews</h1>
                                <p className="text-xs text-gray-600">Manage seller applications</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-2 text-gray-600 bg-white border border-gray-200 rounded-xl"
                        >
                            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                )}

                {/* Desktop Header */}
                {!isMobile && (
                    <div className="flex flex-col justify-between gap-6 mb-8 lg:flex-row lg:items-center">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-white border border-gray-200 shadow-xs rounded-2xl">
                                    <FaStore className="text-orange-600" size={24} />
                                </div>
                                <h1 className="text-3xl font-bold text-gray-900 font-display sm:text-4xl">
                                    Seller Review Panel
                                </h1>
                            </div>
                            <p className="text-gray-600">Review and manage seller registration applications</p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <ActionButton
                                icon={Download}
                                label="Export Report"
                                variant="secondary"
                                onClick={() => exportToCSV(filteredApps, `${activeTab}_sellers`)}
                            />
                            <ActionButton
                                icon={RefreshCw}
                                label="Refresh Data"
                                onClick={fetchData}
                            />
                        </div>
                    </div>
                )}

                {/* Mobile Action Menu */}
                {isMobile && mobileMenuOpen && (
                    <div className="p-4 mb-6 bg-white border border-gray-200 shadow-xs rounded-2xl">
                        <div className="flex flex-col gap-2">
                            <ActionButton
                                icon={Download}
                                label="Export Report"
                                variant="secondary"
                                onClick={() => exportToCSV(filteredApps, `${activeTab}_sellers`)}
                            />
                            <ActionButton
                                icon={RefreshCw}
                                label="Refresh Data"
                                onClick={fetchData}
                            />
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 gap-4 mb-6 sm:gap-6 sm:mb-8 md:grid-cols-2 xl:grid-cols-5">
                    <StatCard
                        icon={Clock}
                        label="Pending Applications"
                        value={stats.pending}
                        color="from-yellow-50 to-amber-50"
                        description="Awaiting review"
                    />
                    <StatCard
                        icon={CheckCircle}
                        label="Approved Sellers"
                        value={stats.approved}
                        color="from-green-50 to-emerald-50"
                        description="Active sellers"
                    />
                    <StatCard
                        icon={XCircle}
                        label="Rejected Applications"
                        value={stats.rejected}
                        color="from-red-50 to-rose-50"
                        description="Not approved"
                    />
                    <StatCard
                        icon={AlertCircle}
                        label="Deactivated Sellers"
                        value={stats.inactive}
                        color="from-orange-50 to-amber-50"
                        description="Can be activated"
                    />
                    <StatCard
                        icon={Shield}
                        label="Removed Sellers"
                        value={stats.removed}
                        color="from-gray-100 to-gray-200"
                        description="Cannot re-apply"
                    />
                </div>

                {/* Main Content */}
                <div className="overflow-hidden bg-white border border-gray-200 shadow-xs rounded-2xl">
                    {/* Tabs */}
                    <div className="flex overflow-x-auto border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab("pending")}
                            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 sm:px-6 ${activeTab === "pending"
                                ? "border-orange-600 text-orange-600 bg-orange-50/50"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            <MdPending size={18} />
                            Pending
                            <span className={`px-2 py-1 text-xs rounded-full ${activeTab === "pending" ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-600"
                                }`}>
                                {stats.pending}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab("approved")}
                            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 sm:px-6 ${activeTab === "approved"
                                ? "border-green-600 text-green-600 bg-green-50/50"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            <CheckCircle size={18} />
                            Approved
                            <span className={`px-2 py-1 text-xs rounded-full ${activeTab === "approved" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                                }`}>
                                {stats.approved}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab("rejected")}
                            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 sm:px-6 ${activeTab === "rejected"
                                ? "border-red-600 text-red-600 bg-red-50/50"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            <MdCancel size={18} />
                            Rejected
                            <span className={`px-2 py-1 text-xs rounded-full ${activeTab === "rejected" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"
                                }`}>
                                {stats.rejected}
                            </span>
                        </button>
                        <button
                            onClick={() => setActiveTab("inactive")}
                            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 sm:px-6 ${activeTab === "inactive"
                                ? "border-orange-600 text-orange-600 bg-orange-50/50"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            <AlertCircle size={18} />
                            Deactivated
                            <span className={`px-2 py-1 text-xs rounded-full ${activeTab === "inactive" ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-600"
                                }`}>
                                {stats.inactive}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab("removed")}
                            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 sm:px-6 ${activeTab === "removed"
                                ? "border-gray-600 text-gray-700 bg-gray-50"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            <Shield size={18} />
                            Removed
                            <span className={`px-2 py-1 text-xs rounded-full ${activeTab === "removed" ? "bg-gray-200 text-gray-700" : "bg-gray-100 text-gray-600"
                                }`}>
                                {stats.removed}
                            </span>
                        </button>
                    </div>

                    {/* Search and Filters */}
                    <div className="p-4 border-b border-gray-200 bg-gray-50/30 sm:p-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center">
                            <div className="relative flex-1">
                                <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by business name, owner, email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full py-2.5 pl-10 pr-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors text-sm sm:text-base"
                                />
                            </div>

                            <div className="flex gap-3">
                                <select
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value)}
                                    className="flex-1 px-3 py-2.5 text-sm bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 sm:flex-none sm:px-4"
                                >
                                    <option value="all">All Types</option>
                                    <option value="sole_proprietorship">Sole Proprietorship</option>
                                    <option value="partnership">Partnership</option>
                                    <option value="llc">LLC</option>
                                    <option value="corporation">Corporation</option>
                                </select>

                                {activeTab === "pending" && selectedApps.length > 0 && (
                                    <ActionButton
                                        icon={CheckCircle}
                                        label={isMobile ? `${selectedApps.length}` : `Approve Selected (${selectedApps.length})`}
                                        variant="success"
                                        size="sm"
                                        onClick={handleBulkApprove}
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12 sm:py-16">
                            <div className="relative">
                                <RefreshCw className="text-orange-500 animate-spin" size={isMobile ? 24 : 32} />
                                <div className="absolute inset-0 border-2 border-orange-200 rounded-full border-t-orange-500 animate-ping"></div>
                            </div>
                            <p className="mt-4 text-base font-medium text-gray-600 sm:text-lg">Loading seller applications...</p>
                            <p className="mt-1 text-sm text-gray-500">Please wait while we fetch the latest information</p>
                        </div>
                    ) : (
                        <div className={isMobile ? "space-y-3 p-4" : "divide-y divide-gray-200"}>
                            {filteredApps.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center sm:py-16">
                                    <div className="p-4 mb-4 bg-orange-50 rounded-2xl">
                                        <FaStore className="text-orange-400" size={isMobile ? 32 : 48} />
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-900 sm:text-xl">
                                        No {activeTab} applications found
                                    </h3>
                                    <p className="max-w-md mt-2 text-sm text-gray-600">
                                        {activeTab === 'pending'
                                            ? 'All seller applications have been processed. New applications will appear here.'
                                            : activeTab === 'approved'
                                                ? 'No approved sellers yet. Start reviewing pending applications.'
                                                : activeTab === 'rejected'
                                                    ? 'No rejected applications at the moment.'
                                                    : activeTab === 'inactive'
                                                        ? 'No deactivated sellers found.'
                                                        : 'No removed sellers found.'}
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Table Header for Desktop */}
                                    {!isMobile && activeTab === 'pending' && (
                                        <div className="hidden p-6 bg-gray-50/50 md:block">
                                            <div className="flex items-center gap-4">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedApps.length === filteredApps.length && filteredApps.length > 0}
                                                    onChange={toggleSelectAll}
                                                    className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                                                />
                                                <span className="text-sm font-medium text-gray-700">
                                                    {selectedApps.length > 0
                                                        ? `${selectedApps.length} selected`
                                                        : `Total: ${filteredApps.length} applications`
                                                    }
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Mobile selection info */}
                                    {isMobile && selectedApps.length > 0 && (
                                        <div className="p-3 border border-orange-200 bg-orange-50 rounded-xl">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-orange-800">
                                                    {selectedApps.length} selected
                                                </span>
                                                <button
                                                    onClick={handleBulkApprove}
                                                    className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700"
                                                >
                                                    Approve All
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Application List */}
                                    {filteredApps.map((app) => (
                                        <AppComponent
                                            key={app._id}
                                            app={app}
                                            isSelected={selectedApps.includes(app._id)}
                                            onSelect={() => toggleAppSelection(app._id)}
                                            onExpand={() => toggleAppExpand(app._id)}
                                            isExpanded={expandedApp === app._id}
                                        />
                                    ))}
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                    <div className="relative w-full max-w-md p-6 bg-white shadow-xl rounded-2xl">
                        <h3 className="mb-4 text-xl font-bold">Reject Application</h3>
                        <p className="mb-4 text-gray-600">Please provide a reason for rejection:</p>
                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full p-3 mb-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            rows="4"
                            placeholder="Reason for rejection..."
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={handleReject}
                                disabled={!rejectionReason.trim()}
                                className="flex-1 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
                            >
                                Confirm Rejection
                            </button>
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setSelectedAppForAction(null);
                                    setRejectionReason("");
                                }}
                                className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


export default SellerReviews;