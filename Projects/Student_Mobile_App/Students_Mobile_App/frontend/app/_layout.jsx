import React from "react";
import { Stack } from "expo-router";
import ReportsProvider from "../context/ReportsContext";
import { AuthProvider } from "../context/AuthContext";
export default function RootLayout() {
    return (<AuthProvider>
      <ReportsProvider>
        <Stack screenOptions={{ headerShown: false }}/>
      </ReportsProvider>
    </AuthProvider>);
}
