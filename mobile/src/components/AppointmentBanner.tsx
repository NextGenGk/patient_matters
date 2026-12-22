import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  Calendar,
  Clock,
  MapPin,
  Navigation,
  Video,
} from "lucide-react-native";
import { DoctorAvatar } from "./DoctorAvatar";
import { useCall } from "./CallProvider";
import {
  formatAppointmentDateTime,
  formatCountdownHMS,
  getAppointmentTargetMs,
  openClinicDirections,
} from "../lib/upcomingAppointment";

const COLORS = {
  primary: "#048256",
  primaryDark: "#036945",
  primarySoft: "#ECFDF5",
  cardBg: "#DCFCE7",
  onlineCardBg: "#DCFCE7",
  onlineAccent: "#048256",
  text: "#030315",
  gray: "#4B5563",
  white: "#FFFFFF",
  amberBg: "#FEF3C7",
  amberText: "#B45309",
};

const FONTS = {
  regular: "DMSans_400Regular",
  medium: "DMSans_500Medium",
  semiBold: "DMSans_600SemiBold",
  bold: "DMSans_700Bold",
};

interface AppointmentBannerProps {
  appointment: any;
  onPressDoctor: (doctor: any) => void;
}

export function AppointmentBanner({
  appointment,
  onPressDoctor,
}: AppointmentBannerProps) {
  const router = useRouter();
  const { session, startCall } = useCall();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [startingCall, setStartingCall] = useState(false);
  const isNavigatingRef = useRef(false);

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") setNowMs(Date.now());
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [appointment?.aid]);

  if (!appointment) return null;

  const isOffline = appointment.mode === "offline";
  const doc = appointment.doctor;
  const rawName = String(doc?.user?.name || doc?.name || "Doctor");
  const docName = rawName.toLowerCase().startsWith("dr")
    ? rawName
    : `Dr. ${rawName}`;
  const docPhoto =
    doc?.user?.profileImageUrl ||
    doc?.profile_image_url ||
    doc?.profileImageUrl ||
    null;
  const docSeed = doc?.did ?? doc?.id ?? docName;
  const clinicAddress = isOffline
    ? String(doc?.clinicAddress || "").trim()
    : "";
  const clinicLocation = isOffline ? (doc?.clinicLocation ?? null) : null;

  const tokenNum = appointment.tokenNumber ?? appointment.token_number;
  const hasToken = tokenNum != null && Number.isFinite(Number(tokenNum));
  const tokenLabel = hasToken
    ? `Token No. #${String(Number(tokenNum)).padStart(3, "0")}`
    : null;

  const queuePaused = Boolean(
    appointment.queuePaused ?? appointment.queue_paused,
  );
  const etaSource = appointment.etaSource ?? appointment.eta_source;
  const isDelayed = isOffline && (queuePaused || etaSource === "manual");

  const targetMs = getAppointmentTargetMs(appointment);
  const countdown = formatCountdownHMS(targetMs, nowMs);
  const dateTimeLabel = formatAppointmentDateTime(appointment);

  const isVideoMode =
    appointment.mode === "online" || appointment.mode === "video";
  const canJoinCall =
    isVideoMode &&
    (appointment.status === "confirmed" ||
      appointment.status === "in_progress") &&
    Boolean(appointment.call_available ?? appointment.callAvailable);

  const handleOpenDoctor = () => {
    if (doc) onPressDoctor(doc);
  };

  const handleOpenInfo = () => {
    router.push({
      pathname: "/appointments",
      params: appointment.aid ? { aid: String(appointment.aid) } : undefined,
    } as any);
  };

  const handleJoinCall = async () => {
    if (isNavigatingRef.current || startingCall || !appointment.aid) return;
    if (session?.aid === appointment.aid && session?.status === "active") {
      isNavigatingRef.current = true;
      router.push(`/video-call/${appointment.aid}`);
      return;
    }
    setStartingCall(true);
    const started = await startCall(appointment.aid);
    setStartingCall(false);
    if (!started) {
      Alert.alert(
        "Call unavailable",
        "The doctor is already on another call or this appointment cannot be called right now.",
      );
      return;
    }
    isNavigatingRef.current = true;
    router.push(`/video-call/${appointment.aid}`);
  };

  const countdownHeading = isOffline
    ? queuePaused
      ? 'Doctor paused the queue · ETA may change'
      : isDelayed
        ? "Updated visit expected in"
        : "Your visit is expected in"
    : "Your appointment starts in";

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: isOffline ? COLORS.cardBg : COLORS.onlineCardBg },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.leftCol}>
          <View style={styles.badgeRow}>
            <View style={styles.eyebrowPill}>
              <Text style={styles.eyebrowText}>UPCOMING APPOINTMENT</Text>
            </View>
            {isDelayed ? (
              <View style={styles.delayPill}>
                <Text style={styles.delayPillText}>
                  {queuePaused ? "Paused" : "Updated ETA"}
                </Text>
              </View>
            ) : null}
          </View>

          <TouchableOpacity
            onPress={handleOpenDoctor}
            activeOpacity={0.75}
            accessibilityLabel={`View profile for ${docName}`}
          >
            <Text style={styles.doctorName} numberOfLines={1}>
              {docName}
            </Text>
          </TouchableOpacity>

          <View style={styles.typeRow}>
            {isOffline ? (
              <MapPin size={13} color={COLORS.primary} />
            ) : (
              <Video size={13} color={COLORS.onlineAccent} />
            )}
            <Text
              style={[
                styles.typeText,
                { color: isOffline ? COLORS.primaryDark : COLORS.onlineAccent },
              ]}
            >
              {isOffline ? "Offline Consultation" : "Online Consultation"}
            </Text>
          </View>

          {clinicAddress ? (
            <Text style={styles.clinicText} numberOfLines={1}>
              {clinicAddress}
            </Text>
          ) : null}
        </View>

        <TouchableOpacity
          onPress={handleOpenDoctor}
          activeOpacity={0.8}
          style={styles.avatarButton}
          accessibilityLabel={`Open ${docName} profile`}
        >
          <DoctorAvatar uri={docPhoto} seed={docSeed} style={styles.avatar} />
        </TouchableOpacity>
      </View>

      <View style={styles.timerBox}>
        <View style={styles.timerLeft}>
          <Text style={styles.timerLabel}>{countdownHeading}</Text>
          <Text
            style={[
              styles.timerValue,
              (countdown.state === 'due' || (isOffline && queuePaused)) && styles.timerDueText,
              isOffline && queuePaused && { color: COLORS.amberText },
            ]}
          >
            {isOffline && queuePaused ? 'Queue Paused' : countdown.formatted}
          </Text>
        </View>

        <View style={styles.metaRight}>
          {tokenLabel ? (
            <View style={styles.tokenBadge}>
              <Text style={styles.tokenBadgeText}>{tokenLabel}</Text>
            </View>
          ) : null}
          {dateTimeLabel ? (
            <View style={styles.dateTimeRow}>
              <Calendar size={12} color={COLORS.gray} />
              <Text style={styles.dateTimeText}>{dateTimeLabel}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.actionsRow}>
        {isOffline && (clinicLocation || clinicAddress) ? (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              void openClinicDirections(
                clinicLocation ?? { address: clinicAddress, label: docName },
                () => {
                  Alert.alert(
                    "Maps Unavailable",
                    "Could not open maps on this device.",
                  );
                },
              );
            }}
            activeOpacity={0.85}
          >
            <Navigation size={14} color={COLORS.white} />
            <Text style={styles.primaryBtnText}>Get Directions</Text>
          </TouchableOpacity>
        ) : null}

        {canJoinCall ? (
          <TouchableOpacity
            style={[
              styles.primaryBtn,
              { backgroundColor: COLORS.onlineAccent },
              startingCall && { opacity: 0.7 },
            ]}
            onPress={() => {
              void handleJoinCall();
            }}
            disabled={startingCall}
            activeOpacity={0.85}
          >
            {startingCall ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Video size={14} color={COLORS.white} />
            )}
            <Text style={styles.primaryBtnText}>
              {appointment.status === "in_progress"
                ? "Rejoin Call"
                : "Join Consultation"}
            </Text>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          style={[
            styles.secondaryBtn,
            !((isOffline && (clinicLocation || clinicAddress)) || canJoinCall) &&
              styles.primaryBtn,
          ]}
          onPress={handleOpenInfo}
          activeOpacity={0.85}
        >
          <Clock
            size={14}
            color={
              !((isOffline && (clinicLocation || clinicAddress)) || canJoinCall)
                ? COLORS.white
                : COLORS.text
            }
          />
          <Text
            style={[
              styles.secondaryBtnText,
              !((isOffline && (clinicLocation || clinicAddress)) || canJoinCall) &&
                styles.primaryBtnText,
            ]}
          >
            Appointment Info
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    borderRadius: 20,
    marginBottom: 28,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  leftCol: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  eyebrowPill: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  eyebrowText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  delayPill: {
    backgroundColor: COLORS.amberBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  delayPillText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: COLORS.amberText,
  },
  doctorName: {
    fontSize: 19,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 3,
  },
  typeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  typeText: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
  },
  clinicText: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.gray,
    marginTop: 3,
  },
  avatarButton: {
    borderRadius: 32,
    borderWidth: 2,
    borderColor: COLORS.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  timerBox: {
    marginTop: 12,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  timerLeft: {
    flex: 1,
  },
  timerLabel: {
    fontSize: 11,
    fontFamily: FONTS.medium,
    color: COLORS.gray,
    marginBottom: 2,
  },
  timerValue: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    fontVariant: ["tabular-nums"],
  },
  timerDueText: {
    fontSize: 13,
    color: COLORS.primaryDark,
  },
  metaRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  tokenBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  tokenBadgeText: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: COLORS.primaryDark,
  },
  dateTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dateTimeText: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.gray,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  primaryBtn: {
    flex: 1,
    minHeight: 40,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  primaryBtnText: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: COLORS.white,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 40,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
  },
});
