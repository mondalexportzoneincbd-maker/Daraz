import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import apiService from "../services/apiService";
import {
  Eye,
  Download,
  X,
  CheckCircle,
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FileText,
  Image,
  Award,
  BookOpen,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Users,
  Briefcase,
  GraduationCap,
  Heart,
  Shield,
  Globe,
  Facebook,
  Linkedin,
  Home,
  Smartphone,
  Flag,
  CreditCard,
  Calendar as CalendarIcon,
  FileCheck,
  ExternalLink,
  ZoomIn
} from "lucide-react";

const STATUSES = ["pending", "reviewed", "shortlisted", "accepted", "rejected"];

const JobApplications = () => {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [stats, setStats] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const filters = {};
      if (statusFilter) filters.status = statusFilter;
      if (searchTerm) filters.search = searchTerm;
      
      const res = await apiService.jobApplications.getAll(filters);
      setApplications(res.applications || []);
      setStats(res.stats || null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load job applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [statusFilter, searchTerm]);

  const updateStatus = async (id, status) => {
    try {
      await apiService.jobApplications.updateStatus(id, { status });
      toast.success(`Application marked as ${status}`);
      loadApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update application status");
    }
  };

  const viewApplicationDetails = async (id) => {
    try {
      setLoading(true);
      const res = await apiService.jobApplications.getById(id);
      setSelectedApp(res.application);
      setShowDetailsModal(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load application details");
    } finally {
      setLoading(false);
    }
  };

  const downloadDocument = (filePath, fileName) => {
    if (!filePath) return;
    const link = document.createElement('a');
    link.href = `${apiService.defaults.baseURL}${filePath}`;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      reviewed: "bg-blue-100 text-blue-800",
      shortlisted: "bg-purple-100 text-purple-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800"
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: Clock,
      reviewed: Eye,
      shortlisted: TrendingUp,
      accepted: CheckCircle,
      rejected: AlertCircle
    };
    return icons[status] || Clock;
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentApplications = applications.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(applications.length / itemsPerPage);

  const InfoCard = ({ icon: Icon, label, value, link }) => (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
      <Icon className="w-5 h-5 text-gray-400 mt-0.5" />
      <div className="flex-1">
        <p className="text-xs font-medium text-gray-500 uppercase">{label}</p>
        {link ? (
          <a href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-blue-600 hover:underline">
            {value || "Not provided"} <ExternalLink size={12} />
          </a>
        ) : (
          <p className="text-sm font-medium text-gray-900">{value || "Not provided"}</p>
        )}
      </div>
    </div>
  );

  const Section = ({ title, icon: Icon, children }) => (
    <div className="mb-6">
      <div className="flex items-center gap-2 pb-2 mb-3 border-b border-gray-200">
        <Icon className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );

  const DocumentCard = ({ label, filePath, icon: Icon, onDownload }) => (
    <div className="flex items-center justify-between p-3 transition-colors border border-gray-200 rounded-lg hover:bg-gray-50">
      <div className="flex items-center gap-3">
        <Icon className="w-8 h-8 text-blue-500" />
        <div>
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-xs text-gray-500">{filePath ? "Uploaded" : "Not uploaded"}</p>
        </div>
      </div>
      {filePath && (
        <button
          onClick={() => onDownload(filePath, label)}
          className="flex items-center gap-1 px-3 py-1 text-sm text-blue-600 transition-colors border border-blue-600 rounded-lg hover:bg-blue-50"
        >
          <Download size={16} />
          Download
        </button>
      )}
    </div>
  );

  const EducationCard = ({ education }) => (
    <div className="p-3 border border-gray-200 rounded-lg">
      <h4 className="mb-2 font-semibold text-gray-800">
        {education.stage === 'secondary' ? 'Secondary Education (SSC)' : 'Higher Secondary Education (HSC)'}
      </h4>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <span className="text-gray-500">Institution:</span>
          <p className="font-medium">{education.institutionName || 'N/A'}</p>
        </div>
        <div>
          <span className="text-gray-500">Programme:</span>
          <p className="font-medium">{education.programmeName || 'N/A'}</p>
        </div>
        <div>
          <span className="text-gray-500">Qualification:</span>
          <p className="font-medium">{education.awardedQualification || 'N/A'}</p>
        </div>
        <div>
          <span className="text-gray-500">Year:</span>
          <p className="font-medium">{education.expectedGraduation ? new Date(education.expectedGraduation).getFullYear() : 'N/A'}</p>
        </div>
        <div>
          <span className="text-gray-500">Location:</span>
          <p className="font-medium">{education.city}, {education.country}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-5">
          <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Applications</p>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending || 0}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Reviewed</p>
                <p className="text-2xl font-bold text-blue-600">{stats.reviewed || 0}</p>
              </div>
              <Eye className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Accepted</p>
                <p className="text-2xl font-bold text-green-600">{stats.accepted || 0}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected || 0}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          </div>
        </div>
      )}

      {/* Header and Filters */}
      <div className="p-6 mb-6 bg-white rounded-lg shadow">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Job Applications</h1>
            <p className="text-sm text-gray-500">Review and manage all job applications</p>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Search by name, email, or position..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="overflow-hidden bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-4 font-semibold text-left text-gray-700">Applicant</th>
                <th className="px-6 py-4 font-semibold text-left text-gray-700">Email</th>
                <th className="px-6 py-4 font-semibold text-left text-gray-700">Position</th>
                <th className="px-6 py-4 font-semibold text-left text-gray-700">Status</th>
                <th className="px-6 py-4 font-semibold text-left text-gray-700">Submitted</th>
                <th className="px-6 py-4 font-semibold text-left text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="w-8 h-8 border-2 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                    </div>
                  </td>
                </tr>
              )}
              {!loading && currentApplications.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No applications found
                  </td>
                </tr>
              )}
              {currentApplications.map((app) => {
                const StatusIcon = getStatusIcon(app.status);
                return (
                  <tr key={app._id} className="transition-colors border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">
                      {[app.personalInfo?.givenName, app.personalInfo?.familyName].filter(Boolean).join(" ") || app.userId?.name || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{app.email || app.userId?.email}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-blue-800 bg-blue-100 rounded-full">
                        <Briefcase size={12} />
                        {app.positionTitle}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                        <StatusIcon size={12} />
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => viewApplicationDetails(app._id)}
                        className="flex items-center gap-1 px-3 py-1 text-blue-600 transition-colors border border-blue-600 rounded-lg hover:bg-blue-50"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-3 py-1 text-gray-600 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              <ChevronLeft size={16} />
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-3 py-1 text-gray-600 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Application Details Modal */}
      <AnimatePresence>
        {showDetailsModal && selectedApp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 backdrop-blur-sm"
            onClick={() => setShowDetailsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="min-h-screen px-4 py-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="max-w-4xl mx-auto overflow-hidden bg-white shadow-2xl rounded-2xl">
                {/* Modal Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between p-6 text-white bg-gradient-to-r from-blue-600 to-indigo-600">
                  <div>
                    <h2 className="text-2xl font-bold">Application Details</h2>
                    <p className="mt-1 text-sm text-blue-100">
                      ID: {selectedApp._id?.slice(-8) || 'N/A'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={selectedApp.status}
                      onChange={(e) => {
                        updateStatus(selectedApp._id, e.target.value);
                        setSelectedApp({ ...selectedApp, status: e.target.value });
                      }}
                      className="px-3 py-1 text-sm text-gray-800 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setShowDetailsModal(false)}
                      className="p-1 text-white transition-colors rounded-lg hover:bg-white/20"
                    >
                      <X size={24} />
                    </button>
                  </div>
                </div>

                {/* Modal Content */}
                <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                  {/* Status Banner */}
                  <div className={`mb-6 p-4 rounded-lg ${getStatusColor(selectedApp.status)}`}>
                    <div className="flex items-center gap-2">
                      {React.createElement(getStatusIcon(selectedApp.status), { size: 20 })}
                      <span className="font-semibold">Current Status: {selectedApp.status.toUpperCase()}</span>
                    </div>
                    {selectedApp.reviewedAt && (
                      <p className="mt-1 text-sm">Last reviewed: {new Date(selectedApp.reviewedAt).toLocaleString()}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Personal Information */}
                    <Section title="Personal Information" icon={User}>
                      <InfoCard icon={User} label="Full Name" value={`${selectedApp.personalInfo?.givenName || ''} ${selectedApp.personalInfo?.middleName || ''} ${selectedApp.personalInfo?.familyName || ''}`.trim()} />
                      <InfoCard icon={CalendarIcon} label="Date of Birth" value={selectedApp.personalInfo?.dateOfBirth ? new Date(selectedApp.personalInfo.dateOfBirth).toLocaleDateString() : null} />
                      <InfoCard icon={Heart} label="Gender" value={selectedApp.personalInfo?.gender} />
                      <InfoCard icon={Heart} label="Marital Status" value={selectedApp.personalInfo?.maritalStatus} />
                    </Section>

                    {/* Contact Information */}
                    <Section title="Contact Information" icon={Mail}>
                      <InfoCard icon={Mail} label="Email" value={selectedApp.email} link={`mailto:${selectedApp.email}`} />
                      <InfoCard icon={Phone} label="Mobile" value={selectedApp.contacts?.mobile} link={`tel:${selectedApp.contacts?.mobile}`} />
                      <InfoCard icon={Smartphone} label="Telephone" value={selectedApp.contacts?.telephone} link={`tel:${selectedApp.contacts?.telephone}`} />
                      <InfoCard icon={MapPin} label="Address" value={`${selectedApp.contacts?.streetAddress || ''} ${selectedApp.contacts?.houseNumber || ''}, ${selectedApp.contacts?.village || ''}, ${selectedApp.contacts?.city || ''}, ${selectedApp.contacts?.postalCode || ''}, ${selectedApp.contacts?.country || ''}`.trim()} />
                    </Section>

                    {/* Citizenship Information */}
                    <Section title="Citizenship Information" icon={Globe}>
                      <InfoCard icon={Flag} label="Citizenship" value={selectedApp.personalInfo?.citizenship} />
                      <InfoCard icon={Flag} label="Dual Citizenship" value={selectedApp.personalInfo?.doubleCitizenship} />
                      <InfoCard icon={Home} label="Country of Residence" value={selectedApp.personalInfo?.countryOfResidence} />
                      <InfoCard icon={MapPin} label="Place of Birth" value={`${selectedApp.personalInfo?.placeOfBirth || ''}, ${selectedApp.personalInfo?.countryOfBirth || ''}`.trim()} />
                    </Section>

                    {/* Government ID */}
                    <Section title="Government Identification" icon={Shield}>
                      <InfoCard icon={CreditCard} label="ID Type" value={selectedApp.personalInfo?.govtIdType} />
                      <InfoCard icon={CreditCard} label="ID Number" value={selectedApp.personalInfo?.govtIdNumber} />
                      <InfoCard icon={CalendarIcon} label="Issue Date" value={selectedApp.personalInfo?.govtIdIssueDate} />
                      <InfoCard icon={CalendarIcon} label="Expiry Date" value={selectedApp.personalInfo?.govtIdExpiryDate} />
                      <InfoCard icon={Flag} label="Country of Issue" value={selectedApp.personalInfo?.govtIdCountryOfIssue} />
                    </Section>

                    {/* Emergency Contact */}
                    <Section title="Emergency Contact" icon={AlertCircle}>
                      <InfoCard icon={User} label="Contact Name" value={selectedApp.emergencyContact?.name} />
                      <InfoCard icon={Heart} label="Relationship" value={selectedApp.emergencyContact?.relation} />
                      <InfoCard icon={Phone} label="Phone" value={selectedApp.emergencyContact?.phone} link={`tel:${selectedApp.emergencyContact?.phone}`} />
                      <InfoCard icon={Mail} label="Email" value={selectedApp.emergencyContact?.email} link={`mailto:${selectedApp.emergencyContact?.email}`} />
                    </Section>

                    {/* Social Media */}
                    <Section title="Social Media" icon={Facebook}>
                      <InfoCard icon={Facebook} label="Facebook" value={selectedApp.personalInfo?.facebook} link={selectedApp.personalInfo?.facebook} />
                      <InfoCard icon={Linkedin} label="LinkedIn" value={selectedApp.personalInfo?.linkedin} link={selectedApp.personalInfo?.linkedin} />
                      <InfoCard icon={Globe} label="Portfolio" value={selectedApp.personalInfo?.portfolioUrl} link={selectedApp.personalInfo?.portfolioUrl} />
                    </Section>
                  </div>

                  {/* Education Section */}
                  <Section title="Education Background" icon={GraduationCap}>
                    <div className="space-y-4">
                      {selectedApp.education?.map((edu, index) => (
                        <EducationCard key={index} education={edu} />
                      ))}
                    </div>
                  </Section>

                  {/* Motivation Section */}
                  <Section title="Motivation & Cover Letter" icon={FileText}>
                    <div className="p-4 rounded-lg bg-gray-50">
                      <p className="text-gray-800 whitespace-pre-wrap">{selectedApp.motivation || "No motivation provided"}</p>
                    </div>
                  </Section>

                  {/* Documents Section */}
                  <Section title="Submitted Documents" icon={FileCheck}>
                    <div className="grid grid-cols-1 gap-3">
                      <DocumentCard
                        label="Formal Photo"
                        filePath={selectedApp.personalInfo?.formalPhoto}
                        icon={Image}
                        onDownload={downloadDocument}
                      />
                      <DocumentCard
                        label="SSC & HSC Certificate"
                        filePath={selectedApp.documents?.certificate}
                        icon={Award}
                        onDownload={downloadDocument}
                      />
                      <DocumentCard
                        label="Government ID"
                        filePath={selectedApp.documents?.idDocument}
                        icon={Shield}
                        onDownload={downloadDocument}
                      />
                      <DocumentCard
                        label="CV/Resume"
                        filePath={selectedApp.documents?.cv}
                        icon={FileText}
                        onDownload={downloadDocument}
                      />
                    </div>
                  </Section>

                  {/* Admin Notes */}
                  <Section title="Admin Notes" icon={FileText}>
                    <textarea
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      placeholder="Add notes about this application..."
                      value={selectedApp.notes || ""}
                      onChange={async (e) => {
                        const newNotes = e.target.value;
                        setSelectedApp({ ...selectedApp, notes: newNotes });
                        await apiService.jobApplications.updateStatus(selectedApp._id, { notes: newNotes });
                      }}
                    />
                  </Section>

                  {/* Application Timeline */}
                  <Section title="Application Timeline" icon={Clock}>
                    <div className="space-y-3">
                      <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                        <span className="text-sm text-gray-600">Submitted:</span>
                        <span className="text-sm font-medium">{new Date(selectedApp.createdAt).toLocaleString()}</span>
                      </div>
                      {selectedApp.reviewedAt && (
                        <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                          <span className="text-sm text-gray-600">Last Reviewed:</span>
                          <span className="text-sm font-medium">{new Date(selectedApp.reviewedAt).toLocaleString()}</span>
                        </div>
                      )}
                      {selectedApp.updatedAt && (
                        <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                          <span className="text-sm text-gray-600">Last Updated:</span>
                          <span className="text-sm font-medium">{new Date(selectedApp.updatedAt).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </Section>
                </div>

                {/* Modal Footer */}
                <div className="sticky bottom-0 flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="px-4 py-2 text-gray-600 transition-colors border border-gray-300 rounded-lg hover:bg-gray-100"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = `${apiService.defaults.baseURL}/api/user/apply/admin/applications/${selectedApp._id}/export`;
                      link.target = '_blank';
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Download size={16} />
                    Export as PDF
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default JobApplications;