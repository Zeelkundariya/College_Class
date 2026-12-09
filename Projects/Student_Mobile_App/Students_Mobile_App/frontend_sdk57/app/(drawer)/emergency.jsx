import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Animated,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import BottomNavBar from "../../components/navigation/BottomNavBar";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { CameraView } from "expo-camera";
import { useAudioPlayer, setAudioModeAsync } from "expo-audio";
import MapView, { Marker, Polyline } from "react-native-maps";
import { emergencyApi } from "../../constants/api";
import { useAuth } from "../../context/AuthContext";
import {
  getWalkHistory,
  saveWalkSession,
  clearWalkHistory,
  formatDuration,
  formatSessionDate,
} from "../../utils/walkHistory";
import { getDynamicReverseAddress } from "../../utils/reverseGeocode";


// ============================================================
// HELPER: Calculate Distance between two GPS points in meters
// ============================================================
function calculateMeters(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371e3; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Format meters to m or km
function formatDistance(meters) {
  if (!meters || meters < 10) return "0 m";
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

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

// ============================================================
// EMERGENCY & SOS PANIC SCREEN
// Features:
// 1. One-Tap SOS Panic Button with Flashlight & Siren
// 2. "Walk With Me" Live Companion Tracking with Embedded Map & Stats
// ============================================================
export default function EmergencyScreen() {
  const { user } = useAuth();
  const params = useLocalSearchParams();

  // Campus contacts state
  const [campusContacts, setCampusContacts] = useState([
    { id: 4, name: "Campus Security", department: "Main Security Control", phone: "9999999999", icon: "🛡️" },
    { id: 5, name: "Campus Medical", department: "Campus Health Centre", phone: "9999999998", icon: "🏥" },
    { id: 6, name: "Student Helpline", department: "Student Assistance", phone: "9999999997", icon: "📞" },
  ]);

  useEffect(() => {
    if (params?.tab) {
      setActiveTab(params.tab);
    }
  }, [params?.tab]);

  useEffect(() => {
    loadCampusContacts();
  }, []);

  const loadCampusContacts = async () => {
    try {
      const res = await emergencyApi.getContacts();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setCampusContacts(res.data.map((c, i) => ({
          id: c._id || c.id || (i + 10),
          name: c.name,
          department: c.department || "Campus Office",
          phone: c.phone,
          icon: c.icon || "🛡️"
        })));
      }
    } catch (e) {
      console.log("Error loading campus contacts:", e);
    }
  };

  const callContact = (name, phone) => {
    Alert.alert("Make a Call", "Do you want to call " + name + " (" + phone + ")?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Call",
        onPress: async () => {
          const url = "tel:" + phone;
          const can = await Linking.canOpenURL(url);
          if (can) {
            await Linking.openURL(url);
          } else {
            Alert.alert("Error", "Calling not supported on this device for " + phone);
          }
        },
      },
    ]);
  };

  // Active Screen Mode: "sos" or "walk"
  const [activeTab, setActiveTab] = useState("sos");

  // ============================================================
  // SOS STATE
  // ============================================================
  const [sosActive, setSosActive] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(3);
  const [torchOn, setTorchOn] = useState(false);
  const [gpsLocation, setGpsLocation] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const sosTimerRef = useRef(null);
  const sirenPlayer = useAudioPlayer(require("../../assets/sounds/siren.wav"));

  // ============================================================
  // "WALK WITH ME" COMPANION STATE
  // ============================================================
  const [isWalking, setIsWalking] = useState(false);
  const [walkSecondsLeft, setWalkSecondsLeft] = useState(15 * 60); // 15 minutes
  const [walkAddress, setWalkAddress] = useState("Acquiring GPS location...");
  const [walkHistory, setWalkHistory] = useState([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const walkStartTimeRef = useRef(null);
  const walkStartAddrRef = useRef("");

  const [walkCoords, setWalkCoords] = useState(null);
  const [startCoords, setStartCoords] = useState(null);
  const [distanceWalked, setDistanceWalked] = useState(0);
  const [walkRoute, setWalkRoute] = useState([]);

  const walkIntervalRef = useRef(null);
  const walkWatchSubRef = useRef(null);
  const startCoordsRef = useRef(null);
  const walkMapRef = useRef(null);

  // ============================================================
  // PULSE ANIMATION FOR SOS BUTTON
  // ============================================================
  useEffect(() => {
    if (sosActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.25,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [sosActive]);

  // Clean up timers, GPS watcher, and audio on unmount
  useEffect(() => {
    return () => {
      if (sosTimerRef.current) clearInterval(sosTimerRef.current);
      if (walkIntervalRef.current) clearInterval(walkIntervalRef.current);
      if (walkWatchSubRef.current) walkWatchSubRef.current.remove();
      if (sirenPlayer) {
        try {
          sirenPlayer.pause();
        } catch (e) {}
      }
    };
  }, [sirenPlayer]);


  // Load Walk History on mount
  useEffect(() => {
    async function loadHistory() {
      const hist = await getWalkHistory();
      setWalkHistory(hist);
    }
    loadHistory();
  }, []);

  // Load current location for map when switching to Walk tab
  useEffect(() => {
    if (activeTab === "walk" && !walkCoords) {
      (async () => {
        try {
          const permission = await Location.requestForegroundPermissionsAsync();
          if (permission.granted) {
            const loc = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });
            const coords = {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            };
            setWalkCoords(coords);
            updateWalkAddress(coords.latitude, coords.longitude);
          }
        } catch (e) {
          console.log("Initial walk GPS fetch error:", e);
        }
      })();
    }
  }, [activeTab]);

  // ============================================================
  // SIREN SOUND CONTROLS (expo-audio - Expo SDK 57)
  // ============================================================
  const playSirenSound = async () => {
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
      });

      if (sirenPlayer) {
        sirenPlayer.loop = true;
        sirenPlayer.volume = 1.0;
        sirenPlayer.play();
      }
    } catch (err) {
      console.log("Error starting siren sound:", err);
    }
  };

  const stopSirenSound = () => {
    try {
      if (sirenPlayer) {
        sirenPlayer.pause();
        sirenPlayer.seekTo(0);
      }
    } catch (err) {
      console.log("Error stopping siren sound:", err);
    }
  };

  // ============================================================
  // 1. START SOS PANIC
  // ============================================================
  const triggerSos = async () => {
    // 0. Play loud Siren alarm sound
    playSirenSound();

    // 1. Physical Haptic feedback
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (e) {
      console.log("Haptics error:", e);
    }

    // 2. Turn on Torch flashlight
    setTorchOn(true);
    setSosActive(true);
    setSosCountdown(3);

    // 3. Start 3-second countdown before final alert dispatch
    let seconds = 3;
    sosTimerRef.current = setInterval(async () => {
      seconds -= 1;
      setSosCountdown(seconds);

      // Pulse haptic on each tick
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } catch (e) {}

      if (seconds <= 0) {
        clearInterval(sosTimerRef.current);
        await dispatchEmergencyAlert();
      }
    }, 1000);
  };

  // ============================================================
  // 2. DISPATCH EMERGENCY ALERT WITH LIVE GPS
  // ============================================================
  const dispatchEmergencyAlert = async () => {
    let currentAddress = "Campus Security Zone";
    let coords = { latitude: 0, longitude: 0 };

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.granted) {
        const result = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        coords = {
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
        };
        setGpsLocation(coords);

        const rev = await Location.reverseGeocodeAsync(coords);
        if (rev && rev.length > 0) {
          currentAddress = await getDynamicReverseAddress(coords.latitude, coords.longitude);
        }
      }
    } catch (e) {
      console.log("GPS fetch error during SOS:", e);
    }

    // Send SOS to backend
    try {
      await emergencyApi.sendSos({
        latitude: coords.latitude,
        longitude: coords.longitude,
        address: currentAddress,
        studentName: user?.name || "Student",
      });
    } catch (apiError) {
      console.log("SOS backend dispatch error:", apiError);
    }

    Alert.alert(
      "🚨 SOS ALERT BROADCASTED",
      `Emergency distress signal sent to Campus Security!\n\nYour Location: ${currentAddress}\n\nSecurity is responding. Calling Campus Security now.`,
      [
        {
          text: "Call Campus Security Now",
          onPress: () => callNumber("9999999999"),
        },
        {
          text: "I am Safe Now",
          style: "cancel",
          onPress: cancelSos,
        },
      ]
    );
  };

  // ============================================================
  // 3. CANCEL SOS
  // ============================================================
  const cancelSos = () => {
    if (sosTimerRef.current) clearInterval(sosTimerRef.current);
    stopSirenSound();
    setSosActive(false);
    setTorchOn(false);
    setSosCountdown(3);
    Alert.alert("SOS Cancelled", "Emergency alarm and flashlight turned off.");
  };

  // ============================================================
  // 4. "WALK WITH ME" - START WALKING SESSION
  // ============================================================
  const startWalkWithMe = async () => {
    // 1. Check GPS permission
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Location Required",
        "Please enable location to use Walk With Me companion tracking."
      );
      return;
    }

    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {}

    // Get immediate high accuracy location
    let current = { latitude: 19.1334, longitude: 72.9133 };
    try {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      current = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
    } catch (e) {
      console.log("Location fetch error on start walk:", e);
    }

    setStartCoords(current);
    startCoordsRef.current = current;
    setWalkCoords(current);
    setWalkRoute([current]);
    setDistanceWalked(0);
    setIsWalking(true);
    setWalkSecondsLeft(15 * 60);
    walkStartTimeRef.current = Date.now();
    walkStartAddrRef.current = walkAddress;
    updateWalkAddress(current.latitude, current.longitude);

    // Center map
    walkMapRef.current?.animateToRegion(
      {
        latitude: current.latitude,
        longitude: current.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      },
      500
    );

    // 15-Minute Countdown timer tick
    if (walkIntervalRef.current) clearInterval(walkIntervalRef.current);
    walkIntervalRef.current = setInterval(() => {
      setWalkSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(walkIntervalRef.current);
          handleWalkTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // High-accuracy live GPS subscription
    try {
      if (walkWatchSubRef.current) {
        walkWatchSubRef.current.remove();
      }
      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 4, // Update every 4 meters
          timeInterval: 3000,  // Or every 3 seconds
        },
        (loc) => {
          const newPos = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          };
          setWalkCoords(newPos);
          setWalkRoute((prev) => [...prev, newPos]);

          // Smoothly animate map to new position
          walkMapRef.current?.animateToRegion(
            {
              latitude: newPos.latitude,
              longitude: newPos.longitude,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            },
            400
          );

          // Update distance walked
          if (startCoordsRef.current) {
            const dist = calculateMeters(
              startCoordsRef.current.latitude,
              startCoordsRef.current.longitude,
              newPos.latitude,
              newPos.longitude
            );
            setDistanceWalked(dist);
          }

          // Update address
          updateWalkAddress(newPos.latitude, newPos.longitude);
        }
      );
      walkWatchSubRef.current = sub;
    } catch (err) {
      console.log("Error in watchPositionAsync:", err);
    }

    Alert.alert(
      "Walk With Me Started 🚶‍♂️",
      "Live GPS map tracking is active. Your route, distance, and time are being monitored."
    );
  };

  // Helper to update reverse geocoded address (dynamic POI + campus lookup)
  const updateWalkAddress = async (lat, lng) => {
    try {
      const dynAddr = await getDynamicReverseAddress(lat, lng);
      if (dynAddr) {
        setWalkAddress(dynAddr);
      }
    } catch (e) {
      console.log("Walk address dynamic geocoding error:", e);
    }
  };

  // Walk Timeout Handler
  const handleWalkTimeout = () => {
    if (walkWatchSubRef.current) {
      walkWatchSubRef.current.remove();
      walkWatchSubRef.current = null;
    }
    setIsWalking(false);
    Alert.alert(
      "Walk Session Expired",
      "Your 15-minute walk session has ended. Are you safe?",
      [
        { text: "I'm Safe", style: "cancel" },
        { text: "Trigger SOS", style: "destructive", onPress: triggerSos },
      ]
    );
  };

  // Stop Walk (Reached Safely)
  const reachedSafely = async () => {
    if (walkIntervalRef.current) clearInterval(walkIntervalRef.current);
    if (walkWatchSubRef.current) {
      walkWatchSubRef.current.remove();
      walkWatchSubRef.current = null;
    }
    setIsWalking(false);
    setWalkSecondsLeft(15 * 60);

    const durationSecs = walkStartTimeRef.current
      ? Math.max(1, Math.round((Date.now() - walkStartTimeRef.current) / 1000))
      : 0;

    const sessionData = {
      timestamp: new Date().toISOString(),
      formattedDate: formatSessionDate(new Date()),
      distanceMeters: distanceWalked,
      distanceFormatted: formatDistance(distanceWalked),
      durationSeconds: durationSecs,
      durationFormatted: formatDuration(durationSecs),
      startAddress: walkStartAddrRef.current || walkAddress,
      endAddress: walkAddress,
      status: "Reached Safely",
    };

    const updated = await saveWalkSession(sessionData);
    setWalkHistory(updated);

    Alert.alert(
      "Safe Arrival Confirmed! 🎉",
      `You walked ${formatDistance(distanceWalked)} in ${formatDuration(durationSecs)} safely. Saved to Walk History.`
    );
  };

  // Clear Walk History handler
  const handleClearHistory = () => {
    Alert.alert(
      "Clear Walk History",
      "Are you sure you want to delete all past walk records?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await clearWalkHistory();
            setWalkHistory([]);
          },
        },
      ]
    );
  };

  // Share Live Walk Location link
  const shareWalkLocation = () => {
    if (!walkCoords) return;
    const mapUrl = `https://maps.google.com/?q=${walkCoords.latitude},${walkCoords.longitude}`;
    const message = `I am walking on campus. Track my live location: ${mapUrl}`;
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(message)}`).catch(() => {
      Linking.openURL(`sms:?body=${encodeURIComponent(message)}`).catch(() => {
        Alert.alert("Live Walk Coordinates", `${walkAddress}\n\n${mapUrl}`);
      });
    });
  };

  // Recenter map on user
  const recenterWalkMap = () => {
    if (walkCoords && walkMapRef.current) {
      walkMapRef.current.animateToRegion(
        {
          latitude: walkCoords.latitude,
          longitude: walkCoords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        },
        400
      );
    }
  };

  // Format MM:SS
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // ============================================================
  // QUICK CALL HELPER
  // ============================================================
  const callNumber = async (phone) => {
    const url = `tel:${phone}`;
    const can = await Linking.canOpenURL(url);
    if (can) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Error", `Cannot open phone dialer for ${phone}`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Hidden camera instance for torch light control */}
      <CameraView enableTorch={torchOn} style={styles.hiddenCamera} />

      <View style={styles.container}>
        {/* ======================================================
            HEADER
        ====================================================== */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => router.push("/")}
          >
            <Ionicons name="arrow-back" size={26} color="#101828" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Emergency & Safety</Text>

          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setActiveTab("contacts")}
          >
            <Ionicons name="call-outline" size={24} color="#E11D48" />
          </TouchableOpacity>
        </View>

        {/* ======================================================
            NAVIGATION TABS (SOS vs Walk With Me)
        ====================================================== */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "sos" && styles.activeTabSos]}
            onPress={() => setActiveTab("sos")}
            activeOpacity={0.8}
          >
            <Ionicons
              name="alert-circle"
              size={16}
              color={activeTab === "sos" ? "#FFFFFF" : "#E11D48"}
            />
            <Text
              style={[
                styles.tabText,
                activeTab === "sos" && styles.activeTabText,
              ]}
              numberOfLines={1}
            >
              Panic SOS
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "walk" && styles.activeTabWalk]}
            onPress={() => setActiveTab("walk")}
            activeOpacity={0.8}
          >
            <Ionicons
              name="footsteps"
              size={16}
              color={activeTab === "walk" ? "#FFFFFF" : "#4F46E5"}
            />
            <Text
              style={[
                styles.tabText,
                activeTab === "walk" && styles.activeTabText,
              ]}
              numberOfLines={1}
            >
              Walk Safe
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "contacts" && styles.activeTabContacts]}
            onPress={() => setActiveTab("contacts")}
            activeOpacity={0.8}
          >
            <Ionicons
              name="call"
              size={16}
              color={activeTab === "contacts" ? "#FFFFFF" : "#10B981"}
            />
            <Text
              style={[
                styles.tabText,
                activeTab === "contacts" && styles.activeTabText,
              ]}
              numberOfLines={1}
            >
              Helplines
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* ====================================================
              MODE 1: ONE-TAP SOS PANIC
          ==================================================== */}
          {activeTab === "sos" && (
            <View style={styles.sosContainer}>
              <Text style={styles.sosHeading}>Instant Distress Signal</Text>
              <Text style={styles.sosSubheading}>
                Hold or tap below in an emergency. Sends your live GPS to Campus
                Security and turns on your camera strobe light.
              </Text>

              {/* Big Red Pulsing SOS Button */}
              <View style={styles.sosButtonWrapper}>
                {sosActive && <Animated.View style={styles.pulseCircle} />}

                <TouchableOpacity
                  style={[
                    styles.sosButton,
                    sosActive && styles.sosButtonActive,
                  ]}
                  onPress={sosActive ? cancelSos : triggerSos}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name={sosActive ? "close" : "warning"}
                    size={48}
                    color="#FFFFFF"
                  />
                  <Text style={styles.sosButtonText}>
                    {sosActive ? `${sosCountdown}s` : "SOS"}
                  </Text>
                  <Text style={styles.sosButtonSubtext}>
                    {sosActive ? "CANCEL" : "TAP IN DANGER"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Flashlight Indicator */}
              <View style={styles.torchIndicator}>
                <Ionicons
                  name={torchOn ? "flashlight" : "flashlight-outline"}
                  size={20}
                  color={torchOn ? "#EAB308" : "#667085"}
                />
                <Text style={styles.torchText}>
                  Torch Flashlight: {torchOn ? "STROBE ACTIVE" : "OFF"}
                </Text>
              </View>

              {/* Quick Dial Campus Authorities */}
              <Text style={styles.quickDialTitle}>Emergency Hotlines</Text>
              <View style={styles.dialRow}>
                <TouchableOpacity
                  style={[styles.dialCard, { backgroundColor: "#FFF1F2" }]}
                  onPress={() => callNumber("112")}
                >
                  <Text style={styles.dialEmoji}>🚨</Text>
                  <Text style={styles.dialName}>Police</Text>
                  <Text style={styles.dialPhone}>112</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.dialCard, { backgroundColor: "#EEF2FF" }]}
                  onPress={() => callNumber("9999999999")}
                >
                  <Text style={styles.dialEmoji}>🛡️</Text>
                  <Text style={styles.dialName}>Campus Security</Text>
                  <Text style={styles.dialPhone}>9999999999</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.dialCard, { backgroundColor: "#ECFDF5" }]}
                  onPress={() => callNumber("108")}
                >
                  <Text style={styles.dialEmoji}>🚑</Text>
                  <Text style={styles.dialName}>Ambulance</Text>
                  <Text style={styles.dialPhone}>108</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ====================================================
              MODE 2: "WALK WITH ME" COMPANION TRACKING
          ==================================================== */}
          {activeTab === "walk" && (
            <View style={styles.walkContainer}>
              <View style={styles.walkHeaderRow}>
                <View>
                  <Text style={styles.walkHeading}>"Walk With Me" Live</Text>
                  <Text style={styles.walkSubheading}>
                    Live GPS companion map tracks your steps across campus.
                  </Text>
                </View>
                <View
                  style={[
                    styles.walkStatusBadge,
                    {
                      backgroundColor: isWalking ? "#DCFCE7" : "#F1F5F9",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.walkStatusBadgeText,
                      { color: isWalking ? "#059669" : "#64748B" },
                    ]}
                  >
                    {isWalking ? "🟢 TRACKING ACTIVE" : "STANDBY"}
                  </Text>
                </View>
              </View>

              {/* 1. LIVE EMBEDDED MAP */}
              <View style={styles.walkMapCard}>
                {walkCoords ? (
                  <MapView
                    ref={walkMapRef}
                    style={styles.walkMiniMap}
                    initialRegion={{
                      latitude: walkCoords.latitude,
                      longitude: walkCoords.longitude,
                      latitudeDelta: 0.005,
                      longitudeDelta: 0.005,
                    }}
                    showsUserLocation={true}
                    showsMyLocationButton={false}
                  >
                    {/* Start Marker */}
                    {startCoords && isWalking && (
                      <Marker
                        coordinate={startCoords}
                        title="Start Point"
                        description="Where walk companion started"
                        pinColor="green"
                      />
                    )}

                    {/* Live Breadcrumb Route Polyline */}
                    {walkRoute.length > 1 && (
                      <Polyline
                        coordinates={walkRoute}
                        strokeColor="#4F46E5"
                        strokeWidth={5}
                      />
                    )}
                  </MapView>
                ) : (
                  <View style={styles.mapLoadingPlaceholder}>
                    <Ionicons name="map" size={32} color="#94A3B8" />
                    <Text style={styles.mapLoadingText}>
                      Acquiring your GPS location...
                    </Text>
                  </View>
                )}

                {/* Recenter Button on Map */}
                <TouchableOpacity
                  style={styles.mapRecenterBtn}
                  onPress={recenterWalkMap}
                  activeOpacity={0.8}
                >
                  <Ionicons name="locate" size={20} color="#4F46E5" />
                </TouchableOpacity>
              </View>

              {/* 1.5 WALK HISTORY SHORTCUT ROW */}
              <View style={styles.walkHistoryTriggerRow}>
                <View style={styles.walkSessionTag}>
                  <View
                    style={[
                      styles.sessionStatusDot,
                      { backgroundColor: isWalking ? "#10B981" : "#94A3B8" },
                    ]}
                  />
                  <Text style={styles.sessionStatusText}>
                    {isWalking ? "Live Walk Monitored" : "Companion Ready"}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.walkHistoryBtn}
                  onPress={() => setShowHistoryModal(true)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="time" size={15} color="#4F46E5" />
                  <Text style={styles.walkHistoryBtnText}>
                    📜 Walk History ({walkHistory.length})
                  </Text>
                </TouchableOpacity>
              </View>

              {/* 2. LIVE WALK STATS (COUNTERS ROW) */}
              <View style={styles.statsRow}>
                {/* Timer Counter */}
                <View style={styles.statBox}>
                  <Ionicons name="time-outline" size={20} color="#4F46E5" />
                  <Text style={styles.statValue}>
                    {formatTimer(walkSecondsLeft)}
                  </Text>
                  <Text style={styles.statLabel}>Time Remaining</Text>
                </View>

                {/* Distance Counter */}
                <View style={styles.statBox}>
                  <Ionicons name="footsteps-outline" size={20} color="#10B981" />
                  <Text style={styles.statValue}>
                    {formatDistance(distanceWalked)}
                  </Text>
                  <Text style={styles.statLabel}>Distance Walked</Text>
                </View>

                {/* Route Points Counter */}
                <View style={styles.statBox}>
                  <Ionicons name="navigate-outline" size={20} color="#D97706" />
                  <Text style={styles.statValue}>
                    {isWalking ? "Active" : "Ready"}
                  </Text>
                  <Text style={styles.statLabel}>GPS Status</Text>
                </View>
              </View>

              {/* 3. CURRENT LANDMARK / STREET ADDRESS CARD */}
              <View style={styles.locationBox}>
                <View style={styles.locationIconWrap}>
                  <Ionicons name="location" size={22} color="#10B981" />
                </View>
                <View style={styles.locationContent}>
                  <Text style={styles.locationLabel}>
                    Current Full Address:
                  </Text>
                  <Text style={styles.locationText}>
                    {walkAddress}
                  </Text>
                </View>
              </View>

              {/* 4. WALK ACTION BUTTONS */}
              {!isWalking ? (
                <TouchableOpacity
                  style={styles.startWalkButton}
                  onPress={startWalkWithMe}
                  activeOpacity={0.85}
                >
                  <Ionicons name="footsteps" size={22} color="#FFFFFF" />
                  <Text style={styles.startWalkText}>
                    Start "Walk With Me"
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.walkActiveActions}>
                  <TouchableOpacity
                    style={styles.safeArrivalButton}
                    onPress={reachedSafely}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color="#FFFFFF"
                    />
                    <Text style={styles.safeArrivalText}>
                      ✓ I Have Reached Safely
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.activeSecondaryRow}>
                    <TouchableOpacity
                      style={styles.walkSosButton}
                      onPress={triggerSos}
                      activeOpacity={0.85}
                    >
                      <Ionicons
                        name="alert-circle"
                        size={18}
                        color="#E11D48"
                      />
                      <Text style={styles.walkSosText}>Trigger SOS</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.shareWalkButton}
                      onPress={shareWalkLocation}
                      activeOpacity={0.85}
                    >
                      <Ionicons
                        name="share-social-outline"
                        size={18}
                        color="#4F46E5"
                      />
                      <Text style={styles.shareWalkText}>Share Live GPS</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Safety Advice Box */}
              <View style={styles.adviceBox}>
                <Ionicons
                  name="shield-checkmark"
                  size={22}
                  color="#4F46E5"
                />
                <Text style={styles.adviceText}>
                  Keep your phone in your hand. If you do not tap "Reached
                  Safely" within 15 minutes, you will receive an emergency
                  confirmation prompt.
                </Text>
              </View>
            </View>
          )}


          {/* ====================================================
              MODE 3: HELPLINES & EMERGENCY CONTACTS
          ==================================================== */}
          {activeTab === "contacts" && (
            <View style={styles.contactsContainer}>
              {/* Warning box */}
              <View style={styles.contactWarningBox}>
                <View style={styles.warningBadge}>
                  <Ionicons name="alert" size={18} color="#FFFFFF" />
                </View>
                <View style={styles.warningContentWrap}>
                  <Text style={styles.warningTitle}>Immediate Emergency Help</Text>
                  <Text style={styles.warningDesc}>
                    For life-threatening situations, dial national emergency hotlines. For campus incidents, call Campus Security.
                  </Text>
                </View>
              </View>

              {/* National Services */}
              <Text style={styles.contactsHeading}>National Emergency Services</Text>
              <View style={styles.nationalGrid}>
                {[
                  { id: 1, name: "Police", phone: "112", icon: "🚔", bg: "#EEF2FF", border: "#C7D2FE" },
                  { id: 2, name: "Ambulance", phone: "108", icon: "🚑", bg: "#FFF1F2", border: "#FECDD3" },
                  { id: 3, name: "Fire Dept", phone: "101", icon: "🚒", bg: "#FFFBEB", border: "#FDE68A" },
                ].map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.nationalCard, { backgroundColor: item.bg, borderColor: item.border }]}
                    onPress={() => callContact(item.name, item.phone)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.nationalEmoji}>{item.icon}</Text>
                    <Text style={styles.nationalName}>{item.name}</Text>
                    <Text style={styles.nationalPhone}>{item.phone}</Text>
                    <View style={styles.callBadge}>
                      <Ionicons name="call" size={11} color="#FFFFFF" />
                      <Text style={styles.callBadgeText}>Call</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Campus Contacts */}
              <Text style={styles.contactsHeading}>Campus Emergency Services</Text>
              <Text style={styles.contactsSub}>Direct support on university grounds (24/7)</Text>

              <View style={styles.campusList}>
                {campusContacts.map((c) => (
                  <View key={c.id} style={styles.campusCard}>
                    <View style={styles.campusLeft}>
                      <View style={styles.campusEmojiWrap}>
                        <Text style={{ fontSize: 24 }}>{c.icon}</Text>
                      </View>
                      <View style={styles.campusInfo}>
                        <Text style={styles.campusName}>{c.name}</Text>
                        <Text style={styles.campusDept}>{c.department}</Text>
                        <Text style={styles.campusPhone}>{c.phone}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={styles.dialButtonGreen}
                      onPress={() => callContact(c.name, c.phone)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="call" size={16} color="#FFFFFF" />
                      <Text style={styles.dialButtonText}>Call</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>
        <BottomNavBar activeTab="safety" />
      </View>

        {/* =====================================================
            WALK SAFETY HISTORY MODAL SHEET
        ===================================================== */}
        <Modal
          visible={showHistoryModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowHistoryModal(false)}
        >
          <View style={styles.historyModalOverlay}>
            <View style={styles.historyModalSheet}>
              {/* Header */}
              <View style={styles.historyModalHeader}>
                <View style={styles.historyModalHeaderLeft}>
                  <View style={styles.historyModalIconWrap}>
                    <Ionicons name="footsteps" size={18} color="#4F46E5" />
                  </View>
                  <View>
                    <Text style={styles.historyModalTitle}>Walk Safety History</Text>
                    <Text style={styles.historyModalSub}>
                      {walkHistory.length} {walkHistory.length === 1 ? "journey" : "journeys"} recorded
                    </Text>
                  </View>
                </View>

                <View style={styles.historyModalHeaderRight}>
                  {walkHistory.length > 0 && (
                    <TouchableOpacity
                      onPress={handleClearHistory}
                      style={styles.historyClearBtn}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.historyClearText}>Clear</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => setShowHistoryModal(false)}
                    style={styles.historyCloseBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* History List */}
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.historyScrollList}
              >
                {walkHistory.length === 0 ? (
                  <View style={styles.historyEmptyWrap}>
                    <Ionicons name="walk-outline" size={44} color="#CBD5E1" />
                    <Text style={styles.historyEmptyTitle}>No Past Walks</Text>
                    <Text style={styles.historyEmptyText}>
                      Your completed safety journeys will appear here with distance, duration, and route endpoints.
                    </Text>
                  </View>
                ) : (
                  walkHistory.map((item) => {
                    const isSafe = item.status === "Reached Safely";
                    const isSos = item.status === "SOS Triggered";

                    return (
                      <View key={item.id} style={styles.historyCard}>
                        {/* Top Row: Date & Status */}
                        <View style={styles.historyCardTop}>
                          <Text style={styles.historyCardDate}>
                            {item.formattedDate}
                          </Text>
                          <View
                            style={[
                              styles.historyStatusPill,
                              {
                                backgroundColor: isSafe
                                  ? "#ECFDF5"
                                  : isSos
                                  ? "#FFF1F2"
                                  : "#FFFBEB",
                              },
                            ]}
                          >
                            <Ionicons
                              name={
                                isSafe
                                  ? "checkmark-circle"
                                  : isSos
                                  ? "alert-circle"
                                  : "time"
                              }
                              size={12}
                              color={
                                isSafe
                                  ? "#059669"
                                  : isSos
                                  ? "#E11D48"
                                  : "#D97706"
                              }
                            />
                            <Text
                              style={[
                                styles.historyStatusText,
                                {
                                  color: isSafe
                                    ? "#059669"
                                    : isSos
                                    ? "#E11D48"
                                    : "#D97706",
                                },
                              ]}
                            >
                              {item.status}
                            </Text>
                          </View>
                        </View>

                        {/* Middle: Metrics Row */}
                        <View style={styles.historyMetricsRow}>
                          <View style={styles.historyMetricItem}>
                            <Ionicons name="footsteps-outline" size={15} color="#4F46E5" />
                            <Text style={styles.historyMetricValue}>
                              {item.distanceFormatted || "0 m"}
                            </Text>
                          </View>
                          <View style={styles.historyMetricDivider} />
                          <View style={styles.historyMetricItem}>
                            <Ionicons name="time-outline" size={15} color="#10B981" />
                            <Text style={styles.historyMetricValue}>
                              {item.durationFormatted || "0s"}
                            </Text>
                          </View>
                        </View>

                        {/* Route: Start & End Addresses */}
                        <View style={styles.historyRouteBox}>
                          <View style={styles.historyRouteRow}>
                            <View style={[styles.routeDot, { backgroundColor: "#10B981" }]} />
                            <Text style={styles.historyRouteText} numberOfLines={2}>
                              <Text style={styles.historyRouteLabel}>Start: </Text>
                              {item.startAddress}
                            </Text>
                          </View>
                          <View style={styles.historyRouteRow}>
                            <View style={[styles.routeDot, { backgroundColor: "#4F46E5" }]} />
                            <Text style={styles.historyRouteText} numberOfLines={2}>
                              <Text style={styles.historyRouteLabel}>End: </Text>
                              {item.endAddress}
                            </Text>
                          </View>
                        </View>
                      </View>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>

    </SafeAreaView>
  );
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
  hiddenCamera: {
    width: 1,
    height: 1,
    opacity: 0,
    position: "absolute",
  },
  header: {
    height: 70,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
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
  // Tabs
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    padding: 4,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    gap: 5,
    paddingHorizontal: 4,
  },
  activeTabSos: {
    backgroundColor: "#E11D48",
  },
  activeTabWalk: {
    backgroundColor: "#4F46E5",
  },
  activeTabContacts: {
    backgroundColor: "#10B981",
  },
  tabText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475467",
  },
  activeTabText: {
    color: "#FFFFFF",
  },
  content: {
    padding: 18,
  },

  // SOS Section
  sosContainer: {
    alignItems: "center",
    paddingTop: 10,
  },
  sosHeading: {
    fontSize: 24,
    fontWeight: "800",
    color: "#101828",
    textAlign: "center",
  },
  sosSubheading: {
    fontSize: 14,
    lineHeight: 21,
    color: "#667085",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  sosButtonWrapper: {
    position: "relative",
    width: 200,
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  pulseCircle: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(225, 29, 72, 0.25)",
  },
  sosButton: {
    width: 165,
    height: 165,
    borderRadius: 85,
    backgroundColor: "#E11D48",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#E11D48",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    borderWidth: 5,
    borderColor: "#FCA5A5",
  },
  sosButtonActive: {
    backgroundColor: "#991B1B",
    borderColor: "#FFFFFF",
  },
  sosButtonText: {
    fontSize: 28,
    fontWeight: "900",
    color: "#FFFFFF",
    marginTop: 4,
    letterSpacing: 1,
  },
  sosButtonSubtext: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFE4E6",
    marginTop: 2,
  },
  torchIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 24,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  torchText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#344054",
  },
  quickDialTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#101828",
    alignSelf: "flex-start",
    marginTop: 30,
    marginBottom: 12,
  },
  dialRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  dialCard: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  dialEmoji: {
    fontSize: 26,
    marginBottom: 4,
  },
  dialName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#101828",
    textAlign: "center",
  },
  dialPhone: {
    fontSize: 11,
    color: "#667085",
    marginTop: 2,
    fontWeight: "600",
  },

  // Walk Section
  walkContainer: {
    paddingTop: 6,
  },
  walkHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  walkHeading: {
    fontSize: 21,
    fontWeight: "800",
    color: "#101828",
  },
  walkSubheading: {
    fontSize: 12,
    color: "#667085",
    marginTop: 3,
    maxWidth: 240,
  },
  walkStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  walkStatusBadgeText: {
    fontSize: 10,
    fontWeight: "800",
  },

  // 1. Live Embedded Map
  walkMapCard: {
    height: 250,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#E2E8F0",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginBottom: 14,
    position: "relative",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
  },
  walkMiniMap: {
    width: "100%",
    height: "100%",
  },
  mapLoadingPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  mapLoadingText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },
  mapRecenterBtn: {
    position: "absolute",
    right: 12,
    top: 12,
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },

  // 2. Stats Row
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "800",
    color: "#101828",
    marginTop: 4,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    marginTop: 2,
    textAlign: "center",
  },

  // 3. Location Box
  locationBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    gap: 12,
  },
  locationIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  locationContent: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
    letterSpacing: 0.2,
  },
  locationText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#047857",
    marginTop: 3,
    lineHeight: 18,
  },

  // 4. Action Buttons
  startWalkButton: {
    height: 52,
    backgroundColor: "#4F46E5",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    elevation: 4,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  startWalkText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  walkActiveActions: {
    width: "100%",
    gap: 10,
  },
  safeArrivalButton: {
    height: 52,
    backgroundColor: "#10B981",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    elevation: 4,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  safeArrivalText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  activeSecondaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  walkSosButton: {
    flex: 1,
    height: 46,
    backgroundColor: "#FFE4E6",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#FECDD3",
  },
  walkSosText: {
    color: "#E11D48",
    fontSize: 13,
    fontWeight: "800",
  },
  shareWalkButton: {
    flex: 1,
    height: 46,
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  shareWalkText: {
    color: "#4F46E5",
    fontSize: 13,
    fontWeight: "800",
  },

  adviceBox: {
    flexDirection: "row",
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    padding: 14,
    borderRadius: 14,
    marginTop: 16,
    gap: 10,
    alignItems: "center",
  },
  adviceText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: "#4338CA",
    fontWeight: "500",
  },
  bottomSpacer: {
    height: 35,
  },

  // Contacts & Helplines Section Styles
  contactsContainer: {
    paddingTop: 4,
    paddingBottom: 20,
  },
  contactWarningBox: {
    flexDirection: "row",
    backgroundColor: "#FFF1F2",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#FECDD3",
    gap: 12,
    alignItems: "center",
    marginBottom: 20,
  },
  warningBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E11D48",
    alignItems: "center",
    justifyContent: "center",
  },
  warningContentWrap: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#BE123C",
  },
  warningDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: "#881337",
    marginTop: 2,
  },
  contactsHeading: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  contactsSub: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 12,
  },
  nationalGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
    marginTop: 8,
  },
  nationalCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  nationalEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  nationalName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  nationalPhone: {
    fontSize: 16,
    fontWeight: "800",
    color: "#4F46E5",
    marginVertical: 4,
  },
  callBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#10B981",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  callBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  campusList: {
    gap: 10,
    marginBottom: 20,
  },
  campusCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  campusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  campusEmojiWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  campusInfo: {
    flex: 1,
  },
  campusName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  campusDept: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },
  campusPhone: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4F46E5",
    marginTop: 3,
  },
  dialButtonGreen: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#10B981",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  dialButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  // Walk History Button Row
  walkHistoryTriggerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  walkSessionTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  sessionStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sessionStatusText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
  },
  walkHistoryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  walkHistoryBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4F46E5",
  },

  // Modal Sheet
  historyModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  historyModalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "80%",
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  historyModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingBottom: 14,
    marginBottom: 12,
  },
  historyModalHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  historyModalIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  historyModalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  historyModalSub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },
  historyModalHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  historyClearBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  historyClearText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#E11D48",
  },
  historyCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  historyScrollList: {
    paddingBottom: 20,
  },
  historyEmptyWrap: {
    alignItems: "center",
    paddingVertical: 40,
  },
  historyEmptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 10,
  },
  historyEmptyText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
    paddingHorizontal: 20,
  },
  historyCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    marginBottom: 10,
  },
  historyCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  historyCardDate: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  historyStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  historyStatusText: {
    fontSize: 10,
    fontWeight: "800",
  },
  historyMetricsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  historyMetricItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  historyMetricValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },
  historyMetricDivider: {
    width: 1,
    height: 16,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 8,
  },
  historyRouteBox: {
    gap: 6,
  },
  historyRouteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  routeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 4,
  },
  historyRouteText: {
    flex: 1,
    fontSize: 11,
    color: "#334155",
    lineHeight: 16,
  },
  historyRouteLabel: {
    fontWeight: "800",
    color: "#0F172A",
  },

});
