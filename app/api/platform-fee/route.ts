import { NextResponse } from 'next/server';
import sql from '@/lib/db';
import { cacheGetOrSet } from '@/lib/cache';
import { PatientCacheKeys } from '@/lib/cache/keys';

export const revalidate = 300;

export async function GET() {
  try {
    const [feeSetting] = await sql`
      SELECT value FROM global_settings WHERE key = 'platform_fee' LIMIT 1
    `;

    const platformFee = feeSetting ? Number(feeSetting.value) : 0;

    return NextResponse.json(
      { success: true, platformFee },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } },
    );
  } catch (error: any) {
    console.error('Error fetching platform fee:', error);
    return NextResponse.json({ success: true, platformFee: 0 });
  }
}
