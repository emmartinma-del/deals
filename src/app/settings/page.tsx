'use client';

import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import { AppSettings } from '@/lib/types';
import { Save, Key, CheckCircle, Eye, EyeOff, AlertTriangle, Info } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>({
    defaultCurrency: 'CHF',
    defaultCountry: 'CH',
  });
  const [anthropicKey, setAnthropicKey] = useState('');
  const [serperKey, setSerperKey] = useState('');
  const [showAnthropicKey, setShowAnthropicKey] = useState(false);
  const [showSerperKey, setShowSerperKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const s = storage.getSettings();
    setSettings(s);
    setAnthropicKey(s.anthropicApiKey || '');
    setSerperKey(s.serperApiKey || '');
  }, []);

  const handleSave = () => {
    const updated = {
      ...settings,
      anthropicApiKey: anthropicKey.trim() || undefined,
      serperApiKey: serperKey.trim() || undefined,
    };
    storage.saveSettings(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Einstellungen</h1>
        <p className="text-gray-500 text-sm mt-1">
          API-Schlüssel und allgemeine Präferenzen
        </p>
      </div>

      {/* API Keys section */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <Key size={17} />
          API-Schlüssel
        </h2>

        <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800">
          <div className="flex items-start gap-2">
            <Info size={15} className="mt-0.5 shrink-0" />
            <div>
              <strong>Anthropic API Key</strong> ist erforderlich für die KI-Analyse der Deals.
              Erstelle einen unter{' '}
              <a
                href="https://console.anthropic.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                console.anthropic.com
              </a>
              .
              <br />
              <strong className="mt-1 block">Serper API Key</strong> (optional) ermöglicht
              Google-Suche für öffentliche Deals.{' '}
              <a
                href="https://serper.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                serper.dev
              </a>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span>
            API-Schlüssel werden nur lokal in deinem Browser gespeichert. Trage sie alternativ
            als Umgebungsvariablen <code className="font-mono">ANTHROPIC_API_KEY</code> und{' '}
            <code className="font-mono">SERPER_API_KEY</code> in der <code>.env.local</code> Datei ein.
          </span>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Anthropic API Key *
          </label>
          <div className="flex gap-2">
            <input
              type={showAnthropicKey ? 'text' : 'password'}
              value={anthropicKey}
              onChange={(e) => setAnthropicKey(e.target.value)}
              placeholder="sk-ant-..."
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowAnthropicKey(!showAnthropicKey)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50"
            >
              {showAnthropicKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Serper API Key (für öffentliche Websuche)
          </label>
          <div className="flex gap-2">
            <input
              type={showSerperKey ? 'text' : 'password'}
              value={serperKey}
              onChange={(e) => setSerperKey(e.target.value)}
              placeholder="Optional"
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowSerperKey(!showSerperKey)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50"
            >
              {showSerperKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Ohne Serper-Key werden nur Mitgliedschafts-URLs und die KI-Analyse genutzt
          </p>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Standard-Einstellungen</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Standard-Währung
            </label>
            <select
              value={settings.defaultCurrency}
              onChange={(e) =>
                setSettings({ ...settings, defaultCurrency: e.target.value as AppSettings['defaultCurrency'] })
              }
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none bg-white"
            >
              <option value="CHF">CHF (Schweizer Franken)</option>
              <option value="EUR">EUR (Euro)</option>
              <option value="USD">USD (US-Dollar)</option>
              <option value="GBP">GBP (Britisches Pfund)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Standard-Region
            </label>
            <select
              value={settings.defaultCountry}
              onChange={(e) =>
                setSettings({ ...settings, defaultCountry: e.target.value as AppSettings['defaultCountry'] })
              }
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none bg-white"
            >
              <option value="CH">🇨🇭 Schweiz</option>
              <option value="DE">🇩🇪 Deutschland</option>
              <option value="AT">🇦🇹 Österreich</option>
              <option value="INT">🌍 International</option>
            </select>
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
          saved
            ? 'bg-green-500 text-white'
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
            Einstellungen speichern
          </>
        )}
      </button>
    </div>
  );
}
