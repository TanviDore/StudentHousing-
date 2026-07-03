'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Users, Sparkles, User, HelpCircle, MessageSquare, PlusCircle, CheckCircle, AlertCircle, Heart } from 'lucide-react';
import { CITIES_AND_COLLEGES } from '@/lib/constants';

interface RoommateMatch {
  profile: {
    id: string;
    gender: string;
    age: number;
    college: string;
    budget: number;
    studyHours: string;
    sleepSchedule: string;
    smoking: boolean;
    drinking: boolean;
    foodPref: string;
    language: string;
    cleanliness: string;
    hobbies: string;
    userId: string;
    user: { name: string; email: string; profilePic?: string };
  };
  matchPercentage: number;
}

const RoommateFinderPage = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [hasProfile, setHasProfile] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [matches, setMatches] = useState<RoommateMatch[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  // Form states
  const [gender, setGender] = useState('MALE');
  const [age, setAge] = useState('20');
  const [city, setCity] = useState('Delhi');
  const [college, setCollege] = useState('Delhi University');
  const [budget, setBudget] = useState('8000');
  const [studyHours, setStudyHours] = useState('EVENING');
  const [sleepSchedule, setSleepSchedule] = useState('LATE');
  const [smoking, setSmoking] = useState(false);
  const [drinking, setDrinking] = useState(false);
  const [foodPref, setFoodPref] = useState('BOTH');
  const [language, setLanguage] = useState('English');
  const [cleanliness, setCleanliness] = useState('HIGH');
  const [hobbies, setHobbies] = useState('Gaming, Reading');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchMyProfile();
  }, [user]);

  const fetchMyProfile = () => {
    setProfileLoading(true);
    apiRequest('/roommates/profile')
      .then((data) => {
        if (data) {
          setHasProfile(true);
          setGender(data.gender);
          setAge(String(data.age));
          setCollege(data.college);

          // Find corresponding city from constants
          const foundCity = CITIES_AND_COLLEGES.find((c) => c.colleges.some((col) => col.name === data.college));
          if (foundCity) setCity(foundCity.name);

          setBudget(String(data.budget));
          setStudyHours(data.studyHours);
          setSleepSchedule(data.sleepSchedule);
          setSmoking(data.smoking);
          setDrinking(data.drinking);
          setFoodPref(data.foodPref);
          setLanguage(data.language);
          setCleanliness(data.cleanliness);
          setHobbies(data.hobbies);

          // Get matches immediately if profile exists
          fetchMatches();
        }
        setProfileLoading(false);
      })
      .catch(() => {
        setHasProfile(false);
        setProfileLoading(false);
      });
  };


  const fetchMatches = () => {
    setLoadingMatches(true);
    apiRequest('/roommates/matches')
      .then((data) => {
        setMatches(data);
        setLoadingMatches(false);
      })
      .catch(() => {
        setLoadingMatches(false);
      });
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const body = {
      gender,
      age: parseInt(age),
      college,
      budget: parseFloat(budget),
      studyHours,
      sleepSchedule,
      smoking,
      drinking,
      foodPref,
      language,
      cleanliness,
      hobbies,
    };

    try {
      await apiRequest('/roommates', 'POST', body);
      setHasProfile(true);
      setMessage('Roommate profile saved successfully!');
      fetchMatches(); // Recalculate matches
    } catch (err: any) {
      setError(err.message || 'Error updating roommate profile.');
    }
  };

  const startRoommateChat = (otherUserId: string) => {
    // Initial message to standard chat room
    apiRequest('/chat/send', 'POST', {
      receiverId: otherUserId,
      content: 'Hey! I saw we matched on the Roommate Finder. Do you want to connect?',
    })
      .then(() => {
        router.push(`/dashboard/student?chatWith=${otherUserId}`);
      })
      .catch(() => {
        router.push('/dashboard/student');
      });
  };

  if (profileLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-slate-400">Loading roommate profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-[#f0f7ff] text-[#0f172a]">
      <div className="flex items-center space-x-3 mb-8">
        <Users size={32} className="text-indigo-400" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Roommate Match Finder</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Match with compatible students sharing your schedule & preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Creator Form - 5 columns */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleProfileSubmit}
            className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-4"
          >
            <h3 className="font-bold text-sm uppercase tracking-wider mb-2 flex items-center space-x-1">
              <Sparkles size={16} className="text-indigo-400" />
              <span>Roommate Profile Setup</span>
            </h3>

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

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-500 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">City Hub</label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setCollege('');
                  }}
                  className="glass-input px-3 py-1.5 w-full"
                >
                  <option value="">Select City</option>
                  {CITIES_AND_COLLEGES.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">College/Institution</label>
                <select
                  value={college}
                  disabled={!city}
                  onChange={(e) => setCollege(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">{city ? 'Select College' : 'Select City First'}</option>
                  {CITIES_AND_COLLEGES.find((c) => c.name === city)?.colleges.map((coll) => (
                    <option key={coll.name} value={coll.name}>{coll.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Max Budget (₹/mo)</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Study Hours</label>
                <select
                  value={studyHours}
                  onChange={(e) => setStudyHours(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full"
                >
                  <option value="MORNING">Morning Study</option>
                  <option value="EVENING">Evening Study</option>
                  <option value="NIGHT">Night Owl</option>
                  <option value="FLEXIBLE">Flexible</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Sleep Schedule</label>
                <select
                  value={sleepSchedule}
                  onChange={(e) => setSleepSchedule(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full"
                >
                  <option value="EARLY">Early to Bed</option>
                  <option value="LATE">Late Sleeper</option>
                  <option value="FLEXIBLE">Flexible</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Cleanliness Preference</label>
                <select
                  value={cleanliness}
                  onChange={(e) => setCleanliness(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full"
                >
                  <option value="HIGH">High (Very Clean)</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low (Chilled Out)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Food Preference</label>
                <select
                  value={foodPref}
                  onChange={(e) => setFoodPref(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full"
                >
                  <option value="VEG">Vegetarian Only</option>
                  <option value="NON_VEG">Non-Vegetarian</option>
                  <option value="BOTH">Vegetarian / Both</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Primary Language</label>
                <input
                  type="text"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>
            </div>

            {/* Smoking Drinking */}
            <div className="flex items-center space-x-6 py-2 text-xs font-semibold text-slate-400">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={smoking}
                  onChange={() => setSmoking(!smoking)}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span>I smoke</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={drinking}
                  onChange={() => setDrinking(!drinking)}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span>I drink alcohol</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Hobbies (comma-separated)</label>
              <input
                type="text"
                value={hobbies}
                onChange={(e) => setHobbies(e.target.value)}
                placeholder="Coding, Football, Music..."
                className="glass-input px-3 py-1.5 w-full text-xs"
              />
            </div>

            <button type="submit" className="w-full glass-btn py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700">
              Save Profile Preferences
            </button>
          </form>
        </div>

        {/* Compatibility Matches Grid - 7 columns */}
        <div className="lg:col-span-7 space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex justify-between items-center">
            <h3 className="font-bold text-lg">Compatibility Suggestions</h3>
            <span className="text-xs text-slate-500 font-medium">Auto-matched candidates</span>
          </div>

          {!hasProfile ? (
            <div className="text-center py-20 bg-slate-100/50 dark:bg-slate-900/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
              <Users className="mx-auto text-slate-500 mb-4 animate-bounce" size={32} />
              <p className="text-xs font-semibold text-slate-400">Fill and save your profile on the left to see roommate compatibility matches!</p>
            </div>
          ) : loadingMatches ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-32 rounded-xl bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : matches.length === 0 ? (
            <p className="text-xs text-slate-500 font-medium italic">No roommate matches found at this moment.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {matches.map((item) => (
                <div
                  key={item.profile.id}
                  className="glass-panel p-5 border border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl">
                    Match {item.matchPercentage}%
                  </div>

                  <div className="flex items-center space-x-4">
                    <img
                      src={item.profile.user.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                      alt={item.profile.user.name}
                      className="w-16 h-16 rounded-full border border-indigo-500/40 object-cover"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.profile.user.name}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.profile.age} yrs • {item.profile.college}</p>
                      <div className="flex flex-wrap gap-1 mt-2 text-[9px] font-bold text-slate-400">
                        <span className="bg-slate-800 px-2 py-0.5 rounded">Budget: ₹{item.profile.budget}</span>
                        <span className="bg-slate-800 px-2 py-0.5 rounded">Study: {item.profile.studyHours}</span>
                        <span className="bg-slate-800 px-2 py-0.5 rounded">Clean: {item.profile.cleanliness}</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full sm:w-auto pt-3 sm:pt-0">
                    <button
                      onClick={() => startRoommateChat(item.profile.userId)}
                      className="w-full sm:w-auto glass-btn px-4 py-2 text-xs font-bold flex items-center justify-center space-x-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600"
                    >
                      <MessageSquare size={14} />
                      <span>Chat Connection</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoommateFinderPage;
