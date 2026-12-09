import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert, StatusBar, } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useReports } from "../../context/ReportsContext";
export default function ReportDetails() {
    const params = useLocalSearchParams();
    const reportId = params.id;
    const { reports, deleteReport } = useReports();
    // ==========================================================
    // FIND REPORT
    // ==========================================================
    const report = reports.find((item) => String(item.id) === String(reportId));
    // ==========================================================
    // STATUS COLOR
    // ==========================================================
    const getStatusColor = (status) => {
        if (status === "Resolved") {
            return "#16A34A";
        }
        if (status === "In Progress") {
            return "#2563EB";
        }
        return "#D97706";
    };
    // ==========================================================
    // PRIORITY COLOR
    // ==========================================================
    const getPriorityColor = (priority) => {
        if (priority === "High") {
            return "#DC2626";
        }
        if (priority === "Medium") {
            return "#D97706";
        }
        return "#16A34A";
    };
    // ==========================================================
    // DELETE REPORT
    // ==========================================================
    const handleDelete = () => {
        if (!report) {
            return;
        }
        Alert.alert("Delete Report", "Are you sure you want to delete this report?", [
            {
                text: "Cancel",
                style: "cancel",
            },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    await deleteReport(report.id);
                    Alert.alert("Deleted", "Report has been deleted.", [
                        {
                            text: "OK",
                            onPress: () => router.back(),
                        },
                    ]);
                },
            },
        ]);
    };
    // ==========================================================
    // REPORT NOT FOUND
    // ==========================================================
    if (!report) {
        return (<SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF"/>

        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color="#101828"/>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Report Details
          </Text>

          <View style={styles.headerButton}/>
        </View>

        <View style={styles.notFound}>
          <Text style={styles.notFoundIcon}>
            📄
          </Text>

          <Text style={styles.notFoundTitle}>
            Report Not Found
          </Text>

          <Text style={styles.notFoundText}>
            This report is no longer available.
          </Text>

          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>);
    }
    const statusColor = getStatusColor(report.status);
    const priorityColor = getPriorityColor(report.priority);
    // ==========================================================
    // UI
    // ==========================================================
    return (<SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF"/>

      {/* ======================================================
            HEADER
        ====================================================== */}

      <View style={styles.header}>

        <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={26} color="#101828"/>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Report Details
        </Text>

        <TouchableOpacity style={styles.headerButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={23} color="#D92D20"/>
        </TouchableOpacity>

      </View>

      {/* ======================================================
            CONTENT
        ====================================================== */}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* ====================================================
            IMAGE
        ==================================================== */}

        {report.image ? (<Image source={{ uri: report.image }} style={styles.image}/>) : (<View style={styles.noImage}>

            <Text style={styles.noImageIcon}>
              📷
            </Text>

            <Text style={styles.noImageText}>
              No image attached
            </Text>

          </View>)}

        {/* ====================================================
            TITLE
        ==================================================== */}

        <View style={styles.titleBox}>

          <Text style={styles.category}>
            {report.category}
          </Text>

          <Text style={styles.title}>
            {report.title}
          </Text>

          <Text style={styles.date}>
            {report.createdAt}
          </Text>

        </View>

        {/* ====================================================
            STATUS AND PRIORITY
        ==================================================== */}

        <View style={styles.row}>

          {/* STATUS */}

          <View style={styles.card}>

            <Text style={styles.label}>
              STATUS
            </Text>

            <View style={[
            styles.badge,
            {
                backgroundColor: statusColor + "20",
            },
        ]}>

              <View style={[
            styles.dot,
            {
                backgroundColor: statusColor,
            },
        ]}/>

              <Text style={[
            styles.badgeText,
            {
                color: statusColor,
            },
        ]}>
                {report.status}
              </Text>

            </View>

          </View>

          {/* PRIORITY */}

          <View style={styles.card}>

            <Text style={styles.label}>
              PRIORITY
            </Text>

            <View style={[
            styles.badge,
            {
                backgroundColor: priorityColor + "20",
            },
        ]}>

              <Text style={[
            styles.badgeText,
            {
                color: priorityColor,
            },
        ]}>
                {report.priority}
              </Text>

            </View>

          </View>

        </View>

        {/* ====================================================
            DESCRIPTION
        ==================================================== */}

        <Text style={styles.sectionTitle}>
          Description
        </Text>

        <View style={styles.box}>

          <Text style={styles.description}>
            {report.description}
          </Text>

        </View>

        {/* ====================================================
            LOCATION
        ==================================================== */}

        <Text style={styles.sectionTitle}>
          Location
        </Text>

        <View style={styles.box}>

          <View style={styles.locationRow}>

            <Text style={styles.locationIcon}>
              📍
            </Text>

            <View style={styles.locationContent}>

              <Text style={styles.smallText}>
                Reported Location
              </Text>

              <Text style={styles.location}>
                {report.location}
              </Text>

            </View>

          </View>

        </View>

        {/* ====================================================
            REPORT INFORMATION
        ==================================================== */}

        <Text style={styles.sectionTitle}>
          Report Information
        </Text>

        <View style={styles.box}>

          {/* REPORT ID */}

          <View style={styles.infoRow}>

            <Text style={styles.smallText}>
              Report ID
            </Text>

            <Text style={styles.infoText}>
              {report.id}
            </Text>

          </View>

          <View style={styles.line}/>

          {/* CATEGORY */}

          <View style={styles.infoRow}>

            <Text style={styles.smallText}>
              Category
            </Text>

            <Text style={styles.infoText}>
              {report.category}
            </Text>

          </View>

          <View style={styles.line}/>

          {/* DATE */}

          <View style={styles.infoRow}>

            <Text style={styles.smallText}>
              Submitted
            </Text>

            <Text style={styles.infoText}>
              {report.createdAt}
            </Text>

          </View>

        </View>

        {/* ====================================================
            STATUS MESSAGE
        ==================================================== */}

        <View style={styles.message}>

          <Text style={styles.messageIcon}>
            ✓
          </Text>

          <View style={styles.messageContent}>

            <Text style={styles.messageTitle}>

              {report.status === "Resolved"
            ? "Issue resolved"
            : report.status === "In Progress"
                ? "Issue is being reviewed"
                : "Report submitted successfully"}

            </Text>

            <Text style={styles.messageText}>

              {report.status === "Resolved"
            ? "This issue has been marked as resolved."
            : report.status === "In Progress"
                ? "The concerned team is working on this issue."
                : "Your report is waiting for review."}

            </Text>

          </View>

        </View>

        {/* ====================================================
            DELETE
        ==================================================== */}

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>

          <Ionicons name="trash-outline" size={20} color="#DC2626"/>

          <Text style={styles.deleteText}>
            Delete Report
          </Text>

        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>);
}
// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    // ==========================================================
    // HEADER
    // ==========================================================
    header: {
        height: 70,
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },
    headerButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#101828",
    },
    // ==========================================================
    // CONTENT
    // ==========================================================
    content: {
        padding: 16,
        paddingBottom: 40,
    },
    // ==========================================================
    // IMAGE
    // ==========================================================
    image: {
        width: "100%",
        height: 220,
        borderRadius: 16,
        marginBottom: 18,
    },
    noImage: {
        height: 150,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#EAECF0",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 18,
    },
    noImageIcon: {
        fontSize: 28,
    },
    noImageText: {
        fontSize: 14,
        color: "#667085",
        marginTop: 8,
    },
    // ==========================================================
    // TITLE
    // ==========================================================
    titleBox: {
        marginBottom: 18,
    },
    category: {
        alignSelf: "flex-start",
        backgroundColor: "#EAF2FF",
        color: "#1769D2",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        fontSize: 12,
        fontWeight: "700",
        marginBottom: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: "800",
        color: "#101828",
    },
    date: {
        fontSize: 13,
        color: "#667085",
        marginTop: 8,
    },
    // ==========================================================
    // STATUS
    // ==========================================================
    row: {
        flexDirection: "row",
        gap: 10,
    },
    card: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: "#EAECF0",
    },
    label: {
        fontSize: 10,
        fontWeight: "700",
        color: "#98A2B3",
        marginBottom: 8,
    },
    badge: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 9,
        paddingVertical: 7,
        borderRadius: 8,
    },
    dot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        marginRight: 6,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: "700",
    },
    // ==========================================================
    // SECTIONS
    // ==========================================================
    sectionTitle: {
        fontSize: 16,
        fontWeight: "800",
        color: "#101828",
        marginTop: 22,
        marginBottom: 10,
    },
    box: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 15,
        borderWidth: 1,
        borderColor: "#EAECF0",
    },
    // ==========================================================
    // DESCRIPTION
    // ==========================================================
    description: {
        fontSize: 14,
        lineHeight: 21,
        color: "#475467",
    },
    // ==========================================================
    // LOCATION
    // ==========================================================
    locationRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    locationIcon: {
        fontSize: 25,
        marginRight: 12,
    },
    locationContent: {
        flex: 1,
    },
    smallText: {
        fontSize: 11,
        color: "#98A2B3",
        fontWeight: "600",
        marginBottom: 4,
    },
    location: {
        fontSize: 14,
        color: "#344054",
        fontWeight: "600",
    },
    // ==========================================================
    // INFORMATION
    // ==========================================================
    infoRow: {
        minHeight: 55,
        justifyContent: "center",
    },
    infoText: {
        fontSize: 14,
        color: "#344054",
        fontWeight: "600",
    },
    line: {
        height: 1,
        backgroundColor: "#F2F4F7",
    },
    // ==========================================================
    // MESSAGE
    // ==========================================================
    message: {
        marginTop: 20,
        backgroundColor: "#EFF8FF",
        borderRadius: 14,
        padding: 14,
        flexDirection: "row",
        borderWidth: 1,
        borderColor: "#D1E9FF",
    },
    messageIcon: {
        fontSize: 20,
        marginRight: 10,
    },
    messageContent: {
        flex: 1,
    },
    messageTitle: {
        fontSize: 14,
        fontWeight: "800",
        color: "#175CD3",
    },
    messageText: {
        fontSize: 12,
        lineHeight: 18,
        color: "#475467",
        marginTop: 4,
    },
    // ==========================================================
    // DELETE
    // ==========================================================
    deleteButton: {
        height: 50,
        marginTop: 20,
        backgroundColor: "#FFF1F1",
        borderWidth: 1,
        borderColor: "#FECACA",
        borderRadius: 13,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    deleteText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#DC2626",
        marginLeft: 8,
    },
    // ==========================================================
    // NOT FOUND
    // ==========================================================
    notFound: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 30,
    },
    notFoundIcon: {
        fontSize: 45,
        marginBottom: 15,
    },
    notFoundTitle: {
        fontSize: 21,
        fontWeight: "800",
        color: "#101828",
    },
    notFoundText: {
        fontSize: 14,
        color: "#667085",
        marginTop: 8,
        textAlign: "center",
    },
    backButton: {
        backgroundColor: "#1769D2",
        paddingHorizontal: 25,
        paddingVertical: 13,
        borderRadius: 12,
        marginTop: 20,
    },
    backText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
});
