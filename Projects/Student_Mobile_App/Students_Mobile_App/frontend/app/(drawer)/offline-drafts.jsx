import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, Image, RefreshControl, SafeAreaView, StatusBar, } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
const DRAFTS_STORAGE_KEY = "@student_mobile_app_drafts";
const COLORS = {
    background: "#F7F9FC",
    white: "#FFFFFF",
    navy: "#101828",
    secondary: "#667085",
    blue: "#1769D2",
    blueLight: "#EAF2FF",
    border: "#E1E6EF",
    red: "#D92D20",
    redLight: "#FEECEC",
    green: "#168A4A",
    orange: "#C86B00",
};
export default function OfflineDrafts() {
    const router = useRouter();
    const [drafts, setDrafts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    // LOAD DRAFTS
    const loadDrafts = async () => {
        try {
            const stored = await AsyncStorage.getItem(DRAFTS_STORAGE_KEY);
            if (!stored) {
                setDrafts([]);
                return;
            }
            const data = JSON.parse(stored);
            setDrafts(data);
        }
        catch (error) {
            console.log("Error loading drafts:", error);
            setDrafts([]);
        }
        finally {
            setLoading(false);
            setRefreshing(false);
        }
    };
    // LOAD WHEN SCREEN OPENS
    useFocusEffect(useCallback(() => {
        loadDrafts();
    }, []));
    // REFRESH
    const handleRefresh = async () => {
        setRefreshing(true);
        await loadDrafts();
    };
    // DELETE ONE DRAFT
    const deleteDraft = (id) => {
        Alert.alert("Delete Draft", "Are you sure you want to delete this draft?", [
            {
                text: "Cancel",
                style: "cancel",
            },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    const newDrafts = drafts.filter((draft) => draft.id !== id);
                    setDrafts(newDrafts);
                    await AsyncStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(newDrafts));
                },
            },
        ]);
    };
    // DELETE ALL DRAFTS
    const deleteAllDrafts = () => {
        if (drafts.length === 0) {
            return;
        }
        Alert.alert("Delete All Drafts", "Are you sure you want to delete all saved drafts?", [
            {
                text: "Cancel",
                style: "cancel",
            },
            {
                text: "Delete All",
                style: "destructive",
                onPress: async () => {
                    await AsyncStorage.removeItem(DRAFTS_STORAGE_KEY);
                    setDrafts([]);
                },
            },
        ]);
    };
    // CONTINUE EDITING
    const continueEditing = (draft) => {
        router.push({
            pathname: "/(drawer)/create-report",
            params: {
                draftId: draft.id,
                title: draft.title,
                description: draft.description,
                category: draft.category,
                location: draft.location,
                priority: draft.priority,
                image: draft.image,
            },
        });
    };
    // FORMAT DATE
    const formatDate = (date) => {
        const newDate = new Date(date);
        if (Number.isNaN(newDate.getTime())) {
            return "Recently saved";
        }
        return newDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };
    // SHOW ONE DRAFT
    const renderDraft = ({ item }) => {
        let priorityColor = COLORS.orange;
        let priorityBackground = "#FFF4E5";
        if (item.priority === "High") {
            priorityColor = COLORS.red;
            priorityBackground = "#FDECEC";
        }
        else if (item.priority === "Low") {
            priorityColor = COLORS.green;
            priorityBackground = "#EAF8F0";
        }
        return (<View style={styles.card}>

        {/* PHOTO */}
        {item.image ? (<Image source={{ uri: item.image }} style={styles.draftImage}/>) : (<View style={styles.noImage}>
            <Text style={styles.noImageIcon}>
              📄
            </Text>

            <Text style={styles.noImageText}>
              No photo
            </Text>
          </View>)}

        {/* CARD CONTENT */}
        <View style={styles.cardContent}>

          {/* TITLE */}
          <View style={styles.titleRow}>

            <Text style={styles.draftTitle} numberOfLines={2}>
              {item.title || "Untitled Report"}
            </Text>

            <View style={[
                styles.priorityBadge,
                {
                    backgroundColor: priorityBackground,
                },
            ]}>
              <Text style={[
                styles.priorityText,
                {
                    color: priorityColor,
                },
            ]}>
                {item.priority || "Medium"}
              </Text>
            </View>

          </View>

          {/* DESCRIPTION */}
          {item.description && (<Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>)}

          {/* CATEGORY */}
          <View style={styles.detailItem}>

            <Text style={styles.detailIcon}>
              🏷️
            </Text>

            <Text style={styles.detailText} numberOfLines={1}>
              {item.category || "Other"}
            </Text>

          </View>

          {/* LOCATION */}
          <View style={styles.detailItem}>

            <Text style={styles.detailIcon}>
              📍
            </Text>

            <Text style={styles.detailText} numberOfLines={1}>
              {item.location || "Location not added"}
            </Text>

          </View>

          {/* DATE */}
          <View style={styles.dateRow}>

            <Text style={styles.dateIcon}>
              🕒
            </Text>

            <Text style={styles.dateText}>
              Saved {formatDate(item.createdAt)}
            </Text>

          </View>

          {/* BUTTONS */}
          <View style={styles.actions}>

            <TouchableOpacity style={styles.editButton} onPress={() => continueEditing(item)}>
              <Text style={styles.editButtonIcon}>
                ✏️
              </Text>

              <Text style={styles.editButtonText}>
                Continue Editing
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.deleteButton} onPress={() => deleteDraft(item.id)}>
              <Text style={styles.deleteButtonText}>
                Delete
              </Text>
            </TouchableOpacity>

          </View>

        </View>

      </View>);
    };
    // EMPTY SCREEN
    const renderEmpty = () => {
        if (loading) {
            return null;
        }
        return (<View style={styles.emptyContainer}>

        <View style={styles.emptyIconContainer}>
          <Text style={styles.emptyIcon}>
            📝
          </Text>
        </View>

        <Text style={styles.emptyTitle}>
          No Offline Drafts
        </Text>

        <Text style={styles.emptyDescription}>
          Reports that you save as drafts will appear here.
        </Text>

        <TouchableOpacity style={styles.createButton} onPress={() => router.push("/(drawer)/create-report")}>
          <Text style={styles.createButtonText}>
            Create a Report
          </Text>
        </TouchableOpacity>

      </View>);
    };
    return (<SafeAreaView style={styles.safeArea}>

      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white}/>

      {/* HEADER */}
      <View style={styles.header}>

        {/* BACK BUTTON */}
        <TouchableOpacity style={styles.headerButton} onPress={() => router.push("/")}>
          <Ionicons name="arrow-back-outline" size={28} color="#101828"/>
        </TouchableOpacity>

        {/* TITLE */}
        <View style={styles.headerCenter}>

          <Text style={styles.headerTitle}>
            Offline Drafts
          </Text>

          {drafts.length > 0 && (<Text style={styles.headerSubtitle}>
              {drafts.length}{" "}
              {drafts.length === 1
                ? "draft"
                : "drafts"}{" "}
              saved
            </Text>)}

        </View>

        {/* CLEAR */}
        <View style={styles.headerRight}>

          {drafts.length > 0 && (<TouchableOpacity onPress={deleteAllDrafts}>
              <Text style={styles.deleteAllText}>
                Clear
              </Text>
            </TouchableOpacity>)}

        </View>

      </View>

      {/* DRAFT LIST */}
      <FlatList data={drafts} keyExtractor={(item) => item.id} renderItem={renderDraft} ListEmptyComponent={renderEmpty} contentContainerStyle={drafts.length === 0
            ? styles.emptyList
            : styles.listContent} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={COLORS.blue}/>}/>

    </SafeAreaView>);
}
const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        height: 78,
        backgroundColor: COLORS.white,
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
    headerCenter: {
        flex: 1,
        alignItems: "center",
    },
    headerTitle: {
        fontSize: 21,
        fontWeight: "800",
        color: COLORS.navy,
    },
    headerSubtitle: {
        marginTop: 3,
        fontSize: 12,
        fontWeight: "500",
        color: COLORS.secondary,
    },
    headerRight: {
        width: 60,
        alignItems: "flex-end",
    },
    deleteAllText: {
        fontSize: 14,
        fontWeight: "700",
        color: COLORS.red,
    },
    listContent: {
        padding: 18,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 18,
        marginBottom: 16,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 2,
    },
    draftImage: {
        width: "100%",
        height: 170,
        backgroundColor: "#EEF1F5",
    },
    noImage: {
        width: "100%",
        height: 130,
        backgroundColor: "#F1F4F8",
        alignItems: "center",
        justifyContent: "center",
    },
    noImageIcon: {
        fontSize: 34,
        marginBottom: 6,
    },
    noImageText: {
        fontSize: 13,
        color: COLORS.secondary,
    },
    cardContent: {
        padding: 17,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 10,
    },
    draftTitle: {
        flex: 1,
        fontSize: 18,
        lineHeight: 24,
        fontWeight: "800",
        color: COLORS.navy,
    },
    priorityBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
    },
    priorityText: {
        fontSize: 11,
        fontWeight: "800",
    },
    description: {
        marginTop: 9,
        marginBottom: 14,
        fontSize: 14,
        lineHeight: 21,
        color: COLORS.secondary,
    },
    detailItem: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
    },
    detailIcon: {
        width: 26,
        fontSize: 14,
    },
    detailText: {
        flex: 1,
        fontSize: 13,
        fontWeight: "600",
        color: "#475467",
    },
    dateRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 13,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: "#EEF1F5",
    },
    dateIcon: {
        fontSize: 13,
        marginRight: 7,
    },
    dateText: {
        fontSize: 12,
        color: COLORS.secondary,
        fontWeight: "500",
    },
    actions: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 15,
        gap: 10,
    },
    editButton: {
        flex: 1,
        height: 44,
        borderRadius: 12,
        backgroundColor: COLORS.blueLight,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 7,
    },
    editButtonIcon: {
        fontSize: 14,
    },
    editButtonText: {
        fontSize: 13,
        fontWeight: "800",
        color: COLORS.blue,
    },
    deleteButton: {
        height: 44,
        paddingHorizontal: 17,
        borderRadius: 12,
        backgroundColor: COLORS.redLight,
        alignItems: "center",
        justifyContent: "center",
    },
    deleteButtonText: {
        fontSize: 13,
        fontWeight: "800",
        color: COLORS.red,
    },
    emptyList: {
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 40,
        paddingBottom: 80,
    },
    emptyIconContainer: {
        width: 86,
        height: 86,
        borderRadius: 43,
        backgroundColor: COLORS.blueLight,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
    },
    emptyIcon: {
        fontSize: 38,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: "800",
        color: COLORS.navy,
        textAlign: "center",
        marginBottom: 9,
    },
    emptyDescription: {
        fontSize: 14,
        lineHeight: 21,
        color: COLORS.secondary,
        textAlign: "center",
    },
    createButton: {
        marginTop: 24,
        height: 46,
        paddingHorizontal: 24,
        borderRadius: 12,
        backgroundColor: COLORS.blue,
        alignItems: "center",
        justifyContent: "center",
    },
    createButtonText: {
        fontSize: 14,
        fontWeight: "800",
        color: COLORS.white,
    },
});
