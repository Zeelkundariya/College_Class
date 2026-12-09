import * as Location from "expo-location";

/**
 * Format address from native Expo Location placemark
 * Pure device reverse geocoding directly from iOS CoreLocation / Android Geocoder.
 * Zero hardcoded coordinates or names.
 *
 * @param {Object} place - LocationGeocodedAddress
 * @returns {string}
 */
export function formatFullAddress(place) {
  if (!place) return "Current Location";

  // If OS provided a clean multi-line formatted address, clean newlines
  if (place.formattedAddress && place.formattedAddress.trim().length > 15) {
    return place.formattedAddress.replace(/\n+/g, ", ").trim();
  }

  const parts = [];

  // 1. Premise / Building / Sub-locality name (e.g. "GIDC Estate")
  if (place.name && place.name !== place.street) {
    parts.push(place.name);
  }

  // 2. Street number & street name
  const streetPart = [place.streetNumber, place.street].filter(Boolean).join(" ");
  if (streetPart && !parts.includes(streetPart)) {
    parts.push(streetPart);
  }

  // 3. District / Neighborhood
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

/**
 * Get address purely from the device's native GPS reverse geocoder
 * 100% dynamic, zero hardcoding, works globally on any device.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<string>}
 */
export async function getDynamicReverseAddress(latitude, longitude) {
  if (!latitude || !longitude) return "Acquiring GPS location...";

  try {
    const rev = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (rev && rev.length > 0) {
      const formatted = formatFullAddress(rev[0]);
      if (formatted && formatted.length > 5) {
        return formatted;
      }
    }
  } catch (error) {
    console.log("Device reverse geocoding error:", error);
  }

  return "Current Location";
}
