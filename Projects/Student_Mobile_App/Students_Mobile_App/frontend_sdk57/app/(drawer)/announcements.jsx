import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Modal,
  Linking,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { announcementsApi } from "../../constants/api";

// ============================================================
// CAMPUS SAFETY BULLETINS & LIVE NOTICE BOARD SCREEN
// ============================================================
export default function AnnouncementsScreen() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Selected filter: "all" | "emergency" | "maintenance" | "academic" | "security"
  const [activeFilter, setActiveFilter] = useState("all");

  // Selected announcement for full detail modal
  const [selectedBulletin, setSelectedBulletin] = useState(null);

  // Fetch announcements from backend
  const loadAnnouncements = async () => {
    try {
      const res = await announcementsApi.getAll();
      if (res && res.success && Array.isArray(res.data)) {
        setAnnouncements(res.data);
      }
    } catch (error) {
      console.log("Error loading announcements:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadAnnouncements();
  }, []);

  // Filtered list
  const filteredList = announcements.filter((item) => {
    if (activeFilter === "all") return true;
    return item.category === activeFilter;
  });

  // Top Pinned Announcement (if any)
  const pinnedItem = announcements.find((item) => item.isPinned);

  // Helper: Format date
  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Recently";
    }
  };

  // Helper: Category badge styling
  const getCategoryTheme = (category) => {
    switch (category) {
      case "emergency":
        return {
          label: "EMERGENCY ALERT",
          bg: "#FEF2F2",
          border: "#FCA5A5",
          color: "#DC2626",
          icon: "warning",
        };
      case "maintenance":
        return {
          label: "MAINTENANCE",
          bg: "#FFFBEB",
          border: "#FDE68A",
          color: "#D97706",
          icon: "construct",
        };
      case "academic":
        return {
          label: "ACADEMIC & LIBRARY",
          bg: "#EFF6FF",
          border: "#BFDBFE",
          color: "#1769D2",
          icon: "book",
        };
      case "security":
        return {
          label: "HEALTH & SAFETY",
          bg: "#F0FDF4",
          border: "#BBF7D0",
          color: "#16A34A",
          icon: "shield-checkmark",
        };
      default:
        return {
          label: "CAMPUS NOTICE",
          bg: "#F8FAFC",
          border: "#E2E8F0",
          color: "#475467",
          icon: "megaphone",
        };
    }
  };

  // Share bulletin via WhatsApp / SMS
  const shareBulletin = (bulletin) => {
    const text = `📢 CAMPUS NOTICE: ${bulletin.title}\n\n${bulletin.message}\n\nIssued by: ${bulletin.department || "Campus Administration"}`;
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(text)}`).catch(() => {
      Linking.openURL(`sms:?body=${encodeURIComponent(text)}`).catch(() => {
        Alert.alert("Share Bulletin", text);
      });
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* ======================================================
            HEADER
        ====================================================== */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.push("/")}
          >
            <Ionicons name="arrow-back" size={26} color="#101828" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Campus Bulletins</Text>
            <Text style={styles.headerSub}>Official Notice Board</Text>
          </View>

          <View style={styles.countPill}>
            <Text style={styles.countPillText}>{announcements.length}</Text>
          </View>
        </View>

        {/* ======================================================
            CATEGORY FILTER BAR
        ====================================================== */}
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <TouchableOpacity
              style={[
                styles.filterChip,
                activeFilter === "all" && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilter("all")}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === "all" && styles.filterTextActive,
                ]}
              >
                All ({announcements.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                activeFilter === "emergency" && styles.filterChipActiveAlert,
              ]}
              onPress={() => setActiveFilter("emergency")}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === "emergency" && styles.filterTextActive,
                ]}
              >
                🚨 Emergency
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                activeFilter === "maintenance" && styles.filterChipActiveWarn,
              ]}
              onPress={() => setActiveFilter("maintenance")}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === "maintenance" && styles.filterTextActive,
                ]}
              >
                ⚡ Maintenance
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                activeFilter === "academic" && styles.filterChipActiveInfo,
              ]}
              onPress={() => setActiveFilter("academic")}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === "academic" && styles.filterTextActive,
                ]}
              >
                📚 Academic
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                activeFilter === "security" && styles.filterChipActiveSuccess,
              ]}
              onPress={() => setActiveFilter("security")}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === "security" && styles.filterTextActive,
                ]}
              >
                🛡️ Health & Safety
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* ======================================================
            BULLETINS LIST
        ====================================================== */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1769D2" />
            <Text style={styles.loadingText}>Loading campus bulletins...</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.listContainer}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {/* PINNED URGENT BROADCAST BANNER */}
            {pinnedItem && activeFilter === "all" && (
              <TouchableOpacity
                style={styles.pinnedBanner}
                activeOpacity={0.85}
                onPress={() => setSelectedBulletin(pinnedItem)}
              >
                <View style={styles.pinnedHeader}>
                  <View style={styles.pinnedBadge}>
                    <Ionicons name="megaphone" size={14} color="#FFFFFF" />
                    <Text style={styles.pinnedBadgeText}>URGENT ADVISORY</Text>
                  </View>
                  <Text style={styles.pinnedTime}>
                    {formatDate(pinnedItem.createdAt)}
                  </Text>
                </View>

                <Text style={styles.pinnedTitle}>{pinnedItem.title}</Text>
                <Text style={styles.pinnedMessage} numberOfLines={2}>
                  {pinnedItem.message}
                </Text>

                <View style={styles.pinnedFooter}>
                  <Text style={styles.pinnedDept}>
                    🏛️ {pinnedItem.department}
                  </Text>
                  <Text style={styles.pinnedReadMore}>
                    Read Full Advisory →
                  </Text>
                </View>
              </TouchableOpacity>
            )}

            {/* LIST OF BULLETINS */}
            {filteredList.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="newspaper-outline"
                  size={50}
                  color="#94A3B8"
                />
                <Text style={styles.emptyTitle}>No Bulletins Found</Text>
                <Text style={styles.emptySubtitle}>
                  There are currently no announcements under this category.
                </Text>
              </View>
            ) : (
              filteredList.map((item) => {
                const theme = getCategoryTheme(item.category);
                return (
                  <TouchableOpacity
                    key={item._id || item.id}
                    style={styles.card}
                    activeOpacity={0.8}
                    onPress={() => setSelectedBulletin(item)}
                  >
                    {/* Top Row: Category Pill & Time */}
                    <View style={styles.cardTopRow}>
                      <View
                        style={[
                          styles.categoryPill,
                          {
                            backgroundColor: theme.bg,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <Ionicons
                          name={theme.icon}
                          size={12}
                          color={theme.color}
                        />
                        <Text
                          style={[
                            styles.categoryPillText,
                            { color: theme.color },
                          ]}
                        >
                          {theme.label}
                        </Text>
                      </View>

                      <Text style={styles.cardDate}>
                        {formatDate(item.createdAt)}
                      </Text>
                    </View>

                    {/* Title */}
                    <Text style={styles.cardTitle}>{item.title}</Text>

                    {/* Message Preview */}
                    <Text style={styles.cardMessage} numberOfLines={3}>
                      {item.message}
                    </Text>

                    {/* Affected Areas Tags */}
                    {item.affectedAreas && item.affectedAreas.length > 0 && (
                      <View style={styles.areasRow}>
                        {item.affectedAreas.map((area, idx) => (
                          <View key={idx} style={styles.areaTag}>
                            <Ionicons
                              name="location-outline"
                              size={12}
                              color="#475467"
                            />
                            <Text style={styles.areaTagText}>{area}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* Footer Row */}
                    <View style={styles.cardFooter}>
                      <Text style={styles.cardDept} numberOfLines={1}>
                        By: {item.department || "Administration"}
                      </Text>

                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          style={styles.shareIconBtn}
                          onPress={() => shareBulletin(item)}
                        >
                          <Ionicons
                            name="share-social-outline"
                            size={18}
                            color="#1769D2"
                          />
                        </TouchableOpacity>

                        <Text style={styles.readMoreText}>Details →</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        )}

        {/* ======================================================
            FULL BULLETIN DETAIL MODAL
        ====================================================== */}
        {selectedBulletin && (
          <Modal
            visible={true}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setSelectedBulletin(null)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalCard}>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <View
                    style={[
                      styles.categoryPill,
                      {
                        backgroundColor: getCategoryTheme(
                          selectedBulletin.category
                        ).bg,
                        borderColor: getCategoryTheme(
                          selectedBulletin.category
                        ).border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={getCategoryTheme(selectedBulletin.category).icon}
                      size={13}
                      color={getCategoryTheme(selectedBulletin.category).color}
                    />
                    <Text
                      style={[
                        styles.categoryPillText,
                        {
                          color: getCategoryTheme(selectedBulletin.category)
                            .color,
                        },
                      ]}
                    >
                      {getCategoryTheme(selectedBulletin.category).label}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => setSelectedBulletin(null)}
                    style={styles.modalCloseBtn}
                  >
                    <Ionicons name="close-circle" size={28} color="#94A3B8" />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.modalScroll}
                  showsVerticalScrollIndicator={false}
                >
                  <Text style={styles.modalTitle}>
                    {selectedBulletin.title}
                  </Text>

                  {/* Metadata Row */}
                  <View style={styles.modalMetaRow}>
                    <View style={styles.modalMetaItem}>
                      <Ionicons
                        name="business-outline"
                        size={15}
                        color="#64748B"
                      />
                      <Text style={styles.modalMetaText}>
                        {selectedBulletin.department}
                      </Text>
                    </View>
                    <View style={styles.modalMetaItem}>
                      <Ionicons
                        name="time-outline"
                        size={15}
                        color="#64748B"
                      />
                      <Text style={styles.modalMetaText}>
                        {formatDate(selectedBulletin.createdAt)}
                      </Text>
                    </View>
                  </View>

                  {/* Affected Areas */}
                  {selectedBulletin.affectedAreas &&
                    selectedBulletin.affectedAreas.length > 0 && (
                      <View style={styles.modalAreasBox}>
                        <Text style={styles.modalAreasHeading}>
                          Affected Campus Areas:
                        </Text>
                        <View style={styles.areasRow}>
                          {selectedBulletin.affectedAreas.map((area, i) => (
                            <View key={i} style={styles.modalAreaChip}>
                              <Ionicons
                                name="location"
                                size={12}
                                color="#1769D2"
                              />
                              <Text style={styles.modalAreaChipText}>
                                {area}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}

                  {/* Full Message Body */}
                  <Text style={styles.modalBody}>
                    {selectedBulletin.message}
                  </Text>

                  {/* Official Notice Advisory Box */}
                  <View style={styles.advisoryBox}>
                    <Ionicons
                      name="shield-checkmark"
                      size={22}
                      color="#16A34A"
                    />
                    <Text style={styles.advisoryText}>
                      This is an official advisory issued by{" "}
                      {selectedBulletin.postedBy || "Campus Administration"}.
                      Follow campus instructions and keep emergency numbers
                      handy.
                    </Text>
                  </View>
                </ScrollView>

                {/* Modal Actions */}
                <View style={styles.modalFooterActions}>
                  <TouchableOpacity
                    style={styles.modalShareBtn}
                    onPress={() => shareBulletin(selectedBulletin)}
                  >
                    <Ionicons
                      name="share-social-outline"
                      size={18}
                      color="#1769D2"
                    />
                    <Text style={styles.modalShareBtnText}>Share</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.modalEmergencyBtn}
                    onPress={() => {
                      setSelectedBulletin(null);
                      router.push("/(drawer)/emergency");
                    }}
                  >
                    <Ionicons name="warning" size={18} color="#FFFFFF" />
                    <Text style={styles.modalEmergencyBtnText}>
                      Emergency SOS
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        )}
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
    backgroundColor: "#F7F9FC",
  },
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },
  header: {
    height: 70,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#101828",
  },
  headerSub: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1769D2",
    marginTop: 2,
  },
  countPill: {
    backgroundColor: "#EAF2FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  countPillText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1769D2",
  },

  // Filters
  filterBar: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F4F7",
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
  },
  filterChipActive: {
    backgroundColor: "#1769D2",
  },
  filterChipActiveAlert: {
    backgroundColor: "#DC2626",
  },
  filterChipActiveWarn: {
    backgroundColor: "#D97706",
  },
  filterChipActiveInfo: {
    backgroundColor: "#1769D2",
  },
  filterChipActiveSuccess: {
    backgroundColor: "#16A34A",
  },
  filterText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475467",
  },
  filterTextActive: {
    color: "#FFFFFF",
  },

  // List
  listContainer: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
  },

  // Pinned Banner
  pinnedBanner: {
    backgroundColor: "#DC2626",
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    elevation: 5,
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  pinnedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  pinnedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pinnedBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  pinnedTime: {
    color: "#FEE2E2",
    fontSize: 11,
    fontWeight: "600",
  },
  pinnedTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 22,
    marginBottom: 6,
  },
  pinnedMessage: {
    color: "#FEE2E2",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  pinnedFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    paddingTop: 10,
  },
  pinnedDept: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  pinnedReadMore: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },

  // Cards
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  cardDate: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#101828",
    lineHeight: 22,
    marginBottom: 6,
  },
  cardMessage: {
    fontSize: 13,
    color: "#475467",
    lineHeight: 19,
    marginBottom: 12,
  },
  areasRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  areaTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  areaTagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475467",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
  },
  cardDept: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
    flex: 1,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  shareIconBtn: {
    padding: 4,
  },
  readMoreText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1769D2",
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#101828",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 18,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    maxHeight: "85%",
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalCloseBtn: {
    padding: 2,
  },
  modalScroll: {
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#101828",
    lineHeight: 26,
    marginBottom: 10,
  },
  modalMetaRow: {
    flexDirection: "row",
    gap: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    marginBottom: 14,
  },
  modalMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  modalMetaText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  modalAreasBox: {
    marginBottom: 14,
  },
  modalAreasHeading: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 6,
  },
  modalAreaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  modalAreaChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1769D2",
  },
  modalBody: {
    fontSize: 14,
    lineHeight: 22,
    color: "#334155",
    marginBottom: 18,
  },
  advisoryBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    padding: 14,
    borderRadius: 14,
    gap: 10,
    marginBottom: 10,
  },
  advisoryText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: "#166534",
    fontWeight: "600",
  },
  modalFooterActions: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 8,
  },
  modalShareBtn: {
    flex: 1,
    height: 48,
    backgroundColor: "#EFF6FF",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  modalShareBtnText: {
    color: "#1769D2",
    fontSize: 14,
    fontWeight: "700",
  },
  modalEmergencyBtn: {
    flex: 1,
    height: 48,
    backgroundColor: "#DC2626",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  modalEmergencyBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
