import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useReports } from "../../context/ReportsContext";
import { notificationsApi } from "../../constants/api";
import BottomNavBar from "../../components/navigation/BottomNavBar";

// ============================================================
// PROFESSIONAL NOTIFICATIONS & ACTIVITY FEED
// ============================================================
export default function Notifications() {
  const { reports, loading } = useReports();
  const [readIds, setReadIds] = useState([]);
  const [backendNotifications, setBackendNotifications] = useState([]);
  const [filterType, setFilterType] = useState("all"); // "all" | "sos" | "reports"

  useEffect(() => {
    loadBackendNotifications();
  }, []);

  const loadBackendNotifications = async () => {
    try {
      const response = await notificationsApi.getMyNotifications();
      if (
        response.success &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        setBackendNotifications(
          response.data.map((n) => ({
            id: n._id || n.id,
            reportId: n.report ? String(n.report) : "",
            title: n.title,
            message: n.message,
            time: n.createdAt || new Date().toISOString(),
            isRead: n.isRead,
          }))
        );
      }
    } catch (e) {
      console.log("Error loading backend notifications:", e);
    }
  };

  // Fallback notifications generated from local reports
  const reportNotifications = [];
  reports.forEach((report, index) => {
    reportNotifications.push({
      id: index * 10 + 1,
      reportId: String(report.id || report._id),
      title: "Report Submitted",
      message: `${report.title} has been logged successfully.`,
      time: String(report.createdAt || new Date().toISOString()),
    });
    if (report.status === "Pending") {
      reportNotifications.push({
        id: index * 10 + 2,
        reportId: String(report.id || report._id),
        title: "Report Under Review",
        message: `${report.title} is currently queued for inspection.`,
        time: String(report.createdAt || new Date().toISOString()),
      });
    }
    if (report.status === "In Progress") {
      reportNotifications.push({
        id: index * 10 + 3,
        reportId: String(report.id || report._id),
        title: "Maintenance In Progress",
        message: `Maintenance team is addressing: ${report.title}.`,
        time: String(report.createdAt || new Date().toISOString()),
      });
    }
    if (report.status === "Resolved") {
      reportNotifications.push({
        id: index * 10 + 4,
        reportId: String(report.id || report._id),
        title: "Incident Resolved",
        message: `${report.title} has been resolved.`,
        time: String(report.createdAt || new Date().toISOString()),
      });
    }
  });

  const allNotifications =
    backendNotifications.length > 0
      ? backendNotifications
      : reportNotifications;

  // Filter logic
  const notifications = allNotifications.filter((n) => {
    if (filterType === "sos") {
      return (
        n.title.toLowerCase().includes("sos") ||
        n.title.toLowerCase().includes("panic") ||
        n.title.toLowerCase().includes("emergency")
      );
    }
    if (filterType === "reports") {
      return (
        !n.title.toLowerCase().includes("sos") &&
        !n.title.toLowerCase().includes("panic")
      );
    }
    return true;
  });

  // ============================================================
  // MARK AS READ
  // ============================================================
  const markAsRead = async (id) => {
    if (!readIds.includes(id)) {
      setReadIds((prev) => [...prev, id]);
      try {
        await notificationsApi.markAsRead(id);
      } catch (e) {}
    }
  };

  const markAllAsRead = async () => {
    const ids = notifications.map((n) => n.id);
    setReadIds(ids);
    try {
      await notificationsApi.markAllAsRead();
    } catch (e) {}
  };

  const clearNotifications = () => {
    Alert.alert(
      "Clear Notifications",
      "Do you want to mark all activity notifications as read?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Mark All Read", onPress: markAllAsRead },
      ]
    );
  };

  const openItem = (notification) => {
    markAsRead(notification.id);
    if (notification.reportId) {
      router.push(`/(drawer)/report-details?id=${notification.reportId}`);
    } else if (
      notification.title.toLowerCase().includes("sos") ||
      notification.title.toLowerCase().includes("emergency")
    ) {
      router.push("/(drawer)/emergency");
    }
  };

  // ============================================================
  // HELPERS: Formatting & Type Icons
  // ============================================================
  const formatTime = (timeStr) => {
    if (!timeStr) return "Just now";
    const date = new Date(timeStr);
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

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  };

  const formatMessage = (msg) => {
    if (!msg) return "";
    // Clean up long coordinate decimals
    return msg.replace(
      /(\d+\.\d{4})\d+/g,
      "$1"
    );
  };

  const getNotificationTheme = (title) => {
    const t = (title || "").toLowerCase();
    if (t.includes("sos") || t.includes("panic") || t.includes("distress") || t.includes("emergency")) {
      return {
        icon: "alert-circle",
        color: "#E11D48",
        bg: "#FFF1F2",
        border: "#FECDD3",
        actionText: "View Emergency Signal",
      };
    }
    if (t.includes("resolved")) {
      return {
        icon: "checkmark-circle",
        color: "#10B981",
        bg: "#ECFDF5",
        border: "#D1FAE5",
        actionText: "View Resolution Details",
      };
    }
    if (t.includes("progress") || t.includes("review")) {
      return {
        icon: "construct",
        color: "#4F46E5",
        bg: "#EEF2FF",
        border: "#C7D2FE",
        actionText: "Track Ticket Progress",
      };
    }
    if (t.includes("lost") || t.includes("found")) {
      return {
        icon: "cube",
        color: "#D97706",
        bg: "#FFFBEB",
        border: "#FDE68A",
        actionText: "View Lost & Found Item",
      };
    }
    return {
      icon: "notifications",
      color: "#4F46E5",
      bg: "#EEF2FF",
      border: "#C7D2FE",
      actionText: "View Details",
    };
  };

  const unreadCount = allNotifications.filter(
    (n) => !readIds.includes(n.id) && !n.isRead
  ).length;

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.container}>
        {/* ======================================================
            HEADER
        ====================================================== */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.push("/(drawer)")}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#0F172A" />
          </TouchableOpacity>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSubtitle}>
              {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
            </Text>
          </View>

          <View style={styles.headerRight}>
            {unreadCount > 0 && (
              <TouchableOpacity
                style={styles.readAllButton}
                onPress={clearNotifications}
                activeOpacity={0.7}
              >
                <Ionicons name="checkmark-done" size={16} color="#4F46E5" />
                <Text style={styles.readAllText}>Read all</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ======================================================
            FILTER CHIPS
        ====================================================== */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterChip,
              filterType === "all" && styles.activeFilterChip,
            ]}
            onPress={() => setFilterType("all")}
          >
            <Text
              style={[
                styles.filterChipText,
                filterType === "all" && styles.activeFilterChipText,
              ]}
            >
              All ({allNotifications.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              filterType === "sos" && styles.activeFilterChipRed,
            ]}
            onPress={() => setFilterType("sos")}
          >
            <Text
              style={[
                styles.filterChipText,
                filterType === "sos" && styles.activeFilterChipTextRed,
              ]}
            >
              🚨 SOS Alerts
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              filterType === "reports" && styles.activeFilterChip,
            ]}
            onPress={() => setFilterType("reports")}
          >
            <Text
              style={[
                styles.filterChipText,
                filterType === "reports" && styles.activeFilterChipText,
              ]}
            >
              📋 Reports
            </Text>
          </TouchableOpacity>
        </View>

        {/* ======================================================
            NOTIFICATION LIST
        ====================================================== */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Unread banner */}
          {unreadCount > 0 && (
            <View style={styles.unreadBanner}>
              <View style={styles.unreadIconWrap}>
                <Ionicons name="notifications" size={18} color="#4F46E5" />
              </View>
              <View style={styles.unreadBannerTextWrap}>
                <Text style={styles.unreadBannerTitle}>
                  {unreadCount} Unread Notification{unreadCount > 1 ? "s" : ""}
                </Text>
                <Text style={styles.unreadBannerSub}>
                  Tap any item to view details or dispatch info.
                </Text>
              </View>
            </View>
          )}

          {notifications.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Ionicons
                  name="notifications-off-outline"
                  size={38}
                  color="#94A3B8"
                />
              </View>
              <Text style={styles.emptyTitle}>No Notifications Found</Text>
              <Text style={styles.emptyText}>
                You have no notifications in this category. New safety alerts
                and ticket updates will appear here automatically.
              </Text>
            </View>
          ) : (
            notifications.map((notification) => {
              const isRead =
                readIds.includes(notification.id) || notification.isRead;
              const theme = getNotificationTheme(notification.title);
              const formattedTime = formatTime(notification.time);
              const cleanMsg = formatMessage(notification.message);

              return (
                <TouchableOpacity
                  key={notification.id}
                  style={[
                    styles.notificationCard,
                    !isRead && styles.unreadCardBorder,
                  ]}
                  onPress={() => openItem(notification)}
                  activeOpacity={0.85}
                >
                  {/* Left Themed Icon */}
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: theme.bg, borderColor: theme.border },
                    ]}
                  >
                    <Ionicons
                      name={theme.icon}
                      size={20}
                      color={theme.color}
                    />
                  </View>

                  {/* Main Content */}
                  <View style={styles.cardContent}>
                    {/* Header: Title + Formatted Time */}
                    <View style={styles.cardHeaderRow}>
                      <Text
                        style={[
                          styles.cardTitle,
                          !isRead && styles.cardTitleUnread,
                        ]}
                        numberOfLines={1}
                      >
                        {notification.title}
                      </Text>

                      <View style={styles.timeWrap}>
                        <Text style={styles.timeText}>{formattedTime}</Text>
                        {!isRead && <View style={styles.blueDot} />}
                      </View>
                    </View>

                    {/* Message */}
                    <Text style={styles.cardMessage} numberOfLines={2}>
                      {cleanMsg}
                    </Text>

                    {/* Bottom Action Link */}
                    <View style={styles.actionRow}>
                      <Text
                        style={[
                          styles.actionText,
                          { color: theme.color },
                        ]}
                      >
                        {theme.actionText}
                      </Text>
                      <Ionicons
                        name="arrow-forward"
                        size={12}
                        color={theme.color}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}

          <View style={{ height: 25 }} />
        </ScrollView>

        <BottomNavBar activeTab="home" />
      </View>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
  },
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },

  // 1. HEADER
  header: {
    height: 64,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleWrap: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  readAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  readAllText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4F46E5",
  },

  // 2. FILTER CHIPS
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
  },
  activeFilterChip: {
    backgroundColor: "#4F46E5",
  },
  activeFilterChipRed: {
    backgroundColor: "#E11D48",
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  activeFilterChipText: {
    color: "#FFFFFF",
  },
  activeFilterChipTextRed: {
    color: "#FFFFFF",
  },

  // 3. CONTENT
  content: {
    padding: 16,
    paddingBottom: 25,
  },
  unreadBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#C7D2FE",
    marginBottom: 16,
    gap: 10,
  },
  unreadIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  unreadBannerTextWrap: {
    flex: 1,
  },
  unreadBannerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#4F46E5",
  },
  unreadBannerSub: {
    fontSize: 11,
    color: "#475467",
    marginTop: 1,
  },

  // 4. NOTIFICATION CARD
  notificationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
    gap: 12,
  },
  unreadCardBorder: {
    borderColor: "#C7D2FE",
    backgroundColor: "#F8FAFF",
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    paddingRight: 6,
  },
  cardTitleUnread: {
    fontWeight: "800",
  },
  timeWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  timeText: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
  },
  blueDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#4F46E5",
  },
  cardMessage: {
    fontSize: 12,
    lineHeight: 18,
    color: "#64748B",
    marginTop: 4,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "700",
  },

  // 5. EMPTY CARD
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    marginTop: 20,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  emptyText: {
    fontSize: 12,
    lineHeight: 18,
    color: "#64748B",
    textAlign: "center",
    marginTop: 6,
  },
});
