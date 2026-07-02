'use client';

import React from 'react';
import { useCompare } from '@/context/CompareContext';
import Link from 'next/link';
import { Layers, Star, Trash2, Check, X, ShieldAlert } from 'lucide-react';

const ComparePropertiesPage = () => {
  const { compareList, removeFromCompare, clearCompare } = useCompare();

  if (compareList.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-500">
          <Layers size={28} />
        </div>
        <h2 className="text-xl font-bold">No properties selected for comparison</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          Search for student-friendly rooms on our maps dashboard and check the "Compare" checkbox on multiple cards.
        </p>
        <Link href="/search" className="glass-btn px-6 py-2 text-xs inline-block font-semibold">
          Find Properties to Compare
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-slate-50 dark:bg-gray-950">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-2">
          <Layers className="text-indigo-400" size={32} />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Compare Student Accommodations</h1>
            <p className="text-xs text-slate-500 font-medium">Analyzing rent, deposits, safety parameters, and amenities head-to-head</p>
          </div>
        </div>
        <button
          onClick={clearCompare}
          className="text-xs text-rose-400 hover:text-rose-300 font-bold border border-rose-500/25 px-3 py-1.5 rounded bg-rose-500/5 transition"
        >
          Clear Selection
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl glass-panel">
        <table className="w-full border-collapse text-left text-xs text-slate-500">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/20">
              <th className="p-4 font-bold text-slate-400 uppercase tracking-wider min-w-[150px]">Parameters</th>
              {compareList.map((p) => (
                <th key={p.id} className="p-4 min-w-[220px] align-top border-l border-slate-800">
                  <div className="space-y-3 relative group">
                    <img
                      src={p.images.split(',')[0].trim()}
                      alt={p.name}
                      className="w-full h-32 object-cover rounded-lg border border-slate-700"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{p.name}</h4>
                      <p className="text-[10px] text-indigo-400 font-semibold mt-1">{p.nearbyCollege}</p>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <Link
                        href={`/properties/${p.id}`}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] px-3 py-1 rounded font-bold transition"
                      >
                        View Room
                      </Link>
                      <button
                        onClick={() => removeFromCompare(p.id)}
                        className="text-rose-400 hover:text-rose-300 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {/* Rent */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Monthly Rent</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800 font-extrabold text-sm text-indigo-400 bg-indigo-500/5">
                  ₹{p.rent}
                </td>
              ))}
            </tr>
            {/* Deposit */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Deposit Amount</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white">
                  ₹{p.deposit}
                </td>
              ))}
            </tr>
            {/* Sharing Type */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Room Sharing</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800 font-bold text-slate-300 uppercase">
                  {p.roomType} / {p.sharingType}
                </td>
              ))}
            </tr>
            {/* Safety Score */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Safety Index</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800 font-bold text-emerald-400 flex items-center">
                  <Star size={12} className="fill-emerald-400 mr-1" />
                  <span>{p.safetyScore} / 10</span>
                </td>
              ))}
            </tr>
            {/* Wifi */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Wi-Fi Internet</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800">
                  {p.wifi ? <Check className="text-emerald-400" size={18} /> : <X className="text-rose-400" size={18} />}
                </td>
              ))}
            </tr>
            {/* Food */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Mess Food</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800">
                  {p.food ? <Check className="text-emerald-400" size={18} /> : <X className="text-rose-400" size={18} />}
                </td>
              ))}
            </tr>
            {/* AC */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Air Conditioning</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800">
                  {p.ac ? <Check className="text-emerald-400" size={18} /> : <X className="text-rose-400" size={18} />}
                </td>
              ))}
            </tr>
            {/* Laundry */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Laundry facilities</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800">
                  {p.laundry ? <Check className="text-emerald-400" size={18} /> : <X className="text-rose-400" size={18} />}
                </td>
              ))}
            </tr>
            {/* Parking */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Parking area</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800">
                  {p.parking ? <Check className="text-emerald-400" size={18} /> : <X className="text-rose-400" size={18} />}
                </td>
              ))}
            </tr>
            {/* Pet Friendly */}
            <tr>
              <td className="p-4 font-bold text-slate-400 uppercase">Pet Friendly</td>
              {compareList.map((p) => (
                <td key={p.id} className="p-4 border-l border-slate-200 dark:border-slate-800">
                  {p.petFriendly ? <Check className="text-emerald-400" size={18} /> : <X className="text-rose-400" size={18} />}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparePropertiesPage;
