'use client';

import React, { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { LayoutDashboard, CheckCircle, XCircle, Users, Activity, Layers, PlusCircle, AlertCircle, Check } from 'lucide-react';
import { CITIES_AND_COLLEGES } from '@/lib/constants';

interface OwnerSummary {
  totalProperties: number;
  totalInquiries: number;
  acceptedBookings: number;
  occupancyRate: number;
  averageRating: number;
  totalRevenue: number;
}

interface OwnerProperty {
  id: string;
  name: string;
  rent: number;
  verified: boolean;
  bookingsCount: number;
  averageRating: number;
}

interface BookingRequest {
  id: string;
  status: string;
  message?: string;
  createdAt: string;
  property: { name: string; rent: number };
  student: { id: string; name: string; email: string };
}

const OwnerDashboardPage = () => {
  const { user } = useAuth();
  const { socket } = useSocket();

  // Summary and Lists States
  const [summary, setSummary] = useState<OwnerSummary | null>(null);
  const [revenueHistory, setRevenueHistory] = useState<any[]>([]);
  const [properties, setProperties] = useState<OwnerProperty[]>([]);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Property Form States
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('PG');
  const [rent, setRent] = useState('');
  const [deposit, setDeposit] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [nearbyCollege, setNearbyCollege] = useState('');
  const [roomType, setRoomType] = useState('SINGLE');
  const [sharingType, setSharingType] = useState('PRIVATE');
  const [gender, setGender] = useState('COED');
  const [furnished, setFurnished] = useState('FULLY');
  const [wifi, setWifi] = useState(true);
  const [ac, setAc] = useState(false);
  const [food, setFood] = useState(false);
  const [parking, setParking] = useState(false);
  const [laundry, setLaundry] = useState(false);
  const [petFriendly, setPetFriendly] = useState(false);
  const [images, setImages] = useState('https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500');
  
  // Creation messages
  const [createMsg, setCreateMsg] = useState('');
  const [warningMsg, setWarningMsg] = useState<string[] | null>(null);
  const [createError, setCreateError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAnalytics();
    fetchBookings();
  }, []);

  const fetchAnalytics = () => {
    setLoading(true);
    apiRequest('/analytics/owner')
      .then((data) => {
        setSummary(data.summary);
        setRevenueHistory(data.revenueHistory);
        setProperties(data.propertiesList);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const fetchBookings = () => {
    apiRequest('/properties/bookings/owner')
      .then((data) => {
        setBookings(data);
      })
      .catch((err) => console.error(err));
  };

  const handleBookingStatus = async (bookingId: string, studentId: string, propName: string, status: 'ACCEPTED' | 'REJECTED') => {
    try {
      await apiRequest(`/properties/bookings/${bookingId}`, 'PUT', { status });
      fetchBookings();
      fetchAnalytics(); // Refresh totals

      // Send real-time notification
      if (socket) {
        socket.emit('send_notification', {
          targetUserId: studentId,
          type: status === 'ACCEPTED' ? 'BOOKING_ACCEPTED' : 'BOOKING_REJECTED',
          title: status === 'ACCEPTED' ? 'Booking Approved!' : 'Booking Request Declined',
          message: status === 'ACCEPTED' 
            ? `Congratulations! Your booking request for ${propName} has been approved.` 
            : `Sorry, your booking request for ${propName} was declined.`,
          referenceId: bookingId,
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setCreateMsg('');
    setWarningMsg(null);
    setSubmitting(true);

    if (!city || !nearbyCollege) {
      setCreateError('Please select both a city and a nearby college.');
      setSubmitting(false);
      return;
    }

    // Look up coordinates based on selected college and city
    let lat = 0;
    let lng = 0;
    const foundCity = CITIES_AND_COLLEGES.find((c) => c.name === city);
    if (foundCity) {
      const foundColl = foundCity.colleges.find((col) => col.name === nearbyCollege);
      if (foundColl) {
        lat = foundColl.lat;
        lng = foundColl.lng;
      }
    }

    const body = {
      name,
      type,
      rent,
      deposit,
      address,
      city,
      nearbyCollege,
      roomType,
      sharingType,
      gender,
      furnished,
      wifi,
      ac,
      food,
      parking,
      laundry,
      petFriendly,
      images,
      latitude: lat,
      longitude: lng,
    };

    try {
      const res = await apiRequest('/properties', 'POST', body);
      setSubmitting(false);

      if (res.fraudWarning) {
        setWarningMsg(res.fraudWarning);
        setCreateMsg(res.message);
      } else {
        setCreateMsg('Property listing created and verified successfully!');
      }

      // Reset Form fields
      setName('');
      setRent('');
      setDeposit('');
      setAddress('');
      setShowAddForm(false);
      
      // Refresh listings list
      fetchAnalytics();
    } catch (err: any) {
      setCreateError(err.message || 'Error creating property listing.');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-[#f0f7ff] text-[#0f172a]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <LayoutDashboard className="text-indigo-400" size={32} />
            <span>Owner Dashboard</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Manage listings, analyze rentals views, and approve booking inquiries</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="glass-btn px-4 py-2 text-xs font-bold flex items-center space-x-1.5"
        >
          <PlusCircle size={16} />
          <span>Add New Accommodation</span>
        </button>
      </div>

      {/* CREATE NEW LISTING FORM */}
      {showAddForm && (
        <form
          onSubmit={handleCreateProperty}
          className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-4 mb-8"
        >
          <h3 className="font-bold text-sm uppercase tracking-wider mb-2">Create New Property Listing</h3>

          {createError && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
              <AlertCircle size={16} />
              <span>{createError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-slate-400">
            <div>
              <label className="block mb-1">Property Title Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Hudson Premium Rooms"
                className="glass-input px-3 py-1.5 w-full text-xs"
              />
            </div>

            <div>
              <label className="block mb-1">Accommodation Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="glass-input px-3 py-1.5 w-full bg-transparent"
              >
                <option value="PG">PG (Paying Guest)</option>
                <option value="HOSTEL">Hostel</option>
                <option value="APARTMENT">Apartment</option>
                <option value="SHARED">Shared Room</option>
              </select>
            </div>

            <div>
              <label className="block mb-1">City Hub</label>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setNearbyCollege('');
                }}
                className="glass-input px-3 py-1.5 w-full bg-transparent text-sm"
              >
                <option value="">Select City</option>
                {CITIES_AND_COLLEGES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1">Monthly Rent (₹)</label>
              <input
                type="number"
                required
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                placeholder="e.g. 7500"
                className="glass-input px-3 py-1.5 w-full text-xs"
              />
            </div>

            <div>
              <label className="block mb-1">Security Deposit (₹)</label>
              <input
                type="number"
                required
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                placeholder="e.g. 10000"
                className="glass-input px-3 py-1.5 w-full text-xs"
              />
            </div>

            <div>
              <label className="block mb-1">Near College</label>
              <select
                value={nearbyCollege}
                disabled={!city}
                onChange={(e) => setNearbyCollege(e.target.value)}
                className="glass-input px-3 py-1.5 w-full bg-transparent text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">{city ? 'Select College' : 'Select City First'}</option>
                {CITIES_AND_COLLEGES.find((c) => c.name === city)?.colleges.map((coll) => (
                  <option key={coll.name} value={coll.name}>{coll.name}</option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="block mb-1">Complete Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street name, landmark..."
                className="glass-input px-3 py-1.5 w-full text-xs"
              />
            </div>

            <div>
              <label className="block mb-1">Furnishing Status</label>
              <select
                value={furnished}
                onChange={(e) => setFurnished(e.target.value)}
                className="glass-input px-3 py-1.5 w-full bg-transparent"
              >
                <option value="FULLY">Fully Furnished</option>
                <option value="SEMI">Semi Furnished</option>
                <option value="UNFURNISHED">Unfurnished</option>
              </select>
            </div>

            <div>
              <label className="block mb-1">Sharing Format</label>
              <select
                value={sharingType}
                onChange={(e) => setSharingType(e.target.value)}
                className="glass-input px-3 py-1.5 w-full bg-transparent"
              >
                <option value="PRIVATE">Private Room</option>
                <option value="SHARED">Shared Room</option>
              </select>
            </div>

            <div>
              <label className="block mb-1">Gender Suitability</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="glass-input px-3 py-1.5 w-full bg-transparent"
              >
                <option value="COED">Co-Ed (Any)</option>
                <option value="BOYS">Boys Only</option>
                <option value="GIRLS">Girls Only</option>
              </select>
            </div>

            <div className="col-span-3">
              <label className="block mb-1">Media Images Link (Comma-separated URLs)</label>
              <input
                type="text"
                value={images}
                onChange={(e) => setImages(e.target.value)}
                className="glass-input px-3 py-1.5 w-full text-xs"
              />
            </div>
          </div>

          <div className="flex items-center space-x-6 text-xs font-semibold text-slate-400 py-2">
            <label className="flex items-center space-x-2">
              <input type="checkbox" checked={wifi} onChange={() => setWifi(!wifi)} />
              <span>Includes Wi-Fi</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" checked={ac} onChange={() => setAc(!ac)} />
              <span>Includes AC</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" checked={food} onChange={() => setFood(!food)} />
              <span>Includes Mess Food</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" checked={parking} onChange={() => setParking(!parking)} />
              <span>Includes Parking</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" checked={laundry} onChange={() => setLaundry(!laundry)} />
              <span>Includes Laundry</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" checked={petFriendly} onChange={() => setPetFriendly(!petFriendly)} />
              <span>Pet Friendly</span>
            </label>
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="glass-btn px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700"
            >
              {submitting ? 'Running fraud checks...' : 'Submit Listing'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-white px-3 py-2 font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* FRAUD SCANS WARNING BOX */}
      {warningMsg && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 p-4 rounded-xl space-y-2 mb-8 text-xs relative">
          <div className="flex items-center space-x-2 font-bold text-sm">
            <AlertCircle size={18} />
            <span>Fraud Shield Scan Flag</span>
          </div>
          <p className="font-medium text-slate-300">{createMsg}</p>
          <ul className="list-disc pl-5 mt-1 space-y-1 font-semibold">
            {warningMsg.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* ANALYTICS SUMMARY BOXES */}
      {!loading && summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 text-center">
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Properties Listed</p>
            <p className="text-2xl font-extrabold mt-1 text-white">{summary.totalProperties}</p>
          </div>
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Active Inquiries</p>
            <p className="text-2xl font-extrabold mt-1 text-indigo-400">{summary.totalInquiries}</p>
          </div>
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Occupancy Rate</p>
            <p className="text-2xl font-extrabold mt-1 text-emerald-400">{summary.occupancyRate}%</p>
          </div>
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Revenue Collected</p>
            <p className="text-2xl font-extrabold mt-1 text-white">₹{summary.totalRevenue}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        {/* REVENUE HISTORY CHART - 8 columns */}
        <div className="lg:col-span-8 glass-panel p-6 border border-slate-200/80 dark:border-white/10 flex flex-col justify-between">
          <h3 className="font-bold text-sm uppercase tracking-wider mb-4 flex items-center space-x-1.5">
            <Activity size={16} className="text-indigo-400" />
            <span>Monthly Rent Revenue Trends</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueHistory}>
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} />
                <YAxis stroke="#9ca3af" fontSize={10} />
                <Tooltip formatter={(value) => `₹${value}`} />
                <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BOOKINGS INQUIRIES MANAGEMENT - 4 columns */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider flex items-center space-x-1.5">
            <Users size={16} className="text-indigo-400" />
            <span>Pending Student Bookings</span>
          </h3>

          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {bookings.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No bookings inquiries submitted.</p>
            ) : (
              bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="glass-panel p-4 border border-slate-200/80 dark:border-white/10 space-y-3 text-xs"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white">{booking.student.name}</span>
                    <span className="bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded text-[9px] font-bold">
                      {booking.property.name}
                    </span>
                  </div>
                  {booking.message && <p className="text-slate-500 italic leading-relaxed">"{booking.message}"</p>}
                  
                  {booking.status === 'PENDING' ? (
                    <div className="flex space-x-2 pt-2 border-t border-slate-800">
                      <button
                        onClick={() =>
                          handleBookingStatus(booking.id, booking.student.id, booking.property.name, 'ACCEPTED')
                        }
                        className="flex-grow bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] py-1.5 rounded font-bold transition"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() =>
                          handleBookingStatus(booking.id, booking.student.id, booking.property.name, 'REJECTED')
                        }
                        className="flex-grow bg-rose-600 hover:bg-rose-700 text-white text-[10px] py-1.5 rounded font-bold transition"
                      >
                        Decline
                      </button>
                    </div>
                  ) : (
                    <div className="border-t border-slate-800 pt-2 flex items-center space-x-1 font-bold text-slate-400 text-[10px]">
                      <span>Inquiry status:</span>
                      <span className={booking.status === 'ACCEPTED' ? 'text-emerald-400' : 'text-rose-400'}>
                        {booking.status}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* PROPERTIES MANAGEMENTS TABLE */}
      <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl">
        <h3 className="font-bold text-sm uppercase tracking-wider mb-4 flex items-center space-x-1.5">
          <Layers size={16} className="text-indigo-400" />
          <span>My Rental Listings</span>
        </h3>
        {loading ? (
          <p className="text-xs text-slate-400">Loading listings...</p>
        ) : properties.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No listed accommodations.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-500 border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3">Title Name</th>
                  <th>Monthly Rent</th>
                  <th>Average Reviews Rating</th>
                  <th>Inquiries Count</th>
                  <th>Verification status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {properties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-slate-900/10 transition">
                    <td className="py-3 font-bold text-slate-950 dark:text-white">{prop.name}</td>
                    <td className="font-semibold">₹{prop.rent}</td>
                    <td>{prop.averageRating > 0 ? `${prop.averageRating} ★` : 'No reviews'}</td>
                    <td>{prop.bookingsCount} bookings</td>
                    <td>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        prop.verified 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {prop.verified ? 'Verified' : 'Flagged / Queue'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerDashboardPage;
