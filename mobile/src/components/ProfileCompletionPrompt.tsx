import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Linking,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { ShieldCheck, Sparkles, CheckCircle2, ArrowRight, X, PartyPopper } from 'lucide-react-native';

interface ProfileCompletionPromptProps {
  uid?: string | null;
  profileComplete?: boolean;
  profileCompletionPct?: number;
  onCompleteProfile: () => void;
}

const PRIVACY_URL = 'https://aurasutra.org/privacy-policy';

export function ProfileCompletionPrompt({
  uid,
  profileComplete,
  profileCompletionPct = 0,
  onCompleteProfile,
}: ProfileCompletionPromptProps) {
  const [showPopup, setShowPopup] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const badgeScale = useSharedValue(0.6);
  const badgeRotate = useSharedValue(-8);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }, { rotate: `${badgeRotate.value}deg` }],
  }));

  useEffect(() => {
    if (!uid || typeof profileComplete !== 'boolean') return;

    let cancelled = false;
    const seenKey = `profile_prompt_seen_${uid}`;
    const dismissedKey = `profile_prompt_dismissed_${uid}`;
    const celebratedKey = `profile_completed_celebrated_${uid}`;

    (async () => {
      if (!profileComplete) {
        await AsyncStorage.setItem(seenKey, '1');
        const dismissed = await AsyncStorage.getItem(dismissedKey);
        if (!cancelled && !dismissed) {
          setShowPopup(true);
        }
      } else {
        setShowPopup(false);
        const [wasSeen, celebrated] = await Promise.all([
          AsyncStorage.getItem(seenKey),
          AsyncStorage.getItem(celebratedKey),
        ]);
        if (wasSeen && !celebrated && !cancelled) {
          await AsyncStorage.setItem(celebratedKey, '1');
          setShowCelebration(true);
          badgeScale.value = withSequence(
            withSpring(1.15, { damping: 8 }),
            withSpring(1, { damping: 12 }),
          );
          badgeRotate.value = withSequence(
            withTiming(6, { duration: 150 }),
            withTiming(-4, { duration: 150 }),
            withTiming(0, { duration: 150 }),
          );
          if (Platform.OS !== 'web') {
            Notifications.scheduleNotificationAsync({
              content: {
                title: 'Profile Complete!',
                body: 'Your health profile is ready — doctors now have better context for personalized care.',
              },
              trigger: null,
            }).catch(() => {});
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [uid, profileComplete, badgeScale, badgeRotate]);

  const dismissPopup = async () => {
    setShowPopup(false);
    if (uid) {
      await AsyncStorage.setItem(`profile_prompt_dismissed_${uid}`, '1').catch(() => {});
    }
  };

  const handleGoToProfile = async () => {
    await dismissPopup();
    onCompleteProfile();
  };

  const openPrivacyPolicy = () => {
    Linking.openURL(PRIVACY_URL).catch(() => {});
  };

  if (!uid || typeof profileComplete !== 'boolean') return null;

  return (
    <>
      {!profileComplete && (
        <View style={styles.banner}>
          <View style={styles.bannerTop}>
            <View style={styles.bannerBadge}>
              <Sparkles size={14} color="#048256" />
              <Text style={styles.bannerBadgeText}>{profileCompletionPct}% Complete</Text>
            </View>
            <TouchableOpacity
              onPress={handleGoToProfile}
              style={styles.bannerCta}
              activeOpacity={0.85}
            >
              <Text style={styles.bannerCtaText}>Complete Profile</Text>
              <ArrowRight size={13} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.bannerTitle}>Personalize your care & help your doctor</Text>
          <Text style={styles.bannerSub}>
            Adding your health details gives doctors better context. AuraSutra never misuses your information.{' '}
            <Text style={styles.privacyLink} onPress={openPrivacyPolicy}>
              Privacy Policy
            </Text>
          </Text>
        </View>
      )}

      {/* One-time Incomplete Profile Popup */}
      <Modal
        visible={showPopup}
        transparent
        animationType="fade"
        onRequestClose={dismissPopup}
      >
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <TouchableOpacity onPress={dismissPopup} style={styles.closeBtn} hitSlop={8}>
              <X size={18} color="#6B7280" />
            </TouchableOpacity>
            <View style={styles.iconCircle}>
              <ShieldCheck size={28} color="#048256" />
            </View>
            <Text style={styles.modalTitle}>Complete Your Health Profile</Text>
            <Text style={styles.modalBody}>
              Share your basic details, allergies, and locality so AuraSutra can personalize recommendations and give doctors better context before your consultation.
            </Text>
            <View style={styles.trustBox}>
              <ShieldCheck size={15} color="#048256" />
              <Text style={styles.trustText}>
                We never sell or misuse your data. Read our{' '}
                <Text style={styles.privacyLink} onPress={openPrivacyPolicy}>
                  Privacy Policy
                </Text>
                .
              </Text>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={dismissPopup} style={styles.laterBtn}>
                <Text style={styles.laterBtnText}>Later</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleGoToProfile} style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Complete Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* One-time Happy Completion Celebration */}
      <Modal
        visible={showCelebration}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCelebration(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <Animated.View style={[styles.iconCircle, styles.celebrateCircle, animStyle]}>
              <PartyPopper size={30} color="#048256" />
            </Animated.View>
            <View style={styles.donePill}>
              <CheckCircle2 size={14} color="#048256" />
              <Text style={styles.donePillText}>100% Profile Complete</Text>
            </View>
            <Text style={styles.modalTitle}>You&apos;re All Set!</Text>
            <Text style={styles.modalBody}>
              Thank you for completing your profile. Your doctors now have richer context for faster, more personalized Ayurvedic care.
            </Text>
            <TouchableOpacity
              onPress={() => setShowCelebration(false)}
              style={[styles.primaryBtn, { width: '100%' }]}
            >
              <Text style={styles.primaryBtnText}>Awesome!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  bannerBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#048256',
  },
  bannerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#048256',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  bannerCtaText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#030315',
    marginBottom: 3,
  },
  bannerSub: {
    fontSize: 12,
    lineHeight: 17,
    color: '#374151',
  },
  privacyLink: {
    color: '#048256',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    padding: 4,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  celebrateCircle: {
    backgroundColor: '#D1FAE5',
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  donePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#048256',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#030315',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalBody: {
    fontSize: 13,
    lineHeight: 19,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 14,
  },
  trustBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: 10,
    marginBottom: 16,
    width: '100%',
  },
  trustText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: '#065F46',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  laterBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  laterBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  primaryBtn: {
    flex: 1.4,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#048256',
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
