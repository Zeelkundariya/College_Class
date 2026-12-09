import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useReports } from "../../context/ReportsContext";
// ============================================================
// MAIN SCREEN
// ============================================================
export default function Notifications() {
    const { reports, loading } = useReports();
    const [readIds, setReadIds] = useState([]);
    // ============================================================
    // CREATE NOTIFICATIONS FROM REPORTS
    // ============================================================
    const notifications = [];
    reports.forEach((report, index) => {
        notifications.push({
            id: index * 10 + 1,
            reportId: String(report.id),
            title: "Report Submitted",
            message: report.title +
                " has been submitted successfully.",
            time: String(report.createdAt),
        });
        if (report.status === "Pending") {
            notifications.push({
                id: index * 10 + 2,
                reportId: String(report.id),
                title: "Report Under Review",
                message: report.title +
                    " is currently waiting for review.",
                time: String(report.createdAt),
            });
        }
        if (report.status === "In Progress") {
            notifications.push({
                id: index * 10 + 3,
                reportId: String(report.id),
                title: "Report In Progress",
                message: "The team is working on " +
                    report.title +
                    ".",
                time: String(report.createdAt),
            });
        }
        if (report.status === "Resolved") {
            notifications.push({
                id: index * 10 + 4,
                reportId: String(report.id),
                title: "Report Resolved",
                message: report.title +
                    " has been resolved.",
                time: String(report.createdAt),
            });
        }
    });
    // ============================================================
    // MARK ONE AS READ
    // ============================================================
    const markAsRead = (id) => {
        if (!readIds.includes(id)) {
            setReadIds([...readIds, id]);
        }
    };
    // ============================================================
    // MARK ALL AS READ
    // ============================================================
    const markAllAsRead = () => {
        const ids = notifications.map((notification) => notification.id);
        setReadIds(ids);
    };
    // ============================================================
    // OPEN REPORT
    // ============================================================
    const openReport = (notificationId, reportId) => {
        markAsRead(notificationId);
        router.push({
            pathname: "/(drawer)/report-details",
            params: {
                id: reportId,
            },
        });
    };
    // ============================================================
    // UNREAD COUNT
    // ============================================================
    const unreadCount = notifications.filter((notification) => !readIds.includes(notification.id)).length;
    // ============================================================
    // LOADING
    // ============================================================
    if (loading) {
        return (<View style={styles.loading}>
        <ActivityIndicator size="large" color="#1769D2"/>

        <Text style={styles.loadingText}>
          Loading notifications...
        </Text>
      </View>);
    }
    // ============================================================
    // SCREEN
    // ============================================================
    return (<View style={styles.container}>

      {/* ======================================================
            HEADER
        ====================================================== */}

      <View style={styles.header}>

        <TouchableOpacity style={styles.backButton} onPress={() => router.push("/")}>
          <Ionicons name="arrow-back" size={26} color="#101828"/>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Notifications
        </Text>

        <View style={styles.headerRight}>

          {unreadCount > 0 && (<TouchableOpacity onPress={markAllAsRead}>
              <Text style={styles.readAll}>
                Read all
              </Text>
            </TouchableOpacity>)}

        </View>

      </View>

      {/* ======================================================
            CONTENT
        ====================================================== */}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* ====================================================
            UNREAD SUMMARY
        ==================================================== */}

        {unreadCount > 0 && (<View style={styles.summary}>

            <View style={styles.summaryIcon}>
              <Ionicons name="notifications-outline" size={21} color="#1769D2"/>
            </View>

            <View style={styles.summaryContent}>

              <Text style={styles.summaryTitle}>
                {unreadCount} unread notification
                {unreadCount > 1 ? "s" : ""}
              </Text>

              <Text style={styles.summaryText}>
                Tap a notification to view the report.
              </Text>

            </View>

          </View>)}

        {/* ====================================================
            SECTION HEADER
        ==================================================== */}

        <View style={styles.sectionHeader}>

          <Text style={styles.sectionTitle}>
            Recent Activity
          </Text>

          <View style={styles.countBadge}>

            <Text style={styles.countText}>
              {notifications.length}
            </Text>

          </View>

        </View>

        {/* ====================================================
            EMPTY
        ==================================================== */}

        {notifications.length === 0 ? (<View style={styles.empty}>

            <Ionicons name="notifications-off-outline" size={50} color="#98A2B3"/>

            <Text style={styles.emptyTitle}>
              No notifications yet
            </Text>

            <Text style={styles.emptyText}>
              Notifications will appear when you
              submit or update a report.
            </Text>

          </View>) : (
        /* ==================================================
           NOTIFICATION LIST
        ================================================== */
        notifications.map((notification) => {
            const isRead = readIds.includes(notification.id);
            return (<TouchableOpacity key={notification.id} style={[
                    styles.card,
                    !isRead && styles.unreadCard,
                ]} onPress={() => openReport(notification.id, notification.reportId)}>

                {/* =================================================
                    ICON
                ================================================= */}

                <View style={styles.iconBox}>

                  <Ionicons name="notifications-outline" size={23} color="#1769D2"/>

                </View>

                {/* =================================================
                    CONTENT
                ================================================= */}

                <View style={styles.notificationContent}>

                  <View style={styles.titleRow}>

                    <Text style={[
                    styles.notificationTitle,
                    !isRead &&
                        styles.unreadTitle,
                ]} numberOfLines={1}>
                      {notification.title}
                    </Text>

                    <Text style={styles.time}>
                      {notification.time}
                    </Text>

                  </View>

                  <Text style={styles.message} numberOfLines={2}>
                    {notification.message}
                  </Text>

                  <View style={styles.viewRow}>

                    <Text style={styles.viewText}>
                      View report
                    </Text>

                    <Ionicons name="chevron-forward" size={16} color="#1769D2"/>

                  </View>

                </View>

                {/* =================================================
                    UNREAD DOT
                ================================================= */}

                {!isRead && (<View style={styles.unreadDot}/>)}

              </TouchableOpacity>);
        }))}

      </ScrollView>

    </View>);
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
        fontSize: 21,
        fontWeight: "800",
        color: "#101828",
    },
    headerRight: {
        width: 55,
        alignItems: "flex-end",
    },
    readAll: {
        color: "#1769D2",
        fontSize: 12,
        fontWeight: "700",
    },
    // ==========================================================
    // CONTENT
    // ==========================================================
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    // ==========================================================
    // SUMMARY
    // ==========================================================
    summary: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EEF5FF",
        borderWidth: 1,
        borderColor: "#D7E7FF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 20,
    },
    summaryIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
    },
    summaryContent: {
        flex: 1,
        marginLeft: 10,
    },
    summaryTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#1769D2",
    },
    summaryText: {
        fontSize: 12,
        color: "#667085",
        marginTop: 3,
    },
    // ==========================================================
    // SECTION
    // ==========================================================
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: "800",
        color: "#101828",
    },
    countBadge: {
        minWidth: 25,
        height: 25,
        borderRadius: 13,
        backgroundColor: "#EAF2FF",
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 8,
        paddingHorizontal: 6,
    },
    countText: {
        fontSize: 11,
        fontWeight: "800",
        color: "#1769D2",
    },
    // ==========================================================
    // CARD
    // ==========================================================
    card: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E4E7EC",
        borderRadius: 16,
        padding: 14,
        marginBottom: 11,
        flexDirection: "row",
        alignItems: "flex-start",
    },
    unreadCard: {
        backgroundColor: "#FCFDFF",
        borderColor: "#D6E6FF",
    },
    iconBox: {
        width: 46,
        height: 46,
        borderRadius: 14,
        backgroundColor: "#EAF2FF",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    notificationContent: {
        flex: 1,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    notificationTitle: {
        flex: 1,
        fontSize: 14,
        fontWeight: "700",
        color: "#344054",
    },
    unreadTitle: {
        fontWeight: "800",
        color: "#101828",
    },
    time: {
        fontSize: 10,
        color: "#98A2B3",
        marginLeft: 8,
    },
    message: {
        fontSize: 13,
        lineHeight: 19,
        color: "#667085",
        marginTop: 5,
    },
    viewRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 9,
    },
    viewText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#1769D2",
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#1769D2",
        marginLeft: 5,
        marginTop: 4,
    },
    // ==========================================================
    // EMPTY
    // ==========================================================
    empty: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E4E7EC",
        borderRadius: 18,
        alignItems: "center",
        paddingVertical: 50,
        paddingHorizontal: 25,
    },
    emptyTitle: {
        fontSize: 19,
        fontWeight: "800",
        color: "#101828",
        marginTop: 15,
    },
    emptyText: {
        fontSize: 13,
        color: "#667085",
        marginTop: 6,
        textAlign: "center",
        lineHeight: 19,
    },
    // ==========================================================
    // LOADING
    // ==========================================================
    loading: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F7F9FC",
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: "#667085",
    },
});
