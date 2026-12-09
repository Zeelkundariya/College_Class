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
  TextInput,
  Image,
  Alert,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { lostFoundApi } from "../../constants/api";
import { useAuth } from "../../context/AuthContext";
import BottomNavBar from "../../components/navigation/BottomNavBar";

const CATEGORIES = [
  "All",
  "ID & Cards",
  "Electronics",
  "Keys",
  "Books & Stationery",
  "Accessories",
  "Other",
];

// ============================================================
// LOST & FOUND SCREEN
// ============================================================
export default function LostFoundScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Active Tab: "found" (Ready for pickup) or "lost" (Searching)
  const [activeTab, setActiveTab] = useState("found");

  // Category Filter
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Selected Item for Detail / Claim Modal
  const [selectedItem, setSelectedItem] = useState(null);

  // Report Modal State
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportType, setReportType] = useState("found"); // "lost" or "found"
  const [reportTitle, setReportTitle] = useState("");
  const [reportDesc, setReportDesc] = useState("");
  const [reportCategory, setReportCategory] = useState("ID & Cards");
  const [reportLocation, setReportLocation] = useState("");
  const [reportCollectionSpot, setReportCollectionSpot] = useState("");
  const [reportPhone, setReportPhone] = useState("");
  const [reportImage, setReportImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Load items from backend
  const loadItems = async () => {
    try {
      const res = await lostFoundApi.getAll(activeTab, selectedCategory);
      if (res && res.success && Array.isArray(res.data)) {
        setItems(res.data);
      }
    } catch (e) {
      console.log("Error loading lost & found items:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [activeTab, selectedCategory]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadItems();
  }, [activeTab, selectedCategory]);

  // Pick Image from camera / library
  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Needed", "Please allow gallery access to upload a photo.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.6,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setReportImage(result.assets[0].uri);
      }
    } catch (err) {
      console.log("Image picker error:", err);
    }
  };

  // Submit new Lost / Found Item
  const handleCreateItem = async () => {
    if (!reportTitle.trim() || !reportLocation.trim() || !reportDesc.trim()) {
      Alert.alert("Missing Fields", "Please provide a title, location, and brief description.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await lostFoundApi.create({
        title: reportTitle.trim(),
        description: reportDesc.trim(),
        type: reportType,
        category: reportCategory,
        location: reportLocation.trim(),
        collectionSpot:
          reportType === "found"
            ? reportCollectionSpot.trim() || "Main Security Desk"
            : "Contact Owner",
        contactPhone: reportPhone.trim() || "9999999999",
        image: reportImage,
        studentName: user?.name || "Campus Student",
      });

      if (res && res.success) {
        Alert.alert(
          "Success! 🎉",
          `${reportType === "found" ? "Found item" : "Lost item"} posted successfully to the notice board.`
        );
        // Reset form
        setReportTitle("");
        setReportDesc("");
        setReportLocation("");
        setReportCollectionSpot("");
        setReportPhone("");
        setReportImage(null);
        setReportModalVisible(false);
        // Reload list
        loadItems();
      } else {
        Alert.alert("Error", res?.message || "Failed to post item.");
      }
    } catch (e) {
      console.log("Create item error:", e);
      Alert.alert("Error", "Could not connect to server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Mark Item as Claimed
  const handleClaimItem = async (item) => {
    Alert.alert(
      "Confirm Collection",
      `Are you sure you want to mark "${item.title}" as collected / claimed?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Mark Claimed",
          onPress: async () => {
            try {
              const res = await lostFoundApi.claim(item._id || item.id);
              if (res && res.success) {
                Alert.alert("Item Claimed! 🎉", "Item marked as safely collected.");
                setSelectedItem(null);
                loadItems();
              }
            } catch (e) {
              Alert.alert("Error", "Failed to update item status.");
            }
          },
        },
      ]
    );
  };

  // Call Phone helper
  const callContact = (phone) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert("Cannot Call", `Phone dialer failed to open for ${phone}`);
    });
  };

  // Helper: Get Category Icon
  const getCategoryIcon = (category) => {
    switch (category) {
      case "ID & Cards":
        return "card";
      case "Electronics":
        return "hardware-chip";
      case "Keys":
        return "key";
      case "Books & Stationery":
        return "book";
      case "Accessories":
        return "watch";
      case "Clothing":
        return "shirt";
      default:
        return "cube";
    }
  };

  // Helper: Format Date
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
            <Text style={styles.headerTitle}>Lost & Found Hub</Text>
            <Text style={styles.headerSub}>Campus Collection & Recovery</Text>
          </View>

          <TouchableOpacity
            style={styles.headerRefreshBtn}
            onPress={onRefresh}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh-outline" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* ======================================================
            TYPE SELECTOR TABS (Found vs Lost)
        ====================================================== */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === "found" && styles.activeTabFound,
            ]}
            onPress={() => setActiveTab("found")}
          >
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={activeTab === "found" ? "#FFFFFF" : "#10B981"}
            />
            <Text
              style={[
                styles.tabText,
                activeTab === "found" && styles.activeTabText,
              ]}
            >
              Found (Collect Here)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === "lost" && styles.activeTabLost,
            ]}
            onPress={() => setActiveTab("lost")}
          >
            <Ionicons
              name="search"
              size={18}
              color={activeTab === "lost" ? "#FFFFFF" : "#E11D48"}
            />
            <Text
              style={[
                styles.tabText,
                activeTab === "lost" && styles.activeTabText,
              ]}
            >
              Lost (Searching)
            </Text>
          </TouchableOpacity>
        </View>

        {/* ======================================================
            CATEGORY FILTER CHIPS
        ====================================================== */}
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.filterChip,
                  selectedCategory === cat && (activeTab === "found" ? styles.filterChipActiveGreen : styles.filterChipActiveRed),
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.filterText,
                    selectedCategory === cat && styles.filterTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ======================================================
            ITEMS LIST
        ====================================================== */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4F46E5" />
            <Text style={styles.loadingText}>Fetching campus items...</Text>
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
            {items.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name={activeTab === "found" ? "gift-outline" : "search-outline"}
                  size={54}
                  color="#94A3B8"
                />
                <Text style={styles.emptyTitle}>
                  {activeTab === "found" ? "No Found Items" : "No Lost Reports"}
                </Text>
                <Text style={styles.emptySubtitle}>
                  {activeTab === "found"
                    ? "No items are currently waiting for collection under this category."
                    : "No students have reported lost items under this category."}
                </Text>
                <TouchableOpacity
                  style={styles.emptyButton}
                  onPress={() => setReportModalVisible(true)}
                >
                  <Ionicons name="add" size={18} color="#FFFFFF" />
                  <Text style={styles.emptyButtonText}>
                    {activeTab === "found" ? "Report a Found Item" : "Report a Lost Item"}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              items.map((item) => {
                const isFound = item.type === "found";
                const isClaimed = item.status === "claimed";
                return (
                  <TouchableOpacity
                    key={item._id || item.id}
                    style={[
                      styles.card,
                      isClaimed && styles.cardClaimed,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => setSelectedItem(item)}
                  >
                    {/* Top Row: Category badge & Status Pill */}
                    <View style={styles.cardHeader}>
                      <View style={styles.categoryBadge}>
                        <Ionicons
                          name={getCategoryIcon(item.category)}
                          size={14}
                          color="#4F46E5"
                        />
                        <Text style={styles.categoryBadgeText}>
                          {item.category}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.statusPill,
                          isClaimed
                            ? styles.statusClaimed
                            : isFound
                            ? styles.statusAvailable
                            : styles.statusSearching,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusPillText,
                            isClaimed
                              ? styles.statusClaimedText
                              : isFound
                              ? styles.statusAvailableText
                              : styles.statusSearchingText,
                          ]}
                        >
                          {isClaimed
                            ? "✓ CLAIMED / RETURNED"
                            : isFound
                            ? "🟢 READY FOR COLLECTION"
                            : "🔍 SEARCHING"}
                        </Text>
                      </View>
                    </View>

                    {/* Image if available */}
                    {item.image && (
                      <Image
                        source={{ uri: item.image }}
                        style={styles.cardImage}
                        resizeMode="cover"
                      />
                    )}

                    {/* Title */}
                    <Text style={styles.cardTitle}>{item.title}</Text>

                    {/* Description */}
                    <Text style={styles.cardDesc} numberOfLines={2}>
                      {item.description}
                    </Text>

                    {/* KEY HIGHLIGHT: WHERE TO COLLECT */}
                    {isFound && (
                      <View style={styles.collectionHighlightBox}>
                        <View style={styles.collectionIconWrap}>
                          <Ionicons name="business" size={18} color="#059669" />
                        </View>
                        <View style={styles.collectionTextWrap}>
                          <Text style={styles.collectionLabel}>
                            COLLECT & CLAIM HERE:
                          </Text>
                          <Text style={styles.collectionSpotText}>
                            {item.collectionSpot || "Main Security Desk"}
                          </Text>
                        </View>
                      </View>
                    )}

                    {/* Location & Time Footer */}
                    <View style={styles.cardFooter}>
                      <View style={styles.footerItem}>
                        <Ionicons
                          name="location-outline"
                          size={14}
                          color="#64748B"
                        />
                        <Text style={styles.footerText} numberOfLines={1}>
                          {isFound ? "Found at: " : "Lost near: "}
                          {item.location}
                        </Text>
                      </View>

                      <Text style={styles.footerTime}>
                        {formatDate(item.createdAt)}
                      </Text>
                    </View>

                    {/* Action Row */}
                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.viewDetailsBtn}
                        onPress={() => setSelectedItem(item)}
                      >
                        <Text style={styles.viewDetailsBtnText}>
                          {isFound ? "Collection Details" : "Contact Details"}
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={14}
                          color="#4F46E5"
                        />
                      </TouchableOpacity>

                      {isFound && !isClaimed && (
                        <TouchableOpacity
                          style={styles.claimQuickBtn}
                          onPress={() => handleClaimItem(item)}
                        >
                          <Ionicons
                            name="checkmark-circle-outline"
                            size={16}
                            color="#059669"
                          />
                          <Text style={styles.claimQuickBtnText}>
                            I Collected This
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        )}

        {/* ======================================================
            FLOATING ACTION BUTTON: + ONLY (BOTTOM RIGHT)
        ====================================================== */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            setReportType(activeTab);
            setReportModalVisible(true);
          }}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </TouchableOpacity>

        {/* ======================================================
            MODAL 1: ITEM DETAILS & CLAIM MODAL
        ====================================================== */}
        {selectedItem && (
          <Modal
            visible={true}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setSelectedItem(null)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <View style={styles.categoryBadge}>
                    <Ionicons
                      name={getCategoryIcon(selectedItem.category)}
                      size={14}
                      color="#4F46E5"
                    />
                    <Text style={styles.categoryBadgeText}>
                      {selectedItem.category}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => setSelectedItem(null)}
                    style={styles.closeIconBtn}
                  >
                    <Ionicons name="close-circle" size={28} color="#94A3B8" />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  {selectedItem.image && (
                    <Image
                      source={{ uri: selectedItem.image }}
                      style={styles.modalImage}
                      resizeMode="cover"
                    />
                  )}

                  <Text style={styles.modalTitle}>{selectedItem.title}</Text>

                  {/* WHERE TO COLLECT HIGHLIGHT BOX */}
                  {selectedItem.type === "found" ? (
                    <View style={styles.modalCollectCard}>
                      <View style={styles.modalCollectHeader}>
                        <Ionicons
                          name="location-sharp"
                          size={20}
                          color="#10B981"
                        />
                        <Text style={styles.modalCollectHeading}>
                          Exact Collection Desk:
                        </Text>
                      </View>
                      <Text style={styles.modalCollectSpot}>
                        {selectedItem.collectionSpot || "Main Security Desk"}
                      </Text>
                      <Text style={styles.modalCollectHint}>
                        💡 Tip: Bring your Student ID Card or Roll Number to
                        verify ownership before picking up.
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.modalLostCard}>
                      <Ionicons
                        name="alert-circle"
                        size={20}
                        color="#E11D48"
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.modalLostHeading}>
                          Student is Searching For This Item:
                        </Text>
                        <Text style={styles.modalLostHint}>
                          If you have found this, please contact the student or
                          deposit it at the nearest Security Desk.
                        </Text>
                      </View>
                    </View>
                  )}

                  <Text style={styles.modalDescHeading}>Description:</Text>
                  <Text style={styles.modalDesc}>
                    {selectedItem.description}
                  </Text>

                  {/* Details Grid */}
                  <View style={styles.metaGrid}>
                    <View style={styles.metaGridItem}>
                      <Text style={styles.metaGridLabel}>Reported By:</Text>
                      <Text style={styles.metaGridVal}>
                        {selectedItem.studentName || "Campus Student"}
                      </Text>
                    </View>
                    <View style={styles.metaGridItem}>
                      <Text style={styles.metaGridLabel}>Location Found/Lost:</Text>
                      <Text style={styles.metaGridVal}>
                        {selectedItem.location}
                      </Text>
                    </View>
                  </View>
                </ScrollView>

                {/* Modal Footer Actions */}
                <View style={styles.modalActionsRow}>
                  {selectedItem.contactPhone && (
                    <TouchableOpacity
                      style={styles.modalCallBtn}
                      onPress={() => callContact(selectedItem.contactPhone)}
                    >
                      <Ionicons name="call" size={18} color="#FFFFFF" />
                      <Text style={styles.modalCallBtnText}>
                        Call Desk / Finder
                      </Text>
                    </TouchableOpacity>
                  )}

                  {selectedItem.type === "found" &&
                    selectedItem.status !== "claimed" && (
                      <TouchableOpacity
                        style={styles.modalClaimBtn}
                        onPress={() => handleClaimItem(selectedItem)}
                      >
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color="#059669"
                        />
                        <Text style={styles.modalClaimBtnText}>
                          I Collected This
                        </Text>
                      </TouchableOpacity>
                    )}
                </View>
              </View>
            </View>
          </Modal>
        )}

        {/* ======================================================
            MODAL 2: REPORT A LOST OR FOUND ITEM
        ====================================================== */}
        <Modal
          visible={reportModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setReportModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.reportModalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.reportModalTitle}>Report an Item</Text>
                <TouchableOpacity
                  onPress={() => setReportModalVisible(false)}
                >
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Type Switcher */}
                <View style={styles.reportTypeRow}>
                  <TouchableOpacity
                    style={[
                      styles.reportTypeBtn,
                      reportType === "found" && styles.reportTypeBtnFound,
                    ]}
                    onPress={() => setReportType("found")}
                  >
                    <Text
                      style={[
                        styles.reportTypeBtnText,
                        reportType === "found" && styles.reportTypeBtnTextActive,
                      ]}
                    >
                      🟢 I Found An Item
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.reportTypeBtn,
                      reportType === "lost" && styles.reportTypeBtnLost,
                    ]}
                    onPress={() => setReportType("lost")}
                  >
                    <Text
                      style={[
                        styles.reportTypeBtnText,
                        reportType === "lost" && styles.reportTypeBtnTextActive,
                      ]}
                    >
                      🔴 I Lost An Item
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Title */}
                <Text style={styles.inputLabel}>Item Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder={
                    reportType === "found"
                      ? "e.g. Student ID Card (Roll #108)"
                      : "e.g. Black Boat Earphones Case"
                  }
                  placeholderTextColor="#94A3B8"
                  value={reportTitle}
                  onChangeText={setReportTitle}
                />

                {/* Category Picker */}
                <Text style={styles.inputLabel}>Category</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: 14 }}
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[
                        styles.catChoiceChip,
                        reportCategory === c && styles.catChoiceChipActive,
                      ]}
                      onPress={() => setReportCategory(c)}
                    >
                      <Text
                        style={[
                          styles.catChoiceText,
                          reportCategory === c && styles.catChoiceTextActive,
                        ]}
                      >
                        {c}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* Location */}
                <Text style={styles.inputLabel}>
                  {reportType === "found"
                    ? "Where did you find it? *"
                    : "Where did you lose it? *"}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Library 2nd Floor, Central Canteen"
                  placeholderTextColor="#94A3B8"
                  value={reportLocation}
                  onChangeText={setReportLocation}
                />

                {/* Collection Spot (Only for Found items) */}
                {reportType === "found" && (
                  <>
                    <Text style={styles.inputLabel}>
                      Where did you deposit it? (Collection Desk) *
                    </Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. Main Gate Security Desk, Library Counter"
                      placeholderTextColor="#94A3B8"
                      value={reportCollectionSpot}
                      onChangeText={setReportCollectionSpot}
                    />
                  </>
                )}

                {/* Description */}
                <Text style={styles.inputLabel}>Details & Description *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe color, brand, unique markings..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={3}
                  value={reportDesc}
                  onChangeText={setReportDesc}
                />

                {/* Contact Phone */}
                <Text style={styles.inputLabel}>Contact Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 9999999999"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  value={reportPhone}
                  onChangeText={setReportPhone}
                />

                {/* Photo Picker */}
                <TouchableOpacity
                  style={styles.photoPickerBtn}
                  onPress={pickImage}
                >
                  <Ionicons name="camera" size={20} color="#4F46E5" />
                  <Text style={styles.photoPickerText}>
                    {reportImage ? "Change Item Photo" : "Attach Item Photo"}
                  </Text>
                </TouchableOpacity>

                {reportImage && (
                  <Image
                    source={{ uri: reportImage }}
                    style={styles.previewImage}
                    resizeMode="cover"
                  />
                )}

                {/* Submit Button */}
                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    reportType === "found"
                      ? styles.submitBtnFound
                      : styles.submitBtnLost,
                  ]}
                  onPress={handleCreateItem}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.submitBtnText}>
                      Post to Lost & Found Notice Board
                    </Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
        <BottomNavBar activeTab="lost-found" />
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
    color: "#10B981",
    marginTop: 2,
  },
  headerRefreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },

  // Tabs
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    padding: 6,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    gap: 6,
  },
  activeTabFound: {
    backgroundColor: "#10B981",
  },
  activeTabLost: {
    backgroundColor: "#E11D48",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475467",
  },
  activeTabText: {
    color: "#FFFFFF",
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
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
  },
  filterChipActiveGreen: {
    backgroundColor: "#10B981",
  },
  filterChipActiveRed: {
    backgroundColor: "#E11D48",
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
    paddingBottom: 130,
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

  // Card
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  cardClaimed: {
    opacity: 0.65,
    backgroundColor: "#F8FAFC",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#4F46E5",
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusAvailable: {
    backgroundColor: "#DCFCE7",
  },
  statusAvailableText: {
    color: "#059669",
    fontSize: 10,
    fontWeight: "800",
  },
  statusSearching: {
    backgroundColor: "#FEE2E2",
  },
  statusSearchingText: {
    color: "#E11D48",
    fontSize: 10,
    fontWeight: "800",
  },
  statusClaimed: {
    backgroundColor: "#F1F5F9",
  },
  statusClaimedText: {
    color: "#64748B",
    fontSize: 10,
    fontWeight: "800",
  },
  cardImage: {
    width: "100%",
    height: 140,
    borderRadius: 12,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#101828",
    lineHeight: 22,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 13,
    color: "#475467",
    lineHeight: 18,
    marginBottom: 10,
  },

  // Highlight Box: Collect Here
  collectionHighlightBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#86EFAC",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    gap: 10,
  },
  collectionIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  collectionTextWrap: {
    flex: 1,
  },
  collectionLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#059669",
    letterSpacing: 0.5,
  },
  collectionSpotText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#14532D",
    marginTop: 1,
  },

  // Card Footer
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
    marginBottom: 10,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  footerText: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
  },
  footerTime: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
  },
  cardActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  viewDetailsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewDetailsBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#4F46E5",
  },
  claimQuickBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  claimQuickBtnText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#059669",
  },

  // FAB (Floating Action Button - Circular Plus Sign Bottom Right)
  fab: {
    position: "absolute",
    right: 20,
    bottom: Platform.OS === "ios" ? 98 : 84,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
    elevation: 8,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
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
  emptyButton: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#4F46E5",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  // Modal Common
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
  reportModalCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#101828",
    lineHeight: 26,
    marginBottom: 10,
  },
  modalImage: {
    width: "100%",
    height: 180,
    borderRadius: 14,
    marginBottom: 12,
  },
  modalCollectCard: {
    backgroundColor: "#F0FDF4",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#86EFAC",
    padding: 14,
    marginBottom: 14,
  },
  modalCollectHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  modalCollectHeading: {
    fontSize: 12,
    fontWeight: "800",
    color: "#059669",
  },
  modalCollectSpot: {
    fontSize: 16,
    fontWeight: "800",
    color: "#14532D",
    marginBottom: 6,
  },
  modalCollectHint: {
    fontSize: 11,
    color: "#166534",
    lineHeight: 16,
  },
  modalLostCard: {
    flexDirection: "row",
    backgroundColor: "#FFF1F2",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 14,
    marginBottom: 14,
    gap: 10,
  },
  modalLostHeading: {
    fontSize: 13,
    fontWeight: "800",
    color: "#E11D48",
    marginBottom: 2,
  },
  modalLostHint: {
    fontSize: 11,
    color: "#991B1B",
    lineHeight: 16,
  },
  modalDescHeading: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475467",
    marginBottom: 4,
  },
  modalDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: "#1E293B",
    marginBottom: 14,
  },
  metaGrid: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    gap: 10,
  },
  metaGridItem: {
    flex: 1,
  },
  metaGridLabel: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "700",
  },
  metaGridVal: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E293B",
    marginTop: 2,
  },
  modalActionsRow: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 10,
  },
  modalCallBtn: {
    flex: 1,
    height: 48,
    backgroundColor: "#4F46E5",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  modalCallBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  modalClaimBtn: {
    flex: 1,
    height: 48,
    backgroundColor: "#F0FDF4",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#86EFAC",
  },
  modalClaimBtnText: {
    color: "#059669",
    fontSize: 14,
    fontWeight: "800",
  },

  // Report Modal Fields
  reportModalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#101828",
  },
  reportTypeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  reportTypeBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  reportTypeBtnFound: {
    backgroundColor: "#10B981",
  },
  reportTypeBtnLost: {
    backgroundColor: "#E11D48",
  },
  reportTypeBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475467",
  },
  reportTypeBtnTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 6,
  },
  input: {
    height: 46,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#1E293B",
    marginBottom: 12,
  },
  textArea: {
    height: 80,
    paddingTop: 10,
    textAlignVertical: "top",
  },
  catChoiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    marginRight: 6,
  },
  catChoiceChipActive: {
    backgroundColor: "#4F46E5",
  },
  catChoiceText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475467",
  },
  catChoiceTextActive: {
    color: "#FFFFFF",
  },
  photoPickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    marginBottom: 12,
  },
  photoPickerText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4F46E5",
  },
  previewImage: {
    width: "100%",
    height: 120,
    borderRadius: 10,
    marginBottom: 14,
  },
  submitBtn: {
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    marginBottom: 20,
  },
  submitBtnFound: {
    backgroundColor: "#10B981",
  },
  submitBtnLost: {
    backgroundColor: "#E11D48",
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});
