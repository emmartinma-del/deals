import Anthropic from '@anthropic-ai/sdk';
import { SearchQuery, Deal, SearchResult, DealCondition, DealType } from './types';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface MembershipUrl {
  membershipId: string;
  membershipName: string;
  url: string;
}

async function fetchUrlContent(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DealFinder/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return '';
    const html = await response.text();
    // Strip HTML tags for cleaner text
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 4000);
  } catch {
    return '';
  }
}

async function searchPublicDeals(query: string, country: string): Promise<string> {
  const serperKey = process.env.SERPER_API_KEY;
  if (!serperKey) return '';

  try {
    const gl = country === 'CH' ? 'ch' : country === 'DE' ? 'de' : country === 'AT' ? 'at' : 'us';
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': serperKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: `${query} deal rabatt angebot promo`,
        gl,
        num: 10,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return '';
    const data = await response.json();
    const results = data.organic || [];
    if (results.length === 0) return '';
    return results
      .slice(0, 8)
      .map(
        (r: { title: string; snippet: string; link: string }) =>
          `TITLE: ${r.title}\nSNIPPET: ${r.snippet}\nURL: ${r.link}`
      )
      .join('\n\n');
  } catch {
    return '';
  }
}

// Scrape a few known Swiss/international deal aggregators as fallback
async function scrapeKnownDealSites(query: string): Promise<string> {
  const sites = [
    `https://www.toppreise.ch/suche.php?q=${encodeURIComponent(query)}&sort=pr`,
    `https://www.comparis.ch/search?q=${encodeURIComponent(query)}`,
  ];
  const results: string[] = [];
  await Promise.all(
    sites.map(async (url) => {
      const content = await fetchUrlContent(url);
      if (content) results.push(`SOURCE: ${url}\n${content.slice(0, 1500)}`);
    })
  );
  return results.join('\n\n---\n\n');
}

function buildDealPrompt(
  query: SearchQuery,
  membershipContents: { name: string; url: string; content: string }[],
  publicSearchResults: string,
  fallbackScrapeResults: string
): string {
  const membershipSection =
    membershipContents.length > 0
      ? membershipContents
          .map(
            (m) => `
--- MITGLIEDSCHAFT: ${m.name} ---
URL: ${m.url}
INHALT: ${m.content
              ? m.content
              : `URL konnte nicht geladen werden. Nutze dein Wissen über "${m.name}" und was dieses Programm typischerweise anbietet (Mitgliederrabatte, Sonderaktionen, Cashback etc.) um einen Deal zu erstellen.`}
`
          )
          .join('\n')
      : 'Keine Mitgliedschaften hinterlegt.';

  const publicSection = publicSearchResults
    ? `=== GOOGLE-SUCHERGEBNISSE ===\n${publicSearchResults}`
    : fallbackScrapeResults
    ? `=== PREISVERGLEICH-SEITEN ===\n${fallbackScrapeResults}`
    : '';

  return `Du bist ein Deal-Finder-Assistent für die Schweiz und international. Finde die besten Deals für die Suchanfrage.
Nutze IMMER dein Wissen über Schweizer und internationale Shops, Preise und Deals – auch wenn keine Live-Daten verfügbar sind.
Gib IMMER mindestens 4 relevante Deals zurück.

SUCHANFRAGE: "${query.query}"
KATEGORIE: ${query.category || 'allgemein'}
BUDGET: ${query.maxBudget ? `${query.maxBudget} ${query.currency || 'CHF'}` : 'kein Limit'}
LAND: ${query.country || 'CH'}
HINWEISE: ${query.additionalNotes || 'keine'}

=== MITGLIEDSCHAFTS-QUELLEN ===
${membershipSection}

${publicSection}

Erstelle eine JSON-Antwort. Gib NUR valides JSON zurück, keine Erklärungen davor oder danach:

{
  "deals": [
    {
      "id": "deal_1",
      "title": "Deal-Titel",
      "description": "Kurze, informative Beschreibung warum dies ein guter Deal ist",
      "originalPrice": null,
      "discountedPrice": null,
      "discountPercent": null,
      "currency": "${query.currency || 'CHF'}",
      "dealType": "public",
      "category": "${query.category || 'other'}",
      "sourceUrl": "https://...",
      "sourceName": "Name der Quelle",
      "membershipId": null,
      "membershipName": null,
      "validUntil": null,
      "promoCode": null,
      "conditions": [
        {
          "type": "registration|newsletter|time_limit|minimum_purchase|membership|code|other",
          "description": "Bedingung",
          "mandatory": true,
          "riskLevel": "low|medium|high"
        }
      ],
      "trustScore": 8,
      "additionalCosts": null,
      "registrationRequired": false,
      "newsletterRequired": false,
      "newsletterUnsubscribeInfo": null,
      "risks": [],
      "highlights": ["Warum dieser Deal gut ist"]
    }
  ],
  "summary": "Kurze Zusammenfassung"
}

Regeln:
- dealType "membership" wenn Deal von einer der hinterlegten Mitgliedschafts-URLs stammt
- dealType "registration_required" wenn ein Konto notwendig ist
- dealType "newsletter_required" wenn Newsletter zwingend für den Deal ist
- dealType "public" für alle anderen öffentlichen Deals
- trustScore 1–10: bekannte Schweizer/internationale Shops = 8–9, unbekannte = 4–6
- Priorisiere: Mitgliedschafts-Deals > öffentliche Deals ohne Registrierung > Deals mit Registrierung
- Liefere 4–8 relevante, echte Deals mit funktionierenden URLs zu realen Shops
- Preise in ${query.currency || 'CHF'} wenn bekannt, sonst null lassen
- Highlights: konkrete Vorteile nennen (z.B. "Kostenlose Lieferung", "Bestes Preis-Leistungs-Verhältnis CH")`;
}

export async function searchDeals(
  query: SearchQuery,
  memberships: { id: string; name: string; urls: string[] }[]
): Promise<SearchResult> {
  const membershipContents: { name: string; url: string; content: string; id: string }[] = [];
  const membershipUrlsSearched: string[] = [];
  const errors: string[] = [];

  // Fetch membership URL contents in parallel
  const relevantMemberships = query.membershipIds
    ? memberships.filter((m) => query.membershipIds!.includes(m.id))
    : memberships;

  const fetchPromises = relevantMemberships.flatMap((membership) =>
    membership.urls.map(async (url) => {
      membershipUrlsSearched.push(url);
      const content = await fetchUrlContent(url);
      membershipContents.push({
        id: membership.id,
        name: membership.name,
        url,
        content,
      });
    })
  );

  await Promise.all(fetchPromises);

  // Search public web (Serper) + fallback scrape in parallel
  let publicResults = '';
  let fallbackResults = '';
  try {
    [publicResults, fallbackResults] = await Promise.all([
      searchPublicDeals(query.query, query.country || 'CH'),
      scrapeKnownDealSites(query.query),
    ]);
  } catch (e) {
    errors.push(`Öffentliche Suche fehlgeschlagen: ${e instanceof Error ? e.message : 'Unbekannter Fehler'}`);
  }

  // Use Claude to analyze and extract deals
  let deals: Deal[] = [];
  try {
    const prompt = buildDealPrompt(query, membershipContents, publicResults, fallbackResults);
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      deals = (parsed.deals || []).map((d: Partial<Deal>, i: number) => ({
        ...d,
        id: d.id || `deal_${i}`,
        trustScore: d.trustScore || 5,
        dealType: (d.dealType as DealType) || 'public',
        currency: d.currency || query.currency || 'CHF',
        registrationRequired: d.registrationRequired || false,
        newsletterRequired: d.newsletterRequired || false,
        risks: d.risks || [],
        highlights: d.highlights || [],
        foundAt: new Date().toISOString(),
        conditions: ((d.conditions || []) as DealCondition[]).map((c: DealCondition) => ({
          type: c.type || 'other',
          description: c.description || '',
          mandatory: c.mandatory ?? true,
          riskLevel: c.riskLevel || 'low',
        })),
      }));
    }
  } catch (e) {
    errors.push(`KI-Analyse fehlgeschlagen: ${e instanceof Error ? e.message : 'Unbekannter Fehler'}`);
  }

  const membershipDeals = deals.filter((d) => d.dealType === 'membership');
  const publicDeals = deals.filter((d) => d.dealType !== 'membership');

  return {
    query,
    deals: [...membershipDeals, ...publicDeals],
    membershipDealsCount: membershipDeals.length,
    publicDealsCount: publicDeals.length,
    searchedAt: new Date().toISOString(),
    membershipUrlsSearched,
    errors,
  };
}
