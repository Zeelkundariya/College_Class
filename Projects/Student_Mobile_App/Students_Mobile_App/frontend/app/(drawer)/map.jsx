import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, } from "react-native";
import MapView from "react-native-maps";
import * as Location from "expo-location";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useReports } from "../../context/ReportsContext";
export default function MapScreen() {
    const mapRef = useRef(null);
    const { reports, loading } = useReports();
    const [latitude, setLatitude] = useState(0);
    const [longitude, setLongitude] = useState(0);
    const [address, setAddress] = useState("Locating...");
    const [locationLoading, setLocationLoading] = useState(true);
    // ============================================================
    // GET CURRENT LOCATION
    // ============================================================
    useEffect(() => {
        getCurrentLocation();
    }, []);
    const fetchAddress = async (lat, lng) => {
        try {
            const addressResult = await Location.reverseGeocodeAsync({
                latitude: lat,
                longitude: lng,
            });
            if (addressResult && addressResult.length > 0) {
                const place = addressResult[0];
                const parts = [
                    place.name,
                    place.street,
                    place.city,
                    place.region
                ].filter(Boolean);
                const uniqueParts = Array.from(new Set(parts));
                setAddress(uniqueParts.join(", ") || "Current Location");
            }
            else {
                setAddress("Address not found");
            }
        }
        catch (error) {
            console.log("Geocoding error:", error);
            setAddress("Unable to fetch address");
        }
    };
    const getCurrentLocation = async () => {
        try {
            setLocationLoading(true);
            // Ask location permission
            const permission = await Location.requestForegroundPermissionsAsync();
            if (permission.status !== "granted") {
                Alert.alert("Location Permission", "Please allow location permission.");
                setLocationLoading(false);
                setAddress("Permission Denied");
                return;
            }
            // Get current GPS location
            const result = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced
            });
            const lat = result.coords.latitude;
            const lng = result.coords.longitude;
            setLatitude(lat);
            setLongitude(lng);
            // Fetch the human readable address
            await fetchAddress(lat, lng);
            setLocationLoading(false);
        }
        catch (error) {
            console.log("Location error:", error);
            setLocationLoading(false);
            setAddress("Location Error");
            Alert.alert("Location Error", "Unable to get your current location.");
        }
    };
    // ============================================================
    // GO TO CURRENT LOCATION
    // ============================================================
    const goToCurrentLocation = async () => {
        try {
            setAddress("Locating...");
            const result = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced
            });
            const lat = result.coords.latitude;
            const lng = result.coords.longitude;
            setLatitude(lat);
            setLongitude(lng);
            // Fetch the human readable address
            await fetchAddress(lat, lng);
            mapRef.current?.animateToRegion({
                latitude: lat,
                longitude: lng,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            }, 500);
        }
        catch (error) {
            console.log("Location error:", error);
            setAddress("Location Error");
            Alert.alert("Location Error", "Unable to get your current location.");
        }
    };
    // ============================================================
    // LOADING
    // ============================================================
    if (loading || locationLoading) {
        return (<SafeAreaView style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#1769D2"/>

        <Text style={styles.loadingTitle}>
          Getting your location
        </Text>

        <Text style={styles.loadingText}>
          Please wait...
        </Text>
      </SafeAreaView>);
    }
    // ============================================================
    // MAIN SCREEN
    // ============================================================
    return (<SafeAreaView style={styles.container}>
      <View style={styles.container}>

        {/* ======================================================
            HEADER
        ====================================================== */}

        <View style={styles.header}>

          <TouchableOpacity style={styles.backButton} onPress={() => router.push("/")}>
            <Ionicons name="arrow-back" size={26} color="#101828"/>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Campus Map
          </Text>

          <View style={styles.countBox}>
            <Text style={styles.countText}>
              {reports.length}
            </Text>
          </View>

        </View>

        {/* ======================================================
            MAP
        ====================================================== */}

        <View style={styles.mapContainer}>

          <MapView ref={mapRef} style={styles.map} initialRegion={{
            latitude: latitude,
            longitude: longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
        }} showsUserLocation={true} showsMyLocationButton={false}/>

          {/* ====================================================
            LOCATION BUTTON
        ==================================================== */}

          <TouchableOpacity style={styles.locationButton} onPress={goToCurrentLocation}>
            <Ionicons name="locate" size={28} color="#1769D2"/>
          </TouchableOpacity>

          {/* ====================================================
            REPORT INFO
        ==================================================== */}

          <View style={styles.bottomCard}>

            <View style={styles.iconBox}>
              <Ionicons name="location" size={25} color="#1769D2"/>
            </View>

            <View style={styles.infoBox}>

              <Text style={styles.cardTitle}>
                Your Current Location
              </Text>

              <Text style={styles.cardText} numberOfLines={2}>
                {address}
              </Text>

            </View>

          </View>

        </View>
      </View>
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
    // LOADING
    // ==========================================================
    loadingScreen: {
        flex: 1,
        backgroundColor: "#F7F9FC",
        alignItems: "center",
        justifyContent: "center",
    },
    loadingTitle: {
        marginTop: 18,
        fontSize: 20,
        fontWeight: "700",
        color: "#101828",
    },
    loadingText: {
        marginTop: 6,
        fontSize: 14,
        color: "#667085",
    },
    // ==========================================================
    // HEADER
    // ==========================================================
    header: {
        height: 70,
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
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
    countBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: "#EAF2FF",
        alignItems: "center",
        justifyContent: "center",
    },
    countText: {
        fontSize: 15,
        fontWeight: "800",
        color: "#1769D2",
    },
    // ==========================================================
    // MAP
    // ==========================================================
    mapContainer: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    // ==========================================================
    // CURRENT LOCATION BUTTON
    // ==========================================================
    locationButton: {
        position: "absolute",
        right: 18,
        bottom: 145,
        width: 58,
        height: 58,
        borderRadius: 18,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        elevation: 6,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.15,
        shadowRadius: 6,
    },
    // ==========================================================
    // BOTTOM CARD
    // ==========================================================
    bottomCard: {
        position: "absolute",
        left: 16,
        right: 16,
        bottom: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        elevation: 7,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    iconBox: {
        width: 52,
        height: 52,
        borderRadius: 16,
        backgroundColor: "#EAF2FF",
        alignItems: "center",
        justifyContent: "center",
    },
    infoBox: {
        flex: 1,
        marginLeft: 13,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "800",
        color: "#101828",
    },
    cardText: {
        marginTop: 3,
        fontSize: 12,
        color: "#667085",
    },
});
