import { Coordinates } from '../types/place';

export function formatScore(value: number): string {
  return Math.round(value).toString();
}

export function formatRating(value: number): string {
  return value.toFixed(1);
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatCoordinates(coords: Coordinates): string {
  const latDir = coords.lat >= 0 ? 'N' : 'S';
  const lngDir = coords.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(coords.lat).toFixed(4)}° ${latDir}, ${Math.abs(coords.lng).toFixed(4)}° ${lngDir}`;
}

export function getAccessibilityLabel(rating: number): string {
  if (rating >= 4.0) return 'High Accessibility';
  if (rating >= 3.0) return 'Moderate Accessibility';
  return 'Limited Accessibility';
}
