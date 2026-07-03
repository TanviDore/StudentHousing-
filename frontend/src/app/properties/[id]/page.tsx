'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { MapPin, ShieldCheck, Video, RefreshCw, Star, Users, DollarSign, Calendar, MessageSquare, AlertCircle, Bookmark, Compass, Send, Check } from 'lucide-react';

interface Review {
  id: string;
  rating: number;
  cleanliness: number;
  ownerBehavior: number;
  foodQuality: number;
  internet: number;
  security: number;
  noiseLevel: number;
  maintenance: number;
  comment: string;
  student: { name: string; profilePic?: string };
}

interface Property {
  id: string;
  name: string;
  type: string;
  rent: number;
  deposit: number;
  address: string;
  city: string;
  nearbyCollege: string;
  roomType: string;
  sharingType: string;
  gender: string;
  furnished: string;
  safetyScore: number;
  wifi: boolean;
  ac: boolean;
  parking: boolean;
  food: boolean;
  laundry: boolean;
  petFriendly: boolean;
  images: string;
  videoTour?: string;
  virtualTour360?: string;
  verified: boolean;
  availability: boolean;
  ownerId: string;
  owner: { id: string; name: string; email: string; profilePic?: string };
  reviews: Review[];
}

const PropertyDetailPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingSent, setBookingSent] = useState(false);
  const [bookingMsg, setBookingMsg] = useState('');
  
  // Custom 360 VR viewer simulator state
  const [vrOffset, setVrOffset] = useState(0);
  const isDragging = useRef(false);
  const startX = useRef(0);

  // Review state
  const [newRating, setNewRating] = useState(5);
  const [cleanliness, setCleanliness] = useState(5);
  const [ownerBehavior, setOwnerBehavior] = useState(5);
  const [foodQuality, setFoodQuality] = useState(5);
  const [internet, setInternet] = useState(5);
  const [security, setSecurity] = useState(5);
  const [noiseLevel, setNoiseLevel] = useState(3);
  const [maintenance, setMaintenance] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = () => {
    apiRequest(`/properties/${id}`)
      .then((data) => {
        setProperty(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleBooking = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    try {
      await apiRequest(`/properties/${property?.id}/bookings`, 'POST', { message: bookingMsg });
      setBookingSent(true);
      
      // Notify owner in real-time
      if (socket && property) {
        socket.emit('send_notification', {
          targetUserId: property.ownerId,
          type: 'BOOKING_REQUESTED',
          title: 'New Booking Inquiry',
          message: `${user.name} has requested a booking slot for ${property.name}.`,
          referenceId: property.id,
        });
      }
    } catch (err: any) {
      alert(err.message || 'Error sending booking request');
    }
  };

  const handleChat = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    // Redirect to direct messages chat layout, creating a contact link first
    apiRequest('/chat/send', 'POST', {
      receiverId: property?.ownerId,
      content: `Hi! I'm interested in viewing your property: ${property?.name}.`,
    })
      .then(() => {
        router.push(`/dashboard/student?chatWith=${property?.ownerId}`);
      })
      .catch(() => {
        router.push(`/dashboard/student`);
      });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess(false);

    if (!user?.verified) {
      setReviewError('Only verified students can write reviews.');
      return;
    }

    try {
      await apiRequest(`/properties/${property?.id}/reviews`, 'POST', {
        rating: newRating,
        cleanliness,
        ownerBehavior,
        foodQuality,
        internet,
        security,
        noiseLevel,
        maintenance,
        comment,
      });

      setReviewSuccess(true);
      setComment('');
      fetchProperty(); // Refresh listing to update safety score and reviews list
    } catch (err: any) {
      setReviewError(err.message || 'Error saving review.');
    }
  };

  // VR Drag Simulator logic
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startX.current = e.clientX;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const diff = e.clientX - startX.current;
    setVrOffset((prev) => (prev + diff * 0.5) % 100);
    startX.current = e.clientX;
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 animate-pulse space-y-6">
        <div className="h-[400px] bg-slate-800 rounded-xl" />
        <div className="h-8 bg-slate-800 rounded w-1/3" />
        <div className="h-4 bg-slate-800 rounded w-1/4" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400">Property not found.</p>
      </div>
    );
  }

  const imagesList = property.images.split(',').map((img) => img.trim());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-[#f0f7ff] text-[#0f172a]">
      {/* 1. Header Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-500 mb-2">
            <span>{property.type}</span>
            <span>•</span>
            <span>{property.gender} Focus</span>
            {property.verified && (
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                VERIFIED
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {property.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 flex items-center mt-1 font-medium">
            <MapPin size={14} className="mr-1 text-slate-400" />
            <span>{property.address}, {property.city} (Near {property.nearbyCollege})</span>
          </p>
        </div>

        <div className="mt-4 md:mt-0 flex items-center space-x-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-lg">
          <div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold">Monthly Rent</p>
            <p className="text-xl font-extrabold text-indigo-400">₹{property.rent}</p>
          </div>
          <div className="border-l border-slate-200 dark:border-slate-800 h-8" />
          <div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold">Security Deposit</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">₹{property.deposit}</p>
          </div>
        </div>
      </div>

      {/* 2. Media Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        {/* Main Image Gallery - 8 columns */}
        <div className="lg:col-span-8 space-y-4">
          <div className="h-[400px] rounded-xl overflow-hidden border border-slate-200 dark:border-white/5 relative">
            <img src={imagesList[0]} alt={property.name} className="w-full h-full object-cover" />
          </div>
          
          {/* Sub Images grid */}
          <div className="grid grid-cols-4 gap-4">
            {imagesList.map((img, idx) => (
              <div key={idx} className="h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-white/5">
                <img src={img} alt="" className="w-full h-full object-cover cursor-pointer hover:opacity-85 transition" />
              </div>
            ))}
          </div>
        </div>

        {/* Action Panel - 4 columns */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-lg space-y-6">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Owner Details
            </h3>
            <div className="flex items-center space-x-4">
              <img
                src={property.owner.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                alt={property.owner.name}
                className="w-12 h-12 rounded-full border border-indigo-500/40 object-cover"
              />
              <div>
                <h4 className="font-bold text-sm">{property.owner.name}</h4>
                <p className="text-xs text-slate-500 font-medium">Property Administrator</p>
              </div>
            </div>

            {user?.role === 'STUDENT' && (
              <div className="space-y-3 pt-4">
                <button
                  onClick={handleChat}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center space-x-2 transition"
                >
                  <MessageSquare size={16} />
                  <span>Chat with Owner</span>
                </button>

                {!bookingSent ? (
                  <div className="space-y-2 pt-2">
                    <input
                      type="text"
                      placeholder="Add inquiry message (optional)..."
                      value={bookingMsg}
                      onChange={(e) => setBookingMsg(e.target.value)}
                      className="glass-input px-3 py-1.5 w-full text-xs placeholder-slate-500"
                    />
                    <button
                      onClick={handleBooking}
                      className="w-full glass-btn py-2.5 text-xs font-bold"
                    >
                      Request Room Booking
                    </button>
                  </div>
                ) : (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg p-3 text-xs font-bold flex items-center space-x-2">
                    <Check size={16} />
                    <span>Booking Inquiry Submitted! Track status in your student dashboard.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Safety Score Card */}
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-lg space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">
                Safety score
              </h3>
              <div className="flex items-center text-xs font-bold text-emerald-400">
                <Star className="fill-emerald-400 mr-1" size={14} />
                <span>{property.safetyScore} / 10</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Calculated using review feedback, security measures, and neighborhood conditions.
            </p>
            <div className="space-y-2 text-xs font-semibold text-slate-400">
              <div className="flex justify-between">
                <span>CCTV Presence</span>
                <span className="text-emerald-400">Yes</span>
              </div>
              <div className="flex justify-between">
                <span>Distance to Police Station</span>
                <span className="text-white">1.2 km</span>
              </div>
              <div className="flex justify-between">
                <span>Street Lighting Rating</span>
                <span className="text-white">Excellent</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Detail description, Video and VR Tour */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Description & Details */}
        <div className="lg:col-span-8 space-y-8">
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10">
            <h3 className="font-bold text-base mb-4 border-b border-slate-800 pb-2">About this accommodation</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
              A premium student-friendly space offering a clean, peaceful, and study-oriented environment. Situated at {property.address}, the room type is {property.roomType} in a {property.sharingType} format. Highly suitable for bachelors enrolled at {property.nearbyCollege}. Extremely well-ventilated, fully furnished option equipped with modern appliances.
            </p>

            <h4 className="font-bold text-sm mt-6 mb-3">Amenities Included</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-semibold text-slate-400">
              <div className={`flex items-center space-x-2 ${property.wifi ? 'text-white' : 'line-through text-slate-600'}`}>
                <Check size={14} className={property.wifi ? 'text-indigo-400' : 'text-slate-600'} />
                <span>Wi-Fi Internet</span>
              </div>
              <div className={`flex items-center space-x-2 ${property.ac ? 'text-white' : 'line-through text-slate-600'}`}>
                <Check size={14} className={property.ac ? 'text-indigo-400' : 'text-slate-600'} />
                <span>Air Conditioning (AC)</span>
              </div>
              <div className={`flex items-center space-x-2 ${property.food ? 'text-white' : 'line-through text-slate-600'}`}>
                <Check size={14} className={property.food ? 'text-indigo-400' : 'text-slate-600'} />
                <span>Mess/Food Included</span>
              </div>
              <div className={`flex items-center space-x-2 ${property.parking ? 'text-white' : 'line-through text-slate-600'}`}>
                <Check size={14} className={property.parking ? 'text-indigo-400' : 'text-slate-600'} />
                <span>Parking Facilities</span>
              </div>
              <div className={`flex items-center space-x-2 ${property.laundry ? 'text-white' : 'line-through text-slate-600'}`}>
                <Check size={14} className={property.laundry ? 'text-indigo-400' : 'text-slate-600'} />
                <span>Laundry Machine</span>
              </div>
              <div className={`flex items-center space-x-2 ${property.petFriendly ? 'text-white' : 'line-through text-slate-600'}`}>
                <Check size={14} className={property.petFriendly ? 'text-indigo-400' : 'text-slate-600'} />
                <span>Pet Friendly</span>
              </div>
            </div>
          </div>

          {/* Interactive 360 VR Simulator */}
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base">360° Virtual Tour (Simulator)</h3>
              <div className="text-[10px] text-slate-400 font-bold flex items-center space-x-1 uppercase">
                <RefreshCw size={10} className="animate-spin" />
                <span>Click & drag to explore</span>
              </div>
            </div>
            <div
              className="h-64 rounded-lg overflow-hidden border border-slate-800 relative cursor-grab select-none active:cursor-grabbing"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <div
                className="w-[300%] h-full absolute top-0 left-0 bg-cover bg-center transition-all duration-75"
                style={{
                  backgroundImage: `url(${property.virtualTour360 || 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1200'})`,
                  transform: `translateX(-${vrOffset}%)`,
                }}
              />
              <div className="absolute inset-0 bg-black/10 pointer-events-none" />
              <div className="absolute bottom-3 left-3 bg-slate-950/80 text-white border border-slate-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase">
                Room interior preview
              </div>
            </div>
          </div>

          {/* Video Tour */}
          {property.videoTour && (
            <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10">
              <h3 className="font-bold text-base mb-4">Video Walkthrough</h3>
              <div className="aspect-video rounded-lg overflow-hidden border border-slate-800">
                <video controls src={property.videoTour} className="w-full h-full object-cover" />
              </div>
            </div>
          )}
        </div>

        {/* Nearby essentials details list */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-lg">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Nearby Essentials
            </h3>
            <div className="space-y-4 text-xs font-semibold text-slate-400">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span>🚇</span>
                  <span>Metro Transit</span>
                </div>
                <span className="text-white">400 meters</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span>🏥</span>
                  <span>Hospital</span>
                </div>
                <span className="text-white">600 meters</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span>🛒</span>
                  <span>Supermarket</span>
                </div>
                <span className="text-white">200 meters</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span>🏋️</span>
                  <span>Gym Center</span>
                </div>
                <span className="text-white">350 meters</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span>☕</span>
                  <span>Cafes & Eatery</span>
                </div>
                <span className="text-white">100 meters</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Reviews & Review Creator Form */}
      <div className="border-t border-slate-200 dark:border-white/5 pt-12">
        <h2 className="text-2xl font-bold mb-6">Verified Student Reviews</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-4">
            {property.reviews.length === 0 ? (
              <p className="text-xs text-slate-500 font-medium italic">No reviews yet. Be the first to add one.</p>
            ) : (
              property.reviews.map((rev) => (
                <div key={rev.id} className="glass-panel p-5 border border-slate-200/80 dark:border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img
                        src={rev.student.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                        alt={rev.student.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <h4 className="font-bold text-xs">{rev.student.name}</h4>
                        <p className="text-[10px] text-slate-500 font-medium">Verified Resident</p>
                      </div>
                    </div>
                    <div className="flex items-center text-xs font-bold text-indigo-400">
                      <Star size={14} className="fill-indigo-400 mr-0.5" />
                      <span>{rev.rating}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium pl-11">
                    "{rev.comment}"
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Review form */}
          <div className="lg:col-span-5">
            {user?.role === 'STUDENT' ? (
              <form onSubmit={handleReviewSubmit} className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-lg space-y-4">
                <h3 className="font-bold text-sm uppercase tracking-wider mb-2">Write a Review</h3>

                {reviewError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
                    <AlertCircle size={16} />
                    <span>{reviewError}</span>
                  </div>
                )}
                {reviewSuccess && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
                    <Check size={16} />
                    <span>Review saved successfully! Thank you.</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                  <div>
                    <label className="block text-slate-500 mb-1">Overall Rating</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={newRating}
                      onChange={(e) => setNewRating(parseInt(e.target.value))}
                      className="glass-input px-3 py-1 w-full text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Cleanliness</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={cleanliness}
                      onChange={(e) => setCleanliness(parseInt(e.target.value))}
                      className="glass-input px-3 py-1 w-full text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Security Rating</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={security}
                      onChange={(e) => setSecurity(parseInt(e.target.value))}
                      className="glass-input px-3 py-1 w-full text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Owner Behavior</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={ownerBehavior}
                      onChange={(e) => setOwnerBehavior(parseInt(e.target.value))}
                      className="glass-input px-3 py-1 w-full text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Comments</label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell other students about security speed, noise, maintenance..."
                    className="glass-input p-3 w-full text-xs"
                  />
                </div>

                <button type="submit" className="w-full glass-btn py-2 text-xs font-bold">
                  Submit Review
                </button>
              </form>
            ) : (
              <div className="glass-panel p-6 border border-slate-800 text-center text-xs text-slate-500">
                Only verified students can submit ratings for accommodations.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetailPage;
