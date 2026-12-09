import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useNavigation } from "expo-router";
import BottomNavBar from "../../components/navigation/BottomNavBar";
import { useReports } from "../../context/ReportsContext";
import { useAuth } from "../../context/AuthContext";

// ============================================================
// EXECUTIVE CAMPUS DASHBOARD (PREMIUM LIGHT SYSTEM)
// Zero dark covers. Pure, bright, luxury slate & indigo architecture.
// ============================================================
export default function HomeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { reports, loading } = useReports();
  const { user } = useAuth();
  const { width } = useWindowDimensions();

  // Metrics
  const totalReports = reports.length;
  const pendingReports = reports.filter((r) => r.status === "Pending").length;
  const inProgressReports = reports.filter((r) => r.status === "In Progress").length;
  const resolvedReports = reports.filter((r) => r.status === "Resolved").length;

  const resolvedPercent = totalReports > 0
    ? Math.round((resolvedReports / totalReports) * 100)
    : 0;

  // Dynamic Greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const studentName = user?.name || "Campus Student";
  const studentInitial = (studentName.trim()[0] || "S").toUpperCase();
  const studentDept = user?.department || "Computer Science";

  // Navigation
  const openDrawer = () => {
    if (typeof navigation.openDrawer === "function") {
      navigation.openDrawer();
    } else {
      navigation.dispatch({ type: "OPEN_DRAWER" });
    }
  };

  const goToCreateReport = () => router.push("/create-report");
  const goToEmergency = () => router.push("/emergency");
  const goToReports = () => router.push("/reports");
  const goToLostFound = () => router.push("/lost-found");
  const goToWalk = () => router.push("/emergency?tab=walk");
  const goToMap = () => router.push("/map");
  const goToAnnouncements = () => router.push("/announcements");
  const goToNotifications = () => router.push("/notifications");
  const goToProfile = () => router.push("/profile");
  const goToReportDetails = (id) => router.push(`/report-details?id=${id}`);

  // Time formatter
  const formatRelativeTime = (dateStr) => {
    if (!dateStr) return "Recently";
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return "Recently";
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  };

  const getCategoryIcon = (category) => {
    const c = (category || "").toLowerCase();
    if (c.includes("electric") || c.includes("light") || c.includes("power")) return "flash";
    if (c.includes("water") || c.includes("plumb")) return "water";
    if (c.includes("clean") || c.includes("waste") || c.includes("trash")) return "trash-bin";
    if (c.includes("infra") || c.includes("civil") || c.includes("road")) return "construct";
    if (c.includes("wifi") || c.includes("net") || c.includes("lab")) return "wifi";
    if (c.includes("safety") || c.includes("security")) return "shield-alert";
    return "alert-circle";
  };

  const getStatusStyle = (status) => {
    if (status === "Resolved") return { bg: "#ECFDF5", text: "#059669", dot: "#10B981" };
    if (status === "In Progress") return { bg: "#EEF2FF", text: "#4338CA", dot: "#4F46E5" };
    return { bg: "#FFFBEB", text: "#B45309", dot: "#F59E0B" };
  };

  // Card grid width for 2-column layout
  const cardWidth = (width - 32 - 12) / 2;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <View style={styles.container}>
        {/* =====================================================
            1. MINIMAL EXECUTIVE APP BAR
        ===================================================== */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={openDrawer}
            activeOpacity={0.7}
            accessibilityLabel="Open Menu"
          >
            <Ionicons name="menu" size={24} color="#0F172A" />
          </TouchableOpacity>

          <View style={styles.brandCenter}>
            <View style={styles.brandLogoIcon}>
              <Ionicons name="shield-checkmark" size={15} color="#FFFFFF" />
            </View>
            <Text style={styles.brandTitleText}>CampusSafe</Text>
          </View>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={goToNotifications}
            activeOpacity={0.7}
            accessibilityLabel="Notifications"
          >
            <Ionicons name="notifications-outline" size={23} color="#0F172A" />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>

        {/* =====================================================
            MAIN SCROLLABLE FEED
        ===================================================== */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* ===================================================
              2. STUDENT GREETING & CAMPUS STATUS (COHESIVE ROW)
          =================================================== */}
          <View style={styles.studentHeaderSection}>
            <TouchableOpacity
              style={styles.studentIdentityRow}
              onPress={goToProfile}
              activeOpacity={0.8}
            >
              <View style={styles.studentAvatar}>
                <Text style={styles.studentAvatarText}>{studentInitial}</Text>
              </View>

              <View style={styles.studentGreetingWrap}>
                <Text style={styles.studentNameLabel} numberOfLines={1}>
                  {getGreeting()}, {studentName} 👋
                </Text>
                <Text style={styles.studentDeptLabel} numberOfLines={1}>
                  {studentDept} • Student
                </Text>
              </View>

              {/* Live Campus Security Pill */}
              <View style={styles.liveSecurityPill}>
                <View style={styles.glowingDot} />
                <Text style={styles.liveSecurityPillText}>Safe</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* ===================================================
              3. OFFICIAL ADVISORY TICKER (COMPACT MODERN PILL)
          =================================================== */}
          <TouchableOpacity
            style={styles.advisoryBanner}
            onPress={goToAnnouncements}
            activeOpacity={0.8}
          >
            <View style={styles.advisoryBadgePill}>
              <Text style={styles.advisoryBadgePillText}>ALERT</Text>
            </View>

            <Text style={styles.advisoryMessageText} numberOfLines={1}>
              Heavy Rain Advisory: Evening classes online
            </Text>

            <Ionicons name="chevron-forward" size={14} color="#E11D48" />
          </TouchableOpacity>

          {/* ===================================================
              4. PRIMARY ACTION HERO: REPORT A PROBLEM (CLEAN CTA)
          =================================================== */}
          <TouchableOpacity
            style={styles.primaryActionCard}
            onPress={goToCreateReport}
            activeOpacity={0.85}
          >
            <View style={styles.primaryActionLeft}>
              <View style={styles.primaryActionIconWrap}>
                <Ionicons name="alert-circle" size={22} color="#4F46E5" />
              </View>
              <View style={styles.primaryActionTextWrap}>
                <Text style={styles.primaryActionTitle}>Report a Campus Issue</Text>
                <Text style={styles.primaryActionSubtitle}>
                  Broken lights, plumbing leaks, or safety hazards
                </Text>
              </View>
            </View>

            <View style={styles.primaryActionBtn}>
              <Text style={styles.primaryActionBtnText}>+ Report</Text>
            </View>
          </TouchableOpacity>

          {/* ===================================================
              5. QUICK SERVICES GRID (4 EXECUTIVE WHITE TILES)
          =================================================== */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading}>Campus Services</Text>
            <Text style={styles.sectionSubHeading}>Instant tools & assistance</Text>
          </View>

          <View style={styles.servicesGrid}>
            {/* 1. LOST & FOUND */}
            <TouchableOpacity
              style={[styles.serviceTile, { width: cardWidth }]}
              onPress={goToLostFound}
              activeOpacity={0.75}
            >
              <View style={styles.serviceTileTop}>
                <View style={[styles.serviceIconSquircle, { backgroundColor: "#FEF3C7" }]}>
                  <Ionicons name="cube-outline" size={22} color="#D97706" />
                </View>
                <Ionicons name="chevron-forward" size={15} color="#CBD5E1" />
              </View>
              <Text style={styles.serviceTileTitle}>Lost & Found</Text>
              <Text style={styles.serviceTileSub}>Claim & log items</Text>
            </TouchableOpacity>

            {/* 2. SAFE WALK */}
            <TouchableOpacity
              style={[styles.serviceTile, { width: cardWidth }]}
              onPress={goToWalk}
              activeOpacity={0.75}
            >
              <View style={styles.serviceTileTop}>
                <View style={[styles.serviceIconSquircle, { backgroundColor: "#D1FAE5" }]}>
                  <Ionicons name="walk-outline" size={22} color="#059669" />
                </View>
                <Ionicons name="chevron-forward" size={15} color="#CBD5E1" />
              </View>
              <Text style={styles.serviceTileTitle}>Safe Walk</Text>
              <Text style={styles.serviceTileSub}>Live companion GPS</Text>
            </TouchableOpacity>

            {/* 3. CAMPUS MAP */}
            <TouchableOpacity
              style={[styles.serviceTile, { width: cardWidth }]}
              onPress={goToMap}
              activeOpacity={0.75}
            >
              <View style={styles.serviceTileTop}>
                <View style={[styles.serviceIconSquircle, { backgroundColor: "#EEF2FF" }]}>
                  <Ionicons name="map-outline" size={22} color="#4F46E5" />
                </View>
                <Ionicons name="chevron-forward" size={15} color="#CBD5E1" />
              </View>
              <Text style={styles.serviceTileTitle}>Campus Map</Text>
              <Text style={styles.serviceTileSub}>Safe zones & buildings</Text>
            </TouchableOpacity>

            {/* 4. HELPLINES */}
            <TouchableOpacity
              style={[styles.serviceTile, { width: cardWidth }]}
              onPress={goToEmergency}
              activeOpacity={0.75}
            >
              <View style={styles.serviceTileTop}>
                <View style={[styles.serviceIconSquircle, { backgroundColor: "#FFE4E6" }]}>
                  <Ionicons name="call-outline" size={22} color="#E11D48" />
                </View>
                <Ionicons name="chevron-forward" size={15} color="#CBD5E1" />
              </View>
              <Text style={styles.serviceTileTitle}>Helplines</Text>
              <Text style={styles.serviceTileSub}>24/7 Campus Security</Text>
            </TouchableOpacity>
          </View>

          {/* ===================================================
              6. RESOLUTION TRACKER (CLEAN LIGHT METRICS)
          =================================================== */}
          <View style={styles.trackerCard}>
            <View style={styles.trackerHeaderRow}>
              <View>
                <Text style={styles.trackerTitle}>Issue Resolution Tracker</Text>
                <Text style={styles.trackerSubTitle}>
                  {totalReports} total {totalReports === 1 ? "report" : "reports"} logged by you
                </Text>
              </View>

              <View
                style={[
                  styles.trackerPercentPill,
                  { backgroundColor: resolvedPercent > 0 ? "#ECFDF5" : "#F1F5F9" },
                ]}
              >
                <Text
                  style={[
                    styles.trackerPercentText,
                    { color: resolvedPercent > 0 ? "#059669" : "#64748B" },
                  ]}
                >
                  {resolvedPercent}% Solved
                </Text>
              </View>
            </View>

            {/* Slim Modern Progress Bar */}
            <View style={styles.progressBarTrack}>
              {totalReports > 0 ? (
                <>
                  <View
                    style={[
                      styles.progressBarFill,
                      { flex: resolvedReports || 0.001, backgroundColor: "#10B981" },
                    ]}
                  />
                  <View
                    style={[
                      styles.progressBarFill,
                      { flex: inProgressReports || 0.001, backgroundColor: "#4F46E5" },
                    ]}
                  />
                  <View
                    style={[
                      styles.progressBarFill,
                      { flex: pendingReports || 0.001, backgroundColor: "#F59E0B" },
                    ]}
                  />
                </>
              ) : (
                <View style={[styles.progressBarFill, { flex: 1, backgroundColor: "#E2E8F0" }]} />
              )}
            </View>

            {/* 3 Metric Stat Columns */}
            <View style={styles.trackerStatsRow}>
              <TouchableOpacity
                style={styles.trackerStatCol}
                onPress={goToReports}
                activeOpacity={0.7}
              >
                <Text style={[styles.trackerStatNumber, { color: "#D97706" }]}>
                  {pendingReports}
                </Text>
                <Text style={styles.trackerStatLabel}>Pending</Text>
              </TouchableOpacity>

              <View style={styles.trackerDivider} />

              <TouchableOpacity
                style={styles.trackerStatCol}
                onPress={goToReports}
                activeOpacity={0.7}
              >
                <Text style={[styles.trackerStatNumber, { color: "#4F46E5" }]}>
                  {inProgressReports}
                </Text>
                <Text style={styles.trackerStatLabel}>In Progress</Text>
              </TouchableOpacity>

              <View style={styles.trackerDivider} />

              <TouchableOpacity
                style={styles.trackerStatCol}
                onPress={goToReports}
                activeOpacity={0.7}
              >
                <Text style={[styles.trackerStatNumber, { color: "#059669" }]}>
                  {resolvedReports}
                </Text>
                <Text style={styles.trackerStatLabel}>Resolved</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ===================================================
              7. RECENT REPORTS ACTIVITY FEED
          =================================================== */}
          <View style={styles.feedHeaderRow}>
            <Text style={styles.feedHeading}>Recent Activity</Text>
            <TouchableOpacity onPress={goToReports} activeOpacity={0.7}>
              <Text style={styles.feedViewAll}>View all ({totalReports}) ›</Text>
            </TouchableOpacity>
          </View>

          {reports.length === 0 ? (
            <View style={styles.feedEmptyCard}>
              <Ionicons name="checkmark-circle-outline" size={40} color="#10B981" />
              <Text style={styles.feedEmptyTitle}>No Active Issues</Text>
              <Text style={styles.feedEmptyDesc}>
                All reported campus facilities are currently in working order.
              </Text>
            </View>
          ) : (
            reports.slice(0, 3).map((report) => {
              const statusStyle = getStatusStyle(report.status);
              const icon = getCategoryIcon(report.category);

              return (
                <TouchableOpacity
                  key={report.id || report._id}
                  style={styles.incidentRowCard}
                  onPress={() => goToReportDetails(report.id || report._id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.incidentLeftIcon}>
                    <Ionicons name={icon} size={20} color="#4F46E5" />
                  </View>

                  <View style={styles.incidentInfo}>
                    <Text style={styles.incidentTitle} numberOfLines={1}>
                      {report.title}
                    </Text>
                    <Text style={styles.incidentSubtitle} numberOfLines={1}>
                      {report.location || "Campus"} • {formatRelativeTime(report.createdAt)}
                    </Text>
                  </View>

                  <View style={[styles.incidentBadge, { backgroundColor: statusStyle.bg }]}>
                    <View style={[styles.incidentDot, { backgroundColor: statusStyle.dot }]} />
                    <Text style={[styles.incidentBadgeText, { color: statusStyle.text }]}>
                      {report.status}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}

          <View style={{ height: 25 }} />
        </ScrollView>

        {/* Floating Bottom Navigation Bar */}
        <BottomNavBar activeTab="home" />
      </View>
    </SafeAreaView>
  );
}

// ============================================================
// LUXURY LIGHT STYLES (NO DARK PURPLE COVERS)
// ============================================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 0) + 4 : 8,
  },
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  // 1. TOP BAR
  topBar: {
    height: 58,
    backgroundColor: "#F8FAFC",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginBottom: 4,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    position: "relative",
  },
  brandCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandLogoIcon: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
  },
  brandTitleText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.4,
  },
  notificationBadge: {
    position: "absolute",
    top: 9,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#E11D48",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  // 2. SCROLL CONTENT
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
  },

  // 3. STUDENT GREETING & STATUS
  studentHeaderSection: {
    marginBottom: 12,
  },
  studentIdentityRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  studentAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  studentAvatarText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  studentGreetingWrap: {
    flex: 1,
  },
  studentNameLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  studentDeptLabel: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
    fontWeight: "500",
  },
  liveSecurityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  glowingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
  },
  liveSecurityPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },

  // 4. ADVISORY BANNER (SLEEK MODERN PILL)
  advisoryBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF1F2",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFE4E6",
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 14,
    gap: 8,
  },
  advisoryBadgePill: {
    backgroundColor: "#E11D48",
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  advisoryBadgePillText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },
  advisoryMessageText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#9F1239",
  },

  // 5. PRIMARY ACTION CARD
  primaryActionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  primaryActionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
    marginRight: 10,
  },
  primaryActionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryActionTextWrap: {
    flex: 1,
  },
  primaryActionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
  primaryActionSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 15,
  },
  primaryActionBtn: {
    backgroundColor: "#4F46E5",
    borderRadius: 11,
    paddingVertical: 9,
    paddingHorizontal: 14,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryActionBtnText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  // 6. SERVICES SECTION
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
  sectionSubHeading: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
  },
  servicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 18,
  },
  serviceTile: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 13,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  serviceTileTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  serviceIconSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceTileTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  serviceTileSub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },

  // 7. TRACKER CARD
  trackerCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    marginBottom: 18,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  trackerHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  trackerTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  trackerSubTitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },
  trackerPercentPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  trackerPercentText: {
    fontSize: 11,
    fontWeight: "800",
  },
  progressBarTrack: {
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#F1F5F9",
    flexDirection: "row",
    overflow: "hidden",
    marginBottom: 14,
  },
  progressBarFill: {
    height: "100%",
  },
  trackerStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#F8FAFC",
    paddingTop: 10,
  },
  trackerStatCol: {
    alignItems: "center",
    flex: 1,
  },
  trackerStatNumber: {
    fontSize: 18,
    fontWeight: "800",
  },
  trackerStatLabel: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "500",
  },
  trackerDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#F1F5F9",
  },

  // 8. RECENT FEED
  feedHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  feedHeading: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  feedViewAll: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4F46E5",
  },
  incidentRowCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 13,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },
  incidentLeftIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  incidentInfo: {
    flex: 1,
  },
  incidentTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  incidentSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  incidentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  incidentDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  incidentBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  feedEmptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 24,
    alignItems: "center",
    marginTop: 6,
  },
  feedEmptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 8,
  },
  feedEmptyDesc: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
  },
});
