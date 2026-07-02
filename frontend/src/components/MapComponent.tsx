'use client';

import React, { useEffect, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Property {
  id: string;
  name: string;
  rent: number;
  latitude: number;
  longitude: number;
  type: string;
}

interface MapComponentProps {
  properties: Property[];
  center: [number, number];
  onSelectProperty?: (propertyId: string) => void;
  showEssentials?: boolean;
}

const MapComponent: React.FC<MapComponentProps> = ({
  properties,
  center,
  onSelectProperty,
  showEssentials = false,
}) => {
  const [map, setMap] = useState<L.Map | null>(null);

  useEffect(() => {
    // Check if element with id='map' exists
    const container = L.DomUtil.get('map-container');
    if (!container) return;

    // Initialize Leaflet map
    const leafMap = L.map('map-container').setView(center, 13);

    // Dark styled maps tiles for premium look
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap, © CartoDB',
      maxZoom: 19,
    }).addTo(leafMap);

    setMap(leafMap);

    return () => {
      leafMap.remove();
    };
  }, []);

  // Update map center if it changes
  useEffect(() => {
    if (map) {
      map.setView(center, 13);
    }
  }, [center, map]);

  // Update property markers
  useEffect(() => {
    if (!map) return;

    // Clear old markers (by tracking layer group)
    const markersGroup = L.layerGroup().addTo(map);

    properties.forEach((prop) => {
      // Color-coding marker by type
      let markerColor = 'bg-indigo-500';
      if (prop.type === 'PG') markerColor = 'bg-violet-500';
      else if (prop.type === 'HOSTEL') markerColor = 'bg-rose-500';
      else if (prop.type === 'APARTMENT') markerColor = 'bg-emerald-500';

      // HTML custom DivIcon
      const customIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: `<div class="w-8 h-8 rounded-full ${markerColor} text-white flex items-center justify-center font-bold border-2 border-white shadow-lg text-xs leading-none relative transform -translate-x-1/2 -translate-y-1/2">
                 <span>₹${Math.round(prop.rent / 1000)}k</span>
                 <div class="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1 w-0 h-0 border-t-[6px] border-t-indigo-500 border-x-[5px] border-x-transparent"></div>
               </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([prop.latitude, prop.longitude], { icon: customIcon })
        .addTo(markersGroup)
        .bindPopup(`
          <div class="p-1 max-w-[180px]">
            <h4 class="font-bold text-xs text-slate-800">${prop.name}</h4>
            <p class="text-[11px] text-slate-600 mt-1 font-semibold">Rent: ₹${prop.rent}/mo</p>
            <button class="mt-2 bg-indigo-600 text-white text-[10px] px-2 py-1 rounded font-medium w-full text-center hover:bg-indigo-700 transition" id="popup-btn-${prop.id}">
              View Details
            </button>
          </div>
        `);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`popup-btn-${prop.id}`);
        if (btn && onSelectProperty) {
          btn.addEventListener('click', () => {
            onSelectProperty(prop.id);
          });
        }
      });
    });

    // Plot mock Nearby Essentials if enabled
    if (showEssentials) {
      const essentials = [
        { name: 'Metro Station', type: 'metro', coords: [center[0] + 0.004, center[1] - 0.003], color: 'bg-teal-500', icon: '🚇' },
        { name: 'City Hospital', type: 'hospital', coords: [center[0] - 0.005, center[1] + 0.006], color: 'bg-red-500', icon: '🏥' },
        { name: 'Daily Fresh Grocery', type: 'grocery', coords: [center[0] + 0.002, center[1] + 0.002], color: 'bg-amber-500', icon: '🛒' },
        { name: 'Gold Gym', type: 'gym', coords: [center[0] - 0.003, center[1] - 0.005], color: 'bg-blue-500', icon: '🏋️' },
        { name: 'Starbucks Cafe', type: 'cafe', coords: [center[0] + 0.001, center[1] - 0.006], color: 'bg-orange-500', icon: '☕' },
      ];

      essentials.forEach((item) => {
        const essIcon = L.divIcon({
          className: 'custom-leaflet-icon-ess',
          html: `<div class="w-6 h-6 rounded-full ${item.color} text-white flex items-center justify-center border-2 border-white shadow-lg text-[10px] transform -translate-x-1/2 -translate-y-1/2">
                   <span>${item.icon}</span>
                 </div>`,
          iconSize: [24, 24],
        });

        L.marker(item.coords as [number, number], { icon: essIcon })
          .addTo(markersGroup)
          .bindPopup(`<span class="font-semibold text-xs text-slate-800">${item.name} (${item.type})</span>`);
      });
    }

    return () => {
      markersGroup.remove();
    };
  }, [properties, map, showEssentials]);

  return <div id="map-container" className="w-full h-full min-h-[350px] relative z-10" />;
};

export default MapComponent;
