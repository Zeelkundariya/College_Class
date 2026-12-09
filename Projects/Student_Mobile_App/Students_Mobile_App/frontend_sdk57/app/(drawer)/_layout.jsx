import React from "react";
import { Drawer } from "expo-router/drawer";
import { Ionicons } from "@expo/vector-icons";

export default function DrawerLayout() {
  return (
    <Drawer
      screenOptions={{
        headerShown: false,
        drawerType: "slide",
        drawerStyle: {
          width: 300,
          backgroundColor: "#FFFFFF",
        },
        drawerActiveTintColor: "#4F46E5",
        drawerInactiveTintColor: "#475467",
        drawerActiveBackgroundColor: "#EFF6FF",
        drawerLabelStyle: {
          fontSize: 14,
          fontWeight: "700",
          marginLeft: -10,
        },
        drawerItemStyle: {
          borderRadius: 12,
          paddingHorizontal: 6,
          marginVertical: 2,
        },
        swipeEnabled: true,
        overlayColor: "rgba(16, 24, 40, 0.4)",
      }}
    >
      {/* ========================================================
          VISIBLE CORE SCREENS
      ======================================================== */}
      <Drawer.Screen
        name="index"
        options={{
          title: "Home",
          drawerLabel: "Home Dashboard",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="map"
        options={{
          title: "Campus Map",
          drawerLabel: "Campus Map",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="map-outline" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="emergency"
        options={{
          title: "Safety Hub",
          drawerLabel: "Safety & Helplines",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="shield-checkmark-outline" size={size} color="#E11D48" />
          ),
        }}
      />

      <Drawer.Screen
        name="lost-found"
        options={{
          title: "Lost & Found",
          drawerLabel: "Lost & Found Hub",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="cube-outline" size={size} color="#D97706" />
          ),
        }}
      />

      <Drawer.Screen
        name="reports"
        options={{
          title: "My Reports",
          drawerLabel: "My Reports & Tickets",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="announcements"
        options={{
          title: "Notice Board",
          drawerLabel: "Campus Bulletins",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="megaphone-outline" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="profile"
        options={{
          title: "Profile",
          drawerLabel: "Student Profile",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="offline-drafts"
        options={{
          title: "Offline Drafts",
          drawerLabel: "Offline Drafts",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="cloud-offline-outline" size={size} color={color} />
          ),
        }}
      />

      {/* ========================================================
          HIDDEN UTILITY / DETAIL SCREENS
          (Accessible only through in-app navigation, not drawer menu)
      ======================================================== */}
      <Drawer.Screen
        name="create-report"
        options={{
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="report-details"
        options={{
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="notifications"
        options={{
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="emergency-contacts"
        options={{
          drawerItemStyle: { display: "none" },
        }}
      />

      <Drawer.Screen
        name="camera"
        options={{
          drawerItemStyle: { display: "none" },
        }}
      />
    </Drawer>
  );
}
