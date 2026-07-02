'use client';

import React from 'react';
import Link from 'next/link';
import { useCompare } from '@/context/CompareContext';
import { X, ArrowRight, Layers } from 'lucide-react';

const CompareDrawer = () => {
  const { compareList, removeFromCompare, clearCompare, isDrawerOpen, setDrawerOpen } = useCompare();

  if (compareList.length === 0 || !isDrawerOpen) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full z-40 bg-white/95 text-slate-800 backdrop-blur-lg border-t border-slate-200 shadow-2xl p-4 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Title */}
        <div className="flex items-center space-x-2">
          <Layers className="text-indigo-600" size={20} />
          <div className="text-left">
            <h4 className="font-semibold text-sm">Compare Accommodations</h4>
            <p className="text-xs text-slate-500">{compareList.length} of 3 properties selected</p>
          </div>
        </div>

        {/* Selected List */}
        <div className="flex items-center space-x-4 overflow-x-auto py-1 max-w-full">
          {compareList.map((prop) => {
            const firstImg = prop.images.split(',')[0].trim();
            return (
              <div
                key={prop.id}
                className="flex items-center space-x-3 bg-slate-50 border border-slate-200 p-2 rounded-lg min-w-[200px] relative group text-left"
              >
                <img
                  src={firstImg}
                  alt={prop.name}
                  className="w-12 h-12 object-cover rounded-md border border-slate-200"
                />
                <div className="flex-grow min-w-0">
                  <h5 className="font-medium text-xs text-slate-700 truncate">{prop.name}</h5>
                  <p className="text-xs font-bold text-indigo-600">₹{prop.rent}/mo</p>
                </div>
                <button
                  onClick={() => removeFromCompare(prop.id)}
                  className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-755 transition"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-3">
          <button
            onClick={clearCompare}
            className="text-xs text-slate-500 hover:text-slate-800 transition font-medium"
          >
            Clear All
          </button>
          <Link
            href="/compare"
            onClick={() => setDrawerOpen(false)}
            className="glass-btn px-4 py-2 text-xs flex items-center space-x-1"
          >
            <span>Compare Now</span>
            <ArrowRight size={14} />
          </Link>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompareDrawer;
