'use client';

import { useState } from 'react';
import { SearchQuery, Membership, DealCategory, UserProfile } from '@/lib/types';
import { Search, ChevronDown, ChevronUp, Info } from 'lucide-react';

interface SearchFormProps {
  memberships: Membership[];
  profile: UserProfile | null;
  onSearch: (query: SearchQuery) => void;
  isLoading: boolean;
}

const categories: { value: DealCategory; label: string }[] = [
  { value: 'product', label: 'Produkt' },
  { value: 'service', label: 'Dienstleistung' },
  { value: 'travel', label: 'Reise' },
  { value: 'subscription', label: 'Abo' },
  { value: 'other', label: 'Sonstiges' },
];

export default function SearchForm({ memberships, profile, onSearch, isLoading }: SearchFormProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DealCategory>('other');
  const [maxBudget, setMaxBudget] = useState('');
  const [currency, setCurrency] = useState<'CHF' | 'EUR' | 'USD' | 'GBP'>('CHF');
  const [country, setCountry] = useState<'CH' | 'DE' | 'AT' | 'INT'>('CH');
  const [notes, setNotes] = useState('');
  const [selectedMemberships, setSelectedMemberships] = useState<string[]>(memberships.map((m) => m.id));
  const [showAdvanced, setShowAdvanced] = useState(false);

  const toggleMembership = (id: string) => {
    setSelectedMemberships((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch({
      query: query.trim(),
      category,
      maxBudget: maxBudget ? parseFloat(maxBudget) : undefined,
      currency,
      country,
      additionalNotes: notes || undefined,
      userEmail: profile?.email,
      membershipIds: selectedMemberships,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Main search input */}
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <Search size={22} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Was suchst du? z.B. iPhone 15, Flug nach Tokyo, Netflix Abo, Zahnpasta..."
          className="w-full pl-12 pr-4 py-4 text-base border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:outline-none transition-colors bg-white shadow-sm"
          required
        />
      </div>

      {/* Category + Budget row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as DealCategory)}
          className="col-span-2 sm:col-span-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none bg-white"
        >
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={country}
          onChange={(e) => setCountry(e.target.value as typeof country)}
          className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none bg-white"
        >
          <option value="CH">🇨🇭 Schweiz</option>
          <option value="DE">🇩🇪 Deutschland</option>
          <option value="AT">🇦🇹 Österreich</option>
          <option value="INT">🌍 International</option>
        </select>

        <div className="flex gap-2">
          <input
            type="number"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="Max. Budget"
            min="0"
            className="flex-1 min-w-0 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none bg-white"
          />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as typeof currency)}
            className="px-2 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none bg-white"
          >
            <option>CHF</option>
            <option>EUR</option>
            <option>USD</option>
            <option>GBP</option>
          </select>
        </div>
      </div>

      {/* Email info */}
      {profile?.email && (
        <div className="flex items-center gap-2 text-xs text-gray-500 bg-blue-50 px-3 py-2 rounded-lg">
          <Info size={13} className="text-blue-400" />
          Registrierungen verwenden: <strong className="text-blue-700">{profile.email}</strong>
        </div>
      )}
      {!profile?.email && (
        <div className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 px-3 py-2 rounded-lg">
          <Info size={13} />
          Kein Profil hinterlegt. Registrierungen für Deals sind eingeschränkt.{' '}
          <a href="/profile" className="underline font-medium">Profil anlegen →</a>
        </div>
      )}

      {/* Advanced options toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
      >
        {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        Erweiterte Optionen
        {memberships.length > 0 && (
          <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
            {selectedMemberships.length}/{memberships.length} Mitgliedschaften
          </span>
        )}
      </button>

      {showAdvanced && (
        <div className="space-y-4 bg-gray-50 rounded-xl p-4">
          {/* Memberships selection */}
          {memberships.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Mitgliedschaften & Vorteilsprogramme
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {memberships.map((m) => (
                  <label
                    key={m.id}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedMemberships.includes(m.id)
                        ? 'border-blue-300 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedMemberships.includes(m.id)}
                      onChange={() => toggleMembership(m.id)}
                      className="rounded text-blue-500"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{m.name}</div>
                      <div className="text-xs text-gray-400">{m.urls.length} URL{m.urls.length !== 1 ? 's' : ''}</div>
                    </div>
                  </label>
                ))}
              </div>
              {memberships.length === 0 && (
                <p className="text-sm text-gray-400">
                  Keine Mitgliedschaften hinterlegt.{' '}
                  <a href="/memberships" className="text-blue-500 underline">Jetzt hinzufügen →</a>
                </p>
              )}
            </div>
          )}

          {memberships.length === 0 && (
            <div className="text-sm text-gray-500">
              Noch keine Mitgliedschaften hinterlegt.{' '}
              <a href="/memberships" className="text-blue-500 underline font-medium">Jetzt hinzufügen →</a>
            </div>
          )}

          {/* Additional notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Optionale Hinweise / Einschränkungen
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="z.B. Nur Lieferung in die Schweiz, keine Kreditkarte, Gutschein bevorzugt..."
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none resize-none bg-white"
            />
          </div>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading || !query.trim()}
        className={`w-full py-4 rounded-2xl font-semibold text-base transition-all ${
          isLoading || !query.trim()
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white shadow-md shadow-blue-200'
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Suche läuft...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Search size={18} />
            Beste Deals finden
          </span>
        )}
      </button>
    </form>
  );
}
