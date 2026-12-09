import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@campus_walk_history";

/**
 * Get all past walk history sessions from AsyncStorage
 * @returns {Promise<Array>}
 */
export async function getWalkHistory() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.log("Error loading walk history:", error);
    return [];
  }
}

/**
 * Save a new walk session to AsyncStorage
 * @param {Object} session
 * @returns {Promise<Array>} updated history
 */
export async function saveWalkSession(session) {
  try {
    const current = await getWalkHistory();
    const newEntry = {
      id: session.id || `walk_${Date.now()}`,
      timestamp: session.timestamp || new Date().toISOString(),
      formattedDate: session.formattedDate || formatSessionDate(new Date()),
      distanceMeters: session.distanceMeters || 0,
      distanceFormatted: session.distanceFormatted || "0 m",
      durationSeconds: session.durationSeconds || 0,
      durationFormatted: session.durationFormatted || "0s",
      startAddress: session.startAddress || "Campus Location",
      endAddress: session.endAddress || "Campus Location",
      status: session.status || "Reached Safely", // "Reached Safely" | "SOS Triggered" | "Expired"
    };

    // Prepend and limit to 50 items
    const updated = [newEntry, ...current].slice(0, 50);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.log("Error saving walk session:", error);
    return [];
  }
}

/**
 * Clear all past walk history
 */
export async function clearWalkHistory() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.log("Error clearing walk history:", error);
    return false;
  }
}

/**
 * Helper to format session date like "Today, 8:45 PM" or "08 Sep, 8:45 PM"
 */
export function formatSessionDate(dateObj) {
  const date = dateObj instanceof Date ? dateObj : new Date(dateObj);
  if (Number.isNaN(date.getTime())) return "Recently";

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const timeStr = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  if (isToday) {
    return `Today, ${timeStr}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    return `Yesterday, ${timeStr}`;
  }

  const dayMonth = date.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
  });
  return `${dayMonth}, ${timeStr}`;
}

/**
 * Helper to format seconds into readable duration e.g. "9m 30s" or "45s"
 */
export function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return "0s";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}
