import { NextResponse } from 'next/server';
import sql from '@/lib/db';
import { cacheGetOrSet } from '@/lib/cache';
import { PatientCacheKeys } from '@/lib/cache/keys';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const platformFee = await cacheGetOrSet(
      PatientCacheKeys.platformFee(),
      300,
      async () => {
        const [feeSetting] = await sql`
          SELECT value FROM global_settings WHERE key = 'platform_fee'
        `;
        return feeSetting ? Number(feeSetting.value) : 0;
      },
    );

    return NextResponse.json(
      { success: true, platformFee },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      },
    );
  } catch (error: any) {
    console.error('Error fetching platform fee:', error);
    // Fall back gracefully to the default platform fee of 0
    return NextResponse.json({ success: true, platformFee: 0, error: error.message });
  }
}
