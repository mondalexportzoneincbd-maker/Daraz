import React, { useEffect, useState, useMemo } from 'react';
import axios from '../utils/axiosConfig';
import { BACKEND_URL } from '../constants/appConstants';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { format, isWithinInterval, addDays, differenceInDays, parseISO, isToday } from 'date-fns';
import {
  Cake,
  Calendar,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Clock,
  Mail,
  User,
  Heart,
  Star,
  Gift,
  Sparkles
} from 'lucide-react';

const BirthdayList = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [timeframe, setTimeframe] = useState('week');
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [expandedUser, setExpandedUser] = useState(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${BACKEND_URL}/api/admin/all-users`);
      setUsers(res.data.users || []);
    } catch (err) {
      toast.error('Failed to fetch users');
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const upcomingBirthdays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return users
      .filter(user => {
        if (!user.dateOfBirth) return false;
        
        const dob = parseISO(user.dateOfBirth);
        const thisYearBirthday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
        
        let endDate;
        if (timeframe === 'week') {
          endDate = addDays(today, 7);
        } else if (timeframe === 'month') {
          endDate = addDays(today, 30);
        } else {
          endDate = new Date(today.getFullYear(), 11, 31);
        }
        
        return isWithinInterval(thisYearBirthday, { start: today, end: endDate });
      })
      .map(user => {
        const dob = parseISO(user.dateOfBirth);
        const thisYearBirthday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
        const daysUntil = differenceInDays(thisYearBirthday, today);
        
        return {
          ...user,
          formattedBirthday: format(thisYearBirthday, 'MMMM d'),
          daysUntil,
          isToday: isToday(thisYearBirthday),
          age: today.getFullYear() - dob.getFullYear()
        };
      })
      .sort((a, b) => {
        const aDob = parseISO(a.dateOfBirth);
        const bDob = parseISO(b.dateOfBirth);
        const aThisYear = new Date(today.getFullYear(), aDob.getMonth(), aDob.getDate());
        const bThisYear = new Date(today.getFullYear(), bDob.getMonth(), bDob.getDate());
        return aThisYear - bThisYear;
      })
      .filter(user => 
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
  }, [users, timeframe, searchTerm]);

  const refreshData = () => {
    fetchUsers();
    toast.info('Birthday list refreshed');
  };

  const getTimeframeLabel = () => {
    switch(timeframe) {
      case 'week': return 'Next 7 Days';
      case 'month': return 'Next 30 Days';
      case 'all': return 'All Upcoming';
      default: return 'Upcoming';
    }
  };

  const getDaysUntilText = (days) => {
    if (days === 0) return 'Today! 🎉';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
  };

  const StatCard = ({ icon: Icon, label, value, color, gradient }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const BirthdayCard = ({ user }) => {
    const isExpanded = expandedUser === user._id;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all ${
          user.isToday ? 'border-pink-300 ring-2 ring-pink-100' : 'border-gray-200'
        }`}
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${
                  user.isToday ? 'from-pink-500 to-rose-500' : 'from-blue-500 to-purple-500'
                } flex items-center justify-center shadow-md`}>
                  <span className="text-lg font-semibold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{user.name}</h3>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3 mb-3">
                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                  <Calendar size={14} className="text-pink-500" />
                  <span>{user.formattedBirthday}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                  <Cake size={14} className="text-purple-500" />
                  <span>Turns {user.age}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${
                  user.isToday 
                    ? 'bg-pink-100 text-pink-800' 
                    : user.daysUntil <= 3 
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-blue-100 text-blue-800'
                }`}>
                  {user.isToday ? <Star size={14} /> : <Clock size={14} />}
                  {getDaysUntilText(user.daysUntil)}
                </span>
                {user.isToday && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    <Gift size={14} />
                    Send Wishes!
                  </span>
                )}
              </div>
            </div>
            
            <button
              onClick={() => setExpandedUser(isExpanded ? null : user._id)}
              className="p-1.5 text-gray-400 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
          
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="pt-4 mt-4 border-t border-gray-100"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">User ID</p>
                    <p className="font-mono text-xs text-gray-700 break-all">{user._id}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">Phone</p>
                    <p className="text-sm text-gray-700">{user.phone || 'N/A'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">Member Since</p>
                    <p className="text-sm text-gray-700">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">Status</p>
                    <p className="text-sm text-gray-700">{user.isBanned ? 'Banned' : 'Active'}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  const BirthdayTableRow = ({ user }) => (
    <tr className="transition-colors border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${
            user.isToday ? 'from-pink-500 to-rose-500' : 'from-blue-500 to-purple-500'
          } flex items-center justify-center shadow-sm`}>
            <span className="text-sm font-semibold text-white">
              {user.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-pink-500" />
          <span className="text-sm text-gray-700">{user.formattedBirthday}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Cake size={14} className="text-purple-500" />
          <span className="text-sm text-gray-700">Turns {user.age}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
          user.isToday 
            ? 'bg-pink-100 text-pink-800' 
            : user.daysUntil <= 3 
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-blue-100 text-blue-800'
        }`}>
          {user.isToday ? <Star size={12} /> : <Clock size={12} />}
          {getDaysUntilText(user.daysUntil)}
        </span>
      </td>
      <td className="px-4 py-3">
        {user.isToday && (
          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-pink-600 rounded-lg hover:bg-pink-700 transition-colors">
            <Gift size={14} />
            Send Wishes
          </button>
        )}
      </td>
    </tr>
  );

  const stats = {
    total: upcomingBirthdays.length,
    today: upcomingBirthdays.filter(b => b.isToday).length,
    thisWeek: upcomingBirthdays.filter(b => b.daysUntil <= 7 && !b.isToday).length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <Cake className="text-pink-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Birthday Celebrations</h1>
            </div>
            <p className="text-gray-600">Celebrate your team members' special days</p>
          </div>
          <button
            onClick={refreshData}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white transition-all bg-pink-600 shadow-md rounded-xl hover:bg-pink-700"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-3">
          <StatCard icon={Cake} label="Total Birthdays" value={stats.total} color="bg-pink-600" gradient="from-pink-50 to-rose-50" />
          <StatCard icon={Star} label="Today" value={stats.today} color="bg-purple-600" gradient="from-purple-50 to-pink-50" />
          <StatCard icon={Calendar} label="This Week" value={stats.thisWeek} color="bg-blue-600" gradient="from-blue-50 to-cyan-50" />
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Timeframe</label>
              <div className="flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
                {[
                  { id: 'week', label: 'Next 7 Days', icon: Clock },
                  { id: 'month', label: 'Next 30 Days', icon: Calendar },
                  { id: 'all', label: 'All Upcoming', icon: Sparkles }
                ].map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setTimeframe(option.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      timeframe === option.id
                        ? 'bg-white text-pink-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <option.icon size={16} />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Search</label>
              <div className="relative">
                <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <RefreshCw className="text-pink-500 animate-spin" size={40} />
            <p className="mt-4 text-gray-500">Loading birthday data...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <div className="p-4 bg-red-100 rounded-full">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="mt-4 text-gray-700">Error: {error}</p>
            <button
              onClick={fetchUsers}
              className="px-4 py-2 mt-4 text-sm font-medium text-white bg-pink-600 rounded-lg hover:bg-pink-700"
            >
              Retry
            </button>
          </div>
        ) : upcomingBirthdays.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <Cake size={48} className="mb-3 text-gray-300" />
            <p className="text-gray-500">No birthdays found</p>
            <p className="mt-1 text-sm text-gray-400">
              {searchTerm 
                ? "Try adjusting your search to find what you're looking for." 
                : `No birthdays in the ${getTimeframeLabel().toLowerCase()}.`}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile View - Cards */}
            {isMobile ? (
              <div className="space-y-3">
                {upcomingBirthdays.map((user) => (
                  <BirthdayCard key={user._id} user={user} />
                ))}
              </div>
            ) : (
              /* Desktop View - Table */
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Person</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Birthday</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Age</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Countdown</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {upcomingBirthdays.map((user) => (
                        <BirthdayTableRow key={user._id} user={user} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BirthdayList;