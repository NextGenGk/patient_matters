import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { verifyClerkUser } from '@/lib/clerk-verify';

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const kindeUser = await verifyClerkUser();

    if (!kindeUser) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing payment verification details' },
        { status: 400 }
      );
    }

    // Support local sandbox mock orders only outside production
    if (razorpay_order_id.startsWith('order_mock_')) {
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { error: 'Mock payment orders are disabled in production' },
          { status: 400 }
        );
      }
      return NextResponse.json({
        success: true,
        message: 'Mock payment verified successfully',
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id,
      });
    }

    // Verify signature using constant-time comparison
    const rawSecret = process.env.RAZORPAY_KEY_SECRET || '';
    const cleanSecret = rawSecret.split(' ')[0].trim();
    if (!cleanSecret) {
      return NextResponse.json(
        { error: 'Payment gateway secret not configured' },
        { status: 500 }
      );
    }

    const generatedSignature = crypto
      .createHmac('sha256', cleanSecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuffer = Buffer.from(String(razorpay_signature), 'utf8');
    const expectedBuffer = Buffer.from(generatedSignature, 'utf8');
    const signatureValid =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!signatureValid) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully',
      payment_id: razorpay_payment_id,
      order_id: razorpay_order_id,
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}
