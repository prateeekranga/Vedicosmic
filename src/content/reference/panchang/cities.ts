/**
 * The cities that have a "panchang today" page, and the places the Panchang tool opens on for
 * `?city=`. Each is copied from the place files the tool's own place search reads
 * (public/places/*.json), and tests/reference-panchang.test.ts checks every field against them, so
 * a city here is the same point on the map as the one a visitor finds by typing its name.
 *
 * Pure data and one small helper: the Panchang tool imports this file in the browser, so it must
 * not import the page builders or the engine.
 */
import { placeLabel } from '@/lib/places';

export interface PanchangCity {
  /** The address part: /panchang/<slug>. */
  slug: string;
  /** The name as the place data spells it. */
  name: string;
  /** The state as the place data spells it (the place data's own state field). */
  state: string;
  lat: number;
  lon: number;
  zone: string;
}

const IN = 'Asia/Kolkata';

export const PANCHANG_CITIES: readonly PanchangCity[] = [
  { slug: 'delhi', name: 'Delhi', state: 'Delhi', lat: 28.6519, lon: 77.2315, zone: IN },
  { slug: 'mumbai', name: 'Mumbai', state: 'Maharashtra', lat: 19.0728, lon: 72.8826, zone: IN },
  { slug: 'kolkata', name: 'Kolkata', state: 'West Bengal', lat: 22.5626, lon: 88.363, zone: IN },
  { slug: 'chennai', name: 'Chennai', state: 'Tamil Nadu', lat: 13.0878, lon: 80.2785, zone: IN },
  { slug: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', lat: 12.9719, lon: 77.5937, zone: IN },
  { slug: 'hyderabad', name: 'Hyderabad', state: 'Telangana', lat: 17.384, lon: 78.4564, zone: IN },
  { slug: 'pune', name: 'Pune', state: 'Maharashtra', lat: 18.5196, lon: 73.8554, zone: IN },
  { slug: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', lat: 23.0258, lon: 72.5873, zone: IN },
  { slug: 'jaipur', name: 'Jaipur', state: 'Rajasthan', lat: 26.9196, lon: 75.7878, zone: IN },
  { slug: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8393, lon: 80.9231, zone: IN },
  { slug: 'kanpur', name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4652, lon: 80.3498, zone: IN },
  { slug: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3167, lon: 83.0104, zone: IN },
  { slug: 'prayagraj', name: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.4448, lon: 81.8432, zone: IN },
  { slug: 'ayodhya', name: 'Ayodhya', state: 'Uttar Pradesh', lat: 26.7991, lon: 82.2047, zone: IN },
  { slug: 'mathura', name: 'Mathura', state: 'Uttar Pradesh', lat: 27.5035, lon: 77.6722, zone: IN },
  { slug: 'haridwar', name: 'Haridwar', state: 'Uttarakhand', lat: 29.9479, lon: 78.1603, zone: IN },
  { slug: 'ujjain', name: 'Ujjain', state: 'Madhya Pradesh', lat: 23.1824, lon: 75.7764, zone: IN },
  { slug: 'indore', name: 'Indore', state: 'Madhya Pradesh', lat: 22.7179, lon: 75.8333, zone: IN },
  { slug: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2547, lon: 77.4029, zone: IN },
  { slug: 'patna', name: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1356, zone: IN },
  { slug: 'nagpur', name: 'Nagpur', state: 'Maharashtra', lat: 21.1463, lon: 79.0849, zone: IN },
  { slug: 'surat', name: 'Surat', state: 'Gujarat', lat: 21.1959, lon: 72.8302, zone: IN },
  // The place data also has a Chandigarh in Tripura: the state picks the city of the union territory.
  { slug: 'chandigarh', name: 'Chandigarh', state: 'Chandigarh', lat: 30.7363, lon: 76.7884, zone: IN },
  { slug: 'guwahati', name: 'Guwahati', state: 'Assam', lat: 26.1844, lon: 91.7458, zone: IN },
];

export const cityBySlug = (slug: string | null | undefined): PanchangCity | undefined =>
  slug ? PANCHANG_CITIES.find((c) => c.slug === slug.trim().toLowerCase()) : undefined;

/** The place as the tools hold it, labelled the way the place search labels it ("Delhi, India"). */
export function cityPlace(c: PanchangCity): { label: string; lat: number; lon: number; zone: string } {
  return {
    label: placeLabel({ name: c.name, state: c.state, country: 'India', countryCode: 'IN', lat: c.lat, lon: c.lon, zone: c.zone }),
    lat: c.lat, lon: c.lon, zone: c.zone,
  };
}

const RAD = Math.PI / 180;
/** Great-circle distance in kilometres. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const dLat = (b.lat - a.lat) * RAD, dLon = (b.lon - a.lon) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** The `n` listed cities nearest to a city, nearest first. */
export function nearestCities(c: PanchangCity, n: number): PanchangCity[] {
  return PANCHANG_CITIES.filter((o) => o.slug !== c.slug)
    .map((o) => ({ o, d: distanceKm(c, o) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, n)
    .map((x) => x.o);
}
