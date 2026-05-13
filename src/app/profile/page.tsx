'use client';

import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import { UserProfile } from '@/lib/types';
import { Save, User, Mail, Shield, AlertTriangle, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
  const [email, setEmail] = useState('');
  const [preferredName, setPreferredName] = useState('');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const p = storage.getProfile();
    if (p) {
      setEmail(p.email || '');
      setPreferredName(p.preferredName || '');
      setNotes(p.notes || '');
    }
  }, []);

  const handleSave = () => {
    if (!email.trim()) return;
    const profile: UserProfile = {
      email: email.trim(),
      preferredName: preferredName.trim() || undefined,
      notes: notes.trim() || undefined,
      createdAt: storage.getProfile()?.createdAt || new Date().toISOString(),
    };
    storage.saveProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Eingabeprofil</h1>
        <p className="text-gray-500 text-sm mt-1">
          Deine Kontaktdaten für Registrierungen bei Deals. Keine Daten werden übermittelt ohne
          deine ausdrückliche Bestätigung.
        </p>
      </div>

      {/* Privacy box */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Shield size={18} className="text-green-600 mt-0.5 shrink-0" />
          <div className="text-sm text-green-800">
            <div className="font-semibold mb-1">Datenschutz & Transparenz</div>
            <ul className="space-y-1 text-green-700">
              <li>• Daten werden nur lokal in deinem Browser gespeichert</li>
              <li>• Keine Registrierung ohne deine ausdrückliche Bestätigung</li>
              <li>• Newsletter werden nicht aktiviert, ausser wenn zwingend nötig</li>
              <li>• Du siehst immer genau, was mit deiner E-Mail passiert</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <div className="flex items-center gap-2">
              <Mail size={15} />
              E-Mail-Adresse *
            </div>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="deine@email.ch"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
          />
          <p className="text-xs text-gray-400 mt-1">
            Wird für Registrierungen bei Deals verwendet – nur nach deiner Bestätigung
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <div className="flex items-center gap-2">
              <User size={15} />
              Name (optional)
            </div>
          </label>
          <input
            type="text"
            value={preferredName}
            onChange={(e) => setPreferredName(e.target.value)}
            placeholder="Dein Name"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Allgemeine Hinweise (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="z.B. Bevorzuge keine Kreditkarte, liefere nur in die Schweiz..."
            rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none resize-none"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={!email.trim()}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
            saved
              ? 'bg-green-500 text-white'
              : !email.trim()
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {saved ? (
            <>
              <CheckCircle size={18} />
              Gespeichert!
            </>
          ) : (
            <>
              <Save size={18} />
              Profil speichern
            </>
          )}
        </button>
      </div>

      {/* Rules reminder */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={16} className="text-amber-600 mt-0.5 shrink-0" />
          <div className="text-sm text-amber-800">
            <div className="font-semibold mb-1">Wichtige Regeln</div>
            <ul className="space-y-1 text-amber-700 text-xs">
              <li>• Keine automatische Registrierung – immer Bestätigung erforderlich</li>
              <li>• Newsletter werden NICHT aktiviert, ausser zwingend für einen Deal</li>
              <li>• Bei Pflicht-Newsletter wird dies klar ausgewiesen und Abmeldung vorbereitet</li>
              <li>• Mitgliedschafts-URLs werden zuerst geprüft, dann öffentliches Web</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
