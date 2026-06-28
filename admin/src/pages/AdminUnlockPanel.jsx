import React, { useEffect, useState, useCallback } from 'react';
import axios from '../utils/axiosConfig';
import { toast } from 'react-toastify';
import { BACKEND_URL } from '../constants/appConstants';

const AdminUnlockPanel = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [actionLoading, setActionLoading] = useState(null);
  const [stats, setStats] = useState({ total: 0, locked: 0, unlocked: 0 });

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${BACKEND_URL}/api/admin/all-users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const usersData = res.data.users || [];
      setUsers(usersData);
      
      // Calculate statistics
      const lockedCount = usersData.filter(u => u.isLocked).length;
      setStats({
        total: usersData.length,
        locked: lockedCount,
        unlocked: usersData.length - lockedCount
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch users');
      setError('Failed to fetch users. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter and sort users based on search and sort configuration
  useEffect(() => {
    let result = users;
    
    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(user => 
        user.name.toLowerCase().includes(term) || 
        user.email.toLowerCase().includes(term)
      );
    }
    
    // Apply sorting
    if (sortConfig.key) {
      result = [...result].sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    
    setFilteredUsers(result);
  }, [users, searchTerm, sortConfig]);

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const handleUnlock = async (userId) => {
    try {
      setActionLoading(userId);
      await axios.put(
        `${BACKEND_URL}/api/admin/unlock-user/${userId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      toast.success('User unlocked successfully');
      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error('Failed to unlock user');
    } finally {
      setActionLoading(null);
    }
  };

  const handleBulkUnlock = async () => {
    if (selectedUsers.length === 0) {
      toast.info('Please select at least one user to unlock');
      return;
    }

    try {
      setLoading(true);
      await Promise.all(
        selectedUsers.map(userId => 
          axios.put(
            `${BACKEND_URL}/api/admin/unlock-user/${userId}`,
            {},
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          )
        )
      );
      toast.success(`${selectedUsers.length} user(s) unlocked successfully`);
      setSelectedUsers([]);
      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error('Failed to unlock some users');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const lockedUserIds = filteredUsers
        .filter(user => user.isLocked)
        .map(user => user._id);
      setSelectedUsers(lockedUserIds);
    } else {
      setSelectedUsers([]);
    }
  };

  const handleSelectUser = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return '↕️';
    return sortConfig.direction === 'ascending' ? '↑' : '↓';
  };

  const lockedUsers = filteredUsers.filter((u) => u.isLocked);

  return (
    <div className="min-h-screen px-4 py-8 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-6xl p-5 mx-auto bg-white border border-gray-100 shadow-xl sm:p-8 rounded-3xl">
        <div className="flex flex-col justify-between mb-8 gap-y-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">
              🔓 User Account Management
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Manage and unlock locked user accounts
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={fetchUsers}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-500 rounded-lg hover:bg-indigo-600 disabled:opacity-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
            
            {selectedUsers.length > 0 && (
              <button
                onClick={handleBulkUnlock}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-500 rounded-lg hover:bg-green-600 disabled:opacity-50"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
                Unlock Selected ({selectedUsers.length})
              </button>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-3">
          <div className="p-4 border border-blue-100 bg-blue-50 rounded-xl">
            <div className="text-sm font-medium text-blue-700">Total Users</div>
            <div className="text-2xl font-bold text-blue-900">{stats.total}</div>
          </div>
          <div className="p-4 border border-red-100 bg-red-50 rounded-xl">
            <div className="text-sm font-medium text-red-700">Locked Accounts</div>
            <div className="text-2xl font-bold text-red-900">{stats.locked}</div>
          </div>
          <div className="p-4 border border-green-100 bg-green-50 rounded-xl">
            <div className="text-sm font-medium text-green-700">Unlocked Accounts</div>
            <div className="text-2xl font-bold text-green-900">{stats.unlocked}</div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col mb-6 gap-y-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-5 h-5 text-gray-400 left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Filter:</span>
            <button 
              className={`px-3 py-1 rounded-full ${lockedUsers.length === filteredUsers.length ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-gray-100'}`}
              onClick={() => setFilteredUsers(users.filter(u => u.isLocked))}
            >
              Locked Only
            </button>
            <button 
              className={`px-3 py-1 rounded-full ${lockedUsers.length === 0 ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-gray-100'}`}
              onClick={() => setFilteredUsers(users)}
            >
              All Users
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-12 h-12 border-4 border-gray-200 rounded-full border-t-indigo-500 animate-spin"></div>
            <p className="mt-4 text-gray-500">Loading users...</p>
          </div>
        ) : error ? (
          <div className="p-4 mb-4 text-red-700 bg-red-100 border border-red-400 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Error: {error}
              </div>
              <button
                onClick={fetchUsers}
                className="px-3 py-1 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600"
              >
                Retry
              </button>
            </div>
          </div>
        ) : lockedUsers.length === 0 ? (
          <div className="py-12 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-700">No locked users found</h3>
            <p className="mt-2 text-gray-500">All user accounts are currently accessible.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto border border-gray-200 shadow-sm rounded-xl">
              <table className="w-full text-sm sm:text-base">
                <thead>
                  <tr className="text-left text-gray-700 bg-gray-50">
                    <th className="w-12 p-4">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={selectedUsers.length > 0 && selectedUsers.length === lockedUsers.length}
                        className="text-indigo-600 rounded focus:ring-indigo-500"
                      />
                    </th>
                    <th 
                      className="p-4 cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('name')}
                    >
                      <div className="flex items-center">
                        👤 Name {getSortIndicator('name')}
                      </div>
                    </th>
                    <th 
                      className="p-4 cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('email')}
                    >
                      <div className="flex items-center">
                        📧 Email {getSortIndicator('email')}
                      </div>
                    </th>
                    <th className="p-4">Locked Since</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {lockedUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="transition-colors border-t border-gray-100 hover:bg-indigo-50/50"
                    >
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user._id)}
                          onChange={() => handleSelectUser(user._id)}
                          className="text-indigo-600 rounded focus:ring-indigo-500"
                        />
                      </td>
                      <td className="p-4 font-medium text-gray-800">{user.name}</td>
                      <td className="p-4 text-gray-600 break-words">{user.email}</td>
                      <td className="p-4 text-gray-500">
                        {user.lockedAt ? new Date(user.lockedAt).toLocaleDateString() : 'Unknown'}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center">
                          <button
                            onClick={() => handleUnlock(user._id)}
                            disabled={actionLoading === user._id}
                            className="flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white transition bg-indigo-500 rounded-lg shadow sm:text-sm hover:bg-indigo-600 disabled:opacity-50"
                          >
                            {actionLoading === user._id ? (
                              <>
                                <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Unlocking...
                              </>
                            ) : (
                              <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                                </svg>
                                Unlock
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
              <div>
                Showing {lockedUsers.length} locked user(s)
              </div>
              <div className="flex items-center gap-2">
                <span>Rows per page:</span>
                <select className="px-2 py-1 border border-gray-300 rounded">
                  <option>10</option>
                  <option>25</option>
                  <option>50</option>
                </select>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="flex flex-col gap-4 mt-6 md:hidden">
              {lockedUsers.map((user) => (
                <div key={user._id} className="p-4 bg-white border border-gray-200 rounded-lg shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user._id)}
                        onChange={() => handleSelectUser(user._id)}
                        className="text-indigo-600 rounded focus:ring-indigo-500"
                      />
                      <div>
                        <h3 className="font-medium text-gray-900">{user.name}</h3>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          Locked since: {user.lockedAt ? new Date(user.lockedAt).toLocaleDateString() : 'Unknown'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleUnlock(user._id)}
                      disabled={actionLoading === user._id}
                      className="px-3 py-1 text-xs font-semibold text-white transition bg-indigo-500 rounded-lg hover:bg-indigo-600 disabled:opacity-50"
                    >
                      {actionLoading === user._id ? '...' : 'Unlock'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminUnlockPanel;