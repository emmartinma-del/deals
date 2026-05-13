'use client';

import { useState, useEffect, useCallback } from 'react';
import SearchForm from '@/components/SearchForm';
import DealCard from '@/components/DealCard';
import ApprovalDialog from '@/components/ApprovalDialog';
import { storage } from '@/lib/storage';
import { Membership, UserProfile, SearchResult, Deal } from '@/lib/types';
import {
  AlertCircle,
  CheckCircle,
  Star,
  Globe,
  BarChart3,
  ExternalLink,
  Clock,
  Info,
} from 'lucide-react';

interface ApprovalState {
  deal: Deal;
  type: 'registration' | 'newsletter';
}

export default function HomePage() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [approval, setApproval] = useState<ApprovalState | null>(null);
  const [sortBy, setSortBy] = useState<'trust' | 'price' | 'discount' | 'type'>('type');

  useEffect(() => {
    setMemberships(storage.getMemberships());
    setProfile(storage.getProfile());
  }, []);

  const handleSearch = useCallback(async (query: import('@/lib/types').SearchQuery) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          memberships: memberships.map((m) => ({
            id: m.id,
            name: m.name,
            urls: m.urls,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Suche fehlgeschlagen');
        return;
      }

      setResult(data);
      storage.addSearchResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Netzwerkfehler');
    } finally {
      setIsLoading(false);
    }
  }, [memberships]);

  const sortedDeals = result
    ? [...result.deals].sort((a, b) => {
        if (sortBy === 'trust') return b.trustScore - a.trustScore;
        if (sortBy === 'price') {
          const priceA = a.discountedPrice ?? a.originalPrice ?? 999999;
          const priceB = b.discountedPrice ?? b.originalPrice ?? 999999;
          return priceA - priceB;
        }
        if (sortBy === 'discount') {
          return (b.discountPercent ?? 0) - (a.discountPercent ?? 0);
        }
        // type: membership first
        const typeOrder = { membership: 0, public: 1, registration_required: 2, newsletter_required: 3 };
        return (typeOrder[a.dealType] ?? 4) - (typeOrder[b.dealType] ?? 4);
      })
    : [];

  const handleApprovalConfirm = () => {
    if (!approval) return;
    window.open(approval.deal.sourceUrl, '_blank');
    setApproval(null);
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center pt-4 pb-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
          🎯 Persönlicher Deal-Finder
        </h1>
        <p className="text-gray-500 text-base max-w-2xl mx-auto">
          Durchsucht zuerst deine Mitgliedschaften & Vorteilsprogramme, dann das öffentliche
          Internet – für die besten Deals in der Schweiz und weltweit.
        </p>
        {memberships.length > 0 && (
          <div className="mt-3 flex items-center justify-center gap-2 text-sm text-blue-600">
            <Star size={15} />
            {memberships.length} Mitgliedschaft{memberships.length !== 1 ? 'en' : ''} hinterlegt
          </div>
        )}
      </div>

      {/* Search form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <SearchForm
          memberships={memberships}
          profile={profile}
          onSearch={handleSearch}
          isLoading={isLoading}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <div className="font-medium">Fehler bei der Suche</div>
            <div className="text-sm mt-0.5">{error}</div>
          </div>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Durchsuche Mitgliedschaften & Web...</p>
          <p className="text-gray-400 text-sm mt-1">Das kann einige Sekunden dauern</p>
        </div>
      )}

      {/* Results */}
      {result && !isLoading && (
        <div className="space-y-4">
          {/* Stats bar */}
          <div className="flex flex-wrap items-center gap-3 justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-sm text-gray-600">
                <BarChart3 size={15} className="text-blue-500" />
                <strong>{result.deals.length}</strong> Deals gefunden
              </div>
              {result.membershipDealsCount > 0 && (
                <div className="flex items-center gap-1.5 text-sm text-blue-700">
                  <Star size={14} />
                  {result.membershipDealsCount} über Mitgliedschaft
                </div>
              )}
              {result.publicDealsCount > 0 && (
                <div className="flex items-center gap-1.5 text-sm text-green-700">
                  <Globe size={14} />
                  {result.publicDealsCount} öffentlich
                </div>
              )}
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Clock size={12} />
                {new Date(result.searchedAt).toLocaleTimeString('de-CH')}
              </div>
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:border-blue-400"
            >
              <option value="type">Sortierung: Typ</option>
              <option value="trust">Sortierung: Vertrauen</option>
              <option value="discount">Sortierung: Rabatt</option>
              <option value="price">Sortierung: Preis</option>
            </select>
          </div>

          {/* URLs searched transparency */}
          {result.membershipUrlsSearched.length > 0 && (
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-blue-800 mb-2">
                <Info size={15} />
                Durchsuchte Mitgliedschafts-URLs
              </div>
              <div className="flex flex-wrap gap-2">
                {result.membershipUrlsSearched.map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-600 hover:underline bg-blue-100 px-2 py-1 rounded-md"
                  >
                    <ExternalLink size={11} />
                    {new URL(url).hostname}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Errors from search */}
          {result.errors && result.errors.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-yellow-800 mb-1">
                <AlertCircle size={14} />
                Hinweise
              </div>
              {result.errors.map((e, i) => (
                <p key={i} className="text-xs text-yellow-700">
                  {e}
                </p>
              ))}
            </div>
          )}

          {/* No results */}
          {result.deals.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="font-semibold text-gray-700 mb-2">Keine Deals gefunden</h3>
              <p className="text-gray-400 text-sm max-w-md mx-auto">
                Versuche eine andere Suchanfrage oder füge weitere Mitgliedschaften hinzu.
              </p>
            </div>
          )}

          {/* Deal cards */}
          {sortedDeals.map((deal) => (
            <DealCard
              key={deal.id}
              deal={deal}
              onRequestApproval={(d, type) => setApproval({ deal: d, type })}
            />
          ))}

          {/* All good deals note */}
          {result.deals.length > 0 && (
            <div className="text-center py-4">
              <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                <CheckCircle size={15} />
                Alle {result.deals.length} Deals angezeigt
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Mitgliedschafts-Deals wurden priorisiert dargestellt
              </p>
            </div>
          )}
        </div>
      )}

      {/* Empty state / onboarding */}
      {!result && !isLoading && !error && (
        <div className="grid sm:grid-cols-3 gap-4 mt-4">
          {[
            {
              icon: '⭐',
              title: 'Mitgliedschaften hinterlegen',
              desc: 'Trage deine Vorteilsprogramme ein (Migros, SBB, Coop, Amazon Prime, etc.)',
              href: '/memberships',
            },
            {
              icon: '👤',
              title: 'Profil anlegen',
              desc: 'Deine E-Mail für eventuelle Registrierungen – damit behältst du die Kontrolle.',
              href: '/profile',
            },
            {
              icon: '🔍',
              title: 'Suche starten',
              desc: 'Gib einen Kaufwunsch ein und der DealFinder durchsucht alles für dich.',
              href: '#',
            },
          ].map((item) => (
            <a
              key={item.title}
              href={item.href}
              className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-md transition-shadow hover:border-blue-200 block"
            >
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </a>
          ))}
        </div>
      )}

      {/* Approval dialog */}
      {approval && (
        <ApprovalDialog
          deal={approval.deal}
          type={approval.type}
          userEmail={profile?.email || ''}
          onApprove={handleApprovalConfirm}
          onDecline={() => setApproval(null)}
        />
      )}
    </div>
  );
}
