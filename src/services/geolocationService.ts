import { Coordinates } from '../types/place';

export type GeolocationFailureKind =
  | 'denied'
  | 'timeout'
  | 'unavailable'
  | 'unsupported'
  | 'insecure-context';

export type GeolocationOutcome =
  | {
      ok: true;
      coordinates: Coordinates;
      accuracyMeters: number;
      usedFallbackAccuracy: boolean;
    }
  | {
      ok: false;
      kind: GeolocationFailureKind;
      message: string;
      canRetry: boolean;
      permissionInstructions?: string;
    };

export interface ReverseGeocodeResult {
  label: string;
  locality: string | null;
  city: string | null;
  country: string | null;
  provider: 'nominatim' | 'photon' | 'bigdatacloud' | 'none';
  resolved: boolean;
}

const PERMISSION_HELP =
  'To re-enable location access: click the lock or site-settings icon in your browser address bar, set Location to "Allow", and click Retry.';

async function readPermissionState(): Promise<PermissionState | 'unknown'> {
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
    return 'unknown';
  }
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' });
    return status.state;
  } catch {
    return 'unknown';
  }
}

function getCurrentPositionPromise(
  options: PositionOptions
): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

function isGeolocationPositionError(err: unknown): err is GeolocationPositionError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as GeolocationPositionError).code === 'number'
  );
}

/**
 * Reliable browser-native location detection:
 * - Validates HTTPS / secure context & geolocation API support
 * - Inspects PermissionStatus first to avoid repeatedly prompting when already denied
 * - Attempts fast coarse fix first, then falls back once to high-accuracy / cached fix on timeout or unavailable
 */
export async function detectCurrentLocation(): Promise<GeolocationOutcome> {
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    console.warn('[Ethospace Geolocation] Blocked: insecure context (non-HTTPS).');
    return {
      ok: false,
      kind: 'insecure-context',
      message:
        'Live location detection requires a secure HTTPS connection. Search any city or neighbourhood manually below.',
      canRetry: false,
    };
  }

  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    console.warn('[Ethospace Geolocation] navigator.geolocation is unavailable.');
    return {
      ok: false,
      kind: 'unsupported',
      message:
        'Your browser does not support location detection. Search a city or neighbourhood manually below.',
      canRetry: false,
    };
  }

  const permissionState = await readPermissionState();
  console.info('[Ethospace Geolocation] Browser permission state:', permissionState);

  if (permissionState === 'denied') {
    return {
      ok: false,
      kind: 'denied',
      message:
        'Location access is currently blocked in your browser settings.',
      permissionInstructions: PERMISSION_HELP,
      canRetry: true,
    };
  }

  try {
    const pos = await getCurrentPositionPromise({
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 60000,
    });

    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      throw new Error('Invalid geolocation coordinates received.');
    }

    console.info('[Ethospace Geolocation] Position acquired:', {
      lat: Number(lat.toFixed(4)),
      lng: Number(lng.toFixed(4)),
      accuracy: Math.round(pos.coords.accuracy || 0),
    });

    return {
      ok: true,
      coordinates: { lat, lng },
      accuracyMeters: Math.round(pos.coords.accuracy || 0),
      usedFallbackAccuracy: false,
    };
  } catch (firstErr) {
    if (isGeolocationPositionError(firstErr) && firstErr.code === firstErr.PERMISSION_DENIED) {
      console.warn('[Ethospace Geolocation] Permission denied by user or frame policy.');
      return {
        ok: false,
        kind: 'denied',
        message: 'Location permission was denied.',
        permissionInstructions: PERMISSION_HELP,
        canRetry: true,
      };
    }

    console.warn(
      '[Ethospace Geolocation] Initial position attempt failed; trying high-accuracy/cached fallback.',
      firstErr
    );

    try {
      const fallbackPos = await getCurrentPositionPromise({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 300000,
      });

      const lat = fallbackPos.coords.latitude;
      const lng = fallbackPos.coords.longitude;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        throw new Error('Invalid fallback geolocation coordinates received.');
      }

      console.info('[Ethospace Geolocation] Fallback position acquired:', {
        lat: Number(lat.toFixed(4)),
        lng: Number(lng.toFixed(4)),
        accuracy: Math.round(fallbackPos.coords.accuracy || 0),
      });

      return {
        ok: true,
        coordinates: { lat, lng },
        accuracyMeters: Math.round(fallbackPos.coords.accuracy || 0),
        usedFallbackAccuracy: true,
      };
    } catch (fallbackErr) {
      if (isGeolocationPositionError(fallbackErr)) {
        console.error('[Ethospace Geolocation] Failed:', {
          code: fallbackErr.code,
          message: fallbackErr.message,
        });

        if (fallbackErr.code === fallbackErr.PERMISSION_DENIED) {
          return {
            ok: false,
            kind: 'denied',
            message: 'Location permission was denied.',
            permissionInstructions: PERMISSION_HELP,
            canRetry: true,
          };
        }

        if (fallbackErr.code === fallbackErr.TIMEOUT) {
          return {
            ok: false,
            kind: 'timeout',
            message:
              'Location detection timed out before your device could lock onto a position.',
            canRetry: true,
          };
        }

        return {
          ok: false,
          kind: 'unavailable',
          message:
            'Your current location is temporarily unavailable from your browser or device.',
          canRetry: true,
        };
      }

      console.error('[Ethospace Geolocation] Unexpected error:', fallbackErr);
      return {
        ok: false,
        kind: 'unavailable',
        message:
          'Unable to determine your current location. Try again or enter a city manually.',
        canRetry: true,
      };
    }
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 7500
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

function formatLocationParts(
  locality: string | null,
  city: string | null,
  fallbackLabel?: string
): string {
  if (locality && city && locality.toLowerCase() !== city.toLowerCase()) {
    return `${locality}, ${city}`;
  }
  if (city || locality) {
    return city || locality || 'Detected Location';
  }
  if (fallbackLabel) {
    return fallbackLabel;
  }
  return 'Detected Location';
}

/**
 * Reverse-geocodes GPS coordinates into a human-readable locality & city.
 * Primary: OpenStreetMap Nominatim (zoom=16).
 * Fallback: BigDataCloud client-side HTTPS reverse geocoder (no API key required).
 */
export async function reverseGeocodeLocation(
  coords: Coordinates
): Promise<ReverseGeocodeResult> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lng}&zoom=16&addressdetails=1`;
    const res = await fetchWithTimeout(
      url,
      { headers: { Accept: 'application/json' } },
      7500
    );

    if (res.ok) {
      const data = (await res.json()) as {
        address?: {
          neighbourhood?: string;
          quarter?: string;
          suburb?: string;
          hamlet?: string;
          road?: string;
          city_district?: string;
          village?: string;
          town?: string;
          city?: string;
          municipality?: string;
          state_district?: string;
          county?: string;
          state?: string;
          country?: string;
        };
        display_name?: string;
      };

      const addr = data.address;
      const locality =
        addr?.neighbourhood ||
        addr?.quarter ||
        addr?.suburb ||
        addr?.city_district ||
        addr?.hamlet ||
        addr?.road ||
        null;
      const city =
        addr?.city ||
        addr?.town ||
        addr?.village ||
        addr?.municipality ||
        addr?.state_district ||
        addr?.county ||
        addr?.state ||
        null;

      const label = formatLocationParts(
        locality,
        city,
        data.display_name?.split(',').slice(0, 2).join(', ')
      );

      console.info('[Ethospace ReverseGeocode] Nominatim resolved:', label);
      return {
        label,
        locality,
        city,
        country: addr?.country ?? null,
        provider: 'nominatim',
        resolved: true,
      };
    }

    console.warn('[Ethospace ReverseGeocode] Nominatim returned status:', res.status);
  } catch (err) {
    console.warn('[Ethospace ReverseGeocode] Nominatim error:', err);
  }

  // Secondary: Photon (Komoot OSM reverse geocoder, CORS-enabled, no key)
  try {
    const photonUrl = `https://photon.komoot.io/reverse?lat=${encodeURIComponent(
      coords.lat
    )}&lon=${encodeURIComponent(coords.lng)}`;
    const res = await fetchWithTimeout(
      photonUrl,
      { headers: { Accept: 'application/json' } },
      7000
    );
    if (res.ok) {
      const data = (await res.json()) as {
        features?: Array<{
          properties?: {
            district?: string;
            locality?: string;
            suburb?: string;
            street?: string;
            city?: string;
            county?: string;
            state?: string;
            country?: string;
          };
        }>;
      };
      const props = data.features?.[0]?.properties;
      if (props) {
        const locality =
          props.district ||
          props.locality ||
          props.suburb ||
          props.street ||
          null;
        const city =
          props.city || props.county || props.state || null;
        if (locality || city) {
          const label = formatLocationParts(locality, city);
          console.info('[Ethospace ReverseGeocode] Photon resolved:', label);
          return {
            label,
            locality,
            city,
            country: props.country ?? null,
            provider: 'photon',
            resolved: true,
          };
        }
      }
    }
  } catch (err) {
    console.warn('[Ethospace ReverseGeocode] Photon fallback error:', err);
  }

  // Tertiary HTTPS CORS-enabled client reverse geocoder
  try {
    const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      coords.lat
    )}&longitude=${encodeURIComponent(coords.lng)}&localityLanguage=en`;
    const res = await fetchWithTimeout(bdcUrl, { headers: { Accept: 'application/json' } }, 7000);
    if (res.ok) {
      const data = (await res.json()) as {
        locality?: string;
        city?: string;
        principalSubdivision?: string;
        countryName?: string;
      };
      const locality = data.locality?.trim() || null;
      const city = data.city?.trim() || data.principalSubdivision?.trim() || null;
      if (locality || city) {
        const label = formatLocationParts(locality, city);
        console.info('[Ethospace ReverseGeocode] BigDataCloud resolved:', label);
        return {
          label,
          locality,
          city,
          country: data.countryName ?? null,
          provider: 'bigdatacloud',
          resolved: true,
        };
      }
    }
  } catch (err) {
    console.warn('[Ethospace ReverseGeocode] BigDataCloud fallback error:', err);
  }

  return {
    label: `Coordinates (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`,
    locality: null,
    city: null,
    country: null,
    provider: 'none',
    resolved: false,
  };
}
