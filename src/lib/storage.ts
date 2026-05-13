'use client';

import { Membership, UserProfile, SearchResult, AppSettings } from './types';

const KEYS = {
  memberships: 'dealfinder_memberships',
  profile: 'dealfinder_profile',
  searchHistory: 'dealfinder_search_history',
  settings: 'dealfinder_settings',
};

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getMemberships: (): Membership[] => safeGet(KEYS.memberships, []),
  saveMemberships: (memberships: Membership[]) => safeSet(KEYS.memberships, memberships),

  getProfile: (): UserProfile | null => safeGet(KEYS.profile, null),
  saveProfile: (profile: UserProfile) => safeSet(KEYS.profile, profile),

  getSearchHistory: (): SearchResult[] => safeGet(KEYS.searchHistory, []),
  saveSearchHistory: (history: SearchResult[]) => safeSet(KEYS.searchHistory, history),
  addSearchResult: (result: SearchResult) => {
    const history = safeGet<SearchResult[]>(KEYS.searchHistory, []);
    const updated = [result, ...history].slice(0, 20);
    safeSet(KEYS.searchHistory, updated);
  },

  getSettings: (): AppSettings =>
    safeGet(KEYS.settings, {
      defaultCurrency: 'CHF',
      defaultCountry: 'CH',
    }),
  saveSettings: (settings: AppSettings) => safeSet(KEYS.settings, settings),
};
