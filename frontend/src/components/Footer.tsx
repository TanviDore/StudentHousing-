'use client';

import React from 'react';
import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="glass-panel border-b-0 border-x-0 rounded-none bg-white text-slate-500 py-12 mt-auto border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4 text-left">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-rose-500 bg-clip-text text-transparent">
                UniNest
              </span>
              <span className="text-xs bg-indigo-500/20 text-indigo-600 border border-indigo-500/30 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                Hub
              </span>
            </Link>
            <p className="text-xs text-slate-500 leading-relaxed">
              Exclusively designed for students looking for verified apartments, hostels, PGs, and shared accommodations. No fake listings, verified safety ratings.
            </p>
          </div>

          {/* Quick links */}
          <div className="text-left">
            <h3 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Services</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/search" className="hover:text-indigo-600 transition">Search Accommodations</Link></li>
              <li><Link href="/roommates" className="hover:text-indigo-600 transition">Find Roommates</Link></li>
              <li><Link href="/community" className="hover:text-indigo-600 transition">Student Community Forum</Link></li>
              <li><Link href="/expenses" className="hover:text-indigo-600 transition">Expense Tracker</Link></li>
            </ul>
          </div>

          {/* Locations */}
          <div className="text-left">
            <h3 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Popular College Hubs</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/search?college=Delhi+University" className="hover:text-indigo-600 transition">Delhi University (DU)</Link></li>
              <li><Link href="/search?college=IIT+Bombay" className="hover:text-indigo-600 transition">IIT Bombay, Powai</Link></li>
              <li><Link href="/search?college=LPU" className="hover:text-indigo-600 transition">LPU, Jalandhar</Link></li>
            </ul>
          </div>

          {/* Legal / Social */}
          <div className="text-left">
            <h3 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Resources</h3>
            <ul className="space-y-2 text-xs font-medium">
              <li><a href="#" className="hover:text-indigo-600 transition">Terms & Conditions</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition">Support Helpline</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition">Owner Guidelines</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-100 text-center flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 space-y-4 md:space-y-0">
          <p>© {new Date().getFullYear()} UniNest Hub. Made with ❤️ for bachelor students.</p>
          <div className="flex space-x-4">
            <span className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-3 py-1 rounded font-bold uppercase tracking-wider">
              100% Student Verified
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
