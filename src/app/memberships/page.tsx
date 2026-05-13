'use client';

import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import { Membership } from '@/lib/types';
import { Plus, Trash2, ExternalLink, Edit3, Save, X, Star, Globe } from 'lucide-react';

const PRESETS = [
  { name: 'Migros Cumulus', urls: ['https://www.migros.ch/de/cumulus.html'] },
  { name: 'Coop Supercard', urls: ['https://www.coop.ch/de/services/supercard.html'] },
  { name: 'SBB Halbtax / GA', urls: ['https://www.sbb.ch/de/abos-billette/abonnemente.html'] },
  { name: 'Amazon Prime', urls: ['https://www.amazon.de/deals', 'https://www.amazon.de/prime'] },
  { name: 'Digitec/Galaxus Vorteil', urls: ['https://www.digitec.ch/de/page/angebote-748'] },
  { name: 'Interdiscount Club', urls: ['https://www.interdiscount.ch/de/angebote'] },
  { name: 'Manor Card', urls: ['https://www.manor.ch/de/aktionen'] },
  { name: 'IKEA Family', urls: ['https://www.ikea.com/ch/de/ikea-family/'] },
  { name: 'Booking.com Genius', urls: ['https://www.booking.com/genius.html'] },
  { name: 'Hotels.com Rewards', urls: ['https://www.hotels.com/hotel-deals/'] },
];

function MembershipForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Membership;
  onSave: (m: Membership) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [urls, setUrls] = useState<string[]>(initial?.urls || ['']);
  const [notes, setNotes] = useState(initial?.notes || '');

  const addUrl = () => setUrls([...urls, '']);
  const updateUrl = (i: number, val: string) => setUrls(urls.map((u, idx) => (idx === i ? val : u)));
  const removeUrl = (i: number) => setUrls(urls.filter((_, idx) => idx !== i));

  const handleSave = () => {
    const validUrls = urls.filter((u) => u.trim());
    if (!name.trim() || validUrls.length === 0) return;
    onSave({
      id: initial?.id || crypto.randomUUID(),
      name: name.trim(),
      description: description.trim() || undefined,
      urls: validUrls,
      notes: notes.trim() || undefined,
      createdAt: initial?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <div className="bg-white rounded-xl border border-blue-200 p-5 shadow-sm space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name des Programms *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="z.B. Migros Cumulus, Amazon Prime, ..."
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Beschreibung (optional)</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="z.B. Schweizer Treueprogramm"
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          URLs (Angebots- / Vorteilsseiten) *
        </label>
        <div className="space-y-2">
          {urls.map((url, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => updateUrl(i, e.target.value)}
                placeholder="https://..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none font-mono"
              />
              {urls.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeUrl(i)}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addUrl}
          className="mt-2 text-sm text-blue-500 hover:text-blue-700 flex items-center gap-1"
        >
          <Plus size={14} />
          Weitere URL hinzufügen
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notizen (optional)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="z.B. Mitgliedsnummer, spezielle Konditionen..."
          rows={2}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none resize-none"
        />
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50"
        >
          Abbrechen
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!name.trim() || urls.filter((u) => u.trim()).length === 0}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400"
        >
          <Save size={15} />
          Speichern
        </button>
      </div>
    </div>
  );
}

export default function MembershipsPage() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    setMemberships(storage.getMemberships());
  }, []);

  const save = (updated: Membership[]) => {
    setMemberships(updated);
    storage.saveMemberships(updated);
  };

  const handleAdd = (m: Membership) => {
    save([...memberships, m]);
    setShowForm(false);
  };

  const handleEdit = (m: Membership) => {
    save(memberships.map((x) => (x.id === m.id ? m : x)));
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Mitgliedschaft wirklich löschen?')) {
      save(memberships.filter((m) => m.id !== id));
    }
  };

  const addPreset = (preset: (typeof PRESETS)[0]) => {
    const exists = memberships.some((m) => m.name === preset.name);
    if (exists) return;
    save([
      ...memberships,
      {
        id: crypto.randomUUID(),
        name: preset.name,
        urls: preset.urls,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mitgliedschaften & Vorteilsprogramme</h1>
        <p className="text-gray-500 text-sm mt-1">
          Hinterlege deine Mitgliedschaften mit den relevanten URLs. Diese werden bei jeder Suche
          zuerst überprüft.
        </p>
      </div>

      {/* Quick presets */}
      <div className="bg-blue-50 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-blue-800 mb-3 flex items-center gap-2">
          <Star size={14} />
          Schnell-Vorlagen (Schweiz & International)
        </h2>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const added = memberships.some((m) => m.name === p.name);
            return (
              <button
                key={p.name}
                onClick={() => addPreset(p)}
                disabled={added}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  added
                    ? 'bg-green-100 border-green-300 text-green-700 cursor-default'
                    : 'bg-white border-blue-200 text-blue-700 hover:bg-blue-100'
                }`}
              >
                {added ? '✓ ' : '+ '}
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Existing memberships */}
      {memberships.length > 0 && (
        <div className="space-y-3">
          {memberships.map((m) =>
            editingId === m.id ? (
              <MembershipForm
                key={m.id}
                initial={m}
                onSave={handleEdit}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div
                key={m.id}
                className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-4 hover:shadow-sm transition-shadow"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <Star size={18} className="text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900">{m.name}</div>
                  {m.description && (
                    <div className="text-xs text-gray-500 mt-0.5">{m.description}</div>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.urls.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-600 hover:underline bg-blue-50 px-2 py-1 rounded-md"
                      >
                        <Globe size={10} />
                        {new URL(url).hostname}
                        <ExternalLink size={9} />
                      </a>
                    ))}
                  </div>
                  {m.notes && (
                    <div className="mt-1.5 text-xs text-gray-400 italic">{m.notes}</div>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => setEditingId(m.id)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {memberships.length === 0 && !showForm && (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
          <Star size={40} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">Noch keine Mitgliedschaften hinterlegt</p>
          <p className="text-sm text-gray-400 mt-1">
            Füge Vorteilsprogramme hinzu, damit der DealFinder zuerst dort sucht
          </p>
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <MembershipForm onSave={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-blue-300 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors font-medium"
        >
          <Plus size={18} />
          Mitgliedschaft manuell hinzufügen
        </button>
      )}
    </div>
  );
}
