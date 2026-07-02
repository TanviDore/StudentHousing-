'use client';

import React, { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { AlertCircle, PlusCircle, CheckCircle, Clock, ChevronRight, Activity, MessageSquare } from 'lucide-react';

interface Property {
  id: string;
  name: string;
}

interface Complaint {
  id: string;
  category: 'WATER' | 'ELECTRICITY' | 'WIFI' | 'FOOD' | 'MAINTENANCE';
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
  property: { name: string };
  student?: { name: string; email: string };
}

const ComplaintsPage = () => {
  const { user } = useAuth();
  
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // New Complaint Form
  const [category, setCategory] = useState('MAINTENANCE');
  const [description, setDescription] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchComplaints();
    if (user && user.role === 'STUDENT') {
      fetchMyBookedProperties();
    }
  }, [user]);

  const fetchComplaints = () => {
    setLoading(true);
    apiRequest('/complaints')
      .then((data) => {
        setComplaints(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const fetchMyBookedProperties = () => {
    // For simplicity, let student report issues on any property in system (e.g. search listings)
    // Or we fetch all verified properties so they can select their room property.
    apiRequest('/properties')
      .then((data) => {
        setProperties(data.slice(0, 5)); // let them choose from first 5 verified properties
        if (data.length > 0) setPropertyId(data[0].id);
      })
      .catch((err) => console.error(err));
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!description.trim() || !propertyId) {
      setError('Please provide description and select property.');
      return;
    }

    try {
      await apiRequest('/complaints', 'POST', {
        category,
        description,
        propertyId,
      });

      setSuccess(true);
      setDescription('');
      fetchComplaints(); // Refresh logs list
    } catch (err: any) {
      setError(err.message || 'Error submitting ticket.');
    }
  };

  const handleUpdateStatus = async (complaintId: string, newStatus: string) => {
    try {
      await apiRequest(`/complaints/${complaintId}`, 'PUT', { status: newStatus });
      fetchComplaints(); // Refresh logs list
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'RESOLVED') return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    if (status === 'IN_PROGRESS') return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-[#f1f3fe] text-[#1e2238]">
      <div className="flex items-center space-x-3 mb-8">
        <AlertCircle size={32} className="text-indigo-400" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Maintenance & Complaint Tickets</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Log issues to your property owner or track current resolution statuses</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Lodging Form (Student Only) - 5 columns */}
        {user?.role === 'STUDENT' ? (
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmitComplaint}
              className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-4"
            >
              <h3 className="font-bold text-sm uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                <PlusCircle size={16} className="text-indigo-400" />
                <span>Create Maintenance Ticket</span>
              </h3>

              {error && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
                  <CheckCircle size={16} />
                  <span>Complaint filed. Owner has been notified.</span>
                </div>
              )}

              <div className="text-xs font-semibold text-slate-400 space-y-3">
                <div>
                  <label className="block mb-1">Issue Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="glass-input px-3 py-1.5 w-full bg-transparent"
                  >
                    <option value="WATER">Water Supply Issue</option>
                    <option value="ELECTRICITY">Electricity / Power Cut</option>
                    <option value="WIFI">Wi-Fi Connection Speed</option>
                    <option value="FOOD">Food Quality / Meals Mess</option>
                    <option value="MAINTENANCE">General Repairs & Maintenance</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Select Property</label>
                  <select
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="glass-input px-3 py-1.5 w-full bg-transparent"
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Description Details</label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide details (e.g. water pressure in bathroom 2 is extremely low)..."
                    className="glass-input p-3 w-full text-xs"
                  />
                </div>
              </div>

              <button type="submit" className="w-full glass-btn py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700">
                File Complaint Ticket
              </button>
            </form>
          </div>
        ) : (
          <div className="lg:col-span-4 bg-slate-900/10 dark:bg-slate-900/30 p-6 rounded-xl border border-slate-800 text-center text-xs text-slate-500 flex items-center justify-center">
            Owners and Admins view logged complaints queue on the right panel. Use buttons to modify ticket status.
          </div>
        )}

        {/* Complaints Logs Table - 7 columns */}
        <div className={`${user?.role === 'STUDENT' ? 'lg:col-span-7' : 'lg:col-span-8'} space-y-4`}>
          <h3 className="font-bold text-base mb-4 flex items-center space-x-1.5">
            <Activity size={16} className="text-indigo-400" />
            <span>Active Complaint History</span>
          </h3>

          {loading ? (
            <p className="text-xs text-slate-400 animate-pulse">Loading active tickets...</p>
          ) : complaints.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No tickets filed at this time.</p>
          ) : (
            <div className="space-y-4">
              {complaints.map((item) => (
                <div
                  key={item.id}
                  className="glass-panel p-5 border border-slate-200/80 dark:border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow"
                >
                  <div className="space-y-2 max-w-md">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                      <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                        {item.category}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="font-bold text-xs text-indigo-400">{item.property.name}</h4>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                      "{item.description}"
                    </p>

                    {item.student && (
                      <p className="text-[10px] text-slate-400 italic">
                        Reported by: {item.student.name} ({item.student.email})
                      </p>
                    )}
                  </div>

                  {/* Owner Status controls */}
                  {user?.role === 'OWNER' && item.status !== 'RESOLVED' && (
                    <div className="flex space-x-2">
                      {item.status === 'PENDING' && (
                        <button
                          onClick={() => handleUpdateStatus(item.id, 'IN_PROGRESS')}
                          className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] px-3 py-1.5 rounded font-bold transition"
                        >
                          Start Resolution
                        </button>
                      )}
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'RESOLVED')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] px-3 py-1.5 rounded font-bold transition"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintsPage;
