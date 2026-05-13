export type DealType = 'public' | 'membership' | 'registration_required' | 'newsletter_required';

export type DealCategory = 'product' | 'service' | 'travel' | 'subscription' | 'other';

export interface Membership {
  id: string;
  name: string;
  description?: string;
  urls: string[];
  notes?: string;
  createdAt: string;
}

export interface UserProfile {
  email: string;
  preferredName?: string;
  notes?: string;
  createdAt: string;
}

export interface SearchQuery {
  query: string;
  category?: DealCategory;
  maxBudget?: number;
  currency?: 'CHF' | 'EUR' | 'USD' | 'GBP';
  country?: 'CH' | 'DE' | 'AT' | 'INT';
  additionalNotes?: string;
  userEmail?: string;
  membershipIds?: string[];
}

export interface DealCondition {
  type: 'registration' | 'newsletter' | 'time_limit' | 'minimum_purchase' | 'membership' | 'code' | 'other';
  description: string;
  mandatory: boolean;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  originalPrice?: number;
  discountedPrice?: number;
  discountPercent?: number;
  currency: string;
  dealType: DealType;
  category: DealCategory;
  sourceUrl: string;
  sourceName: string;
  membershipId?: string;
  membershipName?: string;
  validUntil?: string;
  promoCode?: string;
  conditions: DealCondition[];
  trustScore: number; // 1-10
  additionalCosts?: string;
  registrationRequired: boolean;
  newsletterRequired: boolean;
  newsletterUnsubscribeInfo?: string;
  risks?: string[];
  highlights?: string[];
  rawContent?: string;
  foundAt: string;
}

export interface SearchResult {
  query: SearchQuery;
  deals: Deal[];
  membershipDealsCount: number;
  publicDealsCount: number;
  searchedAt: string;
  membershipUrlsSearched: string[];
  errors?: string[];
}

export interface ApprovalRequest {
  type: 'registration' | 'newsletter';
  deal: Deal;
  userEmail: string;
  newsletterMandatory?: boolean;
}

export interface AppSettings {
  defaultCurrency: 'CHF' | 'EUR' | 'USD' | 'GBP';
  defaultCountry: 'CH' | 'DE' | 'AT' | 'INT';
  anthropicApiKey?: string;
  serperApiKey?: string;
}
