import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
export default function CameraScreen() {
    // =====================================
    // CAMERA REFERENCE
    // =====================================
    const cameraRef = useRef(null);
    // =====================================
    // CAMERA PERMISSION
    // =====================================
    const [permission, requestPermission] = useCameraPermissions();
    // =====================================
    // CAMERA SIDE
    // false = back camera
    // true = front camera
    // =====================================
    const [frontCamera, setFrontCamera] = useState(false);
    // =====================================
    // FLASH
    // false = off
    // true = on
    // =====================================
    const [flashOn, setFlashOn] = useState(false);
    // =====================================
    // ZOOM
    // =====================================
    const [zoom, setZoom] = useState(0);
    // =====================================
    // PHOTO
    // =====================================
    const [image, setImage] = useState("");
    // =====================================
    // VIDEO
    // =====================================
    const [video, setVideo] = useState("");
    // =====================================
    // RECORDING
    // =====================================
    const [recording, setRecording] = useState(false);
    // =====================================
    // CAMERA MODE
    // false = picture
    // true = video
    // =====================================
    const [videoMode, setVideoMode] = useState(false);
    // =====================================
    // PERMISSION CHECK
    // =====================================
    if (!permission) {
        return (<View style={styles.center}>
        <Text>Checking camera permission...</Text>
      </View>);
    }
    // =====================================
    // REQUEST CAMERA PERMISSION
    // =====================================
    if (!permission.granted) {
        return (<View style={styles.center}>
        <Text style={styles.permissionText}>
          Camera permission is required
        </Text>

        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.buttonText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>);
    }
    // =====================================
    // FLIP CAMERA
    // =====================================
    const flipCamera = () => {
        setFrontCamera(!frontCamera);
    };
    // =====================================
    // CHANGE FLASH
    // =====================================
    const changeFlash = () => {
        setFlashOn(!flashOn);
    };
    // =====================================
    // ZOOM IN
    // =====================================
    const zoomIn = () => {
        if (zoom < 1) {
            setZoom(zoom + 0.1);
        }
    };
    // =====================================
    // ZOOM OUT
    // =====================================
    const zoomOut = () => {
        if (zoom > 0) {
            setZoom(zoom - 0.1);
        }
    };
    // =====================================
    // TAKE PHOTO
    // =====================================
    const takePhoto = async () => {
        try {
            if (!cameraRef.current) {
                Alert.alert("Error", "Camera is not ready");
                return;
            }
            const result = await cameraRef.current.takePictureAsync();
            if (result) {
                setImage(result.uri);
            }
        }
        catch (error) {
            console.log("Take photo error:", error);
            Alert.alert("Error", "Could not take photo");
        }
    };
    // =====================================
    // RETAKE PHOTO
    // =====================================
    const retakePhoto = () => {
        setImage("");
    };
    // =====================================
    // SAVE PHOTO
    // =====================================
    const savePhoto = async () => {
        try {
            if (!image) {
                return;
            }
            const permission = await MediaLibrary.requestPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("Permission", "Gallery permission is required");
                return;
            }
            await MediaLibrary.saveToLibraryAsync(image);
            Alert.alert("Success", "Photo saved");
        }
        catch (error) {
            console.log("Save photo error:", error);
            Alert.alert("Error", "Could not save photo");
        }
    };
    // =====================================
    // START VIDEO
    // =====================================
    const startVideo = async () => {
        try {
            if (!cameraRef.current) {
                Alert.alert("Error", "Camera is not ready");
                return;
            }
            setRecording(true);
            const result = await cameraRef.current.recordAsync();
            if (result) {
                setVideo(result.uri);
            }
            setRecording(false);
        }
        catch (error) {
            console.log("Start video error:", error);
            setRecording(false);
            Alert.alert("Error", "Could not record video");
        }
    };
    // =====================================
    // STOP VIDEO
    // =====================================
    const stopVideo = () => {
        if (cameraRef.current) {
            cameraRef.current.stopRecording();
        }
        setRecording(false);
    };
    // =====================================
    // SAVE VIDEO
    // =====================================
    const saveVideo = async () => {
        try {
            if (!video) {
                return;
            }
            const permission = await MediaLibrary.requestPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("Permission", "Gallery permission is required");
                return;
            }
            await MediaLibrary.saveToLibraryAsync(video);
            Alert.alert("Success", "Video saved");
        }
        catch (error) {
            console.log("Save video error:", error);
            Alert.alert("Error", "Could not save video");
        }
    };
    // =====================================
    // RECORD AGAIN
    // =====================================
    const recordAgain = () => {
        setVideo("");
    };
    // =====================================
    // PHOTO PREVIEW
    // =====================================
    if (image) {
        return (<View style={styles.previewScreen}>
        {/* HEADER */}
        <View style={styles.previewHeader}>
          <TouchableOpacity style={styles.backButton} onPress={retakePhoto}>
            <Ionicons name="arrow-back" size={26} color="#111827"/>
          </TouchableOpacity>

          <Text style={styles.title}>Photo Preview</Text>

          <View style={styles.headerSpace}/>
        </View>

        {/* IMAGE */}
        <Image source={{ uri: image }} style={styles.image}/>

        {/* BUTTONS */}
        <View style={styles.previewButtons}>
          <TouchableOpacity style={styles.button} onPress={retakePhoto}>
            <Text style={styles.buttonText}>Retake</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={savePhoto}>
            <Text style={styles.buttonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>);
    }
    // =====================================
    // VIDEO PREVIEW
    // =====================================
    if (video) {
        return (<View style={styles.center}>
        <Text style={styles.title}>Video Recorded</Text>

        <Text style={styles.message}>
          Video is ready
        </Text>

        <TouchableOpacity style={styles.button} onPress={saveVideo}>
          <Text style={styles.buttonText}>
            Save Video
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={recordAgain}>
          <Text style={styles.buttonText}>
            Record Again
          </Text>
        </TouchableOpacity>
      </View>);
    }
    // =====================================
    // MAIN CAMERA
    // =====================================
    return (<View style={styles.container}>
      {/* CAMERA */}
      <CameraView ref={cameraRef} style={styles.camera} facing={frontCamera ? "front" : "back"} flash={flashOn ? "on" : "off"} zoom={zoom} mode={videoMode ? "video" : "picture"}/>

      {/* CLOSE BUTTON */}
      <View style={styles.closeButtonContainer}>
        <TouchableOpacity style={styles.smallButton} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="white"/>
        </TouchableOpacity>
      </View>

      {/* TOP BUTTONS */}
      <View style={styles.topButtons}>
        {/* FLIP CAMERA */}
        <TouchableOpacity style={styles.smallButton} onPress={flipCamera}>
          <Text style={styles.icon}>🔄</Text>
        </TouchableOpacity>

        {/* FLASH */}
        <TouchableOpacity style={styles.smallButton} onPress={changeFlash}>
          <Text style={styles.icon}>
            {flashOn ? "⚡" : "🔦"}
          </Text>
        </TouchableOpacity>

        {/* ZOOM OUT */}
        <TouchableOpacity style={styles.smallButton} onPress={zoomOut}>
          <Text style={styles.icon}>−</Text>
        </TouchableOpacity>

        {/* ZOOM IN */}
        <TouchableOpacity style={styles.smallButton} onPress={zoomIn}>
          <Text style={styles.icon}>+</Text>
        </TouchableOpacity>
      </View>

      {/* PHOTO / VIDEO BUTTONS */}
      <View style={styles.modeButtons}>
        {/* PHOTO */}
        <TouchableOpacity style={[
            styles.modeButton,
            !videoMode && styles.activeModeButton,
        ]} onPress={() => setVideoMode(false)}>
          <Text style={[
            styles.modeText,
            !videoMode && styles.activeModeText,
        ]}>
            📷 Photo
          </Text>
        </TouchableOpacity>

        {/* VIDEO */}
        <TouchableOpacity style={[
            styles.modeButton,
            videoMode && styles.activeModeButton,
        ]} onPress={() => setVideoMode(true)}>
          <Text style={[
            styles.modeText,
            videoMode && styles.activeModeText,
        ]}>
            🎥 Video
          </Text>
        </TouchableOpacity>
      </View>

      {/* CAMERA BUTTON */}
      <View style={styles.bottom}>
        {/* PHOTO BUTTON */}
        {!videoMode && (<TouchableOpacity style={styles.captureButton} onPress={takePhoto}>
            <Text style={styles.cameraIcon}>📷</Text>
          </TouchableOpacity>)}

        {/* START VIDEO */}
        {videoMode && !recording && (<TouchableOpacity style={styles.recordButton} onPress={startVideo}>
            <Text style={styles.recordIcon}>●</Text>
          </TouchableOpacity>)}

        {/* STOP VIDEO */}
        {videoMode && recording && (<TouchableOpacity style={styles.stopButton} onPress={stopVideo}>
            <Text style={styles.stopIcon}>■</Text>
          </TouchableOpacity>)}
      </View>
    </View>);
}
// =====================================
// STYLES
// =====================================
const styles = StyleSheet.create({
    // MAIN CONTAINER
    container: {
        flex: 1,
        backgroundColor: "black",
    },
    // CAMERA
    camera: {
        flex: 1,
    },
    // CLOSE BUTTON
    closeButtonContainer: {
        position: "absolute",
        top: 50,
        left: 15,
    },
    // TOP BUTTONS
    topButtons: {
        position: "absolute",
        top: 50,
        right: 15,
        gap: 10,
    },
    // SMALL BUTTON
    smallButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "center",
        alignItems: "center",
    },
    // ICON
    icon: {
        color: "white",
        fontSize: 22,
    },
    // MODE BUTTONS
    modeButtons: {
        position: "absolute",
        bottom: 130,
        left: 0,
        right: 0,
        flexDirection: "row",
        justifyContent: "center",
        gap: 15,
    },
    // MODE BUTTON
    modeButton: {
        backgroundColor: "white",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 20,
    },
    // ACTIVE MODE BUTTON
    activeModeButton: {
        backgroundColor: "#1877F2",
    },
    // MODE TEXT
    modeText: {
        fontWeight: "bold",
        color: "#222",
    },
    // ACTIVE MODE TEXT
    activeModeText: {
        color: "white",
    },
    // BOTTOM
    bottom: {
        position: "absolute",
        bottom: 30,
        left: 0,
        right: 0,
        alignItems: "center",
    },
    // PHOTO CAPTURE BUTTON
    captureButton: {
        width: 75,
        height: 75,
        borderRadius: 40,
        backgroundColor: "white",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 4,
        borderColor: "#d1d5db",
    },
    // CAMERA ICON
    cameraIcon: {
        fontSize: 30,
    },
    // VIDEO RECORD BUTTON
    recordButton: {
        width: 75,
        height: 75,
        borderRadius: 40,
        backgroundColor: "red",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 4,
        borderColor: "white",
    },
    // RECORD ICON
    recordIcon: {
        color: "white",
        fontSize: 45,
    },
    // STOP BUTTON
    stopButton: {
        width: 75,
        height: 75,
        borderRadius: 40,
        backgroundColor: "white",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 4,
        borderColor: "red",
    },
    // STOP ICON
    stopIcon: {
        color: "red",
        fontSize: 35,
    },
    // PHOTO PREVIEW
    previewScreen: {
        flex: 1,
        backgroundColor: "white",
        padding: 20,
        justifyContent: "center",
    },
    // PREVIEW HEADER
    previewHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    // BACK BUTTON
    backButton: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: "#f3f4f6",
        justifyContent: "center",
        alignItems: "center",
    },
    // HEADER SPACE
    headerSpace: {
        width: 45,
    },
    // IMAGE
    image: {
        width: "100%",
        height: 450,
        resizeMode: "contain",
    },
    // PREVIEW BUTTONS
    previewButtons: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginTop: 20,
    },
    // CENTER
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        backgroundColor: "white",
    },
    // TITLE
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 20,
        color: "#111827",
    },
    // MESSAGE
    message: {
        fontSize: 18,
        marginBottom: 20,
        color: "#6b7280",
    },
    // BUTTON
    button: {
        backgroundColor: "#222",
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 8,
        marginTop: 10,
    },
    // BUTTON TEXT
    buttonText: {
        color: "white",
        fontSize: 16,
        fontWeight: "bold",
    },
    // PERMISSION TEXT
    permissionText: {
        fontSize: 18,
        marginBottom: 20,
        textAlign: "center",
        color: "#111827",
    },
    // PERMISSION BUTTON
    permissionButton: {
        backgroundColor: "#222",
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 8,
    },
});
