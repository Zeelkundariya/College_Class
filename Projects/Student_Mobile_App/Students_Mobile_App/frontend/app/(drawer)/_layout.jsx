import React from "react";
import { Drawer } from "expo-router/drawer";
export default function DrawerLayout() {
    return (<Drawer screenOptions={{
            headerShown: false,
            // Drawer styling
            drawerType: "slide",
            drawerStyle: {
                width: 300,
            },
            // Prevent unwanted animation differences
            swipeEnabled: true,
            overlayColor: "rgba(0,0,0,0.35)",
        }}>
      {/* ================= HOME ================= */}

      <Drawer.Screen name="index" options={{
            title: "Home",
            drawerLabel: "Home",
        }}/>

      {/* ================= REPORTS ================= */}

      <Drawer.Screen name="create-report" options={{
            title: "Report an Issue",
            drawerLabel: "Report an Issue",
        }}/>

      <Drawer.Screen name="reports" options={{
            title: "My Reports",
            drawerLabel: "My Reports",
        }}/>



      <Drawer.Screen name="report-details" options={{
            title: "Report Details",
            drawerLabel: "Report Details",
        }}/>

      {/* ================= NOTIFICATIONS ================= */}

      <Drawer.Screen name="notifications" options={{
            title: "Notifications",
            drawerLabel: "Notifications",
        }}/>

      {/* ================= MAP ================= */}

      <Drawer.Screen name="map" options={{
            title: "Campus Map",
            drawerLabel: "Campus Map",
        }}/>

      {/* ================= EMERGENCY ================= */}

      <Drawer.Screen name="emergency" options={{
            title: "Emergency",
            drawerLabel: "Emergency",
        }}/>

      <Drawer.Screen name="emergency-contacts" options={{
            title: "Emergency Contacts",
            drawerLabel: "Emergency Contacts",
        }}/>

      {/* ================= CAMERA ================= */}

      <Drawer.Screen name="camera" options={{
            title: "Camera",
            drawerLabel: "Camera",
        }}/>

      {/* ================= OFFLINE ================= */}

      <Drawer.Screen name="offline-drafts" options={{
            title: "Offline Drafts",
            drawerLabel: "Offline Drafts",
        }}/>

      {/* ================= PROFILE ================= */}

      <Drawer.Screen name="profile" options={{
            title: "Profile",
            drawerLabel: "Profile",
        }}/>
    </Drawer>);
}
