import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, useWindowDimensions, Platform, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useNavigation } from "expo-router";
import { DrawerActions } from "@react-navigation/native";
import { useReports } from "../../context/ReportsContext";
// ============================================================
// HOME SCREEN
// ============================================================
export default function HomeScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const { reports } = useReports();
    const { width } = useWindowDimensions();
    // ==========================================================
    // RESPONSIVE CARD WIDTH
    // ==========================================================
    const actionCardWidth = (width - 52) / 2;
    const statCardWidth = (width - 68) / 4;
    // ==========================================================
    // REPORT STATISTICS
    // ==========================================================
    const totalReports = reports.length;
    const pendingReports = reports.filter((report) => report.status === "Pending").length;
    const inProgressReports = reports.filter((report) => report.status === "In Progress").length;
    const resolvedReports = reports.filter((report) => report.status === "Resolved").length;
    // ==========================================================
    // OPEN DRAWER
    // ==========================================================
    const openDrawer = () => {
        navigation.dispatch(DrawerActions.openDrawer());
    };
    // ==========================================================
    // NAVIGATION
    // ==========================================================
    const goToCreateReport = () => {
        router.push("/create-report");
    };
    const goToEmergency = () => {
        router.push("/emergency-contacts");
    };
    const goToReports = () => {
        router.push("/reports");
    };
    const goToNotifications = () => {
        router.push("/notifications");
    };
    const goToReportDetails = (id) => {
        router.push(`/report-details?id=${id}`);
    };
    // ==========================================================
    // FORMAT DATE
    // ==========================================================
    const formatDate = (date) => {
        const newDate = new Date(date);
        if (Number.isNaN(newDate.getTime())) {
            return "Date unavailable";
        }
        return newDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };
    return (<SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF"/>

      <View style={styles.container}>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <View style={styles.header}>

          <TouchableOpacity style={styles.menuButton} onPress={openDrawer} activeOpacity={0.7}>
            <Ionicons name="menu-outline" size={29} color="#1769D2"/>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              Home
            </Text>
          </View>

          <TouchableOpacity style={styles.notificationButton} onPress={goToNotifications} activeOpacity={0.7}>
            <Ionicons name="notifications-outline" size={27} color="#101828"/>

            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>
                3
              </Text>
            </View>
          </TouchableOpacity>

        </View>

        {/* =====================================================
            MAIN CONTENT
        ===================================================== */}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* ===================================================
            WELCOME
        =================================================== */}

          <View style={styles.welcomeSection}>

            <Text style={styles.welcomeSmall}>
              Welcome back,
            </Text>

            <Text style={styles.studentName} numberOfLines={1} adjustsFontSizeToFit>
              Campus Student
            </Text>

            <View style={styles.emailRow}>

              <Ionicons name="mail-outline" size={19} color="#667085"/>

              <Text style={styles.email}>
                student@gmail.com
              </Text>

            </View>

          </View>

          {/* ===================================================
            QUICK ACTIONS
        =================================================== */}

          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              Quick Actions
            </Text>

          </View>

          <View style={styles.actionRow}>

            {/* =================================================
            REPORT
        ================================================= */}

            <TouchableOpacity style={[
            styles.actionCard,
            styles.reportCard,
            {
                width: actionCardWidth,
            },
        ]} onPress={goToCreateReport} activeOpacity={0.85}>

              <View style={styles.actionIconBlue}>

                <Ionicons name="create-outline" size={25} color="#1769D2"/>

              </View>

              <View style={styles.actionTextContainer}>

                <Text style={styles.actionTitle}>
                  Report an Issue
                </Text>

                <Text style={styles.actionDescription}>
                  Report a campus problem
                </Text>

              </View>

              <View style={styles.arrowButtonBlue}>

                <Ionicons name="arrow-forward" size={21} color="#1769D2"/>

              </View>

            </TouchableOpacity>

            {/* =================================================
            EMERGENCY
        ================================================= */}

            <TouchableOpacity style={[
            styles.actionCard,
            styles.emergencyCard,
            {
                width: actionCardWidth,
            },
        ]} onPress={goToEmergency} activeOpacity={0.85}>

              <View style={styles.actionIconRed}>

                <Ionicons name="alert-circle-outline" size={25} color="#D92D20"/>

              </View>

              <View style={styles.actionTextContainer}>

                <Text style={styles.actionTitle}>
                  Emergency
                </Text>

                <Text style={styles.actionDescription}>
                  Get emergency assistance
                </Text>

              </View>

              <View style={styles.arrowButtonRed}>

                <Ionicons name="arrow-forward" size={21} color="#D92D20"/>

              </View>

            </TouchableOpacity>

          </View>

          {/* ===================================================
            MY REPORTS HEADER
        =================================================== */}

          <View style={styles.sectionHeaderWithLink}>

            <Text style={styles.sectionTitle}>
              My Reports
            </Text>

            <TouchableOpacity onPress={goToReports} activeOpacity={0.7}>
              <Text style={styles.viewAll}>
                View All
              </Text>
            </TouchableOpacity>

          </View>

          {/* ===================================================
            REPORT STATISTICS
        =================================================== */}

          <View style={styles.statsRow}>

            {/* TOTAL */}

            <View style={[
            styles.statCard,
            {
                width: statCardWidth,
            },
        ]}>

              <View style={styles.statIcon}>

                <Ionicons name="documents-outline" size={20} color="#1769D2"/>

              </View>

              <Text style={styles.statNumber}>
                {totalReports}
              </Text>

              <Text style={styles.statLabel}>
                Total
              </Text>

            </View>

            {/* PENDING */}

            <View style={[
            styles.statCard,
            {
                width: statCardWidth,
            },
        ]}>

              <View style={styles.statIcon}>

                <Ionicons name="time-outline" size={20} color="#1769D2"/>

              </View>

              <Text style={styles.statNumber}>
                {pendingReports}
              </Text>

              <Text style={styles.statLabel}>
                Pending
              </Text>

            </View>

            {/* IN PROGRESS */}

            <View style={[
            styles.statCard,
            {
                width: statCardWidth,
            },
        ]}>

              <View style={styles.statIcon}>

                <Ionicons name="sync-outline" size={20} color="#1769D2"/>

              </View>



              <Text style={styles.statNumber}>
                {inProgressReports}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1}> In Progress

              </Text>
            </View>

            {/* RESOLVED */}

            <View style={[
            styles.statCard,
            {
                width: statCardWidth,
            },
        ]}>

              <View style={styles.statIcon}>

                <Ionicons name="checkmark-circle-outline" size={20} color="#1769D2"/>

              </View>

              <Text style={styles.statNumber}>
                {resolvedReports}
              </Text>

              <Text style={styles.statLabel}>
                Resolved
              </Text>

            </View>

          </View>

          {/* ===================================================
            RECENT REPORTS HEADER
        =================================================== */}

          <View style={styles.sectionHeaderWithLink}>

            <Text style={styles.sectionTitle}>
              Recent Reports
            </Text>

            <TouchableOpacity onPress={goToReports} activeOpacity={0.7}>
              <Text style={styles.viewAll}>
                See All
              </Text>
            </TouchableOpacity>

          </View>

          {/* ===================================================
            RECENT REPORTS
        =================================================== */}

          {reports.length === 0 ? (<View style={styles.emptyRecentCard}>

              <View style={styles.emptyRecentIcon}>

                <Ionicons name="document-text-outline" size={25} color="#98A2B3"/>

              </View>

              <Text style={styles.emptyRecentTitle}>
                No reports yet
              </Text>

              <Text style={styles.emptyRecentText}>
                Your submitted reports will appear here.
              </Text>

              <TouchableOpacity style={styles.emptyRecentButton} onPress={goToCreateReport} activeOpacity={0.85}>

                <Text style={styles.emptyRecentButtonText}>
                  Create Report
                </Text>

              </TouchableOpacity>

            </View>) : (reports
            .slice()
            .sort((a, b) => new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime())
            .slice(0, 3)
            .map((report) => {
            // STATUS
            let statusColor = "#B54708";
            let statusBackground = "#FFF4E5";
            if (report.status === "Resolved") {
                statusColor = "#16803C";
                statusBackground = "#EAF8EF";
            }
            else if (report.status === "In Progress") {
                statusColor = "#1769D2";
                statusBackground = "#E8F1FF";
            }
            // PRIORITY
            let priorityColor = "#B54708";
            if (report.priority === "High") {
                priorityColor = "#D92D20";
            }
            else if (report.priority === "Low") {
                priorityColor = "#16803C";
            }
            return (<TouchableOpacity key={report.id} style={styles.reportCardItem} onPress={() => goToReportDetails(report.id)} activeOpacity={0.85}>

                    {/* TOP */}

                    <View style={styles.reportTopRow}>

                      <View style={styles.reportTitleContainer}>

                        <Text style={styles.reportTitle} numberOfLines={1}>
                          {report.title ||
                    "Untitled Report"}
                        </Text>

                        <Text style={styles.reportCategory} numberOfLines={1}>
                          {report.category ||
                    "Other"}
                        </Text>

                      </View>

                      {/* STATUS */}

                      <View style={[
                    styles.statusBadge,
                    {
                        backgroundColor: statusBackground,
                    },
                ]}>

                        <View style={[
                    styles.statusDot,
                    {
                        backgroundColor: statusColor,
                    },
                ]}/>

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

                    <View style={styles.reportDivider}/>

                    {/* BOTTOM */}

                    <View style={styles.reportBottomRow}>

                      <View style={styles.reportMeta}>

                        <Ionicons name="calendar-outline" size={16} color="#98A2B3"/>

                        <Text style={styles.reportMetaText}>
                          #{report.id}
                        </Text>

                        <Text style={styles.dotSeparator}>
                          •
                        </Text>

                        <Text style={styles.reportMetaText} numberOfLines={1}>
                          {formatDate(report.createdAt)}
                        </Text>

                      </View>

                      <Text style={[
                    styles.priorityText,
                    {
                        color: priorityColor,
                    },
                ]}>
                        {report.priority}
                      </Text>

                    </View>

                  </TouchableOpacity>);
        }))}

          {/* ===================================================
            BOTTOM SPACE
        =================================================== */}

          <View style={styles.bottomSpace}/>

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
        paddingTop: Platform.OS === "android"
            ? StatusBar.currentHeight || 0
            : 0,
    },
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC",
    },
    header: {
        height: 78,
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },
    menuButton: {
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
        fontSize: 21,
        fontWeight: "800",
        color: "#101828",
    },
    notificationButton: {
        width: 42,
        height: 42,
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
    },
    notificationBadge: {
        position: "absolute",
        top: 1,
        right: 0,
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#D92D20",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "#FFFFFF",
    },
    notificationBadgeText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "800",
    },
    // ==========================================================
    // SCROLL
    // ==========================================================
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 25,
        paddingBottom: 35,
    },
    // ==========================================================
    // WELCOME
    // ==========================================================
    welcomeSection: {
        marginBottom: 29,
    },
    welcomeSmall: {
        fontSize: 19,
        lineHeight: 26,
        color: "#475467",
        fontWeight: "500",
        marginBottom: 2,
    },
    studentName: {
        fontSize: 32,
        lineHeight: 40,
        fontWeight: "800",
        color: "#101828",
        letterSpacing: -0.8,
    },
    emailRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 9,
    },
    email: {
        fontSize: 15,
        color: "#667085",
        marginLeft: 8,
        fontWeight: "500",
    },
    // ==========================================================
    // SECTION HEADERS
    // ==========================================================
    sectionHeader: {
        marginBottom: 14,
    },
    sectionHeaderWithLink: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 29,
        marginBottom: 14,
    },
    sectionTitle: {
        fontSize: 21,
        lineHeight: 28,
        fontWeight: "800",
        color: "#101828",
        letterSpacing: -0.3,
    },
    viewAll: {
        fontSize: 14,
        fontWeight: "700",
        color: "#1769D2",
    },
    // ==========================================================
    // QUICK ACTIONS
    // ==========================================================
    actionRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    actionCard: {
        minHeight: 196,
        borderRadius: 20,
        padding: 17,
        borderWidth: 1,
        position: "relative",
    },
    reportCard: {
        backgroundColor: "#EFF6FF",
        borderColor: "#D7E7FA",
    },
    emergencyCard: {
        backgroundColor: "#FFF2F2",
        borderColor: "#F7DADA",
    },
    actionIconBlue: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: "#E0EDFF",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 17,
    },
    actionIconRed: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: "#FFE3E3",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 17,
    },
    actionTextContainer: {
        paddingRight: 5,
    },
    actionTitle: {
        fontSize: 18,
        lineHeight: 23,
        fontWeight: "800",
        color: "#101828",
    },
    actionDescription: {
        fontSize: 13,
        lineHeight: 19,
        color: "#667085",
        marginTop: 6,
    },
    arrowButtonBlue: {
        position: "absolute",
        right: 14,
        bottom: 14,
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
    },
    arrowButtonRed: {
        position: "absolute",
        right: 14,
        bottom: 14,
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
    },
    // ==========================================================
    // STATISTICS
    // ==========================================================
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    statCard: {
        minHeight: 123,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E4E7EC",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 3,
    },
    statIcon: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: "#EEF5FF",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 7,
    },
    statNumber: {
        fontSize: 25,
        lineHeight: 30,
        fontWeight: "800",
        color: "#101828",
    },
    statLabel: {
        fontSize: 11,
        lineHeight: 16,
        color: "#667085",
        marginTop: 2,
        fontWeight: "500",
    },
    // ==========================================================
    // REPORT CARD
    // ==========================================================
    reportCardItem: {
        backgroundColor: "#FFFFFF",
        borderRadius: 17,
        borderWidth: 1,
        borderColor: "#E4E7EC",
        padding: 16,
        marginBottom: 12,
    },
    reportTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    reportTitleContainer: {
        flex: 1,
        paddingRight: 10,
    },
    reportTitle: {
        fontSize: 16,
        lineHeight: 22,
        fontWeight: "800",
        color: "#101828",
    },
    reportCategory: {
        fontSize: 13,
        color: "#667085",
        marginTop: 4,
    },
    reportDivider: {
        height: 1,
        backgroundColor: "#EAECF0",
        marginVertical: 13,
    },
    reportBottomRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    reportMeta: {
        flexDirection: "row",
        alignItems: "center",
        flexShrink: 1,
    },
    reportMetaText: {
        fontSize: 11,
        color: "#98A2B3",
        marginLeft: 5,
    },
    dotSeparator: {
        fontSize: 12,
        color: "#98A2B3",
        marginHorizontal: 5,
    },
    // ==========================================================
    // STATUS
    // ==========================================================
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 5,
    },
    statusText: {
        fontSize: 11,
        fontWeight: "700",
    },
    // ==========================================================
    // PRIORITY
    // ==========================================================
    priorityText: {
        fontSize: 11,
        fontWeight: "700",
    },
    // ==========================================================
    // EMPTY RECENT REPORTS
    // ==========================================================
    emptyRecentCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 17,
        borderWidth: 1,
        borderColor: "#E4E7EC",
        paddingVertical: 28,
        paddingHorizontal: 20,
        alignItems: "center",
    },
    emptyRecentIcon: {
        width: 50,
        height: 50,
        borderRadius: 15,
        backgroundColor: "#F2F4F7",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
    },
    emptyRecentTitle: {
        fontSize: 15,
        fontWeight: "800",
        color: "#101828",
    },
    emptyRecentText: {
        fontSize: 12,
        color: "#667085",
        marginTop: 5,
        textAlign: "center",
    },
    emptyRecentButton: {
        marginTop: 15,
        paddingHorizontal: 18,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#1769D2",
        alignItems: "center",
        justifyContent: "center",
    },
    emptyRecentButtonText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#FFFFFF",
    },
    // ==========================================================
    // BOTTOM SPACE
    // ==========================================================
    bottomSpace: {
        height: 25,
    },
});
