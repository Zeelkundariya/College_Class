import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, SafeAreaView, StatusBar, } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
export default function Profile() {
    const { user, logout } = useAuth();
    const userName = user?.name || "Campus Student";
    const userEmail = user?.email || "student@gmail.com";
    const getInitials = () => {
        const words = userName.split(" ");
        if (words.length >= 2) {
            return (words[0].charAt(0) +
                words[1].charAt(0)).toUpperCase();
        }
        return userName
            .charAt(0)
            .toUpperCase();
    };
    const handleLogout = () => {
        Alert.alert("Logout", "Are you sure you want to logout?", [
            {
                text: "Cancel",
                style: "cancel",
            },
            {
                text: "Logout",
                style: "destructive",
                onPress: async () => {
                    await logout();
                    router.replace("/auth/login");
                },
            },
        ]);
    };
    return (<SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF"/>

      <View style={styles.container}>

        {/* ==================================================
            HEADER
        ================================================== */}

        <View style={styles.header}>

          <TouchableOpacity style={styles.backButton} onPress={() => router.push("/")}>
            <Ionicons name="arrow-back" size={26} color="#101828"/>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Profile
          </Text>

          <View style={styles.headerSpace}/>

        </View>

        {/* ==================================================
            CONTENT
        ================================================== */}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

          {/* ==================================================
            PROFILE CARD
        ================================================== */}

          <View style={styles.profileCard}>

            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials()}
              </Text>
            </View>

            <View style={styles.profileInfo}>

              <Text style={styles.profileName} numberOfLines={1}>
                {userName}
              </Text>

              <View style={styles.emailRow}>

                <Ionicons name="mail-outline" size={17} color="#667085"/>

                <Text style={styles.email} numberOfLines={1}>
                  {userEmail}
                </Text>

              </View>

              <View style={styles.studentBadge}>

                <Ionicons name="school-outline" size={15} color="#1769D2"/>

                <Text style={styles.studentBadgeText}>
                  Student Account
                </Text>

              </View>

            </View>

          </View>

          {/* ==================================================
            ACCOUNT
        ================================================== */}

          <Text style={styles.sectionTitle}>
            Account
          </Text>

          <View style={styles.sectionCard}>

            {/* PERSONAL INFORMATION */}

            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>

              <View style={styles.menuIcon}>
                <Ionicons name="person-outline" size={22} color="#1769D2"/>
              </View>

              <View style={styles.menuText}>

                <Text style={styles.menuTitle}>
                  Personal Information
                </Text>

                <Text style={styles.menuSubtitle}>
                  Manage your profile details
                </Text>

              </View>

              <Ionicons name="chevron-forward" size={20} color="#98A2B3"/>

            </TouchableOpacity>

            <View style={styles.separator}/>

            {/* EMAIL */}

            <View style={styles.menuItem}>

              <View style={styles.menuIcon}>
                <Ionicons name="mail-outline" size={22} color="#1769D2"/>
              </View>

              <View style={styles.menuText}>

                <Text style={styles.menuTitle}>
                  Email Address
                </Text>

                <Text style={styles.menuSubtitle} numberOfLines={1}>
                  {userEmail}
                </Text>

              </View>

              <Ionicons name="checkmark-circle" size={21} color="#22A06B"/>

            </View>

          </View>

          {/* ==================================================
            APP
        ================================================== */}

          <Text style={styles.sectionTitle}>
            App
          </Text>

          <View style={styles.sectionCard}>

            {/* NOTIFICATIONS */}

            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7} onPress={() => router.push("/(drawer)/notifications")}>

              <View style={styles.menuIcon}>
                <Ionicons name="notifications-outline" size={22} color="#1769D2"/>
              </View>

              <View style={styles.menuText}>

                <Text style={styles.menuTitle}>
                  Notifications
                </Text>

                <Text style={styles.menuSubtitle}>
                  Manage your notifications
                </Text>

              </View>

              <Ionicons name="chevron-forward" size={20} color="#98A2B3"/>

            </TouchableOpacity>

            <View style={styles.separator}/>

            {/* OFFLINE DRAFTS */}

            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7} onPress={() => router.push("/(drawer)/offline-drafts")}>

              <View style={styles.menuIcon}>
                <Ionicons name="document-text-outline" size={22} color="#1769D2"/>
              </View>

              <View style={styles.menuText}>

                <Text style={styles.menuTitle}>
                  Offline Drafts
                </Text>

                <Text style={styles.menuSubtitle}>
                  View saved reports
                </Text>

              </View>

              <Ionicons name="chevron-forward" size={20} color="#98A2B3"/>

            </TouchableOpacity>

          </View>

          {/* ==================================================
            SUPPORT
        ================================================== */}

          <Text style={styles.sectionTitle}>
            Support
          </Text>

          <View style={styles.sectionCard}>

            {/* HELP */}

            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>

              <View style={styles.menuIcon}>
                <Ionicons name="help-circle-outline" size={22} color="#1769D2"/>
              </View>

              <View style={styles.menuText}>

                <Text style={styles.menuTitle}>
                  Help & Support
                </Text>

                <Text style={styles.menuSubtitle}>
                  Get help with the application
                </Text>

              </View>

              <Ionicons name="chevron-forward" size={20} color="#98A2B3"/>

            </TouchableOpacity>

            <View style={styles.separator}/>

            {/* ABOUT */}

            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>

              <View style={styles.menuIcon}>
                <Ionicons name="information-circle-outline" size={22} color="#1769D2"/>
              </View>

              <View style={styles.menuText}>

                <Text style={styles.menuTitle}>
                  About Campus Safety
                </Text>

                <Text style={styles.menuSubtitle}>
                  Application information
                </Text>

              </View>

              <Ionicons name="chevron-forward" size={20} color="#98A2B3"/>

            </TouchableOpacity>

          </View>

          {/* ==================================================
            LOGOUT
        ================================================== */}

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>

            <Ionicons name="log-out-outline" size={21} color="#D92D20"/>

            <Text style={styles.logoutText}>
              Logout
            </Text>

          </TouchableOpacity>

          {/* ==================================================
            FOOTER
        ================================================== */}

          <Text style={styles.footer}>
            Campus Safety & Assistance
          </Text>

          <Text style={styles.version}>
            Version 1.0.0
          </Text>

        </ScrollView>

      </View>
    </SafeAreaView>);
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
    // ==========================================================
    // HEADER
    // ==========================================================
    header: {
        height: 70,
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 18,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },
    backButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        flex: 1,
        textAlign: "center",
        fontSize: 21,
        fontWeight: "800",
        color: "#101828",
    },
    headerSpace: {
        width: 44,
    },
    // ==========================================================
    // CONTENT
    // ==========================================================
    content: {
        padding: 20,
        paddingBottom: 35,
    },
    // ==========================================================
    // PROFILE
    // ==========================================================
    profileCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 18,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#EAECF0",
    },
    avatar: {
        width: 65,
        height: 65,
        borderRadius: 33,
        backgroundColor: "#E8F1FF",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 15,
    },
    avatarText: {
        fontSize: 22,
        fontWeight: "800",
        color: "#1769D2",
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 20,
        fontWeight: "800",
        color: "#101828",
        marginBottom: 6,
    },
    emailRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 9,
    },
    email: {
        flex: 1,
        fontSize: 14,
        color: "#667085",
        marginLeft: 7,
    },
    studentBadge: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EEF5FF",
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 20,
    },
    studentBadgeText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#1769D2",
        marginLeft: 5,
    },
    // ==========================================================
    // SECTION
    // ==========================================================
    sectionTitle: {
        fontSize: 17,
        fontWeight: "800",
        color: "#344054",
        marginTop: 24,
        marginBottom: 10,
    },
    sectionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#EAECF0",
        overflow: "hidden",
    },
    // ==========================================================
    // MENU
    // ==========================================================
    menuItem: {
        minHeight: 75,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 15,
        paddingVertical: 12,
    },
    menuIcon: {
        width: 42,
        height: 42,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#EEF5FF",
        marginRight: 13,
    },
    menuText: {
        flex: 1,
        paddingRight: 8,
    },
    menuTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#101828",
        marginBottom: 4,
    },
    menuSubtitle: {
        fontSize: 12,
        color: "#667085",
        lineHeight: 17,
    },
    separator: {
        height: 1,
        backgroundColor: "#F2F4F7",
        marginLeft: 70,
    },
    // ==========================================================
    // LOGOUT
    // ==========================================================
    logoutButton: {
        height: 54,
        marginTop: 24,
        borderRadius: 15,
        backgroundColor: "#FFF1F0",
        borderWidth: 1,
        borderColor: "#FECACA",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    logoutText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#D92D20",
        marginLeft: 8,
    },
    // ==========================================================
    // FOOTER
    // ==========================================================
    footer: {
        textAlign: "center",
        marginTop: 24,
        fontSize: 11,
        fontWeight: "600",
        color: "#98A2B3",
    },
    version: {
        textAlign: "center",
        marginTop: 3,
        fontSize: 10,
        color: "#B0B8C5",
    },
});
