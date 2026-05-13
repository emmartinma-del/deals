import { NextRequest, NextResponse } from 'next/server';
import { searchDeals } from '@/lib/dealSearch';
import { SearchQuery } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query, memberships } = body as {
      query: SearchQuery;
      memberships: { id: string; name: string; urls: string[] }[];
    };

    if (!query?.query?.trim()) {
      return NextResponse.json({ error: 'Suchanfrage fehlt' }, { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'ANTHROPIC_API_KEY nicht konfiguriert. Bitte in den Einstellungen eintragen.' },
        { status: 503 }
      );
    }

    const result = await searchDeals(query, memberships || []);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Search error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unbekannter Fehler' },
      { status: 500 }
    );
  }
}
