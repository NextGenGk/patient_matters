// AURASUTRA-REVIEWS:public_rating_summary
import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';
import { cacheGetOrSet } from '@/lib/cache';
import { PatientCacheKeys } from '@/lib/cache/keys';

export const revalidate = 60;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  request: NextRequest,
  { params }: { params: { did: string } }
) {
  try {
    const { did } = params;
    if (!UUID_RE.test(did || '')) {
      return NextResponse.json({ success: false, error: 'Invalid doctor ID' }, { status: 400 });
    }
    const [agg] = await sql`
      SELECT
        COALESCE(ROUND(AVG(rating)::numeric,2), NULL) AS avg_rating,
        COUNT(*)::int AS total_reviews
      FROM reviews
      WHERE did = ${did} AND is_published = true
    `;
    const dist = await sql`
      SELECT rating, COUNT(*)::int AS count
      FROM reviews
      WHERE did = ${did} AND is_published = true
      GROUP BY rating
      ORDER BY rating
    `;
    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const d of dist) {
      if (d.rating >= 1 && d.rating <= 5) {
        distribution[d.rating] = d.count;
      }
    }
    return NextResponse.json(
      {
        success: true,
        avgRating: agg?.avg_rating ?? null,
        totalReviews: agg?.total_reviews ?? 0,
        distribution,
      },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    );
  } catch (e) {
    return NextResponse.json({ success: false, error: 'Failed to fetch rating summary' }, { status: 500 });
  }
}
