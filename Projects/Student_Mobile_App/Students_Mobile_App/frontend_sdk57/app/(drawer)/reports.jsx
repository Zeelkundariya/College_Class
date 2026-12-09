import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, SafeAreaView, Platform, } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useReports } from "../../context/ReportsContext";
import BottomNavBar from "../../components/navigation/BottomNavBar";
export default function ReportsScreen() {
    const router = useRouter();
    const { reports, loading } = useReports();
    // OPEN REPORT
    const openReport = (id) => {
        router.push(`/report-details?id=${id}`);
    };
    // CREATE REPORT
    const createNewReport = () => {
        router.push("/create-report");
    };
    // FORMAT DATE
    const formatDate = (date) => {
        const newDate = new Date(date);
        return newDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };
    // REPORT COUNTS
    const totalReports = reports.length;
    const pendingReports = reports.filter((report) => report.status === "Pending").length;
    const inProgressReports = reports.filter((report) => report.status === "In Progress").length;
    const resolvedReports = reports.filter((report) => report.status === "Resolved").length;
    return (<SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF"/>

      <View style={styles.container}>

        {/* HEADER */}
        <View style={styles.header}>

          <TouchableOpacity style={styles.headerButton} onPress={() => router.push("/")}>
            <Ionicons name="arrow-back-outline" size={28} color="#101828"/>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            My Reports
          </Text>

          <View style={styles.headerButton}/>

        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

          {/* TITLE */}
          <View style={styles.intro}>
            <Text style={styles.pageTitle}>
              My Reports
            </Text>

            <Text style={styles.pageSubtitle}>
              View and track all the issues you have reported.
            </Text>
          </View>

          {/* SUMMARY */}
          <View style={styles.summaryCard}>

            {/* TOTAL */}
            <View style={styles.summaryItem}>

              <Ionicons name="documents-outline" size={22} color="#4F46E5"/>

              <Text style={styles.summaryNumber}>
                {totalReports}
              </Text>

              <Text style={styles.summaryLabel}>
                Total
              </Text>

            </View>

            <View style={styles.divider}/>

            {/* PENDING */}
            <View style={styles.summaryItem}>

              <Ionicons name="time-outline" size={22} color="#B54708"/>

              <Text style={styles.summaryNumber}>
                {pendingReports}
              </Text>

              <Text style={styles.summaryLabel}>
                Pending
              </Text>

            </View>

            <View style={styles.divider}/>

            {/* IN PROGRESS */}
            <View style={styles.summaryItem}>

              <Ionicons name="sync-outline" size={22} color="#1769AA"/>

              <Text style={styles.summaryNumber}>
                {inProgressReports}
              </Text>

              <Text style={styles.summaryLabel}>
                In Progress
              </Text>

            </View>

            <View style={styles.divider}/>

            {/* RESOLVED */}
            <View style={styles.summaryItem}>

              <Ionicons name="checkmark-circle-outline" size={22} color="#16803C"/>

              <Text style={styles.summaryNumber}>
                {resolvedReports}
              </Text>

              <Text style={styles.summaryLabel}>
                Resolved
              </Text>

            </View>

          </View>

          {/* SECTION */}
          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              All Reports
            </Text>

            <Text style={styles.reportCount}>
              {totalReports}{" "}
              {totalReports === 1 ? "report" : "reports"}
            </Text>

          </View>

          {/* LOADING */}
          {loading && (<View style={styles.emptyState}>

              <Ionicons name="sync-outline" size={35} color="#4F46E5"/>

              <Text style={styles.emptyTitle}>
                Loading Reports
              </Text>

              <Text style={styles.emptySubtitle}>
                Please wait while your reports are loading.
              </Text>

            </View>)}

          {/* NO REPORTS */}
          {!loading && reports.length === 0 && (<View style={styles.emptyState}>

              <Ionicons name="document-text-outline" size={40} color="#98A2B3"/>

              <Text style={styles.emptyTitle}>
                No Reports Yet
              </Text>

              <Text style={styles.emptySubtitle}>
                Reports you submit will appear here.
              </Text>

              <TouchableOpacity style={styles.emptyCreateButton} onPress={createNewReport}>

                <Ionicons name="add" size={20} color="#FFFFFF"/>

                <Text style={styles.emptyCreateButtonText}>
                  Create Your First Report
                </Text>

              </TouchableOpacity>

            </View>)}

          {/* REPORTS */}
          {!loading &&
            reports.length > 0 &&
            reports.map((report) => {
                // STATUS
                let statusColor = "#A05A00";
                let statusBackground = "#FFF3D9";
                if (report.status === "Resolved") {
                    statusColor = "#16803C";
                    statusBackground = "#E7F7ED";
                }
                else if (report.status === "In Progress") {
                    statusColor = "#1769AA";
                    statusBackground = "#E8F1FF";
                }
                // PRIORITY
                let priorityColor = "#027A48";
                if (report.priority === "High") {
                    priorityColor = "#D92D20";
                }
                else if (report.priority === "Medium") {
                    priorityColor = "#B54708";
                }
                return (<TouchableOpacity key={report.id} style={styles.reportCard} activeOpacity={0.85} onPress={() => openReport(report.id)}>

                  {/* TOP */}
                  <View style={styles.reportTopRow}>

                    <View style={styles.titleContainer}>

                      <Text style={styles.reportTitle} numberOfLines={2}>
                        {report.title}
                      </Text>

                      <Text style={styles.category}>
                        {report.category}
                      </Text>

                    </View>

                    {/* STATUS */}
                    <View style={[
                        styles.statusBadge,
                        {
                            backgroundColor: statusBackground,
                        },
                    ]}>

                      {report.status === "Resolved" && (<Ionicons name="checkmark-circle" size={15} color={statusColor}/>)}

                      {report.status === "In Progress" && (<Ionicons name="sync-circle" size={15} color={statusColor}/>)}

                      {report.status === "Pending" && (<Ionicons name="time" size={15} color={statusColor}/>)}

                      <Text style={[
                        styles.statusText,
                        {
                            color: statusColor,
                        },
                    ]}>
                        {report.status}
                      </Text>

                    </View>

                  </View>

                  {/* DIVIDER */}
                  <View style={styles.cardDivider}/>

                  {/* REPORT ID + DATE */}
                  <View style={styles.detailsRow}>

                    <View style={styles.detailItem}>

                      <Ionicons name="document-text-outline" size={17} color="#718096"/>

                      <Text style={styles.detailText}>
                        #{report.id}
                      </Text>

                    </View>

                    <View style={styles.detailItem}>

                      <Ionicons name="calendar-outline" size={17} color="#718096"/>

                      <Text style={styles.detailText}>
                        {formatDate(report.createdAt)}
                      </Text>

                    </View>

                  </View>

                  {/* LOCATION + PRIORITY */}
                  <View style={styles.bottomRow}>

                    <View style={styles.locationContainer}>

                      <Ionicons name="location-outline" size={17} color="#718096"/>

                      <Text style={styles.locationText} numberOfLines={1}>
                        {report.location || "Location not available"}
                      </Text>

                    </View>

                    <Text style={[
                        styles.priorityText,
                        {
                            color: priorityColor,
                        },
                    ]}>
                      {report.priority} Priority
                    </Text>

                  </View>

                  {/* VIEW DETAILS */}
                  <View style={styles.viewDetailsRow}>

                    <Text style={styles.viewDetails}>
                      View Details
                    </Text>

                    <Ionicons name="chevron-forward" size={18} color="#4F46E5"/>

                  </View>

                </TouchableOpacity>);
            })}

          {/* CREATE BUTTON */}
          <TouchableOpacity style={styles.createButton} onPress={createNewReport}>

            <Ionicons name="add-circle-outline" size={23} color="#FFFFFF"/>

            <Text style={styles.createButtonText}>
              Report a New Issue
            </Text>

          </TouchableOpacity>

          <View style={styles.bottomSpace}/>

        </ScrollView>

        <BottomNavBar activeTab="reports" />
      </View>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F7F9FC",
        paddingTop: Platform.OS === "android"
            ? StatusBar.currentHeight || 0
            : 0,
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
        justifyContent: "space-between",
        paddingHorizontal: 20,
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
        fontSize: 21,
        fontWeight: "800",
        color: "#101828",
    },
    content: {
        padding: 20,
        paddingTop: 25,
    },
    intro: {
        marginBottom: 22,
    },
    pageTitle: {
        fontSize: 30,
        fontWeight: "800",
        color: "#101828",
        marginBottom: 8,
    },
    pageSubtitle: {
        fontSize: 16,
        lineHeight: 24,
        color: "#667085",
    },
    summaryCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#E4E9F0",
        paddingVertical: 18,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 30,
    },
    summaryItem: {
        flex: 1,
        alignItems: "center",
    },
    summaryNumber: {
        fontSize: 23,
        fontWeight: "800",
        color: "#101828",
        marginTop: 7,
    },
    summaryLabel: {
        fontSize: 11,
        fontWeight: "600",
        color: "#667085",
        marginTop: 3,
        textAlign: "center",
    },
    divider: {
        width: 1,
        height: 65,
        backgroundColor: "#E4E7EC",
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 14,
    },
    sectionTitle: {
        fontSize: 23,
        fontWeight: "800",
        color: "#101828",
    },
    reportCount: {
        fontSize: 14,
        fontWeight: "600",
        color: "#667085",
    },
    emptyState: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#E1E6ED",
        padding: 35,
        alignItems: "center",
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 21,
        fontWeight: "800",
        color: "#101828",
        marginTop: 15,
        marginBottom: 7,
        textAlign: "center",
    },
    emptySubtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: "#667085",
        textAlign: "center",
    },
    emptyCreateButton: {
        marginTop: 20,
        height: 46,
        paddingHorizontal: 18,
        borderRadius: 12,
        backgroundColor: "#4F46E5",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
    },
    emptyCreateButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
    reportCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#E1E6ED",
        padding: 18,
        marginBottom: 16,
    },
    reportTopRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
    },
    titleContainer: {
        flex: 1,
        paddingRight: 10,
    },
    reportTitle: {
        fontSize: 19,
        lineHeight: 25,
        fontWeight: "800",
        color: "#101828",
        marginBottom: 6,
    },
    category: {
        fontSize: 14,
        color: "#667085",
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 20,
        gap: 5,
    },
    statusText: {
        fontSize: 12,
        fontWeight: "700",
    },
    cardDivider: {
        height: 1,
        backgroundColor: "#EEF1F4",
        marginVertical: 16,
    },
    detailsRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 20,
        marginBottom: 13,
    },
    detailItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    detailText: {
        fontSize: 13,
        color: "#667085",
        fontWeight: "500",
    },
    bottomRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    locationContainer: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        paddingRight: 10,
        gap: 6,
    },
    locationText: {
        fontSize: 13,
        color: "#667085",
        fontWeight: "500",
        flexShrink: 1,
    },
    priorityText: {
        fontSize: 13,
        fontWeight: "700",
    },
    viewDetailsRow: {
        marginTop: 16,
        paddingTop: 13,
        borderTopWidth: 1,
        borderTopColor: "#EEF1F4",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 3,
    },
    viewDetails: {
        fontSize: 14,
        fontWeight: "700",
        color: "#4F46E5",
    },
    createButton: {
        height: 56,
        borderRadius: 15,
        backgroundColor: "#4F46E5",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 8,
    },
    createButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    bottomSpace: {
        height: 40,
    },
});
