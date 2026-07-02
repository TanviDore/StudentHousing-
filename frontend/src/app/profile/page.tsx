'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { User, Mail, ShieldCheck, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

const ProfilePage = () => {
  const router = useRouter();
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    setName(user.name);
    setProfilePic(user.profilePic || '');
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await updateProfile(name, profilePic);
      setMessage('Profile updated successfully.');
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Error updating profile.');
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 bg-[#f1f3fe] text-[#1e2238]">
      <div className="flex items-center space-x-3 mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
        <User size={32} className="text-indigo-400" />
        <div>
          <h1 className="text-2xl font-bold">Edit Profile</h1>
          <p className="text-xs text-slate-500">Update your public details and photo reference</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-4"
      >
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}
        {message && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
            <CheckCircle size={16} />
            <span>{message}</span>
          </div>
        )}

        <div className="flex justify-center mb-6">
          <div className="relative">
            <img
              src={profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={name}
              className="w-24 h-24 rounded-full border-2 border-indigo-500/50 object-cover shadow-lg"
            />
          </div>
        </div>

        <div className="space-y-4 text-xs font-semibold text-slate-400">
          <div>
            <label className="block mb-1">Email Address (Read-only)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Mail size={16} />
              </div>
              <input
                type="email"
                disabled
                value={user.email}
                className="glass-input pl-10 pr-4 py-2 w-full text-slate-500 cursor-not-allowed bg-slate-900/40"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input px-3 py-2 w-full text-xs"
            />
          </div>

          <div>
            <label className="block mb-1">Profile Photo Link URL</label>
            <input
              type="text"
              value={profilePic}
              onChange={(e) => setProfilePic(e.target.value)}
              placeholder="https://..."
              className="glass-input px-3 py-2 w-full text-xs"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center uppercase font-bold tracking-wider text-[10px]">
              Role Focus: <span className="text-indigo-400 ml-1">{user.role}</span>
            </span>
            <span className="flex items-center text-emerald-400 font-bold uppercase">
              <ShieldCheck size={14} className="mr-0.5" />
              <span>{user.verified ? 'Verified Account' : 'Identity Verification Pending'}</span>
            </span>
          </div>
        </div>

        <button type="submit" disabled={loading} className="w-full glass-btn py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700">
          {loading ? 'Saving Changes...' : 'Save Profile details'}
        </button>
      </form>
    </div>
  );
};

export default ProfilePage;
