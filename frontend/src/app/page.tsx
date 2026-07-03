'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { Search, MapPin, Sparkles, Users, Star, Compass, ArrowRight, ShieldCheck, HelpCircle, CheckCircle, MessageSquare, Send } from 'lucide-react';
import { CITIES_AND_COLLEGES } from '@/lib/constants';

interface Property {
  id: string;
  name: string;
  type: string;
  rent: number;
  nearbyCollege: string;
  city: string;
  images: string;
  safetyScore: number;
}

const Homepage = () => {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  
  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'bot' | 'user'; text: string; data?: Property[] }>>([
    { sender: 'bot', text: 'Hi! I am NestBot, your AI housing assistant. Ask me anything like "show PG below 7000 in Delhi" or "girls hostel near IIT Bombay"!' },
  ]);

  useEffect(() => {
    // Fetch featured/recently added properties
    apiRequest('/properties')
      .then((data) => {
        setProperties(data.slice(0, 3)); // display top 3
      })
      .catch((err) => console.error('Fetch properties error:', err));
  }, []);

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCity(e.target.value);
    setSelectedCollege('');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    let url = `/search?search=${encodeURIComponent(searchQuery)}`;
    if (selectedCollege) url += `&college=${encodeURIComponent(selectedCollege)}`;
    if (selectedCity) url += `&city=${encodeURIComponent(selectedCity)}`;
    router.push(url);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');

    try {
      const res = await apiRequest('/properties/chatbot', 'POST', { message: userMsg });
      setChatMessages((prev) => [
        ...prev,
        { sender: 'bot', text: res.message, data: res.properties },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { sender: 'bot', text: "Sorry, I ran into an issue finding properties. Let's try another query!" },
      ]);
    }
  };

  // Get active colleges list for dropdown filtering
  const activeCityData = CITIES_AND_COLLEGES.find((c) => c.name === selectedCity);
  const collegeOptions = activeCityData ? activeCityData.colleges : [];

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#f0f7ff] text-[#0f172a]">
      {/* Glow overlays */}
      <div className="hero-glow-1" />
      <div className="hero-glow-2" />

      {/* 1. Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-32 md:pb-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider animate-pulse">
            <Sparkles size={14} />
            <span>Exclusively for Bachelor Students</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Find Your Next Perfect Student Home near{' '}
            <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 bg-clip-text text-transparent">
              College
            </span>
          </h1>
          <p className="text-sm sm:text-lg text-slate-500 max-w-2xl mx-auto font-medium">
            Search verified PGs, hostels, apartments, and shared rooms. Match with roommates, split expenses, and verify safety ratings. No brokerage, no fake listings.
          </p>

          {/* Quick Search Panel */}
          <form
            onSubmit={handleSearch}
            className="glass-panel p-4 mt-10 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-3 border border-slate-200/80 dark:border-white/10 shadow-2xl rounded-2xl text-left"
          >
            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Search Keywords</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="AC PG, single room, cheap flat..."
                  className="glass-input pl-10 pr-3 py-1.5 w-full text-sm placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">City Hub</label>
              <select
                value={selectedCity}
                onChange={handleCityChange}
                className="glass-input px-3 py-1.5 w-full text-sm"
              >
                <option value="">All Cities</option>
                {CITIES_AND_COLLEGES.map((city) => (
                  <option key={city.name} value={city.name}>{city.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Near College</label>
              <select
                value={selectedCollege}
                onChange={(e) => setSelectedCollege(e.target.value)}
                disabled={!selectedCity}
                className="glass-input px-3 py-1.5 w-full text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">{selectedCity ? 'All Colleges' : 'Select City First'}</option>
                {collegeOptions.map((coll) => (
                  <option key={coll.name} value={coll.name}>{coll.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button type="submit" className="w-full glass-btn py-2 text-sm font-semibold flex items-center justify-center space-x-1">
                <span>Find Rooms</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. Banner: Roommate Matching & AI Recommendations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Roommate Matching */}
          <div className="glass-panel p-8 flex flex-col justify-between border border-slate-200/80 dark:border-white/10 shadow-lg relative group">
            <div className="absolute top-4 right-4 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Find Roommate
            </div>
            <div>
              <div className="w-12 h-12 bg-indigo-500/20 text-indigo-500 rounded-full flex items-center justify-center mb-6">
                <Users size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">Roommate Matching Engine</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">
                Fill in your studying schedule, hobbies, age, budget, and lifestyle preferences. Our algorithm calculates match percentages to connect you with compatible roommate candidates.
              </p>
            </div>
            <Link href="/roommates" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1">
              <span>Setup Roommate Profile</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* AI Recommendation Banner */}
          <div className="glass-panel p-8 flex flex-col justify-between border border-slate-200/80 dark:border-white/10 shadow-lg relative">
            <div className="absolute top-4 right-4 bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              AI Powered
            </div>
            <div>
              <div className="w-12 h-12 bg-rose-500/20 text-rose-400 rounded-full flex items-center justify-center mb-6">
                <Sparkles size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">Personalized Recommendations</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">
                Let our AI recommendation service select properties for you! Input your specific filters (ac, wifi, laundry, food, budget, distance) and view ranked accommodations.
              </p>
            </div>
            <Link href="/search?ai=true" className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center space-x-1">
              <span>Run Recommendations Scan</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Featured Properties */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Featured student properties</h2>
            <p className="text-sm text-slate-500 mt-2 font-medium">Verified by student inspectors. Excellent safety ratings</p>
          </div>
          <Link href="/search" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1">
            <span>View All Properties</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {properties.map((prop) => {
            const firstImg = prop.images.split(',')[0].trim();
            return (
              <div key={prop.id} className="glass-card flex flex-col justify-between overflow-hidden border border-slate-200/80 dark:border-white/10 h-full">
                <div>
                  <div className="h-48 relative overflow-hidden">
                    <img
                      src={firstImg}
                      alt={prop.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-white backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-slate-200 dark:border-slate-800">
                      {prop.type}
                    </div>
                    <div className="absolute bottom-3 right-3 bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                      ₹{prop.rent}/mo
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center text-xs text-slate-500 mb-2">
                      <MapPin size={12} className="mr-1" />
                      <span>{prop.city}</span>
                      <span className="mx-2">•</span>
                      <span>{prop.nearbyCollege}</span>
                    </div>

                    <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2 leading-snug line-clamp-1">
                      {prop.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 pt-0 border-t border-slate-100 dark:border-white/5 mt-auto flex items-center justify-between">
                  <div className="flex items-center text-xs font-bold text-emerald-400">
                    <Star size={14} className="fill-emerald-400 mr-1" />
                    <span>Safety Score: {prop.safetyScore}</span>
                  </div>
                  <Link href={`/properties/${prop.id}`} className="text-xs font-bold text-indigo-400 flex items-center space-x-0.5 hover:underline">
                    <span>View Spaces</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-200 dark:border-white/5">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold">Exclusively student-focused benefits</h2>
          <p className="text-sm text-slate-500 mt-2">Solving the real rental hurdles bachelor students face</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10">
            <div className="w-10 h-10 bg-indigo-500/20 text-indigo-500 rounded-lg flex items-center justify-center mb-4">
              <ShieldCheck size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">100% Verified Listings</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              We eliminate bait-and-switch fake listings. Every listing on our platform undergoes inspection and identity verification.
            </p>
          </div>

          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10">
            <div className="w-10 h-10 bg-rose-500/20 text-rose-500 rounded-lg flex items-center justify-center mb-4">
              <Compass size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">Integrated Campus Maps</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Instantly calculate distances to campus gates and view essential nearby spots like transit, photocopiers, grocers, and gym centers.
            </p>
          </div>

          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10">
            <div className="w-10 h-10 bg-emerald-500/20 text-emerald-500 rounded-lg flex items-center justify-center mb-4">
              <CheckCircle size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">Dynamic Safety Scoring</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Safety indexes calculated automatically based on CCTV records, women students ratings, street lighting, and police station distance.
            </p>
          </div>
        </div>
      </section>

      {/* 5. FAQs */}
      <section className="max-w-3xl mx-auto px-4 py-16 border-t border-slate-200 dark:border-white/5">
        <h2 className="text-3xl font-extrabold text-center mb-10">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center">
              <HelpCircle className="text-indigo-400 mr-2" size={16} />
              How are rental listings verified?
            </h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed pl-6">
              Our automated fraud checker flags duplicate photos and suspicious prices. We then run physical identity checks on owners and land deeds before adding a green 'Verified' badge.
            </p>
          </div>

          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center">
              <HelpCircle className="text-indigo-400 mr-2" size={16} />
              Is there any broker fee?
            </h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed pl-6">
              None at all. UniNest Hub is a direct connection network linking college students with landlords and shared roommates.
            </p>
          </div>

          <div className="glass-panel p-5 border border-slate-200/80 dark:border-white/10">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center">
              <HelpCircle className="text-indigo-400 mr-2" size={16} />
              Can I split bills with my roommate on the platform?
            </h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed pl-6">
              Yes, our expense portal has a Rent Split calculator. Input bills (electricity, wifi, maintenance) and divide it evenly.
            </p>
          </div>
        </div>
      </section>

      {/* 6. AI Chatbot Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen ? (
          <button
            onClick={() => setIsChatOpen(true)}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-2xl flex items-center justify-center hover:scale-105 transition duration-300 relative group border-2 border-indigo-400"
          >
            <MessageSquare size={24} />
            <span className="absolute -top-10 right-0 bg-slate-900 text-white text-[10px] px-3 py-1 rounded-lg border border-slate-800 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              Ask NestBot AI!
            </span>
          </button>
        ) : (
          <div className="w-80 h-96 glass-panel bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
            {/* Header */}
            <div className="bg-slate-100 dark:bg-slate-950 p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                <span className="font-bold text-xs">NestBot AI Assistant</span>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-slate-400 hover:text-white font-bold text-xs"
              >
                Close
              </button>
            </div>

            {/* Messages */}
            <div className="flex-grow p-4 overflow-y-auto space-y-3 text-xs">
              {chatMessages.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-2.5 rounded-lg max-w-[85%] ${
                    msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                  }`}>
                    <p>{msg.text}</p>
                    
                    {/* Bot property matches */}
                    {msg.data && msg.data.length > 0 && (
                      <div className="mt-2 space-y-2 border-t border-slate-700 pt-2">
                        {msg.data.map((p) => (
                          <div key={p.id} className="bg-slate-50 dark:bg-slate-900/60 p-2 rounded border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-[10px] truncate max-w-[130px]">{p.name}</p>
                              <p className="text-[9px] text-indigo-400">₹{p.rent}/mo</p>
                            </div>
                            <Link
                              href={`/properties/${p.id}`}
                              className="bg-indigo-500 hover:bg-indigo-600 text-white px-2 py-0.5 rounded text-[8px] font-bold"
                            >
                              View
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendChat} className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex space-x-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Show PG under 8000..."
                className="glass-input px-3 py-1 flex-grow text-xs placeholder-slate-500"
              />
              <button type="submit" className="glass-btn p-2">
                <Send size={14} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Homepage;
