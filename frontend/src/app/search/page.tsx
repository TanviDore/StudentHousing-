'use client';

import React, { useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams, useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useCompare } from '@/context/CompareContext';
import { Search, MapPin, Sparkles, Filter, Check, ListFilter, Compass, ShieldCheck, Heart, Star, Layers, Activity } from 'lucide-react';
import { CITIES_AND_COLLEGES } from '@/lib/constants';

const MapComponent = dynamic(() => import('@/components/MapComponent'), { ssr: false });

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
  latitude: number;
  longitude: number;
  safetyScore: number;
  wifi: boolean;
  ac: boolean;
  parking: boolean;
  food: boolean;
  laundry: boolean;
  petFriendly: boolean;
  verified: boolean;
  images: string;
}

interface RecommendedProperty {
  property: Property;
  matchPercentage: number;
  matchingCriteria: string[];
}

const SearchBoard = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Compare Context
  const { addToCompare, compareList, removeFromCompare } = useCompare();

  // Geographic Lookup Helper for centering map on selected colleges
  const getCollegeCoords = (collegeName: string): [number, number] | null => {
    for (const city of CITIES_AND_COLLEGES) {
      const coll = city.colleges.find((c) => c.name === collegeName);
      if (coll) return [coll.lat, coll.lng];
    }
    return null;
  };

  // Initialize City & College from Query Params
  const queryCollege = searchParams.get('college') || '';
  const queryCity = searchParams.get('city') || '';
  
  // Find matching city for the selected college if only college was provided
  let initialCity = queryCity;
  if (!initialCity && queryCollege) {
    const foundCity = CITIES_AND_COLLEGES.find((c) => c.colleges.some((col) => col.name === queryCollege));
    if (foundCity) initialCity = foundCity.name;
  }

  // Calculate default map center based on selected college/city
  let initialCenter: [number, number] = [28.6912, 77.2065]; // Delhi North Campus
  if (queryCollege) {
    const coords = getCollegeCoords(queryCollege);
    if (coords) initialCenter = coords;
  } else if (initialCity) {
    const cityData = CITIES_AND_COLLEGES.find((c) => c.name === initialCity);
    if (cityData && cityData.colleges.length > 0) {
      initialCenter = [cityData.colleges[0].lat, cityData.colleges[0].lng];
    }
  }

  // Basic States
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState<[number, number]>(initialCenter);

  // Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState(initialCity);
  const [college, setCollege] = useState(queryCollege);
  const [budget, setBudget] = useState('15000');
  const [type, setType] = useState('');
  const [gender, setGender] = useState('');
  const [wifi, setWifi] = useState(false);
  const [ac, setAc] = useState(false);
  const [parking, setParking] = useState(false);
  const [food, setFood] = useState(false);
  const [laundry, setLaundry] = useState(false);
  const [petFriendly, setPetFriendly] = useState(false);
  const [sort, setSort] = useState('price_asc');

  // AI Recommendation Mode States
  const [aiMode, setAiMode] = useState(searchParams.get('ai') === 'true');
  const [aiBudget, setAiBudget] = useState('10000');
  
  // AI initial states
  const aiInitCollege = queryCollege || 'Delhi University';
  const aiInitCityData = CITIES_AND_COLLEGES.find((c) => c.colleges.some((col) => col.name === aiInitCollege)) || CITIES_AND_COLLEGES[0];
  const [aiCity, setAiCity] = useState(aiInitCityData.name);
  const [aiCollege, setAiCollege] = useState(aiInitCollege);
  
  const [aiGender, setAiGender] = useState('BOYS');
  const [aiWifi, setAiWifi] = useState(true);
  const [aiAc, setAiAc] = useState(false);
  const [aiParking, setAiParking] = useState(false);
  const [aiFood, setAiFood] = useState(true);
  const [aiLaundry, setAiLaundry] = useState(false);
  const [aiPet, setAiPet] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendedProperty[]>([]);
  const [runningAI, setRunningAI] = useState(false);

  useEffect(() => {
    fetchProperties();
  }, [city, college, budget, type, gender, wifi, ac, parking, food, laundry, petFriendly, search, sort, aiMode]);

  const fetchProperties = () => {
    setLoading(true);

    if (aiMode) {
      // Fetch recommendations based on AI inputs
      runAIRecommendations();
      return;
    }

    let query = `?sort=${sort}`;
    if (city) query += `&city=${encodeURIComponent(city)}`;
    if (college) query += `&college=${encodeURIComponent(college)}`;
    if (budget) query += `&budget=${budget}`;
    if (type) query += `&type=${type}`;
    if (gender) query += `&gender=${gender}`;
    if (wifi) query += `&wifi=true`;
    if (ac) query += `&ac=true`;
    if (parking) query += `&parking=true`;
    if (food) query += `&food=true`;
    if (laundry) query += `&laundry=true`;
    if (petFriendly) query += `&petFriendly=true`;
    if (search) query += `&search=${encodeURIComponent(search)}`;

    apiRequest(`/properties${query}`)
      .then((data: Property[]) => {
        setProperties(data);
        if (data.length > 0) {
          // Adjust map center to first matching property coords
          setMapCenter([data[0].latitude, data[0].longitude]);
        } else if (college) {
          // Centering on college coordinates even if no properties found
          const coords = getCollegeCoords(college);
          if (coords) setMapCenter(coords);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Fetch error:', err);
        setLoading(false);
      });
  };

  const runAIRecommendations = () => {
    setRunningAI(true);
    const body = {
      budget: parseFloat(aiBudget),
      college: aiCollege,
      gender: aiGender,
      amenities: {
        wifi: aiWifi,
        ac: aiAc,
        parking: aiParking,
        food: aiFood,
        laundry: aiLaundry,
        petFriendly: aiPet,
      },
    };

    apiRequest('/properties/recommendations', 'POST', body)
      .then((data: RecommendedProperty[]) => {
        setRecommendations(data);
        // Map recommendation list into the properties array for maps markers plotting
        setProperties(data.map((r) => r.property));
        if (data.length > 0) {
          setMapCenter([data[0].property.latitude, data[0].property.longitude]);
        } else if (aiCollege) {
          const coords = getCollegeCoords(aiCollege);
          if (coords) setMapCenter(coords);
        }
        setLoading(false);
        setRunningAI(false);
      })
      .catch((err) => {
        console.error('Recommendations error:', err);
        setLoading(false);
        setRunningAI(false);
      });
  };

  const handleCollegeChange = (colName: string) => {
    setCollege(colName);
    const coords = getCollegeCoords(colName);
    if (coords) {
      setMapCenter(coords);
    }
  };

  const handleAiCollegeChange = (colName: string) => {
    setAiCollege(colName);
    const coords = getCollegeCoords(colName);
    if (coords) {
      setMapCenter(coords);
    }
  };

  const handleToggleCompare = (property: Property) => {
    const isAlreadyAdded = compareList.some((p) => p.id === property.id);
    if (isAlreadyAdded) {
      removeFromCompare(property.id);
    } else {
      addToCompare(property);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 gap-0 relative bg-[#f0f7ff] text-[#0f172a]">
      {/* Sidebar Filters - 3 columns */}
      <div className="lg:col-span-3 border-r border-slate-200 dark:border-slate-800 p-6 overflow-y-auto max-h-screen bg-slate-100/50 dark:bg-slate-900/30 backdrop-blur-md">
        {/* Toggle AI recommendation mode vs standard filter search */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold">Filters</h2>
          <button
            onClick={() => setAiMode(!aiMode)}
            className={`flex items-center space-x-1 text-xs px-3 py-1.5 rounded-full font-bold transition border ${
              aiMode
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles size={12} />
            <span>{aiMode ? 'AI Rec Enabled' : 'Try AI Recs'}</span>
          </button>
        </div>

        {aiMode ? (
          /* AI Recommendation Controls */
          <div className="space-y-5 text-sm">
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Enter your student preferences. Our recommendation engine ranks matching properties.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Max Budget (₹/mo)</label>
              <input
                type="number"
                value={aiBudget}
                onChange={(e) => setAiBudget(e.target.value)}
                className="glass-input px-3 py-1.5 w-full text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Your City</label>
              <select
                value={aiCity}
                onChange={(e) => {
                  setAiCity(e.target.value);
                  setAiCollege('');
                }}
                className="glass-input px-3 py-1.5 w-full text-xs"
              >
                <option value="">Select City</option>
                {CITIES_AND_COLLEGES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Your College</label>
              <select
                value={aiCollege}
                disabled={!aiCity}
                onChange={(e) => handleAiCollegeChange(e.target.value)}
                className="glass-input px-3 py-1.5 w-full text-xs disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">{aiCity ? 'Select College' : 'Select City First'}</option>
                {CITIES_AND_COLLEGES.find((c) => c.name === aiCity)?.colleges.map((coll) => (
                  <option key={coll.name} value={coll.name}>{coll.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Gender Suitability</label>
              <select
                value={aiGender}
                onChange={(e) => setAiGender(e.target.value)}
                className="glass-input px-3 py-1.5 w-full text-xs"
              >
                <option value="BOYS">Boys</option>
                <option value="GIRLS">Girls</option>
                <option value="COED">Co-Ed</option>
              </select>
            </div>

            {/* AI Amenities checkboxes */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Required Amenities</label>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={aiWifi} onChange={() => setAiWifi(!aiWifi)} />
                  <span>Wi-Fi</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={aiAc} onChange={() => setAiAc(!aiAc)} />
                  <span>AC</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={aiFood} onChange={() => setAiFood(!aiFood)} />
                  <span>Mess Food</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={aiParking} onChange={() => setAiParking(!aiParking)} />
                  <span>Parking</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={aiLaundry} onChange={() => setAiLaundry(!aiLaundry)} />
                  <span>Laundry</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={aiPet} onChange={() => setAiPet(!aiPet)} />
                  <span>Pet Friendly</span>
                </label>
              </div>
            </div>

            <button
              onClick={runAIRecommendations}
              disabled={runningAI}
              className="w-full glass-btn py-2 text-xs font-bold flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-sky-600"
            >
              <Sparkles size={14} />
              <span>{runningAI ? 'Recommending...' : 'Apply AI recommendation'}</span>
            </button>
          </div>
        ) : (
          /* Standard Filters */
          <div className="space-y-5 text-sm">
            {/* Search Input */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Search Keywords</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="PG, single, hostel name..."
                className="glass-input px-3 py-1.5 w-full text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">City Hub</label>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setCollege('');
                }}
                className="glass-input px-3 py-1.5 w-full text-xs"
              >
                <option value="">All Cities</option>
                {CITIES_AND_COLLEGES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Near College</label>
              <select
                value={college}
                disabled={!city}
                onChange={(e) => handleCollegeChange(e.target.value)}
                className="glass-input px-3 py-1.5 w-full text-xs disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">{city ? 'All Colleges' : 'Select City First'}</option>
                {CITIES_AND_COLLEGES.find((c) => c.name === city)?.colleges.map((coll) => (
                  <option key={coll.name} value={coll.name}>{coll.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Max Rent (₹ {budget}/mo)</label>
              <input
                type="range"
                min="2000"
                max="25000"
                step="500"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Accommodation Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="glass-input px-3 py-1.5 w-full text-xs"
              >
                <option value="">Any Type</option>
                <option value="PG">PG (Paying Guest)</option>
                <option value="HOSTEL">Hostel</option>
                <option value="APARTMENT">Apartment</option>
                <option value="SHARED">Shared Room</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Gender Focus</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="glass-input px-3 py-1.5 w-full text-xs"
              >
                <option value="">Any</option>
                <option value="BOYS">Boys</option>
                <option value="GIRLS">Girls</option>
                <option value="COED">Co-Ed</option>
              </select>
            </div>

            {/* Standard Amenities checkboxes */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Amenities Included</label>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={wifi} onChange={() => setWifi(!wifi)} />
                  <span>Wi-Fi</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={ac} onChange={() => setAc(!ac)} />
                  <span>AC</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={food} onChange={() => setFood(!food)} />
                  <span>Meals Food</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={parking} onChange={() => setParking(!parking)} />
                  <span>Parking</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={laundry} onChange={() => setLaundry(!laundry)} />
                  <span>Laundry</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={petFriendly} onChange={() => setPetFriendly(!petFriendly)} />
                  <span>Pet Friendly</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Sort By</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="glass-input px-3 py-1.5 w-full text-xs"
              >
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Safety Score</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Grid Results - 5 columns */}
      <div className="lg:col-span-5 p-6 overflow-y-auto max-h-screen space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-xl font-bold">
              {aiMode ? 'AI Ranked Recommendations' : 'Student Accommodations'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">Found {properties.length} results matching criteria</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-panel p-4 h-36 animate-pulse flex space-x-4 border border-slate-200 dark:border-white/5">
                <div className="w-1/3 bg-slate-800 rounded-lg" />
                <div className="flex-grow space-y-3">
                  <div className="h-4 bg-slate-800 rounded w-3/4" />
                  <div className="h-3 bg-slate-800 rounded w-1/2" />
                  <div className="h-3 bg-slate-800 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20">
            <Compass className="mx-auto text-slate-500 mb-4 animate-spin" size={32} />
            <p className="text-sm font-semibold text-slate-400">No student accommodations found.</p>
          </div>
        ) : aiMode ? (
          /* AI Mode Recommendation List */
          <div className="space-y-4">
            {recommendations.map((rec) => {
              const firstImg = rec.property.images.split(',')[0].trim();
              const isAdded = compareList.some((c) => c.id === rec.property.id);

              return (
                <div
                  key={rec.property.id}
                  className="glass-card flex border border-slate-200/80 dark:border-white/10 overflow-hidden relative"
                >
                  <div className="absolute top-3 left-3 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow z-10">
                    Match {rec.matchPercentage}%
                  </div>

                  <div className="w-1/3 min-w-[120px] relative">
                    <img src={firstImg} alt={rec.property.name} className="w-full h-full object-cover" />
                  </div>

                  <div className="w-2/3 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">{rec.property.type}</span>
                        {/* Compare check */}
                        <label className="flex items-center space-x-1 text-[10px] text-slate-400 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isAdded}
                            onChange={() => handleToggleCompare(rec.property)}
                            className="rounded text-indigo-600 border-slate-800 bg-slate-900 focus:ring-indigo-500"
                          />
                          <span>Compare</span>
                        </label>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1 leading-snug truncate">
                        {rec.property.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1">{rec.property.nearbyCollege}</p>
                      
                      {/* Matching factors */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {rec.matchingCriteria.map((c, i) => (
                          <span key={i} className="text-[9px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1.5 py-0.5 rounded font-medium">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800 pt-3 mt-3">
                      <div>
                        <span className="text-xs font-bold text-indigo-400">₹{rec.property.rent}/mo</span>
                      </div>
                      <a
                        href={`/properties/${rec.property.id}`}
                        className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center space-x-0.5"
                      >
                        <span>View Details</span>
                        <span>→</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Standard List */
          <div className="space-y-4">
            {properties.map((prop) => {
              const firstImg = prop.images.split(',')[0].trim();
              const isAdded = compareList.some((c) => c.id === prop.id);

              return (
                <div
                  key={prop.id}
                  className="glass-card flex border border-slate-200/80 dark:border-white/10 overflow-hidden"
                >
                  <div className="w-1/3 min-w-[120px] relative">
                    <img src={firstImg} alt={prop.name} className="w-full h-full object-cover" />
                    {prop.verified && (
                      <div className="absolute top-2 left-2 bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center space-x-1 shadow">
                        <Check size={10} />
                        <span>Verified</span>
                      </div>
                    )}
                  </div>

                  <div className="w-2/3 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{prop.type} • {prop.gender}</span>
                        {/* Compare check */}
                        <label className="flex items-center space-x-1 text-[10px] text-slate-400 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isAdded}
                            onChange={() => handleToggleCompare(prop)}
                            className="rounded text-indigo-600 border-slate-800 bg-slate-900 focus:ring-indigo-500"
                          />
                          <span>Compare</span>
                        </label>
                      </div>

                      <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1 leading-snug truncate">
                        {prop.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 flex items-center">
                        <MapPin size={10} className="mr-1" />
                        <span>{prop.address}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-3 mt-3">
                      <div>
                        <span className="text-xs font-bold text-indigo-400">₹{prop.rent}/mo</span>
                      </div>
                      <div className="flex items-center space-x-3 text-xs">
                        <div className="flex items-center text-[11px] text-emerald-400 font-bold">
                          <Star size={12} className="mr-0.5 fill-emerald-400" />
                          <span>Safety {prop.safetyScore}</span>
                        </div>
                        <a
                          href={`/properties/${prop.id}`}
                          className="text-xs font-bold text-indigo-400 hover:underline"
                        >
                          Details
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Map Segment - 4 columns */}
      <div className="lg:col-span-4 h-[50vh] lg:h-screen sticky top-16 right-0 border-l border-slate-200 dark:border-slate-800 z-10 bg-slate-900">
        <MapComponent
          properties={properties}
          center={mapCenter}
          onSelectProperty={(id) => {
            router.push(`/properties/${id}`);
          }}
          showEssentials={true}
        />
      </div>
    </div>
  );
};

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs">Loading Search Board...</div>}>
      <SearchBoard />
    </Suspense>
  );
}
