'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useSocket } from '@/context/SocketContext';
import { Bell, Sun, Moon, LogOut, User, Layers, ShieldCheck, Home, Search, Heart, UserPlus, Users, DollarSign, AlertCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, clearNotifications } = useSocket();
  const [showNotif, setShowNotif] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 glass-panel border-t-0 border-x-0 rounded-none bg-white/80 dark:bg-slate-950/80 text-slate-800 dark:text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-rose-500 dark:from-indigo-400 dark:to-rose-400 bg-clip-text text-transparent">
                UniNest
              </span>
              <span className="text-xs bg-indigo-500/20 text-indigo-600 dark:bg-indigo-500/30 dark:text-indigo-300 border border-indigo-500/30 dark:border-indigo-500/40 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                Hub
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition font-medium text-sm">
              <Home size={16} />
              <span>Home</span>
            </Link>
            <Link href="/search" className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition font-medium text-sm">
              <Search size={16} />
              <span>Search</span>
            </Link>

            {user && user.role === 'STUDENT' && (
              <>
                <Link href="/roommates" className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition font-medium text-sm">
                  <Users size={16} />
                  <span>Roommates</span>
                </Link>
                <Link href="/community" className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition font-medium text-sm">
                  <Layers size={16} />
                  <span>Community</span>
                </Link>
                <Link href="/expenses" className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition font-medium text-sm">
                  <DollarSign size={16} />
                  <span>Expenses</span>
                </Link>
              </>
            )}

            {user && (
              <Link href="/complaints" className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition font-medium text-sm">
                <AlertCircle size={16} />
                <span>Complaints</span>
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-4">

            {user ? (
              <>
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowNotif(!showNotif);
                      setShowDropdown(false);
                    }}
                    className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full relative"
                  >
                    <Bell size={20} />
                    {notifications.length > 0 && (
                      <span className="absolute top-1.5 right-1.5 bg-rose-500 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center font-bold">
                        {notifications.length}
                      </span>
                    )}
                  </button>

                  {showNotif && (
                    <div className="absolute right-0 mt-2 w-80 glass-panel bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-lg shadow-2xl p-4 z-50">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                        <span className="font-semibold text-sm">Notifications</span>
                        {notifications.length > 0 && (
                          <button
                            onClick={clearNotifications}
                            className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-medium"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                      <div className="mt-2 max-h-60 overflow-y-auto space-y-2">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">No new notifications</p>
                        ) : (
                          notifications.map((notif, index) => (
                            <div key={index} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition text-left">
                              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">{notif.title}</p>
                              <p className="text-[11px] text-slate-600 dark:text-slate-300">{notif.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowDropdown(!showDropdown);
                      setShowNotif(false);
                    }}
                    className="flex items-center space-x-2 focus:outline-none p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <img
                      src={user.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                      alt={user.name}
                      className="w-8 h-8 rounded-full border border-indigo-500/50 object-cover"
                    />
                  </button>

                  {showDropdown && (
                    <div className="absolute right-0 mt-2 w-56 glass-panel bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-lg shadow-2xl p-2 z-50">
                      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 mb-1 text-left">
                        <p className="text-xs font-semibold text-slate-400">Signed in as</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
                        <span className="inline-block mt-1 text-[10px] bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-full font-bold uppercase">
                          {user.role}
                        </span>
                      </div>

                      <Link
                        href={`/dashboard/${user.role.toLowerCase()}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center space-x-2 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition text-left"
                      >
                        <Layers size={16} />
                        <span>My Dashboard</span>
                      </Link>

                      <Link
                        href="/profile"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center space-x-2 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition text-left"
                      >
                        <User size={16} />
                        <span>Edit Profile</span>
                      </Link>

                      <button
                        onClick={() => {
                          logout();
                          setShowDropdown(false);
                        }}
                        className="w-full text-left flex items-center space-x-2 px-3 py-2 text-sm text-rose-500 hover:bg-rose-500/10 rounded transition"
                      >
                        <LogOut size={16} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="text-sm text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white font-medium transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="glass-btn px-4 py-1.5 text-xs tracking-wide"
                >
                  Join Hub
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
