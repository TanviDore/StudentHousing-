'use client';

import React, { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { LayoutDashboard, Check, Trash2, ShieldAlert, Users, Layers, AlertCircle, CheckCircle } from 'lucide-react';

interface AdminSummary {
  studentsCount: number;
  ownersCount: number;
  totalProperties: number;
  verifiedProperties: number;
  unverifiedProperties: number;
  totalBookings: number;
  complaintsCount: number;
}

interface UnverifiedProperty {
  id: string;
  name: string;
  rent: number;
  nearbyCollege: string;
  city: string;
  owner: { name: string; email: string };
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  verified: boolean;
  createdAt: string;
}

const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b'];

const AdminDashboardPage = () => {
  const { user } = useAuth();
  
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [cityStats, setCityStats] = useState<any[]>([]);
  const [unverifiedProps, setUnverifiedProps] = useState<UnverifiedProperty[]>([]);
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = () => {
    setLoading(true);
    
    // Fetch statistics
    apiRequest('/analytics/admin')
      .then((data) => {
        setSummary(data.summary);
        setCityStats(data.cityStats);
      })
      .catch((err) => console.error(err));

    // Fetch unverified properties queue
    apiRequest('/analytics/admin/unverified-properties')
      .then((data) => {
        setUnverifiedProps(data);
      })
      .catch((err) => console.error(err));

    // Fetch users list
    apiRequest('/analytics/admin/users')
      .then((data) => {
        setUsersList(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleApproveProperty = async (propId: string) => {
    try {
      await apiRequest(`/analytics/admin/approve-property/${propId}`, 'PUT');
      setMessage('Property approved and listed on Hub.');
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectProperty = async (propId: string) => {
    try {
      await apiRequest(`/analytics/admin/reject-property/${propId}`, 'DELETE');
      setMessage('Flagged property listing rejected.');
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleUserVerify = async (userId: string) => {
    try {
      await apiRequest(`/analytics/admin/users/${userId}/verify`, 'PUT');
      setMessage('User verification status toggled.');
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-[#f1f3fe] text-[#1e2238]">
      <div className="flex items-center space-x-3 mb-8">
        <LayoutDashboard size={32} className="text-indigo-400" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Verify property listings, moderate user accounts, and analyze city distribution</p>
        </div>
      </div>

      {message && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold p-3 rounded-lg flex items-center space-x-2 mb-8">
          <CheckCircle size={16} />
          <span>{message}</span>
        </div>
      )}

      {/* SYSTEM STATS GRID */}
      {!loading && summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 text-center text-xs">
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <p className="text-slate-500 font-bold uppercase tracking-wider">Students Enrolled</p>
            <p className="text-2xl font-extrabold text-white mt-1">{summary.studentsCount}</p>
          </div>
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <p className="text-slate-500 font-bold uppercase tracking-wider">Owners Registered</p>
            <p className="text-2xl font-extrabold text-indigo-400 mt-1">{summary.ownersCount}</p>
          </div>
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <p className="text-slate-500 font-bold uppercase tracking-wider">Flagged Listings</p>
            <p className="text-2xl font-extrabold text-rose-400 mt-1">{summary.unverifiedProperties}</p>
          </div>
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <p className="text-slate-500 font-bold uppercase tracking-wider">Active Bookings</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">{summary.totalBookings}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        {/* PROPERTIES VERIFICATION QUEUE - 8 columns */}
        <div className="lg:col-span-8 glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl flex flex-col justify-between">
          <h3 className="font-bold text-sm uppercase tracking-wider mb-4 flex items-center space-x-1.5 text-rose-400">
            <ShieldAlert size={16} />
            <span>Fraud Shield Verification Queue</span>
          </h3>

          <div className="overflow-x-auto min-h-[220px]">
            {unverifiedProps.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-10 text-center">No listings flagged in the verification queue.</p>
            ) : (
              <table className="w-full text-left text-xs text-slate-500 border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-bold uppercase text-slate-400">
                    <th className="py-3">Property Name</th>
                    <th>City/College</th>
                    <th>Rent</th>
                    <th>Owner</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {unverifiedProps.map((prop) => (
                    <tr key={prop.id} className="hover:bg-slate-900/10 transition">
                      <td className="py-3 font-bold text-slate-900 dark:text-white">{prop.name}</td>
                      <td>{prop.city} • {prop.nearbyCollege}</td>
                      <td className="font-semibold text-rose-400">₹{prop.rent}</td>
                      <td>{prop.owner.name}</td>
                      <td className="text-right space-x-2">
                        <button
                          onClick={() => handleApproveProperty(prop.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] px-2 py-1 rounded font-bold transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectProperty(prop.id)}
                          className="bg-rose-600 hover:bg-rose-700 text-white text-[10px] px-2 py-1 rounded font-bold transition"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* CITY DISTRIBUTION CHART - 4 columns */}
        <div className="lg:col-span-4 glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl flex flex-col justify-between">
          <h3 className="font-bold text-sm uppercase tracking-wider mb-4 flex items-center space-x-1.5">
            <Layers size={16} className="text-indigo-400" />
            <span>Properties by City</span>
          </h3>
          {cityStats.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-xs text-slate-500 italic">No listings recorded.</div>
          ) : (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cityStats}
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {cityStats.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex flex-wrap gap-2 justify-center text-[10px] font-bold text-slate-400 mt-2">
            {cityStats.map((entry: any, index: number) => (
              <div key={index} className="flex items-center space-x-1">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span>{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* USER ACCOUNTS MODERATION PANEL */}
      <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl">
        <h3 className="font-bold text-sm uppercase tracking-wider mb-4 flex items-center space-x-1.5">
          <Users size={16} className="text-indigo-400" />
          <span>User Accounts Moderation</span>
        </h3>
        <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
          <table className="w-full text-left text-xs text-slate-500 border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-bold uppercase text-slate-400">
                <th className="py-3">User Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Created Date</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {usersList.map((usr) => (
                <tr key={usr.id} className="hover:bg-slate-900/10 transition">
                  <td className="py-3 font-bold text-slate-900 dark:text-white">{usr.name}</td>
                  <td>{usr.email}</td>
                  <td>
                    <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[9px] font-bold uppercase border border-slate-700">
                      {usr.role}
                    </span>
                  </td>
                  <td>{new Date(usr.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      usr.verified 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {usr.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => handleToggleUserVerify(usr.id)}
                      className={`text-[10px] px-2.5 py-1 rounded font-bold transition border ${
                        usr.verified
                          ? 'border-rose-500/25 bg-rose-500/5 text-rose-400 hover:bg-rose-500/10'
                          : 'border-emerald-500/25 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/10'
                      }`}
                    >
                      {usr.verified ? 'Revoke Verify' : 'Grant Verify'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
