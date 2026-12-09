import React, { useState, useEffect } from "react";
import { Alert, Linking, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View, } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { emergencyApi } from "../../constants/api";
// ============================================================
// CONTACT DATA
// ============================================================
const emergencyContacts = [
    {
        id: 1,
        name: "Police",
        phone: "112",
        icon: "🚔",
    },
    {
        id: 2,
        name: "Ambulance",
        phone: "108",
        icon: "🚑",
    },
    {
        id: 3,
        name: "Fire Department",
        phone: "101",
        icon: "🚒",
    },
];
const defaultCampusContacts = [
    {
        id: 4,
        name: "Campus Security",
        department: "Campus Security Office",
        phone: "9999999999",
        icon: "🛡️",
    },
    {
        id: 5,
        name: "Campus Medical",
        department: "Campus Health Centre",
        phone: "9999999998",
        icon: "🏥",
    },
    {
        id: 6,
        name: "Student Helpline",
        department: "Student Assistance",
        phone: "9999999997",
        icon: "📞",
    },
];
// ============================================================
// MAIN SCREEN
// ============================================================
export default function EmergencyContacts() {
    const [campusList, setCampusList] = useState(defaultCampusContacts);

    useEffect(() => {
        loadBackendContacts();
    }, []);

    const loadBackendContacts = async () => {
        try {
            const response = await emergencyApi.getContacts();
            if (response.success && Array.isArray(response.data) && response.data.length > 0) {
                setCampusList(response.data.map((c, i) => ({
                    id: c._id || c.id || (i + 10),
                    name: c.name,
                    department: c.department || "Campus Office",
                    phone: c.phone,
                    icon: c.icon || "🛡️"
                })));
            }
        } catch (e) {
            console.log("Error loading backend emergency contacts:", e);
        }
    };
    // ==========================================================
    // CALL CONTACT
    // ==========================================================
    const callContact = (name, phone) => {
        Alert.alert("Make a Call", "Do you want to call " + name + "?", [
            {
                text: "Cancel",
                style: "cancel",
            },
            {
                text: "Call",
                onPress: async () => {
                    const url = "tel:" + phone;
                    const canCall = await Linking.canOpenURL(url);
                    if (canCall) {
                        await Linking.openURL(url);
                    }
                    else {
                        Alert.alert("Unable to Call", "Calling is not available on this device.");
                    }
                },
            },
        ]);
    };
    // ==========================================================
    // UI
    // ==========================================================
    return (<SafeAreaView style={styles.container}>

      {/* ======================================================
            HEADER
        ====================================================== */}

      <View style={styles.header}>

        <TouchableOpacity style={styles.backButton} onPress={() => router.push("/")}>
          <Ionicons name="arrow-back" size={26} color="#101828"/>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Emergency Contacts
        </Text>

        <View style={styles.headerSpace}/>

      </View>

      {/* ======================================================
            CONTENT
        ====================================================== */}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* ====================================================
            WARNING
        ==================================================== */}

        <View style={styles.warning}>

          <View style={styles.warningIcon}>
            <Text style={styles.warningIconText}>
              !
            </Text>
          </View>

          <View style={styles.warningContent}>

            <Text style={styles.warningTitle}>
              Need immediate help?
            </Text>

            <Text style={styles.warningText}>
              For emergencies, contact emergency
              services immediately.
            </Text>

          </View>

        </View>

        {/* ====================================================
            EMERGENCY SERVICES
        ==================================================== */}

        <Text style={styles.sectionTitle}>
          Emergency Services
        </Text>

        <View style={styles.emergencyContainer}>

          {emergencyContacts.map((contact) => (<TouchableOpacity key={contact.id} style={styles.emergencyCard} onPress={() => callContact(contact.name, contact.phone)}>

              <View style={styles.emergencyIcon}>
                <Text style={styles.emoji}>
                  {contact.icon}
                </Text>
              </View>

              <Text style={styles.contactName}>
                {contact.name}
              </Text>

              <Text style={styles.phone}>
                {contact.phone}
              </Text>

              <View style={styles.callNow}>
                <Text style={styles.callNowText}>
                  Call Now
                </Text>
              </View>

            </TouchableOpacity>))}

        </View>

        {/* ====================================================
            CAMPUS CONTACTS
        ==================================================== */}

        <Text style={styles.sectionTitle}>
          Campus Contacts
        </Text>

        <Text style={styles.subtitle}>
          Support available on campus
        </Text>

        <View>

          {campusList.map((contact) => (<View key={contact.id} style={styles.campusCard}>

              <View style={styles.left}>

                <View style={styles.campusIcon}>
                  <Text style={styles.emoji}>
                    {contact.icon}
                  </Text>
                </View>

                <View style={styles.info}>

                  <Text style={styles.contactName}>
                    {contact.name}
                  </Text>

                  <Text style={styles.department}>
                    {contact.department}
                  </Text>

                  <Text style={styles.phoneBlue}>
                    {contact.phone}
                  </Text>

                </View>

              </View>

              <TouchableOpacity style={styles.callButton} onPress={() => callContact(contact.name, contact.phone)}>

                <Ionicons name="call" size={15} color="#FFFFFF"/>

                <Text style={styles.callText}>
                  Call
                </Text>

              </TouchableOpacity>

            </View>))}

        </View>

        {/* ====================================================
            SAFETY INFORMATION
        ==================================================== */}

        <View style={styles.infoCard}>

          <View style={styles.infoIcon}>
            <Ionicons name="information-circle" size={22} color="#1769D2"/>
          </View>

          <View style={styles.infoContent}>

            <Text style={styles.infoTitle}>
              Stay Safe
            </Text>

            <Text style={styles.infoText}>
              If you are in immediate danger, move
              to a safe location and contact
              emergency services.
            </Text>

          </View>

        </View>

      </ScrollView>

    </SafeAreaView>);
}
// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC",
    },
    // ==========================================================
    // HEADER
    // ==========================================================
    header: {
        height: 75,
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
        fontSize: 20,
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
    // WARNING
    // ==========================================================
    warning: {
        backgroundColor: "#FFF1F2",
        borderWidth: 1,
        borderColor: "#FECACA",
        borderRadius: 16,
        padding: 15,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 25,
    },
    warningIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: "#FEE2E2",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    warningIconText: {
        fontSize: 24,
        fontWeight: "800",
        color: "#DC2626",
    },
    warningContent: {
        flex: 1,
    },
    warningTitle: {
        fontSize: 16,
        fontWeight: "800",
        color: "#991B1B",
    },
    warningText: {
        fontSize: 13,
        lineHeight: 18,
        color: "#7F1D1D",
        marginTop: 4,
    },
    // ==========================================================
    // SECTION
    // ==========================================================
    sectionTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#101828",
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 13,
        color: "#667085",
        marginTop: -5,
        marginBottom: 14,
    },
    // ==========================================================
    // EMERGENCY
    // ==========================================================
    emergencyContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        marginBottom: 25,
    },
    emergencyCard: {
        width: "48%",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        padding: 14,
        marginBottom: 12,
    },
    emergencyIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: "#FFF1F2",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
    },
    emoji: {
        fontSize: 24,
    },
    contactName: {
        fontSize: 15,
        fontWeight: "800",
        color: "#101828",
    },
    phone: {
        fontSize: 13,
        color: "#667085",
        marginTop: 4,
    },
    callNow: {
        height: 36,
        borderRadius: 10,
        backgroundColor: "#FEE2E2",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 12,
    },
    callNowText: {
        fontSize: 13,
        fontWeight: "700",
        color: "#DC2626",
    },
    // ==========================================================
    // CAMPUS CONTACTS
    // ==========================================================
    campusCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        padding: 14,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    left: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    campusIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: "#EFF6FF",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    department: {
        fontSize: 12,
        color: "#667085",
        marginTop: 3,
    },
    phoneBlue: {
        fontSize: 12,
        color: "#1769D2",
        fontWeight: "600",
        marginTop: 4,
    },
    callButton: {
        height: 38,
        paddingHorizontal: 12,
        borderRadius: 10,
        backgroundColor: "#1769D2",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    callText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700",
        marginLeft: 5,
    },
    // ==========================================================
    // INFO
    // ==========================================================
    infoCard: {
        marginTop: 12,
        backgroundColor: "#EFF6FF",
        borderWidth: 1,
        borderColor: "#DBEAFE",
        borderRadius: 16,
        padding: 15,
        flexDirection: "row",
    },
    infoIcon: {
        width: 38,
        height: 38,
        borderRadius: 11,
        backgroundColor: "#DBEAFE",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
    },
    infoContent: {
        flex: 1,
    },
    infoTitle: {
        fontSize: 15,
        fontWeight: "800",
        color: "#1E3A8A",
    },
    infoText: {
        fontSize: 13,
        lineHeight: 18,
        color: "#375A8C",
        marginTop: 4,
    },
});
