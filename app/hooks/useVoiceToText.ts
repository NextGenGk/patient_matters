'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';

function getSupportedMimeType(): { mimeType: string; extension: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: 'audio/webm', extension: 'webm' };
  }
  const candidates = [
    { mimeType: 'audio/webm;codecs=opus', extension: 'webm' },
    { mimeType: 'audio/webm', extension: 'webm' },
    { mimeType: 'audio/mp4', extension: 'm4a' },
    { mimeType: 'audio/ogg;codecs=opus', extension: 'ogg' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: '', extension: 'webm' };
}

export function useVoiceToText() {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const silenceTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const cleanupAudioMonitor = useCallback(() => {
    if (silenceTimerRef.current !== null) {
      window.clearInterval(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const supported = Boolean(
        typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof MediaRecorder !== 'undefined',
      );
      setIsSupported(supported);
    }

    return () => {
      cleanupAudioMonitor();
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
        streamRef.current?.getTracks().forEach((t) => t.stop());
      } catch {
        // ignore cleanup errors
      }
    };
  }, [cleanupAudioMonitor]);

  const stopRecording = useCallback(() => {
    cleanupAudioMonitor();
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      } else {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        setIsRecording(false);
      }
    } catch {
      setIsRecording(false);
    }
  }, [cleanupAudioMonitor]);

  const startRecording = useCallback(async () => {
    if (isRecording || isTranscribing) return;

    if (typeof navigator.mediaDevices?.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
      toast.error('Voice recording requires HTTPS or localhost in a modern browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const { mimeType, extension } = getSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        cleanupAudioMonitor();
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setIsRecording(false);

        const blobType = mimeType || recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: blobType });
        chunksRef.current = [];

        if (audioBlob.size < 400) {
          toast.error('No speech detected. Please speak into your microphone.');
          return;
        }

        setIsTranscribing(true);
        try {
          const formData = new FormData();
          formData.append('audio', audioBlob, `recording.${extension}`);

          const res = await fetch('/api/speech-to-text', {
            method: 'POST',
            body: formData,
          });

          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data?.error || 'Failed to transcribe audio');
          }

          const text = String(data?.transcript || '').trim();
          if (!text) {
            toast.error('Could not hear any speech. Please try again.');
            return;
          }

          setTranscript(text);
        } catch (err: any) {
          console.error('[useVoiceToText] transcription failed:', err);
          toast.error(err?.message || 'Voice search failed. Please try again.');
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);

      // Auto-stop after ~1.8s of silence once speech is detected (or max 18s)
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          let heardSpeech = false;
          let lastLoudAt = Date.now();
          const startedAt = Date.now();

          silenceTimerRef.current = window.setInterval(() => {
            if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
              cleanupAudioMonitor();
              return;
            }
            analyser.getByteTimeDomainData(dataArray);
            let maxDev = 0;
            for (let i = 0; i < dataArray.length; i++) {
              const dev = Math.abs(dataArray[i] - 128);
              if (dev > maxDev) maxDev = dev;
            }
            const now = Date.now();
            if (maxDev > 8) {
              heardSpeech = true;
              lastLoudAt = now;
            }
            if ((heardSpeech && now - lastLoudAt > 1800) || now - startedAt > 18000) {
              stopRecording();
            }
          }, 150);
        }
      } catch {
        // Fallback: user clicks mic button again to stop
      }
    } catch (error: any) {
      console.error('[useVoiceToText] microphone error:', error);
      if (error?.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone permissions.');
      } else if (error?.name === 'NotFoundError') {
        toast.error('No microphone device found.');
      } else {
        toast.error('Unable to access microphone.');
      }
      setIsRecording(false);
    }
  }, [isRecording, isTranscribing, cleanupAudioMonitor, stopRecording]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  return {
    isRecording,
    isTranscribing,
    transcript,
    isSupported,
    startRecording,
    stopRecording,
    resetTranscript,
  };
}
