import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { Theme } from "../../constants/theme";

/**
 * BottomNavBar
 * Unified bottom navigation bar for the Student Mobile App (Palette A: Electric Indigo & Crimson).
 *
 * @param {string} activeTab - "home" | "map" | "safety" | "lost-found" | "reports"
 */
export default function BottomNavBar({ activeTab = "home" }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleTabPress = (tabKey, route) => {
    if (activeTab === tabKey) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {}

    router.replace(route);
  };

  const bottomPadding = Math.max(insets.bottom, Platform.OS === "ios" ? 16 : 8);

  return (
    <View style={[styles.barContainer, { paddingBottom: bottomPadding }]}>
      {/* 1. HOME TAB */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => handleTabPress("home", "/(drawer)")}
        activeOpacity={0.7}
      >
        <Ionicons
          name={activeTab === "home" ? "home" : "home-outline"}
          size={22}
          color={activeTab === "home" ? Theme.primary : Theme.slateMuted}
        />
        <Text
          style={[
            styles.tabLabel,
            activeTab === "home" && styles.activeTabLabelIndigo,
          ]}
        >
          Home
        </Text>
      </TouchableOpacity>

      {/* 2. CAMPUS MAP TAB */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => handleTabPress("map", "/(drawer)/map")}
        activeOpacity={0.7}
      >
        <Ionicons
          name={activeTab === "map" ? "map" : "map-outline"}
          size={22}
          color={activeTab === "map" ? Theme.primary : Theme.slateMuted}
        />
        <Text
          style={[
            styles.tabLabel,
            activeTab === "map" && styles.activeTabLabelIndigo,
          ]}
        >
          Map
        </Text>
      </TouchableOpacity>

      {/* 3. CENTER ELEVATED SAFETY / SOS TAB */}
      <TouchableOpacity
        style={styles.centerTabWrapper}
        onPress={() => handleTabPress("safety", "/(drawer)/emergency")}
        activeOpacity={0.85}
      >
        <View
          style={[
            styles.centerButton,
            activeTab === "safety" && styles.centerButtonActive,
          ]}
        >
          <Ionicons
            name={activeTab === "safety" ? "alert-circle" : "shield-checkmark"}
            size={26}
            color="#FFFFFF"
          />
        </View>
        <Text
          style={[
            styles.centerTabLabel,
            activeTab === "safety" && styles.activeCenterTabLabel,
          ]}
        >
          SOS Safety
        </Text>
      </TouchableOpacity>

      {/* 4. LOST & FOUND TAB */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => handleTabPress("lost-found", "/(drawer)/lost-found")}
        activeOpacity={0.7}
      >
        <Ionicons
          name={activeTab === "lost-found" ? "cube" : "cube-outline"}
          size={22}
          color={activeTab === "lost-found" ? Theme.amber : Theme.slateMuted}
        />
        <Text
          style={[
            styles.tabLabel,
            activeTab === "lost-found" && styles.activeTabLabelAmber,
          ]}
        >
          Lost/Found
        </Text>
      </TouchableOpacity>

      {/* 5. MY REPORTS TAB */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => handleTabPress("reports", "/(drawer)/reports")}
        activeOpacity={0.7}
      >
        <Ionicons
          name={activeTab === "reports" ? "document-text" : "document-text-outline"}
          size={22}
          color={activeTab === "reports" ? Theme.primary : Theme.slateMuted}
        />
        <Text
          style={[
            styles.tabLabel,
            activeTab === "reports" && styles.activeTabLabelIndigo,
          ]}
        >
          Reports
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  barContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
    position: "relative",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    marginTop: 3,
  },
  activeTabLabelIndigo: {
    color: "#4F46E5",
    fontWeight: "800",
  },
  activeTabLabelAmber: {
    color: "#D97706",
    fontWeight: "800",
  },
  centerTabWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -20,
  },
  centerButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#E11D48",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#E11D48",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 7,
    elevation: 8,
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  centerButtonActive: {
    backgroundColor: "#BE123C",
    transform: [{ scale: 1.05 }],
  },
  centerTabLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#E11D48",
    marginTop: 3,
  },
  activeCenterTabLabel: {
    color: "#BE123C",
    fontWeight: "800",
  },
});
