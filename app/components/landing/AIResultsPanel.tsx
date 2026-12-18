"use client";

import React, { useRef, useEffect, useState } from "react";
import { Award, MapPin, Star, X, User } from "lucide-react";
import { SignInButton } from "@clerk/nextjs";
import { TranslatedText } from "@/app/components/TranslatedText";
import { ActionButton } from "@/components/ui/action-button";

interface DoctorRecommendation {
  name: string;
  specialization: string;
  experience: number;
  fee: number;
  location: string;
  clinicLocation?: {
    latitude: number;
    longitude: number;
    label: string;
  } | null;
  clinicAddress?: string | null;
  avgRating: number | null;
  totalReviews: number;
  matchScore: number;
  reason: string;
  did?: string;
  profileImageUrl?: string;
}

interface DoctorReviewItem {
  reviewId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  patientName: string | null;
}

interface AIResultsPanelProps {
  doctors: DoctorRecommendation[];
  isSearching: boolean;
  onClear: () => void;
  isAuthenticated: boolean;
}

export default function AIResultsPanel({
  doctors,
  isSearching,
  onClear,
  isAuthenticated,
}: AIResultsPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [platformFee, setPlatformFee] = useState<number>(0);
  const [reviewDoctor, setReviewDoctor] = useState<DoctorRecommendation | null>(
    null,
  );
  const [reviews, setReviews] = useState<DoctorReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  const openReviewsModal = async (doctor: DoctorRecommendation) => {
    setReviewDoctor(doctor);
    setReviews([]);
    setReviewsError(null);
    if (!doctor.did) return;
    setReviewsLoading(true);
    try {
      const res = await fetch(
        `/api/doctors/${encodeURIComponent(doctor.did)}/reviews?limit=30`,
      );
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setReviews(data.items);
      } else {
        setReviewsError(data.error || "Could not load reviews.");
      }
    } catch {
      setReviewsError("Could not load reviews.");
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    async function fetchPlatformFee() {
      try {
        const response = await fetch("/api/platform-fee");
        const data = await response.json();
        if (data.success) {
          setPlatformFee(data.platformFee);
        }
      } catch (error) {
        console.error("Error fetching platform fee:", error);
      }
    }
    fetchPlatformFee();
  }, []);

  useEffect(() => {
    if (isSearching) {
      setTimeout(() => {
        panelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 50);
    } else if (doctors.length > 0) {
      setTimeout(() => {
        panelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  }, [doctors, isSearching]);

  if (doctors.length === 0 && !isSearching) return null;

  return (
    <section
      id="ai-results"
      ref={panelRef}
      className="py-16 sm:py-20 bg-[#f2faf5] relative overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-6 md:px-12 relative z-10 w-full">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-sage-200/80 pb-6">
          <div>
            <span className="pill-badge mb-3 inline-block">
              <TranslatedText>SMART DIRECTORY MATCH</TranslatedText>
            </span>
            <h2
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-forest-900 leading-[1.15] tracking-[-0.02em] mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <TranslatedText>Your Matched Specialists</TranslatedText>
            </h2>
            <p className="text-sm sm:text-base text-forest-700/80 max-w-xl leading-relaxed">
              <TranslatedText>
                Real local vetted specialists loaded from our directory, mapped
                precisely to your described issues.
              </TranslatedText>
            </p>
          </div>

          <button
            onClick={onClear}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-sage-300 bg-white text-xs font-bold text-forest-800 hover:bg-sage-50 transition-colors shadow-xs active:scale-95 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 text-forest-600" />
            <TranslatedText>Clear Search</TranslatedText>
          </button>
        </div>

        {isSearching ? (
          <div className="py-20 flex flex-col items-center justify-center bg-white rounded-[2rem] border border-sage-200/90 shadow-sm">
            <div className="w-10 h-10 border-4 border-sage-100 border-t-forest-500 rounded-full animate-spin mb-3" />
            <p className="text-base font-bold text-forest-900">
              Finding Your Best Matches...
            </p>
            <p className="text-sm text-forest-700/75 mt-1">
              Scanning verified practitioners in your area...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {doctors.map((doctor, index) => (
              <div
                key={doctor.name + index}
                onClick={() => openReviewsModal(doctor)}
                className="bg-white rounded-[1.5rem] border border-sage-200/90 hover:border-forest-400/50 shadow-[0_1px_2px_rgba(10,46,26,0.03),0_10px_24px_-16px_rgba(10,46,26,0.14)] hover:shadow-[0_16px_34px_-18px_rgba(10,46,26,0.2)] transition-all duration-300 overflow-hidden flex flex-col sm:flex-row group cursor-pointer"
              >
                {/* Compact Circular Profile Section */}
                <div className="pt-3 sm:pt-0 sm:pl-4 sm:py-3 flex flex-col items-center justify-center gap-1.5 shrink-0">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full overflow-hidden bg-sage-50 border-2 border-sage-200/90 shadow-xs shrink-0">
                    {doctor.profileImageUrl ? (
                      <img
                        src={doctor.profileImageUrl}
                        alt={doctor.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-9 h-9 text-forest-300/60" />
                      </div>
                    )}
                  </div>

                  {/* Match Badge */}
                  <span className="px-2 py-0.5 bg-forest-500 text-white rounded-full text-[9.5px] font-bold uppercase tracking-wider shadow-xs">
                    {doctor.matchScore}% MATCH
                  </span>
                </div>

                {/* Compact Info & Content Section */}
                <div className="flex-1 min-w-0 p-2.5 sm:p-3 flex flex-col justify-between gap-1.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-1 mb-0.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-forest-600 uppercase tracking-wider">
                        <Award className="w-3 h-3 text-forest-500 shrink-0" />
                        {doctor.specialization}
                      </span>
                      <span className="text-sage-300 font-bold">•</span>
                      <span className="text-[10px] font-bold text-forest-600 uppercase tracking-wider">
                        {doctor.experience} Yrs Exp
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-forest-900 tracking-tight mb-1.5 leading-snug">
                      {doctor.name}
                    </h3>

                    <div className="bg-sage-50/70 border border-sage-200/70 rounded-lg px-2.5 py-1">
                      <p className="text-[11px] font-medium text-forest-800 leading-snug italic truncate">
                        <span className="not-italic text-[9px] font-bold text-forest-700 uppercase tracking-wider mr-1.5">
                          Match:
                        </span>
                        &ldquo;{doctor.reason}&rdquo;
                      </p>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openReviewsModal(doctor);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sage-200 bg-sage-50/80 hover:bg-sage-100 hover:border-forest-400/50 text-[10.5px] font-semibold text-forest-800 transition-colors cursor-pointer"
                      >
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                        <span>
                          {doctor.avgRating != null && doctor.totalReviews > 0
                            ? `${doctor.avgRating.toFixed(1)}/5 (${doctor.totalReviews})`
                            : "0.0/5 (0)"}{" "}
                          · <TranslatedText>See all reviews</TranslatedText>
                        </span>
                      </button>

                      <a
                        href={
                          doctor.clinicLocation
                            ? `https://www.google.com/maps/search/?api=1&query=${doctor.clinicLocation.latitude},${doctor.clinicLocation.longitude}`
                            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(doctor.clinicAddress || doctor.location || "India")}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title={
                          doctor.clinicAddress ||
                          doctor.clinicLocation?.label ||
                          doctor.location ||
                          "View location on map"
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sage-200 bg-sage-50/80 hover:bg-sage-100 hover:border-forest-400/50 text-[10.5px] font-semibold text-forest-800 transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3 h-3 text-forest-600 shrink-0" />
                        <span>
                          {doctor.clinicLocation?.label ||
                            doctor.location ||
                            "India"}
                        </span>
                      </a>
                    </div>
                  </div>

                  {/* Pricing & Action Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sage-100 pt-1.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm sm:text-[15px] font-bold text-forest-900 leading-none [font-variant-numeric:tabular-nums]">
                        ₹{Number(doctor.fee + platformFee).toFixed(2)}
                      </span>
                      <span className="text-[10px] font-medium text-forest-700/70">
                        Fee (incl. platform)
                      </span>
                    </div>

                    <div onClick={(e) => e.stopPropagation()}>
                      {isAuthenticated ? (
                        <ActionButton href="/dashboard" size="sm">
                          <TranslatedText>Book Consultation</TranslatedText>
                        </ActionButton>
                      ) : (
                        <SignInButton mode="redirect">
                          <ActionButton size="sm">
                            <TranslatedText>Book Consultation</TranslatedText>
                          </ActionButton>
                        </SignInButton>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {reviewDoctor && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-950/45 backdrop-blur-xs p-4"
          onClick={() => setReviewDoctor(null)}
        >
          <div
            className="w-full max-w-lg rounded-[1.5rem] border border-sage-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[72vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-sage-100 bg-[#f2faf5]">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-full overflow-hidden bg-white border-2 border-sage-200 shadow-xs shrink-0">
                  {reviewDoctor.profileImageUrl ? (
                    <img
                      src={reviewDoctor.profileImageUrl}
                      alt={reviewDoctor.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User className="w-7 h-7 text-forest-300/60" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                    <span className="px-2 py-0.5 bg-forest-500 text-white rounded-full text-[9px] font-bold uppercase tracking-wider">
                      {reviewDoctor.matchScore}% MATCH
                    </span>
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-forest-600 truncate">
                      {reviewDoctor.specialization} • {reviewDoctor.experience} Yrs Exp
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-forest-900 leading-tight truncate">
                    {reviewDoctor.name}
                  </h3>
                  <div className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-forest-700">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>
                      {reviewDoctor.avgRating != null &&
                      reviewDoctor.totalReviews > 0
                        ? reviewDoctor.avgRating.toFixed(1)
                        : "0.0"}
                      /5 ({reviewDoctor.totalReviews ?? 0}{" "}
                      <TranslatedText>reviews</TranslatedText>)
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReviewDoctor(null)}
                aria-label="Close doctor details"
                className="p-1.5 rounded-full border border-sage-200 bg-white text-forest-700 hover:bg-sage-50 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
              {/* Full Match Rationale */}
              <div className="bg-sage-50/70 border border-sage-200/70 rounded-xl px-3.5 py-2.5">
                <span className="text-[9.5px] font-bold text-forest-700 uppercase tracking-wider block mb-0.5">
                  Match Rationale
                </span>
                <p className="text-xs sm:text-[13px] font-medium text-forest-800 leading-snug italic">
                  &ldquo;{reviewDoctor.reason}&rdquo;
                </p>
              </div>

              {/* Location, Fee & Book Action */}
              <div className="rounded-xl border border-sage-200/80 bg-white p-3.5 space-y-2.5">
                <a
                  href={
                    reviewDoctor.clinicLocation
                      ? `https://www.google.com/maps/search/?api=1&query=${reviewDoctor.clinicLocation.latitude},${reviewDoctor.clinicLocation.longitude}`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(reviewDoctor.clinicAddress || reviewDoctor.location || "India")}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  title={reviewDoctor.clinicAddress || reviewDoctor.location || "View location on map"}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-sage-200 bg-sage-50/80 hover:bg-sage-100 hover:border-forest-400/50 text-xs font-semibold text-forest-800 transition-colors cursor-pointer max-w-full"
                >
                  <MapPin className="w-3.5 h-3.5 text-forest-600 shrink-0" />
                  <span className="truncate">
                    {reviewDoctor.clinicLocation?.label ||
                      reviewDoctor.location ||
                      "India"}
                  </span>
                </a>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-sage-100">
                  <div>
                    <span className="text-[9.5px] font-bold text-forest-600/80 uppercase tracking-wider block">
                      Consultation Fee
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base sm:text-lg font-bold text-forest-900 leading-none [font-variant-numeric:tabular-nums]">
                        ₹{Number(reviewDoctor.fee + platformFee).toFixed(2)}
                      </span>
                      {platformFee > 0 && (
                        <span className="text-[10px] font-medium text-forest-700/70">
                          Includes platform fee
                        </span>
                      )}
                    </div>
                  </div>

                  {isAuthenticated ? (
                    <ActionButton href="/dashboard" size="sm">
                      <TranslatedText>Book Consultation</TranslatedText>
                    </ActionButton>
                  ) : (
                    <SignInButton mode="redirect">
                      <ActionButton size="sm">
                        <TranslatedText>Book Consultation</TranslatedText>
                      </ActionButton>
                    </SignInButton>
                  )}
                </div>
              </div>

              {/* Patient Reviews */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-forest-700 mb-2">
                  <TranslatedText>Patient Reviews</TranslatedText>
                </h4>
                <div className="space-y-2">
                  {reviewsLoading ? (
                    <div className="py-6 flex flex-col items-center justify-center">
                      <div className="w-6 h-6 border-3 border-sage-100 border-t-forest-500 rounded-full animate-spin mb-1.5" />
                      <p className="text-xs font-medium text-forest-700">
                        <TranslatedText>Loading reviews...</TranslatedText>
                      </p>
                    </div>
                  ) : reviewsError ? (
                    <p className="text-xs text-red-600 text-center py-4">
                      {reviewsError}
                    </p>
                  ) : reviews.length === 0 ? (
                    <div className="text-center py-6 rounded-xl border border-sage-100 bg-sage-50/40">
                      <Star className="w-6 h-6 text-sage-300 mx-auto mb-1" />
                      <p className="text-xs font-semibold text-forest-800">
                        <TranslatedText>No reviews yet</TranslatedText>
                      </p>
                    </div>
                  ) : (
                    reviews.map((rev) => (
                      <div
                        key={rev.reviewId}
                        className="rounded-xl border border-sage-200/80 bg-sage-50/50 p-3"
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="text-xs font-bold text-forest-900">
                            {rev.patientName || "Patient"}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < rev.rating
                                    ? "text-amber-500 fill-amber-500"
                                    : "text-sage-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        {rev.comment && (
                          <p className="text-xs text-forest-800 leading-snug mb-1">
                            {rev.comment}
                          </p>
                        )}
                        <span className="block text-[10px] font-medium text-forest-600/70">
                          {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
