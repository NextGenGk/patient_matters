'use client';

import React, { useEffect, useState } from 'react';
import { Clock, PauseCircle, MapPin, Banknote, CheckCircle2, AlertCircle } from 'lucide-react';
import { TranslatedText } from '@/app/components/TranslatedText';

export interface OfflineTokenData {
  aid: string;
  status: string;
  tokenNumber?: number | null;
  queuePosition?: number | null;
  queueStatus?: string | null;
  nowServingToken?: number | null;
  patientsAhead?: number | null;
  estimatedStartAt?: string | null;
  estimatedWaitMinutes?: number | null;
  etaSource?: string | null;
  queuePaused?: boolean;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
  cashCollectedAt?: string | null;
  doctorName?: string | null;
  clinicName?: string | null;
  clinicAddress?: string | null;
  scheduledDate?: string | null;
  consultationFee?: number | string | null;
}

function formatPaddedToken(n?: number | null): string {
  if (n == null || !Number.isFinite(Number(n))) return '---';
  return String(Number(n)).padStart(3, '0');
}

function formatCountdown(targetIso?: string | null, nowMs?: number): { label: string; expired: boolean } {
  if (!targetIso) return { label: 'Calculating...', expired: false };
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) return { label: 'Calculating...', expired: false };
  const diffSec = Math.floor((targetMs - (nowMs ?? Date.now())) / 1000);
  if (diffSec <= 0) {
    return { label: 'Due now — please be at clinic', expired: true };
  }
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  if (hrs > 0) {
    return { label: `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`, expired: false };
  }
  return { label: `${mins}m ${String(secs).padStart(2, '0')}s`, expired: false };
}

export default function OfflineTokenCard({ data }: { data: OfflineTokenData }) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setNowMs(Date.now());
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [data.estimatedStartAt]);

  const hasToken = data.tokenNumber != null;
  const ahead = Math.max(0, Number(data.patientsAhead ?? 0));
  const position = data.queuePosition ?? (hasToken ? ahead + 1 : null);
  const countdown = formatCountdown(data.estimatedStartAt, nowMs);
  const isPaid = data.paymentStatus === 'paid' || data.paymentStatus === 'completed';
  const isCash = data.paymentMethod === 'cash' || data.paymentStatus === 'pay_at_clinic';

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50/90 via-white to-sage-50 border border-emerald-200/80 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-700">
            <TranslatedText>In-Clinic OPD Token</TranslatedText>
          </span>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-3xl sm:text-4xl font-black tracking-tight text-forest-900">
              {hasToken ? `TOKEN ${formatPaddedToken(data.tokenNumber)}` : 'Awaiting Acceptance'}
            </span>
            {data.queueStatus === 'called' && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white uppercase animate-pulse">
                <TranslatedText>Your Turn</TranslatedText>
              </span>
            )}
            {data.queueStatus === 'in_consultation' && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white uppercase">
                <TranslatedText>In Consultation</TranslatedText>
              </span>
            )}
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-forest-600 block">
            <TranslatedText>Appointment Status</TranslatedText>
          </span>
          <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white border border-sage-200 text-forest-800">
            {data.status}
          </span>
        </div>
      </div>

      {data.queuePaused && (
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-800">
          <PauseCircle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            <TranslatedText>Queue is paused by the doctor — estimated arrival time may change.</TranslatedText>
          </span>
        </div>
      )}

      {!hasToken ? (
        <div className="flex items-center gap-2 rounded-xl bg-white/90 border border-sage-200 px-3.5 py-3 text-xs font-medium text-forest-700">
          <AlertCircle className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>
            <TranslatedText>Your token number and estimated arrival time will be issued automatically once the doctor accepts your appointment.</TranslatedText>
          </span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-white border border-sage-200/80 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-forest-500">
                <TranslatedText>Estimated Arrival</TranslatedText>
              </p>
              <p className="mt-1 text-base font-black text-forest-900">
                {data.estimatedStartAt
                  ? new Date(data.estimatedStartAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : '—'}
              </p>
              {data.etaSource === 'manual' && (
                <span className="text-[9px] font-semibold text-blue-600">Updated by Doctor</span>
              )}
            </div>

            <div className="rounded-xl bg-white border border-sage-200/80 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-forest-500">
                <TranslatedText>Queue Position</TranslatedText>
              </p>
              <p className="mt-1 text-base font-black text-forest-900">#{position ?? '—'}</p>
              <span className="text-[10px] font-medium text-forest-600">
                {ahead === 0 ? 'You are next' : `${ahead} ${ahead === 1 ? 'patient' : 'patients'} ahead`}
              </span>
            </div>

            <div className="rounded-xl bg-white border border-sage-200/80 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-forest-500">
                <TranslatedText>Now Serving</TranslatedText>
              </p>
              <p className="mt-1 text-base font-black text-emerald-700">
                {data.nowServingToken ? `#${formatPaddedToken(data.nowServingToken)}` : '—'}
              </p>
            </div>

            <div className="rounded-xl bg-white border border-sage-200/80 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-forest-500 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                <TranslatedText>Countdown</TranslatedText>
              </p>
              <p className={`mt-1 text-sm font-black tabular-nums ${countdown.expired ? 'text-emerald-700' : 'text-forest-900'}`}>
                {data.queuePaused ? 'Paused' : countdown.label}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 border border-sage-200/80 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-forest-700">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-semibold">
                {data.clinicName || data.doctorName || 'Clinic Visit'}
                {data.clinicAddress ? ` — ${data.clinicAddress}` : ''}
              </span>
            </div>

            <div className="flex items-center gap-1.5 font-bold">
              {isPaid ? (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isCash ? 'Pay at Clinic · PAID' : 'PAID'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-700">
                  <Banknote className="w-3.5 h-3.5" />
                  {isCash ? 'Pay at Clinic · PENDING' : 'PENDING'}
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
