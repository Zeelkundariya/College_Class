📍 Location API (expo-location)
Used in create-report.tsx and map.tsx

Location.requestForegroundPermissionsAsync() - Asks the user for GPS permission.
Location.getCurrentPositionAsync() - Grabs the actual latitude and longitude of the device.
Location.reverseGeocodeAsync() - Takes coordinates and converts them into a human-readable street address.
🖼️ Image Picker API (expo-image-picker)
Used in create-report.tsx

ImagePicker.requestCameraPermissionsAsync() - Asks permission to use the camera.
ImagePicker.launchCameraAsync() - Opens the phone's default camera app to take a picture.
ImagePicker.requestMediaLibraryPermissionsAsync() - Asks permission to read the photo gallery.
ImagePicker.launchImageLibraryAsync() - Opens the phone's gallery to pick an existing image.
📸 Camera Hardware API (expo-camera)
Used in camera.tsx to build the custom camera screen

useCameraPermissions() - Expo hook to check and request camera/microphone permissions.
cameraRef.current.takePictureAsync() - Instructs the camera lens to snap a photo.
cameraRef.current.recordAsync() - Instructs the camera lens to start recording video.
cameraRef.current.stopRecording() - Manually stops the video recording.
💾 Media Library API (expo-media-library)
Used in camera.tsx

MediaLibrary.requestPermissionsAsync() - Asks permission to save files to the device.
MediaLibrary.saveToLibraryAsync() - Saves the custom captured photo/video directly to the phone's camera roll.
📞 Linking API (from react-native)
Used in emergency-contacts.tsx

Linking.canOpenURL() - Checks if the device is physically capable of making a phone call.
Linking.openURL() - Securely opens the phone's native dialer app (using the tel: scheme) to dial an emergency number.
🗺️ Map Camera API (react-native-maps)
Used in map.tsx

mapRef.current.animateToRegion() - Smoothly animates and pans the map camera to the user's current GPS coordinates when they click the "Locate Me" button.
🧭 Navigation API (expo-router)
Used universally across all screens

router.push() - Navigates to a new screen (and adds it to the back history).
router.replace() - Navigates to a new screen (but replaces the history, used in Logout).
router.back() - Returns to the previous screen.
useLocalSearchParams() - Retrieves data passed through the URL (used in report-details.tsx to get the Report ID).
useFocusEffect() - React hook that triggers a function every time a screen comes into view.




















1. The Starting Point (Authentication)
When the user first opens the app, they begin at the Authentication Flow (app/auth).

Login/Register: The user is presented with the Login screen. If they don't have an account, they can toggle to the Register screen.
Auth Context: When they submit their credentials, the login() or register() function is called from AuthContext.tsx. This locally saves their name and email into the app's global state (Context) and successfully routes them into the main app using router.replace("/(drawer)").
2. The Main Dashboard (app/(drawer)/index.tsx)
Once logged in, the user lands on the Home Dashboard.

Header & Drawer: At the top left, there is a hamburger menu. Tapping it triggers openDrawer() which slides out the Side Navigation Menu (powered by _layout.tsx) so the user can jump to any page.
Quick Action Buttons: The dashboard has prominent shortcut buttons:
🚨 Emergency: Routes to emergency-contacts.tsx
📝 Report Issue: Routes to create-report.tsx
📍 Campus Map: Routes to map.tsx
Activity Feed: Below the buttons, the app reads the ReportsContext and displays a preview list of the user's most recent issue reports (showing the title, status, and formatted date).
3. Reporting an Issue Flow (create-report.tsx)
If the user clicks "Report Issue", they enter the core feature of the app:

The Form: They fill out a title, description, category, and priority level.
Adding a Photo: They tap the camera icon. ImagePicker asks for permission and opens the camera (or gallery). The selected photo is saved locally in the component's state.
Adding Location: They tap "Add Location". expo-location grabs their exact GPS coordinates, uses reverse-geocoding to translate it into a readable street address, and attaches it to the form.
Submission: When they tap "Submit Report", the validateForm() method ensures no fields are empty. If valid, the submitReport() method bundles the form data, photo, and location, and pushes it directly into the global ReportsContext. They are then routed to their "My Reports" screen.
(Alternatively, they can tap "Save Draft" to push the data to offline-drafts.tsx to finish later).
4. Viewing & Managing Reports (reports.tsx & report-details.tsx)
List View: The reports.tsx screen loops through everything in the ReportsContext and renders a list of cards.
Details View: Clicking a card triggers router.push and passes the Report ID in the URL. The report-details.tsx screen catches that ID, looks up the exact report in the Context, and renders the full screen with the description, attached photo, map location, and colorful priority/status badges.
Deletion: The user can tap the trash can icon to delete the report permanently from the Context.
5. Tracking Updates (notifications.tsx)
Dynamic Feed: The Notifications screen dynamically reads the ReportsContext. For every report the user has made, it generates fake "status update" notifications (e.g., "Report Submitted", "Report In Progress").
Read/Unread Tracking: It uses an internal array (readIds) to track which notifications the user has tapped. Unread ones show a blue dot. Tapping one marks it as read and jumps them straight into the report-details.tsx screen for that issue.
6. Utilities & Support
Emergency Contacts (emergency-contacts.tsx): A static list of crucial phone numbers. Tapping one triggers React Native's Linking.openURL() to instantly open the phone's dialing app with the number ready to go.
Campus Map (map.tsx): Renders a full-screen interactive map (react-native-maps). It centers on the user's live GPS coordinates.
7. The Endpoint (Logout via profile.tsx)
Profile Management: The user navigates to their Profile from the Side Drawer. It reads their Name and Email from the AuthContext to display an avatar with their initials.
Logging Out: Tapping the big red Logout button triggers a confirmation pop-up. If confirmed, it clears their user data from the AuthContext and uses router.replace("/auth/login") to kick them out of the (drawer) entirely, returning them to step 1!
6:33 AM
