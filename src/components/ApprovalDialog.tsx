'use client';

import { Deal } from '@/lib/types';
import { AlertTriangle, X, UserPlus, Newspaper, Shield, ExternalLink } from 'lucide-react';

interface ApprovalDialogProps {
  deal: Deal;
  type: 'registration' | 'newsletter';
  userEmail: string;
  onApprove: () => void;
  onDecline: () => void;
}

export default function ApprovalDialog({ deal, type, userEmail, onApprove, onDecline }: ApprovalDialogProps) {
  const isNewsletter = type === 'newsletter';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className={`px-6 py-4 ${isNewsletter ? 'bg-orange-50 border-b border-orange-200' : 'bg-yellow-50 border-b border-yellow-200'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isNewsletter ? 'bg-orange-100' : 'bg-yellow-100'}`}>
                {isNewsletter ? (
                  <Newspaper size={20} className="text-orange-600" />
                ) : (
                  <UserPlus size={20} className="text-yellow-600" />
                )}
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-lg">
                  {isNewsletter ? 'Newsletter-Anmeldung' : 'Registrierung erforderlich'}
                </h2>
                <p className="text-sm text-gray-500">Bestätigung benötigt</p>
              </div>
            </div>
            <button
              onClick={onDecline}
              className="p-2 hover:bg-white/50 rounded-lg text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-4">
          {/* Deal info */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="font-semibold text-gray-900 mb-1">{deal.title}</div>
            <div className="text-sm text-gray-500">{deal.sourceName}</div>
            {(deal.discountedPrice || deal.discountPercent) && (
              <div className="mt-2 text-sm font-medium text-green-700">
                {deal.discountPercent && <span className="mr-2">-{deal.discountPercent}%</span>}
                {deal.discountedPrice && <span>{deal.discountedPrice} {deal.currency}</span>}
              </div>
            )}
          </div>

          {/* What will happen */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Was passiert bei Bestätigung:</h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-sm text-gray-600">
                <Shield size={15} className="text-blue-500 mt-0.5 shrink-0" />
                <span>
                  Verwendete E-Mail: <strong className="text-gray-900">{userEmail || '(keine E-Mail hinterlegt)'}</strong>
                </span>
              </li>
              {!isNewsletter && (
                <li className="flex items-start gap-2 text-sm text-gray-600">
                  <UserPlus size={15} className="text-yellow-500 mt-0.5 shrink-0" />
                  <span>
                    Ein Konto wird auf <strong>{deal.sourceName}</strong> mit deiner E-Mail-Adresse erstellt
                  </span>
                </li>
              )}
              {isNewsletter && (
                <>
                  <li className="flex items-start gap-2 text-sm text-gray-600">
                    <Newspaper size={15} className="text-orange-500 mt-0.5 shrink-0" />
                    <span>
                      Du meldest dich für den Newsletter von <strong>{deal.sourceName}</strong> an
                    </span>
                  </li>
                  {deal.newsletterUnsubscribeInfo && (
                    <li className="flex items-start gap-2 text-sm text-gray-600">
                      <X size={15} className="text-gray-400 mt-0.5 shrink-0" />
                      <span>Abmeldung: {deal.newsletterUnsubscribeInfo}</span>
                    </li>
                  )}
                </>
              )}
              <li className="flex items-start gap-2 text-sm text-gray-600">
                <ExternalLink size={15} className="text-gray-400 mt-0.5 shrink-0" />
                <span>Du wirst zur Seite des Anbieters weitergeleitet</span>
              </li>
            </ul>
          </div>

          {/* Warning */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="text-amber-600 mt-0.5 shrink-0" />
              <div className="text-sm text-amber-800">
                {isNewsletter ? (
                  <>
                    <strong>Newsletter ist zwingend</strong> für diesen Deal erforderlich.
                    Du kannst dich nach der Nutzung des Deals wieder abmelden.
                  </>
                ) : (
                  <>
                    <strong>Keine automatische Registrierung</strong> ohne deine Bestätigung.
                    Stelle sicher, dass du die Datenschutzbestimmungen akzeptierst.
                  </>
                )}
              </div>
            </div>
          </div>

          {!userEmail && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle size={16} className="text-red-600 mt-0.5 shrink-0" />
                <div className="text-sm text-red-800">
                  <strong>Keine E-Mail hinterlegt.</strong> Bitte erst im Profil eine E-Mail-Adresse eintragen.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onDecline}
            className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
          >
            Abbrechen
          </button>
          <button
            onClick={onApprove}
            disabled={!userEmail}
            className={`flex-1 px-4 py-3 font-medium rounded-xl transition-colors ${
              userEmail
                ? isNewsletter
                  ? 'bg-orange-500 hover:bg-orange-600 text-white'
                  : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isNewsletter ? 'Newsletter aktivieren & Deal öffnen' : 'Registrieren & Deal öffnen'}
          </button>
        </div>
      </div>
    </div>
  );
}
