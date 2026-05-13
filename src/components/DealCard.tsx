'use client';

import { Deal } from '@/lib/types';
import { useState } from 'react';
import {
  ExternalLink,
  AlertTriangle,
  CheckCircle,
  Star,
  Clock,
  Tag,
  Mail,
  UserPlus,
  Newspaper,
  ChevronDown,
  ChevronUp,
  Shield,
} from 'lucide-react';

interface DealCardProps {
  deal: Deal;
  onRequestApproval?: (deal: Deal, type: 'registration' | 'newsletter') => void;
}

const dealTypeMeta = {
  public: { label: 'Öffentlicher Deal', color: 'bg-green-100 text-green-800', icon: '🌐' },
  membership: { label: 'Mitgliedschafts-Deal', color: 'bg-blue-100 text-blue-800', icon: '⭐' },
  registration_required: { label: 'Registrierung erforderlich', color: 'bg-yellow-100 text-yellow-800', icon: '👤' },
  newsletter_required: { label: 'Newsletter Pflicht', color: 'bg-orange-100 text-orange-800', icon: '📰' },
};

const riskColors = {
  low: 'text-green-600',
  medium: 'text-yellow-600',
  high: 'text-red-600',
};

function TrustBadge({ score }: { score: number }) {
  const color =
    score >= 8 ? 'bg-green-100 text-green-700' : score >= 5 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700';
  const label = score >= 8 ? 'Vertrauenswürdig' : score >= 5 ? 'Mittel' : 'Vorsicht';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>
      <Shield size={11} />
      {label} ({score}/10)
    </span>
  );
}

export default function DealCard({ deal, onRequestApproval }: DealCardProps) {
  const [expanded, setExpanded] = useState(false);
  const meta = dealTypeMeta[deal.dealType];

  const savings =
    deal.originalPrice && deal.discountedPrice
      ? deal.originalPrice - deal.discountedPrice
      : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Header */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${meta.color}`}>
                <span>{meta.icon}</span>
                {meta.label}
              </span>
              {deal.membershipName && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                  <Star size={11} />
                  {deal.membershipName}
                </span>
              )}
              <TrustBadge score={deal.trustScore} />
            </div>
            <h3 className="font-semibold text-gray-900 text-base leading-snug">{deal.title}</h3>
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{deal.description}</p>
          </div>

          {/* Price box */}
          {(deal.discountedPrice || deal.discountPercent) && (
            <div className="shrink-0 text-right">
              {deal.discountPercent && (
                <div className="bg-red-500 text-white text-sm font-bold px-2 py-1 rounded-lg mb-1">
                  -{deal.discountPercent}%
                </div>
              )}
              {deal.discountedPrice && (
                <div className="text-lg font-bold text-gray-900">
                  {deal.discountedPrice} {deal.currency}
                </div>
              )}
              {deal.originalPrice && (
                <div className="text-xs text-gray-400 line-through">
                  {deal.originalPrice} {deal.currency}
                </div>
              )}
              {savings && savings > 0 && (
                <div className="text-xs text-green-600 font-medium">
                  Ersparnis: {savings.toFixed(0)} {deal.currency}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Highlights */}
        {deal.highlights && deal.highlights.length > 0 && (
          <ul className="mt-2 space-y-0.5">
            {deal.highlights.slice(0, 3).map((h, i) => (
              <li key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                <CheckCircle size={12} className="text-green-500 shrink-0" />
                {h}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Info row */}
      <div className="px-4 pb-3 flex flex-wrap gap-3 text-xs text-gray-500">
        {deal.validUntil && (
          <span className="flex items-center gap-1">
            <Clock size={12} />
            Gültig bis: {new Date(deal.validUntil).toLocaleDateString('de-CH')}
          </span>
        )}
        {deal.promoCode && (
          <span className="flex items-center gap-1 font-mono bg-gray-100 px-2 py-0.5 rounded">
            <Tag size={12} />
            {deal.promoCode}
          </span>
        )}
        {deal.additionalCosts && (
          <span className="flex items-center gap-1 text-orange-600">
            <AlertTriangle size={12} />
            {deal.additionalCosts}
          </span>
        )}
      </div>

      {/* Warning flags */}
      <div className="px-4 pb-3 flex flex-wrap gap-2">
        {deal.registrationRequired && (
          <span className="flex items-center gap-1 text-xs text-yellow-700 bg-yellow-50 px-2 py-1 rounded-md border border-yellow-200">
            <UserPlus size={12} />
            Registrierung nötig
          </span>
        )}
        {deal.newsletterRequired && (
          <span className="flex items-center gap-1 text-xs text-orange-700 bg-orange-50 px-2 py-1 rounded-md border border-orange-200">
            <Newspaper size={12} />
            Newsletter Pflicht
          </span>
        )}
        {deal.risks && deal.risks.length > 0 && (
          <span className="flex items-center gap-1 text-xs text-red-700 bg-red-50 px-2 py-1 rounded-md border border-red-200">
            <AlertTriangle size={12} />
            {deal.risks.length} Risiko{deal.risks.length > 1 ? 'en' : ''}
          </span>
        )}
      </div>

      {/* Expandable details */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3">
          {/* Conditions */}
          {deal.conditions.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Bedingungen</h4>
              <ul className="space-y-1.5">
                {deal.conditions.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs">
                    <span className={`mt-0.5 font-medium ${riskColors[c.riskLevel]}`}>
                      {c.mandatory ? '●' : '○'}
                    </span>
                    <span className="text-gray-600">
                      <span className={`font-medium ${riskColors[c.riskLevel]}`}>[{c.type}]</span>{' '}
                      {c.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Risks */}
          {deal.risks && deal.risks.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-2">Risiken & Hinweise</h4>
              <ul className="space-y-1">
                {deal.risks.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-red-600">
                    <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Newsletter unsubscribe */}
          {deal.newsletterRequired && deal.newsletterUnsubscribeInfo && (
            <div className="bg-orange-50 rounded-lg p-3 text-xs text-orange-800">
              <div className="flex items-center gap-1 font-semibold mb-1">
                <Mail size={12} />
                Newsletter-Abmeldung
              </div>
              <p>{deal.newsletterUnsubscribeInfo}</p>
            </div>
          )}

          {/* Source */}
          <div className="text-xs text-gray-400 flex items-center gap-1">
            <span>Quelle:</span>
            <a
              href={deal.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline truncate max-w-xs"
            >
              {deal.sourceName || deal.sourceUrl}
            </a>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {expanded ? 'Weniger' : 'Mehr Details'}
        </button>

        <div className="flex-1" />

        {deal.registrationRequired && onRequestApproval && (
          <button
            onClick={() => onRequestApproval(deal, 'registration')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-medium rounded-lg transition-colors"
          >
            <UserPlus size={13} />
            Registrieren (Bestätigung)
          </button>
        )}

        {deal.newsletterRequired && onRequestApproval && (
          <button
            onClick={() => onRequestApproval(deal, 'newsletter')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium rounded-lg transition-colors"
          >
            <Newspaper size={13} />
            Newsletter aktivieren
          </button>
        )}

        <a
          href={deal.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors"
        >
          <ExternalLink size={13} />
          Zum Deal
        </a>
      </div>
    </div>
  );
}
