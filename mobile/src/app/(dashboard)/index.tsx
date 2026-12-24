import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Image, ImageBackground, TextInput, Modal, RefreshControl, Platform, StatusBar } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { Bell, Search, Star, Heart, Activity, ChevronRight, Microscope, User, Mic, Calendar, Pill, X, ArrowRight, Plus, Wallet, MapPin, SlidersHorizontal } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { DoctorProfileModal } from '../../components/DoctorProfileModal';
import { DoctorResultCard } from '../../components/DoctorResultCard';
import { AppointmentBanner } from '../../components/AppointmentBanner';
import { ProfileCompletionPrompt } from '../../components/ProfileCompletionPrompt';
import { HealthHeaderPattern } from '../../components/HealthHeaderPattern';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchWithAuth } from '../../lib/fetchWithAuth';
import { getOrFetchCached, invalidateCachePrefix } from '../../lib/apiCache';
import { normalizeDoctorList, cleanDoctorList, MIN_SYMPTOM_LENGTH } from '../../lib/doctorList';
import { getPatientLocation, sortDoctorsByLocation } from '../../lib/locationSearch';
import { useAuthToken, usePatientIdentity } from '../../hooks/stubs';
import { useVoiceSearchStore } from '../../store/voiceSearchStore';
import { useAppointmentStore } from '../../store/appointmentStore';
import { selectUpcomingAppointment } from '../../lib/upcomingAppointment';
import { useNotificationFeed } from '../../components/NotificationFeedProvider';
import { useFocusEffect } from 'expo-router';

const COLORS = {
  primary: '#048256',     // Deep emerald green
  primaryLight: '#ECFDF5', 
  text: '#030315',        // Dark text
  background: '#F2F1F0',
  white: '#FFFFFF',
  gray: '#6B7280',
  lightGray: '#F3F4F6',
  star: '#FBBF24',
};

const FONTS = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semiBold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
};

type PopularSortMode = 'top_rated' | 'fee_low' | 'experience';

function getDoctorSpecs(doctor: any): string[] {
  if (Array.isArray(doctor?.specialization)) return doctor.specialization.map(String).filter(Boolean);
  if (typeof doctor?.specialization === 'string' && doctor.specialization) return [doctor.specialization];
  return [];
}

function getDoctorAvgRating(doctor: any): number | null {
  const raw = doctor?.avg_rating ?? doctor?.avgRating ?? doctor?.averageRating ?? null;
  if (raw == null) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function getDoctorFee(doctor: any): number {
  const raw = doctor?.consultation_fee ?? doctor?.consultationFee ?? doctor?.fee ?? 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

function sortByRatingDesc(a: any, b: any): number {
  const ra = getDoctorAvgRating(a);
  const rb = getDoctorAvgRating(b);
  if (ra == null && rb == null) return 0;
  if (ra == null) return 1;
  if (rb == null) return -1;
  if (rb !== ra) return rb - ra;
  const tb = Number(b?.total_reviews ?? b?.totalReviews ?? 0) || 0;
  const ta = Number(a?.total_reviews ?? a?.totalReviews ?? 0) || 0;
  return tb - ta;
}

export default function Dashboard() {
  const searchInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const openVoiceSearch = useVoiceSearchStore((state) => state.open);
  const token = useAuthToken();
  const { data: identity, isLoading: isIdentityLoading } = usePatientIdentity(token);
  const { unreadCount } = useNotificationFeed();
  const uid = identity?.uid;

  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [adherencePercentage, setAdherencePercentage] = useState<number | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [profileName, setProfileName] = useState<string>('');
  const [profileImage, setProfileImage] = useState<string>('');
  const [selectedSpec, setSelectedSpec] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [popularSort, setPopularSort] = useState<PopularSortMode>('top_rated');
  const [showPopularFilters, setShowPopularFilters] = useState(false);

  const allSpecs = useMemo(
    () => Array.from(new Set(doctors.flatMap(getDoctorSpecs))).sort(),
    [doctors],
  );
  const allCities = useMemo(
    () => Array.from(new Set(doctors.map((d) => String(d?.city || '').trim()).filter(Boolean))).sort(),
    [doctors],
  );

  const activePopularFilterCount =
    (selectedSpec !== 'all' ? 1 : 0) +
    (selectedCity !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (popularSort !== 'top_rated' ? 1 : 0);

  const popularDoctors = useMemo(() => {
    const filtered = doctors.filter((doc) => {
      if (selectedSpec !== 'all' && !getDoctorSpecs(doc).includes(selectedSpec)) return false;
      if (selectedCity !== 'all' && String(doc?.city || '').trim() !== selectedCity) return false;
      if (minRating > 0) {
        const r = getDoctorAvgRating(doc);
        if (r == null || r < minRating) return false;
      }
      return true;
    });

    if (popularSort === 'fee_low') {
      filtered.sort((a, b) => getDoctorFee(a) - getDoctorFee(b));
    } else if (popularSort === 'experience') {
      filtered.sort(
        (a, b) =>
          (Number(b?.years_of_experience ?? b?.yearsOfExperience ?? 0) || 0) -
          (Number(a?.years_of_experience ?? a?.yearsOfExperience ?? 0) || 0),
      );
    } else {
      filtered.sort(sortByRatingDesc);
    }

    return filtered.slice(0, 10);
  }, [doctors, selectedSpec, selectedCity, minRating, popularSort]);

  const cachedAppointments = useAppointmentStore((state) => state.appointments);
  const upcomingAppointment = useMemo(
    () => selectUpcomingAppointment(cachedAppointments),
    [cachedAppointments],
  );

  // Search state is deliberately kept apart from `doctors` above: that list is the dashboard's
  // "top specialists" strip and must not be replaced by search output or by an empty result.
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [resultsVisible, setResultsVisible] = useState(false);
  const [isLocationSearch, setIsLocationSearch] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const currentSearchQuery = searchQuery;


  const uidRef = useRef(uid);
  const isIdentityLoadingRef = useRef(isIdentityLoading);
  useEffect(() => {
    uidRef.current = uid;
    isIdentityLoadingRef.current = isIdentityLoading;
  }, [uid, isIdentityLoading]);
  const isFetchingRef = useRef(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async (isPullToRefresh = false) => {
    if (isFetchingRef.current) return;
    const resolvedToken = typeof token === 'function' ? await token() : token;

    isFetchingRef.current = true;
    if (isPullToRefresh) {
      setRefreshing(true);
    }
    try {
      if (resolvedToken) {
        const now = new Date();
        const clientDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const clientTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:00`;

        const [statRes, docRes, adherenceRes] = await Promise.all([
          fetchWithAuth('/api/patient/dashboard', resolvedToken).catch(() => null),
          fetchWithAuth('/api/doctors/find-all?limit=50', resolvedToken).catch(() => null),
          fetchWithAuth(`/api/patient/adherence/stats?client_date=${clientDate}&client_time=${clientTime}`, resolvedToken).catch(() => null),
        ]);

        if (statRes) {
          const statData = await statRes.json().catch(() => null);
          if (statData?.success) {
            setStats(statData);
          }
        }

        if (docRes) {
          const docData = await docRes.json().catch(() => null);
          if (docData?.success && docData?.doctors) {
            setDoctors(cleanDoctorList(docData.doctors).sort(sortByRatingDesc));
          }
        }

        if (adherenceRes) {
          const adherenceData = await adherenceRes.json().catch(() => null);
          const s = adherenceData?.stats;
          if (adherenceData?.success && s && Number(s.totalDoses || 0) > 0) {
            setAdherencePercentage(Math.round(Number(s.overallPercentage ?? 0)));
          } else if (adherenceData?.success && s) {
            setAdherencePercentage(null);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  const onRefresh = useCallback(() => {
    void fetchData(true);
  }, [fetchData]);

  const hasMountedFocusRef = useRef(false);

  useEffect(() => {
    if (!isIdentityLoading) {
      queueMicrotask(() => {
        if (identity?.name) setProfileName(identity.name);
        if (identity?.profileImageUrl || identity?.profile_image_url) {
          setProfileImage(identity.profileImageUrl || identity.profile_image_url);
        }
        void fetchData(false);
      });
    }
  }, [isIdentityLoading, uid, identity?.name, identity?.profileImageUrl, identity?.profile_image_url, fetchData]);

  useFocusEffect(
    useCallback(() => {
      if (!hasMountedFocusRef.current) {
        hasMountedFocusRef.current = true;
        return;
      }
      if (!isIdentityLoadingRef.current) {
        void fetchData(false);
      }
    }, [fetchData])
  );

  // Search runs against the AI matcher rather than the directory, so the user describes what is
  // wrong instead of having to remember a specialisation name. Speech and typing share this one
  // handler, which is why a dictated phrase is indistinguishable from a typed one by the time it
  // reaches the API.
  const runSearch = useCallback(async (rawQuery: string) => {
    const symptoms = rawQuery.trim();

    if (!symptoms) {
      setSearchError('Describe your symptoms to find the right doctor.');
      setResultsVisible(true);
      return;
    }

    // The endpoint rejects anything shorter; checking here saves a round trip and lets the
    // user fix the problem before the request leaves the device.
    if (symptoms.length < MIN_SYMPTOM_LENGTH) {
      setSearchError(`Please add a little more detail (at least ${MIN_SYMPTOM_LENGTH} characters).`);
      setResultsVisible(true);
      return;
    }

    setIsLocationSearch(false);
    setIsSearching(true);
    setSearchError('');

    try {
      const response = await fetchWithAuth('/api/ai-doctor-search', token, {
        method: 'POST',
        body: JSON.stringify({ symptoms }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setSearchError(data?.error || data?.message || 'Could not fetch AI doctor matches.');
        return;
      }

      const list = normalizeDoctorList(data);

      if (!list) {
        console.warn('[dashboard] Unexpected /api/ai-doctor-search shape:', JSON.stringify(data)?.slice(0, 400));
        setSearchError(data?.error || 'Could not read the AI matches from the server.');
        return;
      }

      const matches = cleanDoctorList(list);

      if (matches.length === 0) {
        setSearchError('No matches for those symptoms. Try describing them differently.');
        return;
      }

      setSearchResults(matches);
    } catch (err) {
      console.error('[dashboard] ai-doctor-search failed:', err);
      setSearchError('Network error. Please try again later.');
    } finally {
      setIsSearching(false);
      // The sheet opens even on failure so the message is somewhere the user can actually see,
      // rather than being replaced by the placeholder text.
      setResultsVisible(true);
    }
  }, [token]);

  const closeResults = useCallback(() => {
    setResultsVisible(false);
    setIsLocationSearch(false);
  }, []);

  const runLocationSearch = useCallback(async () => {
    if (isLocating || isSearching) return;
    setIsLocating(true);
    setIsLocationSearch(true);
    setSearchError('');
    setResultsVisible(true);

    try {
      const loc = await getPatientLocation();
      if (!loc.ok) {
        setSearchError(loc.message);
        return;
      }

      const endpoint = `/api/doctors/find-all?lat=${encodeURIComponent(loc.coords.latitude)}&lng=${encodeURIComponent(loc.coords.longitude)}`;
      const response = await fetchWithAuth(endpoint, token);
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setSearchError(data?.error || data?.message || 'Could not fetch AI doctor matches.');
        return;
      }

      const list = normalizeDoctorList(data);

      if (!list) {
        setSearchError(data?.error || 'Could not load nearby doctors.');
        return;
      }

      const sorted = sortDoctorsByLocation(cleanDoctorList(list), loc.coords);
      if (sorted.length === 0) {
        setSearchError('No verified doctors found nearby.');
        return;
      }

      setSearchResults(sorted);
    } catch {
      setSearchError('Network error. Please try again later.');
    } finally {
      setIsLocating(false);
    }
  }, [isLocating, isSearching, token]);

  useEffect(() => {
    if (Platform.OS === 'android') {
      StatusBar.setBarStyle('light-content', true);
    }
  }, []);

  if (isIdentityLoading && loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <ExpoStatusBar style="light" />
      {Platform.OS === 'android' && (
        <StatusBar barStyle="light-content" />
      )}
      {insets.top > 0 && (
        <View style={{ height: insets.top, backgroundColor: '#048256' }} />
      )}
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            colors={[COLORS.primary]} 
            tintColor={COLORS.primary} 
          />
        }
      >
        {/* Header Section */}
        <View style={styles.headerBar}>
          <HealthHeaderPattern />
          <View style={styles.headerTopRow}>
            <View style={styles.headerTextContainer}>
              <View style={styles.greetingRow}>
                <Text style={styles.emoji}>{"\uD83D\uDC4B"}</Text>
                <Text style={styles.greeting}>Hello, <Text style={styles.name}>{(profileName || identity?.name || 'Guest').split(' ')[0]}</Text></Text>
              </View>
              <Text style={styles.subtitle}>How are you feeling today?</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity 
                style={[styles.iconButton, styles.bellIconButton]} 
                onPress={() => router.push('/notifications')}
                activeOpacity={0.7}
                accessibilityLabel={`Notifications, ${unreadCount} unread`}
              >
                <Bell size={24} color="#ffffff" />
                {unreadCount > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={[styles.iconButton, { marginLeft: 8, padding: (profileImage || identity?.profileImageUrl) ? 4 : 10, backgroundColor: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.35)' }]} onPress={() => router.push('/profile')}>
                {(profileImage || identity?.profileImageUrl) ? (
                  <Image source={{ uri: (profileImage || identity?.profileImageUrl) }} style={{ width: 36, height: 36, borderRadius: 18 }} />
                ) : (
                  <User size={24} color="#ffffff" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Search size={20} color={COLORS.gray} style={styles.searchIcon} />
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder="Search doctors, symptoms, ..."
              placeholderTextColor={COLORS.gray}
              value={currentSearchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                if (searchError) setSearchError('');
              }}
              onSubmitEditing={() => runSearch(currentSearchQuery)}
              returnKeyType="search"
              submitBehavior="submit"
              editable={!isSearching}
            />
            <TouchableOpacity
              onPress={runLocationSearch}
              disabled={isSearching || isLocating}
              style={[styles.locationButton, isLocationSearch && styles.locationButtonActive]}
              accessibilityLabel="Find nearby doctors using my location"
            >
              {isLocating ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <MapPin size={19} color={isLocationSearch ? COLORS.primary : COLORS.text} />
              )}
            </TouchableOpacity>
            <View style={styles.searchIconSeparator} />
            <TouchableOpacity
              onPress={openVoiceSearch}
              disabled={isSearching}
              style={styles.micButton}
              accessibilityLabel="Search by voice"
            >
              <Mic size={20} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Banner */}
        {upcomingAppointment ? (
          <AppointmentBanner
            appointment={upcomingAppointment}
            onPressDoctor={(doc) => {
              const matched = doctors.find((d) => d?.did && doc?.did && d.did === doc.did);
              setSelectedDoctor(matched || doc);
              setModalVisible(true);
            }}
          />
        ) : (
          <TouchableOpacity 
            style={styles.bannerCard} 
            onPress={() => router.push('/doctors')}
            activeOpacity={0.9}
          >
            <View style={styles.bannerLeftCol}>
              <View style={styles.careBadge}>
                <Text style={styles.careBadgeText}>24/7 Care</Text>
              </View>
              <Text style={styles.bannerHeadline}>Consult a Doctor{'\n'}Online</Text>
              <Text style={styles.bannerSubtext}>
                Get expert medical advice{'\n'}from the comfort of home.
              </Text>
              <View style={styles.bannerCta}>
                <Text style={styles.bannerCtaText}>Book Now</Text>
                <ArrowRight size={14} color="#FFFFFF" style={{ marginLeft: 6 }} />
              </View>
            </View>

            <View style={styles.bannerRightCol}>
              <View style={styles.bannerDoctorCircleBg} />
              <Image 
                source={require('../../../assets/images/indian_doctor_banner.png')}
                style={styles.bannerDoctorPhoto}
                resizeMode="contain"
              />
            </View>
          </TouchableOpacity>
        )}

        {/* Profile Completion Banner & One-Time Popup (zero polling, zero extra API call) */}
        <ProfileCompletionPrompt
          uid={uid}
          profileComplete={identity?.profileComplete}
          profileCompletionPct={identity?.profileCompletionPct}
          onCompleteProfile={() => router.push('/profile')}
        />

        {/* Quick Links */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Links</Text>
          </View>
          
          <View style={styles.quickLinksGrid}>
            <TouchableOpacity style={[styles.quickLinkBox, { backgroundColor: '#E0F2FE' }]} onPress={() => router.push('/medications')}>
              <Activity size={24} color={COLORS.text} style={styles.qlIcon} />
              <Text style={styles.qlTitle}>Medication{'\n'}Schedule</Text>
              <View style={styles.qlCountBadge}>
                <Text style={styles.qlCount}>{adherencePercentage !== null ? `${adherencePercentage}%` : 'View'}</Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.quickLinkBox, { backgroundColor: '#DCFCE7' }]} onPress={() => router.push('/appointments')}>
              <Calendar size={24} color={COLORS.text} style={styles.qlIcon} />
              <Text style={styles.qlTitle}>Upcoming{'\n'}Appointments</Text>
              <View style={styles.qlCountBadge}>
                <Text style={styles.qlCount}>{stats?.upcomingAppointments || 0}</Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.quickLinkBox, { backgroundColor: '#FEF3C7' }]} onPress={() => router.push('/prescriptions')}>
              <Pill size={24} color={COLORS.text} style={styles.qlIcon} />
              <Text style={styles.qlTitle}>Active{'\n'}Prescriptions</Text>
              <View style={styles.qlCountBadge}>
                <Text style={styles.qlCount}>{stats?.activePrescriptions || 0}</Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.quickLinkBox, { backgroundColor: '#F3E8FF' }]} onPress={() => router.push('/transactions')}>
              <Wallet size={24} color={COLORS.text} style={styles.qlIcon} />
              <Text style={styles.qlTitle}>Transactions</Text>
              <Text style={styles.qlSubtitle}>Payments & refunds</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Popular Doctors */}
        <View style={[styles.section, { marginBottom: 4 }]}>
          <View style={[styles.sectionHeader, { marginBottom: 12 }]}>
            <Text style={styles.sectionTitle}>Popular Doctors</Text>
            <View style={styles.popularHeaderActions}>
              <TouchableOpacity
                style={[styles.filterToggleBtn, (showPopularFilters || activePopularFilterCount > 0) && styles.filterToggleBtnActive]}
                onPress={() => setShowPopularFilters((prev) => !prev)}
                activeOpacity={0.8}
              >
                <SlidersHorizontal
                  size={14}
                  color={showPopularFilters || activePopularFilterCount > 0 ? COLORS.white : COLORS.text}
                />
                <Text
                  style={[
                    styles.filterToggleText,
                    (showPopularFilters || activePopularFilterCount > 0) && styles.filterToggleTextActive,
                  ]}
                >
                  Filter{activePopularFilterCount > 0 ? ` (${activePopularFilterCount})` : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.seeAll} onPress={() => router.push('/doctors')}>
                <Text style={styles.seeAllText}>See All</Text>
                <ChevronRight size={16} color={COLORS.gray} />
              </TouchableOpacity>
            </View>
          </View>

          {allSpecs.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.specChipRow}
            >
              <TouchableOpacity
                style={[styles.specChip, selectedSpec === 'all' && styles.specChipActive]}
                onPress={() => setSelectedSpec('all')}
              >
                <Text style={[styles.specChipText, selectedSpec === 'all' && styles.specChipTextActive]}>
                  All
                </Text>
              </TouchableOpacity>
              {allSpecs.map((spec) => (
                <TouchableOpacity
                  key={spec}
                  style={[styles.specChip, selectedSpec === spec && styles.specChipActive]}
                  onPress={() => setSelectedSpec(spec)}
                >
                  <Text style={[styles.specChipText, selectedSpec === spec && styles.specChipTextActive]}>
                    {spec}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {showPopularFilters && (
            <View style={styles.filterPanel}>
              <View style={styles.filterPanelHeader}>
                <Text style={styles.filterPanelTitle}>Sort & Filter</Text>
                {activePopularFilterCount > 0 && (
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedSpec('all');
                      setSelectedCity('all');
                      setMinRating(0);
                      setPopularSort('top_rated');
                    }}
                  >
                    <Text style={styles.resetFilterText}>Reset</Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.filterGroupLabel}>Sort By</Text>
              <View style={styles.filterOptionWrap}>
                {[
                  { key: 'top_rated', label: 'Highest Rated' },
                  { key: 'fee_low', label: 'Lowest Fee' },
                  { key: 'experience', label: 'Most Experienced' },
                ].map((opt) => (
                  <TouchableOpacity
                    key={opt.key}
                    style={[styles.filterOptionChip, popularSort === opt.key && styles.filterOptionChipActive]}
                    onPress={() => setPopularSort(opt.key as PopularSortMode)}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        popularSort === opt.key && styles.filterOptionTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.filterGroupLabel}>Minimum Rating</Text>
              <View style={styles.filterOptionWrap}>
                {[
                  { val: 0, label: 'Any' },
                  { val: 4, label: '4.0+ ★' },
                  { val: 3, label: '3.0+ ★' },
                ].map((opt) => (
                  <TouchableOpacity
                    key={opt.val}
                    style={[styles.filterOptionChip, minRating === opt.val && styles.filterOptionChipActive]}
                    onPress={() => setMinRating(opt.val)}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        minRating === opt.val && styles.filterOptionTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {allCities.length > 0 && (
                <>
                  <Text style={styles.filterGroupLabel}>City</Text>
                  <View style={styles.filterOptionWrap}>
                    <TouchableOpacity
                      style={[styles.filterOptionChip, selectedCity === 'all' && styles.filterOptionChipActive]}
                      onPress={() => setSelectedCity('all')}
                    >
                      <Text style={[styles.filterOptionText, selectedCity === 'all' && styles.filterOptionTextActive]}>
                        All Cities
                      </Text>
                    </TouchableOpacity>
                    {allCities.map((city) => (
                      <TouchableOpacity
                        key={city}
                        style={[styles.filterOptionChip, selectedCity === city && styles.filterOptionChipActive]}
                        onPress={() => setSelectedCity(city)}
                      >
                        <Text style={[styles.filterOptionText, selectedCity === city && styles.filterOptionTextActive]}>
                          {city}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              )}
            </View>
          )}
          
          {popularDoctors.map((doctor, index) => (
              <DoctorResultCard
                key={doctor?.did || index}
                doctor={doctor}
                onPress={(d) => {
                  setSelectedDoctor(d);
                  setModalVisible(true);
                }}
              />
            ))}

          {popularDoctors.length === 0 && (
            <View style={styles.emptyDoctorsBox}>
              <Text style={styles.emptyDoctorsText}>
                {doctors.length === 0
                  ? 'No doctors found. Ensure backend is running.'
                  : 'No doctors match the selected filters.'}
              </Text>
              {activePopularFilterCount > 0 && (
                <TouchableOpacity
                  style={styles.resetEmptyBtn}
                  onPress={() => {
                    setSelectedSpec('all');
                    setSelectedCity('all');
                    setMinRating(0);
                    setPopularSort('top_rated');
                  }}
                >
                  <Text style={styles.resetEmptyBtnText}>Reset Filters</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

        </View>
        
        {/* Footer Banner */}
        <View style={styles.footerBannerContainer}>
          <Image 
            source={require('../../../assets/images/goHealth_footer_banner.png')} 
            style={styles.footerBannerImage} resizeMode="cover"
          />
        </View>
        
      </ScrollView>

      {/* Search results are a sheet over the dashboard rather than a navigation away, so the
          user can compare a match against the specialists strip without losing their place. */}
      <Modal
        visible={resultsVisible}
        animationType="slide"
        transparent={false}
        statusBarTranslucent={false}
        onRequestClose={closeResults}
      >
        <SafeAreaView style={styles.resultsSheet} edges={['bottom', 'left', 'right']}>
          {Platform.OS === 'android' && (
            <StatusBar barStyle="light-content" />
          )}
          {insets.top > 0 && (
            <View style={{ height: insets.top, backgroundColor: '#048256' }} />
          )}
          <View style={styles.resultsHeader}>
            <View style={styles.resultsHeaderText}>
              <Text style={styles.resultsTitle}>
                {isLocationSearch ? 'Nearby doctors' : 'Suggested doctors'}
              </Text>
              <Text style={styles.resultsSubtitle} numberOfLines={1}>
                {isLocating
                  ? 'Detecting your location...'
                  : isLocationSearch
                  ? 'Sorted by nearest to you'
                  : isSearching
                  ? 'Matching your symptoms...'
                  : `For "${currentSearchQuery}"`}
              </Text>
            </View>
            <TouchableOpacity onPress={closeResults} style={styles.resultsClose} accessibilityLabel="Close results">
              <X size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {isSearching || isLocating ? (
            <View style={styles.resultsCenter}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : searchError ? (
            <View style={styles.resultsCenter}>
              <Text style={styles.resultsError}>{searchError}</Text>
              <TouchableOpacity
                style={styles.resultsRetry}
                onPress={() => (isLocationSearch ? runLocationSearch() : runSearch(currentSearchQuery))}
              >
                <Text style={styles.resultsRetryText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.resultsList} showsVerticalScrollIndicator={false}>
              {searchResults.map((doctor, index) => (
                <DoctorResultCard
                  key={doctor?.did || doctor?.id || index}
                  doctor={doctor}
                  showDistance={isLocationSearch}
                  onPress={(selected) => {
                    setSelectedDoctor(selected);
                    setModalVisible(true);
                  }}
                />
              ))}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>

      <DoctorProfileModal
        visible={modalVisible}
        doctor={selectedDoctor}
        onClose={() => setModalVisible(false)}
        onBook={() => {
          setModalVisible(false);
          setResultsVisible(false);
          router.push(`/book-appointment?did=${selectedDoctor?.did}`);
        }}
      />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.white },
  scrollContent: { paddingBottom: 46 },
  headerBar: {
    backgroundColor: '#048256',
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 18,
    marginBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTextContainer: { flex: 1 },
  greetingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 0 },
  emoji: { fontSize: 20, marginRight: 8 },
  greeting: { fontSize: 20, fontFamily: FONTS.semiBold, color: '#ffffff', lineHeight: 24 },
  name: { fontFamily: FONTS.bold },
  subtitle: { fontSize: 13, fontFamily: FONTS.regular, color: 'rgba(255,255,255,0.85)', lineHeight: 18, marginTop: 2 },
  iconButton: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    position: 'relative',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  bellIconButton: { width: 44, height: 44, borderRadius: 22 },
  notificationDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 1, borderColor: '#048256' },
  notificationBadge: { 
    position: 'absolute', 
    top: -4, 
    right: -4, 
    minWidth: 20, 
    height: 20, 
    borderRadius: 10, 
    backgroundColor: '#EF4444', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingHorizontal: 4,
    borderWidth: 2, 
    borderColor: COLORS.white,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  notificationBadgeText: { 
    color: '#FFFFFF', 
    fontSize: 10, 
    fontFamily: FONTS.bold, 
    textAlign: 'center',
    lineHeight: 12,
  },
  
  searchContainer: { marginTop: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, height: 52, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  searchIcon: { marginRight: 12 },
  searchInput: { flex: 1, fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, paddingVertical: 0, height: 48, textAlignVertical: 'center' },
  // The mic is a real toggle now, so it needs a hit area and a visible pressed/listening state
  // rather than sitting as a bare icon in the row.
  locationButton: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  locationButtonActive: { backgroundColor: '#EDF7E3', borderWidth: 1, borderColor: COLORS.primary },
  searchIconSeparator: { width: 1, height: 20, backgroundColor: '#9CA3AF', marginHorizontal: 4 },
  micButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginLeft: 0, marginRight: -8 },
  micButtonActive: { backgroundColor: '#ef4444' , },
  listeningRow: { marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -12, marginBottom: 20, paddingHorizontal: 8 },
  listeningText: { flex: 1, fontSize: 12, fontFamily: FONTS.regular, color: COLORS.gray },

  resultsSheet: { flex: 1, backgroundColor: COLORS.white },
  resultsHeader: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#048256', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16 },
  resultsHeaderText: { flex: 1 },
  resultsTitle: { fontSize: 20, fontFamily: FONTS.bold, color: '#ffffff' },
  resultsSubtitle: { fontSize: 13, fontFamily: FONTS.regular, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  resultsClose: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  resultsCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  resultsError: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.gray, textAlign: 'center' },
  resultsRetry: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  resultsRetryText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 14 },
  resultsList: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 },


  
  bannerCard: {
    marginHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#DCFCE7',
    marginBottom: 32,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 18,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  bannerLeftCol: {
    flex: 1,
    paddingRight: 10,
    zIndex: 2,
  },
  careBadge: {
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  careBadgeText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
    color: '#030315',
  },
  bannerHeadline: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: '#030315',
    lineHeight: 25,
    marginBottom: 6,
  },
  bannerSubtext: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: '#4B5563',
    lineHeight: 16,
    marginBottom: 14,
  },
  bannerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#048256',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#048256',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  bannerCtaText: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  bannerRightCol: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 155,
    height: 175,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bannerDoctorCircleBg: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#BBF7D0',
    opacity: 0.9,
    top: 5,
    right: 5,
  },
  bannerDoctorPhoto: {
    width: 155,
    height: 175,
    zIndex: 2,
  },
  
  section: { marginBottom: 32, paddingHorizontal: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.text },
  seeAll: { flexDirection: 'row', alignItems: 'center' },
  seeAllText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.gray, marginRight: 2 },
  popularHeaderActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  filterToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  filterToggleBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterToggleText: { fontSize: 12, fontFamily: FONTS.semiBold, color: COLORS.text },
  filterToggleTextActive: { color: COLORS.white },
  specChipRow: { gap: 8, paddingBottom: 14 },
  specChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  specChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  specChipText: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.text },
  specChipTextActive: { color: COLORS.white, fontFamily: FONTS.bold },
  filterPanel: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  filterPanelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  filterPanelTitle: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.text },
  resetFilterText: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.primary },
  filterGroupLabel: { fontSize: 11, fontFamily: FONTS.semiBold, color: COLORS.gray, marginTop: 8, marginBottom: 6 },
  filterOptionWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterOptionChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  filterOptionChipActive: { backgroundColor: COLORS.primaryLight, borderWidth: 1, borderColor: COLORS.primary },
  filterOptionText: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.text },
  filterOptionTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  emptyDoctorsBox: { alignItems: 'center', paddingVertical: 20, gap: 10 },
  emptyDoctorsText: { textAlign: 'center', color: COLORS.gray, fontFamily: FONTS.regular, fontSize: 13 },
  resetEmptyBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  resetEmptyBtnText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 12 },
  
  quickLinksGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  quickLinkBox: { width: '48%', backgroundColor: COLORS.white, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: COLORS.lightGray, position: 'relative', minHeight: 115 },
  qlIcon: { marginBottom: 12 },
  qlTitle: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.text, lineHeight: 20 },
  qlSubtitle: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.gray, marginTop: 4 },
  qlCountBadge: { position: 'absolute', top: 12, right: 12, backgroundColor: COLORS.background, minWidth: 28, height: 28, borderRadius: 12, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
  qlCount: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.text },
  
  doctorCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  doctorLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  doctorAvatar: { width: 64, height: 64, borderRadius: 12, backgroundColor: COLORS.lightGray, marginRight: 12 },
  doctorAvatarPlaceholder: { width: 64, height: 64, borderRadius: 12, backgroundColor: COLORS.lightGray, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  doctorInfo: { flex: 1 },
  doctorName: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.text, marginBottom: 2 },
  doctorSpec: { fontSize: 13, fontFamily: FONTS.regular, color: COLORS.gray, marginBottom: 6 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.text, marginLeft: 4 },
  reviewsText: { color: COLORS.gray, fontFamily: FONTS.regular },
  
  doctorRight: { alignItems: 'flex-end', marginLeft: 8 },
  feeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  feeLabel: { fontSize: 13, fontFamily: FONTS.regular, color: COLORS.gray, marginRight: 4 },
  feeValue: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.text },
  bookButton: { backgroundColor: COLORS.primary, paddingHorizontal: 16, minHeight: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  bookButtonText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 13, lineHeight: 18 },
  
  footerBannerContainer: { marginTop: 24, marginBottom: 0, width: '100%', aspectRatio: 0.95, overflow: 'hidden' },
  footerBannerImage: { width: '100%', height: '100%' },
});







