"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowUp,
  Loader2,
  LocateFixed,
  MapPin,
  Mic,
  MicOff,
} from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";
import { TranslatedText } from "@/app/components/TranslatedText";
import { cn } from "@/lib/utils";

const SEARCH_PLACEHOLDERS = [
  "Describe your symptoms — e.g. stress, digestion, skin care",
  "Search by specialty: Ayurveda, Panchakarma, dermatology",
  "Try: joint pain, hair fall, sleep issues, or immunity",
  "Find verified doctors near you",
  "Ask about gut health, PCOS, or daily wellness",
];

interface DoctorSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event?: FormEvent) => void;
  isSearching?: boolean;
  location?: string;
  onLocationChange?: (location: string) => void;
  onLocationSearch?: (location: string) => void;
  isRecording?: boolean;
  isVoiceSupported?: boolean;
  onVoiceToggle?: () => void;
  placeholder?: string;
  hint?: string;
  className?: string;
}

export default function DoctorSearchBar({
  value,
  onChange,
  onSubmit,
  isSearching = false,
  location = "",
  onLocationChange,
  onLocationSearch,
  isRecording = false,
  isVoiceSupported = true,
  onVoiceToggle,
  placeholder = "Describe symptoms or doctor specialty...",
  hint = "Try: stress, digestion, skin care, joint pain",
  className,
}: DoctorSearchBarProps) {
  const [isLocating, setIsLocating] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const shimmerTexts = placeholder ? [placeholder, ...SEARCH_PLACEHOLDERS] : SEARCH_PLACEHOLDERS;

  useEffect(() => {
    if (value || isRecording || isSearching) return;
    const timer = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % shimmerTexts.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [value, isRecording, isSearching, shimmerTexts.length]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation || isLocating) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const city =
            data?.address?.city ||
            data?.address?.town ||
            data?.address?.state_district ||
            data?.address?.state ||
            "India";
          onLocationChange?.(city);
          onLocationSearch?.(city);
        } catch {
          onLocationChange?.("Raipur");
          onLocationSearch?.("Raipur");
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const canSubmit = !isSearching && (Boolean(value.trim()) || Boolean(location.trim()));

  return (
    <form onSubmit={onSubmit} className={cn("w-full max-w-[680px] mx-auto", className)}>
      <BorderBeam
        size="md"
        colorVariant="forest"
        theme="light"
        borderRadius={20}
        className="w-full"
      >
        <div
          className="relative w-full overflow-hidden rounded-[20px] bg-white/95 backdrop-blur-md text-left"
          style={{
            boxShadow:
              "inset 0 0 0 1px rgba(34, 133, 74, 0.16), inset 0 0 40px 0 rgba(228, 245, 236, 0.45), 0 14px 36px rgba(10, 46, 26, 0.08)",
          }}
        >
          <div className="flex min-h-[128px] flex-col p-[8px_10px_10px]">
            {/* Top-left recording status */}
            <div className="flex items-center justify-end gap-2">
              {isRecording && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-[11px] font-semibold text-red-600 animate-pulse">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  Listening...
                </span>
              )}
            </div>

            {/* Prompt input */}
            <div className="relative mt-2 flex-1">
              <textarea
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Tab" && !value && !isSearching && !isRecording) {
                    event.preventDefault();
                    onChange(shimmerTexts[placeholderIndex % shimmerTexts.length]);
                    return;
                  }
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    if (canSubmit) onSubmit();
                  }
                }}
                placeholder={isRecording ? "Listening to your symptoms..." : ""}
                disabled={isSearching || isRecording}
                rows={2}
                aria-label="Search doctors by symptoms or specialty"
                className="h-full w-full resize-none border-none bg-transparent px-1.5 text-[17px] leading-[24px] text-forest-900 outline-none placeholder:text-forest-700/45"
              />
              {!value && !isRecording && (
                <span
                  aria-hidden="true"
                  className="search-placeholder-shimmer pointer-events-none absolute left-1.5 top-0 text-[17px] leading-[24px]"
                >
                  {shimmerTexts[placeholderIndex % shimmerTexts.length]}
                </span>
              )}
            </div>

            {/* Bottom action chips: Location Search, Voice Mic, Submit Arrow */}
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-1.5">
              {/* Location-based search pill */}
              <div className="inline-flex h-9 min-w-0 max-w-full items-center gap-1.5 sm:gap-2 rounded-full bg-sage-100/80 pl-3 sm:pl-3.5 pr-1.5 sm:pr-2 text-[13px] font-medium text-forest-800 shadow-[inset_0_0_0_1px_rgba(34,133,74,0.12)] focus-within:bg-white focus-within:ring-2 focus-within:ring-forest-500/20">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-forest-600" />
                <input
                  type="text"
                  value={location}
                  onChange={(event) => onLocationChange?.(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      if (canSubmit) onSubmit();
                    }
                  }}
                  placeholder="City / Location"
                  aria-label="Filter by city or location"
                  className="w-[105px] sm:w-[140px] min-w-0 border-none bg-transparent text-[13.5px] sm:text-[15px] text-forest-900 outline-none placeholder:text-forest-700/50"
                />
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={isLocating}
                  title="Use current location"
                  aria-label="Detect my location"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-forest-600 hover:bg-sage-200/70 hover:text-forest-800 transition-colors"
                >
                  {isLocating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LocateFixed className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Right controls: Voice Search + Submit Arrow */}
              <div className="ml-auto flex items-center gap-1.5">
                {isVoiceSupported && onVoiceToggle && (
                  <button
                    type="button"
                    onClick={onVoiceToggle}
                    title={isRecording ? "Stop Voice Search" : "Voice Search"}
                    aria-label={isRecording ? "Stop Voice Search" : "Voice Search"}
                    className={cn(
                      "inline-flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-all",
                      isRecording
                        ? "bg-red-500 text-white animate-pulse ring-2 ring-red-200"
                        : "bg-sage-100 text-forest-700 hover:bg-sage-200 shadow-[inset_0_0_0_1px_rgba(34,133,74,0.12)]"
                    )}
                  >
                    {isRecording ? (
                      <MicOff className="h-5 w-5" />
                    ) : (
                      <Mic className="h-5 w-5" />
                    )}
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!canSubmit}
                  aria-label="Find Doctor"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest-500 text-white shadow-sm transition-all hover:bg-forest-700 disabled:bg-sage-200 disabled:text-forest-600/60"
                >
                  {isSearching ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <ArrowUp className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </BorderBeam>

      {hint && (
        <p className="mt-2.5 text-center text-[11px] text-forest-700/60">
          <TranslatedText>{hint}</TranslatedText>
        </p>
      )}
    </form>
  );
}
