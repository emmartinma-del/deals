'use client';

import { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { SearchResult } from '@/lib/types';
import { Clock, Star, Globe, Trash2, Search } from 'lucide-react';
import Link from 'next/link';

export default function HistoryPage() {
  const [history, setHistory] = useState<SearchResult[]>([]);

  useEffect(() => {
    setHistory(storage.getSearchHistory());
  }, []);

  const clear = () => {
    if (confirm('Suchverlauf wirklich löschen?')) {
      storage.saveSearchHistory([]);
      setHistory([]);
    }
  };

  if (history.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <Clock size={48} className="mx-auto text-gray-300 mb-4" />
        <h1 className="text-xl font-semibold text-gray-700">Kein Suchverlauf</h1>
        <p className="text-gray-400 text-sm mt-2">Deine bisherigen Suchen erscheinen hier.</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
        >
          <Search size={15} />
          Erste Suche starten
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suchverlauf</h1>
          <p className="text-gray-500 text-sm mt-1">{history.length} gespeicherte Suchen</p>
        </div>
        <button
          onClick={clear}
          className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 size={15} />
          Verlauf löschen
        </button>
      </div>

      <div className="space-y-3">
        {history.map((r, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 truncate">
                  &ldquo;{r.query.query}&rdquo;
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Clock size={11} />
                    {new Date(r.searchedAt).toLocaleString('de-CH')}
                  </span>
                  {r.membershipDealsCount > 0 && (
                    <span className="flex items-center gap-1 text-blue-600">
                      <Star size={11} />
                      {r.membershipDealsCount} Mitgliedschaft
                    </span>
                  )}
                  {r.publicDealsCount > 0 && (
                    <span className="flex items-center gap-1 text-green-600">
                      <Globe size={11} />
                      {r.publicDealsCount} öffentlich
                    </span>
                  )}
                </div>
                {r.deals.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.deals.slice(0, 3).map((d, j) => (
                      <span key={j} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md truncate max-w-[150px]">
                        {d.title}
                      </span>
                    ))}
                    {r.deals.length > 3 && (
                      <span className="text-xs text-gray-400">+{r.deals.length - 3} weitere</span>
                    )}
                  </div>
                )}
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-bold text-gray-800">{r.deals.length}</div>
                <div className="text-xs text-gray-400">Deals</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
