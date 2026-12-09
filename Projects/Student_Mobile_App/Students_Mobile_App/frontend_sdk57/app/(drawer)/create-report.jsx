import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Image, ActivityIndicator, SafeAreaView, StatusBar, } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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

export default function CreateReport() {
    const router = useRouter();
    const { addReport } = useReports();
    // ============================================================
    // FORM DATA
    // ============================================================
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [priority, setPriority] = useState("");
    // ============================================================
    // PHOTO
    // ============================================================
    const [image, setImage] = useState("");
    // ============================================================
    // LOCATION
    // ============================================================
    const [latitude, setLatitude] = useState(0);
    const [longitude, setLongitude] = useState(0);
    const [address, setAddress] = useState("");
    const [hasLocation, setHasLocation] = useState(false);
    // ============================================================
    // LOADING
    // ============================================================
    const [loading, setLoading] = useState(false);
    // ============================================================
    // CATEGORIES
    // ============================================================
    const categories = [
        "Electrical",
        "Water",
        "Cleanliness",
        "Security",
        "Infrastructure",
        "Other",
    ];
    // ============================================================
    // PRIORITIES
    // ============================================================
    const priorities = [
        "Low",
        "Medium",
        "High",
    ];
    // ============================================================
    // TAKE PHOTO
    // ============================================================
    const takePhoto = async () => {
        try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("Camera Permission", "Please allow camera permission to take a photo.");
                return;
            }
            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                quality: 0.8,
            });
            if (!result.canceled &&
                result.assets.length > 0) {
                setImage(result.assets[0].uri);
                Alert.alert("Photo Added", "Photo has been added successfully.");
            }
        }
        catch (error) {
            console.log("Camera error:", error);
            Alert.alert("Camera Error", "Unable to open camera.");
        }
    };
    // ============================================================
    // CHOOSE FROM GALLERY
    // ============================================================
    const chooseFromGallery = async () => {
        try {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("Gallery Permission", "Please allow photo access to choose an image.");
                return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                quality: 0.8,
            });
            if (!result.canceled &&
                result.assets.length > 0) {
                setImage(result.assets[0].uri);
                Alert.alert("Photo Added", "Photo has been added successfully.");
            }
        }
        catch (error) {
            console.log("Gallery error:", error);
            Alert.alert("Gallery Error", "Unable to open photo gallery.");
        }
    };
    // ============================================================
    // REMOVE PHOTO
    // ============================================================
    const removePhoto = () => {
        setImage("");
        Alert.alert("Photo Removed", "The selected photo has been removed.");
    };
    // ============================================================
    // GET CURRENT LOCATION
    // ============================================================
    const getCurrentLocation = async () => {
        try {
            // 1. Request permission
            const permission = await Location.requestForegroundPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("Location Permission", "Please allow location permission in your device settings.");
                return;
            }
            // 2. Fetch location using Balanced accuracy for speed (prevents freezing/failing indoors)
            const result = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });
            const currentLatitude = result.coords.latitude;
            const currentLongitude = result.coords.longitude;
            setLatitude(currentLatitude);
            setLongitude(currentLongitude);
            setHasLocation(true);
            // 3. Try to get address
            try {
                const resultAddress = await Location.reverseGeocodeAsync({
                    latitude: currentLatitude,
                    longitude: currentLongitude,
                });
                const dynAddr = await getDynamicReverseAddress(currentLatitude, currentLongitude);
                setAddress(dynAddr || "Current Location");
                Alert.alert("Location Found", "Your current location has been added.");
            }
            catch (addrError) {
                setAddress("Current Location");
                Alert.alert("Location Found", "Location added, but address could not be found.");
            }
        }
        catch (error) {
            console.log("Location error:", error);
            Alert.alert("Location Error", "Unable to get your current location. Please ensure Location/GPS is turned ON in your device.");
        }
    };
    // ============================================================
    // REMOVE LOCATION
    // ============================================================
    const removeLocation = () => {
        setLatitude(0);
        setLongitude(0);
        setAddress("");
        setHasLocation(false);
        Alert.alert("Location Removed", "The location has been removed.");
    };
    // ============================================================
    // VALIDATE FORM
    // ============================================================
    const validateForm = () => {
        if (title.trim() === "") {
            Alert.alert("Missing Title", "Please enter a report title.");
            return false;
        }
        if (description.trim() === "") {
            Alert.alert("Missing Description", "Please describe the issue.");
            return false;
        }
        if (category === "") {
            Alert.alert("Select Category", "Please select an issue category.");
            return false;
        }
        if (priority === "") {
            Alert.alert("Select Priority", "Please select a priority.");
            return false;
        }
        return true;
    };
    // ============================================================
    // SUBMIT REPORT
    // ============================================================
    const submitReport = async () => {
        if (!validateForm()) {
            return;
        }
        setLoading(true);
        try {
            let reportLocation = "Location not added";
            if (hasLocation) {
                reportLocation = address;
            }
            await addReport({
                title: title.trim(),
                description: description.trim(),
                category: category,
                priority: priority,
                location: reportLocation,
                image: image,
                status: "Pending",
            });
            setLoading(false);
            Alert.alert("Report Submitted", "Your issue has been reported successfully.", [
                {
                    text: "OK",
                    onPress: () => {
                        router.replace("/(drawer)/reports");
                    },
                },
            ]);
        }
        catch (error) {
            console.log("Submit report error:", error);
            setLoading(false);
            Alert.alert("Error", "Something went wrong while submitting the report.");
        }
    };
    // ============================================================
    // SAVE OFFLINE DRAFT
    // ============================================================
    const saveDraft = () => {
        if (title.trim() === "" &&
            description.trim() === "" &&
            category === "" &&
            priority === "") {
            Alert.alert("Empty Report", "Please enter some information before saving a draft.");
            return;
        }
        Alert.alert("Draft Saved", "Your report has been saved as an offline draft.");
    };
    // ============================================================
    // CANCEL
    // ============================================================
    const cancelReport = () => {
        Alert.alert("Cancel Report", "Are you sure you want to cancel this report?", [
            {
                text: "No",
                style: "cancel",
            },
            {
                text: "Yes",
                style: "destructive",
                onPress: () => {
                    router.back();
                },
            },
        ]);
    };
    // ============================================================
    // UI
    // ============================================================
    return (<SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF"/>

      <View style={styles.container}>

        {/* ======================================================
            HEADER
        ====================================================== */}

        <View style={styles.header}>

          <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back-outline" size={27} color="#101828"/>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Report an Issue
          </Text>

          <View style={styles.headerButton}/>

        </View>

        {/* ======================================================
            CONTENT
        ====================================================== */}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

          {/* ====================================================
            HEADING
        ==================================================== */}

          <Text style={styles.heading}>
            Report an Issue
          </Text>

          <Text style={styles.subHeading}>
            Help us identify and resolve problems
            around your campus.
          </Text>

          {/* ====================================================
            TITLE
        ==================================================== */}

          <Text style={styles.label}>
            Report Title
          </Text>

          <TextInput style={styles.input} placeholder="Enter issue title" placeholderTextColor="#98A2B3" value={title} onChangeText={setTitle} returnKeyType="next"/>

          {/* ====================================================
            DESCRIPTION
        ==================================================== */}

          <Text style={styles.label}>
            Description
          </Text>

          <TextInput style={[
            styles.input,
            styles.descriptionInput,
        ]} placeholder="Describe the issue in detail..." placeholderTextColor="#98A2B3" value={description} onChangeText={setDescription} multiline textAlignVertical="top"/>

          {/* ====================================================
            CATEGORY
        ==================================================== */}

          <Text style={styles.label}>
            Issue Category
          </Text>

          <View style={styles.optionsContainer}>

            {categories.map((item) => (<TouchableOpacity key={item} activeOpacity={0.75} style={[
                styles.optionButton,
                category === item &&
                    styles.selectedOption,
            ]} onPress={() => {
                setCategory(item);
            }}>
                <Text style={[
                styles.optionText,
                category === item &&
                    styles.selectedOptionText,
            ]}>
                  {item}
                </Text>
              </TouchableOpacity>))}

          </View>

          {/* ====================================================
            PRIORITY
        ==================================================== */}

          <Text style={styles.label}>
            Priority
          </Text>

          <View style={styles.priorityContainer}>

            {priorities.map((item) => (<TouchableOpacity key={item} activeOpacity={0.75} style={[
                styles.priorityButton,
                priority === item &&
                    styles.selectedPriority,
            ]} onPress={() => {
                setPriority(item);
            }}>

                <View style={[
                styles.priorityDot,
                item === "Low" &&
                    styles.lowDot,
                item === "Medium" &&
                    styles.mediumDot,
                item === "High" &&
                    styles.highDot,
            ]}/>

                <Text style={[
                styles.priorityText,
                priority === item &&
                    styles.selectedPriorityText,
            ]}>
                  {item}
                </Text>

              </TouchableOpacity>))}

          </View>

          {/* ====================================================
            PHOTO
        ==================================================== */}

          <Text style={styles.label}>
            Add Photo
          </Text>

          {!image ? (<View style={styles.photoButtons}>

              {/* CAMERA */}

              <TouchableOpacity style={styles.photoButton} activeOpacity={0.75} onPress={takePhoto}>
                <Ionicons name="camera-outline" size={25} color="#1769E0"/>

                <Text style={styles.photoButtonText}>
                  Take Photo
                </Text>
              </TouchableOpacity>

              {/* GALLERY */}

              <TouchableOpacity style={styles.photoButton} activeOpacity={0.75} onPress={chooseFromGallery}>
                <Ionicons name="images-outline" size={25} color="#1769E0"/>

                <Text style={styles.photoButtonText}>
                  Gallery
                </Text>
              </TouchableOpacity>

            </View>) : (<View style={styles.imageContainer}>

              <Image source={{ uri: image }} style={styles.previewImage}/>

              <TouchableOpacity style={styles.removeImageButton} onPress={removePhoto}>
                <Ionicons name="close" size={20} color="#FFFFFF"/>
              </TouchableOpacity>

              <View style={styles.photoSelected}>

                <Ionicons name="checkmark-circle" size={18} color="#12B76A"/>

                <Text style={styles.photoSelectedText}>
                  Photo selected
                </Text>

              </View>

            </View>)}

          {/* ====================================================
            LOCATION
        ==================================================== */}

          <Text style={styles.label}>
            Location
          </Text>

          {!hasLocation ? (<TouchableOpacity style={styles.locationButton} onPress={getCurrentLocation} activeOpacity={0.75}>

              <View style={styles.locationIconBox}>

                <Ionicons name="location-outline" size={25} color="#1769E0"/>

              </View>

              <View style={styles.locationTextContainer}>

                <Text style={styles.locationTitle}>
                  Add Current Location
                </Text>

                <Text style={styles.locationDescription}>
                  Use your current campus location
                </Text>

              </View>

              <Ionicons name="chevron-forward" size={21} color="#98A2B3"/>

            </TouchableOpacity>) : (<View style={styles.locationSelected}>

              <View style={styles.locationIconBox}>

                <Ionicons name="location" size={25} color="#12B76A"/>

              </View>

              <View style={styles.locationTextContainer}>

                <Text style={styles.locationTitle}>
                  Location Added (Tap to edit)
                </Text>

                <TextInput style={[styles.locationDescription, { padding: 0, margin: 0 }]} multiline value={address} onChangeText={setAddress} placeholder="Enter location manually" placeholderTextColor="#98A2B3"/>

              </View>

              <TouchableOpacity onPress={removeLocation}>
                <Ionicons name="close-circle" size={24} color="#98A2B3"/>
              </TouchableOpacity>

            </View>)}

          {/* ====================================================
            SUBMIT
        ==================================================== */}

          <TouchableOpacity style={[
            styles.submitButton,
            loading &&
                styles.disabledButton,
        ]} onPress={submitReport} disabled={loading} activeOpacity={0.85}>

            {loading ? (<>
                <ActivityIndicator color="#FFFFFF" size="small"/>

                <Text style={styles.submitText}>
                  Submitting...
                </Text>
              </>) : (<>
                <Ionicons name="send-outline" size={21} color="#FFFFFF"/>

                <Text style={styles.submitText}>
                  Submit Report
                </Text>
              </>)}

          </TouchableOpacity>

          {/* ====================================================
            SAVE DRAFT
        ==================================================== */}

          <TouchableOpacity style={styles.draftButton} onPress={saveDraft} activeOpacity={0.75}>

            <Ionicons name="save-outline" size={20} color="#1769E0"/>

            <Text style={styles.draftText}>
              Save as Offline Draft
            </Text>

          </TouchableOpacity>

          {/* ====================================================
            CANCEL
        ==================================================== */}

          <TouchableOpacity style={styles.cancelButton} onPress={cancelReport} activeOpacity={0.75}>
            <Text style={styles.cancelText}>
              Cancel
            </Text>
          </TouchableOpacity>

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
        flex: 1,
        textAlign: "center",
        fontSize: 20,
        fontWeight: "800",
        color: "#101828",
    },
    // ==========================================================
    // CONTENT
    // ==========================================================
    content: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 45,
    },
    heading: {
        fontSize: 25,
        fontWeight: "800",
        color: "#101828",
    },
    subHeading: {
        fontSize: 15,
        color: "#667085",
        marginTop: 7,
        lineHeight: 22,
        marginBottom: 20,
    },
    // ==========================================================
    // LABEL
    // ==========================================================
    label: {
        fontSize: 15,
        fontWeight: "700",
        color: "#344054",
        marginBottom: 9,
        marginTop: 18,
    },
    // ==========================================================
    // INPUT
    // ==========================================================
    input: {
        height: 52,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D0D5DD",
        borderRadius: 13,
        paddingHorizontal: 15,
        fontSize: 15,
        color: "#101828",
    },
    descriptionInput: {
        height: 120,
        paddingTop: 14,
        paddingBottom: 14,
    },
    // ==========================================================
    // CATEGORY
    // ==========================================================
    optionsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 9,
    },
    optionButton: {
        paddingHorizontal: 15,
        paddingVertical: 11,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D0D5DD",
        borderRadius: 20,
    },
    selectedOption: {
        backgroundColor: "#1769E0",
        borderColor: "#1769E0",
    },
    optionText: {
        fontSize: 14,
        color: "#475467",
        fontWeight: "600",
    },
    selectedOptionText: {
        color: "#FFFFFF",
    },
    // ==========================================================
    // PRIORITY
    // ==========================================================
    priorityContainer: {
        flexDirection: "row",
        gap: 10,
    },
    priorityButton: {
        flex: 1,
        height: 48,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D0D5DD",
        borderRadius: 13,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    selectedPriority: {
        borderColor: "#1769E0",
        backgroundColor: "#EFF6FF",
    },
    priorityDot: {
        width: 9,
        height: 9,
        borderRadius: 5,
        marginRight: 7,
    },
    lowDot: {
        backgroundColor: "#12B76A",
    },
    mediumDot: {
        backgroundColor: "#F79009",
    },
    highDot: {
        backgroundColor: "#D92D20",
    },
    priorityText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#475467",
    },
    selectedPriorityText: {
        color: "#1769E0",
    },
    // ==========================================================
    // PHOTO
    // ==========================================================
    photoButtons: {
        flexDirection: "row",
        gap: 12,
    },
    photoButton: {
        flex: 1,
        height: 58,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D0D5DD",
        borderRadius: 13,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    photoButtonText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#1769E0",
        marginLeft: 8,
    },
    // ==========================================================
    // IMAGE
    // ==========================================================
    imageContainer: {
        backgroundColor: "#FFFFFF",
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#D0D5DD",
        overflow: "hidden",
        position: "relative",
    },
    previewImage: {
        width: "100%",
        height: 210,
    },
    removeImageButton: {
        position: "absolute",
        top: 10,
        right: 10,
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "rgba(0,0,0,0.65)",
        justifyContent: "center",
        alignItems: "center",
    },
    photoSelected: {
        height: 42,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
    },
    photoSelectedText: {
        marginLeft: 7,
        fontSize: 13,
        fontWeight: "600",
        color: "#12B76A",
    },
    // ==========================================================
    // LOCATION
    // ==========================================================
    locationButton: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D0D5DD",
        borderRadius: 15,
        padding: 13,
        flexDirection: "row",
        alignItems: "center",
    },
    locationSelected: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#A6F4C5",
        borderRadius: 15,
        padding: 13,
        flexDirection: "row",
        alignItems: "center",
    },
    locationIconBox: {
        width: 46,
        height: 46,
        borderRadius: 13,
        backgroundColor: "#EFF6FF",
        justifyContent: "center",
        alignItems: "center",
    },
    locationTextContainer: {
        flex: 1,
        marginLeft: 12,
        marginRight: 8,
    },
    locationTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#101828",
    },
    locationDescription: {
        fontSize: 13,
        color: "#667085",
        marginTop: 3,
        lineHeight: 18,
    },
    // ==========================================================
    // SUBMIT
    // ==========================================================
    submitButton: {
        height: 56,
        backgroundColor: "#1769E0",
        borderRadius: 14,
        marginTop: 30,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 9,
    },
    disabledButton: {
        opacity: 0.7,
    },
    submitText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    // ==========================================================
    // DRAFT
    // ==========================================================
    draftButton: {
        height: 53,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D0D5DD",
        borderRadius: 14,
        marginTop: 12,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    draftText: {
        color: "#1769E0",
        fontSize: 15,
        fontWeight: "700",
        marginLeft: 8,
    },
    // ==========================================================
    // CANCEL
    // ==========================================================
    cancelButton: {
        height: 48,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 5,
    },
    cancelText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#667085",
    },
});
