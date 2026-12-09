import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import MapView from "react-native-maps";
import * as Location from "expo-location";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useReports } from "../../context/ReportsContext";
import BottomNavBar from "../../components/navigation/BottomNavBar";
import { getDynamicReverseAddress } from "../../utils/reverseGeocode";

// ============================================================
// CAMPUS MAP SCREEN
// Clean map focused on student's current location and live address
// ============================================================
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

// Format full comprehensive address from reverse geocoded place
function formatFullAddress(place) {
  if (!place) return "Current Location";

  if (place.formattedAddress && place.formattedAddress.trim().length > 15) {
    return place.formattedAddress.replace(/\n+/g, ", ").trim();
  }

  const parts = [];

  // 1. Specific premise / building / landmark name
  if (place.name && place.name !== place.street) {
    parts.push(place.name);
  }

  // 2. Street number & street name
  const streetPart = [place.streetNumber, place.street].filter(Boolean).join(" ");
  if (streetPart && !parts.includes(streetPart)) {
    parts.push(streetPart);
  }

  // 3. District / Neighborhood / Locality
  if (place.district && !parts.includes(place.district)) {
    parts.push(place.district);
  }

  // 4. Subregion (Taluka / Area / Sub-district)
  if (place.subregion && place.subregion !== place.city && !parts.includes(place.subregion)) {
    parts.push(place.subregion);
  }

  // 5. City
  if (place.city && !parts.includes(place.city)) {
    parts.push(place.city);
  }

  // 6. Region (State) & Postal / PIN Code
  const stateWithPin = [place.region, place.postalCode].filter(Boolean).join(" - ");
  if (stateWithPin) {
    parts.push(stateWithPin);
  } else if (place.region) {
    parts.push(place.region);
  }

  // 7. Country
  if (place.country && !parts.includes(place.country)) {
    parts.push(place.country);
  }

  return parts.filter(Boolean).join(", ") || "Current Location";
}

  const fetchAddress = async (lat, lng) => {
    try {
      const dynAddr = await getDynamicReverseAddress(lat, lng);
      setAddress(dynAddr || "Campus Location");
    } catch (error) {
      console.log("Geocoding error:", error);
      setAddress("Unable to fetch address");
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert("Location Permission", "Please allow location permission.");
        setLocationLoading(false);
        setAddress("Permission Denied");
        return;
      }

      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const lat = result.coords.latitude;
      const lng = result.coords.longitude;
      setLatitude(lat);
      setLongitude(lng);

      await fetchAddress(lat, lng);
      setLocationLoading(false);

      // Animate map to current location
      mapRef.current?.animateToRegion(
        {
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500
      );
    } catch (error) {
      console.log("Location error:", error);
      setLocationLoading(false);
      setAddress("Location Error");
      Alert.alert("Location Error", "Unable to get your current location.");
    }
  };

  // ============================================================
  // RECENTER ON CURRENT LOCATION
  // ============================================================
  const goToCurrentLocation = async () => {
    try {
      setAddress("Locating...");
      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const lat = result.coords.latitude;
      const lng = result.coords.longitude;
      setLatitude(lat);
      setLongitude(lng);

      await fetchAddress(lat, lng);
      mapRef.current?.animateToRegion(
        {
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500
      );
    } catch (error) {
      console.log("Location error:", error);
      setAddress("Location Error");
      Alert.alert("Location Error", "Unable to get your current location.");
    }
  };

  // ============================================================
  // LOADING SCREEN
  // ============================================================
  if (loading || locationLoading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingTitle}>Getting your location</Text>
        <Text style={styles.loadingText}>Please wait...</Text>
      </SafeAreaView>
    );
  }

  // ============================================================
  // MAIN MAP SCREEN
  // ============================================================
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        {/* ======================================================
            HEADER
        ====================================================== */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.push("/")}
          >
            <Ionicons name="arrow-back" size={26} color="#101828" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Campus Map</Text>

          <View style={styles.countBox}>
            <Text style={styles.countText}>{reports.length}</Text>
          </View>
        </View>

        {/* ======================================================
            MAP VIEW
        ====================================================== */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={{
              latitude: latitude,
              longitude: longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            showsUserLocation={true}
            showsMyLocationButton={false}
          />

          {/* ====================================================
              RECENTER LOCATION BUTTON
          ==================================================== */}
          <TouchableOpacity
            style={styles.locationButton}
            onPress={goToCurrentLocation}
          >
            <Ionicons name="locate" size={28} color="#4F46E5" />
          </TouchableOpacity>

          {/* ====================================================
              BOTTOM ADDRESS CARD
          ==================================================== */}
          <View style={styles.bottomCard}>
            <View style={styles.iconBox}>
              <Ionicons name="location" size={25} color="#4F46E5" />
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.cardTitle}>Your Full Current Address</Text>
              <Text style={styles.cardText}>
                {address}
              </Text>
            </View>
          </View>
        </View>
        <BottomNavBar activeTab="map" />
      </View>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
  },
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
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  countText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#4F46E5",
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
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
  bottomCard: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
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
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  infoBox: {
    flex: 1,
    marginLeft: 13,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#101828",
  },
  cardText: {
    marginTop: 4,
    fontSize: 12,
    color: "#667085",
    lineHeight: 18,
    fontWeight: "500",
  },
});
