'use client';

import React, { createContext, useContext, useState } from 'react';

interface Property {
  id: string;
  name: string;
  type: string;
  rent: number;
  deposit: number;
  nearbyCollege: string;
  safetyScore: number;
  wifi: boolean;
  ac: boolean;
  parking: boolean;
  food: boolean;
  laundry: boolean;
  petFriendly: boolean;
  images: string;
  sharingType: string;
  roomType: string;
}

interface CompareContextType {
  compareList: Property[];
  addToCompare: (property: Property) => boolean;
  removeFromCompare: (propertyId: string) => void;
  clearCompare: () => void;
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [compareList, setCompareList] = useState<Property[]>([]);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  const addToCompare = (property: Property): boolean => {
    if (compareList.some((p) => p.id === property.id)) {
      return false; // already added
    }
    if (compareList.length >= 3) {
      alert('You can compare a maximum of 3 properties at once.');
      return false;
    }
    setCompareList((prev) => [...prev, property]);
    setDrawerOpen(true);
    return true;
  };

  const removeFromCompare = (propertyId: string) => {
    setCompareList((prev) => prev.filter((p) => p.id !== propertyId));
  };

  const clearCompare = () => {
    setCompareList([]);
    setDrawerOpen(false);
  };

  return (
    <CompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isDrawerOpen,
        setDrawerOpen,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
};
