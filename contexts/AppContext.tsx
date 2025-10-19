'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AudioClip, Stem, Beat, UserPreferences } from '@/types';

interface AppContextType {
  // Generated clips state
  generatedClips: AudioClip[];
  setGeneratedClips: (clips: AudioClip[]) => void;
  addGeneratedClip: (clip: AudioClip) => void;
  clearGeneratedClips: () => void;

  // Uploaded stems state
  uploadedStems: Stem[];
  setUploadedStems: (stems: Stem[]) => void;
  clearUploadedStems: () => void;

  // Beat library cache
  beatLibrary: Beat[];
  setBeatLibrary: (beats: Beat[]) => void;

  // User preferences
  userPreferences: UserPreferences;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;

  // Active tab
  activeTab: 'generate' | 'deconstruct' | 'library';
  setActiveTab: (tab: 'generate' | 'deconstruct' | 'library') => void;
}

const defaultPreferences: UserPreferences = {
  defaultBpm: 128,
  defaultEnergy: 75,
  theme: 'dark',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [generatedClips, setGeneratedClips] = useState<AudioClip[]>([]);
  const [uploadedStems, setUploadedStems] = useState<Stem[]>([]);
  const [beatLibrary, setBeatLibrary] = useState<Beat[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserPreferences>(defaultPreferences);
  const [activeTab, setActiveTab] = useState<'generate' | 'deconstruct' | 'library'>('generate');

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedPrefs = localStorage.getItem('userPreferences');
    if (savedPrefs) {
      try {
        setUserPreferences({ ...defaultPreferences, ...JSON.parse(savedPrefs) });
      } catch (e) {
        console.error('Failed to parse saved preferences');
      }
    }
  }, []);

  // Save preferences to localStorage when changed
  useEffect(() => {
    localStorage.setItem('userPreferences', JSON.stringify(userPreferences));
  }, [userPreferences]);

  // Store generated clips in sessionStorage
  useEffect(() => {
    if (generatedClips.length > 0) {
      sessionStorage.setItem('generatedClips', JSON.stringify(generatedClips));
    }
  }, [generatedClips]);

  // Load clips from sessionStorage on mount
  useEffect(() => {
    const savedClips = sessionStorage.getItem('generatedClips');
    if (savedClips) {
      try {
        setGeneratedClips(JSON.parse(savedClips));
      } catch (e) {
        console.error('Failed to parse saved clips');
      }
    }
  }, []);

  const addGeneratedClip = (clip: AudioClip) => {
    setGeneratedClips(prev => [...prev, clip]);
  };

  const clearGeneratedClips = () => {
    setGeneratedClips([]);
    sessionStorage.removeItem('generatedClips');
  };

  const clearUploadedStems = () => {
    setUploadedStems([]);
  };

  const updatePreferences = (preferences: Partial<UserPreferences>) => {
    setUserPreferences(prev => ({ ...prev, ...preferences }));
  };

  const value: AppContextType = {
    generatedClips,
    setGeneratedClips,
    addGeneratedClip,
    clearGeneratedClips,
    uploadedStems,
    setUploadedStems,
    clearUploadedStems,
    beatLibrary,
    setBeatLibrary,
    userPreferences,
    updatePreferences,
    activeTab,
    setActiveTab,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
